import test from 'node:test'
import assert from 'node:assert/strict'
import {createInfoRotator,createLocalMarketCache,localMarketKey,DIRECT_INFO,DIRECT_WS,marketTransport,sourceObservedAt} from '../public/market-transport.mjs'
const minute=60000,base=1800000000000
const request=(type,extra={})=>({method:'POST',body:JSON.stringify({type,...extra})})
const candle=(coin='BTC',end=base+1000,start=end-2*minute)=>request('candleSnapshot',{req:{coin,interval:'1m',startTime:start,endTime:end}})
const row=(coin='BTC')=>({s:coin,i:'1m',t:base,T:base+minute-1,o:'100',h:'105',l:'95',c:'101',v:'1'})
test('local cache singleflight, independent responses, TTL and original source timestamp',async()=>{
 let t=base+1000,calls=0
 const c=createLocalMarketCache({now:()=>t}),fetcher=async()=>{calls++;await new Promise(r=>setTimeout(r,5));return Response.json([row()])}
 const a=await Promise.all(Array.from({length:30},()=>c.request(DIRECT_INFO,candle('BTC',t),fetcher)))
 assert.equal(calls,1);for(const r of a){assert.equal(sourceObservedAt(r,t),t);assert.deepEqual(await r.json(),[row()])}
 t+=3000
 const hit=await c.request(DIRECT_INFO,candle('BTC',t),fetcher);assert.equal(calls,1);assert.equal(sourceObservedAt(hit,t),base+1000)
 t+=15000;await c.request(DIRECT_INFO,candle('BTC',t),fetcher);assert.equal(calls,2)
 t=base+minute+1;await c.request(DIRECT_INFO,candle('BTC',t),fetcher);assert.equal(calls,3)
})
test('local cache keeps namespace, timeframe, historical ranges, candle boundary and private request separate',()=>{
 const t=base+1000
 const key=x=>localMarketKey(x.body,t)?.key
 assert.notEqual(key(candle('BTC',t)),key(candle('xyz:BTC',t)))
 assert.notEqual(key(candle('BTC',t-20000)),key(candle('BTC',t-20001)))
 assert.notEqual(key(request('meta')),key(request('meta',{dex:'xyz'})))
 assert.equal(key(request('userFills',{user:'private'})),undefined)
 assert.equal(key(request('meta',{user:'private'})),undefined)
 assert.equal(key(candle('BTC',t+100)),undefined)
 const close=base+minute-3
 assert.equal(localMarketKey(candle('BTC',close).body,close).ttl,3)
})
test('local cache never stores 429, malformed snapshots, private endpoints or forced repairs',async()=>{
 let calls=0,mode='429'
 const c=createLocalMarketCache({now:()=>base+1000}),f=async()=>{calls++;return mode==='429'?new Response('limited',{status:429}):mode==='invalid'?Response.json([row('ETH')]):Response.json([row()])}
 const q=candle()
 for(let i=0;i<2;i++)assert.equal((await c.request(DIRECT_INFO,q,f)).status,429)
 mode='invalid';for(let i=0;i<2;i++)await c.request(DIRECT_INFO,q,f)
 assert.equal(calls,4)
 mode='valid';await c.request(DIRECT_INFO,q,f);await c.request(DIRECT_INFO,q,f);assert.equal(calls,5)
 await c.request(DIRECT_INFO,q,f,{bypass:true});assert.equal(calls,6)
 for(let i=0;i<2;i++)await c.request(DIRECT_INFO,request('userFills',{user:'private'}),f)
 assert.equal(calls,8)
})
test('canceling one local waiter does not cancel another, Node consumer stays direct',async()=>{
 const c=createLocalMarketCache({now:()=>base+1000}),ctrl=new AbortController();let calls=0
 const f=async()=>{calls++;await new Promise(r=>setTimeout(r,10));return Response.json([row()])}
 const a=c.request(DIRECT_INFO,{...candle(),signal:ctrl.signal},f),b=c.request(DIRECT_INFO,candle(),f)
 ctrl.abort();await assert.rejects(a);assert.deepEqual(await (await b).json(),[row()]);assert.equal(calls,1)
 assert.deepEqual(await marketTransport(),{mode:'direct',info:DIRECT_INFO,ws:DIRECT_WS})
})

