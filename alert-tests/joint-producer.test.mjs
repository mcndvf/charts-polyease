import test from 'node:test';import assert from 'node:assert/strict';
import {createLocalHistory} from '../services/data/local-history.mjs';
import {collectHistory,seriesKey,latestArchive} from '../services/alerts/joint-producer.mjs';
import {mkdtemp,writeFile,rm} from 'node:fs/promises';import {tmpdir} from 'node:os';import {join} from 'node:path';import {createHash} from 'node:crypto';
test('hourly producer uses elapsed complete history, reuses same hour, refuses malformed source',async()=>{
 const t=Date.UTC(2025,0,2,12,5),h=3600000,base=Math.floor(t/h)*h;
 const db=createLocalHistory({now:()=>t});let calls=0;
 const raw=Array.from({length:121},(_,i)=>({s:'BTC',i:'1h',t:base+(i-120)*h,T:base+(i-119)*h-1,o:'10',h:'12',l:'9',c:'11',v:'1'}));
 const fetcher=async()=>{calls++;return new Response(JSON.stringify(raw))};
 try{
  const r=await collectHistory(db,'BTC',{fetcher,now:()=>t});assert.equal(r.rows,120);
  const a=JSON.parse(db.asOf(seriesKey('BTC'),t).raw);assert.equal(a.rows.at(-1).closeTime,base-1);
  assert.equal((await collectHistory(db,'BTC',{fetcher,now:()=>t})).reused,true);assert.equal(calls,1);
  await assert.rejects(collectHistory(db,'ETH',{fetcher,now:()=>t}),/Invalid/);
  assert.equal(db.list().series.length,1);
 }finally{db.close()}
});
test('producer selects only journal-committed archive and checks digest',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'charts-archive-test-')),t=Date.UTC(2025,0,1);
 try{
 const payload_json=JSON.stringify({schema:'charts.observed_market_archive.v1',source:'HYPERLIQUID:PERP:BTC:USD:TRADE',coin:'BTC',start_ms:t,end_ms:t+1000,end_reason:'duration',completeness:'observed_only_no_exchange_sequence_guarantee',records:[]}),sha256=createHash('sha256').update(payload_json).digest('hex'),raw=JSON.stringify({payload_json,sha256}),file='BTC-'+t+'-abc.json';
 await writeFile(join(dir,file),raw);await writeFile(join(dir,'segments.jsonl'),JSON.stringify({file,hash:sha256,endReason:'duration'})+'\n{"incomplete":');
 assert.equal(await latestArchive(dir,t+1001),raw);
 await writeFile(join(dir,'segments.jsonl'),JSON.stringify({file,hash:'0'.repeat(64),endReason:'duration'})+'\n');
 await assert.rejects(latestArchive(dir,t+1001),/digest/);
 }finally{await rm(dir,{recursive:true,force:true})}
});
