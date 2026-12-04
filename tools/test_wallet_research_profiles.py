import unittest
from wallet_research_profiles import portfolio,drawdown,fills,positions
class TestProfiles(unittest.TestCase):
    def test_drawdown_is_usd_difference(self):
        self.assertEqual(drawdown([[1,0],[2,5],[3,-3],[4,7]]),8)
        self.assertIsNone(drawdown([[1,0]]))
        p=portfolio([['month',{'pnlHistory':[[2,'5'],[1,'0'],[3,'-3']],'accountValueHistory':[[1,'100']],'vlm':'20'}]])['month']
        self.assertEqual(p['drawdown_usd'],8)
        self.assertEqual(p['volume'],20)
    def test_recent_fill_sample_dedup_and_limit(self):
        rows=[{'coin':'BTC','time':i,'tid':i,'px':'100','sz':'2','closedPnl':'0'} for i in range(2000)]
        r=fills(rows,0,2001)
        self.assertTrue(r['possibly_capped']);self.assertEqual(r['sample_count'],2000)
        self.assertEqual(len(r['recent']),50);self.assertEqual(r['recent'][0]['time'],1999)
        self.assertEqual(r['markets'][0]['notional'],400000)
    def test_zero_position_not_exposed(self):
        self.assertEqual(positions({'assetPositions':[{'position':{'coin':'BTC','szi':'0'}}]},'main'),[])
if __name__=='__main__':unittest.main()
