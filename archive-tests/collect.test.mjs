import test from 'node:test';import assert from 'node:assert/strict';import {mkdtemp,rm,writeFile,readFile} from 'node:fs/promises';import {tmpdir} from 'node:os';import {join} from 'node:path';import {createHash} from 'node:crypto';import {collect} from '../services/archive/collect.mjs';import {segmentIndex} from '../public/archive/engine.mjs';
function fixture(start,end){const payload={schema:'charts.observed_market_archive.v1',source:'HYPERLIQUID:PERP:BTC:USD:TRADE',coin:'BTC',start_ms:start,end_ms:end,completeness:'observed_only_no_exchange_sequence_guarantee',records:[]};const payload_json=JSON.stringify(payload);return{payload_json,sha256:createHash('sha256').update(payload_json).digest('hex')}}
test('separate verified files and failure journal survive collector',async()=>{const dir=await mkdtemp(join(tmpdir(),'chart-collect-'));let n=0;try{const r=await collect({coin:'BTC',seconds:1,segments:3,dir,pause:async()=>{},record:async(c,s,f)=>{n++;if(n===2)throw Error('fixture disconnect');await writeFile(f,JSON.stringify(fixture(n*1000,n*1000+200)),{flag:'wx'})}});assert.equal(r.segments.length,3);assert.equal(r.segments.filter(x=>x.hash).length,2);assert.match(r.segments[1].error,/disconnect/);const lines=(await readFile(join(dir,'segments.jsonl'),'utf8')).trim().split('\n');assert.equal(lines.length,3)}finally{await rm(dir,{recursive:true,force:true})}});
test('segment timeline reports boundary gaps and rejects mixed sources',()=>{const a={hash:'a',payload:JSON.parse(fixture(100,200).payload_json)},b={hash:'b',payload:JSON.parse(fixture(300,400).payload_json)};assert.equal(segmentIndex([b,a])[1].gapMs,100);assert.throws(()=>segmentIndex([a,{...b,payload:{...b.payload,source:'other'}}]))});


test('collector refuses a new segment below the disk reserve without removing existing data',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'chart-reserve-'));
 try{
  const keep=join(dir,'existing.txt');await writeFile(keep,'keep');
  let calls=0;
  const r=await collect({coin:'BTC',seconds:1,segments:2,dir,minFreeBytes:1024*1024*1024,freeBytes:async()=>1024*1024*1024,record:async()=>{calls++}});
  assert.equal(calls,0);assert.equal(r.stopReason,'disk_reserve');assert.equal(await readFile(keep,'utf8'),'keep');
 }finally{await rm(dir,{recursive:true,force:true})}
});

test('archive audit reports repeat IDs, boundary gaps, orphans and invalid evidence without modification',async()=>{
 const {auditArchive}=await import('../services/archive/audit.mjs');
 const dir=await mkdtemp(join(tmpdir(),'charts-archive-audit-'));
 try{
  const payload=start=>({schema:'charts.observed_market_archive.v1',source:'HYPERLIQUID:PERP:BTC:USD:TRADE',coin:'BTC',start_ms:start,end_ms:start+100,end_reason:'duration',completeness:'observed_only_no_exchange_sequence_guarantee',records:[{kind:'trade',received:start+10,data:{coin:'BTC',time:10,tid:1,price:10,size:1,side:'B'}}]});
  const entries=[];
  for(const [i,start] of [100,300].entries()){
   const payload_json=JSON.stringify(payload(start)),hash=createHash('sha256').update(payload_json).digest('hex'),file='segment-'+i+'.json';
   await writeFile(join(dir,file),JSON.stringify({payload_json,sha256:hash}));entries.push({file,hash,records:1,endReason:'duration',error:null});
  }
  const journal=entries.map(x=>JSON.stringify(x)).join('\n')+'\n';
  await writeFile(join(dir,'segments.jsonl'),journal);await writeFile(join(dir,'orphan.json'),'{}');
  const r=await auditArchive(dir);assert.equal(r.verifiedSegments,2);assert.equal(r.repeatedTradeRecords,1);assert.equal(r.uniqueTradeIds,1);assert.equal(r.series[0].boundaryGapMs,100);assert.deepEqual(r.orphanFiles,['orphan.json']);assert.equal(await readFile(join(dir,'segments.jsonl'),'utf8'),journal);
  await writeFile(join(dir,'segment-1.json'),'{}');const bad=await auditArchive(dir);assert.equal(bad.errors.length,1);assert.equal(bad.verifiedSegments,1);
 }finally{await rm(dir,{recursive:true,force:true})}
});

test('24-hour acceptance requires all verified segments and actual elapsed duration, not merely collector activity',async()=>{
 const {acceptance24h}=await import('../services/archive/audit.mjs');
 const good={journalEntries:1440,verifiedSegments:1440,errors:[],orphanFiles:[],collectorLock:false,series:[{segments:1440,firstCapture:100,lastCapture:86400100,nonDurationEnds:0,overlaps:0}]};
 assert.equal(acceptance24h(good).passed,true);
 const early={...good,journalEntries:38,verifiedSegments:38,collectorLock:true,orphanFiles:['writing.json'],series:[{...good.series[0],segments:38,lastCapture:2400000}]};
 const a=acceptance24h(early);assert.equal(a.passed,false);assert.deepEqual(a.reasons,['segment_count','elapsed_duration','collector_running_or_stale_lock','uncommitted_files']);
 assert.equal(acceptance24h({...good,errors:[{}]}).passed,false);
 assert.equal(acceptance24h({...good,series:[{...good.series[0],nonDurationEnds:1}]}).passed,false);
 assert.equal(acceptance24h({...good,series:[{...good.series[0],overlaps:1}]}).passed,false);
 assert.equal(acceptance24h(good).exchangeSequenceCompleteness,'not_verified');
});
