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
