import unittest
from wallet_weekly_report import DAY, sampled, report, drafts

A='0x'+'a'*40
B='0x'+'b'*40
C='0x'+'c'*40
END=10*DAY
class WeeklyTest(unittest.TestCase):
    def test_no_splice_or_future(self):
        self.assertIsNone(sampled({'day':{'pnl':[[8*DAY,10]]},'week':{'pnl':[[9*DAY,999],[11*DAY,1000]]}},7*DAY,END))
    def test_same_series_and_observation_boundary(self):
        p={'week':{'pnl':[[5*DAY,999],[8*DAY,2],[9*DAY,-3],[11*DAY,1000]]}}
        self.assertEqual(sampled(p,8*DAY,END)['pnl_usd'],-5)
    def test_report_counts_and_balanced_drafts(self):
        s={'schema':'charts.public-wallet-research.v1','wallets':[{'address':a} for a in [A,B,C]]}
        o={'schema':'charts.wallet-observation.v1','wallets':{a:{'observed_from_ms':8*DAY} for a in [A,B]}}
        p={'schema':'charts.wallet-profiles.v1','wallets':{a:{'portfolio':{'data':{'week':{'pnl':[[8*DAY,0],[9*DAY,v]]}}}} for a,v in [(A,20),(B,-10),(C,100)]}}
        r=report(s,o,p,END)
        self.assertEqual([r[k] for k in ['universe','available','unavailable','positive','negative']], [3,2,1,1,1])
        text='\n'.join(drafts(r))
        self.assertIn(A,text); self.assertIn(B,text); self.assertNotIn(C,text)
        self.assertIn('非完整七日收益',text)
    def test_single_sample_unavailable(self):
        self.assertIsNone(sampled({'allTime':{'pnl':[[8*DAY,0]]}},8*DAY,END))
if __name__=='__main__':
    unittest.main()
