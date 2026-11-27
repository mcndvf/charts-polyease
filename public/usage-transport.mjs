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
function flush(){
 if(timer!==null)clearTimeout(timer);timer=null
 const ctx=context();if(!ctx){pending.clear();return}
 const entries=[...pending.entries()].slice(0,32)
 for(const [key] of entries)pending.delete(key)
 if(entries.length)void fetch('/account/api/indicator-usage',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...ctx,events:entries.map(([,v])=>v)}),keepalive:true}).catch(()=>{})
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
if(typeof window!=='undefined')window.addEventListener('pagehide',()=>{if(timer!==null)clearTimeout(timer);while(pending.size){flush();if(timer!==null)clearTimeout(timer)}timer=null})

export function recordSiteLanguage(locale){if(selectedLocale&&selectedLocale!==locale&&pending.size){if(timer!==null)clearTimeout(timer);while(pending.size){flush();if(timer!==null)clearTimeout(timer)}timer=null}selectedLocale=locale;enqueue({kind:'site',id:'site',event:'visit',trigger:'manual',error:'none',mode:'none',version:'none'},true)}
