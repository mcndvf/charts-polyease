// Live overview feed: one public socket, only while the page is visible.
// allDexsAssetCtxs is roughly 130 KB per message, so a hidden tab must not keep it.
import {marketTransport,marketFetch,WS_ENDPOINTS} from '../market-transport.mjs'
import {decodeMarkets,venuesOf} from './model.mjs'
export const STALE_MS=60000,META_TTL=300000,META_RETRY=30000,FIRST_DATA_MS=8000,PING_MS=30000
const SUB={type:'allDexsAssetCtxs'}
export async function readInfo(body){
 const transport=await marketTransport()
 const res=await marketFetch(transport.info,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(20000)},fetch,{module:'catalog',waitForRefund:true,waitForBudget:true})
 if(!res.ok)throw Object.assign(Error('HTTP '+res.status),{status:res.status})
 return res.json()
}
export function createMarketFeed({onUpdate,onState=()=>{},info=readInfo,WebSocketImpl=globalThis.WebSocket,doc=globalThis.document,now=Date.now,schedule=setTimeout,cancel=clearTimeout}={}){
 let running=false,socket=null,run=0,failures=0,metas=null,metasAt=0,metasTried=-Infinity,metaJob=null,snapshot=null,lastAt=0
 const venues=new Map(),timers=new Map()
 const later=(name,ms,fn)=>{cancel(timers.get(name));timers.set(name,schedule(()=>{timers.delete(name);fn()},ms))}
 const drop=name=>{cancel(timers.get(name));timers.delete(name)}
 const publish=(at,{partial=false}={})=>{lastAt=at;onUpdate({entries:[...venues.values()].flat(),at,partial});onState(partial?'partial':'live')}
 function apply(){
  if(!metas||!snapshot)return
  const {byVenue,missing}=decodeMarkets(metas,snapshot,{now})
  // A newly listed market changes the catalogue length. Keep the last verified rows for
  // that venue and refresh the catalogue; remove venues the exchange no longer returns.
  for(const [dex,rows] of byVenue)venues.set(dex,rows)
  const known=new Set(venuesOf(metas));for(const dex of venues.keys())if(!known.has(dex))venues.delete(dex)
  if(byVenue.size)publish(snapshot.receivedAt)
  if(missing.length&&now()-metasTried>=META_RETRY)void loadMetas()
 }
 function loadMetas(){
  if(metaJob)return metaJob
  const id=run;metasTried=now()
  metaJob=info({type:'allPerpMetas'}).then(value=>{
   if(!venuesOf(value).length)throw Error('invalid market catalog')
   metas=value;metasAt=now();if(running)apply()
  }).catch(()=>{if(id===run&&running&&!metas)later('meta',META_RETRY,()=>void loadMetas())}).finally(()=>{metaJob=null})
  return metaJob
 }
 // Prices over REST for the two main venues only: 40 weight, at most once a minute.
 async function fallback(id){
  if(id!==run||!running)return
  const results=await Promise.allSettled([{type:'metaAndAssetCtxs'},{type:'metaAndAssetCtxs',dex:'xyz'}].map(q=>info(q)))
  if(id!==run||!running)return
  const at=now();let found=false
  if(lastAt&&at-lastAt<FIRST_DATA_MS)return
  for(const r of results){
   if(r.status!=='fulfilled'||!Array.isArray(r.value))continue
   const [meta,ctxs]=r.value,dex=venuesOf([meta])[0];if(dex===undefined)continue
   const {byVenue}=decodeMarkets([meta],{ctxs:[[dex,ctxs]],receivedAt:at},{now})
   for(const [key,rows] of byVenue){venues.set(key,rows);found=true}
  }
  if(found)publish(at,{partial:true});else onState(lastAt?'stale':'error')
  later('fallback',60000,()=>void fallback(id))
 }
 function close(){
  const ws=socket;socket=null;if(!ws)return
  try{if(ws.readyState===1)ws.send(JSON.stringify({method:'unsubscribe',subscription:SUB}))}catch{}
  try{ws.close()}catch{}
 }
 function watchStale(id){later('stale',STALE_MS,()=>{if(id!==run)return;onState(lastAt?'stale':'error');close();reconnect(id);later('fallback',FIRST_DATA_MS,()=>void fallback(id))})}
 function reconnect(id){if(id!==run||!running)return;failures++;later('connect',Math.min(30000,1000*2**Math.min(5,failures)),()=>connect(id))}
 function connect(id){
  if(id!==run||!running)return
  let ws;try{ws=new WebSocketImpl(WS_ENDPOINTS[failures%WS_ENDPOINTS.length])}catch{reconnect(id);return}
  socket=ws
  const ping=()=>{if(socket!==ws)return;try{ws.send('{"method":"ping"}')}catch{}later('ping',PING_MS,ping)}
  ws.addEventListener('open',()=>{if(socket!==ws)return;ws.send(JSON.stringify({method:'subscribe',subscription:SUB}));later('ping',PING_MS,ping)})
  ws.addEventListener('message',e=>{
   if(socket!==ws)return
   let m;try{m=JSON.parse(e.data)}catch{return}
   if(m?.channel!=='allDexsAssetCtxs'||!Array.isArray(m.data?.ctxs))return
   failures=0;snapshot={ctxs:m.data.ctxs,receivedAt:now()};drop('fallback');watchStale(id);apply()
   if(now()-metasAt>=META_TTL&&now()-metasTried>=META_RETRY)void loadMetas()
  })
  ws.addEventListener('close',()=>{if(socket!==ws)return;socket=null;drop('ping');reconnect(id)})
  ws.addEventListener('error',()=>{try{ws.close()}catch{}})
 }
 function resume(){
  if(running||doc?.hidden)return
  running=true;const id=++run;snapshot=null;failures=0
  if(!lastAt)onState('loading')
  if(!metas||now()-metasAt>=META_TTL)void loadMetas()
  connect(id);watchStale(id);later('fallback',FIRST_DATA_MS,()=>void fallback(id))
 }
 function pause(){
  if(!running)return
  running=false;run++;for(const name of [...timers.keys()])drop(name);close()
 }
 const visibility=()=>doc.hidden?pause():resume()
 return {
  start(){doc?.addEventListener('visibilitychange',visibility);globalThis.addEventListener?.('pagehide',pause);globalThis.addEventListener?.('pageshow',resume);resume()},
  stop(){doc?.removeEventListener('visibilitychange',visibility);globalThis.removeEventListener?.('pagehide',pause);globalThis.removeEventListener?.('pageshow',resume);pause()},
  retry(){pause();resume()},
  active:()=>running
 }
}
