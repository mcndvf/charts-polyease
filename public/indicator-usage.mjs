// First-party aggregate usage only. No source, title, parameters, market, result or raw errors leave the browser.
import {pineExamples} from './pine/ux.mjs'
import {context,enqueue} from './usage-transport.mjs'
const secretKey='charts.indicator-usage.salt',ids=new Map()
export function builtinUsage(id,event,{trigger='manual',once=false,error='none'}={}){
 enqueue({kind:'builtin',id,event,trigger,error,mode:'none',version:'none'},once)
}
const normalized=s=>String(s??'').replace(/\r\n/g,'\n').trim()
export function pineKind(source){
 const s=normalized(source)
 return [...pineExamples(),...pineExamples(true),{source:'//@version=6\nindicator("Workspace SMA")\nplot(ta.sma(close, 20))'}].some(e=>normalized(e.source)===s)?'pine_example':'pine_custom'
}
export function usageError(error,execution){
 const raw=String(error?.message??error??'')
 if(execution==='timed out'||/timeout|deadline|timed out|time limit/i.test(raw))return 'timeout'
 if(execution==='unavailable'||/worker.*(?:unavailable|failed|terminated)|transport lost/i.test(raw))return 'worker'
 if(/explicit tickSize required|reciprocal-integer tick grid/i.test(raw))return 'data'
 if(/unsupported|not supported|not implemented|not enabled|incompatib|unknown (?:function|method)|不支持/i.test(raw))return 'unsupported'
 if(/syntax|parse|unexpected token|compile|invalid (?:script|source)/i.test(raw))return 'syntax'
 if(/dataset|OHLCV|history|context|timeframe|candle|feed|market data|行情|蜡烛|周期/i.test(raw))return 'data'
 return 'runtime'
}
export function pineUsage(setting,event,{trigger='manual',once=false,error='none'}={}){
 // Hash is salted per browser, so identical private scripts cannot be linked between users.
 // Hashing and classification stay on the client. No user script names are transmitted.
 void (async()=>{
  const ctx=context();if(!ctx)return
  const source=normalized(setting?.source)
  if(!source&&event!=='open')return
  const kind=event==='open'?'pine_editor':setting.libraries?.length?'pine_custom':pineKind(source)
  const mode=event==='open'?'none':setting.mode
  const version=event==='open'?'none':(/^\s*\/\/@version\s*=\s*([1-6])\b/m.exec(source)?.[1]??'unknown')
  let id='editor'
  if(kind!=='pine_editor'){
   let salt=localStorage.getItem(secretKey)
   if(!/^[a-f0-9]{32}$/.test(salt??'')){salt=Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('');localStorage.setItem(secretKey,salt)}
   const key=salt+'\0'+source+'\0'+JSON.stringify(setting.libraries??[])
   let digest=ids.get(key)
   if(!digest){digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(key))),n=>n.toString(16).padStart(2,'0')).join('');if(ids.size<128)ids.set(key,digest)}
   id=digest.slice(0,32)
  }
  enqueue({kind,id,event,trigger,error,mode,version},once)
 })().catch(()=>{})
}
