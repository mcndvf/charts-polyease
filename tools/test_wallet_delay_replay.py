import unittest
from wallet_delay_replay import targets,simulate,MINUTE
class ReplayTest(unittest.TestCase):
    def test_delay_causal_and_preexisting_skipped(self):
        fills=[dict(coin='BTC',time=1000,side='A',sz='1',startPosition='1'),dict(coin='BTC',time=61000,side='B',sz='1',startPosition='0'),dict(coin='BTC',time=121000,side='A',sz='1',startPosition='1')]
        events=targets(fills)
        self.assertEqual(events,[(61000,'BTC',1),(121000,'BTC',0)])
        bars={t:(float(100+t//MINUTE),float(100+t//MINUTE)) for t in range(0,600000,MINUTE)}
        markets={'BTC':(sorted(bars),bars,[])}
        a=simulate(events,markets,1,0,600000,30000);b=simulate(events,markets,1,0,600000,300000)
        self.assertEqual(a['trades'],2);self.assertEqual(b['trades'],2)
        self.assertNotEqual(a['fees_usd'],b['fees_usd'])
    def test_missing_delayed_bar_is_not_zero(self):
        with self.assertRaisesRegex(ValueError,'missing delayed candle'):
            simulate([(1000,'BTC',1)],{'BTC':([0,180000],{0:(100,100),180000:(100,100)},[])},1,0,300000,30000)
    def test_same_ms_chain(self):
        base=dict(coin='BTC',time=1000,side='B',sz='1')
        self.assertEqual(targets([{**base,'startPosition':'1'},{**base,'startPosition':'0'}]),[(1000,'BTC',2)])
if __name__=='__main__':unittest.main()
