import test from 'node:test'
import assert from 'node:assert/strict'
import {createLocalMarketCache,localMarketKey,DIRECT_INFO,DIRECT_WS,marketTransport,sourceObservedAt} from '../public/market-transport.mjs'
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
