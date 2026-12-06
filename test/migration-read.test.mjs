import test from 'node:test'
import assert from 'node:assert/strict'
import {migrationRead} from '../public/migrate/read.mjs'
const delay=async()=>{}
test('migration read retries one transient network or gateway failure',async()=>{
 for(const err of [new TypeError('Failed to fetch'),new DOMException('timeout','TimeoutError'),new Response('gateway down',{status:503})]){
  let calls=0;const result=await migrationRead(async()=>{if(++calls===1){if(err instanceof Response)return err;throw err}return Response.json({ok:true})},{retry:true,delay})
  assert.deepEqual(result,{ok:true});assert.equal(calls,2)
 }
})
test('migration read never replays writes, auth, or limits; retries only once',async()=>{
 for(const [status,retry,expected] of [[401,true,1],[403,true,1],[429,true,1],[503,false,1],[503,true,2]]){
  let calls=0;await assert.rejects(migrationRead(async()=>{calls++;return new Response('error',{status})},{retry,delay}),e=>e.status===status);assert.equal(calls,expected)
 }
})
