import {recordHlRateLimit} from './hl-rate-telemetry.mjs'
// Market data is fetched by the user's browser, never by a public relay.
// Only allowlisted public snapshots are cached in this browser's origin.
import {intervals,normalizeCandle} from './market.mjs'
export const DIRECT_INFO='https://api.hyperliquid.xyz/info',DIRECT_WS='wss://api.hyperliquid.xyz/ws'
// One rolling quota window plus bounded network/failover time.
export const CHART_HISTORY_TIMEOUT_MS=75000
export const BACKUP_INFO='https://api-ui.hyperliquid.xyz/info',BACKUP_WS='wss://api-ui.hyperliquid.xyz/ws'
export const INFO_ENDPOINTS=Object.freeze([DIRECT_INFO,BACKUP_INFO]),WS_ENDPOINTS=Object.freeze([DIRECT_WS,BACKUP_WS])
// Read-only /info transport: sticky healthy route, bounded attempts, cooldown
// and automatic recovery. No exchange action or signed payload is replayed.
// Reads in the same browser profile share a weighted minute budget; reserve headroom for
// user-initiated trade validation and exchange actions. Hosts may share limits.
const lightInfo=new Set(['l2Book','allMids','clearinghouseState','orderStatus','spotClearinghouseState','exchangeStatus'])
const itemWeighted=new Set(['recentTrades','historicalOrders','userFills','userFillsByTime','fundingHistory','userFunding','nonUserFundingUpdates','userNonFundingLedgerUpdates','twapHistory','userTwapSliceFills','userTwapSliceFillsByTime','delegatorHistory','delegatorRewards','validatorStats'])
const baseWeight=q=>lightInfo.has(q.type)?2:q.type==='userRole'?60:20
// The transport and public cache can validate the same response without
// decoding its body twice. The memo is tied to that Response's lifetime,
// never persisted and never populated for wallet/private requests.
const decodedPublic=new WeakMap()
async function decodePayload(response){
 const saved=decodedPublic.get(response)
 if(saved)return saved
 const raw=await response.clone().text()
 return {raw,data:JSON.parse(raw)}
}

