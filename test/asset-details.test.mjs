import test from 'node:test'
import assert from 'node:assert/strict'
import {contractDetails,marketPerformance,bookDetails,bookExecution} from '../public/asset-details.mjs'
import {readCatalog,describeMarket} from '../public/market-catalog.mjs'
const H=3600000,end=1000*H
const rows=Array.from({length:24},(_,i)=>({timestamp:end-(24-i)*H,closeTime:end-(23-i)*H-1,open:100+i,close:101+i,low:99+i,high:102+i}))
test('exact closed trade windows; do not invent unavailable history or use forming candle',()=>{
 const partial={timestamp:end,closeTime:end+H-1,open:124,close:1000,low:1,high:1000}
 const p=marketPerformance([{rows:[...rows,partial],interval:H}],end+100)
 assert(Math.abs(p.changes[1].change-24)<1e-10)
 assert.equal(p.changes[2].change,null)
 assert.deepEqual(p.range,{low:99,high:125,asOf:end})
 assert.equal(marketPerformance([{rows:rows.filter((_,i)=>i!==10),interval:H}],end+100).range,null)
 assert.equal(marketPerformance([{rows,interval:H}],end+2*H).range,null)
})
test('reference deviation and notional stay null without genuine values; spot has no derivatives stats',()=>{
 assert.equal(contractDetails({mark:100,openInterest:3},false),null)
 const c=contractDetails({mark:100,referencePrice:99,openInterest:3},true)
 assert.equal(c.notional,300);assert(Math.abs(c.basis-(100/99-1)*100)<1e-10)
 assert.equal(contractDetails({mark:100},true).notional,null)
 assert.equal(contractDetails({mark:100,referencePrice:0},true).basis,null)
})
test('only matching valid order book and real bid/ask; no crossed book',()=>{
 const raw={coin:'xyz:NVDA',time:end,levels:[[{px:'99',sz:'3'}],[{px:'101',sz:'5'}]]}
 assert.deepEqual(bookDetails(raw,'xyz:NVDA',false,end),{bid:99,ask:101,bidSize:3,askSize:5,spread:2,time:end,bids:[{price:99,size:3}],asks:[{price:101,size:5}]})
 assert.equal(bookDetails(raw,'NVDA',false,end),null)
 assert.equal(bookDetails({...raw,levels:[[{px:'102'}],[{px:'101'}]]},raw.coin,false,end),null)
 assert.equal(bookDetails({bidPrice:'1',askPrice:'2',bidQty:'3',askQty:'4'},'BINANCE:SPOT:X',true,end).bidSize,3)
})
test('Hyperliquid catalog carries oracle price and max leverage without inventing identity',()=>{
 const [e]=readCatalog([{universe:[{name:'xyz:NVDA',szDecimals:2,maxLeverage:5}]},[{markPx:'100',oraclePx:'99',openInterest:'2'}]],'xyz')
 assert.equal(e.referencePrice,99);assert.equal(e.maxLeverage,5);assert.equal(e.category,'stock')
 assert.equal(describeMarket('NVDA').names.length,0)
})
import {assetProfile,underlyingSession,externalSession,externalTransition,contractSnapshot,relatedSymbols} from '../public/asset-details.mjs'
import {ASSET_LOCALES,ASSET_EXTRA_LOCALES,ASSET_TRADER_LOCALES,assetText} from '../public/asset-detail-locale.mjs'
import {XYZ_REFERENCES} from '../public/xyz-reference.mjs'
import {LOCALES} from '../public/i18n/locales.mjs'
test('all 17 sidebar locales cover every newly authored label and data-status string',()=>{
 assert.deepEqual(Object.keys(ASSET_LOCALES),LOCALES)
 assert.deepEqual(Object.keys(ASSET_EXTRA_LOCALES),LOCALES)
 assert.deepEqual(Object.keys(ASSET_TRADER_LOCALES),LOCALES)
 for(const lang of LOCALES){
  assert.deepEqual(Object.keys(ASSET_LOCALES[lang]),Object.keys(ASSET_LOCALES.en))
  assert.deepEqual(Object.keys(ASSET_EXTRA_LOCALES[lang]),Object.keys(ASSET_EXTRA_LOCALES.en))
  assert.deepEqual(Object.keys(ASSET_TRADER_LOCALES[lang]),Object.keys(ASSET_TRADER_LOCALES.en))
  for(const key of [...Object.keys(ASSET_LOCALES.en),...Object.keys(ASSET_EXTRA_LOCALES.en),...Object.keys(ASSET_TRADER_LOCALES.en)])assert(assetText(lang,key).trim(),lang+' '+key)
  if(lang!=='en')assert.notEqual(assetText(lang,'Symbol details'),'Symbol details')
 }
})
test('all official XYZ identities have exact references; leveraged funds distinguish ETF from tracking target',()=>{
 assert.equal(Object.keys(XYZ_REFERENCES).length,125)
 for(const [coin,spec] of Object.entries(XYZ_REFERENCES)){
  const e=describeMarket(coin),p=assetProfile(e)
  assert.equal(e.category,spec[2]);assert(p.name&&p.underlying,coin)
 }
 const p=assetProfile(describeMarket('xyz:SNXX'))
 assert.equal(p.kind,'Exchange-traded fund');assert.equal(p.underlying,'Cboe BZX: SNXX');assert.equal(p.fundTarget,'Sandisk (SNDK)');assert.equal(p.leverage,2)
 assert.equal(assetProfile(describeMarket('xyz:SOXS')).leverage,-3)
 assert.equal(assetProfile(describeMarket('SNXX')).kind,'Digital asset')
 assert.equal(assetProfile(describeMarket('SNXX')).fundTarget,undefined)
 assert.equal(assetProfile(describeMarket('xyz:ANT')).preIPO,true)
})
test('underlying regular schedules use actual zone, holidays and early closes',()=>{
 const s=(coin,t)=>underlyingSession(describeMarket(coin),Date.parse(t))
 assert.equal(s('xyz:NVDA','2026-12-01T15:00:00Z').status,'Regular session')
 assert.equal(s('xyz:NVDA','2026-12-01T22:00:00Z').status,'Outside regular session')
 assert.equal(s('xyz:NVDA','2026-12-24T18:30:00Z').status,'Outside regular session')
 assert.equal(s('xyz:NVDA','2026-12-25T15:00:00Z').status,'Outside regular session')
 assert.equal(s('xyz:SKHX','2026-12-01T00:05:00Z').status,'Regular session')
 assert.equal(s('xyz:SKHX','2026-12-25T01:00:00Z').status,'Outside regular session')
 assert.equal(s('xyz:SKHX','2027-01-04T01:00:00Z').status,'Unverified')
 assert.equal(s('xyz:KIOXIA','2026-12-01T03:00:00Z').status,'Outside regular session')
 assert.equal(s('xyz:MINIMAX','2026-12-24T05:30:00Z').status,'Outside regular session')
 assert.equal(s('xyz:CAMBRICON','2026-12-01T02:00:00Z').status,'Regular session')
 assert.equal(s('xyz:RELIANCE','2026-12-01T04:00:00Z').status,'Regular session')
 assert.equal(s('NVDA','2026-12-01T15:00:00Z').status,'Unverified')
 assert.equal(s('xyz:ANT','2026-12-01T15:00:00Z').status,'Unverified')
})
test('external pricing window is separate from cash session, with maintenance gaps and no guessed future holidays',()=>{
 const s=(coin,t)=>externalSession(describeMarket(coin),Date.parse(t))
 assert.equal(s('xyz:NVDA','2026-12-01T22:00:00Z').status,'External pricing window')
 assert.equal(s('xyz:NVDA','2026-12-02T01:03:00Z').status,'Outside external pricing window')
 assert.equal(s('xyz:NVDA','2026-12-02T01:06:00Z').status,'External pricing window')
 assert.equal(s('xyz:NVDA','2026-12-25T15:00:00Z').status,'Outside external pricing window')
 assert.equal(s('xyz:SKHX','2026-12-01T07:00:00Z').status,'Outside external pricing window')
 assert.equal(s('xyz:SKHX','2026-12-01T07:06:00Z').status,'External pricing window')
 assert.equal(s('xyz:GOLD','2026-12-01T22:30:00Z').status,'Outside external pricing window')
 assert.equal(s('xyz:GOLD','2026-12-01T23:01:00Z').status,'External pricing window')
 assert.equal(s('xyz:EUR','2027-01-04T15:00:00Z').status,'Unverified')
 assert.equal(s('xyz:ANT','2026-12-01T15:00:00Z'),null)
 const edge=externalTransition(describeMarket('xyz:NVDA'),Date.parse('2026-12-02T00:59:00Z'))
 assert.equal(new Date(edge.time).toISOString(),'2026-12-02T01:00:00.000Z')
 assert.equal(externalTransition(describeMarket('xyz:EUR'),Date.parse('2027-01-04T15:00:00Z')),null)
})
test('verified native major references receive project descriptions without borrowing stock identities',()=>{
 assert.equal(assetProfile(describeMarket('ETH')).description,'Ethereum network and smart contracts')
 assert.equal(assetProfile(describeMarket('BTC')).description,'Bitcoin network currency')
 assert.equal(assetProfile(describeMarket('HYPE')).description,'Hyperliquid network token')
 assert.equal(assetProfile(describeMarket('SNXX')).description,undefined)
})
test('Nebius profile and dated contract snapshot retain exact venue identity',()=>{
 const p=assetProfile(describeMarket('xyz:NBIS'))
 assert.equal(p.description,'AI cloud and GPU infrastructure')
 assert.equal(p.investors,'https://nebius.com/investor-hub')
 assert.equal(assetProfile(describeMarket('io:NBIS')).description,undefined)
 assert.deepEqual(relatedSymbols['xyz:NBIS'],['xyz:CRWV','xyz:IREN','xyz:NVDA','io:NBIS'])
 assert.deepEqual(contractSnapshot(describeMarket('xyz:NBIS')),{margin:'Isolated',maxLeverage:10,discoveryBound:10,resetCount:1,fundingMultiplier:0.5,markClamp:1,source:'https://docs.trade.xyz/perpetuals/specifications-and-schedules/specification-index',asOf:'2026-11-30'})
 assert.equal(contractSnapshot(describeMarket('io:NBIS')),null);assert.equal(contractSnapshot(describeMarket('xyz:NVDA')).margin,'Cross margin available');assert.equal(contractSnapshot(describeMarket('xyz:SP500')).maxLeverage,50)
})

