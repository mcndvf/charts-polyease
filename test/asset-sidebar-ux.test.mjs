import test from 'node:test'
import assert from 'node:assert/strict'
import {bookDetails,bookQuoteExecution,marketRiskMetrics} from '../public/asset-details.mjs'
import {financialFacts} from '../public/asset-research.mjs'
import {issuerSnapshot} from '../public/asset-issuer.mjs'
import {normalizeWatchView,watchViewRows} from '../public/asset-watch-view.mjs'
import {sidebarPresets,evidenceLines} from '../public/v3/sidebar-presets.mjs'
import {validateExpression} from '../public/v3/rules.mjs'
import {createGatewayServer} from '../services/data/gateway.mjs'
const now=Date.parse('2026-12-01T06:00:00Z')
test('quote-notional fills consume only actual sorted book levels and do not extrapolate',()=>{
 const book=bookDetails({coin:'BTC',time:now,levels:[[{px:'99',sz:'2'},{px:'98',sz:'3'}],[{px:'100',sz:'2'},{px:'102',sz:'3'}]]},'BTC',false,now)
 const fill=bookQuoteExecution(book,'buy',302)
 assert.equal(fill.notional,302);assert.equal(fill.filled,3);assert.equal(fill.vwap,302/3)
 assert.equal(bookQuoteExecution(book,'buy',10000).available,506)
 assert.equal(bookQuoteExecution(book,'buy',10000).insufficient,true)
 const invalid=bookDetails({coin:'BTC',time:now,levels:[[{px:'99',sz:'2'},{px:'100',sz:'3'}],[{px:'101',sz:'2'}]]},'BTC',false,now)
 assert.equal(bookQuoteExecution(invalid,'sell',100),null)
 const binance=bookDetails({time:now,bids:[['99','2'],['98','3']],asks:[['100','2'],['102','3']]},'BINANCE:SPOT:BTCUSDT',true,now)
 assert.equal(bookQuoteExecution(binance,'buy',302).vwap,302/3)
})
test('market risk metrics require contiguous completed daily history',()=>{
 const end=Date.parse('2026-12-01T00:00:00Z'),day=86400000
 const rows=Array.from({length:370},(_,i)=>({timestamp:end-(370-i)*day,closeTime:end-(369-i)*day-1,open:100+i,close:101+i,high:102+i,low:99+i}))
 const m=marketRiskMetrics([{interval:day,rows}],now)
 assert.ok(m.high52>m.low52);assert.ok(Number.isFinite(m.ytd));assert.equal(m.atr,3);assert.ok(Number.isFinite(m.volatility))
 const bad=[...rows.slice(0,-10),...rows.slice(-9)]
 assert.equal(marketRiskMetrics([{interval:day,rows:bad}],now).high52,undefined)
})
test('issuer fallback uses precise Q3 report date and cannot cross asset identity',()=>{
 const x=issuerSnapshot('xyz:NBIS','0001513845',now)
 assert.equal(x.quarterly.revenue.value,980800000);assert.equal(x.quarterly.debt.value,14190800000)
 assert.equal(x.quarterly.freeCashFlow.value,-7573400000)
 assert.equal(issuerSnapshot('BTC','0001513845',now),null);assert.equal(issuerSnapshot('xyz:NBIS','0000000000',now),null)
 assert.equal(issuerSnapshot('xyz:NBIS','0001513845',Date.parse('2026-10-01')),null)
})
test('SEC quarter and cash flow derive same fiscal-period actuals; no partial debt presented as total',()=>{
 const fact=(rows)=>({units:{USD:rows}})
 const r=(start,end,val,filed='2026-11-10')=>({start,end,val,filed,form:'10-Q'})
 const point=(end,val)=>({end,val,filed:'2026-11-10',form:'10-Q'})
 const doc={cik:1,facts:{'us-gaap':{Revenues:fact([r('2026-07-01','2026-09-30',150),r('2025-07-01','2025-09-30',100,'2025-11-10')]),GrossProfit:fact([r('2026-07-01','2026-09-30',90)]),NetCashProvidedByUsedInOperatingActivities:fact([r('2026-01-01','2026-09-30',120),r('2026-01-01','2026-06-30',70,'2026-08-01')]),PaymentsToAcquirePropertyPlantAndEquipment:fact([r('2026-01-01','2026-09-30',60),r('2026-01-01','2026-06-30',40,'2026-08-01')]),LongTermDebtCurrent:fact([point('2026-09-30',20)])}}}
 const q=financialFacts(doc,'0000000001',now).quarterly
 assert.equal(q.revenue.yoy,50);assert.equal(q.grossMargin.value,60);assert.equal(q.cashFlow.value,50);assert.equal(q.freeCashFlow.value,30);assert.equal(q.debt,null)
})
test('watch preferences never modify the original order; unknown metrics sort last',()=>{
 const coins=['B','A','C'],entries={A:{category:'crypto',volume:100},B:{category:'crypto',volume:null},C:{category:'stock',volume:50}}
 const prefs=normalizeWatchView({sort:'volume',group:false,columns:['funding','evil','oi','oi']})
 assert.deepEqual(prefs.columns,['funding','oi']);assert.deepEqual(normalizeWatchView({}).columns,['volume']);assert.deepEqual(normalizeWatchView({columns:[]}).columns,[])
 assert.deepEqual(watchViewRows(coins,c=>entries[c],prefs).map(x=>x.coin),['A','C','B']);assert.deepEqual(coins,['B','A','C'])
})
test('seven presets are valid existing rule expressions, with actual evidence values',()=>{
 const presets=sidebarPresets('1h');assert.equal(presets.length,7)
 for(const p of presets)validateExpression(p.expression)
 assert.deepEqual(evidenceLines(presets[0].expression,{left:{value:25},right:{value:30}}),['RSI (14) 25 < 30'])
})
test('public protocol route is allowlisted and serves actual normalized metrics',async()=>{
 const server=createGatewayServer({database:':memory:',protocolFetcher:async url=>new Response(url.includes('/tvl/')?'1000':JSON.stringify({id:'parent#hyperliquid',slug:'hyperliquid',name:'Hyperliquid',total7d:12,total30d:34}))})
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 try{const base='http://127.0.0.1:'+server.address().port;const r=await fetch(base+'/gateway/protocol/hyperliquid');assert.equal(r.status,200);assert.equal((await r.json()).revenue30d,34);assert.equal((await fetch(base+'/gateway/protocol/unmapped')).status,404)}finally{await new Promise(r=>server.close(r))}
})

