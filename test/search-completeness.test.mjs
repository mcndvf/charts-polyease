import test from 'node:test'
import assert from 'node:assert/strict'
import {describeMarket,readSpotCatalog,searchMarkets} from '../public/market-catalog.mjs'
import {matchingMarkets,requestedMarket} from '../public/traditional/search-entry.mjs'
import {createDirectMarket} from '../public/traditional/client.mjs'
import {matchesSearch,searchQuery} from '../public/search-match.mjs'
const catalog=['BTC','xyz:GOLD','xyz:NVDA','io:NVDA','xyz:SOXL','io:OAI','io:ANTH','para:ANTH','xyz:ANT','xyz:EUR','BINANCE:SPOT:BTCUSDT','BINANCE:USDM:BTCUSDT'].map(c=>describeMarket(c))
catalog.push(...readSpotCatalog([{tokens:[{index:846,name:'SPYX',fullName:'Wrapped SP500 xStock'},{index:150,name:'HYPE'},{index:0,name:'USDC'}],universe:[{name:'@703',tokens:[846,0]},{name:'@107',tokens:[150,0]}]},[]]))
// Binance exchangeInfo supplies the pair at runtime; retain that identity here.
for(const e of catalog.filter(e=>e.coin.startsWith('BINANCE:'))){e.ticker='BTC';e.pair='BTC/USDT';e.names=['BTCUSDT']}
test('ordinary market queries match canonical IDs, aliases, venues, asset types and pair formats',()=>{
 for(const [q,id] of [['xyz gold','xyz:GOLD'],['hyperliquid gold','xyz:GOLD'],['gold perp','xyz:GOLD'],['GOLD USD','xyz:GOLD'],['NVDA stock','xyz:NVDA'],['NVIDIA XYZ','xyz:NVDA'],['binance btcusdt','BINANCE:SPOT:BTCUSDT'],['BTC/USDT','BINANCE:USDM:BTCUSDT'],['OpenAI','io:OAI'],['Anthropic','io:ANTH'],['Anthropic','para:ANTH'],['Anthropic','xyz:ANT'],['S&P500 ETF','@703'],['SPYX USDC','@703'],['HYPE USDC','@107'],['半导体 三倍 做多','xyz:SOXL'],['ＸＡＵＵＳＤ','xyz:GOLD'],['XAU USD','xyz:GOLD']])assert.ok(searchMarkets(catalog,{query:q}).some(x=>x.coin===id),q+' -> '+id)
 assert.equal(searchMarkets(catalog,{query:'xyz:GOLD'})[0].coin,'xyz:GOLD')
 assert.deepEqual(searchMarkets(catalog,{query:'binance btcusdt',type:'spot'}).map(x=>x.coin),['BINANCE:SPOT:BTCUSDT'])
 assert.deepEqual(searchMarkets(catalog,{query:'gold perp',type:'spot'}),[])
 assert.deepEqual(searchMarkets(catalog,{query:'unknown-gold-asset-999'}),[])
 assert.deepEqual(searchMarkets(catalog.filter(e=>e.coin!=='io:OAI'),{query:'OpenAI'}),[])
 assert.equal(searchMarkets(catalog,{query:'NVDA stock',category:'stock'}).length,2)
})
test('authorized OANDA catalog uses identical normalization and multi-keyword matching without introducing unavailable instruments',async()=>{
 const client=createDirectMarket({provider:'oanda',environment:'practice',token:'fixture',fetcher:async(u,o)=>{assert.equal(o.headers.Authorization,'Bearer fixture');return Response.json(u.pathname.endsWith('/accounts')?{accounts:[{id:'123-456'}]}:{instruments:[{name:'XAU_USD',displayName:'Gold',type:'METAL'},{name:'XAU_EUR',displayName:'Gold/EUR',type:'METAL'},{name:'EUR_USD',displayName:'EUR/USD',type:'CURRENCY'},{name:'SPX500_USD',type:'CFD'}]})}})
 try{const e=await client.catalog();for(const q of ['gold usd','黄金 美元','XAU USD','XAU/USD','ＸＡＵＵＳＤ','OANDA gold USD','Gold CFD USD','OANDA:XAU_USD:MID'])assert.ok(matchingMarkets(e,q,'oanda').some(x=>x.symbol==='XAU_USD'),q)
 assert.deepEqual(matchingMarkets(e,'gold USD','oanda').map(x=>x.symbol),['XAU_USD']);assert.deepEqual(matchingMarkets(e,'gold EUR','oanda').map(x=>x.symbol),['XAU_EUR']);assert.equal(matchingMarkets(e,'欧元','oanda')[0].symbol,'EUR_USD');assert.deepEqual(matchingMarkets(e,'SPX500','oanda'),[]);assert.deepEqual(matchingMarkets(e,'binance gold','oanda'),[]);assert.equal(requestedMarket(e,'gold USD'),null);assert.equal(requestedMarket(e,'XAU/USD').symbol,'XAU_USD')
 }finally{client.close()}
})
test('authorized Alpaca catalog searches ticker, company aliases, exchange and category without inventing missing or inactive equities',async()=>{
 const client=createDirectMarket({provider:'alpaca',environment:'practice',key:'fixture',secret:'fixture',fetcher:async(u,o)=>{assert.equal(o.headers['APCA-API-KEY-ID'],'fixture');return Response.json([{symbol:'NVDA',name:'NVIDIA Corporation',class:'us_equity',status:'active',exchange:'NASDAQ'},{symbol:'SPY',name:'SPDR S&P 500 ETF Trust',class:'us_equity',status:'active',exchange:'ARCA'},{symbol:'AAPL',name:'Apple Inc.',class:'us_equity',status:'inactive',exchange:'NASDAQ'}])}})
 try{const e=await client.catalog();for(const q of ['英伟达','NVIDIA stock','NASDAQ NVDA','Alpaca NVIDIA','ＮＶＤＡ','NVIDIA Corporation'])assert.ok(matchingMarkets(e,q,'alpaca').some(x=>x.symbol==='NVDA'),q);for(const q of ['SPY ETF','S&P500 ETF','SPDR S&P 500 ETF','ARCA SPY'])assert.ok(matchingMarkets(e,q,'alpaca').some(x=>x.symbol==='SPY'),q);assert.deepEqual(matchingMarkets(e,'苹果','alpaca'),[]);assert.deepEqual(matchingMarkets(e,'NYSE NVDA','alpaca'),[]);assert.equal(requestedMarket(e,'NVIDIA stock'),null)}finally{client.close()}
})
test('shared directory matching spans fields without concatenating unrelated records',()=>{
 const record={id:'hyperliquid-rest',names:['Hyperliquid REST','加密现货与永续合约','crypto','Info API']};assert.ok(matchesSearch(searchQuery('crypto Hyperliquid'),record));assert.ok(!matchesSearch(searchQuery('crypto Alpaca'),record))
})

