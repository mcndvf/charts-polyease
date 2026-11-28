import test from'node:test';import assert from'node:assert/strict';import {createSecGateway} from '../services/data/sec-gateway.mjs';
const cik='0000320193',raw='{"cik":320193,"entityName":"Fixture","facts":{}}';
test('SEC gateway bounds, coalescing, cache and source preservation',async()=>{let n=0;const s=createSecGateway({enabled:true,userAgent:'Fixture test@example.invalid',fetcher:async(url,opts)=>{n++;assert.ok(url.endsWith('CIK'+cik+'.json'));assert.match(opts.headers['User-Agent'],/@/);assert.equal(opts.redirect,'error');return new Response(raw)}});try{const a=await Promise.all(Array.from({length:20},()=>s.facts(cik)));assert.equal(n,1);assert.equal(a[0].raw,raw);assert.equal(a[0].digest,a[19].digest);await s.facts(cik);assert.equal(n,1);await assert.rejects(s.facts('https://bad.invalid'));assert.equal(n,1)}finally{s.close()}});
test('wrong identity and disabled requests rejected',async()=>{const disabled=createSecGateway();try{await assert.rejects(disabled.facts(cik))}finally{disabled.close()}const bad=createSecGateway({enabled:true,userAgent:'test x@example.invalid',fetcher:async()=>new Response(raw.replace('320193','123'))});try{await assert.rejects(bad.facts(cik),/identity/)}finally{bad.close()}});



import {createGatewayServer} from '../services/data/gateway.mjs';
test('SEC route differentiates disabled configuration from upstream failure without contacting upstream when disabled',async()=>{
 for(const enabled of [false,true]){
  let calls=0;
  const server=createGatewayServer({secEnabled:enabled,secUserAgent:'Fixture test@example.invalid',secFetcher:async()=>{calls++;return new Response('',{status:503})}});
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  try{
   const response=await fetch('http://127.0.0.1:'+server.address().port+'/gateway/sec/0000320193');
   assert.equal(response.status,503);
   assert.equal((await response.json()).code,enabled?'sec_unavailable':'sec_disabled');
   assert.equal(calls,enabled?1:0);
  }finally{await new Promise(r=>server.close(r))}
 }
});
