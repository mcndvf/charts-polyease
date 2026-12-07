import test from 'node:test'
import assert from 'node:assert/strict'
import {shareMarketUrl} from '../public/chart-share.mjs'
import {parseDeepLink} from '../public/deeplink.mjs'
test('share URL opens the same market and supported period without private context',()=>{
 for(const coin of ['BTC','xyz:GOLD','BINANCE:USDM:ETHUSDT','@107','PURR/USDC']){
  const url=new URL(shareMarketUrl(coin,'15m'))
  assert.equal(url.origin,'https://chats.polyease.app')
  const p=parseDeepLink(url.search)
  assert.equal(p.coin,coin);assert.equal(p.period,'15m')
  assert.equal(p.id,null);assert.equal(p.ref,null)
 }
 assert.equal(shareMarketUrl('<script>','bogus'),'https://chats.polyease.app/')
 assert.equal(parseDeepLink(new URL(shareMarketUrl('ETH','17m')).search).period,null)
})
