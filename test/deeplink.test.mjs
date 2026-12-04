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

import {readPublicPreset,applyPublicPreset} from '../public/deeplink.mjs'
test('public presets have fixed bounded layouts and preserve existing pane data',()=>{
 const state={layout:1,panes:[{coin:'ETH',period:'1d',drawingsByMarket:{saved:[1]},indicators:[{name:'MA'}]}],layoutGeometry:{shape:'grid'}}
 const make=()=>({drawingsByMarket:{},indicators:[]})
 const c=readPublicPreset('?preset=compare');assert.equal(applyPublicPreset(state,c,make),true);assert.equal(state.layout,4)
 assert.deepEqual(state.panes.map(p=>p.coin),['BTC','ETH','SOL','HYPE'])
 assert.deepEqual(state.panes[0].drawingsByMarket,{saved:[1]});assert.deepEqual(state.panes[0].indicators,[{name:'MA'}])
 assert.equal(applyPublicPreset(state,readPublicPreset('?preset=16-charts'),make),true);assert.equal(state.layout,16);assert.equal(new Set(state.panes.map(p=>p.coin+':'+p.period)).size,16)
 assert.equal(readPublicPreset('?preset=10000'),null)
 assert.equal(coinFromIdentity('HYPERLIQUID:PERP:xyz:GOLD:USD:TRADE'),'xyz:GOLD')
})

test('spot routing deep links preserve exchange routing ids',()=>{for(const coin of ['@703','PURR/USDC'])assert.equal(parseDeepLink(buildDeepLink({coin,period:'1h'}).slice(1)).coin,coin)})

import {buildWalletOpeningLink,parseWalletOpeningLink} from '../public/deeplink.mjs'
test('wallet opening route carries only market, direction and historical timestamp',()=>{
 const draft={wallet:'0x'+'a'.repeat(40),coin:'xyz:XYZ100',side:'short',time:1760000000000}
 const url=buildWalletOpeningLink(draft)
 assert.deepEqual(parseWalletOpeningLink(url.slice(1)+'&amount=50000&leverage=50&oneClick=true'),draft)
 assert.equal(parseWalletOpeningLink(url.slice(1)+'&research_wallet='+draft.wallet),null)
 assert.equal(parseWalletOpeningLink(url.slice(1)+'&side=long'),null)
 assert.equal(buildWalletOpeningLink({...draft,coin:'@123'}),null)
 assert.equal(buildWalletOpeningLink({...draft,side:'buy'}),null)
})

import {walletOpeningResume,rememberWalletOpening,openingFillPrice,WALLET_OPENING_RESUME_KEY} from '../public/deeplink.mjs'
test('wallet opening continuation stores only the canonical public reference',()=>{
 const storage=new Map();const store={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)}
 const draft={wallet:'0x'+'b'.repeat(40),coin:'BTC',side:'short',time:1760000000000}
 rememberWalletOpening(store,{...draft,amount:1000,leverage:10,authorization:'secret'})
 assert.deepEqual(walletOpeningResume('',store),draft)
 assert.deepEqual(walletOpeningResume('?google_login=failed',store),draft)
 assert.equal(walletOpeningResume('?coin=ETH',store),null)
 assert.deepEqual(walletOpeningResume(buildWalletOpeningLink({...draft,side:'long'}).slice(1),store),{...draft,side:'long'})
 assert.equal(storage.get(WALLET_OPENING_RESUME_KEY).includes('secret'),false)
 rememberWalletOpening(store,null)
 assert.equal(walletOpeningResume('',store),null)
})
test('opening reference price only uses an exact unambiguous public opening fill',()=>{
 const draft={wallet:'0x'+'a'.repeat(40),coin:'BTC',side:'long',time:1760000000000}
 const fill={coin:'BTC',side:'B',dir:'Open Long',time:draft.time,startPosition:'0',px:'100.25'}
 assert.equal(openingFillPrice([fill],draft),100.25)
 assert.equal(openingFillPrice([{...fill,startPosition:'1'}],draft),null)
 assert.equal(openingFillPrice([{...fill,time:draft.time+1}],draft),null)
 assert.equal(openingFillPrice([fill,{...fill,px:'101'}],draft),null)
 assert.equal(openingFillPrice([{...fill,side:'A'}],draft),null)
})
