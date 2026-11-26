// Market data is fetched by the user's browser, never by a public relay.
// Only allowlisted public snapshots are cached in this browser's origin.
import {intervals,normalizeCandle} from './market.mjs'
export const DIRECT_INFO='https://api.hyperliquid.xyz/info',DIRECT_WS='wss://api.hyperliquid.xyz/ws'
export const BACKUP_INFO='https://api-ui.hyperliquid.xyz/info',BACKUP_WS='wss://api-ui.hyperliquid.xyz/ws'
export const INFO_ENDPOINTS=Object.freeze([DIRECT_INFO,BACKUP_INFO]),WS_ENDPOINTS=Object.freeze([DIRECT_WS,BACKUP_WS])
// Read-only /info transport: sticky healthy route, bounded attempts, cooldown
// and automatic recovery. No exchange action or signed payload is replayed.
// All reads in this tab share a weighted minute budget; reserve headroom for
// user-initiated trade validation and exchange actions. Hosts may share limits.
const lightInfo=new Set(['l2Book','allMids','clearinghouseState','orderStatus','spotClearinghouseState','exchangeStatus'])
const itemWeighted=new Set(['recentTrades','historicalOrders','userFills','userFillsByTime','fundingHistory','userFunding','nonUserFundingUpdates','twapHistory','userTwapSliceFills','userTwapSliceFillsByTime','delegatorHistory','delegatorRewards','validatorStats'])
const baseWeight=q=>lightInfo.has(q.type)?2:q.type==='userRole'?60:20
export function createInfoRotator({endpoints=INFO_ENDPOINTS,fetcher=fetch,now=Date.now,timeoutMs=5000,backgroundLimit=900,tradeLimit=1100}={}){
 const health=endpoints.map(()=>({until:0,failures:0,status:503})),probing=new Set();let preferred=0,spent=[]
 const limitedResponse=(until)=>new Response(JSON.stringify({error:'rate_limited'}),{status:429,headers:{'Content-Type':'application/json','Retry-After':String(Math.max(1,Math.ceil((until-now())/1000)))}})
 const fail=(i,status,retryAfter=0)=>{
  const h=health[i];h.failures++;h.status=status
  h.until=now()+Math.max(retryAfter,Math.min(300000,(status===429?60000:15000)*2**Math.min(4,h.failures-1)))
  if(preferred===i)preferred=(i+1)%endpoints.length
 }
 async function request(url,opts,{priority=false}={}){
  if(!INFO_ENDPOINTS.includes(url)||opts?.method!=='POST'||opts.credentials==='include'||new Headers(opts.headers).has('authorization'))return fetcher(url,opts)
  let q;try{q=JSON.parse(opts.body)}catch{return fetcher(url,opts)}
  if(typeof q?.type!=='string'||q.action||q.signature)return fetcher(url,opts)
  let last=null
  const order=Array.from({length:endpoints.length},(_,i)=>(preferred+i)%endpoints.length)
  // When primary recovers, the next ordinary request probes it once.
  if(preferred!==0&&health[0].failures&&health[0].until<=now()){order.splice(order.indexOf(0),1);order.unshift(0)}
  for(const i of order){
   if(opts.signal?.aborted)throw opts.signal.reason
   if(health[i].until>now()||probing.has(i))continue
   spent=spent.filter(x=>x.at>now()-60000)
   const weight=baseWeight(q),total=spent.reduce((n,x)=>n+x.weight,0),background=spent.reduce((n,x)=>n+(x.priority?0:x.weight),0)
   const reserve=Math.min(100,Math.max(0,tradeLimit-backgroundLimit))
   if(total+weight>(priority?tradeLimit:tradeLimit-reserve)||!priority&&background+weight>backgroundLimit)return limitedResponse((spent[0]?.at??now())+60000)
   const debit={at:now(),weight,priority};spent.push(debit)
   const probe=health[i].failures>0;if(probe)probing.add(i)
   try{
    const signal=opts.signal?AbortSignal.any([opts.signal,AbortSignal.timeout(timeoutMs)]):AbortSignal.timeout(timeoutMs)
    const r=await fetcher(endpoints[i],{...opts,signal,redirect:'error'})
    if(r.ok){
     // A proxy returning HTML or a JSON-RPC error is not a valid HyperCore response.
     const data=await r.clone().json()
     if(Array.isArray(data))debit.weight+=q.type==='candleSnapshot'?Math.ceil(data.length/60):itemWeighted.has(q.type)?Math.ceil(data.length/20):0
     // Hyperliquid documents/returns JSON null for a wallet without subaccounts.
     // Preserve that successful read; it is not a transport outage.
     const validNull=data===null&&q.type==='subAccounts'
     if(!validNull&&(data===null||typeof data!=='object'&&typeof data!=='number'&&typeof data!=='string'||data?.error||data?.jsonrpc))throw Error('invalid_info_response')
     health[i]={until:0,failures:0,status:200};preferred=i;return r
    }
    if(r.status!==429&&r.status!==408&&r.status<500)return r
    last=r;const raw=r.headers.get('retry-after'),seconds=Number(raw),retry=raw?(Number.isFinite(seconds)?seconds*1000:Math.max(0,Date.parse(raw)-now())):0
    fail(i,r.status,Number.isFinite(retry)?retry:0)
   }catch(e){if(opts.signal?.aborted)throw opts.signal.reason;fail(i,503)}finally{if(probe)probing.delete(i)}
  }
  const limited=health.filter(h=>h.until>now()&&h.status===429)
  if(limited.length)return limitedResponse(Math.min(...health.filter(h=>h.until>now()).map(h=>h.until)))
  if(last)return last
  return new Response(JSON.stringify({error:'market_endpoint_unavailable'}),{status:503,headers:{'Content-Type':'application/json'}})
 }
 return {request,status:()=>health.map((h,i)=>({endpoint:endpoints[i],...h,preferred:i===preferred}))}
}
let infoRotator
export function infoFetch(url,options,fetcher=fetch,config){
 // Injected fetchers (tests or separately authorized internal relays) retain
 // their contract and are never bypassed by the browser's endpoint pool.
 if(fetcher!==globalThis.fetch)return fetcher(url,options)
 infoRotator??=createInfoRotator({fetcher})
 return infoRotator.request(url,options,config)
}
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
 if(typeof window==='undefined')return infoFetch(url,options,fetcher,config)
 if(!cache){let storage,locks;try{storage=globalThis.caches}catch{}try{locks=navigator.locks}catch{}cache=createLocalMarketCache({storage,locks,origin:location.origin})}
 return cache.request(url,options,(u,o)=>infoFetch(u,o,fetcher,config),config)
}
export function sourceObservedAt(response,receivedAt=Date.now()){
 const raw=response.headers?.get('X-Market-Observed-At'),t=Number(raw)
 return raw!==null&&raw!==undefined&&Number.isSafeInteger(t)&&t>0&&t<=receivedAt?t:receivedAt
}
