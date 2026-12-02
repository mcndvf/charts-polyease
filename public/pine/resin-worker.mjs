import {RETAINED_BAR_CAPACITY} from './runtime-limits.mjs'
// No host functions, module loader, file, network, or generated host JS.
// The only interface to the guest is a JSON input string and JSON output string.
import {newQuickJSWASMModuleFromVariant} from 'quickjs-emscripten-core'
import variant from '@jitl/quickjs-singlefile-browser-release-sync'
import {observedUpdates} from './observed-updates.mjs'
import {parseMitDataset} from './mit-dataset.mjs'
import {resolveBuiltinLibraries} from './builtin-libraries.mjs'
const MAX_OUTPUT=4*1024*1024
const GUEST_SOURCE=typeof __RESIN_GUEST__==='string'?__RESIN_GUEST__:null
const frames={'1':60000,'5':300000,'15':900000,'30':1800000,'60':3600000,'240':14400000,'1D':86400000,'1W':604800000}
export async function runResinHistory({source,dataset,mode,historicalLookahead=false,workspaceHistory=false},parsed=()=>{},guestSource=GUEST_SOURCE){
 let rt,ctx
 try{
  if(!['resin-history','resin-observed'].includes(mode)||typeof source!=='string'||source.length>65536||!guestSource)throw Error('Invalid Resin historical request')
  const input=parseMitDataset(dataset,{allowSameSymbolContexts:true,allowObservedUpdates:mode==='resin-observed',allowWeekly:mode==='resin-history',workspaceHistory:workspaceHistory===true&&mode==='resin-history',historicalLibraries:mode==='resin-history'}),interval=frames[input.identity.timeframe],now=Date.now(),updates=JSON.parse(dataset).updates
  if(input.reference||input.contexts.some(c=>c.reference)||input.economicContexts.length)throw Error('Financial history is not verified for Resin');
  const replay=mode==='resin-observed'
  const {libraries,used}=resolveBuiltinLibraries(source,input.libraries,{historical:!replay})
  if(replay&&used.length)throw Error('Observed built-in library replay is not certified')
  if(replay)observedUpdates(updates,input.candles,interval,now)
  else if(updates!==undefined||input.candles.some(r=>r.openTime+interval>now))throw Error('Resin history requires elapsed base candles only')
  if(input.contexts.some(c=>c.candles.some(r=>r.openTime+c.interval>now)))throw Error('Resin context requires elapsed candles')
  const q=await newQuickJSWASMModuleFromVariant(variant)
  rt=q.newRuntime();rt.setMemoryLimit(96*1024*1024);rt.setMaxStackSize(1024*1024)
  const deadline=Date.now()+4000;rt.setInterruptHandler(()=>Date.now()>deadline)
  ctx=rt.newContext()
  const run=(code)=>{
   const r=ctx.evalCode(code,'pe-resin.js')
   if(r.error){const e=ctx.dump(r.error);r.error.dispose();throw Error(String(e?.message??e).slice(0,500))}
   const value=ctx.dump(r.value);r.value.dispose();return value
  }
  run(guestSource)
  const request={source,workspaceHistory:workspaceHistory===true&&!replay,datasetSource:input.identity.source,rows:input.candles,timeframe:input.identity.timeframe,symbol:input.identity.symbol,tickSize:input.identity.tickSize,libraries,contexts:input.contexts,historicalLookahead:!replay&&historicalLookahead===true,...(replay?{updates,now}:{})}
  // Input is quoted as data, never concatenated as executable source.
  const raw=run('globalThis.__peResinRun(JSON.parse('+JSON.stringify(JSON.stringify(request))+'))')
  if(typeof raw!=='string'||raw.length>MAX_OUTPUT)throw Error('Resin output limit')
  const out=JSON.parse(raw)
  if(!Array.isArray(out.plots)||out.plots.length>64||out.plots.some(p=>typeof p.title!=='string'||!Array.isArray(p.points)||p.points.length!==input.candles.length||p.points.some((v,i)=>v.timestamp!==input.candles[i].openTime||v.value!==null&&!Number.isFinite(v.value))))throw Error('Invalid Resin plot output')
  if(out.compatibility!=='resin_historical_execution_only'||out.externalParity!=='unverified')throw Error('Invalid Resin result identity')
  if(out.alertReplay){
   const replay=out.alertReplay,events=replay.events
   if(!['historical_close_only','observed_updates'].includes(replay.mode)||replay.delivered!==false||!Array.isArray(events)||events.length>4096||events.some((e,i)=>!['alert','alertcondition'].includes(e.kind)||!Number.isInteger(e.bar)||e.bar<0||e.bar>=input.candles.length||i&&e.bar<events[i-1].bar||e.timestamp!==input.candles[e.bar].openTime||typeof e.message!=='string'||e.message.length>4096||!Number.isInteger(e.line)||e.line<1||!Number.isInteger(e.column)||e.column<0||e.kind==='alert'&&(!['freq_all','freq_once_per_bar','freq_once_per_bar_close'].includes(e.frequency)||e.title!==null)||e.kind==='alertcondition'&&(e.frequency!==null||typeof e.title!=='string'||e.title.length>120)))throw Error('Invalid historical alert replay')
   if(!Array.isArray(replay.conditions)||replay.conditions.length>128||replay.conditions.some(c=>typeof c.id!=='string'||typeof c.title!=='string'||c.title.length>120||typeof c.message!=='string'||c.message.length>4096)||new Set(replay.conditions.map(c=>c.id)).size!==replay.conditions.length||events.some(e=>e.kind==='alertcondition'&&!replay.conditions.some(c=>c.id===e.line+':'+e.column&&c.title===e.title&&c.message===e.message)))throw Error('Invalid alertcondition declarations')
   // Distinguish the bar's open timestamp from when its historical close
   // became observable. Never claim an intrabar delivery timestamp.
   for(const e of events){if(replay.mode==='historical_close_only')e.observedAt=e.timestamp+interval;else if(!updates?.some(u=>u.timestamp===e.timestamp&&u.observedAt===e.observedAt))throw Error('Unknown alert observation')}
  }
  if(replay){
   const trace=out.observedReplay?.trace
   if(out.observedReplay?.mode!=='recorded_updates'||out.observedReplay.delivered!==false||!Array.isArray(trace)||trace.length!==updates.length||trace.some((v,i)=>v.observedAt!==updates[i].observedAt||v.confirmed!==updates[i].confirmed||input.candles[v.bar]?.openTime!==updates[i].timestamp||!Array.isArray(v.values)||v.values.length!==out.plots.length||v.values.some(n=>n!==null&&!Number.isFinite(n))))throw Error('Invalid observed replay trace')
  }else if(out.observedReplay)throw Error('Unexpected observed replay')
  parsed()
  const sha256=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(dataset))),b=>b.toString(16).padStart(2,'0')).join('')
  return {...out,...(used.length?{builtinLibraries:used}:{}),parse:'passed',execution:'passed',data:{...input.identity,sha256,rows:input.candles.length,firstOpen:input.candles[0].openTime,lastOpen:input.candles.at(-1).openTime}}
 }catch(e){return {parse:'failed',execution:'not run',error:String(e.message).slice(0,500)}}
 finally{ctx?.dispose();rt?.dispose()}
}
// Retained isolated runtime candidate. This is a local API for deterministic
// incremental execution; the existing public worker's one-shot protocol is
// unchanged until live integration and persisted recovery have been accepted.
export async function openResinObservedRuntime({source,dataset},guestSource=GUEST_SOURCE){
 let rt,ctx,closed=false,deadline=0
 const close=()=>{if(closed)return;closed=true;try{ctx?.dispose()}finally{rt?.dispose()}}
 try{
  if(typeof source!=='string'||source.length>65536||!guestSource)throw Error('Invalid incremental source')
  const input=parseMitDataset(dataset,{allowSameSymbolContexts:true,allowObservedUpdates:true}),interval=frames[input.identity.timeframe],updates=JSON.parse(dataset).updates,now=Date.now()
  if(input.contexts.length||input.libraries.length)throw Error('Incremental context/library support is not certified')
  observedUpdates(updates,input.candles,interval,now)
  let previous=updates.at(-1),count=updates.length,barCount=input.candles.length,lastTradeTime=-1
  const times=input.candles.map(r=>r.openTime)
  const seen=new Set()
  for(const u of updates)if(u.evidence==='ws_trade'){lastTradeTime=u.tradeTime;if(u.timestamp===previous.timestamp)seen.add(u.tradeTime+':'+u.tradeId)}
  const q=await newQuickJSWASMModuleFromVariant(variant)
  rt=q.newRuntime();rt.setMemoryLimit(96*1024*1024);rt.setMaxStackSize(1024*1024)
  rt.setInterruptHandler(()=>Date.now()>deadline);ctx=rt.newContext()
  const evalGuest=code=>{
   if(closed)throw Error('Incremental runtime closed')
   deadline=Date.now()+4000
   const r=ctx.evalCode(code,'pe-resin-stream.js')
   if(r.error){const e=ctx.dump(r.error);r.error.dispose();throw Error(String(e?.message??e).slice(0,500))}
   const value=ctx.dump(r.value);r.value.dispose();return value
  }
  const call=(fn,request)=>{
   const raw=evalGuest(fn+'(JSON.parse('+JSON.stringify(JSON.stringify(request))+'))')
   if(typeof raw!=='string'||raw.length>MAX_OUTPUT)throw Error('Incremental result limit')
   return JSON.parse(raw)
  }
  evalGuest(guestSource)
  const initial=call('globalThis.__peResinRun',{source,rows:input.candles,timeframe:input.identity.timeframe,symbol:input.identity.symbol,tickSize:input.identity.tickSize,libraries:[],contexts:[],updates,now,stream:true,capacity:RETAINED_BAR_CAPACITY})
  const valid=(r,u,applied,rows)=>r?.compilations===1&&r.applied===applied&&r.barCount===rows&&Number.isInteger(r.barExecutions)&&r.barExecutions>=applied&&r.trace?.observedAt===u.observedAt&&r.trace?.confirmed===u.confirmed&&Number.isInteger(r.trace?.bar)&&Array.isArray(r.trace.values)&&r.trace.values.length<=64&&r.trace.values.every(n=>n===null||Number.isFinite(n))
  if(initial.mode!=='incremental_observed_candidate'||initial.compilations!==1||!Array.isArray(initial.initial)||initial.initial.length!==updates.length||initial.initial.some((r,i)=>!valid(r,updates[i],i+1,barCount)))throw Error('Invalid incremental initialization')
  const width=initial.initial.at(-1).trace.values.length
  return {initial:initial.initial,close,get closed(){return closed},snapshot(){
   try{
    const out=call('globalThis.__peStreamSnapshot',null)
    if(!Array.isArray(out.plots)||out.plots.length!==width||out.plots.some(p=>typeof p.title!=='string'||!Array.isArray(p.values)||p.values.length!==barCount||p.values.some(v=>v!==null&&!Number.isFinite(v))))throw Error('Invalid incremental snapshot')
    return {version:Number(/\/\/@version\s*=\s*([56])/.exec(source)?.[1]??6),engine:'Resin retained QuickJS observed candidate',compatibility:'resin_historical_execution_only',externalParity:'unverified',parse:'passed',execution:'passed',plots:out.plots.map(p=>({title:p.title,points:p.values.map((value,i)=>({timestamp:times[i],value}))})),visuals:out.viz??null,data:{...input.identity,rows:barCount,firstOpen:times[0],lastOpen:times.at(-1)},limitations:['Recorded observations only; no notification delivery','Retained instance; bounded bar and event journal','External equivalence unverified']}
   }catch(e){close();throw e}
  },push(u){
   try{
    if(closed)throw Error('Incremental runtime closed')
    const next=u?.timestamp!==previous.timestamp
    if(next&&(u?.timestamp!==previous.timestamp+interval||!previous.confirmed||barCount>=RETAINED_BAR_CAPACITY))throw Error('Incremental bar continuity/capacity violation')
    const row=x=>({openTime:x.timestamp,open:x.open,high:x.high,low:x.low,close:x.close,volume:x.volume})
    observedUpdates([previous,u],next?[row(previous),row(u)]:[row(u)],interval,Date.now())
    if(next)seen.clear()
    if(u.evidence==='ws_trade'){
     const key=u.tradeTime+':'+u.tradeId
     if(seen.has(key)||u.tradeTime<lastTradeTime||seen.size>=65536)throw Error('Incremental trade duplicate/order/capacity violation')
     seen.add(key);lastTradeTime=u.tradeTime
    }
    const r=call('globalThis.__peStreamPush',u)
    if(!valid(r,u,count+1,barCount+Number(next))||r.trace.values.length!==width||r.trace.bar!==barCount+Number(next)-1)throw Error('Invalid incremental result')
    previous={...u};count++;barCount+=Number(next);if(next)times.push(u.timestamp)
    return r
   }catch(e){close();throw e}
  }}
 }catch(e){close();throw e}
}
if(typeof DedicatedWorkerGlobalScope!=='undefined'&&globalThis instanceof DedicatedWorkerGlobalScope){
 // Imports are bundled; the variant has embedded wasm. No connection required.
 for(const name of ['fetch','XMLHttpRequest','WebSocket','WebSocketStream','EventSource','WebTransport','RTCPeerConnection','webkitRTCPeerConnection','importScripts','Worker','SharedWorker','BroadcastChannel','indexedDB','caches'])Object.defineProperty(globalThis,name,{value:undefined,writable:false,configurable:false})
 globalThis.addEventListener('message',async({data,ports:[port]})=>{
  if(!port)return
  if(data?.mode==='resin-stream-open'){
   let session
   try{
    session=await openResinObservedRuntime(data)
    port.postMessage({type:'stream-open',initial:session.initial,result:session.snapshot()})
    port.onmessage=({data:message})=>{
     try{
      if(message?.type==='close'){session.close();port.close();return}
      if(message?.type!=='push'||!Array.isArray(message.updates)||!message.updates.length||message.updates.length>2048)throw Error('Invalid stream message')
      const traces=message.updates.map(u=>session.push(u))
      port.postMessage({type:'stream-result',traces,result:session.snapshot()})
     }catch(e){session.close();port.postMessage({type:'stream-error',error:String(e.message).slice(0,500)});port.close()}
    }
    port.onmessageerror=()=>{session.close();port.close()}
   }catch(e){session?.close();port.postMessage({type:'stream-error',error:String(e.message).slice(0,500)});port.close()}
   return
  }
  port.postMessage({type:'loaded'})
  try{const result=await runResinHistory(data,()=>port.postMessage({type:'parsed'}));port.postMessage({type:'result',result})}finally{port.close()}
 },{once:true})
}
