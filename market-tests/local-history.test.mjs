import test from 'node:test';import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';import {tmpdir} from 'node:os';import {join} from 'node:path';
import {createLocalHistory} from '../services/data/local-history.mjs';
const t=Date.UTC(2025,0,6),m=60000,market={symbol:'BTC',venue:'EXAMPLE',source:'fixture',currency:'USD',type:'CRYPTO_PERP',priceType:'TRADE',session:'24x7 UTC',adjustment:'none'};
const p={schema:'charts.market_history.v1',market,period:'1m',retrievedAt:t+6*m,rows:Array.from({length:5},(_,i)=>({timestamp:t+i*m,closeTime:t+(i+1)*m-1,open:10+i,high:12+i,low:9+i,close:11+i,volume:1}))};
test('local archive persists distinct vintages, as-of cutoff, dedup and exact aggregation',async()=>{
 const d=mkdtempSync(join(tmpdir(),'charts-history-')),path=join(d,'test.sqlite');let now=t+7*m,db=createLocalHistory({database:path,now:()=>now});
 try{
  const first=await db.add(JSON.stringify(p));assert.equal(db.asOf(first.series,now-1),null);
  now+=m;assert.equal((await db.add(JSON.stringify(p))).captured,first.captured);
  const revised=structuredClone(p);revised.rows[4].close=14;const second=await db.add(JSON.stringify(revised));assert.notEqual(second.digest,first.digest);
  db.close();db=createLocalHistory({database:path,now:()=>now});
  assert.equal(db.asOf(first.series,first.captured).digest,first.digest);assert.equal(db.asOf(first.series,now).digest,second.digest);
  const a=await db.aggregate(first.series,first.captured,'5m');assert.equal(a.rows[0].close,15);assert.equal(a.derivation.inputAvailableFromMs,first.captured);assert.equal(a.derivation.inputSha256,first.digest);
  const b=await db.aggregate(first.series,now,'5m');assert.equal(b.rows[0].close,14);assert.equal(db.list().series[0].versions,2);
 }finally{db.close();rmSync(d,{recursive:true,force:true})}
});
test('local archive rejects invalid future input and cap without partial write',async()=>{
 const db=createLocalHistory({now:()=>t+7*m,maxBytes:10});try{await assert.rejects(db.add(JSON.stringify(p)),/storage limit/);assert.equal(db.list().bytes,0);await assert.rejects(db.add(JSON.stringify({...p,retrievedAt:t+8*m})));assert.equal(db.list().series.length,0)}finally{db.close()}
});

test('local shared history API exposes only exact as-of reads and aggregation',async()=>{
 const {startLocalHistoryServer}=await import('../services/data/local-history-server.mjs');
 const store=createLocalHistory({now:()=>t+7*m}),r=await store.add(JSON.stringify(p));
 const {server,origin}=await startLocalHistoryServer({store,port:0});
 try{
  const params=new URLSearchParams({series:r.series,asof:String(r.captured)});
  assert.equal((await fetch(origin+'/history/list')).status,200);
  assert.equal((await (await fetch(origin+'/history/asof?'+params)).json()).digest,r.digest);
  assert.equal((await (await fetch(origin+'/history/aggregate?'+params+'&period=5m')).json()).rows[0].close,15);
  params.set('asof',String(r.captured-1));assert.equal((await fetch(origin+'/history/asof?'+params)).status,404);
  assert.equal((await fetch(origin+'/history/list',{method:'POST'})).status,405);
  assert.equal((await fetch(origin+'/history/list',{headers:{Origin:'https://example.invalid'}})).status,403);
 }finally{await new Promise(r=>server.close(r));store.close()}
});
