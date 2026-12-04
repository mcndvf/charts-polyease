// Anonymous counter of Hyperliquid /info rate limits seen by this browser.
// Sends only request type, source and a count, with the same anonymous visitor
// id and device class as indicator usage. No wallet, URL, IP or payload.
import {context} from './usage-transport.mjs'
import {HL_RATE_TYPES,HL_RATE_SOURCES} from './hl-rate-types.mjs'
const types=new Set(HL_RATE_TYPES),sources=new Set(HL_RATE_SOURCES),pending=new Map()
let timer=null,cooldownUntil=0
const FLUSH_MS=30000
function blocked(){try{return /(?:^|;)\s*connect-src\s+'none'\s*(?:;|$)/i.test(document.querySelector('meta[http-equiv="Content-Security-Policy"]')?.content??'')}catch{return true}}
export function hlRateEvent(type,source){
 return {type:types.has(type)?type:'other',source:sources.has(source)?source:'browser_budget'}
}
export function recordHlRateLimit(type,source){
 try{
  if(typeof window==='undefined'||blocked())return
  const e=hlRateEvent(type,source),key=e.type+'|'+e.source
  if(!pending.has(key)&&pending.size>=16)return
  pending.set(key,Math.min(1000,(pending.get(key)??0)+1))
  if(timer===null)timer=setTimeout(flush,FLUSH_MS)
 }catch{}
}
function flush(){
 timer=null
 if(!pending.size)return
 if(Date.now()<cooldownUntil){timer=setTimeout(flush,Math.max(1000,cooldownUntil-Date.now()));return}
 const ctx=context();if(!ctx){pending.clear();return}
 const events=[...pending].map(([key,count])=>{const [type,source]=key.split('|');return {type,source,count}})
 pending.clear()
 fetch('/account/api/hl-rate-limit',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',keepalive:true,body:JSON.stringify({visitor:ctx.visitor,device:ctx.device,locale:ctx.locale,test:ctx.test,events})})
  .then(r=>{if(r.status===429)cooldownUntil=Date.now()+(Number(r.headers.get('Retry-After'))||60)*1000}).catch(()=>{})
}
if(typeof window!=='undefined')window.addEventListener('pagehide',()=>{if(timer!==null){clearTimeout(timer);timer=null}flush()})
export const _test={pending,flush,types:HL_RATE_TYPES,sources:HL_RATE_SOURCES}