import {LOCALES} from '../public/i18n/locales.mjs'
import {localizedSearchRows} from '../public/search-aliases.mjs'
import {readBinanceCatalog} from '../public/binance-market.mjs'
test('all 17 UI locales: localized gold, crypto, equity and type aliases match public and authorized provider catalogs',()=>{
 assert.deepEqual(Object.keys(localizedSearchRows),LOCALES)
 const gold=[{symbol:'XAU_USD',id:'OANDA:XAU_USD:MID',name:'Gold',category:'commodity'}],nvda=[{symbol:'NVDA',id:'ALPACA:IEX:NVDA:TRADE:RAW',name:'NVIDIA Corporation',exchange:'NASDAQ',category:'equity'}]
 const bin=readBinanceCatalog({symbols:[{symbol:'NVDAUSDT',baseAsset:'NVDA',quoteAsset:'USDT',status:'TRADING',contractType:'PERPETUAL',underlyingType:'EQUITY'},{symbol:'XAUUSDT',baseAsset:'XAU',quoteAsset:'USDT',status:'TRADING',contractType:'PERPETUAL',underlyingType:'COMMODITY'},{symbol:'BTCUSDT',baseAsset:'BTC',quoteAsset:'USDT',status:'TRADING',contractType:'PERPETUAL'}]},'USDM')
 for(const [locale,row] of Object.entries(localizedSearchRows)){
  const parts=row.split('|').map(s=>s.split(',')[0]),[g,,btc,,,n]=parts,stock=parts[18],perp=parts[24],cfd=parts[26],usd=parts[17]
  for(const [q,coin] of [[g,'xyz:GOLD'],[g+' '+perp,'xyz:GOLD'],[btc,'BTC'],[n+' '+stock,'xyz:NVDA'],[g+' '+usd,'xyz:GOLD']])assert.ok(searchMarkets(catalog,{query:q}).some(x=>x.coin===coin),locale+': '+q)
  for(const [q,coin] of [[n+' '+stock,'BINANCE:USDM:NVDAUSDT'],[g+' '+perp,'BINANCE:USDM:XAUUSDT'],[btc,'BINANCE:USDM:BTCUSDT']])assert.ok(searchMarkets(bin,{query:q}).some(x=>x.coin===coin),locale+': '+q)
  assert.equal(matchingMarkets(gold,g+' '+cfd,'oanda')[0]?.symbol,'XAU_USD',locale)
  assert.equal(matchingMarkets(gold,g+' '+usd,'oanda')[0]?.symbol,'XAU_USD',locale)
  assert.equal(matchingMarkets(nvda,n+' '+stock,'alpaca')[0]?.symbol,'NVDA',locale)
 }
 for(const q of ['黄金永续','黃金永續','ゴールド無期限','ทองคำสัญญาไม่มีกำหนดอายุ','v ang'.replace(' ',''),'altin'])assert.ok(searchMarkets(catalog,{query:q}).some(x=>x.coin==='xyz:GOLD'),q)
 assert.equal(matchingMarkets([{symbol:'CL',name:'Colgate-Palmolive Co',exchange:'NYSE',category:'equity'}],'crude oil','alpaca').length,0)
 assert.equal(matchingMarkets([{symbol:'CL',name:'Colgate-Palmolive Co',exchange:'NYSE',category:'equity'}],'原油','alpaca').length,0)
 assert.equal(searchMarkets([describeMarket('GOLD')],{query:'黄金'}).length,0)
})