test('chart moving history reuses contiguous closed prefix and fetches a fresh overlap only',async()=>{
 let t=base+1000;const calls=[]
 const cache=createLocalMarketCache({now:()=>t})
 const fetcher=async(_,o)=>{const q=JSON.parse(o.body).req;calls.push(q);const lo=Math.floor(q.startTime/minute)*minute,hi=Math.floor(q.endTime/minute)*minute;return Response.json(Array.from({length:(hi-lo)/minute+1},(_,i)=>({...row(),t:lo+i*minute,T:lo+(i+1)*minute-1})))}
 const first=await cache.request(DIRECT_INFO,candle('BTC',t,t-500*minute),fetcher,{chartHistory:true})
 assert.equal((await first.json()).length,501)
 t+=2*minute
 const next=await cache.request(DIRECT_INFO,candle('BTC',t,t-500*minute),fetcher,{chartHistory:true})
 const data=await next.json();assert.equal(data.length,501);assert.equal(calls.length,2)
 assert.ok(calls[1].endTime-calls[1].startTime<10*minute);assert.equal(data[0]._marketObservedAt,base+1000)
 assert.equal(data.at(-1).t,base+2*minute);assert.equal(sourceObservedAt(next,t),t)
})

test('chart prefix expiry forces a fresh full read and evidence does not reuse merged chart rows',async()=>{
 let t=base+1000;const calls=[],cache=createLocalMarketCache({now:()=>t})
 const fetcher=async(_,o)=>{const q=JSON.parse(o.body).req;calls.push(q);const lo=Math.floor(q.startTime/minute)*minute,hi=Math.floor(q.endTime/minute)*minute;return Response.json(Array.from({length:(hi-lo)/minute+1},(_,i)=>({...row(),t:lo+i*minute,T:lo+(i+1)*minute-1})))}
 const get=chartHistory=>cache.request(DIRECT_INFO,candle('BTC',t,t-500*minute),fetcher,{chartHistory})
 await get(true);t+=30*minute;await get(true);assert.ok(calls.at(-1).endTime-calls.at(-1).startTime<40*minute)
 const evidence=await (await get(false)).json();assert.equal(evidence[0]._marketObservedAt,undefined);assert.equal(calls.length,3)
 t+=31*minute;await get(true);assert.equal(calls.at(-1).endTime-calls.at(-1).startTime,500*minute)
})

test('allPerpMetas public exact cache is bounded to existing context TTL and rejects malformed or private variants',async()=>{
 let t=base,calls=0
 const c=createLocalMarketCache({now:()=>t}),q=request('allPerpMetas'),data=[{universe:[{name:'BTC'}]}]
 const fetcher=async()=>{calls++;return Response.json(data)}
 await Promise.all(Array.from({length:5},()=>c.request(DIRECT_INFO,q,fetcher)))
 assert.equal(calls,1);t+=10001;await c.request(DIRECT_INFO,q,fetcher);assert.equal(calls,2)
 assert.equal(localMarketKey(request('allPerpMetas',{user:'private'}).body,t),null)
 const invalid=createLocalMarketCache({now:()=>t}),bad=async()=>{calls++;return Response.json([{bad:true}])}
 await invalid.request(DIRECT_INFO,q,bad);await invalid.request(DIRECT_INFO,q,bad);assert.equal(calls,4)
})

