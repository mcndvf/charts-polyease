import test from 'node:test';import assert from 'node:assert/strict';import {createSnapshot,screenByIndicator} from '../public/research.mjs';import {calculateIndicator,indicatorDefinitions,indicatorFields} from '../public/indicators.mjs';
const ms=60000;
async function snap(coin,prices){return createSnapshot({coin,period:'1m'},prices.map((close,i)=>({timestamp:i*ms,open:close,high:close+1,low:close-1,close,volume:1})),{source:'file',capturedAt:prices.length*ms})}
test('shared screening sorts finite values, marks missing, excludes missing from thresholds',async()=>{
 const all=[await snap('BTC',[10,11,12]),await snap('ETH',[12,11,10]),await snap('SOL',[10])];
 const opts={indicator:'ROC',params:[2],field:'p0',op:'all',direction:'desc'}
 const r=screenByIndicator(all,opts);assert.equal(r.missing,1);assert.deepEqual(r.matches.map(x=>x.market),all.map(x=>x.metadata.market.id));assert.equal(r.matches[2].value,null)
 assert.equal(screenByIndicator(all,{...opts,op:'gte',threshold:0}).matches.length,1)
 assert.equal(screenByIndicator(all,{...opts,direction:'asc'}).matches[0].id,all[1].id)
 assert.throws(()=>screenByIndicator(all,{...opts,field:'upper'}))
 assert.throws(()=>screenByIndicator(all,{...opts,op:'gte',threshold:NaN}))
})
test('every screener field matches the same engine and exact closed snapshot',async()=>{
 const s=await snap('BTC',Array.from({length:120},(_,i)=>100+i+Math.sin(i/3)*6))
 for(const [indicator,d] of Object.entries(indicatorDefinitions))for(const field of indicatorFields(indicator,d.params)){
  const r=screenByIndicator([s],{indicator,params:d.params,field})
  const v=calculateIndicator(s.rows,indicator,d.params,ms).at(-1)[field]
  assert.equal(r.matches[0].value,Number.isFinite(v)?v:null,indicator+' '+field)
 }
})
