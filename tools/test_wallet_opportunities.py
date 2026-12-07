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

if __name__=='__main__':unittest.main()
