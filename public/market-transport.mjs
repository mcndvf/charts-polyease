// Market data is fetched by the user's browser, never by a public relay.
// Only allowlisted public snapshots are cached in this browser's origin.
import {intervals,normalizeCandle} from './market.mjs'
export const DIRECT_INFO='https://api.hyperliquid.xyz/info',DIRECT_WS='wss://api.hyperliquid.xyz/ws'
const direct=Object.freeze({mode:'direct',info:DIRECT_INFO,ws:DIRECT_WS})
const local=Object.freeze({...direct,mode:'local-cache'})
export async function marketTransport(){return typeof window==='undefined'?direct:local}
const exact=(x,keys)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k))
const symbol=x=>typeof x==='string'&&/^[A-Za-z0-9_:@./-]{1,64}$/.test(x)
export function localMarketKey(body,now=Date.now()){
 let q;try{q=JSON.parse(body)}catch{return null}
 if((exact(q,['type'])||exact(q,['type','dex'])&&typeof q.dex==='string'&&/^[A-Za-z0-9_-]{1,32}$/.test(q.dex))&&['meta','metaAndAssetCtxs','allMids'].includes(q.type))
  return {key:JSON.stringify([q.type,q.dex??'']),ttl:q.type==='meta'?300000:q.type==='allMids'?1000:10000,q}
 if(exact(q,['type'])&&q.type==='spotMetaAndAssetCtxs')return {key:JSON.stringify([q.type]),ttl:10000,q}
 if(exact(q,['type','coin'])&&q.type==='recentTrades'&&symbol(q.coin))return {key:JSON.stringify([q.type,q.coin]),ttl:1000,q}
 if(!exact(q,['type','req'])||q.type!=='candleSnapshot'||!exact(q.req,['coin','interval','startTime','endTime']))return null
 const {coin,interval,startTime,endTime}=q.req,ms=Object.hasOwn(intervals,interval)?intervals[interval]:0
 if(!symbol(coin)||!ms||!Number.isSafeInteger(startTime)||!Number.isSafeInteger(endTime)||startTime<0||startTime>endTime||endTime>now||endTime-startTime>5000*ms)return null
 const origin=interval==='1w'?Date.UTC(1970,0,5):0,bucket=t=>Math.floor((t-origin)/ms)*ms+origin
 // Keep explicit historical ranges exact. Normalize only moving, current windows;
 // expiry never crosses a candle boundary, and actual observation time is retained.
 const current=now-endTime<15000&&bucket(endTime)===bucket(now)
 const key=JSON.stringify([q.type,coin,interval,current?'live':'historical',current?bucket(startTime):startTime,current?bucket(endTime):endTime])
 return {key,ttl:current?Math.min(15000,bucket(now)+ms-now):300000,q,until:current?bucket(now)+ms:Infinity}
}
function valid(q,data){
 if(q.type==='candleSnapshot')return Array.isArray(data)&&data.length>0&&data.length<=5001&&data.every(x=>normalizeCandle(x,{coin:q.req.coin,period:q.req.interval}))
 if(q.type==='meta')return Array.isArray(data?.universe)
 if(q.type==='spotMetaAndAssetCtxs')return Array.isArray(data?.[0]?.universe)&&Array.isArray(data[0].tokens)&&Array.isArray(data[1])
 if(q.type==='metaAndAssetCtxs')return Array.isArray(data?.[0]?.universe)&&Array.isArray(data[1])&&data[0].universe.length===data[1].length
 if(q.type==='recentTrades')return Array.isArray(data)&&data.every(x=>x.coin===q.coin)
 return data&&typeof data==='object'&&!Array.isArray(data)
}
const CACHE='charts-private-public-snapshots-v1',MAX_ENTRIES=64,MAX_BYTES=1024*1024
function abortable(p,signal){
 if(!signal)return p
 if(signal.aborted)return Promise.reject(signal.reason)
 return new Promise((resolve,reject)=>{const abort=()=>reject(signal.reason);signal.addEventListener('abort',abort,{once:true});p.then(resolve,reject).finally(()=>signal.removeEventListener('abort',abort))})
}
export function createLocalMarketCache({now=Date.now,storage=null,locks=null,origin='https://local.invalid'}={}){
 const memory=new Map(),pending=new Map()
 const location=k=>origin+'/__private_market_cache__/'+encodeURIComponent(k)
 const read=async(k,t)=>{
  const m=memory.get(k);if(m?.expires>t&&m.observedAt<=t)return m
  memory.delete(k)
  try{const c=await storage?.open(CACHE),r=await c?.match(location(k));if(!r)return null
   const observedAt=Number(r.headers.get('X-Market-Observed-At')),expires=Number(r.headers.get('X-Market-Expires-At'))
   if(!(observedAt>0&&observedAt<=t&&expires>t)){await c.delete(location(k));return null}
   const raw=await r.text();if(new TextEncoder().encode(raw).length>MAX_BYTES)return null
   return {raw,observedAt,expires}
  }catch{return null}
 }
 const remember=(k,x)=>{memory.delete(k);memory.set(k,x);while(memory.size>MAX_ENTRIES)memory.delete(memory.keys().next().value)}
 const response=x=>new Response(x.raw,{headers:{'Content-Type':'application/json','X-Market-Observed-At':String(x.observedAt),'X-Market-Expires-At':String(x.expires)}})
 async function persist(k,x){
  try{const c=await storage?.open(CACHE);if(!c)return
   const write=async()=>{await c.delete(location(k));await c.put(location(k),response(x));const keys=await c.keys();for(const old of keys.slice(0,Math.max(0,keys.length-MAX_ENTRIES)))await c.delete(old)}
   if(locks)await locks.request(CACHE+':prune',write);else await write()
  }catch{/* Storage unavailable: bounded in-memory cache still works. */}
 }
 async function request(url,options,fetcher=fetch,{bypass=false}={}){
  const k=url===DIRECT_INFO&&options?.method==='POST'&&options.credentials!=='include'&&!new Headers(options.headers).has('authorization')?localMarketKey(options.body,now()):null
  if(!k||bypass)return fetcher(url,options)
  if(options.signal?.aborted)throw options.signal.reason
  // A caller canceling must not abort an identical request needed by other panes.
  if(!pending.has(k.key)){
   const run=async()=>{
    const hit=await read(k.key,now());if(hit&&hit.expires>now()){remember(k.key,hit);return response(hit)}
    const r=await fetcher(url,{...options,signal:AbortSignal.timeout(20000)})
    if(!r.ok)return r
    const observedAt=now(),raw=await r.clone().text()
    if(new TextEncoder().encode(raw).length>MAX_BYTES)return r
    let data;try{data=JSON.parse(raw)}catch{return r}
    if(!valid(k.q,data))return r
    const x={raw,observedAt,expires:Math.min(observedAt+k.ttl,k.until??Infinity)}
    if(x.expires>now()){remember(k.key,x);await persist(k.key,x)}
    return response(x)
   }
   // Web Locks serialize the same public request across same-origin tabs.
   const job=(locks?locks.request(CACHE+':'+k.key,run):run()).finally(()=>pending.delete(k.key))
   pending.set(k.key,job)
  }
  const result=await abortable(pending.get(k.key),options.signal)
  return result.clone()
 }
 return {request}
}
let cache
export function marketFetch(url,options,fetcher=fetch,config){
 if(typeof window==='undefined')return fetcher(url,options)
 if(!cache){let storage,locks;try{storage=globalThis.caches}catch{}try{locks=navigator.locks}catch{}cache=createLocalMarketCache({storage,locks,origin:location.origin})}
 return cache.request(url,options,fetcher,config)
}
export function sourceObservedAt(response,receivedAt=Date.now()){
 const raw=response.headers?.get('X-Market-Observed-At'),t=Number(raw)
 return raw!==null&&raw!==undefined&&Number.isSafeInteger(t)&&t>0&&t<=receivedAt?t:receivedAt
}
