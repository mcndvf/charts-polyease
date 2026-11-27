import {DIRECT_INFO,infoFetch,marketFetch} from './market-transport.mjs'
import {walletAccounts} from './wallet-fills.mjs'
import {perpDexOf} from './hl-exchange.mjs'
import {browserWalletEvents} from './wallet-event-ws.mjs'
// Read-only account state from Hyperliquid public info endpoints, fetched directly by the browser.
// No keys, no signatures, no storage and no relay. Works for any public address.
const address=x=>typeof x==='string'&&/^0x[0-9a-f]{40}$/i.test(x)?x.toLowerCase():null
const num=x=>(typeof x==='number'||typeof x==='string'&&x.trim()!=='')?Number(x):NaN
const fin=x=>Number.isFinite(x)?x:null
export const isAddress=x=>address(x)!==null
export const normalizeAddress=address
export function normalizePerpState(account,raw,dex=''){
 if(!raw||typeof raw!=='object'||!Array.isArray(raw.assetPositions))throw Error('invalid_account_state')
 const m=raw.marginSummary??{},positions=[]
 for(const row of raw.assetPositions){
  const p=row?.position,size=num(p?.szi)
  if(typeof p?.coin!=='string'||!p.coin||!Number.isFinite(size)||size===0)continue
  const lev=p.leverage&&typeof p.leverage==='object'?{type:p.leverage.type==='isolated'?'isolated':'cross',value:fin(num(p.leverage.value))}:null
  positions.push({account:account.address,name:account.name,dex,coin:p.coin,size,side:size>0?'long':'short',entryPx:fin(num(p.entryPx)),positionValue:fin(num(p.positionValue)),
   unrealizedPnl:fin(num(p.unrealizedPnl)),roe:fin(num(p.returnOnEquity)),liquidationPx:p.liquidationPx==null?null:fin(num(p.liquidationPx)),marginUsed:fin(num(p.marginUsed)),
   leverage:lev,fundingSinceOpen:fin(num(p.cumFunding?.sinceOpen))})
 }
 return {accountValue:fin(num(m.accountValue)),notional:fin(num(m.totalNtlPos)),marginUsed:fin(num(m.totalMarginUsed)),withdrawable:fin(num(raw.withdrawable)),positions}
}
export function normalizeSpotBalances(raw){
 if(!raw||typeof raw!=='object'||!Array.isArray(raw.balances))throw Error('invalid_spot_state')
 return raw.balances.map(b=>({coin:typeof b?.coin==='string'?b.coin.slice(0,40):'',total:num(b?.total),hold:num(b?.hold)||0,...(Number.isFinite(num(b?.entryNtl))?{entryNtl:num(b.entryNtl)}:{})})).filter(b=>b.coin&&Number.isFinite(b.total)&&b.total!==0)
}
export function normalizeOrders(account,raw,dex=''){
 if(!Array.isArray(raw))throw Error('invalid_orders')
 const out=[]
 for(const o of raw){
  const price=num(o?.limitPx),size=num(o?.sz),oid=o?.oid
  if(typeof o?.coin!=='string'||!['B','A'].includes(o.side)||!Number.isFinite(size)||!(Number.isSafeInteger(oid)&&oid>=0))continue
  out.push({account:account.address,name:account.name,dex:dex==='ALL_DEXS'?perpDexOf(o.coin):dex,coin:o.coin,side:o.side,price:fin(price),size,oid,time:fin(num(o.timestamp)),orderType:typeof o.orderType==='string'?o.orderType.slice(0,40):'',
   trigger:o.isTrigger===true,triggerPx:o.isTrigger===true?fin(num(o.triggerPx)):null,triggerCondition:typeof o.triggerCondition==='string'?o.triggerCondition.slice(0,80):'',
   reduceOnly:o.reduceOnly===true,positionTpsl:o.isPositionTpsl===true})
 }
 return out
}
// Only exchange-reported closing triggers for this exact account and market.
export function positionProtection(account,position){
 const matched=(account?.orders??[]).filter(o=>o.account===position.account&&o.dex===position.dex&&o.coin===position.coin&&o.trigger&&(o.positionTpsl||o.reduceOnly)&&o.side===(position.size>0?'A':'B')&&Number.isFinite(o.triggerPx)&&o.triggerPx>0)
 const tp=[],sl=[]
 let ambiguous=false
 for(const o of matched){
  const kind=/^Take Profit (Market|Limit)$/.test(o.orderType)?'tp':/^Stop (Market|Limit)$/.test(o.orderType)?'sl':null
  if(!kind){ambiguous=true;continue}
  ;(kind==='tp'?tp:sl).push(o)
 }
 const status=account?.ordersError||account?.ordersIncomplete?.includes(position.dex)||ambiguous?'unknown':account?.ordersAt?'ready':'pending'
 return {status,tp,sl}
}
export function normalizeFunding(account,raw){
 if(!Array.isArray(raw))throw Error('invalid_funding')
 const out=[]
 for(const e of raw){
  const time=num(e?.time),usdc=num(e?.delta?.usdc)
  if(e?.delta?.type!=='funding'||typeof e.delta.coin!=='string'||!Number.isSafeInteger(time)||!Number.isFinite(usdc))continue
  out.push({account:account.address,coin:e.delta.coin,time,usdc,rate:fin(num(e.delta.fundingRate))})
 }
 return out
}
// Spot USDC is an actual token balance, not perpetual equity or buying power.
export function spotUsdcBalance(list){
 if(!list.length||list.some(a=>!a.summary||!Array.isArray(a.spot)))return null
 return list.reduce((sum,a)=>sum+a.spot.filter(b=>b.coin==='USDC').reduce((n,b)=>n+b.total,0),0)
}
export function summarizeAccounts(list){
 let equity=0,pnl=0,notional=0,positions=0,known=false
 for(const a of list){if(a.summary?.accountValue!=null){equity+=a.summary.accountValue;known=true}for(const p of a.positions??[]){positions++;pnl+=p.unrealizedPnl??0;notional+=Math.abs(p.positionValue??0)}}
 return {equity:known?equity:null,unrealizedPnl:pnl,notional,positions}
}
export function createAccountFeed({fetcher=fetch,now=Date.now,onChange=()=>{},pollMs=15000,ordersMs=30000,idleOrdersMs=120000,discoveryMs=300000,fundingMs=300000,weightLimit=300,fundingStart=()=>null,eventFactory=typeof window==='undefined'?null:browserWalletEvents}={}){
 let paused=false,master=null,epoch=0,controller=null,timer=null,accounts=new Map(),catalogAt=0,catalogError=false,spent=[],running=false,cooldownUntil=0,version=0
 let funding=new Map(),fundingFrom={},fundingAt=new Map(),fundingCursor=new Map(),dexes=['xyz']
 const venueVersions=new Map(),positionJobs=new Map()
 const venueTimes=new Map(),orderSignatures=new Map()
 const events=eventFactory?.({channels:['allDexsClearinghouseState','spotState','openOrders'],onEvent:observeWallet,onDisconnect:()=>schedule(0)})
 const venueKey=(account,dex)=>JSON.stringify([account,dex])
 const venueVersion=key=>venueVersions.get(key)??0
 const bump=key=>venueVersions.set(key,venueVersion(key)+1)
 const publish=()=>{version++;onChange()}
 const schedule=ms=>{clearTimeout(timer);if(master&&!paused)timer=setTimeout(()=>void run(),Math.max(0,ms))}
 async function query(body,weight,signal,priority=false){
  if(paused||signal?.aborted)throw new DOMException("Workspace sleeping","AbortError")
  const t=now();spent=spent.filter(x=>t-x.at<60000)
  if(t<cooldownUntil||!priority&&spent.reduce((n,x)=>n+x.weight,0)+weight>weightLimit)throw Error('budget_wait')
  const debit={at:t,weight};spent.push(debit)
  const r=await (body.type==='perpDexs'?marketFetch:infoFetch)(DIRECT_INFO,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.any([signal,AbortSignal.timeout(15000)]),cache:'no-store'},fetcher,{priority})
  if(r.status===429){cooldownUntil=now()+60000;throw Error('rate_limited')}
  if(!r.ok)throw Error('account_data_unavailable')
  const raw=await r.json();if(Array.isArray(raw))debit.weight=weight+Math.ceil(raw.length/20)
  return raw
 }
 const fresh=a=>({...a,summary:null,positions:[],spot:[],orders:[],at:0,lastRest:0,streamPerpAt:0,streamSpotAt:0,spotVersion:0,force:0,ordersAt:0,ordersVersion:0,ordersError:false,ordersIncomplete:[],retry:0,error:false})
 const rememberTime=(key,raw)=>{const t=Number(raw?.time);if(Number.isSafeInteger(t)&&t>0)venueTimes.set(key,Math.max(venueTimes.get(key)??0,t))}
 function observeWallet(addr,channel,data){
  const a=accounts.get(addr),t=now();if(!a)return
  try{
   if(channel==='allDexsClearinghouseState'){
    const rows=data.clearinghouseStates
    if(!Array.isArray(rows)||rows.some(x=>!Array.isArray(x)||typeof x[0]!=='string'||!x[1]))return
    const byDex=new Map(rows);if(byDex.size!==rows.length||!['',...dexes].every(d=>byDex.has(d)))return
    const parsed=rows.map(([dex,raw])=>({dex,raw,state:normalizePerpState(a,raw,dex)}))
    if(parsed.some(({raw})=>!Number.isSafeInteger(Number(raw.time))||Number(raw.time)<=0))return
    let current=true
    for(const {dex,raw,state} of parsed){
     const k=venueKey(addr,dex),stamp=Number(raw.time)
     if(positionJobs.has(k)||stamp<(venueTimes.get(k)??0)){current=false;continue}
     if(stamp===(venueTimes.get(k)??0))continue
     rememberTime(k,raw);bump(k)
     a.positions=[...a.positions.filter(p=>p.dex!==dex),...state.positions]
     if(!dex)a.summary={accountValue:state.accountValue,notional:state.notional,marginUsed:state.marginUsed,withdrawable:state.withdrawable}
    }
    if(current)a.streamPerpAt=t
   }else if(channel==='spotState'){
    a.spot=normalizeSpotBalances(data.spotState);a.spotVersion++;a.streamSpotAt=t
   }else if(channel==='openOrders'){
    // Use rich frontendOpenOrders for trigger/TP-SL metadata. A changed stream
    // snapshot invalidates that REST snapshot, never creates invented fields.
    const sig=JSON.stringify(data.orders),prior=orderSignatures.get(addr);orderSignatures.set(addr,sig)
    if(prior!==undefined&&prior!==sig){a.ordersAt=0;a.ordersVersion++;publish();schedule(0)}
    return
   }else return
   if(a.summary&&a.streamPerpAt&&a.streamSpotAt&&t-a.streamPerpAt<=pollMs&&t-a.streamSpotAt<=pollMs){a.at=t;a.error=false}
   publish()
  }catch{/* Invalid/incomplete stream data cannot replace a valid REST state. */}
 }
 const streamFresh=a=>a.streamPerpAt&&a.streamSpotAt&&now()-a.streamPerpAt<=pollMs&&now()-a.streamSpotAt<=pollMs&&events?.healthy(a.address,'allDexsClearinghouseState',pollMs)&&events?.healthy(a.address,'spotState',pollMs)
 const stateDue=a=>!a.lastRest||a.force||now()-a.lastRest>=(streamFresh(a)?Math.max(60000,pollMs):pollMs)

 async function refreshState(a,signal,gen){
  const started=new Map(['',...dexes].map(d=>[d,venueVersion(venueKey(a.address,d))])),spotVersion=a.spotVersion,forced=a.force
  const rawPerp=await query({type:'clearinghouseState',user:a.address},2,signal),perp=normalizePerpState(a,rawPerp,'');if(gen!==epoch)return false
  const extra=[],prior=a.positions,errors=[]
  // Keep the existing weight budget. Concurrent batches bound latency without
  // opening an additional WebSocket or mixing balances across DEXs.
  for(let i=0;i<dexes.length;i+=4){
   const batch=dexes.slice(i,i+4)
   const result=await Promise.allSettled(batch.map(async dex=>{const raw=await query({type:'clearinghouseState',user:a.address,dex},2,signal);return {raw,state:normalizePerpState(a,raw,dex)}}))
   if(gen!==epoch)return false
   for(let j=0;j<result.length;j++){
    const r=result[j],dex=batch[j]
    if(r.status==='fulfilled'){extra.push(...r.value.state.positions);rememberTime(venueKey(a.address,dex),r.value.raw)}
    else{
     if(['budget_wait','rate_limited'].includes(r.reason?.message))throw r.reason
     errors.push(dex);extra.push(...prior.filter(p=>p.dex===dex))
    }
   }
  }
  const spot=normalizeSpotBalances(await query({type:'spotClearinghouseState',user:a.address},2,signal));if(gen!==epoch)return false
  const freshVenue=d=>{const k=venueKey(a.address,d);return started.get(d)===venueVersion(k)&&!positionJobs.has(k)}
  if(freshVenue('')){rememberTime(venueKey(a.address,''),rawPerp);a.summary={accountValue:perp.accountValue,notional:perp.notional,marginUsed:perp.marginUsed,withdrawable:perp.withdrawable}}
  const candidates=[...perp.positions,...extra]
  a.positions=[...candidates.filter(p=>freshVenue(p.dex)),...a.positions.filter(p=>!freshVenue(p.dex))]
  if(a.spotVersion===spotVersion)a.spot=spot;a.at=now();a.lastRest=a.at;if(a.force===forced)a.force=0;a.error=!!errors.length;a.retry=0
  return true
 }
 // After a confirmed close, read only its account and venue. Publish as soon
 // as that response arrives; don't wait for unrelated spot/orders/funding.
 // An older in-flight full poll may not overwrite this newer venue snapshot.
 async function refreshPosition({account,coin,expectedSize}){
  const addr=address(account),dex=perpDexOf(coin),key=venueKey(addr,dex),gen=epoch,signal=controller?.signal
  if(!addr||!accounts.has(addr)||!signal||signal.aborted)return false
  const job={};positionJobs.set(key,job);bump(key)
  const current=()=>gen===epoch&&!signal.aborted&&positionJobs.get(key)===job&&accounts.has(addr)
  try{
   for(let attempt=0;attempt<2;attempt++){
    if(!current())return false
    const raw=await query({type:'clearinghouseState',user:addr,...(dex?{dex}:{})},2,signal,true)
    if(!current())return false
    const a=accounts.get(addr),state=normalizePerpState(a,raw,dex)
    bump(key);rememberTime(key,raw)
    a.positions=[...a.positions.filter(p=>p.dex!==dex),...state.positions]
    if(!dex&&a.summary)a.summary={accountValue:state.accountValue,notional:state.notional,marginUsed:state.marginUsed,withdrawable:state.withdrawable}
    publish()
    const size=state.positions.find(p=>p.coin===coin)?.size??0
    if(!Number.isFinite(expectedSize)||Math.abs(size-expectedSize)<1e-9)return true
    if(attempt===0)await new Promise(r=>setTimeout(r,800))
   }
   return false
  }catch{return false}
  finally{if(positionJobs.get(key)===job){positionJobs.delete(key);bump(key)}}
 }
 async function refreshOrders(a,signal,gen){
  const due=a.positions.length?ordersMs:idleOrdersMs
  if(a.ordersAt&&now()-a.ordersAt<due)return
  // ALL_DEXS is accepted by the live frontendOpenOrders endpoint; derive
  // each order's venue from the fully qualified symbol.
  let orders;const incomplete=[],version=a.ordersVersion
  try{orders=normalizeOrders(a,await query({type:'frontendOpenOrders',user:a.address,dex:'ALL_DEXS'},20,signal),'ALL_DEXS')}
  catch(e){
   if(['budget_wait','rate_limited'].includes(e.message))throw e
   orders=normalizeOrders(a,await query({type:'frontendOpenOrders',user:a.address},20,signal),'')
   for(const dex of new Set([...a.positions,...a.orders].map(p=>p.dex).filter(Boolean))){
    try{orders.push(...normalizeOrders(a,await query({type:'frontendOpenOrders',user:a.address,dex},20,signal),dex))}
    catch(e){if(['budget_wait','rate_limited'].includes(e.message))throw e;incomplete.push(dex);orders.push(...a.orders.filter(o=>o.dex===dex))}
   }
  }
  if(gen!==epoch||a.ordersVersion!==version)return
  a.orders=orders;a.ordersAt=now();a.ordersError=false;a.ordersIncomplete=incomplete
 }
 async function refreshFunding(a,signal,gen){
  const from=fundingStart(a.address)
  if(from===null||from===undefined)return
  if(fundingAt.has(a.address)&&now()-fundingAt.get(a.address)<fundingMs&&fundingFrom[a.address]!==undefined&&fundingFrom[a.address]<=from)return
  let start=fundingCursor.get(a.address)??Math.max(0,from-3600000),pages=0
  while(pages++<20){
   const raw=await query({type:'userFunding',user:a.address,startTime:start,endTime:now()},20,signal);if(gen!==epoch)return
   const rows=normalizeFunding(a,raw)
   for(const e of rows)funding.set(a.address+':'+e.coin+':'+e.time,e)
   if(fundingFrom[a.address]===undefined)fundingFrom[a.address]=Math.max(0,from-3600000)
   if(raw.length<500){fundingCursor.set(a.address,Math.max(start,(rows.at(-1)?.time??start)+1));break}
   start=Math.max(start+1,(rows.at(-1)?.time??start)+1);fundingCursor.set(a.address,start)
  }
  fundingAt.set(a.address,now())
 }
 async function run(){
  if(!master||running||paused)return
  const gen=epoch,signal=controller.signal;running=true
  try{
   if(!catalogAt||now()-catalogAt>=discoveryMs){
    try{
     const found=walletAccounts(master,await query({type:'subAccounts',user:master},20,signal));if(gen!==epoch)return
     try{const raw=await query({type:'perpDexs'},20,signal)
      if(Array.isArray(raw)&&raw[0]===null)dexes=[...new Set(raw.slice(1).map(x=>x?.name).filter(x=>typeof x==='string'&&/^[A-Za-z0-9_-]+$/.test(x)&&x!=='spot'))]
     }catch(e){if(['budget_wait','rate_limited'].includes(e.message))throw e}
     if(gen!==epoch)return
     const next=new Map();for(const a of found){const prior=accounts.get(a.address);next.set(a.address,prior?{...prior,...a}:fresh(a))}
     accounts=next;events?.setAddresses([...accounts.keys()]);catalogAt=now();catalogError=false;publish()
    }catch(e){if(gen!==epoch)return;if(e.message==='budget_wait')throw e;catalogError=true;catalogAt=now()-discoveryMs+pollMs;publish()}
   }
   for(const a of [...accounts.values()].filter(x=>now()>=x.retry).sort((x,y)=>x.at-y.at)){
    if(gen!==epoch)return
    try{
     if(stateDue(a)){if(!await refreshState(a,signal,gen))return;publish()}
     await refreshOrders(a,signal,gen).catch(e=>{if(['budget_wait','rate_limited'].includes(e.message))throw e;a.ordersError=true})
     await refreshFunding(a,signal,gen).catch(e=>{if(['budget_wait','rate_limited'].includes(e.message))throw e})
     publish()
    }catch(e){if(gen!==epoch)return;if(e.message==='budget_wait')throw e;a.error=true;a.retry=now()+pollMs;publish();if(e.message==='rate_limited')break}
   }
   schedule(Math.min(pollMs,5000))
  }catch(e){if(gen===epoch)schedule(5000)}
  finally{running=false;if(gen!==epoch&&master)schedule(0)}
 }
 function setWallet(next){
  next=address(next);if(next===master)return
  ++epoch;clearTimeout(timer);controller?.abort();positionJobs.clear();venueVersions.clear();venueTimes.clear();orderSignatures.clear();master=next;accounts=new Map();dexes=['xyz'];catalogAt=0;catalogError=false;funding=new Map();fundingFrom={};fundingAt=new Map();fundingCursor=new Map()
  if(master)accounts.set(master,fresh({address:master,name:null}))
  events?.setAddresses(master&&!paused?[master]:[]);publish();if(master&&!paused){controller=new AbortController();schedule(0)}
 }
 const list=()=>[...accounts.values()]
 return {pause(){if(paused)return;paused=true;++epoch;clearTimeout(timer);controller?.abort();events?.setAddresses([])},resume(){if(!paused)return;paused=false;if(!master)return;controller=new AbortController();for(const a of accounts.values()){a.at=0;a.lastRest=0;a.ordersAt=0;a.force=(a.force??0)+1;a.ordersVersion++;a.retry=0;a.error=false}catalogAt=0;venueTimes.clear();fundingAt=new Map();events?.setAddresses([...accounts.keys()]);publish();schedule(0)},setWallet,refreshPosition,close:()=>setWallet(null),refresh({funding=true,account=null,orders=true}={}){for(const a of accounts.values()){if(account&&a.address!==address(account))continue;a.at=0;a.force=(a.force??0)+1;if(orders){a.ordersAt=0;a.ordersVersion++}}if(orders&&master)publish();if(funding)fundingAt=new Map();if(master)schedule(0)},get active(){return !!master},get master(){return master},get version(){return version},
  accounts:list,positions:coin=>list().flatMap(a=>a.positions).filter(p=>coin===undefined||p.coin===coin),orders:coin=>list().flatMap(a=>a.orders).filter(o=>coin===undefined||o.coin===coin),
  funding:()=>[...funding.values()],fundingFrom:()=>({...fundingFrom}),summary:()=>summarizeAccounts(list()),
  status:()=>{const synced=list().filter(a=>a.at&&!a.error);return {accounts:accounts.size,ready:synced.length,errors:list().filter(a=>a.error).length,catalogError,discoveryPending:!!master&&!catalogAt,
   syncedAt:synced.length===accounts.size&&synced.length?Math.min(...synced.map(a=>a.at)):null}}}
}