test('valid memory hits do not wait on cross-tab locks; expiry and forced reads remain unchanged',async()=>{
 let t=base+1000,calls=0,locked=0,block=false
 const locks={request:async(_key,fn)=>{locked++;if(block)throw Error('unexpected lock on valid memory hit');return fn()}}
 const cache=createLocalMarketCache({now:()=>t,locks})
 const f=async()=>{calls++;return Response.json({BTC:'100'})},q=request('allMids')
 const first=await cache.request(DIRECT_INFO,q,f);assert.equal(await first.json().then(x=>x.BTC),'100')
 const before=locked;block=true;t+=50
 const hits=await Promise.all(Array.from({length:16},()=>cache.request(DIRECT_INFO,q,f)))
 assert.equal(calls,1);assert.equal(locked,before)
 for(const r of hits){assert.deepEqual(await r.json(),{BTC:'100'});assert.equal(sourceObservedAt(r,t),base+1000)}
 const ctrl=new AbortController();ctrl.abort();await assert.rejects(cache.request(DIRECT_INFO,{...q,signal:ctrl.signal},f))
 await cache.request(DIRECT_INFO,q,f,{bypass:true});assert.equal(calls,2)
 block=false;t+=1001;await cache.request(DIRECT_INFO,q,f);assert.equal(calls,3);assert.ok(locked>before)
})

test('catalogue metadata is reused exactly with provider slots, source time and original meta TTL; forced reads stay direct',async()=>{
 let t=base,calls=[]
 const native={universe:[{name:'BTC',szDecimals:5,maxLeverage:40},{name:'OLD',szDecimals:2,isDelisted:true}],marginTables:[[1,{}]],collateralToken:0}
 const xyz={universe:[{name:'xyz:OLD',szDecimals:2,isDelisted:true},{name:'xyz:NVDA',szDecimals:3,maxLeverage:20,marginMode:'noCross'}],collateralToken:0}
 const flx={universe:[{name:'flx:ABC',szDecimals:4,maxLeverage:5}],collateralToken:360}
 const spot={tokens:[{index:0,name:'USDC'},{index:360,name:'USDT'}],universe:[{name:'@1',tokens:[360,0]}]}
 const fetcher=async(_,o)=>{const q=JSON.parse(o.body);calls.push(q);return Response.json(q.type==='allPerpMetas'?[xyz,native,flx]:q.type==='spotMetaAndAssetCtxs'?[spot,[{coin:'@1'}]]:q.type==='spotMeta'?spot:q.dex==='xyz'?xyz:q.dex==='flx'?flx:native)}
 const cache=createLocalMarketCache({now:()=>t}),get=(type,extra={},config={})=>cache.request(DIRECT_INFO,request(type,extra),fetcher,config)
 await get('allPerpMetas');await get('spotMetaAndAssetCtxs')
 t+=3000
 for(const [dex,meta] of [['',native],['xyz',xyz],['flx',flx]]){
  const r=await get('meta',dex?{dex}:{})
  assert.deepEqual(await r.json(),meta);assert.equal(sourceObservedAt(r,t),base)
 }
 const r=await get('spotMeta');assert.deepEqual(await r.json(),spot);assert.equal(sourceObservedAt(r,t),base)
 assert.equal(calls.length,2)
 await get('meta',{dex:'xyz'},{bypass:true});await get('spotMeta',{},{bypass:true});assert.equal(calls.length,4)
 t=base+10001;await get('spotMeta');assert.equal(calls.length,5)
 await get('meta',{dex:'xyz'});assert.equal(calls.length,5)
 t=base+300001;await get('meta',{dex:'xyz'});assert.equal(calls.length,6)
})

