import test from 'node:test'
import assert from 'node:assert/strict'
import {createInfoRotator,DIRECT_INFO,BACKUP_INFO} from '../public/market-transport.mjs'
const opts={method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({type:'allMids'})}
test('read-only endpoint failover, sticky backup, cooldown and primary recovery',async()=>{
 let now=1000,down=true;const seen=[]
 const r=createInfoRotator({now:()=>now,fetcher:async url=>{seen.push(url);return down&&url===DIRECT_INFO?new Response('',{status:503}):Response.json({BTC:'100'})}})
 assert.deepEqual(await (await r.request(DIRECT_INFO,opts)).json(),{BTC:'100'})
 assert.deepEqual(seen,[DIRECT_INFO,BACKUP_INFO])
 await r.request(DIRECT_INFO,opts);assert.equal(seen.at(-1),BACKUP_INFO)
 down=false;now+=15001;await r.request(DIRECT_INFO,opts);assert.equal(seen.at(-1),DIRECT_INFO)
 assert.equal(r.status()[0].failures,0)
})
test('timeouts, 429 cooldown, Retry-After and both endpoints down are bounded',async()=>{
 let now=1000,calls=0
 const r=createInfoRotator({now:()=>now,timeoutMs:20,fetcher:async(url,o)=>{calls++;if(url===DIRECT_INFO)return new Response('',{status:429,headers:{'Retry-After':'90'}});return new Promise((_,reject)=>{o.signal.addEventListener('abort',()=>reject(o.signal.reason),{once:true});setTimeout(()=>reject(Error('timeout')),25)})}})
 assert.equal((await r.request(DIRECT_INFO,opts)).status,429)
 assert.equal(calls,2);assert.equal((await r.request(DIRECT_INFO,opts)).status,429);assert.equal(calls,2)
 assert.equal(r.status()[0].until,91000)
})
test('invalid response triggers failover, 4xx and writes never replay, cancellation respected',async()=>{
 const seen=[];const r=createInfoRotator({fetcher:async(url,o)=>{seen.push(url);if(o.signal?.aborted)throw o.signal.reason;return url===DIRECT_INFO?new Response('<html>'):Response.json({BTC:'100'})}})
 assert.equal((await r.request(DIRECT_INFO,opts)).status,200);assert.deepEqual(seen,[DIRECT_INFO,BACKUP_INFO])
 const calls=[];const bad=createInfoRotator({fetcher:async url=>{calls.push(url);return new Response('',{status:400})}})
 assert.equal((await bad.request(DIRECT_INFO,opts)).status,400);assert.deepEqual(calls,[DIRECT_INFO])
 await bad.request('https://api.hyperliquid.xyz/exchange',{...opts,body:JSON.stringify({action:{type:'order'},signature:'test'})})
 assert.deepEqual(calls,[DIRECT_INFO,'https://api.hyperliquid.xyz/exchange'])
 const c=new AbortController();c.abort();await assert.rejects(()=>bad.request(DIRECT_INFO,{...opts,signal:c.signal}));assert.equal(calls.length,2)
})
test('valid null subAccounts must not quarantine either healthy endpoint or block account reads',async()=>{
 for(const primaryDown of [false,true]){
  const seen=[],r=createInfoRotator({fetcher:async(url,o)=>{
   const q=JSON.parse(o.body);seen.push([url,q.type])
   if(primaryDown&&url===DIRECT_INFO)return new Response('',{status:503})
   return Response.json(q.type==='subAccounts'?null:{assetPositions:[],marginSummary:{accountValue:'100'}})
  }})
  const sub=await r.request(DIRECT_INFO,{...opts,body:JSON.stringify({type:'subAccounts',user:'0x'+'a'.repeat(40)})})
  assert.equal(sub.status,200);assert.equal(await sub.json(),null)
  const state=await r.request(DIRECT_INFO,{...opts,body:JSON.stringify({type:'clearinghouseState',user:'0x'+'a'.repeat(40)})})
  assert.equal(state.status,200);assert.equal((await state.json()).marginSummary.accountValue,'100')
  assert.equal(seen.length,primaryDown?3:2)
  assert.equal(r.status()[primaryDown?1:0].failures,0)
 }
})
test('unexpected null for an unrelated info request remains invalid',async()=>{
 const seen=[],r=createInfoRotator({fetcher:async(url)=>{seen.push(url);return Response.json(url===DIRECT_INFO?null:{BTC:'100'})}})
 assert.deepEqual(await(await r.request(DIRECT_INFO,opts)).json(),{BTC:'100'})
 assert.deepEqual(seen,[DIRECT_INFO,BACKUP_INFO])
})
test('shared background weight budget reserves capacity for user-initiated balance recheck',async()=>{
 let now=1000,calls=0
 const r=createInfoRotator({now:()=>now,backgroundLimit:40,tradeLimit:80,fetcher:async()=>{calls++;return Response.json({ok:true})}})
 const query={...opts,body:JSON.stringify({type:'activeAssetData'})}
 for(let i=0;i<2;i++)assert.equal((await r.request(DIRECT_INFO,query)).status,200)
 const limited=await r.request(DIRECT_INFO,query)
 assert.equal(limited.status,429);assert.equal(limited.headers.get('Retry-After'),'60');assert.equal(calls,2)
 assert.equal((await r.request(DIRECT_INFO,query,{priority:true})).status,200)
 assert.equal((await r.request(DIRECT_INFO,query,{priority:true})).status,200)
 assert.equal((await r.request(DIRECT_INFO,query,{priority:true})).status,429)
 assert.equal(calls,4);assert.equal(r.status()[0].failures,0)
 now+=60001;assert.equal((await r.request(DIRECT_INFO,query)).status,200)
})
