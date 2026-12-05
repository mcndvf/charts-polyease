import test from 'node:test'
import assert from 'node:assert/strict'
import {fetchMarketCatalog} from '../public/market-picker.mjs'
const ctx={funding:'0.001',openInterest:'10',prevDayPx:'9',dayNtlVlm:'100',premium:'0',oraclePx:'10',markPx:'10',midPx:'10',impactPxs:null,dayBaseVlm:'10'}
const meta=name=>({universe:[{name,szDecimals:2,maxLeverage:10}]})
const native=meta('BTC'),xyz=meta('xyz:NVDA'),flx=meta('flx:ETH')
const spot=[{tokens:[{index:0,name:'USDC'},{index:1,name:'PURR'}],universe:[{name:'PURR/USDC',tokens:[1,0]}]},[{coin:'PURR/USDC',dayNtlVlm:'1',markPx:'1',prevDayPx:'1'}]]
class Socket extends EventTarget{
 readyState=1;sent=[]
 constructor(ctxs){super();this.ctxs=ctxs}
 send(data){const m=JSON.parse(data);this.sent.push(m);if(m.method==='subscribe')queueMicrotask(()=>this.dispatchEvent(new MessageEvent('message',{data:JSON.stringify({channel:'allDexsAssetCtxs',data:{ctxs:this.ctxs}})})))}
}
const fetcher=calls=>async(_,o)=>{const q=JSON.parse(o.body);calls.push([q.type,q.dex??'']);return Response.json(q.type==='perpDexs'?[null,{name:'xyz'},{name:'flx'}]:q.type==='allPerpMetas'?[native,xyz,flx]:q.type==='spotMetaAndAssetCtxs'?spot:[q.dex==='xyz'?xyz:q.dex==='flx'?flx:native,[ctx]])}
test('workspace market picker shares existing public socket batch, REST-only callers retain exact result',async()=>{
 const before=[],after=[],progress=[],ws=new Socket([['xyz',[ctx]],['',[ctx]],['flx',[ctx]]])
 const old=await fetchMarketCatalog(fetcher(before)),actual=await fetchMarketCatalog(fetcher(after),{getPerpSocket:()=>ws,onVenue:(dex,rows)=>progress.push([dex,rows.length])})
 assert.deepEqual(actual,old);assert.deepEqual(before.map(x=>x[0]),['perpDexs','metaAndAssetCtxs','metaAndAssetCtxs','metaAndAssetCtxs','spotMetaAndAssetCtxs'])
 assert.deepEqual(after.map(x=>x[0]),['perpDexs','spotMetaAndAssetCtxs','allPerpMetas'])
 assert.equal(progress.length,4);assert.deepEqual(ws.sent.map(m=>m.method),['subscribe','unsubscribe'])
})
test('incomplete or disconnected aggregate falls back to original venue REST without duplicate spot',async()=>{
 const calls=[],ws=new Socket([['',[ctx]],['xyz',[ctx]],['flx',[]]])
 const result=await fetchMarketCatalog(fetcher(calls),{getPerpSocket:()=>ws})
 assert.equal(result.entries.length,4);assert.deepEqual(result.failed,[])
 assert.deepEqual(calls.filter(x=>x[0]==='metaAndAssetCtxs'),[['metaAndAssetCtxs','flx']])
 assert.equal(calls.filter(x=>x[0]==='spotMetaAndAssetCtxs').length,1)
 const fallback=[],other=await fetchMarketCatalog(fetcher(fallback),{getPerpSocket:()=>null})
 assert.deepEqual(result,other);assert.equal(fallback.length,5)
})

test('batch 429 does not fan out into per-venue REST and preserves retry time',async()=>{
 const calls=[],ws=new Socket([['',[ctx]],['xyz',[ctx]],['flx',[ctx]]]),base=fetcher(calls)
 const result=await fetchMarketCatalog(async(u,o)=>{
  if(JSON.parse(o.body).type==='allPerpMetas'){calls.push(['allPerpMetas','']);return new Response('',{status:429,headers:{'Retry-After':'60'}})}
  return base(u,o)
 },{getPerpSocket:()=>ws})
 assert.equal(calls.filter(x=>x[0]==='metaAndAssetCtxs').length,0)
 assert.equal(result.retryMs,60000);assert.equal(result.entries.length,1);assert.deepEqual(result.failed,['Hyperliquid','XYZ','FLX'])
})
test('partial picker retry reuses successful venue rows and only requests missing markets',async()=>{
 const calls=[],reuseVenues=new Map(),base=fetcher(calls)
 const initial=await fetchMarketCatalog(async(u,o)=>{
  if(JSON.parse(o.body).dex==='flx')return new Response('',{status:503})
  return base(u,o)
 },{onVenue:(dex,rows)=>reuseVenues.set(dex,{rows,at:Date.now()})})
 assert.deepEqual(initial.failed,['FLX'])
 calls.length=0
 const repaired=await fetchMarketCatalog(base,{reuseVenues})
 assert.deepEqual(repaired.failed,[]);assert.equal(repaired.entries.length,4)
 assert.deepEqual(calls,[['perpDexs',''],['metaAndAssetCtxs','flx']])
})

test('REST catalogue stops launching additional venues after first 429',async()=>{
 const calls=[],base=fetcher(calls)
 const result=await fetchMarketCatalog(async(u,o)=>{
  const q=JSON.parse(o.body)
  if(q.type==='metaAndAssetCtxs'){calls.push([q.type,q.dex??'']);return new Response('',{status:429,headers:{'Retry-After':'60'}})}
  return base(u,o)
 })
 assert.equal(calls.filter(x=>x[0]==='metaAndAssetCtxs').length,2)
 assert.equal(calls.filter(x=>x[0]==='spotMetaAndAssetCtxs').length,0)
 assert.deepEqual(result.failed,['Hyperliquid','XYZ','FLX','Spot'])
 assert.equal(result.retryMs,60000)
})

test('a discovery 429 must not launch fallback catalog reads',async()=>{
 const calls=[];const r=await fetchMarketCatalog(async(_,o)=>{calls.push(JSON.parse(o.body).type);return new Response('',{status:429,headers:{'Retry-After':'60'}})})
 assert.deepEqual(calls,['perpDexs']);assert.equal(r.retryMs,60000);assert.ok(r.failed.includes('HIP-3'))
})
