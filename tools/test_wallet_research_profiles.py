import unittest
from unittest.mock import patch
from wallet_research_profiles import portfolio,drawdown,fills,positions,collect,venue_directory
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
    def _collect(self,venues,previous=None,failed=()):
        seen=[]
        def request(q):
            kind=q['type']
            if kind in ('portfolio','userFillsByTime','frontendOpenOrders'):return []
            if kind=='clearinghouseState':
                dex=q.get('dex','main');seen.append(dex)
                if dex in failed:raise RuntimeError('unavailable')
                return {'assetPositions':[{'position':{'coin':'xyz:XYZ100','szi':'-2','positionValue':'100'}}] if dex=='xyz' else []}
            raise AssertionError(q)
        with patch('wallet_research_profiles.request',side_effect=request),patch('wallet_research_profiles.cache_store.enabled',return_value=False):
            result=collect('wallet',previous or {},venues)['positions']['data']
        return result,seen
    def test_hip3_without_recent_fills(self):
        result,seen=self._collect(['xyz','flx'])
        self.assertEqual(seen,['main','xyz','flx'])
        self.assertTrue(result['coverage_complete'])
        self.assertEqual([p['coin'] for p in result['positions']],['xyz:XYZ100'])
    def test_directory_failure_preserves_known_venue_but_never_claims_full_coverage(self):
        result,seen=self._collect(None,{'positions':{'data':{'checked':['main','xyz'],'positions':[]}}})
        self.assertEqual(seen,['main','xyz'])
        self.assertFalse(result['coverage_complete'])
        self.assertEqual(len(result['positions']),1)
    def test_venue_failure_cannot_confirm_empty(self):
        result,seen=self._collect(['xyz','flx'],failed=['xyz'])
        self.assertEqual(result['positions'],[])
        self.assertEqual(result['failed'],['xyz'])
        self.assertFalse(result['coverage_complete'])
    def test_all_venues_failed_cannot_confirm_empty(self):
        result,_=self._collect(['xyz'],failed=['main','xyz'])
        self.assertFalse(result['coverage_complete'])
        self.assertEqual(result['checked'],[])
    def test_directory_from_official_list(self):
        with patch('wallet_research_profiles.request',return_value=[None,{'name':'xyz'},None,{'name':'flx'}]) as req:
            self.assertEqual(venue_directory(),['flx','xyz'])
            req.assert_called_once_with({'type':'perpDexs'})
        with patch('wallet_research_profiles.request',return_value=[]):
            self.assertIsNone(venue_directory())
if __name__=='__main__':unittest.main()
