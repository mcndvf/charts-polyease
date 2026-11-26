import {evaluateMitIndicator} from './mit-runtime.mjs'
import {evaluateMitStrategy} from './mit-strategy.mjs'
import {validPineLibraries} from './libraries.mjs'
const frames={'1':1,'5':5,'15':15,'30':30,'60':60,'240':240,'1D':1440}
const digest=async text=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text))),b=>b.toString(16).padStart(2,'0')).join('')
export function parseMitDataset(text){
 if(typeof text!=='string'||text.length>524288||new TextEncoder().encode(text).length>524288)throw Error('OHLCV file exceeds 512 KiB')
 const d=JSON.parse(text),{datasetId,source,symbol,timeframe,rows,tickSize,contexts,libraries=[]}=d??{}
 if(!validPineLibraries(libraries))throw Error('Invalid Pine library source pack')
 for(const v of [datasetId,source,symbol])if(typeof v!=='string'||v.length>120||!v.trim()||/[\u0000-\u001f\u007f]/.test(v))throw Error('Invalid dataset identity')
 if(typeof timeframe!=='string'||!Object.hasOwn(frames,timeframe)||!Array.isArray(rows)||!rows.length||rows.length>2000)throw Error('Invalid timeframe or row count')
 if(tickSize!==undefined&&(!Number.isFinite(tickSize)||tickSize<1e-8||tickSize>1e6))throw Error('Invalid tickSize')
 const interval=frames[timeframe]*60000
 let prev
 const candles=rows.map(r=>{
  const {timestamp,open,high,low,close,volume}=r??{}
  if(!Number.isSafeInteger(timestamp)||timestamp<0||timestamp+interval>8.64e15||prev!==undefined&&timestamp!==prev+interval||
   ![open,high,low,close,volume].every(Number.isFinite)||high<Math.max(open,close,low)||low>Math.min(open,close)||volume<0)throw Error('Invalid or discontinuous OHLCV')
  prev=timestamp
  return {openTime:timestamp,open,high,low,close,volume}
 })
 const external=[]
 if(contexts!==undefined){
  if(!Array.isArray(contexts)||contexts.length>4)throw Error('Up to four explicit external contexts supported')
  const keys=new Set()
  for(const ctx of contexts){
   if(!ctx||(Object.hasOwn(ctx,'contexts')||Object.hasOwn(ctx,'libraries')))throw Error('Nested external contexts unsupported')
   const parsed=parseMitDataset(JSON.stringify(ctx)),key=JSON.stringify([parsed.identity.symbol,parsed.identity.timeframe])
   if(keys.has(key)||parsed.identity.symbol===symbol&&frames[parsed.identity.timeframe]*60000>=interval)throw Error('Duplicate or non-lower same-symbol external context')
   keys.add(key)
   external.push({symbol:parsed.identity.symbol,interval:frames[parsed.identity.timeframe]*60000,candles:parsed.candles,identity:parsed.identity})
  }
 }
 return {identity:{datasetId,source,symbol,timeframe,...(tickSize===undefined?{}:{tickSize}),...(external.length?{contexts:external.map(c=>c.identity)}:{})},candles,contexts:external,libraries}
}
export async function runMitIndicator({source,dataset,mode},parsed=()=>{}){
 if(mode!==undefined&&!['indicator','alert-replay','strategy','advanced-strategy'].includes(mode))return {parse:'not run',execution:'unavailable',error:'Unsupported Pine execution mode.'}
 let input
 try{input=parseMitDataset(dataset)}catch(e){return {parse:'not run',execution:'not run',error:String(e.message).slice(0,500)}}
 try{
  const opts={interval:frames[input.identity.timeframe]*60000,tickSize:input.identity.tickSize,alertReplay:mode==='alert-replay',advanced:mode==='advanced-strategy',contexts:input.contexts,symbol:input.identity.symbol,libraries:input.libraries}
  const out=['strategy','advanced-strategy'].includes(mode)?evaluateMitStrategy(source,input.candles,opts):evaluateMitIndicator(source,input.candles,opts)
  parsed()
  return {...out,parse:'passed',execution:'passed',data:{...input.identity,sha256:await digest(dataset),rows:input.candles.length,firstOpen:input.candles[0].openTime,lastOpen:input.candles.at(-1).openTime}}
 }catch(e){return {parse:'failed',execution:'not run',error:String(e.message).slice(0,500)}}
}
if(typeof DedicatedWorkerGlobalScope!=='undefined'&&globalThis instanceof DedicatedWorkerGlobalScope){
 for(const name of ['fetch','XMLHttpRequest','WebSocket','WebSocketStream','EventSource','WebTransport','RTCPeerConnection','webkitRTCPeerConnection','importScripts','Worker','SharedWorker','BroadcastChannel','indexedDB','caches']){
  Object.defineProperty(globalThis,name,{value:undefined,writable:false,configurable:false})
 }
 globalThis.addEventListener('message',async({data,ports:[port]})=>{
  if(!port)return
  try{const result=await runMitIndicator(data,()=>port.postMessage({type:'parsed'}));port.postMessage({type:'result',result})}
  finally{port.close()}
 },{once:true})
}
