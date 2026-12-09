import unittest
from wallet_daily_content import build, DAY, exact_fill_url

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
    def test_exact_history_url_only_for_verified_fill(self):
        a='0x'+'a'*40;content='20261208_abcdef123456'
        fill=dict(coin='BTC',time=1796772000000,price=50000,size=2,tid='123456789',direction='Open Long')
        chart=dict(kind='candles',coin='BTC',interval='5m',marker=dict(time=fill['time'],price=50000))
        url=exact_fill_url(a,fill,chart,content)
        self.assertEqual(url,'https://chats.polyease.app/?research_wallet='+a+'&coin=BTC&period=5m&fill_time=1796772000000&fill_tid=123456789&utm_source=telegram&utm_medium=social&utm_campaign=wallet_activity&utm_content='+content)
        self.assertNotIn('share=',url)
        for bad_fill,bad_chart in [({**fill,'tid':None},chart),({**fill,'tid':'1e9'},chart),(fill,None),(fill,{**chart,'kind':'pnl'}),
                                   (fill,{**chart,'marker':dict(time=fill['time'],price=49999)}),(fill,{**chart,'coin':'ETH'}),(fill,{**chart,'interval':'1d'}),({**fill,'time':True},chart)]:
            self.assertIsNone(exact_fill_url(a,bad_fill,bad_chart,content))
        self.assertIsNone(exact_fill_url(None,fill,chart,content))

if __name__=='__main__':
    unittest.main()