// Estimate response-dependent costs before admission. Unused reservations are
// released on successful responses; failed/ambiguous responses retain the reservation.
export function estimatedInfoWeight(q){
 const base=baseWeight(q)
 if(q.type==='candleSnapshot'){
  const r=q.req??{},ms=intervals[r.interval]
  const count=ms&&Number.isFinite(r.startTime)&&Number.isFinite(r.endTime)&&r.endTime>=r.startTime?Math.min(5001,Math.ceil((r.endTime-r.startTime)/ms)+2):5001
  return base+Math.ceil(count/60)
 }
 if(itemWeighted.has(q.type))return base+Math.ceil((['userFunding','fundingHistory','nonUserFundingUpdates','userNonFundingLedgerUpdates'].includes(q.type)?500:2000)/20)
 return base
}
// Web Locks + localStorage coordinate a rolling quota within one browser profile.
// Only anonymous cost entries are stored, never addresses, requests or payloads.
// Other devices on the same IP still share the exchange's actual upstream limit.
export function createInfoBudget({now=Date.now,storage=null,locks=null,backgroundLimit=900,tradeLimit=1100}={}){
 const key='charts.hl.info.budget.v1';let state={spent:[],until:0},serial=Promise.resolve(),seq=0
 const owner=Math.random().toString(36).slice(2)
 // Background candle reads get half of the background quota: a cold 16-chart
 // workspace needs 15 reads of weight 29 (435) beside its active chart. At 40%
 // the last three panes waited a full rolling minute.
 const historyLimit=Math.floor(backgroundLimit*0.5)
 function access(fn,write=true){
  const run=()=>{
   if(storage&&locks)try{
    const v=JSON.parse(storage.getItem(key)||'null')
    if(v&&Array.isArray(v.spent)&&Number.isFinite(v.until))state=v
   }catch{}
   const t=now();state.spent=state.spent.filter(x=>x&&typeof x.id==='string'&&Number.isFinite(x.weight)&&x.weight>=0&&x.at>t-60000&&x.at<=t)
   const value=fn(state,t)
   if(write&&storage&&locks)try{storage.setItem(key,JSON.stringify(state))}catch{}
   return value
  }
  if(locks)return locks.request(key,run)
  const job=serial.then(run);serial=job.catch(()=>{});return job
 }
 return {
  reserve(weight,priority=false){return access((s,t)=>{
   if(s.until>t||s.recovery?.until>t)return {until:Math.max(s.until,s.recovery?.until??0),source:'upstream',recoveryPending:s.until<=t&&s.recovery?.until>t,used:s.spent.reduce((n,x)=>n+x.weight,0),remaining:0}
   const reserve=Math.min(100,Math.max(0,tradeLimit-backgroundLimit))
   // Protect the active chart, current holdings and foreground capacity from repeated
   // workspace startup/background reads. Count each lane's already-spent
   // quota against its reserve; neither lane can consume the other's unused
   // headroom. The overall and final trade-only limits are unchanged.
   const nonTrade=tradeLimit-reserve,headroom=Math.max(0,nonTrade-backgroundLimit)
   const chartReserve=Math.min(40,headroom),positionReserve=Math.min(100,headroom,nonTrade-chartReserve)
   const capacityReserve=Math.min(40,headroom,Math.max(0,nonTrade-chartReserve-positionReserve))
   let total=0,background=0,chart=0,position=0,capacity=0,history=0
   const account=(x,sign)=>{
    const w=sign*x.weight;total+=w
    if(!x.priority||x.priority==='history')background+=w
    if(x.priority==='history')history+=w
    if(x.priority==='chart')chart+=w
    if(x.priority==='position')position+=w
    if(x.priority==='capacity')capacity+=w
   }
   for(const x of s.spent)account(x,1)
   const ceiling=()=>priority===true?tradeLimit:nonTrade-(priority==='chart'?0:Math.max(0,chartReserve-chart))-(priority==='position'?0:Math.max(0,positionReserve-position))-(priority==='capacity'?0:Math.max(0,capacityReserve-capacity))
   const fits=()=>{
    return total+weight<=ceiling()&&((!!priority&&priority!=='history')||background+weight<=backgroundLimit)&&(priority!=='history'||history+weight<=Math.max(weight,historyLimit))
   }
   if(!fits()){
    const used=total,remaining=Math.max(0,Math.min(ceiling()-total,(!priority||priority==='history')?backgroundLimit-background:Infinity,priority==='history'?Math.max(weight,historyLimit)-history:Infinity))
    // Expiring the oldest debit may release no usable capacity for this
    // lane. Predict the first sufficient expiry under the SAME limits,
    // accounting for protected headroom returning as its debits expire.
    // This is advisory: every retry still repeats actual admission.
    const ordered=s.spent.slice().sort((a,b)=>a.at-b.at)
    let until=t+60000
    for(let i=0;i<ordered.length;){
     const at=ordered[i].at
     do{account(ordered[i++],-1)}while(i<ordered.length&&ordered[i].at===at)
     if(fits()){until=at+60000;break}
    }
    return {until,source:'local',used,remaining}
   }
   const id=owner+':'+(++seq),entry={id,at:t,weight,priority};s.spent.push(entry);account(entry,1)
   // Capture anonymous admission-time diagnostics without another lock or
   // storing request data. These are browser-local, never the upstream IP total.
   const admission={id,used:total,remaining:Math.max(0,Math.min(ceiling()-total,(!priority||priority==='history')?backgroundLimit-background:Infinity,priority==='history'?Math.max(weight,historyLimit)-history:Infinity))}
   // Both endpoint names share the same recovery fence across tabs. Only
   // one read may test an expired cooldown before normal admission resumes.
   if(s.until>0){s.recovery={id,until:t+15000};return {...admission,recovery:true}}
   return admission
  })},
  check(id){return access((s,t)=>({until:Math.max(s.until>t?s.until:0,s.recovery?.id!==id&&s.recovery?.until>t?s.recovery.until:0),valid:s.spent.some(x=>x.id===id)&&(!s.until||s.recovery?.id===id)}),false)},
  settle(id,weight){return access(s=>{const x=s.spent.find(x=>x.id===id);if(x)x.weight=weight})},
  finishRecovery(id,ok){return access(s=>{if(s.recovery?.id!==id)return;delete s.recovery;if(ok){s.until=0;s.strikes=0}})},
  cooldown(until){return access((s,t)=>{
   // Multiple responses from one in-flight burst are one cooldown episode;
   // another 429 on a recovery attempt escalates even on the other host.
   if(s.until<=t)s.strikes=Math.min(4,(s.strikes??0)+1)
   s.until=Math.max(s.until,until,t+Math.min(300000,60000*2**Math.max(0,(s.strikes??1)-1)))
   delete s.recovery;return s.until
  })}
 }
}
// History reads retry independently of the live socket. Honor the transport's
// Retry-After (including the browser's shared budget) without shortening it.
export function historyRetryDelay(error,attempt=1,now=Date.now()){
 const status=error?.status
 if(status&&status!==408&&status!==429&&status<500)return null
 const raw=error?.retryAfter,seconds=raw==null||raw===''?NaN:Number(raw)
 const retry=Number.isFinite(seconds)?Math.max(0,seconds*1000):raw?Math.max(0,Date.parse(raw)-now):NaN
 const base=status===429?(Number.isFinite(retry)?1000:60000):2000
 return Math.max(Number.isFinite(retry)?retry:0,Math.min(300000,base*2**Math.min(8,Math.max(0,attempt-1))))
}
// Browser-local dispatch gate: bound bursts across independent feed modules.
// Trade validation is not queued behind background reads, but still obeys
// the same shared weighted budget and upstream cooldown.
function createReadDispatch({width,gap}){
 let active=0,nextAt=0,timer=null;const queue=[]
 function pump(){
  clearTimeout(timer);timer=null
  if(active>=width||!queue.length)return
  const delay=nextAt-Date.now();if(delay>0){timer=setTimeout(pump,delay);return}
  const job=queue.shift();job.signal?.removeEventListener('abort',job.abort)
  if(job.signal?.aborted){job.reject(job.signal.reason);pump();return}
  active++;nextAt=Date.now()+gap
  let released=false;job.resolve(()=>{if(released)return;released=true;active--;pump()});pump()
 }
 return (signal,priority)=>new Promise((resolve,reject)=>{
  if(signal?.aborted){reject(signal.reason);return}
  const job={signal,resolve,reject,priority,abort(){const i=queue.indexOf(job);if(i>=0)queue.splice(i,1);reject(signal.reason);pump()}}
  signal?.addEventListener('abort',job.abort,{once:true})
  const i=priority?queue.findIndex(x=>!x.priority):-1;if(i>=0)queue.splice(i,0,job);else queue.push(job);pump()
 })
}
export function createInfoRotator({endpoints=INFO_ENDPOINTS,fetcher=fetch,now=Date.now,timeoutMs=5000,backgroundLimit=900,tradeLimit=1100,budget=createInfoBudget({now,backgroundLimit,tradeLimit}),dispatchWidth=0,dispatchGap=80}={}){
 const health=endpoints.map(()=>({until:0,failures:0,status:503})),probing=new Set(),settling=new Set();let preferred=0,localCooldownUntil=0
 const dispatch=dispatchWidth>0?createReadDispatch({width:dispatchWidth,gap:dispatchGap}):null
 const limitedResponse=(until,source='upstream')=>new Response(JSON.stringify({error:'rate_limited'}),{status:429,headers:{'Content-Type':'application/json','Retry-After':String(Math.max(1,Math.ceil((until-now())/1000))),'X-Charts-Rate-Limit':source}})
 const fail=(i,status,retryAfter=0)=>{
  const h=health[i];h.failures++;h.status=status
  h.until=now()+Math.max(retryAfter,Math.min(300000,(status===429?60000:15000)*2**Math.min(4,h.failures-1)))
  if(preferred===i)preferred=(i+1)%endpoints.length
 }
 async function request(url,opts,{priority=false,module,waitForRefund=false,waitForBudget=false}={}){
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
   const reservedWeight=estimatedInfoWeight(q);let releaseDispatch=null
   // Queue first, reserve only when a request actually has a dispatch slot.
   // Budget waits release their slot; the next attempt obtains a new slot
   // and atomically checks admission. Queued demand is not spent quota.
   const reserveForSend=async()=>{
    if(dispatch&&priority!==true)releaseDispatch=await dispatch(opts.signal,priority==='position'||priority==='chart'||priority==='capacity')
    try{const d=await budget.reserve(reservedWeight,priority);if(!d.id){releaseDispatch?.();releaseDispatch=null}return d}
    catch(e){releaseDispatch?.();releaseDispatch=null;throw e}
   }
   let debit=await reserveForSend()
   // A large in-flight reservation may settle at its much smaller actual weight.
   // Wait briefly for that settlement, never overspend or borrow the trade reserve.
   if(!debit.id&&debit.source==='local'&&waitForRefund&&priority!==true&&settling.size){
    // One refund may be insufficient: consume all settlements arriving within
    // the SAME 1.2s window. No upstream retry, no quota change, no unbounded wait.
    let timer,expired=false
    const deadline=new Promise(resolve=>timer=setTimeout(()=>{expired=true;resolve()},1200))
    try{
     while(!debit.id&&debit.source==='local'&&settling.size&&!expired){
      await abortable(Promise.race([Promise.race([...settling]),deadline]),opts.signal)
      if(opts.signal?.aborted)throw opts.signal.reason
      debit=await reserveForSend()
     }
    }finally{clearTimeout(timer)}
   }
   // Historical account reads can wait for a real rolling-window slot instead
   // of failing immediately. The caller's session signal cancels this queue;
   // every wake repeats atomic admission and never consumes trade headroom.
   if(waitForBudget&&priority!==true&&!debit.id&&(debit.source==='local'||debit.recoveryPending)){
    const end=now()+(typeof waitForBudget==='number'?waitForBudget:60000)
    // A different tab may settle a reservation long before its predicted
    // expiry. Historical fills recheck at a bounded cadence, without
    // holding a dispatch slot or sending an upstream request. An in-flight
    // recovery probe is likewise a short local wait, not an actual cooldown.
    // If the probe receives 429, return the real shared cooldown immediately.
    const refundPoll=['userFillsByTime','userFills','recentTrades','frontendOpenOrders'].includes(q.type)
    while(!debit.id&&(debit.source==='local'||debit.recoveryPending)&&now()<end&&(debit.until<=end||refundPoll||debit.recoveryPending)){
     const ms=Math.max(1,Math.min(end-now(),debit.until-now(),debit.recoveryPending?250:refundPoll?1000:Infinity))
     let timer;try{await abortable(new Promise(resolve=>timer=setTimeout(resolve,ms)),opts.signal)}finally{clearTimeout(timer)}
     if(opts.signal?.aborted)throw opts.signal.reason
     debit=await reserveForSend()
    }
   }
   if(!debit.id){recordHlRateLimit(q.type,debit.source==='upstream'?'cooldown':'browser_budget',{module,priority,weight:reservedWeight,used:debit.used,remaining:debit.remaining});return limitedResponse(debit.until,debit.source)}
   if(opts.signal?.aborted){releaseDispatch?.();await budget.settle(debit.id,0);if(debit.recovery)await budget.finishRecovery?.(debit.id,false);throw opts.signal.reason}
   let probe=false,sent=false,recovered=false
   let release,settlement;if(itemWeighted.has(q.type)||q.type==='candleSnapshot'){settlement=new Promise(r=>release=r);settling.add(settlement)}
   try{
    // A concurrent 429 can arrive while this request is waiting to send.
    // Recheck the shared ledger, including other tabs, before using its debit.
    const current=(dispatch&&priority!==true||debit.recovery)&&budget.check?await budget.check(debit.id):{valid:true,until:0}
    const blockedUntil=Math.max(localCooldownUntil,current.until??0)
    if(blockedUntil>now()){
     await budget.settle(debit.id,0);recordHlRateLimit(q.type,'cooldown',{module,priority,weight:reservedWeight});return limitedResponse(blockedUntil)
    }
    if(opts.signal?.aborted){await budget.settle(debit.id,0);throw opts.signal.reason}
    if(!current.valid){await budget.settle(debit.id,0);if(debit.recovery)await budget.finishRecovery?.(debit.id,false);const replacement=await budget.reserve(reservedWeight,priority);if(!replacement.id){recordHlRateLimit(q.type,replacement.source==='upstream'?'cooldown':'browser_budget',{module,priority,weight:reservedWeight,used:replacement.used,remaining:replacement.remaining});return limitedResponse(replacement.until,replacement.source)}debit=replacement}
    if(health[i].until>now()||probing.has(i)){await budget.settle(debit.id,0);continue}
    probe=health[i].failures>0;if(probe)probing.add(i)
    const signal=opts.signal?AbortSignal.any([opts.signal,AbortSignal.timeout(timeoutMs)]):AbortSignal.timeout(timeoutMs)
    sent=true;const r=await fetcher(endpoints[i],{...opts,signal,redirect:'error'})
    if(r.ok){
     // A proxy returning HTML or a JSON-RPC error is not a valid HyperCore response.
     const decoded=await decodePayload(r),data=decoded.data
     const actual=baseWeight(q)+(Array.isArray(data)?q.type==='candleSnapshot'?Math.ceil(data.length/60):itemWeighted.has(q.type)?Math.ceil(data.length/20):0:0)
     // Hyperliquid documents/returns JSON null for a wallet without subaccounts.
     // Preserve that successful read; it is not a transport outage.
     const validNull=data===null&&q.type==='subAccounts'
     if(!validNull&&(data===null||typeof data!=='object'&&typeof data!=='number'&&typeof data!=='string'||data?.error||data?.jsonrpc))throw Error('invalid_info_response')
     // A fixed-weight success has already been fully debited. Do not
     // take the cross-tab lock or rewrite the anonymous quota ledger twice.
     // Variable-weight responses and cancelled admission retain settlement.
     if(actual!==reservedWeight)await budget.settle(debit.id,actual)
     if(localMarketKey(opts.body,now()))decodedPublic.set(r,decoded)
     health[i]={until:0,failures:0,status:200};preferred=i;recovered=true;return r
    }
    if(r.status!==429&&r.status!==408&&r.status<500)return r
    last=r;const raw=r.headers.get('retry-after'),seconds=Number(raw),retry=raw?(Number.isFinite(seconds)?seconds*1000:Math.max(0,Date.parse(raw)-now())):0
    fail(i,r.status,Number.isFinite(retry)?retry:0)
    // Both hosts may share the IP quota. Do not retry a real 429 on the alternate host.
    if(r.status===429){localCooldownUntil=Math.max(localCooldownUntil,health[i].until);recordHlRateLimit(q.type,'upstream',{module,priority,weight:reservedWeight,used:debit.used,remaining:debit.remaining});const sharedUntil=await budget.cooldown(health[i].until);localCooldownUntil=Math.max(localCooldownUntil,sharedUntil??0);return limitedResponse(localCooldownUntil)}
   }catch(e){if(opts.signal?.aborted){if(!sent)await budget.settle(debit.id,0);throw opts.signal.reason}fail(i,503)}finally{if(debit.recovery)await budget.finishRecovery?.(debit.id,recovered);releaseDispatch?.();if(probe)probing.delete(i);if(settlement){settling.delete(settlement);release()}}
  }
  const limited=health.filter(h=>h.until>now()&&h.status===429)
  if(localCooldownUntil>now()||limited.length){recordHlRateLimit(q.type,'cooldown',{module,priority,weight:estimatedInfoWeight(q)});return limitedResponse(Math.max(localCooldownUntil,...limited.map(h=>h.until)))}
  if(last)return last
  return new Response(JSON.stringify({error:'market_endpoint_unavailable'}),{status:503,headers:{'Content-Type':'application/json'}})
 }
 return {request,status:()=>health.map((h,i)=>({endpoint:endpoints[i],...h,preferred:i===preferred}))}
}
let infoRotator
const browserTransportKey=Symbol.for('charts.hl.transport.v2')
function browserTransportState(){return globalThis[browserTransportKey]??=(Object.create(null))}
export function infoFetch(url,options,fetcher=fetch,config){
 // Injected fetchers (tests or separately authorized internal relays) retain
 // their contract and are never bypassed by the browser's endpoint pool.
 if(fetcher!==globalThis.fetch)return fetcher(url,options)
 // The early preview and workspace are separately bundled. Share admission,
 // cooldown and in-flight settlements even when Web Locks are unavailable.
 const browser=typeof window!=='undefined'?browserTransportState():null
 let rotator=browser?browser.rotator:infoRotator
 if(!rotator){let storage,locks;try{if(browser){storage=window.localStorage;locks=navigator.locks}}catch{}rotator=createInfoRotator({fetcher,budget:createInfoBudget({storage,locks}),dispatchWidth:browser?3:0});if(browser)browser.rotator=rotator;else infoRotator=rotator}
 return rotator.request(url,options,config)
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
 if(exact(q,['type'])&&q.type==='allPerpMetas')return {key:JSON.stringify([q.type]),ttl:10000,q}
 if(exact(q,['type'])&&q.type==='perpDexs')return {key:JSON.stringify([q.type]),ttl:300000,q}
 if(exact(q,['type'])&&q.type==='spotMeta')return {key:JSON.stringify([q.type]),ttl:10000,q}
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
 if(q.type==='allPerpMetas')return Array.isArray(data)&&data.length>0&&data.every(x=>Array.isArray(x?.universe)&&x.universe.every(y=>typeof y?.name==='string'))
 if(q.type==='perpDexs')return Array.isArray(data)&&data[0]===null&&data.slice(1).every(x=>x===null||typeof x?.name==='string')
 if(q.type==='meta')return Array.isArray(data?.universe)
 if(q.type==='spotMeta')return Array.isArray(data?.universe)&&Array.isArray(data.tokens)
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
 const read=async(k,t,{prune=true}={})=>{
  const m=memory.get(k);if(m?.expires>t&&m.observedAt<=t)return m
  memory.delete(k)
  try{const c=await storage?.open(CACHE),r=await c?.match(location(k));if(!r)return null
   const observedAt=Number(r.headers.get('X-Market-Observed-At')),expires=Number(r.headers.get('X-Market-Expires-At'))
   if(!(observedAt>0&&observedAt<=t&&expires>t)){if(prune)await c.delete(location(k));return null}
   const raw=await r.text();if(new TextEncoder().encode(raw).length>MAX_BYTES)return null
   return {raw,observedAt,expires}
  }catch{return null}
 }
 const remember=(k,x)=>{memory.delete(k);memory.set(k,x);while(memory.size>MAX_ENTRIES)memory.delete(memory.keys().next().value)}
 // These public endpoints contain the exact metadata object also returned
 // by meta/spotMeta. Reuse only still-fresh, validated catalogue snapshots.
 // Keep provider slot order (including delistings), namespace and provenance.
 // Never wait for a background catalogue request or project account data.
 async function projectMetadata(k,t){
  const {q}=k
  if(q.type!=='meta'&&q.type!=='spotMeta')return null
  const dex=q.dex??'',keys=q.type==='spotMeta'?[JSON.stringify(['spotMetaAndAssetCtxs'])]:[JSON.stringify(['metaAndAssetCtxs',dex]),JSON.stringify(['allPerpMetas'])]
  const candidates=[]
  const namespace=name=>name.includes(':')?name.split(':',1)[0]:''
  const project=(key,source)=>{
   if(!source||source.expires<=now()||source.observedAt>t||source.expires>source.observedAt+10000)return
   try{
    const raw=JSON.parse(source.raw)
    const sourceType=q.type==='spotMeta'?'spotMetaAndAssetCtxs':key===keys[0]?'metaAndAssetCtxs':'allPerpMetas'
    if(!valid({type:sourceType},raw))return
    let meta
    if(q.type==='spotMeta'){
     meta=raw[0]
     if(!Array.isArray(meta?.tokens)||!Array.isArray(meta.universe)||meta.tokens.some(x=>!Number.isSafeInteger(x?.index)||typeof x.name!=='string'||!x.name)||new Set(meta.tokens.map(x=>x.index)).size!==meta.tokens.length)return
    }else{
     const rows=key===keys[0]?[raw[0]]:raw
     if(!Array.isArray(rows))return
     // A malformed/mixed or duplicate matching namespace must not be
     // silently filtered into a different tradable asset index table.
     const matches=rows.filter(m=>Array.isArray(m?.universe)&&m.universe.some(x=>typeof x?.name==='string'&&namespace(x.name)===dex))
     if(matches.length!==1)return
     meta=matches[0]
     if(!meta.universe.length||meta.universe.length>=10000||meta.universe.some(x=>typeof x?.name!=='string'||!symbol(x.name)||namespace(x.name)!==dex||!Number.isSafeInteger(x.szDecimals)||x.szDecimals<0||x.szDecimals>6)||new Set(meta.universe.map(x=>x.name)).size!==meta.universe.length)return
     if(dex&&(!Number.isSafeInteger(meta.collateralToken)||meta.collateralToken<0))return
    }
    if(!valid(q,meta))return
    candidates.push({raw:JSON.stringify(meta),observedAt:source.observedAt,expires:source.observedAt+k.ttl})
   }catch{}
  }

  for(const key of keys)project(key,memory.get(key))
  if(!candidates.length&&storage){
   const disk=await Promise.all(keys.map(key=>read(key,t,{prune:false})))
   for(let i=0;i<keys.length;i++)project(keys[i],disk[i])
  }
  return candidates.sort((a,b)=>b.observedAt-a.observedAt)[0]??null
 }

 const response=x=>new Response(x.raw,{headers:{'Content-Type':'application/json','X-Market-Observed-At':String(x.observedAt),'X-Market-Expires-At':String(x.expires)}})
 async function persist(k,x){
  try{const c=await storage?.open(CACHE);if(!c)return
   const write=async()=>{await c.delete(location(k));await c.put(location(k),response(x));const keys=await c.keys();for(const old of keys.slice(0,Math.max(0,keys.length-MAX_ENTRIES)))await c.delete(old)}
   if(locks)await locks.request(CACHE+':prune',write);else await write()
  }catch{/* Storage unavailable: bounded in-memory cache still works. */}
 }
 // Chart-only moving window optimization. Require a contiguous, recently
 // observed local window and re-fetch overlapping tail bars. Other callers
 // (especially V3 evidence and explicit repair) keep their existing semantics.
 async function chartSeries(k,url,options,fetcher,networkSignal){
  const q=k.q,r=q.req,ms=intervals[r.interval],origin=r.interval==='1w'?Date.UTC(1970,0,5):0
  const bucket=t=>Math.floor((t-origin)/ms)*ms+origin,start=bucket(r.startTime),end=bucket(r.endTime)
  const seriesKey=JSON.stringify(['chart-series',r.coin,r.interval]),count=(end-start)/ms+1
  const contiguous=(rows,first,last)=>Array.isArray(rows)&&rows.length===(last-first)/ms+1&&rows.every((row,i)=>Number(row.t)===first+i*ms)
  const run=async()=>{
   let prior,old;try{prior=await read(seriesKey,now());old=prior&&JSON.parse(prior.raw)}catch{}
   let result=null,rows=null,observedAt
   if(!prior){
    const direct=await read(k.key.slice('chart:'.length),now(),{prune:false})
    if(direct&&direct.expires>now())try{
     const full=JSON.parse(direct.raw)
     if(valid(q,full)&&contiguous(full,start,end)&&full.every(x=>!Object.hasOwn(x,'_marketObservedAt'))){
      rows=full;observedAt=direct.observedAt
     }
    }catch{}
   }
   if(prior&&count>=100&&valid(q,old)&&old.length>=100&&contiguous(old,Number(old[0].t),Number(old.at(-1).t))){
    const last=Number(old.at(-1).t),tailStart=Math.max(start,last-3*ms)
    if(Number(old[0].t)<=start&&last<=end&&tailStart>start&&(end-tailStart)/ms+1<count/2&&old.filter(x=>Number(x.t)>=start&&Number(x.t)<tailStart).every(x=>{const at=x._marketObservedAt??prior.observedAt;return Number.isSafeInteger(at)&&at<=now()&&now()-at<3600000})){
     const tailQuery={...q,req:{...r,startTime:tailStart}}
     result=await fetcher(url,{...options,body:JSON.stringify(tailQuery),signal:networkSignal??AbortSignal.timeout(20000)})
     if(!result.ok)return result
     observedAt=now()
     try{
      const {data:tail}=await decodePayload(result)
      if(valid(tailQuery,tail)&&contiguous(tail,tailStart,end)){
       rows=old.filter(x=>Number(x.t)>=start&&Number(x.t)<tailStart).map(x=>({...x,_marketObservedAt:x._marketObservedAt??prior.observedAt})).concat(tail.map(x=>({...x,_marketObservedAt:observedAt})))
       if(!contiguous(rows,start,end))rows=null
      }
     }catch{}
    }
   }
   if(!rows){
    result=await fetcher(url,{...options,signal:networkSignal??AbortSignal.timeout(20000)})
    if(!result.ok)return result
    observedAt=now();try{rows=(await decodePayload(result)).data}catch{return result}
    if(!valid(q,rows))return result
    if(!contiguous(rows,start,end)){
     const raw=JSON.stringify(rows)
     if(count>=100&&new TextEncoder().encode(raw).length<=MAX_BYTES){
      const entry={raw,observedAt,expires:observedAt+3600000};remember(seriesKey,entry);await persist(seriesKey,entry)
     }
     return result
    }
   }
   const raw=JSON.stringify(rows)
   if(count>=100&&new TextEncoder().encode(raw).length<=MAX_BYTES){
    const entry={raw,observedAt,expires:observedAt+3600000};remember(seriesKey,entry);await persist(seriesKey,entry)
   }
   const out=response({raw,observedAt,expires:Math.min(observedAt+k.ttl,k.until)});decodedPublic.set(out,{raw,data:rows});return out
  }
  return locks?locks.request(CACHE+':'+seriesKey,run):run()
 }
 async function request(url,options,fetcher=fetch,{bypass=false,chartHistory=false,waitForBudget=false}={}){
  const k=url===DIRECT_INFO&&options?.method==='POST'&&options.credentials!=='include'&&!new Headers(options.headers).has('authorization')?localMarketKey(options.body,now()):null
  if(!k||bypass)return fetcher(url,options)
  if(chartHistory&&k.q.type==='candleSnapshot'&&k.until!==Infinity)k.key='chart:'+k.key
  if(options.signal?.aborted)throw options.signal.reason
  const t=now(),hit=memory.get(k.key)
  if(hit?.expires>t&&hit.observedAt<=t){remember(k.key,hit);return response(hit)}
  // A caller canceling must not abort an identical request needed by other panes.
  if(!pending.has(k.key)){
   // A full-window public read must outlive the old 20s network-only
   // deadline, but must not keep requesting after its last waiter leaves.
   const controller=waitForBudget===true?new AbortController():null
   const networkSignal=controller?AbortSignal.any([controller.signal,AbortSignal.timeout(CHART_HISTORY_TIMEOUT_MS)]):null
   const entry={controller,waiters:0,promise:null}
   const run=async()=>{
    if(networkSignal?.aborted)throw networkSignal.reason
    const hit=await read(k.key,now());if(hit&&hit.expires>now()){remember(k.key,hit);return response(hit)}
    const projected=await projectMetadata(k,now());if(projected&&projected.expires>now()){remember(k.key,projected);await persist(k.key,projected);return response(projected)}
    const r=chartHistory&&k.q.type==='candleSnapshot'&&k.until!==Infinity?await chartSeries(k,url,options,fetcher,networkSignal):await fetcher(url,{...options,signal:networkSignal??AbortSignal.timeout(20000)})
    if(!r.ok)return r
    const observedAt=sourceObservedAt(r,now())
    let raw,data;try{({raw,data}=await decodePayload(r))}catch{return r}
    if(new TextEncoder().encode(raw).length>MAX_BYTES)return r
    if(!valid(k.q,data))return r
    const x={raw,observedAt,expires:Math.min(observedAt+k.ttl,k.until??Infinity)}
    if(x.expires>now()){remember(k.key,x);await persist(k.key,x)}
    return response(x)
   }
   // Web Locks serialize the same public request across same-origin tabs.
   entry.promise=(locks?locks.request(CACHE+':'+k.key,run):run()).finally(()=>{if(pending.get(k.key)===entry)pending.delete(k.key)})
   pending.set(k.key,entry)
  }
  const entry=pending.get(k.key);entry.waiters++
  try{return (await abortable(entry.promise,options.signal)).clone()}
  finally{
   if(--entry.waiters===0&&entry.controller&&pending.get(k.key)===entry){pending.delete(k.key);entry.controller.abort()}
  }
 }
 async function chartPreview(coin,period){
  if(!symbol(coin)||!Object.hasOwn(intervals,period))return null
  const t=now(),entry=await read(JSON.stringify(['chart-series',coin,period]),t)
  if(!entry||t-entry.observedAt>=3600000)return null
  try{
   const rows=JSON.parse(entry.raw),q={type:'candleSnapshot',req:{coin,interval:period}}
   if(!valid(q,rows)||rows.some(row=>Number(row.t)>t))return null
   return {rows,observedAt:entry.observedAt}
  }catch{return null}
 }
 return {request,chartPreview}
}
function browserMarketCache(){
 const browser=browserTransportState()
 if(!browser.cache){let storage,locks;try{storage=globalThis.caches}catch{}try{locks=navigator.locks}catch{}browser.cache=createLocalMarketCache({storage,locks,origin:location.origin})}
 return browser.cache
}
export function cachedChartPreview(coin,period){
 return typeof window==='undefined'?Promise.resolve(null):browserMarketCache().chartPreview(coin,period)
}
export function marketFetch(url,options,fetcher=fetch,config){
 if(typeof window==='undefined')return infoFetch(url,options,fetcher,config)
 return browserMarketCache().request(url,options,(u,o)=>infoFetch(u,o,fetcher,config),config)
}
export function sourceObservedAt(response,receivedAt=Date.now()){
 const raw=response.headers?.get('X-Market-Observed-At'),t=Number(raw)
 return raw!==null&&raw!==undefined&&Number.isSafeInteger(t)&&t>0&&t<=receivedAt?t:receivedAt
}
