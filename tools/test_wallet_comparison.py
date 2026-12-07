import datetime
import unittest
from wallet_comparison import DAY, comparison, choose_comparison

T = 1800000000000
def board(t=T, n=1):
    return {'captured_at':datetime.datetime.fromtimestamp(t/1000,datetime.timezone.utc).isoformat(),
            'wallets':[{'address':a,'periods':{k:{'pnl':n,'roi':n/10} for k in ('day','week','month','allTime')}} for a in ('old','young','missing','partial')]}
def profile(start, end):
    return {'portfolio':{'data':{'allTime':{'pnl':[[start,0],[end,1]]}}}}
def profiles(t=T):
    return {'old':profile(t-400*DAY,t),'young':profile(t-26*DAY,t),
            'partial':profile(t-400*DAY,t-1)}

class ComparisonTest(unittest.TestCase):
    def test_same_capture_and_coverage(self):
        b=board(); c=comparison(b,profiles())
        self.assertEqual(c['windows']['month'],{'start_ms':T-30*DAY,'end_ms':T})
        self.assertEqual(set(c['wallets']['old']),{'day','week','month'})
        self.assertEqual(set(c['wallets']['young']),{'day','week'})
        self.assertEqual(c['wallets']['missing'],{})
        self.assertEqual(c['wallets']['partial'],{})
        self.assertEqual(c['wallets']['old']['month'],{'pnl':1,'roi':.1})
        self.assertIn('allTime',b['wallets'][0]['periods'])
    def test_no_partial_pair_or_long_period(self):
        b=board(); b['wallets'][0]['periods']['month']['roi']=None
        c=comparison(b,profiles())
        self.assertNotIn('month',c['wallets']['old'])
        self.assertEqual(set(c['windows']),{'day','week','month'})
    def test_independent_refresh_retains_whole_snapshot(self):
        b=board(); newer=board(T+DAY,9)
        c,state=choose_comparison(newer,profiles(),b,{})
        self.assertEqual(c['captured_at'],b['captured_at'])
        self.assertEqual(c['wallets']['old']['month']['pnl'],1)
        c,state=choose_comparison(newer,profiles(T+DAY),b,state)
        self.assertEqual(c['captured_at'],newer['captured_at'])
        self.assertEqual(c['wallets']['old']['month']['pnl'],9)
    def test_missing_metrics_not_fabricated(self):
        self.assertFalse(any(comparison(board(),{})['wallets'].values()))

if __name__=='__main__':unittest.main()
