import unittest
from wallet_trade_study import cycles,metrics,equity_dd,monthly
from wallet_delay_replay import sampled_window,simulate,MINUTE,DAY
from wallet_delay_windows import aggregate
class StudyTest(unittest.TestCase):
    def f(self,t,coin,side,before,sz,px,pnl=0,fee=1):
        return dict(time=t,coin=coin,side=side,startPosition=str(before),sz=str(sz),px=str(px),closedPnl=str(pnl),fee=str(fee),feeToken='USDC',tid=t)
    def test_same_ms_chain_and_flip_split_fee(self):
        rows=[self.f(1,'BTC','B',1,1,100),self.f(1,'BTC','B',0,1,100),self.f(2,'BTC','A',2,3,110,20,3),self.f(3,'BTC','B',-1,1,100,10)]
        ts,bad,missing=cycles(rows)
        self.assertEqual(bad,[]);self.assertEqual(missing,0);self.assertEqual(len(ts),2)
        self.assertEqual(ts[1]['net_before_funding'],16);self.assertEqual(ts[0]['net_before_funding'],8)
        self.assertEqual(metrics(ts)['win_rate'],1);self.assertEqual(metrics(ts)['ex_largest_win'],8)
    def test_missing_open_and_ambiguous_market_excluded(self):
        ts,bad,missing=cycles([self.f(1,'ETH','A',1,1,100),self.f(2,'BTC','B',0,1,10),self.f(2,'BTC','B',0,2,10)])
        self.assertEqual(ts,[]);self.assertEqual(bad,['BTC']);self.assertEqual(missing,1)
    def test_sampled_drawdown_and_monthly_boundary(self):
        self.assertAlmostEqual(equity_dd([(0,100),(1,120),(2,90)]),.25)
        from datetime import datetime,timezone
        stamp=lambda s:int(datetime.fromisoformat(s).replace(tzinfo=timezone.utc).timestamp()*1000)
        # weekly samples: each boundary is interpolated, so February is exactly 02-01 -> 03-01
        m=monthly([(stamp('2026-01-29'),100),(stamp('2026-02-05'),170),(stamp('2026-02-26'),170),(stamp('2026-03-05'),240)])
        self.assertEqual(m[0]['month'],'2026-02');self.assertAlmostEqual(m[0]['pnl'],70)  # 130 at 02-01, 200 at 03-01
        self.assertEqual((m[0]['start_ms'],m[0]['end_ms']),(stamp('2026-02-01'),stamp('2026-03-01')))
        # samples more than 15 days apart around a boundary: the month is not reported
        self.assertEqual(monthly([(stamp('2026-01-30'),100),(stamp('2026-02-26'),130),(stamp('2026-03-05'),140)]),[])
    def test_same_sampled_period_and_builder_cost(self):
        p={'week':{'accountValueHistory':[[1000,'100'],[DAY+1000,'120']],'pnlHistory':[[1000,'2'],[DAY+1000,'12']]}}
        self.assertEqual(sampled_window(p,MINUTE,DAY+MINUTE),(1000,DAY+1000,100,10))
        bars={t:(100.,100.) for t in range(0,10*MINUTE,MINUTE)};market={'BTC':(sorted(bars),bars,[])}
        a=simulate([(1000,'BTC',1),(121000,'BTC',0)],market,1,0,10*MINUTE,30000,0)
        b=simulate([(1000,'BTC',1),(121000,'BTC',0)],market,1,0,10*MINUTE,30000,1)
        self.assertGreater(b['fees_usd'],a['fees_usd'])
    def test_rolling_windows_require_complete_contiguous_days(self):
        end=30*DAY;a='a';days={}
        for i in range(7):
            t=end-i*DAY;days[str(t)]={'results':{a:{'status':'available','start_ms':t-DAY,'end_ms':t,'30s':{'return_pct':1},'5m':{'return_pct':2},'wallet_return_pct':3}}}
        r=aggregate(days,end,[a])[a]
        self.assertEqual(r['7']['30s'],7);self.assertEqual(r['7']['wallet_return_pct'],21);self.assertIsNone(r['30']['30s'])
        days[str(end-DAY)]['results'][a]['end_ms']-=1
        self.assertEqual(aggregate(days,end,[a])[a]['7']['status'],'insufficient')
if __name__=='__main__':unittest.main()
