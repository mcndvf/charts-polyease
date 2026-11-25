import test from 'node:test';import assert from 'node:assert/strict';import {latestIex} from '../tools/alpaca_iex_quote.mjs';
const now=()=>Date.UTC(2025,0,5,16);
const q={t:'2025-01-05T15:59:59.123456789Z',bp:100,ap:101,bs:2,as:3,bx:'V',ax:'V'};
test('one batched IEX snapshot, explicit feed, exact quote time and missing status',async()=>{
 let count=0;const data=await latestIex({symbols:['AAPL','SPY'],key:'mock',secret:'mock',now,fetcher:async(u,o)=>{count++;assert.equal(u.searchParams.get('feed'),'iex');assert.equal(u.searchParams.get('symbols'),'AAPL,SPY');assert.equal(o.redirect,'error');return Response.json({quotes:{AAPL:q}})}});
 assert.equal(count,1);assert.equal(data.quotes[0].quoteTime,q.t);assert.equal(data.quotes[0].ageMs,877);assert.equal(data.quotes[1].status,'unavailable');assert.equal(data.sha256.length,64);assert.ok(!JSON.stringify(data).includes('mock'));
});
test('missing credentials, crossed quote and rate-limit fail without fabricated price or retries',async()=>{
 let count=0;const args={symbols:['AAPL'],key:'mock',secret:'mock',now,fetcher:async()=>{count++;return Response.json({quotes:{AAPL:{...q,ap:99}}})}};
 await assert.rejects(latestIex({...args,key:''}));assert.equal(count,0);assert.equal((await latestIex(args)).quotes[0].status,'unavailable');
 await assert.rejects(latestIex({...args,fetcher:async()=>{count++;return new Response('',{status:429})}}),/429/);assert.equal(count,2);
});