test('metadata projection rejects ambiguous namespaces, mixed slots, malformed collateral and expired catalogue',async()=>{
 const good={universe:[{name:'xyz:A',szDecimals:2}],collateralToken:0}
 for(const bad of [[good,good],[{...good,universe:[...good.universe,{name:'BTC',szDecimals:3}]}],[{...good,collateralToken:null}],[{...good,universe:[{name:'xyz:A',szDecimals:9}]}]]){
  let calls=0
  const cache=createLocalMarketCache({now:()=>base})
  const f=async(_,o)=>{calls++;return Response.json(JSON.parse(o.body).type==='allPerpMetas'?bad:good)}
  await cache.request(DIRECT_INFO,request('allPerpMetas'),f)
  assert.deepEqual(await (await cache.request(DIRECT_INFO,request('meta',{dex:'xyz'}),f)).json(),good);assert.equal(calls,2)
 }
 let t=base,calls=0
 const cache=createLocalMarketCache({now:()=>t}),f=async(_,o)=>{calls++;return Response.json(JSON.parse(o.body).type==='metaAndAssetCtxs'?[good,[{}]]:good)}
 await cache.request(DIRECT_INFO,request('metaAndAssetCtxs',{dex:'xyz'}),f);t+=10001
 await cache.request(DIRECT_INFO,request('meta',{dex:'xyz'}),f);assert.equal(calls,2)
})

test('single-venue context metadata preserves newest source and does not project private or aborted requests',async()=>{
 let t=base,calls=0
 const old={universe:[{name:'BTC',szDecimals:4}],collateralToken:0},fresh={universe:[{name:'BTC',szDecimals:5}],collateralToken:0}
 const cache=createLocalMarketCache({now:()=>t}),f=async(_,o)=>{calls++;const q=JSON.parse(o.body);return Response.json(q.type==='allPerpMetas'?[old]:q.type==='metaAndAssetCtxs'?[fresh,[{}]]:fresh)}
 await cache.request(DIRECT_INFO,request('allPerpMetas'),f);t+=1000
 await cache.request(DIRECT_INFO,request('metaAndAssetCtxs'),f);t+=1000
 const r=await cache.request(DIRECT_INFO,request('meta'),f);assert.deepEqual(await r.json(),fresh);assert.equal(sourceObservedAt(r,t),base+1000);assert.equal(calls,2)
 const ctrl=new AbortController();ctrl.abort();await assert.rejects(cache.request(DIRECT_INFO,{...request('meta'),signal:ctrl.signal},f));assert.equal(calls,2)
 await cache.request(DIRECT_INFO,request('meta',{user:'private'}),f);assert.equal(calls,3)
})

// A CacheStorage-shaped store shared by otherwise independent tab caches.
// Every match/put copies the Response as the browser Cache API does.
function sharedSnapshots(){
 const values=new Map()
 const cache={match:async key=>values.get(String(key))?.clone(),put:async(key,r)=>{values.set(String(key),r.clone())},delete:async key=>values.delete(String(key)),keys:async()=>[...values.keys()]}
 return {storage:{open:async()=>cache},values}
}
test('fresh public metadata is projected from shared CacheStorage across independent tabs and retains exact source time',async()=>{
 let t=base,calls=[]
 const {storage}=sharedSnapshots()
 const native={universe:[{name:'BTC',szDecimals:5}],collateralToken:0}
 const xyz={universe:[{name:'xyz:OLD',szDecimals:2,isDelisted:true},{name:'xyz:NVDA',szDecimals:3}],collateralToken:0}
 const spot={tokens:[{index:0,name:'USDC'}],universe:[]}
 const f=async(_,o)=>{const q=JSON.parse(o.body);calls.push(q.type);return Response.json(q.type==='allPerpMetas'?[native,xyz]:q.type==='spotMetaAndAssetCtxs'?[spot,[]]:q.type==='spotMeta'?spot:q.dex==='xyz'?xyz:native)}
 const tab=()=>createLocalMarketCache({now:()=>t,storage})
 const a=tab();await a.request(DIRECT_INFO,request('allPerpMetas'),f);await a.request(DIRECT_INFO,request('spotMetaAndAssetCtxs'),f)
 t+=1000
 const b=tab(),c=tab()
 const r=await b.request(DIRECT_INFO,request('meta',{dex:'xyz'}),f)
 assert.deepEqual(await r.json(),xyz);assert.equal(sourceObservedAt(r,t),base)
 const sr=await c.request(DIRECT_INFO,request('spotMeta'),f)
 assert.deepEqual(await sr.json(),spot);assert.equal(sourceObservedAt(sr,t),base)
 assert.deepEqual(calls,['allPerpMetas','spotMetaAndAssetCtxs'])
 t=base+10001
 const d=tab();assert.deepEqual(await (await d.request(DIRECT_INFO,request('meta',{dex:'xyz'}),f)).json(),xyz)
 assert.equal(calls.length,2)
 await d.request(DIRECT_INFO,request('meta'),f);assert.equal(calls.length,3)
 await d.request(DIRECT_INFO,request('spotMeta'),f);assert.equal(calls.length,4)
 await d.request(DIRECT_INFO,request('meta',{dex:'xyz'}),f,{bypass:true});assert.equal(calls.length,5)
 t=base+300001;await tab().request(DIRECT_INFO,request('meta',{dex:'xyz'}),f);assert.equal(calls.length,6)
})

