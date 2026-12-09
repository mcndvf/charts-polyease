import {evaluateMitIndicator} from './mit-runtime.mjs'
import {evaluateMitStrategy} from './mit-strategy.mjs'
import {parseMitDataset} from './mit-dataset.mjs'
export {parseMitDataset} from './mit-dataset.mjs'
const frames={'1':1,'5':5,'15':15,'30':30,'60':60,'240':240,'1D':1440}
const digest=async text=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text))),b=>b.toString(16).padStart(2,'0')).join('')
export async function runMitIndicator({source,dataset,mode,workspaceHistory=false},parsed=()=>{}){
 if(mode!==undefined&&!['indicator','alert-replay','strategy','advanced-strategy'].includes(mode))return {parse:'not run',execution:'unavailable',error:'Unsupported Pine execution mode.'}
 let input
 try{input=parseMitDataset(dataset,{workspaceHistory:workspaceHistory===true,allowWeekly:mode===undefined||mode==='indicator'})}catch(e){return {parse:'not run',execution:'not run',stage:'data',error:String(e.message).slice(0,500)}}
 try{
  if((input.reference||input.contexts.some(c=>c.reference)||input.economicContexts.length)&&mode!=='indicator'&&mode!==undefined)throw Error('Financial history supports standard indicators only');
  const opts={interval:input.interval,tickSize:input.identity.tickSize,alertReplay:mode==='alert-replay',advanced:mode==='advanced-strategy',contexts:input.contexts,economicContexts:input.economicContexts,symbol:input.identity.symbol,libraries:input.libraries,workspaceHistory:workspaceHistory===true}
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
  port.postMessage({type:'loaded'})
  try{const result=await runMitIndicator(data,()=>port.postMessage({type:'parsed'}));port.postMessage({type:'result',result})}
  finally{port.close()}
 },{once:true})
}
