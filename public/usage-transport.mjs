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
// Preserve the existing event payload and counts. Only an explicit 429
// proves non-acceptance; never replay a failed/ambiguous network write.
export function createUsageSender({fetcher=fetch,storage=null,now=Date.now,schedule=setTimeout,cancel=clearTimeout,path='/account/api/indicator-usage',key='charts.indicator-usage.retry.v1'}={}){
 const queue=[]
 let busy=false,timer=null,cooldown=0
 const deadline=()=>{let shared=0;try{shared=Number(storage?.getItem(key))||0}catch{}return Math.max(shared,cooldown)}
 function arm(){
  if(timer!==null||busy||!queue.length)return
  timer=schedule(()=>{timer=null;void pump()},Math.max(0,deadline()-now()))
 }
 async function send(body){
  const r=await fetcher(path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),keepalive:true})
  if(r.status===429){
   const raw=r.headers.get('Retry-After'),n=raw===null?NaN:Number(raw),delay=Number.isFinite(n)?n*1000:raw?Date.parse(raw)-now():60000
   cooldown=now()+Math.max(1000,Number.isFinite(delay)?delay:60000)
   try{storage?.setItem(key,String(Math.max(cooldown,deadline())))}catch{}
   return false
  }
  return true
 }
 async function pump(){
  if(busy||!queue.length)return
  if(now()<deadline()){arm();return}
  busy=true
  const body=queue.shift()
  try{if(!await send(body))queue.unshift(body)}catch{/* ambiguous write: do not duplicate counts */}
  finally{busy=false;arm()}
 }
 return {
  enqueue(body){if(queue.length>=16)return false;queue.push(body);if(timer===null&&!busy)void pump();return true},
  pagehide(){
   if(timer!==null){cancel(timer);timer=null}
   // Best-effort final flush, never bypass a known cooldown. Requests
   // already accepted/in flight are not sent again.
   if(now()>=deadline())while(queue.length){const body=queue.shift();void send(body).catch(()=>{})}
  },
  get pending(){return queue.length}
 }
}
let storage=null
try{if(typeof window!=='undefined')storage=window.localStorage}catch{}
const sender=createUsageSender({storage})
function flush(){
 if(timer!==null)clearTimeout(timer);timer=null
 const ctx=context();if(!ctx){pending.clear();return}
 const entries=[...pending.entries()].slice(0,32)
 for(const [key] of entries)pending.delete(key)
 if(entries.length)sender.enqueue({...ctx,events:entries.map(([,v])=>v)})
 if(pending.size)timer=setTimeout(flush,2000)
}
export function enqueue(row,once=false){
 try{
  if(!context())return
  if(/(?:^|;)\s*connect-src\s+'none'\s*(?:;|$)/i.test(document.querySelector('meta[http-equiv="Content-Security-Policy"]')?.content??''))return
  const key=JSON.stringify(row),dayKey=new Date().toISOString().slice(0,10)+'|'+selectedLocale+'|'+key
  if(once&&onceKeys.has(dayKey))return
  if(once){if(onceKeys.size>=4096)return;onceKeys.add(dayKey)}
  if(pending.size>=256&&!pending.has(key))return
  if((pending.get(key)?.count??0)>=100)flush()
  const prev=pending.get(key)
  pending.set(key,{...row,count:(prev?.count??0)+1})
  if(pending.size>=32)flush();else if(timer===null)timer=setTimeout(flush,3000)
 }catch{}
}
if(typeof window!=='undefined')window.addEventListener('pagehide',()=>{if(timer!==null)clearTimeout(timer);while(pending.size){flush();if(timer!==null)clearTimeout(timer)}timer=null;sender.pagehide()})

export function recordSiteLanguage(locale){if(selectedLocale&&selectedLocale!==locale&&pending.size){if(timer!==null)clearTimeout(timer);while(pending.size){flush();if(timer!==null)clearTimeout(timer)}timer=null}selectedLocale=locale;enqueue({kind:'site',id:'site',event:'visit',trigger:'manual',error:'none',mode:'none',version:'none'},true)}
