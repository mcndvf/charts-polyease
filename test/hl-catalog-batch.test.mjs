import test from 'node:test'
import assert from 'node:assert/strict'
import {combinePerpCatalogs,readPerpContexts,settleBounded} from '../public/hl-catalog-batch.mjs'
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
