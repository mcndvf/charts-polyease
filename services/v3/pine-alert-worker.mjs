// Only the independently bounded numerical interpreter runs here, never
// generated JavaScript or eval. No service credentials or application paths
// are supplied in the worker data. This is private-only, not public sandbox
// certification.
import {parentPort,workerData} from 'node:worker_threads'
import {evaluateMitIndicator} from '../../public/pine/mit-runtime.mjs'
try{
 const {source,title,candles,interval,now,engine,symbol}=workerData
 if(engine==='resin'){
  const {runResinHistory}=await import('../pine/resin-runner.bundle.mjs')
  const timeframe=interval===86400000?'1D':String(interval/60000)
  // Local confirmed data only, no browser reports, external contexts or network.
  const dataset=JSON.stringify({datasetId:'private-confirmed-alert',source:'private confirmed local archive',symbol,timeframe,rows:candles.map(({openTime,...r})=>({timestamp:openTime,...r}))})
  const result=await runResinHistory({source,dataset,mode:'resin-history'})
  if(result.execution!=='passed'||result.strategy)throw Error(result.error??'Indicator alert required')
  const matches=result.alertReplay?.conditions?.filter(c=>c.title===title)??[]
  if(matches.length!==1)throw Error('Choose exactly one matching alertcondition title')
  const condition=matches[0],bar=candles.at(-1).openTime
  const hits=result.alertReplay.events.filter(e=>e.kind==='alertcondition'&&e.line+':'+e.column===condition.id&&e.timestamp===bar)
  if(hits.length>1)throw Error('Ambiguous condition execution')
  parentPort.postMessage({ok:true,hit:hits.length===1,condition,version:result.version,compatibility:result.compatibility,...(result.builtinLibraries?{builtinLibraries:result.builtinLibraries}:{})})
 }else{

 const result=evaluateMitIndicator(source,candles,{interval,now,alertReplay:true})
 const matches=result.alertReplay.conditions.filter(c=>c.title===title)
 if(matches.length!==1)throw Error('Choose exactly one matching alertcondition title')
 const condition=matches[0],bar=candles.at(-1).openTime
 parentPort.postMessage({ok:true,hit:result.alertReplay.events.some(e=>e.id===condition.id&&e.barOpen===bar),condition,version:result.version,compatibility:result.compatibility})
 }
}catch(e){parentPort.postMessage({ok:false,error:String(e.message).slice(0,300)})}
