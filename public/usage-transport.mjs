const visitorKey='charts.growth.visitor',testKey='charts.indicator-usage.test'
const pending=new Map(),onceKeys=new Set()
let timer=null,selectedLocale=null
export function context(){
 try{
  let visitor=localStorage.getItem(visitorKey)
  if(!/^[a-f0-9]{32}$/.test(visitor??'')){visitor=Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('');localStorage.setItem(visitorKey,visitor)}
  return {visitor,device:matchMedia('(pointer: coarse)').matches||innerWidth<=760?'mobile':'desktop',locale:selectedLocale??document.documentElement.lang,test:localStorage.getItem(testKey)==='1'}
 }catch{return null}
}
// One anonymous telemetry admission deadline for all three collectors. Cross-tab
// locking coordinates same-origin tabs; the fallback is shared in this document.
// No event payload, account binding or identity is stored in the quota ledger.
export function createTelemetryGate({storage=null,locks=null,now=Date.now,gapMs=2000}={}){
 const key='charts.telemetry.admission.v1';let next=0,serial=Promise.resolve()
 const deadline=()=>{let shared=0;try{shared=Number(storage?.getItem(key))||0}catch{}return Math.max(next,shared)}
 const defer=at=>{next=Math.max(deadline(),at);try{storage?.setItem(key,String(next))}catch{}}
 return {deadline,run(task){
  const admit=async()=>{const t=now(),until=deadline();if(t<until)return {wait:until};defer(t+gapMs);return {value:await task(defer)}}
  if(locks)return locks.request(key,admit)
  const job=serial.then(admit);serial=job.catch(()=>{});return job
 }}
}
export function browserTelemetryGate(){
 if(typeof window==='undefined')return null
 const key=Symbol.for('charts.telemetry.admission.v1');let storage,locks;try{storage=window.localStorage;locks=navigator.locks}catch{}
 return globalThis[key]??=(createTelemetryGate({storage,locks}))
}
// Preserve the existing event payload and counts. Only an explicit 429
// proves non-acceptance; never replay a failed/ambiguous network write.
export function createUsageSender({fetcher=fetch,storage=null,now=Date.now,schedule=setTimeout,cancel=clearTimeout,path='/account/api/indicator-usage',key='charts.indicator-usage.retry.v1',gate=null}={}){
 const queue=[]
 let busy=false,timer=null,cooldown=0
 const deadline=()=>{let shared=0;try{shared=Number(storage?.getItem(key))||0}catch{}return Math.max(shared,cooldown,gate?.deadline()??0)}
 function arm(){
  if(timer!==null||busy||!queue.length)return
  timer=schedule(()=>{timer=null;void pump()},Math.max(0,deadline()-now()))
 }
 async function send(job,defer=()=>{}){
  const r=await fetcher(path,{method:'POST',headers:{'Content-Type':'application/json',...job.headers},body:JSON.stringify(job.body),keepalive:true,signal:AbortSignal.timeout(10000)})
  if(r.status===429){
   const raw=r.headers.get('Retry-After'),n=raw===null?NaN:Number(raw),delay=Number.isFinite(n)?n*1000:raw?Date.parse(raw)-now():60000
   cooldown=now()+Math.max(1000,Number.isFinite(delay)?delay:60000)
   try{storage?.setItem(key,String(Math.max(cooldown,deadline())))}catch{}
   defer(cooldown);return false
  }
  if(!r.ok)job.onFailure?.();return true
 }
 async function pump(){
  if(busy||!queue.length)return
  if(now()<deadline()){arm();return}
  busy=true
  const job=queue.shift()
  try{const result=gate?await gate.run(defer=>send(job,defer)):{value:await send(job)};if(result.wait||result.value===false)queue.unshift(job)}catch{job.onFailure?.()/* ambiguous write: do not duplicate counts */}
  finally{busy=false;arm()}
 }
 return {
  enqueue(body,{headers,onFailure}={}){if(queue.length>=16)return false;queue.push({body,headers,onFailure});if(timer===null&&!busy)void pump();return true},
  pagehide(){
   if(timer!==null){cancel(timer);timer=null}
   // Best-effort final flush, never bypass a known cooldown. Requests
   // already accepted/in flight are not sent again.
   if(now()>=deadline()&&!busy)void pump()
  },
  get pending(){return queue.length}
 }
}
let storage=null
try{if(typeof window!=='undefined')storage=window.localStorage}catch{}
const sender=createUsageSender({storage,gate:browserTelemetryGate()})
function flush(){
 if(timer!==null)clearTimeout(timer);timer=null
 const ctx=context();if(!ctx){pending.clear();return}
 const entries=[...pending.entries()].slice(0,32)
 if(entries.length&&sender.enqueue({...ctx,events:entries.map(([,v])=>v)})){for(const [key] of entries)pending.delete(key)}
 if(pending.size)timer=setTimeout(flush,2000)
 return !entries.length||!pending.has(entries[0][0])
}
export function enqueue(row,once=false){
 try{
  if(!context())return
  if(/(?:^|;)\s*connect-src\s+'none'\s*(?:;|$)/i.test(document.querySelector('meta[http-equiv="Content-Security-Policy"]')?.content??''))return
  const key=JSON.stringify(row),dayKey=new Date().toISOString().slice(0,10)+'|'+selectedLocale+'|'+key
  if(once&&onceKeys.has(dayKey))return
  if(once){if(onceKeys.size>=4096)return;onceKeys.add(dayKey)}
  if(pending.size>=256&&!pending.has(key))return
  if((pending.get(key)?.count??0)>=100){flush();if((pending.get(key)?.count??0)>=100)return}
  const prev=pending.get(key)
  pending.set(key,{...row,count:(prev?.count??0)+1})
  if(pending.size>=32)flush();else if(timer===null)timer=setTimeout(flush,3000)
 }catch{}
}
if(typeof window!=='undefined')window.addEventListener('pagehide',()=>{if(timer!==null)clearTimeout(timer);while(pending.size){const moved=flush();if(timer!==null)clearTimeout(timer);if(!moved)break}timer=null;sender.pagehide()})

export function recordSiteLanguage(locale){if(selectedLocale&&selectedLocale!==locale&&pending.size){if(timer!==null)clearTimeout(timer);while(pending.size){const moved=flush();if(timer!==null)clearTimeout(timer);if(!moved){pending.clear();break}}timer=null}selectedLocale=locale;enqueue({kind:'site',id:'site',event:'visit',trigger:'manual',error:'none',mode:'none',version:'none'},true)}
