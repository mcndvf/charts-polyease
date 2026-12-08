import unittest
from wallet_daily_content import build, DAY

class DailyContentTests(unittest.TestCase):
    def test_recorded_fill_and_missing_samples(self):
        now=1796772000000
        a='0x'+'a'*40
        snapshot=dict(schema='charts.public-wallet-research.v1',wallets=[dict(address=a)])
        observation=dict(schema='charts.wallet-observation.v1',wallets={})
        trade=dict(coin='BTC',direction='Open Long',time=now-1000,price=50000,size=2)
        profiles=dict(schema='charts.wallet-profiles.v1',wallets={a:dict(fills=dict(data=dict(end_ms=now,recent=[trade])))})
        result=build(snapshot,observation,profiles,now)
        self.assertEqual(result['available_weekly_samples'],0)
        self.assertEqual(len(result['items']),1)
        item=result['items'][0]
        self.assertIn('not necessarily a new position',item['text'])
        self.assertIn('utm_content=',item['x_url'])
        self.assertIn('utm_source=telegram',item['telegram_url'])
        self.assertEqual(build(snapshot,observation,profiles,now,[item['event_key']])['status'],'NO_ELIGIBLE_CONTENT')
        self.assertEqual(build(snapshot,observation,profiles,now+2*DAY)['items'],[])
if __name__=='__main__':
    unittest.main()