test('official contract snapshot covers exact reference identities and preserves live margin metadata',()=>{
 const [isolated,cross,unknown]=readCatalog({universe:[
  {name:'xyz:NBIS',szDecimals:2,maxLeverage:10,onlyIsolated:true},
  {name:'xyz:NVDA',szDecimals:2,maxLeverage:10,onlyIsolated:false},
  {name:'xyz:CRWV',szDecimals:2,maxLeverage:10}
 ]},'xyz')
 assert.equal(isolated.marginMode,'Isolated')
 assert.equal(cross.marginMode,'Cross margin available')
 assert.equal(unknown.marginMode,null)
 const snapshots=Object.entries(XYZ_REFERENCES).filter(([coin,ref])=>contractSnapshot({coin,category:ref[2]}))
 assert.equal(snapshots.length,113)
 for(const [coin,ref] of snapshots){const spec=contractSnapshot({coin,category:ref[2]});assert(spec.maxLeverage>0);assert(Number.isInteger(spec.resetCount));assert.equal(contractSnapshot({coin,category:'other'}),null)}
})

test('snapshot execution uses actual levels and reports insufficient depth',()=>{
 const book=bookDetails({coin:'X',time:end,levels:[[{px:'99',sz:'2'},{px:'98',sz:'3'}],[{px:'101',sz:'2'},{px:'102',sz:'3'}]]},'X',false,end)
 assert.equal(bookExecution(book,'buy',4).vwap,101.5)
 assert.equal(bookExecution(book,'sell',6).insufficient,true)
 assert.equal(bookExecution(book,'sell',6).available,5)
})
