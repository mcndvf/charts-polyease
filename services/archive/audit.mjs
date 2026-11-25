import {readdir,readFile,stat} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {loadArchive,segmentIndex} from '../../public/archive/engine.mjs';
// Verify the append-only journal and captured files without rewriting either.
// Cross-segment trade IDs may repeat in subscription snapshots; report these
// without altering the original records or asserting exchange completeness.
export async function auditArchive(dir){
 const path=resolve(dir),names=await readdir(path),journal=await readFile(join(path,'segments.jsonl'),'utf8');
 if(Buffer.byteLength(journal)>16*1024*1024)throw Error('Journal too large for bounded audit');
 const entries=journal.trim().split('\n').filter(Boolean).map(line=>JSON.parse(line));
 const seen=new Set(),items=[],errors=[],counts={trade:0,book:0,context:0};
 for(const entry of entries){
  if(typeof entry.file!=='string'||!(/^[A-Za-z0-9_-]+\.json$/).test(entry.file)||seen.has(entry.file))throw Error('Invalid or duplicate journal filename');
  seen.add(entry.file);
  if(entry.error||!entry.hash){errors.push({file:entry.file,reason:'recording_failed'});continue}
  try{
   const file=join(path,entry.file);
   if((await stat(file)).size>48e6)throw Error('Oversized segment');
   const a=await loadArchive(JSON.parse(await readFile(file,'utf8')));
   if(a.hash!==entry.hash||a.payload.records.length!==entry.records||a.payload.end_reason!==entry.endReason)throw Error('Journal evidence mismatch');
   items.push(a);
   for(const r of a.payload.records)counts[r.kind]++;
  }catch(e){errors.push({file:entry.file,reason:String(e.message).slice(0,200)})}
 }
 const orphanFiles=names.filter(name=>name.endsWith('.json')&&!seen.has(name));
 const tradeIds=new Set(),duplicateTrades=new Set();
 for(const item of items)for(const r of item.payload.records)if(r.kind==='trade'){
  const id=item.payload.source+'|'+r.data.time+':'+r.data.tid;
  if(tradeIds.has(id))duplicateTrades.add(id);tradeIds.add(id)
 }
 const sources=[...new Set(items.map(x=>x.payload.source))];
 const series=sources.map(source=>{
  const index=segmentIndex(items.filter(x=>x.payload.source===source));
  return {source,segments:index.length,boundaryGapMs:index.reduce((sum,x)=>sum+(x.gapMs??0),0),
   overlaps:index.filter(x=>x.overlap).length,
   nonDurationEnds:index.filter(x=>x.payload.end_reason!=='duration').length,
   firstCapture:index[0].payload.start_ms,lastCapture:Math.max(...index.map(x=>x.payload.end_ms))};
 });
 return {journalEntries:entries.length,verifiedSegments:items.length,errors,orphanFiles,collectorLock:names.includes('.collector.lock'),counts,uniqueTradeIds:tradeIds.size,repeatedTradeRecords:counts.trade-tradeIds.size,repeatedTradeIds:duplicateTrades.size,series,exchangeSequenceCompleteness:'not_verified'};
}
// Acceptance of the existing 1440 x 60s run, not exchange-sequence completeness.
export function acceptance24h(report){
 const targetSegments=1440,targetMs=86400000,series=report.series[0];
 const elapsedMs=series?series.lastCapture-series.firstCapture:0;
 const reasons=[];
 if(report.series.length!==1)reasons.push('expected_one_series');
 if(report.journalEntries!==targetSegments||report.verifiedSegments!==targetSegments||series?.segments!==targetSegments)reasons.push('segment_count');
 if(elapsedMs<targetMs)reasons.push('elapsed_duration');
 if(report.errors.length)reasons.push('integrity_errors');
 if(series?.nonDurationEnds)reasons.push('abnormal_segment_ends');
 if(series?.overlaps)reasons.push('overlapping_segments');
 if(report.collectorLock)reasons.push('collector_running_or_stale_lock');
 if(report.orphanFiles.length)reasons.push('uncommitted_files');
 return {passed:reasons.length===0,targetSegments,targetMs,verifiedSegments:report.verifiedSegments,elapsedMs,reasons,exchangeSequenceCompleteness:'not_verified'};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 if(!process.argv[2])throw Error('Usage: node services/archive/audit.mjs /private/archive');
 const result=await auditArchive(process.argv[2]);
 if(process.argv.includes('--acceptance-24h'))result.acceptance=acceptance24h(result);
 console.log(JSON.stringify(result,null,2));if(result.errors.length||result.orphanFiles.length||result.acceptance?.passed===false)process.exitCode=1;
}
