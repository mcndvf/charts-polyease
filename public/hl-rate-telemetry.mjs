// Anonymous counter of Hyperliquid /info rate limits seen by this browser.
// Sends allowlisted type, source, count and quota diagnostics with the same anonymous visitor
// id and device class as indicator usage. No wallet, URL, IP or payload.
import {context} from './usage-transport.mjs'
import {HL_RATE_TYPES,HL_RATE_SOURCES,HL_RATE_MODULES} from './hl-rate-types.mjs'
const types=new Set(HL_RATE_TYPES),sources=new Set(HL_RATE_SOURCES),pending=new Map()
let timer=null,cooldownUntil=0
const FLUSH_MS=30000
function blocked(){try{return /(?:^|;)\s*connect-src\s+'none'\s*(?:;|$)/i.test(document.querySelector('meta[http-equiv="Content-Security-Policy"]')?.content??'')}catch{return true}}
export function hlRateEvent(type,source){
 return {type:types.has(type)?type:'other',source:sources.has(source)?source:'browser_budget'}
}
export function recordHlRateLimit(type,source,detail={}){
 try{
  if(typeof window==='undefined'||blocked())return
  const e=hlRateEvent(type,source),at=Date.now()
  const module=HL_RATE_MODULES.includes(detail.module)?detail.module:detail.priority===true?'trade':detail.priority==='capacity'?'capacity':['allPerpMetas','metaAndAssetCtxs','spotMetaAndAssetCtxs','perpDexs'].includes(type)?'catalog':type==='candleSnapshot'?'chart-history':'background'
  const version=document.querySelector('script[type="module"][src*="/workspace.bundle.js?v="],script[type="module"][src*="/app.bundle.js?v="],script[type="module"][src*="/account-page.bundle.js?v="]')?.getAttribute('src')?.match(/bundle\.js\?v=([a-f0-9]{20})(?:$|&)/)?.[1]??'unknown'
  const weight=x=>Number.isSafeInteger(x)&&x>=0&&x<=100000?x:null
  const key=[e.type,e.source,module,version].join('|'),prior=pending.get(key)
  if(!prior&&pending.size>=16)flush()
  if(!prior&&pending.size>=16)return
  pending.set(key,{...e,module,version,count:Math.min(1000,(prior?.count??0)+1),firstAt:prior?.firstAt??at,lastAt:at,weight:weight(detail.weight),used:weight(detail.used),remaining:weight(detail.remaining)})
  if(timer===null)timer=setTimeout(flush,FLUSH_MS)
 }catch{}
}
function flush(){
 if(timer!==null)clearTimeout(timer);timer=null
 if(!pending.size)return
 if(Date.now()<cooldownUntil){timer=setTimeout(flush,Math.max(1000,cooldownUntil-Date.now()));return}
 const ctx=context();if(!ctx){pending.clear();return}
 const events=[...pending.values()]
 pending.clear()
 fetch('/account/api/hl-rate-limit',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',keepalive:true,body:JSON.stringify({visitor:ctx.visitor,device:ctx.device,locale:ctx.locale,test:ctx.test,events})})
  .then(r=>{if(r.status===429)cooldownUntil=Date.now()+(Number(r.headers.get('Retry-After'))||60)*1000}).catch(()=>{})
}
if(typeof window!=='undefined')window.addEventListener('pagehide',()=>{if(timer!==null){clearTimeout(timer);timer=null}flush()})
export const _test={pending,flush,types:HL_RATE_TYPES,sources:HL_RATE_SOURCES}
