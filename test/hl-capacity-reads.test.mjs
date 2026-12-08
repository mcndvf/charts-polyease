import test from 'node:test'
import assert from 'node:assert/strict'
import {createCapacityReads,CAPACITY_REFRESH_MS} from '../public/hl-capacity-reads.mjs'
import {tradeCapacity} from '../public/hl-exchange.mjs'
const user='0x'+'a'.repeat(40),coin='xyz:NVDA'
const raw={user,coin,markPx:'100',leverage:{type:'cross',value:3},maxTradeSzs:['1','2'],availableToTrade:['100','200']}
test('simultaneous ticket and chart share only raw activeAssetData; slippage still calculates independently',async()=>{
 let calls=0,release,clock=1000;const scope={}
 const gate=new Promise(r=>release=r)
 const reads=createCapacityReads(async()=>{calls++;await gate;return structuredClone(raw)},{now:()=>clock})
 const a=reads.get(scope,user,coin,'capacity'),b=reads.get(scope,user,coin,false)
 await Promise.resolve();assert.equal(calls,1);release()
 const [x,y]=await Promise.all([a,b]);assert.deepEqual(x,y);assert.notEqual(x,y)
 assert.deepEqual(tradeCapacity(x,{account:user,coin,slippage:.01}),tradeCapacity(raw,{account:user,coin,slippage:.01}))
 assert.deepEqual(tradeCapacity(y,{account:user,coin,slippage:.05}),tradeCapacity(raw,{account:user,coin,slippage:.05}))
 for(let i=0;i<10;i++){const reused=await reads.get(scope,user,coin,false);assert.equal(reused.displayObservedAt,1000)}
 assert.equal(calls,1);clock+=CAPACITY_REFRESH_MS;await reads.get(scope,user,coin,false);assert.equal(calls,2)
})
test('foreground admission, forced trade verification, identity and different market never join an unsafe pending display read',async()=>{
 let calls=0,release;const scope={},other={}
 const gate=new Promise(r=>release=r),reads=createCapacityReads(async()=>{calls++;await gate;return raw})
 const jobs=[reads.get(scope,user,coin),reads.get(scope,user,coin,'capacity'),reads.get(scope,user,coin,true),reads.get(scope,user,coin,false,{fresh:true}),reads.get(other,user,coin),reads.get(scope,user,'BTC'),reads.get(scope,'0x'+'b'.repeat(40),coin)]
 await Promise.resolve();assert.equal(calls,7);release();await Promise.all(jobs)
})
test('failed reads clear and explicit invalidation does not join earlier requests',async()=>{
 let calls=0,release;const scope={},gate=new Promise(r=>release=r)
 const reads=createCapacityReads(async()=>{const n=++calls;await gate;if(n===1)throw Error('limited');return raw})
 const a=reads.get(scope,user,coin),b=reads.get(scope,user,coin)
 reads.clear();const c=reads.get(scope,user,coin)
 release();const out=await Promise.allSettled([a,b,c]);assert.equal(calls,2);assert.deepEqual(out.map(r=>r.status),['rejected','rejected','fulfilled'])
 await reads.get(scope,user,coin);assert.equal(calls,2);reads.clear();await reads.get(scope,user,coin);assert.equal(calls,3)
})

test('429 cooldown is lane scoped, reopens honor remaining time, and execution still reads fresh',async()=>{
 let clock=1000,calls=[]
 const scope={},reads=createCapacityReads(async(a,c,p)=>{
  calls.push(p);if(p===false&&calls.filter(x=>x===false).length===1)throw Object.assign(Error('HTTP 429'),{status:429,retryAfter:'60'})
  return raw
 },{now:()=>clock})
 await assert.rejects(reads.get(scope,user,coin,false),{status:429})
 clock+=20000
 await assert.rejects(reads.get(scope,user,coin,false),{retryAfter:'40'})
 assert.deepEqual(calls,[false])
 const active=await reads.get(scope,user,coin,'capacity')
 assert.equal(active.displayObservedAt,clock)
 await reads.get(scope,user,coin,false)
 await reads.get(scope,user,coin,true)
 await reads.get(scope,user,coin,'capacity',{fresh:true})
 assert.deepEqual(calls,[false,'capacity',true,'capacity'])
 clock+=40000
 await reads.get(scope,user,coin,false)
 assert.deepEqual(calls,[false,'capacity',true,'capacity',false])
})

test('completed display reuse cannot extend source timestamp, cross scopes, or repopulate after clear',async()=>{
 let clock=10000,calls=0,release
 const scope={},other={},gate=new Promise(r=>release=r)
 const reads=createCapacityReads(async()=>{
  const n=++calls
  if(n===1)await gate
  const value={...raw,markPx:String(100+n)}
  Object.defineProperty(value,'sourceObservedAt',{value:clock-3000})
  return value
 },{now:()=>clock,validate:(r,a,c)=>tradeCapacity(r,{account:a,coin:c})})
 const old=reads.get(scope,user,coin,'capacity')
 await Promise.resolve();reads.clear()
 const current=await reads.get(scope,user,coin,'capacity')
 assert.equal(current.markPx,'102');assert.equal(current.displayObservedAt,7000)
 release();await old
 assert.equal((await reads.get(scope,user,coin,false)).markPx,'102')
 assert.equal((await reads.get(other,user,coin,false)).markPx,'103')
 clock=22000
 assert.equal((await reads.get(scope,user,coin,false)).markPx,'104')
 assert.equal(calls,4)
})

test('invalid capacity responses are never retained for display reuse',async()=>{
 let calls=0
 const reads=createCapacityReads(async()=>++calls===1?{...raw,user:'wrong'}:raw,{validate:(r,a,c)=>tradeCapacity(r,{account:a,coin:c})})
 const scope={}
 await assert.rejects(reads.get(scope,user,coin,false),/capacity_unavailable/)
 assert.equal((await reads.get(scope,user,coin,false)).user,user)
 assert.equal(calls,2)
})

test('a foreground promotion may retry a local background denial but never an upstream cooldown or pending read',async()=>{
 const {capacityRequestDue}=await import('../public/hl-capacity-reads.mjs')
 const now=1000,old={at:now,priority:false,retryAt:now+60000,localLimited:true}
 assert.equal(capacityRequestDue(old,false,false,now),false)
 assert.equal(capacityRequestDue(old,'capacity',false,now),true)
 assert.equal(capacityRequestDue({...old,localLimited:false},'capacity',false,now),false)
 assert.equal(capacityRequestDue({...old,pending:true},'capacity',false,now),false)
 assert.equal(capacityRequestDue({...old,priority:'capacity'},'capacity',true,now),false)
 assert.equal(capacityRequestDue(old,false,false,now+60000),true)
})

test('local capacity retry is shared across display scopes and markets but never blocks fresh trade verification',async()=>{
 let clock=1000,calls=0;const reads=createCapacityReads(async(a,c,p)=>{calls++;if(calls===1)throw Object.assign(Error('HTTP 429'),{status:429,retryAfter:'60',rateLimitSource:'local'});return raw},{now:()=>clock})
 await assert.rejects(reads.get({},user,coin,'capacity'),{status:429});await assert.rejects(reads.get({},user,'BTC','capacity'),{status:429});await assert.rejects(reads.get({},user,'BTC','capacity',{fresh:true}),{status:429});assert.equal(calls,1);await reads.get({},user,coin,true);assert.equal(calls,2);clock+=60001;await reads.get({},user,coin,'capacity');assert.equal(calls,3)
})
