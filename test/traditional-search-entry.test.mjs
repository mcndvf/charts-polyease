import test from 'node:test'
import assert from 'node:assert/strict'
import {setupHref,providerQuery,matchingMarkets,requestedMarket} from '../public/traditional/search-entry.mjs'
import {LOCALES} from '../public/i18n/locales.mjs'
import {SEARCH_LABELS} from '../public/traditional/titles.mjs'
test('provider setup links preserve search intent without changing route or provider',()=>{
 for(const [provider,query] of [['alpaca','NASDAQ:NVDA'],['oanda','黄金'],['alpaca','AAPL & provider=oanda'],['oanda','EUR/USD']]){
  const u=new URL(setupHref(provider,query),'https://chats.polyease.app')
  assert.equal(u.pathname,'/traditional/');assert.equal(u.searchParams.get('provider'),provider);assert.equal(u.searchParams.get('symbol'),query)
 }
 assert.throws(()=>setupHref('https://other.example'),/invalid_provider/)
 assert.equal(new URL(setupHref('oanda','a'.repeat(300)),'https://chats.polyease.app').searchParams.get('symbol').length,80)
})
test('provider-specific aliases and exact matching do not invent listing availability',()=>{
 assert.equal(providerQuery('oanda','黄金'),'XAUUSD');assert.equal(providerQuery('oanda','xyz:GOLD'),'XAUUSD')
 assert.equal(providerQuery('alpaca','NASDAQ:NVDA'),'NVDA');assert.equal(providerQuery('alpaca','英伟达'),'NVDA')
 const entries=[{symbol:'XAU_USD',name:'Gold'},{symbol:'EUR_USD',name:'EUR/USD'}]
 assert.equal(requestedMarket(entries,'XAUUSD').symbol,'XAU_USD')
 assert.deepEqual(matchingMarkets(entries,'EUR/USD'),[entries[1]])
 assert.equal(requestedMarket(entries,'USD'),null);assert.equal(matchingMarkets(entries,'USD').length,2)
 assert.equal(requestedMarket(entries,'BTC'),null);assert.deepEqual(matchingMarkets(entries,'BTC'),[])
})
test('search setup labels cover all shared locales',()=>{
 assert.deepEqual(Object.keys(SEARCH_LABELS),LOCALES)
 for(const v of Object.values(SEARCH_LABELS))for(const k of ['oanda','alpaca','connect','help'])assert.ok(v[k])
})
