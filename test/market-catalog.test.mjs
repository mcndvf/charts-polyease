import {test} from 'node:test'
import assert from 'node:assert/strict'
import {describeMarket,readCatalog,isEmptyHip3Catalog,readSpotCatalog,marketSource,searchMarkets} from '../public/market-catalog.mjs'
import {market,seriesKey,importCandidates} from '../public/market.mjs'
import {canonicalInfo,canonicalSub} from '../services/data/market-hub.mjs'
test('native and XYZ catalog retain exact identifiers and only list active exchange markets',()=>{
 const raw=[{universe:[{name:'xyz:NVDA'},{name:'xyz:DELISTED',isDelisted:true},{name:'xyz:UNKNOWN'},{name:'BTC'}]},[{dayNtlVlm:'90'},{},{dayNtlVlm:'2'},{}]]
 const list=readCatalog(raw,'xyz');assert.deepEqual(list.map(x=>x.coin),['xyz:NVDA','xyz:UNKNOWN'])
 assert.equal(list[0].category,'stock');assert.equal(list[1].category,'other')
 assert.notEqual(market('NVDA').id,market('xyz:NVDA').id);assert.notEqual(seriesKey({coin:'NVDA',period:'1h'}),seriesKey({coin:'xyz:NVDA',period:'1h'}))
})
test('ticker, English/Chinese company names, category and popularity search',()=>{
 const list=['BTC','ETH','NVDA','xyz:NVDA','xyz:TSLA','xyz:XYZ100','xyz:SP500','xyz:GOLD','xyz:SOXL'].map((c,i)=>describeMarket(c,{dayNtlVlm:String(i+1)}))
 for(const query of ['英伟达','輝達','NVIDIA','xyz:NVDA'])assert.equal(searchMarkets(list,{query})[0].coin,'xyz:NVDA')
 assert.equal(searchMarkets(list,{query:'NVDA',category:'stock'})[0].coin,'xyz:NVDA')
 assert.equal(searchMarkets(list,{query:'纳斯达克'})[0].coin,'xyz:XYZ100')
 assert.equal(searchMarkets(list,{query:'标普500'})[0].coin,'xyz:SP500')
 assert.equal(searchMarkets(list,{query:'黄金'})[0].coin,'xyz:GOLD')
 assert.equal(searchMarkets(list,{category:'etf'})[0].coin,'xyz:SOXL')
 assert.equal(searchMarkets(list,{query:'不存在'}) .length,0)
 assert.equal(searchMarkets(list,{favorites:['BTC']})[0].coin,'BTC')
})
test('shared candidate namespaces are distinct and rejects unsupported dex',()=>{
 const now=Date.now()
 assert.notEqual(canonicalInfo({type:'meta'},now).key,canonicalInfo({type:'meta',dex:'xyz'},now).key)
 assert.notEqual(canonicalSub({type:'allMids'}).key,canonicalSub({type:'allMids',dex:'xyz'}).key)
 assert.throws(()=>canonicalInfo({type:'meta',dex:'unverified'},now))
})
test('market snapshots keep genuine same-market change and omit unavailable derivative facts',()=>{
 const native=describeMarket('BTC',{markPx:'105',prevDayPx:'100',dayNtlVlm:'1200',funding:'0.0001',openInterest:'32'})
 const hip3=describeMarket('xyz:BTC',{markPx:'70',prevDayPx:'100'})
 assert.equal(native.change24h,5);assert.equal(hip3.change24h,-30);assert.equal(native.changeAmount24h,5);assert.equal(hip3.changeAmount24h,-30);assert.equal(native.volume,1200);assert.equal(native.funding,0.0001);assert.equal(native.openInterest,32)
 assert.equal(describeMarket('BTC',{markPx:'105'}).change24h,null);assert.equal(describeMarket('BTC',{markPx:'105'}).changeAmount24h,null)
 const spot=readSpotCatalog([{tokens:[{index:0,name:'USDC'},{index:1,name:'BTC'}],universe:[{name:'@10',tokens:[1,0]}]},[{coin:'@10',dayNtlVlm:'20'}]])[0]
 assert.equal(spot.change24h,null);assert.equal(spot.changeAmount24h,null);assert.equal(spot.mark,undefined);assert.equal(spot.funding,undefined)
})

