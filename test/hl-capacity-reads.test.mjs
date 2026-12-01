import test from 'node:test'
import assert from 'node:assert/strict'
import {createCapacityReads} from '../public/hl-capacity-reads.mjs'
import {tradeCapacity} from '../public/hl-exchange.mjs'
const user='0x'+'a'.repeat(40),coin='xyz:NVDA'
const raw={user,coin,markPx:'100',leverage:{type:'cross',value:3},maxTradeSzs:['1','2'],availableToTrade:['100','200']}
test('simultaneous ticket and chart share only raw activeAssetData; slippage still calculates independently',async()=>{
 let calls=0,release;const scope={}
 const gate=new Promise(r=>release=r)
 const reads=createCapacityReads(async()=>{calls++;await gate;return structuredClone(raw)})
 const a=reads.get(scope,user,coin,'account'),b=reads.get(scope,user,coin,false)
 await Promise.resolve();assert.equal(calls,1);release()
 const [x,y]=await Promise.all([a,b]);assert.deepEqual(x,y);assert.notEqual(x,y)
 assert.deepEqual(tradeCapacity(x,{account:user,coin,slippage:.01}),tradeCapacity(raw,{account:user,coin,slippage:.01}))
 assert.deepEqual(tradeCapacity(y,{account:user,coin,slippage:.05}),tradeCapacity(raw,{account:user,coin,slippage:.05}))
 await reads.get(scope,user,coin,false);assert.equal(calls,2)
})
test('foreground admission, forced trade verification, identity and different market never join an unsafe pending display read',async()=>{
 let calls=0,release;const scope={},other={}
 const gate=new Promise(r=>release=r),reads=createCapacityReads(async()=>{calls++;await gate;return raw})
 const jobs=[reads.get(scope,user,coin),reads.get(scope,user,coin,'account'),reads.get(scope,user,coin,true),reads.get(scope,user,coin,false,{fresh:true}),reads.get(other,user,coin),reads.get(scope,user,'BTC'),reads.get(scope,'0x'+'b'.repeat(40),coin)]
 await Promise.resolve();assert.equal(calls,7);release();await Promise.all(jobs)
})
test('failed reads clear and explicit invalidation does not join earlier requests',async()=>{
 let calls=0,release;const scope={},gate=new Promise(r=>release=r)
 const reads=createCapacityReads(async()=>{const n=++calls;await gate;if(n===1)throw Error('limited');return raw})
 const a=reads.get(scope,user,coin),b=reads.get(scope,user,coin)
 reads.clear();const c=reads.get(scope,user,coin)
 release();const out=await Promise.allSettled([a,b,c]);assert.equal(calls,2);assert.deepEqual(out.map(r=>r.status),['rejected','rejected','fulfilled'])
 await reads.get(scope,user,coin);assert.equal(calls,3)
})
