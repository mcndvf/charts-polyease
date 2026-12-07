import unittest, sqlite3, json, datetime
from wallet_opportunities import *

class Opportunities(unittest.TestCase):
    def test_fill_classification(self):
        r=dict(coin='BTC',time=1,px='100',sz='2',side='B',startPosition='0')
        self.assertEqual(event(r)[0]['action'],'open')
        self.assertEqual(event({**r,'startPosition':'1'})[0]['action'],'add')
        self.assertEqual(event({**r,'startPosition':'-3'})[0]['action'],'reduce')
        self.assertEqual(event({**r,'startPosition':'-2'})[0]['action'],'close')
        self.assertEqual([(x['side'],x['action'],x['notional']) for x in event({**r,'startPosition':'-1'})],[('short','close',100),('long','open',100)])
        self.assertEqual(event({**r,'coin':'@1'}),[])
    def test_quality_and_direction(self):
        now=100*DAY
        trades=[dict(coin='BTC',side='long',opened_at=now-DAY-i*HOUR-60000,closed_at=now-DAY-i*HOUR,entry_value=100,net_before_funding=2,hold_ms=60000) for i in range(10)]
        r=dict(complete=True,end_ms=now,trades=trades)
        replay=dict(cycles_detail=[{**x,'30s':1} for x in trades])
        self.assertTrue(specialty(r,replay,'BTC','long',now,None)['qualified'])
        self.assertFalse(specialty(r,replay,'BTC','short',now,None)['qualified'])
        self.assertFalse(specialty({**r,'complete':False},replay,'BTC','long',now,None)['qualified'])
        self.assertFalse(specialty({**r,'trades':trades[:4]},replay,'BTC','long',now,None)['qualified'])
        t=datetime.datetime.fromtimestamp(now/1000,datetime.timezone.utc).isoformat()
        p=dict(positions=dict(captured_at=t,data=dict(coverage_complete=True,checked=['main'],failed=[],positions=[dict(coin='BTC',size=2,entry=100,notional=220)])))
        d=dict(snapshot=dict(wallets=[dict(address='a'),dict(address='b'),dict(address='c')]),profiles=dict(wallets={'a':p,'b':{**p,'positions':{**p['positions'],'data':{**p['positions']['data'],'coverage_complete':False}}},'c':{**p,'positions':{**p['positions'],'captured_at':'2000-01-01T00:00:00Z'}}}),study=dict(wallets={'a':r,'b':r}),replication=dict(wallets={'a':replay,'b':replay}),observation=dict(wallets={}))
        m=opportunities(d,now=now)['markets'][0]
        self.assertEqual(m['counts'],{'long':2})
        self.assertEqual(m['qualified'],{'long':1})
        self.assertAlmostEqual(m['wallets'][0]['price_gap_pct'],10)
        self.assertFalse(m['candidate'])
    def test_validation_requires_coverage_and_deduplication(self):
        now=100*DAY
        m=dict(coin='BTC',candidate=True,direction='long',latest_support_ms=now-1000,qualified={'long':2},counts={'long':2})
        d=dict(generated_ms=now,markets=[m])
        state=forward(d,None,{})
        self.assertEqual(len(state['signals']),1)
        self.assertFalse(m['validation']['long']['validated'])
        d['generated_ms']+=6*HOUR
        state=forward(d,None,state)
        self.assertEqual(len(state['signals']),1)
        self.assertIsNone(evaluate(None,state['signals'][0],d['generated_ms']))
    def test_exact_net_replay(self):
        db=sqlite3.connect(':memory:')
        db.executescript('CREATE TABLE coverage(kind,k,lo,hi);CREATE TABLE records(kind,k,t,id,body);')
        signal=dict(coin='BTC',side='long',at=100*DAY)
        start=signal['at']+300000;end=start+4*HOUR
        for t,p in ((start,100),(end,110)):
            db.execute('INSERT INTO coverage VALUES(?,?,?,?)',('candle','BTC|1m',t,t+60000))
            db.execute('INSERT INTO records VALUES(?,?,?,?,?)',('candle','BTC|1m',t,'',json.dumps({'o':p})))
        self.assertIsNone(evaluate(db,signal,end+60000))
        db.execute('INSERT INTO coverage VALUES(?,?,?,?)',('funding','BTC',start+1,end+1))
        self.assertAlmostEqual(evaluate(db,signal,end+60000),10-0.2205)
        self.assertLess(evaluate(db,{**signal,'side':'short'},end+60000),-10)

    def test_common_window_coverage_and_stale_signal(self):
        now=100*DAY
        db=sqlite3.connect(':memory:')
        db.executescript('CREATE TABLE coverage(kind,k,lo,hi);CREATE TABLE records(kind,k,t,id,body);')
        cutoff=now-5*60000
        # Two recent endpoints, one old endpoint; exactly the same cutoff for both included wallets.
        for a,end in [('a',cutoff),('b',now-2*60000),('c',now-40*60000)]:
            db.execute('INSERT INTO coverage VALUES(?,?,?,?)',('fills',a,now-2*DAY,end))
        for a,t,oid in [('a',cutoff-1000,'1'),('b',cutoff-2000,'2'),('b',cutoff+1000,'3'),('c',cutoff-1000,'4')]:
            r=dict(coin='BTC',time=t,px='100',sz='1',side='B',startPosition='0',oid=oid,tid=oid)
            db.execute('INSERT INTO records VALUES(?,?,?,?,?)',('fills',a,t,oid,json.dumps(r)))
        trades=[dict(coin='BTC',side='long',opened_at=now-DAY-i*HOUR-60000,closed_at=now-DAY-i*HOUR,entry_value=100,net_before_funding=2,hold_ms=60000) for i in range(10)]
        st=dict(complete=True,end_ms=now,trades=trades);rep=dict(cycles_detail=[{**x,'30s':1} for x in trades])
        def profile(t):
            return dict(positions=dict(captured_at=datetime.datetime.fromtimestamp(t/1000,datetime.timezone.utc).isoformat(),data=dict(coverage_complete=True,checked=['main'],failed=[],positions=[dict(coin='BTC',size=2,entry=100,notional=220)])))
        d=dict(snapshot=dict(wallets=[dict(address=a) for a in 'abc']),profiles=dict(wallets={'a':profile(now),'b':profile(now),'c':profile(now-40*60000)}),study=dict(wallets={a:st for a in 'abc'}),replication=dict(wallets={a:rep for a in 'abc'}),observation=dict(wallets={}))
        doc=opportunities(d,db,now,books={'BTC':dict(bid=98,ask=99,at=now-1000)})
        m=doc['markets'][0];f=m['flow'][0]
        self.assertEqual(doc['flow_cutoff_ms'],cutoff)
        self.assertEqual(doc['timely'],2)
        self.assertEqual(f['coverage'],2)
        self.assertEqual(f['start'],cutoff-15*60000)
        self.assertEqual(f['end'],cutoff)
        self.assertEqual(f['totals']['long']['open'],200)
        self.assertEqual({x['address'] for x in f['intersection']['long']},{'a','b'})
        self.assertEqual(m['qualified']['long'],3)
        self.assertEqual(m['live_qualified']['long'],2)
        self.assertTrue(m['candidate']);self.assertTrue(m['price_condition'])
        self.assertEqual(m['wallets'][0]['entry_advantage_pct'],-m['wallets'][0]['price_gap_pct'])
        self.assertFalse(opportunities(d,db,now+40*60000)['markets'][0]['candidate'])
    def test_same_order_split_preserves_notional_and_side(self):
        base=dict(address='a',coin='BTC',side='long',time=100,order_id='7',notional=100,action='open')
        events=[base,{**base,'time':101,'action':'add','notional':200},{**base,'time':102,'order_id':'8'},{**base,'time':103,'order_id':None},{**base,'time':104,'order_id':None}]
        grouped=grouped_events(events)
        self.assertEqual(len(grouped),4)
        self.assertEqual(sum(x['notional'] for x in grouped),sum(x['notional'] for x in events))
        g=next(x for x in grouped if x['order_id']=='7')
        self.assertEqual((g['fills'],g['notional'],g['action']),(2,300,'open'))
        self.assertEqual(g['action_totals'],{'open':100,'add':200})
        self.assertIsNone(consensus({'long':1}));self.assertEqual(consensus({'long':2,'short':1}),'long')
    def test_prospective_group_capture_and_matched_control(self):
        now=100*DAY;ev=dict(coin='BTC',candidate=True,direction='long',live_direction='long',live_counts={'long':3},qualified={'long':2},counts={'long':3},price_condition=True,trend='short',trend_reference={'price':100,'at':now},latest_support_ms=now-1000)
        doc=dict(generated_ms=now,flow_timely=True,markets=[ev])
        state=forward(doc,None,{})
        self.assertEqual(len(state['signals']),1)
        self.assertEqual({x['group'] for x in state['trials']},{'trend','all_consensus','specialty','combined'})
        self.assertEqual(len(state['controls']),1)
        self.assertIn('evidence',state['signals'][0])
        self.assertFalse(doc['ranking_enabled'])
        later=dict(generated_ms=now+DAY,flow_timely=True,markets=[{**ev,'candidate':False,'price_condition':False}])
        state=forward(later,None,state)
        matches=[x for x in state['trials'] if x['group']=='matched']
        self.assertEqual(len(matches),1)
        self.assertEqual(matches[0]['matched_to'],now)
        self.assertEqual(matches[0]['at'],now+DAY)
        self.assertFalse(later['ranking_enabled'])

if __name__=='__main__':unittest.main()