test('spot catalog resolves exchange pair identities and preserves native symbols',()=>{
 const raw=[{tokens:[{index:0,name:'USDC'},{index:846,name:'SPYX',fullName:'Wrapped SP500 xStock'},{index:312,name:'USPYX',fullName:'Unit SP500 xStock'},{index:1,name:'PURR'}],universe:[{name:'@703',tokens:[846,0]},{name:'@189',tokens:[312,0]},{name:'PURR/USDC',tokens:[1,0]},{name:'@999',tokens:[999,0]},{name:'@998',tokens:[846,0],isDelisted:true}]},[{coin:'@189',dayNtlVlm:'0'},{coin:'@703',dayNtlVlm:'50'}]]
 const list=readSpotCatalog(raw);assert.deepEqual(list.map(x=>x.coin),['@703','@189','PURR/USDC'])
 assert.equal(list[0].pair,'SPYX/USDC');assert.equal(list[0].volume,50)
 assert.equal(searchMarkets(list,{query:'SPYX'})[0].coin,'@703')
 assert.equal(searchMarkets(list,{query:'SPYX/USDC'})[0].coin,'@703')
 assert.equal(searchMarkets(list,{query:'标普500',category:'etf'})[0].coin,'@703')
 assert.equal(marketSource('@703'),'spot');assert.equal(marketSource('BTC'),'')
 assert.equal(market('@703').type,'SPOT');assert.notEqual(market('@703').id,market('SPYX').id)
 assert.equal(importCandidates(market('@703').id,new Set(['@703']))[0].coin,'@703')
})

test('market-type and asset-category filters are independent and preserve equal tickers',()=>{
 const spot=readSpotCatalog([{tokens:[{index:0,name:'USDC'},{index:1,name:'BTC'},{index:846,name:'SPYX',fullName:'Wrapped SP500 xStock'}],universe:[{name:'@10',tokens:[1,0]},{name:'@703',tokens:[846,0]}]},[{coin:'@10',dayNtlVlm:'10'},{coin:'@703',dayNtlVlm:'1'}]])
 const list=[describeMarket('BTC'),describeMarket('xyz:SP500'),...spot]
 assert.deepEqual(searchMarkets(list,{query:'BTC',type:'spot'}).map(e=>e.coin),['@10'])
 assert.deepEqual(searchMarkets(list,{query:'BTC',type:'perp'}).map(e=>e.coin),['BTC'])
 assert.deepEqual(searchMarkets(list,{type:'spot',category:'etf'}).map(e=>e.coin),['@703'])
})

test('spot pair import never silently maps to same-name perpetual',()=>{
 const known=new Set(['BTC','@10']),catalog=[{coin:'@10',pair:'BTC/USDC'}]
 assert.deepEqual(importCandidates('BTC/USDC',known,catalog),[{coin:'@10',match:'canonical'}])
 assert.deepEqual(importCandidates('BTC/USDC',known),[])
 assert.deepEqual(importCandidates('HYPERLIQUID:PERP:@10:USD:TRADE',known),[])
})

