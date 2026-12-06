import test from 'node:test'
import assert from 'node:assert/strict'
test('separate entry bundles share one browser transport and upstream cooldown without Web Locks',async()=>{
 const priorFetch=globalThis.fetch;let calls=0
 globalThis.window={addEventListener(){}};globalThis.fetch=async()=>{calls++;return new Response('',{status:429,headers:{'Retry-After':'60'}})}
 try{
  const a=await import('../public/market-transport.mjs?preview'),b=await import('../public/market-transport.mjs?workspace')
  const opts={method:'POST',body:JSON.stringify({type:'meta'})}
  assert.equal((await a.infoFetch(a.DIRECT_INFO,opts)).status,429)
  assert.equal((await b.infoFetch(b.DIRECT_INFO,opts)).status,429)
  assert.equal(calls,1)
 }finally{delete globalThis.window;delete globalThis[Symbol.for('charts.hl.transport.v2')];globalThis.fetch=priorFetch}
})
