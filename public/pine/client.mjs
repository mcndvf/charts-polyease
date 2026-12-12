import {hasFinancialPineSource} from '../financial-symbols.mjs';
import {resolvePineLibraryPacks} from './dependencies.mjs'
import { pineErrorKind, pineDeclaration, missingPineLibraries } from './ux.mjs'

const timeoutMs = 5_000
export const fileBytes = 512 * 1024

export const localPineOrigin=()=>typeof location!=='undefined'&&['localhost','127.0.0.1','[::1]'].includes(location.hostname)
export async function runInWorker(input, createWorker = () => new Worker(['resin-history','resin-observed'].includes(input.mode)?'/account/pine-resin-runner.js':localPineOrigin()&&!input.workspaceHistory&&!hasFinancialPineSource(input.source)&&!input.dataset?.includes('CBOE daily historical index')&&!/request\s*\.\s*economic\s*\(/.test(input.source??'')?'/pine/runner.js':'/account/pine-mit-runner.js', { type: 'module' })) {
  // Resolve only for scripts that import libraries. Data remains on the device.
  if(/^[ \t]*import\s+/m.test(input.source??'')){
   try{const d=JSON.parse(input.dataset),resolved=await resolvePineLibraryPacks(input.source,d.libraries??[],{historical:input.mode==='resin-history'});const blocked=resolved.missing[0];if(blocked)throw Error(blocked.reason==='missing_library'?"library '"+blocked.id+"' has no source":blocked.reason==='source-only'?"library '"+blocked.id+"' has source in registry but exceeds current runtime compatibility limits":'Pine library source pack limit');input={...input,dataset:JSON.stringify({...d,libraries:resolved.libraries})}}
   catch(e){return {parse:'not confirmed',execution:'not run',stage:'load',error:String(e.message??e)}}
  }
  const runOnce=()=>new Promise(resolve => {
    let worker
    let channel
    let timer
    let parse = 'not confirmed'
    // 'load' until the Worker module has started and received the input;
    // distinguishes a slow module load from a slow script on timeout.
    let stage = 'load'

    function finish(result) {
      clearTimeout(timer)
      worker?.terminate()
      channel?.port1.close()
      channel?.port2.close()
      resolve(result)
    }

    function unavailable() {
      finish({ parse, stage, execution: 'unavailable', error: 'The isolated Pine Worker could not complete.' })
    }

    try {
      worker = createWorker()
      channel = new MessageChannel()
      worker.onerror = unavailable
      channel.port1.onmessageerror = unavailable
      channel.port1.onmessage = ({ data }) => {
        if (data.type === 'loaded') stage = 'run'
        if (data.type === 'parsed') parse = 'passed'
        if (data.type === 'result') finish({ ...data.result, stage: data.result?.stage==='data'?'data':'run' })
      }
      timer = setTimeout(() => finish({
        parse, stage, execution: 'timed out', error: 'The Worker was terminated at the five-second deadline.',
      }), timeoutMs)
      worker.postMessage(input, [channel.port2])
    } catch {
      unavailable()
    }
  })
  const result=await runOnce()
  if(input.mode==='resin-history'&&result.execution==='timed out'&&result.stage==='load')return runOnce()
  return result
}

// Retained session: one worker and one isolated guest per live script.
// Each operation retains the existing outer five-second deadline.
export function createResinStreamClient(createWorker=()=>new Worker('/account/pine-resin-runner.js',{type:'module'})){
 let worker,channel,pending=null,closed=false,started=false
 let failure=null
 const close=(reason='Retained Pine stream stopped',code)=>{
  if(closed)return
  closed=true;failure=Object.assign(Error(reason),{code})
  if(pending){const p=pending;pending=null;clearTimeout(p.timer);p.reject(failure)}
  worker?.terminate();channel?.port1.close();channel?.port2.close()
 }
 function request(send,expected){
  if(closed||pending)return Promise.reject(failure??Error('Retained Pine stream unavailable or busy'))
  return new Promise((resolve,reject)=>{
   pending={resolve,reject,expected,timer:setTimeout(()=>close('Retained Pine Worker deadline exceeded'),timeoutMs)}
   try{send()}catch(e){close(e.message)}
  })
 }
 return {close,get closed(){return closed},start(input){
  if(started||closed)return Promise.reject(Error('Retained Pine stream already started or closed'))
  started=true
  try{
   worker=createWorker();channel=new MessageChannel()
   worker.onerror=()=>close('Retained Pine Worker failed','PINE_TRANSPORT_LOST')
   channel.port1.onmessageerror=()=>close('Invalid retained Pine message')
   channel.port1.onmessage=({data})=>{
    if(!pending){close('Unexpected retained Pine response');return}
    if(data?.type==='stream-error'){close(data.error);return}
    if(data?.type!==pending.expected){close('Unexpected retained Pine response');return}
    const p=pending;pending=null;clearTimeout(p.timer);p.resolve(data)
   }
   return request(()=>worker.postMessage({...input,mode:'resin-stream-open'},[channel.port2]),'stream-open')
  }catch(e){close(e.message);return Promise.reject(e)}
 },push(updates){return request(()=>channel.port1.postMessage({type:'push',updates}),'stream-result')}}
}

// Edit-time compatibility probe. Runs the pasted indicator or strategy on a
// fixed synthetic series in the standard engine and, when that engine cannot
// run it, in Resin. The result only recommends a run mode in the editor;
// execution itself never falls back between engines. Values are discarded.
let probeDataset
function syntheticDataset(){
 if(probeDataset)return probeDataset
 const start=Date.UTC(2024,0,1),rows=Array.from({length:300},(_,i)=>{const c=100+10*Math.sin(i/17)+i*.05,o=c-Math.cos(i/5);return {timestamp:start+i*60000,open:o,high:Math.max(o,c)+1,low:Math.min(o,c)-1,close:c,volume:10+(i%7)}})
 // Resin strategies need an explicit price grid; the probe declares its own.
 return probeDataset=JSON.stringify({datasetId:'compatibility-probe',source:'synthetic compatibility probe',symbol:'PROBE',timeframe:'1',tickSize:.01,rows})
}
const STANDARD_SOURCE_LIMIT=16384
export async function probePineCompatibility(source,{run=runInWorker,libraries:provided=[]}={}){
 const declaration=pineDeclaration(source)
 if(!['indicator','strategy'].includes(declaration))return {recommended:null}
 const dataset=provided.length?JSON.stringify({...JSON.parse(syntheticDataset()),libraries:provided}):syntheticDataset(),standard=declaration==='strategy'?'strategy':'indicator'
 // The standard engines accept 16 KiB of source; Resin accepts 64 KiB.
 const mit=source.length>STANDARD_SOURCE_LIMIT?{parse:'not run',execution:'not run',error:'Invalid input size'}:await run({source,dataset,mode:standard})
 if(mit.execution==='passed')return {recommended:standard,mit}
 // The synthetic compatibility probe has no external financial observations.
 // The standard engine supports the explicit VIX daily context. Defer its
 // actual data-dependent validation to the workspace rather than routing it
 // to Resin, where sparse reference data is deliberately not supported.
 if(standard==='indicator'&&source.length<=STANDARD_SOURCE_LIMIT&&hasFinancialPineSource(source)&&/External market context not supplied/.test(mit.error??''))return {recommended:standard,mit,requiresActualContext:true}

 if(standard==='indicator'&&source.length<=STANDARD_SOURCE_LIMIT&&/request\s*\.\s*economic\s*\(/.test(source)&&mit.error==='Economic context not supplied')return {recommended:standard,mit,requiresActualContext:true}
 const kind=pineErrorKind(mit.error,mit.execution,mit.stage)
 if(['worker','timeout_load'].includes(kind))return {recommended:null,mit,kind}
 const resin=await run({source,dataset,mode:'resin-history',historicalLookahead:true})
 // The probe has no request.security contexts; the chart supplies them at run
 // time, so a failure that only lacks them still recommends Resin.
 const needsContext=resin.execution!=='passed'&&/\brequest\.security(?:_lower_tf)?\s*\(/.test(source)&&/Missing exact observed context|Unaligned context bars|Duplicate or non-lower same-symbol external context/.test(resin.error??'')
 // Imported libraries the user has not supplied yet: Resin is still the mode
 // that can run the script once they are added.
 const libraries=resin.execution==='passed'?[]:missingPineLibraries(resin.error)
 // A standard-engine capability limit fails on every dataset, so Resin is the
 // only engine that can run the script even when the synthetic probe data
 // cannot exercise it (a real chart supplies markets, ticks and history).
 const resinKind=resin.execution==='passed'?null:pineErrorKind(resin.error,resin.execution,resin.stage)
 const capability=['unsupported','mode'].includes(kind)&&!['worker','timeout_load'].includes(resinKind)||kind==='syntax'&&!['syntax','version','worker','timeout_load'].includes(resinKind)
 return {recommended:source.length>STANDARD_SOURCE_LIMIT&&source.length<=65536||resin.execution==='passed'||needsContext||libraries.length||capability?'resin-history':null,mit,resin,kind,...(libraries.length?{libraries}:{})}
}
