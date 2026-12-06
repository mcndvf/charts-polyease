import test from 'node:test'
import assert from 'node:assert/strict'
import {combinePerpCatalogs,readPerpContexts,settleBounded,settleCatalogSources} from '../public/hl-catalog-batch.mjs'
import {readCatalog} from '../public/market-catalog.mjs'
const ctx={funding:'0.001',openInterest:'10',prevDayPx:'9',dayNtlVlm:'100',premium:'0',oraclePx:'10',markPx:'10',midPx:'10',impactPxs:null,dayBaseVlm:'10'}
const meta=(...names)=>({universe:names.map(name=>({name,szDecimals:2,maxLeverage:10}))})
const now=()=>10000
test('all-venue snapshot preserves same catalogue results and joins by namespace, not venue array index',()=>{
 const native=meta('BTC','ETH'),xyz=meta('xyz:BTC'),flx=meta('flx:BTC')
 const rows=[['xyz',[ctx]],['flx',[{...ctx,markPx:'20'}]],['',[ctx,ctx]]]
 const result=combinePerpCatalogs([flx,native,xyz],{ctxs:rows,receivedAt:9999},['','xyz','flx'],{now})
 assert.equal(result.size,3)
 assert.deepEqual(readCatalog(result.get('xyz'),'xyz'),readCatalog([xyz,[ctx]],'xyz'))
 assert.deepEqual(readCatalog(result.get('flx'),'flx'),readCatalog([flx,[rows[1][1][0]]],'flx'))
 assert.deepEqual(readCatalog(result.get(''),''),readCatalog([native,[ctx,ctx]],''))
})
test('missing, duplicate, foreign, stale and malformed venue snapshots cannot replace REST',()=>{
 const good=meta('BTC'),xyz=meta('xyz:ETH'),wrong=meta('flx:ETH','xyz:BTC')
 const result=combinePerpCatalogs([good,xyz,xyz,wrong],{ctxs:[['',[ctx]],['xyz',[ctx]],['flx',[ctx,ctx]]],receivedAt:9999},['','xyz','flx'],{now})
 assert.deepEqual([...result.keys()],[''])
 for(const rows of [[['',[ctx]],['',[ctx]]],[['',[{}]]],[['',[]]]]){
  assert.equal(combinePerpCatalogs([good],{ctxs:rows,receivedAt:9999},[''],{now}).size,0)
 }
 assert.equal(combinePerpCatalogs([good],{ctxs:[['',[ctx]]],receivedAt:0},[''],{now}).size,0)
})
class Socket extends EventTarget {
 readyState=1;sent=[]
 send(data){this.sent.push(JSON.parse(data))}
 message(data){this.dispatchEvent(new MessageEvent('message',{data:JSON.stringify(data)}))}
}
test('one-shot subscription sends one subscribe and unsubscribe, never continues streaming',async()=>{
 const ws=new Socket(),p=readPerpContexts(ws,{now})
 ws.message({channel:'allMids',data:{mids:{}}});ws.message({channel:'allDexsAssetCtxs',data:{ctxs:[['',[ctx]]]}})
 assert.deepEqual(await p,{ctxs:[['',[ctx]]],receivedAt:10000})
 assert.deepEqual(ws.sent.map(x=>x.method),['subscribe','unsubscribe'])
 ws.message({channel:'allDexsAssetCtxs',data:{ctxs:[]}});assert.equal(ws.sent.length,2)
})
test('one-shot timeout and disconnect resolve to fallback, no extra connection',async()=>{
 const ws=new Socket()
 assert.equal(await readPerpContexts(ws,{timeoutMs:5}),null)
 assert.deepEqual(ws.sent.map(x=>x.method),['subscribe','unsubscribe'])
 const p=readPerpContexts(ws);ws.readyState=3;ws.dispatchEvent(new Event('close'))
 assert.equal(await p,null);assert.equal(ws.sent.length,3)
 assert.equal(await readPerpContexts(ws),null)
})
test('bounded catalog lanes preserve order and failure, start next venue before unrelated slow one',async()=>{
 let release,active=0,peak=0;const started=[]
 const gate=new Promise(r=>release=r)
 const job=settleBounded([0,1,2,3],2,async i=>{
  started.push(i);peak=Math.max(peak,++active)
  try{if(i===0)await gate;if(i===2)throw Error('venue failed');return i}finally{active--}
 })
 await new Promise(r=>setTimeout(r,0));assert.deepEqual(started,[0,1,2,3]);assert.equal(peak,2)
 release();const out=await job;assert.deepEqual(out.map(x=>x.status),['fulfilled','fulfilled','rejected','fulfilled'])
 assert.deepEqual(out.filter(x=>x.status==='fulfilled').map(x=>x.value),[0,1,3])
})