test('SEC capital expenditure follows a verified productive-assets tag change, never shows a stale quarter or joins different tags',()=>{
 const fact=rows=>({units:{USD:rows}}),r=(start,end,val,filed)=>({start,end,val,filed,form:'10-Q'})
 const doc={cik:1,facts:{'us-gaap':{
  Revenues:fact([r('2026-04-27','2026-07-26',96221000000,'2026-08-26')]),
  NetCashProvidedByUsedInOperatingActivities:fact([r('2026-01-26','2026-07-26',74421000000,'2026-08-26'),r('2026-01-26','2026-04-26',50344000000,'2026-05-20')]),
  PaymentsToAcquirePropertyPlantAndEquipment:fact([r('2020-04-27','2020-07-26',217000000,'2020-08-19')]),
  PaymentsToAcquireProductiveAssets:fact([r('2026-01-26','2026-07-26',4434000000,'2026-08-26'),r('2026-01-26','2026-04-26',1757000000,'2026-05-20')])
 }}}
 let q=financialFacts(doc,'0000000001',now).quarterly
 assert.equal(q.capex.end,'2026-07-26');assert.equal(q.capex.value,2677000000);assert.equal(q.freeCashFlow.value,21400000000)
 delete doc.facts['us-gaap'].PaymentsToAcquireProductiveAssets
 q=financialFacts(doc,'0000000001',now).quarterly;assert.equal(q.capex,null);assert.equal(q.freeCashFlow,null)
})
