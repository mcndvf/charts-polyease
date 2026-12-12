import json,os,tempfile,unittest
from pathlib import Path
from unittest.mock import patch
from wallet_research_cache import Store,DAY,MINUTE
from wallet_delay_windows import aggregate
from wallet_delay_replay import sampled_window,load_market,simulate
import wallet_research_cache as cache_store
import wallet_delay_replay as replay
import hl_budget

class SharedCacheTests(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory()
        self.now=40*DAY
        self.store=Store(Path(self.tmp.name),clock=lambda:self.now/1000)
        self.calls=[]
    def tearDown(self):
        self.store.db.close();self.tmp.cleanup()
    def fill(self,t,i):return {'time':t,'tid':i,'coin':'BTC'}
    def source(self,rows):
        def request(p):
            self.calls.append(p)
            return [r for r in rows if p['startTime']<=r['time']<=p['endTime']][:2000]
        return request
    def test_increment_and_restart(self):
        lo=self.now-DAY
        rows=[self.fill(lo+1,1),self.fill(self.now-1000,2)]
        req=self.source(rows)
        got,valid=self.store.fills('a',lo,self.now,req)
        self.assertTrue(valid);self.assertEqual(len(got),2)
        self.calls.clear();self.store.db.close()
        self.store=Store(Path(self.tmp.name),clock=lambda:self.now/1000)
        self.assertTrue(self.store.fills('a',lo,self.now,req)[1]);self.assertFalse(self.calls)
        old=self.now;self.now+=3600000;rows.append(self.fill(old+100,3))
        got,valid=self.store.fills('a',self.now-DAY,self.now,req)
        self.assertTrue(valid);self.assertEqual([r['tid'] for r in got],[2,3])
        self.assertEqual(len(self.calls),1)
        self.assertGreaterEqual(self.calls[0]['startTime'],old-2000)
    def test_cap_never_certifies_missing_history(self):
        # Exactly 10k newer fills: API retention cannot prove older emptiness.
        lo=self.now-DAY
        rows=[self.fill(self.now-20000+i,i) for i in range(10000)]
        got,valid=self.store.fills('a',lo,self.now,self.source(rows))
        self.assertFalse(valid);self.assertTrue(self.store.gaps('fills','a',lo,self.now))
        self.assertGreaterEqual(len(got),8000)
    def test_confirmed_empty_is_valid(self):
        got,valid=self.store.fills('a',self.now-DAY,self.now,self.source([]))
        self.assertTrue(valid);self.assertEqual(got,[])
    def test_shared_candle_and_funding(self):
        lo=self.now-10*MINUTE
        def req(p):
            self.calls.append(p)
            if p['type']=='fundingHistory':return [{'time':lo,'fundingRate':'0.0001'}]
            r=p['req'];return [{'t':t,'T':t+MINUTE-1,'o':'100','c':'101'} for t in range(r['startTime'],r['endTime']+1,MINUTE)]
        first=self.store.market('candle','BTC|1m',lo,self.now,req,'1m')
        second=self.store.market('candle','BTC|1m',lo+MINUTE,self.now,req,'1m')
        self.assertEqual(first[1:],second);self.assertEqual(len(self.calls),1)
        self.store.market('funding','BTC',lo,self.now,req)
        self.store.market('funding','BTC',lo+MINUTE,self.now,req)
        self.assertEqual(len(self.calls),2)
    def test_missing_and_expired_candle_not_synthetic(self):
        lo=self.now-6000*MINUTE
        self.assertEqual(self.store.market('candle','BTC|1m',lo,lo+MINUTE,lambda p:self.fail('expired upstream query'),'1m'),[])
        lo=self.now-2*MINUTE
        self.assertEqual(self.store.market('candle','BTC|1m',lo,self.now,lambda p:[],'1m'),[])
        self.assertTrue(self.store.gaps('candle','BTC|1m',lo,self.now))
    def test_portfolio_and_canonical_boundary(self):
        payload=[['week',{'accountValueHistory':[[self.now-DAY,100],[self.now,110]],'pnlHistory':[[self.now-DAY,0],[self.now,10]]}]]
        with patch.object(cache_store,'enabled',return_value=True),patch.object(cache_store,'shared',return_value=self.store):
            def req(p):self.calls.append(p);return payload
            pf=self.store.portfolio('a',req)
            self.assertEqual(self.store.portfolio('a',req),pf)
            self.assertEqual(len(self.calls),1)
            x=sampled_window(dict(pf),self.now-DAY,self.now,'a')
            self.assertEqual(sampled_window({},self.now-DAY,self.now,'a'),x)
    def test_sparse_price_matches_full(self):
        lo=self.now-60*MINUTE;hi=self.now
        events=[(lo+6000,'BTC',1),(lo+20*MINUTE+3000,'BTC',0)]
        rates=[{'time':lo+15*MINUTE,'fundingRate':'0.0001'}]
        def request(p):
            if p['type']=='fundingHistory':return rates
            r=p['req'];return [{'t':t,'T':t+MINUTE-1,'o':str(100+t%DAY/MINUTE),'c':str(101+t%DAY/MINUTE)} for t in range(r['startTime'],r['endTime']+1,MINUTE)]
        with patch.object(replay,'request',side_effect=request):
            with patch.object(cache_store,'enabled',return_value=False):full=load_market('BTC',lo,hi)
            with patch.object(cache_store,'enabled',return_value=True):sparse=load_market('BTC',lo,hi,events)
            for d in replay.DELAYS:self.assertEqual(simulate(events,{'BTC':full},1,lo,hi,d,1),simulate(events,{'BTC':sparse},1,lo,hi,d,1))
    def test_rolling_windows_do_not_relax_coverage(self):
        end=self.now
        days={}
        for i in range(30):
            hi=end-i*DAY
            days[str(hi)]={'results':{'a':{'status':'no_new_positions','start_ms':hi-DAY,'end_ms':hi,'wallet_return_pct':0}}}
        days[str(end)]['results']['a'].update(status='available',**{'30s':{'return_pct':2},'5m':{'return_pct':1}})
        self.assertEqual(aggregate(days,end,['a'])['a']['30']['30s'],2)
        days[str(end-5*DAY)]['results']['a']['status']='unavailable'
        x=aggregate(days,end,['a','b'])
        self.assertEqual(x['a']['30']['valid_days'],29);self.assertIsNone(x['a']['30']['30s'])
        self.assertEqual(x['b']['30']['pending_days'],30)
    def test_budget_pre_reservation(self):
        self.assertEqual(hl_budget.reserve_weight({'type':'userFillsByTime'}),120)
        self.assertEqual(hl_budget.reserve_weight({'type':'candleSnapshot','req':{'interval':'1m','startTime':0,'endTime':DAY-1}}),44)
if __name__=='__main__':unittest.main()

class LeaderboardRateTests(unittest.TestCase):
    def test_http_429_is_counted_separately_and_does_not_change_failure_semantics(self):
        import io,urllib.error
        import public_wallet_research as leaderboard
        with tempfile.TemporaryDirectory() as tmp:
            store=Store(Path(tmp),clock=lambda:40*DAY/1000)
            try:
                limited=urllib.error.HTTPError(leaderboard.SOURCE,429,'Too Many Requests',{'Retry-After':'60'},None)
                failed=urllib.error.HTTPError(leaderboard.SOURCE,503,'Unavailable',{},None)
                with patch.object(cache_store,'enabled',return_value=True),patch.object(cache_store,'shared',return_value=store),patch.object(leaderboard.urllib.request,'urlopen',side_effect=[limited,failed,io.BytesIO(b'{"leaderboardRows":[]}')]) as read:
                    with self.assertRaises(urllib.error.HTTPError) as e:leaderboard.read_leaderboard()
                    self.assertEqual(e.exception.code,429)
                    with self.assertRaises(urllib.error.HTTPError) as e:leaderboard.read_leaderboard()
                    self.assertEqual(e.exception.code,503)
                    self.assertEqual(leaderboard.read_leaderboard(),{'leaderboardRows':[]})
                    self.assertEqual(read.call_count,3)
                self.assertEqual(store.db.execute('SELECT kind,requests,weight,limited FROM metrics').fetchall(),[('leaderboard',3,0,1)])
            finally:store.db.close()