test('cross-tab projection rejects malformed stored catalogue and overlong expiry',async()=>{
 for(const invalid of ['shape','expiry']){
  const {storage,values}=sharedSnapshots(),good={universe:[{name:'xyz:A',szDecimals:2}],collateralToken:0}
  let calls=0
  const f=async(_,o)=>{calls++;return Response.json(JSON.parse(o.body).type==='meta'?good:[good])}
  const a=createLocalMarketCache({now:()=>base,storage});await a.request(DIRECT_INFO,request('allPerpMetas'),f)
  const key=[...values.keys()][0]
  const raw=invalid==='shape'?JSON.stringify([good,{bad:true}]):JSON.stringify([good])
  values.set(key,new Response(raw,{headers:{'X-Market-Observed-At':String(base),'X-Market-Expires-At':String(base+(invalid==='expiry'?300000:10000))}}))
  const b=createLocalMarketCache({now:()=>base+1,storage}),r=await b.request(DIRECT_INFO,request('meta',{dex:'xyz'}),f)
  assert.deepEqual(await r.json(),good);assert.equal(calls,2)
 }
})

test('fresh direct candle snapshot seeds a missing chart series; later evidence never inherits chart prefix',async()=>{
 let t=base+1000,calls=[]
 const {storage}=sharedSnapshots(),newTab=()=>createLocalMarketCache({now:()=>t,storage})
 const f=async(_,o)=>{const q=JSON.parse(o.body).req;calls.push(q);const lo=Math.floor(q.startTime/minute)*minute,hi=Math.floor(q.endTime/minute)*minute;return Response.json(Array.from({length:(hi-lo)/minute+1},(_,i)=>({...row(),t:lo+i*minute,T:lo+(i+1)*minute-1})))}
 const direct=await newTab().request(DIRECT_INFO,candle('BTC',t,t-500*minute),f),expected=await direct.json()
 t+=2000
 const chart=newTab(),get=(chartHistory,bypass=false)=>chart.request(DIRECT_INFO,candle('BTC',t,t-500*minute),f,{chartHistory,bypass})
 const seeded=await get(true);assert.deepEqual(await seeded.json(),expected);assert.equal(sourceObservedAt(seeded,t),base+1000);assert.equal(calls.length,1)
 t+=2*minute
 const merged=await (await get(true)).json();assert.equal(merged.length,501);assert.ok(calls.at(-1).endTime-calls.at(-1).startTime<10*minute);assert.equal(merged[0]._marketObservedAt,base+1000)
 const evidence=await (await get(false)).json();assert.equal(calls.length,3);assert.ok(evidence.every(x=>!Object.hasOwn(x,'_marketObservedAt')))
 await get(true,true);assert.equal(calls.length,4)
})

