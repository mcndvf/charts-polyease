// Only the independently bounded numerical interpreter runs here, never
// generated JavaScript or eval. No service credentials or application paths
// are supplied in the worker data. This is private-only, not public sandbox
// certification.
import {parentPort,workerData} from 'node:worker_threads'
import {evaluateMitIndicator} from '../../public/pine/mit-runtime.mjs'
try{
 const {source,title,candles,interval,now}=workerData
 const result=evaluateMitIndicator(source,candles,{interval,now,alertReplay:true})
 const matches=result.alertReplay.conditions.filter(c=>c.title===title)
 if(matches.length!==1)throw Error('Choose exactly one matching alertcondition title')
 const condition=matches[0],bar=candles.at(-1).openTime
 parentPort.postMessage({ok:true,hit:result.alertReplay.events.some(e=>e.id===condition.id&&e.barOpen===bar),condition,version:result.version,compatibility:result.compatibility})
}catch(e){parentPort.postMessage({ok:false,error:String(e.message).slice(0,300)})}
