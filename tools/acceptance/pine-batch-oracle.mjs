// Test actual shipped isolated worker against upstream's pinned public
// oracle cases. The audit-only build exposes scalar snapshots of original
// scripts inside QuickJS; it is never published and no vendor data is vendored.
import {readFile,readdir,writeFile} from 'node:fs/promises'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
const contract=JSON.parse(await readFile(new URL('./pine-compat-contract.json',import.meta.url)))
const [root,out,audit]=process.argv.slice(2)
if(!audit?.startsWith("/tmp/"))throw Error("Audit-only worker path required")
const {runResinHistory}=await import(pathToFileURL(audit).href)
if(!root||!out||execFileSync('git',['-C',root,'rev-parse','HEAD'],{encoding:'utf8'}).trim()!==contract.resinOracle.commit)throw Error('Pinned oracle checkout and output path required')
const dir=join(root,'oracle'),read=async(...p)=>JSON.parse(await readFile(join(dir,...p),'utf8'))
const provenance=await read('golden','PROVENANCE.json')
const names=(await readdir(join(dir,'cases'))).filter(n=>n.endsWith('.pine')).sort()
if(names.length!==contract.resinOracle.cases)throw Error('Oracle inventory mismatch: '+names.length)
const scalar=x=>x===null||['number','string','boolean'].includes(typeof x)
const eq=(a,b)=>typeof b==='number'?typeof a==='number'&&Math.abs(a-b)<=Math.max(contract.resinOracle.absoluteTolerance,Math.abs(b)*contract.resinOracle.relativeTolerance):a===b
const report={contract:contract.version,commit:contract.resinOracle.commit,workerSha256:createHash('sha256').update(await readFile('services/pine/resin-runner.bundle.mjs')).digest('hex'),auditSha256:createHash('sha256').update(await readFile(audit)).digest('hex'),reference:contract.resinOracle.reference,cases:[],counts:{},matchedPoints:0,comparedPoints:0}
for(const file of names){
 const name=file.slice(0,-5),gold=await read('golden',name+'.json'),data=await read('data',gold.data),source=await readFile(join(dir,'cases',file),'utf8')
 const record={name,provenance:provenance.goldens[name+'.json']?.source??'unknown',data:gold.data,channels:0,unscoredChannels:0,matched:0,compared:0}
 const keys=Object.keys(gold.bars[0]??{}).filter(k=>/^var:[A-Za-z_][A-Za-z0-9_]*$/.test(k))
 const obs=keys.filter(k=>k.startsWith('var:__obs_')),selected=(obs.length?obs:keys).filter(k=>gold.bars.every(b=>scalar(b[k]))&&gold.bars.some(b=>b[k]!==null&&b[k]!=='NaN'))
 record.channels=selected.length;record.unscoredChannels=keys.length-selected.length
 const finish=(status,reason)=>{record.status=status;if(reason)record.reason=reason;report.cases.push(record);report.counts[status]=(report.counts[status]??0)+1;report.matchedPoints+=record.matched;report.comparedPoints+=record.compared}
 if(!selected.length){finish('unscored','No nonvacuous scalar observation channels');continue}
 if(!data.time&&/\b(time|time_close|timenow|time_tradingday|dayofweek|dayofmonth|year|month|hour|minute|second)\b/.test(source.replace(/\/\/[^\n]*/g,''))){finish('unscored','Oracle lacks explicit time data for time-dependent script');continue}
 const ts=data.time??data.close.map((_,i)=>1704067200000+i*86400000)
 const interval=data.time?ts[1]-ts[0]:86400000
 const timeframe=({60000:'1',300000:'5',900000:'15',1800000:'30',3600000:'60',14400000:'240',86400000:'1D'})[interval]
 if(!timeframe||ts.some((t,i)=>!Number.isSafeInteger(t)||i&&t-ts[i-1]!==interval)){finish('unscored','Irregular oracle time data outside chart dataset contract');continue}
 const rows=ts.map((timestamp,i)=>({timestamp,...Object.fromEntries(['open','high','low','close','volume'].map(k=>[k,data[k][i]]))}))
 if(rows.some(r=>!['open','high','low','close','volume'].every(k=>typeof r[k]==='number'&&Number.isFinite(r[k])))){finish('unscored','Non-finite or missing input channel');continue}
 const dataset=JSON.stringify({datasetId:'oracle:'+name,source:'pinned upstream synthetic fixture',symbol:'BTC',timeframe,tickSize:.01,rows})
 try{
  const r=await runResinHistory({source,dataset,mode:'resin-history'})
  if(r.execution!=='passed'){finish('rejected',r.error);continue}
  if(!Array.isArray(r.auditBars)||r.auditBars.length!==gold.bars.length){finish('error','Missing original-script scalar audit output');continue}
  record.firstDifferences=[]
  for(const k of selected){
   for(const [j,b] of gold.bars.entries()){
    if(!Object.hasOwn(r.auditBars[j],k)){if(record.firstDifferences.length<8)record.firstDifferences.push({channel:k,bar:j,reason:'missing scalar observation'});continue}
    const a=r.auditBars[j][k],e=b[k];record.compared++
    if(eq(a,e))record.matched++
    else if(record.firstDifferences.length<8)record.firstDifferences.push({channel:k,bar:j,actual:a,expected:e})
   }
  }
  finish(record.matched===record.compared&&record.compared===selected.length*gold.bars.length?'matched_scalar':'mismatch')
 }catch(e){finish('error',String(e.message).slice(0,300))}
}
await writeFile(out,JSON.stringify(report,null,2)+'\n')
console.log(JSON.stringify({cases:names.length,counts:report.counts,matchedPoints:report.matchedPoints,comparedPoints:report.comparedPoints,report:out}))
if(report.counts.error)process.exitCode=1