test('chart seeding rejects incomplete, expired or cross-market direct snapshots',async()=>{
 for(const mode of ['partial','expired','other']){
  let t=base+1000,calls=0
  const cache=createLocalMarketCache({now:()=>t})
  const f=async(_,o)=>{calls++;const q=JSON.parse(o.body).req;const lo=Math.floor(q.startTime/minute)*minute,hi=Math.floor(q.endTime/minute)*minute
   return Response.json(Array.from({length:(hi-lo)/minute+1-(calls===1&&mode==='partial'?1:0)},(_,i)=>({...row(q.coin),t:lo+i*minute,T:lo+(i+1)*minute-1})))}
  await cache.request(DIRECT_INFO,candle(mode==='other'?'ETH':'BTC',t,t-500*minute),f)
  if(mode==='expired')t+=15001
  const r=await cache.request(DIRECT_INFO,candle('BTC',t,t-500*minute),f,{chartHistory:true})
  assert.equal((await r.json()).length,501);assert.equal(calls,2)
 }
})

test('transport validation and public cache decode the upstream body once, independent response bodies preserved',async()=>{
 let reads=0,calls=0
 const q=request('allMids'),raw={BTC:'100',ETH:'20'}
 const upstream=async()=>{calls++;const r=Response.json(raw),clone=r.clone.bind(r);r.clone=()=>{reads++;return clone()};return r}
 const rotator=createInfoRotator({now:()=>base,fetcher:upstream})
 const cache=createLocalMarketCache({now:()=>base})
 const f=(u,o)=>rotator.request(u,o)
 const responses=await Promise.all([cache.request(DIRECT_INFO,q,f),cache.request(DIRECT_INFO,q,f)])
 assert.equal(calls,1);assert.equal(reads,1);assert.deepEqual(await responses[0].json(),raw);assert.deepEqual(await responses[1].json(),raw)
 const privateQuery=request('userFills',{user:'0x'+'a'.repeat(40)})
 const first=await cache.request(DIRECT_INFO,privateQuery,f),second=await cache.request(DIRECT_INFO,privateQuery,f)
 assert.equal(calls,3);assert.deepEqual(await first.json(),raw);assert.deepEqual(await second.json(),raw)
})

test('full-window candle reads share their wait, cancel only after the last waiter leaves, and allow a fresh read',async()=>{
 const t=base+1000,cache=createLocalMarketCache({now:()=>t}),a=new AbortController(),b=new AbortController();let calls=0,upstreamSignal
 const f=async(_,o)=>{calls++;upstreamSignal=o.signal;if(calls>1)return Response.json([row()]);return new Promise((_,reject)=>o.signal.addEventListener('abort',()=>reject(o.signal.reason),{once:true}))}
 const config={chartHistory:true,waitForBudget:true},q=candle('BTC',t)
 const x=cache.request(DIRECT_INFO,{...q,signal:a.signal},f,config),y=cache.request(DIRECT_INFO,{...q,signal:b.signal},f,config)
 while(!upstreamSignal)await new Promise(r=>setTimeout(r,1));assert.equal(calls,1)
 a.abort();await assert.rejects(x,e=>e.name==='AbortError');assert.equal(upstreamSignal.aborted,false)
 b.abort();await assert.rejects(y,e=>e.name==='AbortError');assert.equal(upstreamSignal.aborted,true)
 const next=await cache.request(DIRECT_INFO,q,f,config);assert.equal(next.status,200);assert.equal(calls,2)
})

