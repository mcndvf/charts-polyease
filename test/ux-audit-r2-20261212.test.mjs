// Regression tests for the 2026-12-12 second-round UX audit fixes.
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import test from 'node:test'
import catalog from '../public/i18n/catalog.mjs'
import {LOCALES,loadLocale,translate} from '../public/i18n/runtime.mjs'
import {describeMarket,searchMarkets} from '../public/market-catalog.mjs'
import {marketDescriptionText} from '../public/market-display-locale.mjs'
import {bookLadder} from '../public/live-book.mjs'
import {pineCompletions,pineErrorLine} from '../public/pine-code-editor.mjs'

const read=path=>readFile(new URL('../'+path,import.meta.url),'utf8')

test('PEPE and BONK find the Hyperliquid k-unit perps before spot and Binance pairs', ()=>{
 const perp=coin=>({...describeMarket(coin),volume:4_300_000})
 const entries=[
  {coin:'@1',dex:'',source:'spot',ticker:'PEPE',pair:'PEPE/USDC',category:'crypto',names:['PEPE/USDC'],volume:0},
  {coin:'BINANCE:SPOT:BONKTRY',ticker:'BONK',pair:'BONK/TRY',category:'crypto',names:[],volume:null},
  perp('kPEPE'),perp('kBONK'),perp('BTC')
 ]
 assert.ok(describeMarket('kPEPE').names.includes('PEPE'))
 assert.deepEqual(describeMarket('BTC').names.includes('TC'),false)
 assert.equal(searchMarkets(entries,{query:'PEPE'})[0].coin,'kPEPE')
 assert.equal(searchMarkets(entries,{query:'BONK'})[0].coin,'kBONK')
 assert.equal(searchMarkets(entries,{query:'BTC'})[0].coin,'BTC')
})

test('HYPE is not described as "Hyperliquid · Hyperliquid · Perpetuals"', ()=>{
 const text=marketDescriptionText({coin:'HYPE',names:['Hyperliquid'],category:'crypto'},'Hyperliquid · Perpetuals','en')
 assert.equal(text.match(/Hyperliquid/g).length,1)
})

test('order book ladder accumulates size and reports spread', ()=>{
 const book=bookLadder([[{px:'100.0',sz:'2',n:1},{px:'99.5',sz:'3',n:2}],[{px:'100.5',sz:'1',n:1},{px:'101',sz:'4',n:1}]],12)
 assert.deepEqual(book.bids.map(l=>l.total),[2,5])
 assert.deepEqual(book.asks.map(l=>l.total),[1,5])
 assert.equal(book.spread,0.5)
 assert.equal(book.maxTotal,5)
 assert.deepEqual(bookLadder(null).bids,[])
})

test('Pine editor completes namespace members and finds error lines', ()=>{
 assert.deepEqual(pineCompletions('plot(ta.sm',10).items.map(x=>x.label),['ta.sma'])
 assert.equal(pineCompletions('// ta.sm',8),null)
 assert.ok(pineCompletions('x = plo',7).items.some(x=>x.label==='plotshape'))
 assert.deepEqual(pineErrorLine('expected RPAREN to close call arguments (L4:1)'),{line:4,column:1})
 assert.equal(pineErrorLine('no position'),null)
})

test('new UI strings exist in every locale', async()=>{
 const keys=['相关度','涨幅榜','跌幅榜','盘口与成交','盘口','最新成交','累计','价差','正在连接盘口…','等待成交…','此市场暂无实时盘口，可在标的详情查看快照。','本地时间','时区','同组图表同步品种、周期、光标']
 for(const key of keys)assert.ok(Object.hasOwn(catalog,key),key)
 for(const l of LOCALES){await loadLocale(l);for(const key of keys){const v=translate(key,l);assert.ok(v,l+' '+key);if(!l.startsWith('zh')&&l!=='ja')assert.doesNotMatch(v,/[㐀-鿿]/,l+' '+key)}}
})

test('page wiring for round-2 fixes', async()=>{
 const app=await read('public/app.js'),html=await read('public/index.html'),css=await read('public/style.css')
 assert.match(html,/<details id="live-book"[^>]*>.*<div id="live-book-body"><\/div><\/details>/)
 assert.match(html,/<select id="timezone-select"/)
 assert.match(app,/wanted\.set\('book:'\+coin,\{type:'l2Book',coin\}\)/)
 assert.match(app,/accountHub\.open\(accountFeed\.active\|\|previewAddr\?'overview':'order'\)/)
 assert.match(app,/timezone: chartTimezone\(\)/)
 assert.match(app,/precision:mounted\.chart\.getPriceVolumePrecision\(\)\.price/)
 assert.match(css,/margin-bottom:-24px/)
})

test('the live order book only subscribes to WebSocket trades; actual observed consumers control REST seeds independently',async()=>{
 const source=await read('public/app.js'),section=source.slice(source.indexOf('function subscriptions()'),source.indexOf('function receiveCandle('))
 assert.ok(section.indexOf('const seededCoins=')<section.indexOf('const coin=liveBookCoin()'))
 assert.match(section,/for\(const coin of seededCoins\)void seedTradeFeed\(coin\)/)
 assert.doesNotMatch(section,/if\(subscription.type==='trades'\)void seedTradeFeed/)
 assert.match(section,/!seededCoins.has\(coin\).*seedController\?\.abort\(\)/)
 assert.match(source,/fullWindowRead=candleRead\|\|metadataRead\|\|capacityRead\|\|tradeSeedRead/)
 assert.match(source,/api\(\{type:'recentTrades',coin\},false,false,false,f.seedController.signal\)/)
})
