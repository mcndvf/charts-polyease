import test from 'node:test'
import assert from 'node:assert/strict'
import {buildDeepLink,parseDeepLink,coinFromIdentity} from '../public/deeplink.mjs'
test('identity to coin',()=>{
  assert.equal(coinFromIdentity('HYPERLIQUID:PERP:BTC:USD:TRADE'),'BTC')
  assert.equal(coinFromIdentity('xyz:GOLD'),'xyz:GOLD')
  assert.equal(coinFromIdentity('<script>'),null)
})
test('round trip',()=>{
  const url=buildDeepLink({coin:'HYPERLIQUID:PERP:ETH:USD:TRADE',period:'15m',t:1760000000000,ref:'alert',id:'a1',view:'trigger'})
  assert.deepEqual(parseDeepLink(url.slice(1)),{coin:'ETH',period:'15m',t:1760000000000,ref:'alert',id:'a1',view:'trigger'})
})
test('rejects bad input',()=>{
  assert.equal(parseDeepLink(''),null)
  assert.equal(parseDeepLink('?coin=%3Cx%3E&period=zz&t=12'),null)
  const p=parseDeepLink('?coin=BTC&t=1760000000000&view=evil')
  assert.equal(p.view,'trigger');assert.equal(p.period,null)
  assert.equal(buildDeepLink({}),'/')
})
import {publicLink} from '../services/alerts/notify.mjs'
test('alert notification link',()=>{
  const ev={id:'e1',evidence:{sourceIdentity:'HYPERLIQUID:PERP:BTC:USD:TRADE',barTimestamp:1760000000000,rule:{period:'1h'}}}
  assert.equal(publicLink({},ev),null)
  assert.equal(publicLink({CHARTS_PUBLIC_URL:'http://x.test'},ev),null)
  const link=publicLink({CHARTS_PUBLIC_URL:'https://charts.example/app'},ev)
  assert.equal(link,'https://charts.example/?coin=BTC&period=1h&t=1760000000000&ref=alert&id=e1&view=trigger')
})
