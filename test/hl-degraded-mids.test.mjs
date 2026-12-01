import test from 'node:test'
import assert from 'node:assert/strict'
import {createDegradedMidsReader} from '../public/hl-degraded-mids.mjs'
const venues=['','xyz','flx','io'],rows={BTC:'100','@1':'2','xyz:NVDA':'3','flx:ETH':'4','io:MU':'5','para:GOLD':'6'}
const native={BTC:'100','@1':'2'}
test('multi-venue degraded polling uses one aggregate and applies only requested namespaces and true observation time',async()=>{
 const calls=[],result={}
 const read=createDegradedMidsReader({now:()=>1000})
 await read(venues,{current:()=>true,required:['BTC','xyz:NVDA','flx:ETH','io:MU'],load:async dex=>{calls.push(dex);return Object.defineProperty({...rows},'sourceObservedAt',{value:900})},apply:(data,dex)=>{result[dex]={...data};assert.equal(data.sourceObservedAt,900)}})
 assert.deepEqual(calls,['ALL_DEXS'])
 assert.deepEqual(result,{'':native,xyz:{'xyz:NVDA':'3'},flx:{'flx:ETH':'4'},io:{'io:MU':'5'}})
})
test('narrow scopes still use individual calls; partial aggregate falls back only for missing or invalid required venue',async()=>{
 let now=1000;const calls=[],read=createDegradedMidsReader({now:()=>now})
 const run=dexes=>read(dexes,{current:()=>true,required:['flx:ETH'],load:async dex=>{calls.push(dex);return dex==='ALL_DEXS'?{...rows,'flx:ETH':'bad'}:dex==='flx'?{'flx:ETH':'4'}:native},apply:()=>{}})
 await run(['','xyz']);assert.deepEqual(calls,['','xyz']);calls.length=0
 await run(venues);assert.deepEqual(calls,['ALL_DEXS','flx']);calls.length=0
 await run(venues);assert.deepEqual(calls,venues);calls.length=0
 now+=300001;await run(venues);assert.deepEqual(calls,['ALL_DEXS','flx'])
})
test('unsupported aggregate preserves original per-venue fallback and rate limit does not amplify calls',async()=>{
 const calls=[],read=createDegradedMidsReader()
 await read(venues,{current:()=>true,load:async dex=>{calls.push(dex);if(dex==='ALL_DEXS')throw Object.assign(Error('unsupported'),{status:422});return native},apply:()=>{}})
 assert.deepEqual(calls,['ALL_DEXS',...venues])
 calls.length=0
 await createDegradedMidsReader()(venues,{current:()=>true,load:async dex=>{calls.push(dex);throw Object.assign(Error('limited'),{status:429})},apply:()=>assert.fail('must not apply')})
 assert.deepEqual(calls,['ALL_DEXS'])
})
test('WebSocket recovery or generation change during aggregate prevents late updates or fallback calls',async()=>{
 let current=true,calls=0
 await createDegradedMidsReader()(venues,{current:()=>current,load:async()=>{calls++;current=false;return rows},apply:()=>assert.fail('stale poll')})
 assert.equal(calls,1)
})