test('pending spot releases its lane as soon as it completes without duplicate reads or order changes',async()=>{
 let releaseSpot,releaseFirst
 const spotJob=new Promise(r=>{releaseSpot=r})
 const first=new Promise(r=>{releaseFirst=r})
 const started=[]
 const result=settleCatalogSources(['','xyz','spot','flx'],async dex=>{
  started.push(dex)
  if(dex==='')return first
  if(dex==='flx')throw Error('venue failure')
  return dex
 },spotJob)
 await new Promise(r=>setImmediate(r))
 assert.deepEqual(started,[''])
 releaseSpot({status:'fulfilled',value:'spot result'})
 await new Promise(r=>setImmediate(r))
 assert.deepEqual(started,['','xyz','flx'])
 releaseFirst('native result')
 const rows=await result
 assert.deepEqual(rows.map(r=>r.status),['fulfilled','fulfilled','fulfilled','rejected'])
 assert.equal(rows[0].value,'native result');assert.equal(rows[2].value,'spot result')
})
test('rejected pending spot preserves the original failure and continues other venues',async()=>{
 const error=Error('spot offline')
 const result=await settleCatalogSources(['xyz','spot',''],async dex=>dex,Promise.resolve({status:'rejected',reason:error}))
 assert.equal(result[0].value,'xyz');assert.equal(result[1].reason,error);assert.equal(result[2].value,'')
})

test('concurrent workspace and picker context reads share one subscription until settled',async()=>{
 const ws=new Socket(),a=readPerpContexts(ws,{now}),b=readPerpContexts(ws,{now})
 assert.equal(ws.sent.length,1)
 ws.message({channel:'allDexsAssetCtxs',data:{ctxs:[['',[ctx]]]}})
 assert.deepEqual(await a,await b);assert.deepEqual(ws.sent.map(x=>x.method),['subscribe','unsubscribe'])
 const later=readPerpContexts(ws,{now});assert.equal(ws.sent.length,3)
 ws.message({channel:'allDexsAssetCtxs',data:{ctxs:[['',[ctx]]]}});await later
 assert.equal(ws.sent.length,4)
})

test('mobile partial retry reads only failed or stale venues without renewing successful observation deadlines',async()=>{
 const {createMobileCatalogRefresh}=await import('../public/hl-catalog-batch.mjs')
 let clock=100000
 const state=createMobileCatalogRefresh({now:()=>clock})
 const venues=['','xyz','flx','spot','binance-spot','binance-usdm'],mobile={mobile:true}
 assert.deepEqual(venues.filter(s=>state.due(s,mobile)),venues)
 for(const s of venues)if(s==='flx')state.failure(s);else state.success(s)
 clock+=30000
 assert.deepEqual(venues.filter(s=>state.due(s,mobile)),['flx'])
 state.success('flx')
 assert.equal(state.expired(),false)
 clock+=270000
 assert.equal(state.expired(),true)
 assert.deepEqual(venues.filter(s=>state.due(s,mobile)),venues.filter(s=>s!=='flx'))
 assert.deepEqual(venues.filter(s=>state.due(s,{mobile:true,force:true})),venues)
 assert.deepEqual(venues.filter(s=>state.due(s,{mobile:false})),venues.filter(s=>s!=='flx'))
})

test('expired removed venues cannot cause continuous mobile catalog refresh; failed venues retain normal retry pacing',async()=>{
 const {createMobileCatalogRefresh}=await import('../public/hl-catalog-batch.mjs')
 let clock=1000;const state=createMobileCatalogRefresh({now:()=>clock})
 state.success('old');state.success('xyz');state.failure('xyz')
 clock+=300000;assert.equal(state.expired(),true)
 state.retain(['xyz']);assert.equal(state.expired(),false);assert.equal(state.due('xyz',{mobile:true}),true)
})

test('desktop partial refresh preserves successful venues and honors rate-limit retry time',async()=>{
 const {createMobileCatalogRefresh}=await import('../public/hl-catalog-batch.mjs')
 let t=1000;const c=createMobileCatalogRefresh({now:()=>t})
 c.success('');c.failure('xyz',t+60000)
 t+=30000;assert.equal(c.due('',{mobile:false}),false);assert.equal(c.due('xyz',{mobile:false}),false)
 t+=30000;assert.equal(c.due('xyz',{mobile:false}),true);assert.equal(c.due('',{mobile:false}),false)
})

test('shared catalogue retry deadline prevents independent picker and workspace fallback storms',async()=>{
 const {createCatalogRateGate}=await import('../public/hl-catalog-batch.mjs');let t=Date.now(),calls=0
 const gate=()=>createCatalogRateGate({shared:true,now:()=>t}),read=()=>{calls++;throw Object.assign(Error('limited'),{status:429,retryAfter:'60'})}
 await assert.rejects(gate()(read),e=>e.status===429);t+=1000
 await assert.rejects(gate()(read),e=>e.status===429&&e.retryAfter==='59');assert.equal(calls,1)
 t+=60000;assert.equal(await gate()(()=>++calls),2)
})

test('explicit retry recovers failed network catalogue without repeating healthy or rate limited venues',async()=>{
 const {createMobileCatalogRefresh}=await import('../public/hl-catalog-batch.mjs');let t=1000;const c=createMobileCatalogRefresh({now:()=>t})
 c.success('');c.failure('xyz',t+30000);c.failure('spot',t+60000,{rateLimited:true})
 assert.equal(c.due('xyz'),false);assert.equal(c.due('xyz',{retry:true}),true)
 assert.equal(c.due('',{retry:true}),false);assert.equal(c.due('spot',{retry:true}),false)
 t+=60000;assert.equal(c.due('spot',{retry:true}),true)
})