test('opt-in public catalogue quota wait is cancellable and shares a single network read',async()=>{
 const cache=createLocalMarketCache({now:()=>base}),a=new AbortController(),b=new AbortController();let calls=0,signal
 const f=async(_,o)=>{calls++;signal=o.signal;return new Promise((_,reject)=>signal.addEventListener('abort',()=>reject(signal.reason),{once:true}))}
 const opts=request('allPerpMetas'),config={waitForBudget:true},x=cache.request(DIRECT_INFO,{...opts,signal:a.signal},f,config),y=cache.request(DIRECT_INFO,{...opts,signal:b.signal},f,config)
 while(!signal)await new Promise(r=>setTimeout(r,1));a.abort();await assert.rejects(x,e=>e.name==='AbortError');assert.equal(signal.aborted,false);b.abort();await assert.rejects(y,e=>e.name==='AbortError');assert.equal(signal.aborted,true);assert.equal(calls,1)
})

test('wallet switch can render four previously observed chart snapshots during exchange cooldown, without treating them as fresh',async()=>{
 let t=base+1000,calls=0,limited=false
 const {storage}=sharedSnapshots(),coins=['BTC','ZETA','STRK','xyz:MINIMAX'],a=createLocalMarketCache({now:()=>t,storage})
 const fetcher=async(_,o)=>{
  calls++;if(limited)return new Response('limited',{status:429,headers:{'Retry-After':'32'}})
  const q=JSON.parse(o.body).req,lo=Math.floor(q.startTime/minute)*minute,hi=Math.floor(q.endTime/minute)*minute
  return Response.json(Array.from({length:(hi-lo)/minute+1},(_,i)=>({...row(q.coin),t:lo+i*minute,T:lo+(i+1)*minute-1})))
 }
 for(const coin of coins)await a.request(DIRECT_INFO,candle(coin,t,t-500*minute),fetcher,{chartHistory:true})
 const observedAt=t;t+=32000;limited=true
 const b=createLocalMarketCache({now:()=>t,storage})
 for(const coin of coins){
  const cached=await b.chartPreview(coin,'1m')
  assert.equal(cached.observedAt,observedAt);assert.equal(cached.rows.length,501);assert.ok(cached.rows.every(r=>r.s===coin))
 }
 assert.equal(calls,4);assert.equal(await b.chartPreview('ETH','1m'),null);assert.equal(await b.chartPreview('BTC','1h'),null)
 for(const coin of coins){
  const r=await b.request(DIRECT_INFO,candle(coin,t,t-500*minute),fetcher,{chartHistory:true})
  assert.equal(r.status,429);assert.equal(r.headers.get('Retry-After'),'32')
  assert.equal((await b.chartPreview(coin,'1m')).observedAt,observedAt)
 }
 assert.equal(calls,8)
 limited=false;t+=60000
 const recovered=await b.request(DIRECT_INFO,candle('BTC',t,t-500*minute),fetcher,{chartHistory:true})
 assert.equal(recovered.status,200);assert.equal(sourceObservedAt(recovered,t),t)
 assert.equal((await b.chartPreview('BTC','1m')).observedAt,t)
 t=observedAt+3600000
 assert.equal(await b.chartPreview('ZETA','1m'),null)
})

test('thin market cache is display-only, and a small tail does not replace the previous window',async()=>{
 let t=base+1000,calls=0
 const c=createLocalMarketCache({now:()=>t})
 const f=async(_,o)=>{
  calls++;const q=JSON.parse(o.body).req,lo=Math.floor(q.startTime/minute)*minute,hi=Math.floor(q.endTime/minute)*minute
  return Response.json(Array.from({length:(hi-lo)/minute+1},(_,i)=>({...row(q.coin),t:lo+i*minute,T:lo+(i+1)*minute-1})).filter((_,i)=>i!==4))
 }
 await c.request(DIRECT_INFO,candle('BTC',t,t-500*minute),f,{chartHistory:true})
 assert.equal((await c.chartPreview('BTC','1m')).rows.length,500)
 t+=20000
 await c.request(DIRECT_INFO,candle('BTC',t,t-2*minute),f,{chartHistory:true})
 assert.equal((await c.chartPreview('BTC','1m')).rows.length,500)
 assert.equal(calls,2)
})
