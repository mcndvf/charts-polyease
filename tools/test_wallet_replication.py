import unittest
import wallet_replication as w
from wallet_delay_replay import MINUTE
class ReplicationTest(unittest.TestCase):
    def test_costs_and_direction(self):
        # Main perp: 4.5 + 5 + 1 builder = 10.5bp per side.
        self.assertAlmostEqual(w.cycle_return('long',100,110,'BTC'),0.10-2*10.5/1e4)
        self.assertAlmostEqual(w.cycle_return('short',100,90,'BTC'),0.10-2*10.5/1e4)
        # HIP-3: 9 + 10 + 1 = 20bp per side.
        self.assertAlmostEqual(w.cycle_return('long',100,100,'xyz:GOLD'),-2*20/1e4)
    def test_interval_follows_candle_retention(self):
        now=10_000*MINUTE*20
        self.assertEqual(w.interval_for(now-60*MINUTE,now)[0],'1m')
        self.assertEqual(w.interval_for(now-6000*MINUTE,now)[0],'5m')
        self.assertEqual(w.interval_for(now-30000*MINUTE,now)[0],'15m')
        self.assertEqual(w.interval_for(now-80000*MINUTE,now),(None,None))
    def test_bar_open_is_first_open_at_or_after_delay_without_lookahead(self):
        now=10**13-10**13%MINUTE;start=now-60*MINUTE
        w.request=lambda *_:(_ for _ in ()).throw(AssertionError('no network in tests'))
        cache={f'BTC|1m|{start}':100.0,f'BTC|1m|{start+MINUTE}':101.0}
        self.assertEqual(w.bar_open(cache,'BTC',start,now)[:2],(100.0,start))
        self.assertEqual(w.bar_open(cache,'BTC',start+30000,now)[:2],(101.0,start+MINUTE))
if __name__=='__main__':unittest.main()