test('valid empty or entirely delisted HIP-3 catalogs are not request failures',()=>{
 const raw=[{universe:[{name:'flx:TSLA',isDelisted:true}]},[{}]]
 assert.deepEqual(readCatalog(raw,'flx'),[])
 assert.equal(isEmptyHip3Catalog(raw,'flx'),true)
 assert.equal(isEmptyHip3Catalog([{universe:[]},[]],'flx'),true)
 assert.equal(isEmptyHip3Catalog([{universe:[]},[]],''),false)
 assert.equal(isEmptyHip3Catalog([{universe:[]},[]],'spot'),false)
 assert.equal(isEmptyHip3Catalog([{universe:[]},null],'flx'),false)
 assert.equal(isEmptyHip3Catalog([{universe:[{name:'flx:TSLA'}]},[{}]],'flx'),false)
 assert.equal(isEmptyHip3Catalog([{universe:[{name:'xyz:TSLA',isDelisted:true}]},[{}]],'flx'),false)
 assert.equal(isEmptyHip3Catalog([{universe:[{name:'flx:TSLA',isDelisted:true}]},[]],'flx'),false)
 assert.throws(()=>readCatalog([{universe:[{name:'flx:TSLA'}]},[]],'flx'))
})

test('HIP-3 discovery handles sparse slots, new venues and failure without silently claiming full coverage',async()=>{
 const {readPerpDexes,discoverPerpDexes}=await import('../public/market-catalog.mjs')
 assert.deepEqual(readPerpDexes([null,{name:'xyz'},null,{name:'para'},{name:'io'},{name:'para'}]),['xyz','para','io'])
 assert.throws(()=>readPerpDexes([null,{name:'spot'}]))
 assert.throws(()=>readPerpDexes([null,{name:'xyz/invalid'}]))
 assert.deepEqual(await discoverPerpDexes(async()=>{throw Error('unavailable')}),{dexes:['xyz'],failed:true})
 assert.deepEqual(await discoverPerpDexes(async()=>[null]),{dexes:[],failed:false})
})

test('known HIP-3 markets support popular aliases and asset filters without merging venue identities',()=>{
 const list=['NVDA','xyz:NVDA','io:NVDA','para:AVGO','para:SMH','para:BTCD','xyz:GOLD','xyz:XYZ100','xyz:EUR','mkts:BVIV','unknown:NVDA'].map(c=>describeMarket(c))
 assert.deepEqual(searchMarkets(list,{query:'NVIDIA',category:'stock'}).map(e=>e.coin).sort(),['io:NVDA','xyz:NVDA'])
 assert.deepEqual(searchMarkets(list,{query:'XAUUSD'}).map(e=>e.coin),['xyz:GOLD'])
 assert.deepEqual(searchMarkets(list,{query:'NAS100'}).map(e=>e.coin),['xyz:XYZ100'])
 assert.deepEqual(searchMarkets(list,{query:'EURUSD'}).map(e=>e.coin),['xyz:EUR'])
 assert.deepEqual(searchMarkets(list,{query:'BTC.D'}).map(e=>e.coin),['para:BTCD'])
 assert.equal(describeMarket('para:SMH').category,'etf')
 assert.equal(describeMarket('unknown:NVDA').category,'other')
 assert.equal(describeMarket('NVDA').category,'crypto')
 assert.notEqual(market('xyz:NVDA').id,market('io:NVDA').id)
})

test('Hyperliquid catalog derives the exact exchange price tick',async()=>{
 const {hyperliquidTickSize}=await import('../public/market-catalog.mjs')
 assert.equal(hyperliquidTickSize(95000,5),1)
 assert.equal(hyperliquidTickSize(3500,4),0.1)
 assert.equal(hyperliquidTickSize(150,2),0.01)
 assert.equal(hyperliquidTickSize(0.1234,0),0.00001)
 assert.equal(hyperliquidTickSize(0.001234,0),0.000001)
 assert.equal(hyperliquidTickSize(250000,5),1)
 assert.equal(hyperliquidTickSize(0.5,2,8),0.00001)
 assert.equal(hyperliquidTickSize(null,2),undefined)
 assert.equal(hyperliquidTickSize(10,undefined),undefined)
 const [btc]=readCatalog([{universe:[{name:'BTC',szDecimals:5}]},[{markPx:'95000.0'}]])
 assert.equal(btc.tickSize,1)
 const [plain]=readCatalog([{universe:[{name:'ETH'}]},[{markPx:'3500'}]])
 assert.equal(plain.tickSize,undefined)
})
