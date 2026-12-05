// First-party aggregate usage only. No source, title, parameters, market, result or raw errors leave the browser.
import {validFailureDiagnostic} from './pine/failure-diagnostics.mjs'
export {failureDiagnostic} from './pine/failure-diagnostics.mjs'
import {dependencyError} from './pine/dependency-errors.mjs'
import {pineExamples,pineErrorKind} from './pine/ux.mjs'
import {pineVersionOf} from './pine/mit-syntax.mjs'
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
// Categories, not messages: version, mode, syntax, unsupported, no_output,
// data, timeout, timeout_load, worker and runtime (genuine execution errors).
export function usageError(error,execution,stage){return ['timed out','unavailable'].includes(execution)||/^PineScript runtime error:/i.test(String(error?.message??error??''))?pineErrorKind(error,execution,stage):dependencyError(error)??pineErrorKind(error,execution,stage)}
export function pineUsage(setting,event,{trigger='manual',once=false,error='none',diagnostic}={}){
 // Hash is salted per browser, so identical private scripts cannot be linked between users.
 // Hashing and classification stay on the client. No user script names are transmitted.
 void (async()=>{
  const ctx=context();if(!ctx)return
  const source=normalized(setting?.source)
  if(!source&&event!=='open')return
  const kind=event==='open'?'pine_editor':setting.libraries?.length?'pine_custom':pineKind(source)
  const mode=event==='open'?'none':setting.mode
  const version=event==='open'?'none':pineVersionOf(source)
  let id='editor'
  if(kind!=='pine_editor'){
   let salt=localStorage.getItem(secretKey)
   if(!/^[a-f0-9]{32}$/.test(salt??'')){salt=Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('');localStorage.setItem(secretKey,salt)}
   const key=salt+'\0'+source+'\0'+JSON.stringify(setting.libraries??[])
   let digest=ids.get(key)
   if(!digest){digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(key))),n=>n.toString(16).padStart(2,'0')).join('');if(ids.size<128)ids.set(key,digest)}
   id=digest.slice(0,32)
  }
  enqueue({kind,id,event,trigger,error,mode,version,...(event==='failure'&&validFailureDiagnostic(diagnostic)?{diagnostic}:{})},once)
 })().catch(()=>{})
}
