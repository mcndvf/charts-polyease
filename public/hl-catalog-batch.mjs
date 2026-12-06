import {historyRetryDelay} from './market-transport.mjs'
// Public display snapshots only. The provider's all-DEX context arrays are
// in universe order within each named venue. Never infer identity by DEX
// array position or by an unqualified ticker. A missing/malformed venue
// falls back to its existing metaAndAssetCtxs request.
const namespace=coin=>coin.includes(':')?coin.split(':',1)[0]:''
const fields=['funding','openInterest','prevDayPx','dayNtlVlm','premium','oraclePx','markPx','midPx','impactPxs','dayBaseVlm']
export function combinePerpCatalogs(metas,snapshot,venues,{now=Date.now,ttl=10000}={}){
 const out=new Map()
 if(!Array.isArray(metas)||!Array.isArray(snapshot?.ctxs)||!Number.isSafeInteger(snapshot.receivedAt)||snapshot.receivedAt>now()||now()-snapshot.receivedAt>=ttl)return out
 const metadata=new Map(),contexts=new Map()
 for(const m of metas){
  const u=m?.universe
  if(!Array.isArray(u)||!u.length||u.some(x=>typeof x?.name!=='string'||!x.name))continue
  const dex=namespace(u[0].name)
  if(u.some(x=>namespace(x.name)!==dex)||new Set(u.map(x=>x.name)).size!==u.length){metadata.set(dex,null);continue}
  metadata.set(dex,metadata.has(dex)?null:m)
 }
 for(const row of snapshot.ctxs){
  if(!Array.isArray(row)||row.length!==2||typeof row[0]!=='string')continue
  const [dex,ctx]=row
  contexts.set(dex,contexts.has(dex)?null:ctx)
 }
 for(const dex of venues){
  const m=metadata.get(dex),c=contexts.get(dex)
  if(!m||!Array.isArray(c)||m.universe.length!==c.length||c.some(x=>!x||typeof x!=='object'||!fields.every(f=>Object.hasOwn(x,f))))continue
  out.set(dex,[m,c])
 }
 return out
}
// One shot on the existing public socket: no new connection or continuous
// all-market feed. Always unsubscribe on success, timeout or cancellation.
const pendingContexts=new WeakMap()
export function readPerpContexts(socket,{timeoutMs=1500,now=Date.now}={}){
 if(socket?.readyState!==1||typeof socket.addEventListener!=='function')return Promise.resolve(null)
 const pending=pendingContexts.get(socket)
 if(pending)return pending
 const job=new Promise(resolve=>{
  let timer,done=false
  const sub={type:'allDexsAssetCtxs'}
  const finish=value=>{
   if(done)return;done=true;clearTimeout(timer)
   socket.removeEventListener('message',message);socket.removeEventListener('close',close)
   try{if(socket.readyState===1)socket.send(JSON.stringify({method:'unsubscribe',subscription:sub}))}catch{}
   resolve(value)
  }
  const close=()=>finish(null)
  const message=e=>{try{const x=JSON.parse(e.data);if(x.channel==='allDexsAssetCtxs'&&Array.isArray(x.data?.ctxs))finish({ctxs:x.data.ctxs,receivedAt:now()})}catch{}}
  socket.addEventListener('message',message);socket.addEventListener('close',close)
  timer=setTimeout(close,timeoutMs)
  try{socket.send(JSON.stringify({method:'subscribe',subscription:sub}))}catch{finish(null)}
 }).finally(()=>{if(pendingContexts.get(socket)===job)pendingContexts.delete(socket)})
 pendingContexts.set(socket,job)
 return job
}
// A 429 is a shared quota signal, not a venue failure. Stop launching new
// REST reads in this catalogue batch; already in-flight reads may complete.
let sharedLimit=null,sharedUntil=0
export function createCatalogRateGate({shared=typeof window!=='undefined',now=Date.now}={}){
 let limit=null
 return async fn=>{
  if(limit)throw limit
  if(shared&&sharedUntil>now())throw Object.assign(Error('HTTP 429'),{status:429,retryAfter:String(Math.ceil((sharedUntil-now())/1000)),rateLimitSource:sharedLimit?.rateLimitSource})
  try{return await fn()}catch(e){if(e?.status===429){limit=e;if(shared){sharedLimit=e;sharedUntil=Math.max(sharedUntil,now()+historyRetryDelay(e,1,now()))}}throw e}
 }
}
// Work-conserving concurrency, preserving input/result ordering and the
// previous two-request ceiling. Slow venues do not block the other lane.
export async function settleBounded(items,width,fn){
 let next=0;const results=new Array(items.length)
 await Promise.all(Array.from({length:Math.min(width,items.length)},async()=>{
  while(next<items.length){const i=next++;try{results[i]={status:'fulfilled',value:await fn(items[i],i)}}catch(reason){results[i]={status:'rejected',reason}}}
 }))
 return results
}


// An independent spot request can already be in flight while the perpetual
// batch is being resolved. Count it as one worker until it settles, then
// release that lane immediately. Keep result ordering and failure identity.
export async function settleCatalogSources(sources,fetchVenue,spotJob=null){
 if(!spotJob)return settleBounded(sources,2,fetchVenue)
 const order=['spot',...sources.filter(d=>d!=='spot')]
 const results=await settleBounded(order,2,async dex=>{
  if(dex!=='spot')return fetchVenue(dex)
  const r=await spotJob
  if(r.status==='rejected')throw r.reason
  return r.value
 })
 const bySource=new Map(order.map((dex,i)=>[dex,results[i]]))
 return sources.map(dex=>bySource.get(dex))
}

// A partial catalogue retry should not renew already successful venue
// snapshots. Their original five-minute refresh deadline remains unchanged.
export function createMobileCatalogRefresh({now=Date.now,ttl=300000}={}){
 const observed=new Map(),failed=new Map()
 return {
  due(source,{mobile=false,force=false,retry=false}={}){
   if(failed.has(source)){const f=failed.get(source);return now()>=f.at||retry&&!f.rateLimited}
   if(force)return true
   const at=observed.get(source),age=now()-at
   return !Number.isFinite(age)||age<0||age>=ttl
  },
  success(source,at=now()){observed.set(source,at);failed.delete(source)},
  failure(source,retryAt=0,{rateLimited=false}={}){failed.set(source,{at:retryAt,rateLimited})},
  expired(){const t=now();return [...observed].some(([source,at])=>!failed.has(source)&&(t-at>=ttl||t<at))},
  retain(sources){const wanted=new Set(sources);for(const key of observed.keys())if(!wanted.has(key))observed.delete(key);for(const key of failed.keys())if(!wanted.has(key))failed.delete(key)}
 }
}
