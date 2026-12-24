import {DIRECT_INFO,infoFetch,marketFetch,historyRetryDelay,estimatedInfoWeight,CHART_HISTORY_TIMEOUT_MS} from './market-transport.mjs'
import {normalizePortfolioHistory,normalizePortfolioLedger} from './portfolio-history.mjs'
import {inBatches} from './startup-reads.mjs'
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
 return raw.balances.map(b=>({coin:typeof b?.coin==='string'?b.coin.slice(0,40):'',total:num(b?.total),hold:num(b?.hold)||0,...(Number.isSafeInteger(b?.token)&&b.token>=0?{tokenIndex:b.token}:{}),...(Number.isFinite(num(b?.entryNtl))?{entryNtl:num(b.entryNtl)}:{})})).filter(b=>b.coin&&Number.isFinite(b.total)&&b.total!==0)
}
// Keep exchange-reported available balance separate from held funds. Under
// unified/portfolio margin, total minus hold is not the available balance.
export function normalizeSpotAccount(raw){
 const spot=normalizeSpotBalances(raw),rows=raw.balances.filter(b=>b?.coin==='USDC')
 const balance=rows.length===0?{total:0,hold:0}:rows.length===1&&Number(rows[0].token??0)===0?{total:fin(num(rows[0].total)),hold:fin(num(rows[0].hold))}:{total:null,hold:null}
 const availableRows=Array.isArray(raw.tokenToAvailableAfterMaintenance)?raw.tokenToAvailableAfterMaintenance.filter(r=>Array.isArray(r)&&r[0]===0):[]
 return {spot,usdc:{...balance,available:availableRows.length===1?fin(num(availableRows[0][1])):null,hasAvailableMap:Array.isArray(raw.tokenToAvailableAfterMaintenance)}}
}
export function normalizeAccountMode(raw){
 return ['unifiedAccount','portfolioMargin','disabled','default','dexAbstraction'].includes(raw)?raw:null
}
export const sharedCollateral=a=>a.mode==='unifiedAccount'||a.mode==='portfolioMargin'
export const separateCollateral=a=>a.mode==='disabled'||a.mode==='dexAbstraction'||a.mode==='default'&&!a.usdc?.hasAvailableMap
export function accountBalance(a){
 if(!a.spotAt||a.spotError||!a.usdc)return {total:null,available:null,hold:null,at:null}
 const {total,hold,available,hasAvailableMap}=a.usdc
 return {total,hold,available:available!==null?available:!hasAvailableMap&&separateCollateral(a)&&total!==null&&hold!==null?Math.max(0,total-hold):null,at:a.spotAt}
}
export function aggregateBalances(list){
 const rows=list.map(accountBalance),sum=key=>rows.length&&rows.every(b=>Number.isFinite(b[key]))?rows.reduce((n,b)=>n+b[key],0):null
 return {total:sum('total'),available:sum('available'),hold:sum('hold'),at:rows.length&&rows.every(b=>b.at)?Math.min(...rows.map(b=>b.at)):null}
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
// The ALL_DEXS WebSocket currently carries the same rich fields as
// frontendOpenOrders. Accept only a complete, unambiguous snapshot.
export function normalizeOrderSnapshot(account,raw){
 if(!Array.isArray(raw)||raw.some(o=>!o||typeof o.coin!=='string'||!o.coin||!['B','A'].includes(o.side)||!Number.isFinite(num(o.sz))||num(o.sz)<0||!Number.isSafeInteger(o.oid)||o.oid<0||typeof o.isTrigger!=='boolean'||typeof o.isPositionTpsl!=='boolean'||typeof o.reduceOnly!=='boolean'||typeof o.orderType!=='string'||!o.orderType||!Number.isFinite(num(o.limitPx))||o.isTrigger&&(!Number.isFinite(num(o.triggerPx))||num(o.triggerPx)<=0)))return null
 if(new Set(raw.map(o=>o.oid)).size!==raw.length)return null
 return normalizeOrders(account,raw,'ALL_DEXS')
}
// Display coverage is not the exchange's dynamic position-TPSL flag.
// Keep the original order size and flag unchanged for execution.
export function protectionCoverage(order,position){
 if(order.positionTpsl)return {label:'整个仓位',size:null}
 const size=Math.abs(order.size),held=Math.abs(position.size)
 const eps=Math.max(size,held)*1e-12
 return {label:size>held+eps?'超过当前仓位':Math.abs(size-held)<=eps?'整个仓位':'部分仓位',size}
}
export const positionDisplayPrice=value=>Number.isFinite(value)?(Number.isInteger(value)?value.toLocaleString():value.toLocaleString(undefined,{maximumSignificantDigits:5})):'—'
export const positionDisplaySize=value=>Number.isFinite(value)?value.toLocaleString(undefined,{maximumFractionDigits:8}):'—'
export const positionDisplayPercent=(value,signed=false)=>Number.isFinite(value)?(signed&&value>0?'+':'')+value.toLocaleString(undefined,{minimumFractionDigits:1,maximumFractionDigits:1})+'%':'—'
export const sortPositionsByValue=positions=>[...positions].sort((a,b)=>(Number.isFinite(b.positionValue)?Math.abs(b.positionValue):-1)-(Number.isFinite(a.positionValue)?Math.abs(a.positionValue):-1))
export function protectionCoverageText(order,position,t){
 const c=protectionCoverage(order,position)
 return t(c.label)+(c.size===null?'':' '+positionDisplaySize(c.size))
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
 if(!list.length||list.some(a=>!Array.isArray(a.spot)||('spotAt' in a?(!a.spotAt||a.spotError):!a.summary)))return null
 return list.reduce((sum,a)=>sum+a.spot.filter(b=>b.coin==='USDC').reduce((n,b)=>n+b.total,0),0)
}
export function summarizeAccounts(list){
 let equity=0,pnl=0,notional=0,positions=0,known=false
 for(const a of list){if(a.summary?.accountValue!=null){equity+=a.summary.accountValue;known=true}for(const p of a.positions??[]){positions++;pnl+=p.unrealizedPnl??0;notional+=Math.abs(p.positionValue??0)}}
 return {equity:known?equity:null,unrealizedPnl:pnl,notional,positions}
}
// Same exchange snapshot as the position; never substitute the chart last trade.
// Hyperliquid position UI displays -cumFunding.sinceOpen (receipts positive).
export function positionOverviewMetrics(p){
 const size=Number.isFinite(p.size)&&p.size!==0?Math.abs(p.size):null
 const value=Number.isFinite(p.positionValue)?Math.abs(p.positionValue):null
 const entry=Number.isFinite(p.entryPx)&&p.entryPx>0?p.entryPx:null
 const cost=size!==null&&entry!==null?fin(size*entry):null
 const mark=size&&value!==null&&value>0?fin(value/size):null
 const liq=Number.isFinite(p.liquidationPx)&&p.liquidationPx>0?p.liquidationPx:null
 const distance=mark&&liq!==null&&(p.side==='long'||p.side==='short')?fin((p.side==='long'?mark-liq:liq-mark)/mark*100):null
 return {size,cost,entry,value,mark,roe:Number.isFinite(p.roe)?fin(p.roe*100):null,margin:Number.isFinite(p.marginUsed)?p.marginUsed:null,
  funding:Number.isFinite(p.fundingSinceOpen)?-p.fundingSinceOpen:null,liq,distance}
}
export function summarizePositionMetrics(list,complete){
 const unknown={margin:null,funding:null,long:null,short:null,net:null}
 if(!complete||!list.length)return unknown
 const positions=list.flatMap(a=>a.positions??[])
 const m=positions.map(positionOverviewMetrics)
 const sum=key=>m.every(x=>Number.isFinite(x[key]))?m.reduce((s,x)=>s+x[key],0):null
 const value=sum('value')
 const directional=value!==null&&positions.every(p=>p.side==='long'||p.side==='short')
 const long=directional?m.reduce((s,x,i)=>s+(positions[i].side==='long'?x.value:0),0):null
 const short=directional?m.reduce((s,x,i)=>s+(positions[i].side==='short'?x.value:0),0):null
 return {margin:sum('margin'),funding:sum('funding'),long,short,net:directional?long-short:null}
}
export function positionWatchStatus(snapshot,count){
 const error=snapshot.positionErrors||snapshot.catalogError
 const pending=snapshot.discoveryPending||snapshot.positionReady<snapshot.accounts
 return {count:count||!error&&!pending?String(count):'—',message:snapshot.positionErrors?'部分账户读取失败，稍后重试':snapshot.catalogError?'账户范围读取失败，稍后重试':pending?'同步中…':count?'':'当前无持仓'}
}
// Combined account value as reported by the exchange, without summing overlapping collateral.
export function portfolioEquity(raw,now=Date.now()){
 const rows=Array.isArray(raw)?raw.filter(x=>Array.isArray(x)&&['day','week','month','allTime'].includes(x[0])&&Array.isArray(x[1]?.accountValueHistory)).flatMap(x=>x[1].accountValueHistory):null
 if(!rows?.length)return null
 let result=null
 for(const row of rows){if(!Array.isArray(row)||row.length!==2)continue;const at=num(row[0]),value=num(row[1]);if(Number.isSafeInteger(at)&&at>0&&at<=now+60000&&Number.isFinite(value)&&(!result||at>result.at))result={at,value}}
 return result
}
// The part of the exchange's combined equity that moves with the live feed.
// Shared collateral reports unrealized PnL inside the USDC total; separate
// accounts report it inside each venue's account value. An unconfirmed mode
// has no verified formula, so it keeps showing the exchange snapshot.
export function equityBasis(a){
 if(!a.spotAt||a.spotError||!Number.isFinite(a.usdc?.total))return null
 // Token quantities (not prices) identify trades and transfers that a USDC
 // delta alone would misread as profit or loss.
 const tokens=(a.spot??[]).filter(b=>b.coin!=='USDC'&&b.total).map(b=>b.coin+':'+b.total.toPrecision(4)).sort().join()
 if(sharedCollateral(a))return {value:a.usdc.total,at:a.spotAt,key:'shared|'+tokens,tokens:!!tokens}
 if(!separateCollateral(a)||!a.positionAt||a.positionError)return null
 const venues=Object.entries(a.venueSummaries??{})
 if(!venues.length||venues.some(([,v])=>!v.at||!Number.isFinite(v.accountValue)))return null
 return {value:venues.reduce((n,[,v])=>n+v.accountValue,a.usdc.total),at:Math.min(a.spotAt,a.positionAt),key:'separate|'+venues.map(([dex])=>dex).sort().join()+'|'+tokens,tokens:!!tokens}
}
// Last exchange snapshot plus the live change since that snapshot. Anything
// that cannot be reconciled falls back to the snapshot and its own timestamp.
export function liveEquity(a){
 const base=a.portfolioBasis,live=base?equityBasis(a):null
 if(!live||live.key!==base.key||live.at<a.portfolio.at)return a.portfolio
 // The two reads are moments apart. Without other tokens a tiny residual is
 // price movement between them, not an asset missing from the live feed.
 const residual=a.portfolio.value-base.value
 const noise=!base.tokens&&Math.abs(residual)<=Math.abs(a.portfolio.value)*0.001
 return {value:live.value+(noise?0:residual),at:live.at}
}
export function aggregatePortfolioEquity(list,complete,now=Date.now()){
 if(!complete||!list.length||list.some(a=>!Number.isFinite(a.portfolio?.value)||!Number.isSafeInteger(a.portfolio?.at)||a.portfolio.at>now+60000))return null
 const rows=list.map(liveEquity)
 return {value:rows.reduce((v,r)=>v+r.value,0),at:Math.min(...rows.map(r=>r.at))}
}
// Shared display snapshot; use the same exchange-reported USDC balances in both views.
export function accountDisplaySnapshot(list,status){
 const complete=!!status.accounts&&list.length===status.accounts&&!status.discoveryPending&&!status.catalogError
 // Cash scope requires confirmed wallet accounts, not the public venue catalogue.
 const accountComplete=!!status.accounts&&list.length===status.accounts&&!(status.accountDiscoveryPending??status.discoveryPending)&&!(status.accountCatalogError??status.catalogError)
 const balances=accountComplete?aggregateBalances(list):{total:null,available:null,hold:null,at:null}
 const positions=list.flatMap(a=>a.positions??[])
 const pnl=complete&&!status.positionErrors&&status.positionReady===status.accounts&&positions.every(p=>Number.isFinite(p.unrealizedPnl))?positions.reduce((n,p)=>n+p.unrealizedPnl,0):null
 return {balances,pnl,equity:aggregatePortfolioEquity(list,accountComplete),count:positionWatchStatus(status,positions.length).count,cashLabel:list.length&&list.every(separateCollateral)?'现货 USDC 余额':'USDC 总余额'}
}
export function accountDisplayMoney(value,{signed=false,full=false}={}){
 if(!Number.isFinite(value))return '—'
 const digits=full?{maximumFractionDigits:8}:{minimumFractionDigits:2,maximumFractionDigits:2}
 return (value<0?'−':signed&&value>0?'+':'')+'$'+Math.abs(value).toLocaleString(undefined,digits)
}
export function createAccountFeed({fetcher=fetch,now=Date.now,onChange=()=>{},pollMs=15000,ordersMs=30000,idleOrdersMs=120000,discoveryMs=300000,fundingMs=300000,weightLimit=300,fundingStart=()=>null,enableEquity=()=>false,enablePortfolioLedger=()=>false,telemetryModule='account',discoverAccounts=(address,read)=>read(),eventFactory=typeof window==='undefined'?null:browserWalletEvents}={}){
 let paused=false,master=null,epoch=0,controller=null,timer=null,accounts=new Map(),catalogAt=0,catalogRetryAt=0,catalogError=false,dexCatalogAt=0,dexRetryAt=0,dexCatalogError=false,spent=[],running=null,refreshPending=false,cooldownUntil=0,version=0,runRetryAt=0,walletStartedAt=null
 let funding=new Map(),fundingFrom={},fundingTo={},fundingAt=new Map(),fundingCursor=new Map(),fundingJob=null,fundingRetryAt=0,equityJob=null,equityTimer=null,dexes=['xyz']
 // A read-only preview may use the live feed while Assets still belongs to the signed-in wallet.
 let portfolioOwner,previewPortfolio=null,portfolioRevision=0
 const venueVersions=new Map(),positionJobs=new Map(),budgetRetry=new Map()
 const leaderReadOnly=telemetryModule==='leader-account'
 const equityPairMs=15000
 const streamReconcileMs=leaderReadOnly?300000:60000
 const venueTimes=new Map(),orderSignatures=new Map(),restProgress=new WeakMap()
 const events=eventFactory?.({channels:['allDexsClearinghouseState','spotState','openOrders'],onEvent:observeWallet,onDisconnect:()=>{for(const a of accounts.values())if(orderSignatures.get(a.address)?.rich){a.ordersAt=0;a.ordersVersion++}orderSignatures.clear();publish();requestRefresh()}})
 const venueKey=(account,dex)=>JSON.stringify([account,dex])
 const venueVersion=key=>venueVersions.get(key)??0
 const bump=key=>venueVersions.set(key,venueVersion(key)+1)
 const publish=()=>{if(!leaderReadOnly)for(const a of accounts.values())anchorEquity(a);version++;onChange()}
 // Pair each exchange equity snapshot with the live balances of the same
 // moment. If they cannot be paired, or tokens were traded or moved, ask for a
 // new snapshot early, through the same quota and at most once per interval.
 function anchorEquity(a){
  if(a.provisional||!a.portfolio||a.portfolioError)return
  const fetchedAt=a.portfolioHistory?.fetchedAt,basis=equityBasis(a)
  if(!basis||!fetchedAt||fetchedAt-a.portfolio.at>equityPairMs)return
  if(!a.portfolioBasis){
   if(Math.abs(basis.at-a.portfolio.at)<=equityPairMs){a.portfolioBasis=basis;return}
   if(basis.at<a.portfolio.at)return
  }else if(a.portfolioBasis.key===basis.key)return
  a.portfolioRetryAt=Math.min(a.portfolioRetryAt,Math.max(now(),fetchedAt+equityPairMs))
 }
 const schedule=ms=>{clearTimeout(timer);if(master&&!paused)timer=setTimeout(()=>void run(),Math.max(0,ms,runRetryAt-now()))}
 const requestRefresh=()=>{if(running)refreshPending=true;else schedule(0)}
 async function query(body,weight,signal,priority=false){
  if(paused||signal?.aborted)throw new DOMException("Workspace sleeping","AbortError")
  const historical=body.type==='userFunding'||body.type==='userNonFundingLedgerUpdates'
  const t=now(),reserved=historical?estimatedInfoWeight(body):weight;spent=spent.filter(x=>t-x.at<60000)
  if(t<cooldownUntil)throw Object.assign(Error('budget_wait'),{retryMs:cooldownUntil-t})
  // Funding history must leave room for a fresh account discovery, cash,
  // mode and per-venue positions. Never reset or enlarge the rolling quota.
  // The first portfolio snapshot of an account on the visible assets tab is
  // the foreground read there: its equity cannot be shown without it. Let it
  // compete with core reads instead of yielding to every pending one; the
  // switch reserve, total limit and cooldown still apply.
  const activeLedgerAccounts=portfolioOwner===undefined||portfolioOwner===master?accounts:previewPortfolio?.accounts
  const portfolioMember=body.type==='portfolio'?activeLedgerAccounts?.get(body.user):null
  const firstVisiblePortfolio=!!portfolioMember&&!portfolioMember.provisional&&!portfolioMember.portfolioHistory&&enablePortfolioLedger()
  const auxiliary=historical||body.type==='frontendOpenOrders'||body.type==='portfolio'&&!firstVisiblePortfolio
  const coreRemaining=[...accounts.values()].filter(a=>!a.provisional).reduce((n,a)=>n+(!a.positionAt||a.positionError?2*(1+dexes.length):0)+(!a.spotAt||a.spotError?2:0)+(!a.modeAt?20:0),0)+(!catalogAt?20:0)
  const coreReserve=!leaderReadOnly&&auxiliary?Math.min(Math.floor(weightLimit/2),historical?Math.max(coreRemaining,20+Math.max(1,accounts.size)*(24+2*(1+dexes.length))):coreRemaining):0
  // After the first rolling window, all routine reads must preserve a
  // switch reserve, not just funding. Otherwise a long-running wallet
  // (especially several subaccounts without a healthy stream) can consume
  // the entire minute before the next wallet even starts its discovery.
  // A new epoch can spend that reserve; the total limit and cooldown stay.
  const switchReserve=!leaderReadOnly&&walletStartedAt!==null&&t-walletStartedAt>=60000?
   Math.min(Math.floor(weightLimit/2),20+20+2+20+2*(1+dexes.length)+20+20+20):0
  const reserve=Math.max(coreReserve,switchReserve)
  // A visible, first-time portfolio ledger must get a fair share of the
  // existing routine quota. With many HIP-3 venues the continuous live
  // poll can otherwise take every newly released slot before the detached
  // ledger retry runs. Reserve only one ledger page, never the switch/trade
  // reserve, and never prevent initial or explicitly forced core reads.
  const ledgerWaiting=enablePortfolioLedger()&&[...(activeLedgerAccounts?.values()??[])].some(a=>!a.provisional&&!a.portfolioCertified&&a.portfolioHistory)
  const target=accounts.get(body.user)
  const urgentCore=['subAccounts','perpDexs','userAbstraction'].includes(body.type)||body.type==='clearinghouseState'&&(!target?.positionAt||target.force)||body.type==='spotClearinghouseState'&&(!target?.spotAt||target.force)
  const ledgerReserve=ledgerWaiting&&body.type!=='userNonFundingLedgerUpdates'&&!urgentCore&&!firstVisiblePortfolio?Math.min(estimatedInfoWeight({type:'userNonFundingLedgerUpdates'}),Math.max(0,weightLimit-reserve-2)):0
  const limit=weightLimit-reserve-ledgerReserve
  if(!priority&&spent.reduce((n,x)=>n+x.weight,0)+reserved>limit){
   let total=spent.reduce((n,x)=>n+x.weight,0),until=t+60000
   for(const x of spent){total-=x.weight;if(total+reserved<=limit){until=x.at+60000;break}}
   throw Object.assign(Error('budget_wait'),{retryMs:Math.max(50,until-t),coreReserve:reserve>0})
  }
  const positionRead=['subAccounts','perpDexs','clearinghouseState','spotClearinghouseState','userAbstraction'].includes(body.type),accountRead=body.type==='frontendOpenOrders'
  const lane=priority?true:positionRead&&!leaderReadOnly?'position':positionRead||accountRead?'account':historical?'history':false
  const retryKey=JSON.stringify([lane,reserved]),retryAt=budgetRetry.get(retryKey)??0
  if(!priority&&retryAt>t)throw Object.assign(Error('budget_wait'),{retryMs:retryAt-t})
  const debit={at:t,weight:reserved};spent.push(debit)
  // Equity/funding are detached from the live position loop; they can wait
  // one actual quota window without blocking a post-trade refresh.
  const detached=historical||body.type==='portfolio'
  // Read-only leader reconciliation may wait a complete quota window.
  // Its session signal cancels on wallet switch, pause or disconnect; do not
  // give these reads the user's protected position or trade reserve.
  const leaderWait=leaderReadOnly&&!priority&&(positionRead||accountRead)
  const requestSignal=detached&&fetcher===globalThis.fetch?signal:AbortSignal.any([signal,AbortSignal.timeout(leaderWait?CHART_HISTORY_TIMEOUT_MS:15000)])
  const r=await (body.type==='perpDexs'?marketFetch:infoFetch)(DIRECT_INFO,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:requestSignal,cache:'no-store'},fetcher,{waitForBudget:detached||leaderWait?true:!priority&&['subAccounts','userAbstraction','frontendOpenOrders'].includes(body.type)?8000:false,priority:lane,module:telemetryModule,waitForRefund:!priority})
  if(r.status===429){
   const delay=historyRetryDelay({status:429,retryAfter:r.headers.get('Retry-After')},1,now())
   if(r.headers.get('X-Charts-Rate-Limit')==='local'){debit.weight=0;if(!priority)budgetRetry.set(retryKey,Math.max(budgetRetry.get(retryKey)??0,now()+delay));throw Object.assign(Error('budget_wait'),{retryMs:delay})}
   cooldownUntil=now()+delay;throw Object.assign(Error('rate_limited'),{retryMs:delay})
  }
  if(!r.ok)throw Error('account_data_unavailable')
  const raw=await r.json();if(Array.isArray(raw)&&historical)debit.weight=weight+Math.ceil(raw.length/20);if(detached){spent=spent.filter(x=>x!==debit);debit.at=now();spent.push(debit)}
  return raw
 }
 // These two slow-moving snapshots already have independent refresh TTLs.
 // Keep them in page memory across a return to the same verified wallet,
 // without extending their TTL or reusing balance, position or order state.
 const metadata=new Map()
 const metadataKey=a=>JSON.stringify([master,a.address])
 function rememberMetadata(a){
  if(leaderReadOnly||!master||a.provisional)return
  const key=metadataKey(a)
  metadata.delete(key);metadata.set(key,{mode:a.mode,modeAt:a.modeAt,portfolio:a.portfolio,portfolioHistory:a.portfolioHistory,portfolioLedger:a.portfolioLedger,portfolioCertified:a.portfolioCertified,portfolioError:a.portfolioError,portfolioRetryAt:a.portfolioRetryAt})
  while(metadata.size>32)metadata.delete(metadata.keys().next().value)
 }
 function restoreMetadata(a){
  if(leaderReadOnly||a.provisional)return a
  const saved=metadata.get(metadataKey(a)),t=now()
  if(!saved)return a
  if(!a.modeAt&&saved.modeAt&&t>=saved.modeAt&&t-saved.modeAt<discoveryMs){a.mode=saved.mode;a.modeAt=saved.modeAt}
  if(!a.portfolio&&saved.portfolio&&t<saved.portfolioRetryAt&&saved.portfolioRetryAt-t<=120000){
   a.portfolio={...saved.portfolio};a.portfolioHistory=saved.portfolioHistory;a.portfolioLedger=saved.portfolioLedger;a.portfolioCertified=saved.portfolioCertified;a.portfolioError=saved.portfolioError;a.portfolioRetryAt=saved.portfolioRetryAt
  }
  return a
 }
 const fresh=a=>({...a,summary:null,portfolio:null,portfolioBasis:null,portfolioRetryAt:0,portfolioPending:false,venueSummaries:{},positions:[],spot:[],usdc:null,mode:null,modeAt:0,modeRetryAt:0,orders:[],at:0,positionAt:0,positionError:false,spotAt:0,spotError:false,lastRest:0,spotRestAt:0,streamPerpAt:0,streamDexes:[],streamSpotAt:0,spotVersion:0,spotRefreshVersion:0,force:0,ordersAt:0,ordersRetryAt:0,ordersVersion:0,ordersError:false,ordersIncomplete:[],retry:0,error:false})
 const saveVenueSummary=(a,dex,state)=>{
  const {accountValue,notional,marginUsed,withdrawable}=state
  const summary={accountValue,notional,marginUsed,withdrawable}
  a.venueSummaries={...a.venueSummaries,[dex]:{...summary,at:now()}}
  if(!dex)a.summary=summary
 }
 const updateState=a=>{a.error=a.positionError||a.spotError;a.at=a.positionAt&&a.spotAt&&!a.error?Math.min(a.positionAt,a.spotAt):0}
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
     saveVenueSummary(a,dex,state)
    }
    if(current){a.streamDexes=[...byDex.keys()];a.streamPerpAt=t;a.positionAt=t;a.positionError=false}
   }else if(channel==='spotState'){
    Object.assign(a,normalizeSpotAccount(data.spotState));a.spotVersion++;a.streamSpotAt=t;a.spotAt=t;a.spotError=false
   }else if(channel==='openOrders'){
    // A complete rich stream snapshot is authoritative; a sparse payload
    // still needs REST. Never invalidate good metadata just because a
    // redundant REST read is waiting for quota.
    const orders=normalizeOrderSnapshot(a,data.orders)
    const sig=JSON.stringify(orders?orders.slice().sort((x,y)=>x.oid-y.oid):data.orders),prior=orderSignatures.get(addr)
    orderSignatures.set(addr,{sig,rich:orders!==null})
    if(orders!==null){
     const changed=prior?.sig!==sig||!a.ordersAt||a.ordersError||a.ordersIncomplete.length
     a.ordersVersion++;a.orders=orders;a.ordersAt=t;a.ordersError=false;a.ordersIncomplete=[];a.ordersRetryAt=0
     if(changed)publish()
    }else if(prior?.sig!==sig||prior?.rich){a.ordersAt=0;a.ordersVersion++;publish();requestRefresh()}
    return
   }else return
   updateState(a)
   publish()
  }catch{/* Invalid/incomplete stream data cannot replace a valid REST state. */}
 }
 const streamFresh=(a,channel,at)=>at&&now()-at<=pollMs&&events?.healthy(a.address,channel,pollMs)
 const completeStream=a=>!!dexCatalogAt&&!dexCatalogError&&a.positionAt&&!a.positionError&&['',...dexes].every(d=>a.streamDexes.includes(d))&&streamFresh(a,'allDexsClearinghouseState',a.streamPerpAt)
 const stateDue=a=>!a.lastRest||a.force||now()-a.lastRest>=((leaderReadOnly?completeStream(a):streamFresh(a,'allDexsClearinghouseState',a.streamPerpAt))?Math.max(streamReconcileMs,pollMs):pollMs)
 const spotDue=a=>!a.spotRestAt||now()-a.spotRestAt>=((!leaderReadOnly||!a.spotError)&&streamFresh(a,'spotState',a.streamSpotAt)?Math.max(streamReconcileMs,pollMs):pollMs)
 async function refreshPositions(a,signal,gen){
  const started=new Map(['',...dexes].map(d=>[d,venueVersion(venueKey(a.address,d))])),forced=a.force
  // Resume only an interrupted, non-forced reconciliation. A successfully
  // applied venue may be reused for at most the existing REST poll interval,
  // provided no newer stream/targeted refresh or account epoch superseded it.
  // Full periodic and post-trade reads retain their original semantics.
  let progress=restProgress.get(a)
  if(forced||!progress||progress.epoch!==gen||progress.force!==forced)progress={epoch:gen,force:forced,venues:new Map()}
  if(!forced)restProgress.set(a,progress)
  const apply=(dex,raw,state)=>{
   const key=venueKey(a.address,dex),stamp=Number(raw.time)
   if(started.get(dex)!==venueVersion(key)||positionJobs.has(key)||Number.isSafeInteger(stamp)&&stamp>0&&stamp<(venueTimes.get(key)??0))return false
   rememberTime(key,raw)
   a.positions=[...a.positions.filter(p=>p.dex!==dex),...state.positions]
   saveVenueSummary(a,dex,state)
   return true
  }
  // Native and first HIP-3 venue are independent. Keep the same two-wide
  // per-account concurrency cap and publish verified responses individually.
  const venues=['',...dexes],errors=[];let earliestReuse=Infinity
  for(let i=0;i<venues.length;i+=2){
   if(!a.lastRest&&!forced&&completeStream(a)){restProgress.delete(a);a.lastRest=now();updateState(a);publish();return true}
   const batch=venues.slice(i,i+2)
   const result=await Promise.allSettled(batch.map(async dex=>{
    const key=venueKey(a.address,dex),prior=progress.venues.get(dex)
    if(!forced&&prior&&prior.version===venueVersion(key)&&!positionJobs.has(key)&&now()>=prior.at&&now()-prior.at<pollMs&&a.venueSummaries[dex]?.at===prior.at){earliestReuse=Math.min(earliestReuse,prior.at);return}
    const raw=await query({type:'clearinghouseState',user:a.address,...(dex?{dex}:{})},2,signal)
    const state=normalizePerpState(a,raw,dex)
    if(gen===epoch){if(apply(dex,raw,state)&&!forced)progress.venues.set(dex,{at:a.venueSummaries[dex].at,version:venueVersion(key)});publish()}
   }))
   if(gen!==epoch)return false
   let deferred=null
   for(let j=0;j<result.length;j++){
    const r=result[j],dex=batch[j]
    if(r.status==='fulfilled')continue
    if(['budget_wait','rate_limited'].includes(r.reason?.message))deferred??=r.reason
    else{errors.push(dex);if(a.venueSummaries[dex])a.venueSummaries={...a.venueSummaries,[dex]:{...a.venueSummaries[dex],at:0}}}
   }
   if(errors.length){a.positionError=true;updateState(a)}
   publish()
   if(deferred)throw deferred
  }
  // The catalogue can finish during a provisional known-venue read. Never
  // mark a wider account scope complete from a narrower snapshot.
  if(dexes.some(d=>!venues.includes(d))&&!completeStream(a)){a.lastRest=0;a.positionAt=0;updateState(a);publish();return false}
  if(dexCatalogAt&&!dexCatalogError||leaderReadOnly)restProgress.delete(a);a.lastRest=Math.min(now(),earliestReuse);if(a.force===forced)a.force=0
  // A newer complete stream already supersedes a failed older REST read.
  if(!errors.length){a.positionAt=Math.max(a.streamPerpAt,Math.min(now(),earliestReuse));a.positionError=false}
  else if(!streamFresh(a,'allDexsClearinghouseState',a.streamPerpAt))a.positionError=true
  else a.positionError=false
  updateState(a);publish();return true
 }
 async function refreshSpot(a,signal,gen){
  const version=a.spotVersion,requested=a.spotRefreshVersion
  const spot=normalizeSpotAccount(await query({type:'spotClearinghouseState',user:a.address},2,signal))
  if(gen!==epoch||a.spotRefreshVersion!==requested)return false
  if(a.spotVersion===version){Object.assign(a,spot);a.spotAt=now();a.spotError=false}
  a.spotRestAt=now();updateState(a);publish();return true
 }
 // Account mode changes infrequently. Never block balances or positions on
 // mode discovery, and leave unknown modes explicitly unknown.
 async function refreshMode(a,signal,gen){
  if(now()<a.modeRetryAt||a.modeAt&&now()-a.modeAt<discoveryMs)return
  try{
   const mode=normalizeAccountMode(await query({type:'userAbstraction',user:a.address},20,signal))
   if(gen!==epoch)return
   if(!mode)throw Error('invalid_account_mode')
   a.mode=mode;a.modeAt=now();a.modeRetryAt=0;rememberMetadata(a);publish()
  }catch(e){if(gen!==epoch)return;a.modeRetryAt=now()+Math.max(pollMs,e.retryMs??30000)}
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
    saveVenueSummary(a,dex,state)
    publish()
    const size=state.positions.find(p=>p.coin===coin)?.size??0
    if(!Number.isFinite(expectedSize)||Math.abs(size-expectedSize)<1e-9)return true
    if(attempt===0)await new Promise(r=>setTimeout(r,800))
   }
   return false
  }catch{return false}
  finally{if(positionJobs.get(key)===job){positionJobs.delete(key);bump(key)}}
 }
 async function refreshOrders(a,signal,gen,positionsReady,manual=false){
  const streamReady=orderSignatures.get(a.address)?.rich&&events?.healthy(a.address,'openOrders',Infinity)
  const due=streamReady?Math.max(120000,idleOrdersMs):a.positions.length?ordersMs:idleOrdersMs
  if(now()<a.ordersRetryAt||!manual&&a.ordersAt&&now()-a.ordersAt<due)return
  // ALL_DEXS is accepted by the live frontendOpenOrders endpoint; derive
  // each order's venue from the fully qualified symbol.
  let orders;const incomplete=[],version=a.ordersVersion
  try{orders=normalizeOrders(a,await query({type:'frontendOpenOrders',user:a.address,dex:'ALL_DEXS'},20,signal),'ALL_DEXS')}
  catch(e){
   if(['budget_wait','rate_limited'].includes(e.message))throw e
   // The fallback depends on the verified position venue set. Never infer
   // an empty HIP-3 order list from positions still being discovered.
   if(!await positionsReady||gen!==epoch||!a.positionAt||a.positionError||!dexCatalogAt||dexCatalogError)throw e
   orders=normalizeOrders(a,await query({type:'frontendOpenOrders',user:a.address},20,signal),'')
   for(const dex of new Set([...a.positions,...a.orders].map(p=>p.dex).filter(Boolean))){
    try{orders.push(...normalizeOrders(a,await query({type:'frontendOpenOrders',user:a.address,dex},20,signal),dex))}
    catch(e){if(['budget_wait','rate_limited'].includes(e.message))throw e;incomplete.push(dex);orders.push(...a.orders.filter(o=>o.dex===dex))}
   }
  }
  if(gen!==epoch||a.ordersVersion!==version)return
  a.orders=orders;a.ordersAt=now();a.ordersRetryAt=0;a.ordersError=false;a.ordersIncomplete=incomplete
 }
 const fundingDue=(a,from=fundingStart(a.address))=>from!=null&&(!fundingAt.has(a.address)||now()-fundingAt.get(a.address)>=fundingMs||fundingFrom[a.address]===undefined||fundingFrom[a.address]>from)
 async function refreshFunding(a,signal,gen){
  const from=fundingStart(a.address),completion=fundingAt
  if(!fundingDue(a,from))return
  const requestedFrom=Math.max(0,from-3600000),coveredFrom=fundingFrom[a.address],coveredTo=fundingTo[a.address]
  let job=fundingCursor.get(a.address)
  // Finish the current contiguous range before extending it. An older fill
  // only requires the missing prefix, not a second read of the covered range.
  if(!job){
   const older=coveredFrom!==undefined&&requestedFrom<coveredFrom
   const start=coveredFrom!==undefined&&!older&&coveredTo!==undefined?Math.max(coveredFrom,coveredTo-3600000):requestedFrom
   job={from:requestedFrom,start,end:older?coveredFrom:now()};fundingCursor.set(a.address,job)
  }
  for(let pages=0;pages<20;pages++){
   const raw=await query({type:'userFunding',user:a.address,startTime:job.start,endTime:job.end},20,signal);if(gen!==epoch)return
   const rows=normalizeFunding(a,raw).sort((x,y)=>x.time-y.time)
   for(const e of rows)funding.set(a.address+':'+e.coin+':'+e.time,e)
   if(raw.length<500){
    fundingFrom[a.address]=Math.min(coveredFrom??job.from,job.from)
    fundingTo[a.address]=Math.max(coveredTo??job.end,job.end)
    fundingCursor.delete(a.address);if(fundingAt===completion&&job.end>=now()-fundingMs)fundingAt.set(a.address,now());return
   }
   const last=rows.at(-1)?.time
   if(!Number.isSafeInteger(last)||last<=job.start)throw Error('funding_page_stalled')
   job.start=last
  }
 }
 // Portfolio is an account-wide exchange snapshot, independent of the
 // venue catalogue and order reconciliation. Keep one bounded worker per
 // wallet epoch; confirmed subaccounts join as discovery completes.
 function setPortfolioOwner(next){
  next=address(next)
  if(next===portfolioOwner)return
  clearTimeout(equityTimer);equityTimer=null
  portfolioOwner=next;previewPortfolio=null;portfolioRevision++;equityJob=null
 }
 function portfolioSource(owner){
  if(!owner||owner!==(portfolioOwner===undefined?master:portfolioOwner))return null
  if(owner===master)return {accounts:list().filter(a=>!a.provisional),status:{accounts:accounts.size,accountCatalogError:catalogError,accountDiscoveryPending:!catalogAt}}
  const scope=previewPortfolio
  if(scope?.owner!==owner)return {accounts:[],status:{accounts:0,accountDiscoveryPending:true}}
  return {accounts:[...scope.accounts.values()],status:{accounts:scope.accounts.size,accountDiscoveryPending:!scope.at,accountCatalogError:scope.error}}
 }
 // Visible assets have their own wake-up, independent of a deferred live
 // position/order poll. Admission still uses exactly the same query budget.
 function scheduleEquity(gen,signal){
  clearTimeout(equityTimer);equityTimer=null
  if(gen!==epoch||signal.aborted||paused||!enablePortfolioLedger()||!enableEquity())return
  const owner=portfolioOwner===undefined?master:portfolioOwner
  const members=owner===master?accounts:previewPortfolio?.accounts
  const t=now(),deadlines=[]
  if(owner!==master&&(!previewPortfolio?.at||previewPortfolio.error))deadlines.push(previewPortfolio?.retryAt??t)
  if(owner===master&&!catalogAt)deadlines.push(t+5000)
  let ledgerBlocked=false
  const ordered=[...(members?.values()??[])].sort((a,b)=>Number(!!a.portfolioCertified)-Number(!!b.portfolioCertified)||Number(!!b.ledgerQuotaWait)-Number(!!a.ledgerQuotaWait))
  for(const a of ordered){
   if(a.provisional)continue
   const history=a.portfolioHistory
   if(history&&!ledgerBlocked){
    const bounds=Object.values(history.periods).flatMap(p=>[p.equity,p.pnl]).filter(s=>s.length)
    if(bounds.length){
     const from=Math.min(...bounds.map(s=>s[0][0])),to=Math.max(...bounds.map(s=>s.at(-1)[0]))
     if(!(a.portfolioLedger?.from<=from&&a.portfolioLedger.to>=to)){deadlines.push(a.ledgerRetryAt??t);if(!a.portfolioCertified&&a.ledgerQuotaWait&&(a.ledgerRetryAt??0)>t)ledgerBlocked=true}
    }
   }
   // A new history is useful after first coverage, not while that same
   // account's first ledger is still waiting for admission.
   if(!history||a.portfolioCertified||a.ledgerUnverifiable)deadlines.push(a.portfolioRetryAt??t)
  }
  if(deadlines.length)equityTimer=setTimeout(()=>{equityTimer=null;kickEquity(gen,signal)},Math.max(50,Math.min(...deadlines)-t,cooldownUntil-t))
 }
 function kickEquity(gen,signal){
  const owner=portfolioOwner===undefined?master:portfolioOwner
  if(!owner||!enableEquity()||gen!==epoch||signal.aborted||paused)return
  if(equityJob)return equityJob.promise
  clearTimeout(equityTimer);equityTimer=null
  const job={},revision=portfolioRevision
  equityJob=job
  const current=()=>gen===epoch&&revision===portfolioRevision&&!signal.aborted
  job.promise=(async()=>{
   let members=()=>accounts
   // In a legacy public preview, resolve only the personal portfolio catalogue.
   // This lane never subscribes to another wallet's orders or positions.
   if(owner!==master){
    if(!enablePortfolioLedger())return
    const scope=previewPortfolio??={owner,accounts:new Map([[owner,fresh({address:owner,name:null})]]),at:0,retryAt:0,error:false}
    if(now()>=scope.retryAt&&(!scope.at||now()-scope.at>=discoveryMs)){
     try{
      const found=walletAccounts(owner,await query({type:'subAccounts',user:owner},20,signal))
      if(!current())return
      scope.accounts=new Map(found.map(a=>[a.address,Object.assign(scope.accounts.get(a.address)??fresh(a),a)]))
      scope.at=now();scope.error=false;scope.quotaWait=false;publish()
     }catch(e){if(!current())return;scope.error=true;scope.quotaWait=['budget_wait','rate_limited'].includes(e.message);scope.retryAt=now()+Math.max(15000,e.retryMs??30000);publish()}
    }
    members=()=>scope.accounts
   }
   const attempted=new Set()
   async function coverLedgers(){
    // Finish the first verified snapshot for every account before repeatedly
    // extending already verified accounts. Preserve account order for ties.
    const ordered=[...members().values()].sort((a,b)=>Number(!!a.portfolioCertified)-Number(!!b.portfolioCertified)||Number(!!b.ledgerQuotaWait)-Number(!!a.ledgerQuotaWait))
    for(const a of ordered){
     if(!current()||!enablePortfolioLedger())return
     const history=a.portfolioHistory
     if(a.provisional||!history)continue
     if(now()<(a.ledgerRetryAt??0)){if(!a.portfolioCertified&&a.ledgerQuotaWait)return;continue}
     const bounds=Object.values(history.periods).flatMap(p=>[p.equity,p.pnl]).filter(s=>s.length)
     if(!bounds.length)continue
     const from=Math.min(...bounds.map(s=>s[0][0])),to=Math.max(...bounds.map(s=>s.at(-1)[0]))
     if(a.portfolioLedger?.from<=from&&a.portfolioLedger.to>=to){a.ledgerQuotaWait=false;continue}
     if(attempted.has(a)){if(!a.portfolioCertified&&a.ledgerQuotaWait)return;continue}
     attempted.add(a)
     try{
      const raw=await query({type:'userNonFundingLedgerUpdates',user:a.address,startTime:from,endTime:to},20,signal)
      if(!current())return
      if(members().get(a.address)!==a)continue
      // A full time-range page may be truncated. Never report its sum as verified.
      a.portfolioLedger=normalizePortfolioLedger(raw,{address:a.address,from,to,complete:Array.isArray(raw)&&raw.length<500})
      // Only an unsuccessful read needs a retry delay. A newer history may
      // immediately require a new interval, even if the previous read succeeded.
      a.ledgerQuotaWait=false
      a.ledgerRetryAt=a.portfolioLedger?0:now()+120000
      // A truncated ledger can never be certified; it must not freeze equity.
      a.ledgerUnverifiable=!a.portfolioLedger
      if(a.portfolioLedger)a.portfolioCertified={history,ledger:a.portfolioLedger}
      if(owner===master)rememberMetadata(a)
      publish()
     }catch(e){
      if(!current())return
      a.ledgerQuotaWait=['budget_wait','rate_limited'].includes(e.message)
      a.ledgerRetryAt=now()+Math.max(50,e.retryMs??30000)
      if(!a.portfolioCertified&&a.ledgerQuotaWait)return
     }
    }
   }
   // Complete the first portfolio snapshots before a cash-flow read can
   // block another account's equity/PnL. Keep ledger certification and the
   // existing admission/retry rules intact.
   const firstHistoryDue=()=>[...members().values()].find(a=>!a.provisional&&!a.portfolioPending&&!a.portfolioHistory&&now()>=(a.portfolioRetryAt??0))
   if(enablePortfolioLedger()&&!firstHistoryDue())await coverLedgers()
   while(current()&&enableEquity()){
    const a=firstHistoryDue()??[...members().values()].find(x=>!x.provisional&&!x.portfolioPending&&now()>=(x.portfolioRetryAt??0)&&(!enablePortfolioLedger()||!x.portfolioHistory||x.portfolioCertified||x.ledgerUnverifiable))
    if(!a)break
    a.portfolioPending=true;a.portfolioRetryAt=now()+120000
    try{
     const raw=await query({type:'portfolio',user:a.address},20,signal)
     if(!current())return
     if(members().get(a.address)!==a)continue
     const at=now(),history=normalizePortfolioHistory(raw,at)
     if(!history)throw Error('invalid_portfolio')
     a.portfolioHistory=history;a.portfolioError=false;a.portfolioQuotaWait=false
     a.portfolio=portfolioEquity(raw,at);a.portfolioBasis=null
     // Token prices are not in the account stream; re-read those sooner.
     a.portfolioRetryAt=at+(equityBasis(a)?.tokens?60000:120000)
     if(owner===master)rememberMetadata(a)
     publish()
    }catch(e){
     if(!current())return
     a.portfolioError=true;a.portfolioQuotaWait=['budget_wait','rate_limited'].includes(e.message);a.portfolioRetryAt=now()+(e.message==='budget_wait'&&Number.isFinite(e.retryMs)?Math.max(50,e.retryMs):Math.max(15000,e.retryMs??30000));publish()
    }finally{a.portfolioPending=false}
    if(enablePortfolioLedger()&&!firstHistoryDue())await coverLedgers()
   }
   if(enablePortfolioLedger())await coverLedgers()
  })().finally(()=>{if(equityJob===job){equityJob=null;scheduleEquity(gen,signal)}})
  return job.promise
 }
 function run(view,scope){
  if(!master||paused)return false
  if(running)return running.promise
  if(now()<runRetryAt){schedule(runRetryAt-now());return false}
  clearTimeout(timer)
  const job={};running=job;refreshPending=false
  job.promise=poll(job,view,scope)
  return job.promise
 }
 async function poll(job,view,scope){
  const gen=epoch,signal=controller.signal
  const manual=a=>!!view&&(!scope||a.address===scope)

  let failed=false,dexJob=null,modeJob=null,ordersJob=null,spotJob=null,earlyPositions=null,earlySpot=null,earlyMode=null,earlyAccount=null,releasePositions=null,nextDelay=5000
  async function readPositions(a){
   if(gen!==epoch)return
   if(!a.lastRest&&!a.force&&completeStream(a))a.lastRest=now()
   if(!(manual(a)&&view!=='orders')&&!stateDue(a)||now()<a.retry)return
   try{if(await refreshPositions(a,signal,gen))a.retry=0}
   catch(e){if(gen!==epoch)return;if(e.message==='budget_wait')throw e
    if(!streamFresh(a,'allDexsClearinghouseState',a.streamPerpAt)){a.positionError=true;updateState(a)}
    a.retry=now()+pollMs;publish();if(e.message==='rate_limited')throw e}
  }
  async function readSpot(a){
    if(gen!==epoch)return
    if(!a.spotRestAt&&a.spotAt&&!a.spotError&&streamFresh(a,'spotState',a.streamSpotAt))a.spotRestAt=now()
    if(!(manual(a)&&view==='assets')&&!spotDue(a))return
    const requested=a.spotRefreshVersion
    try{await refreshSpot(a,signal,gen)}
    catch(e){if(gen!==epoch||a.spotRefreshVersion!==requested)return;if(e.message==='budget_wait')throw e
     if(!streamFresh(a,'spotState',a.streamSpotAt)){a.spotError=true;updateState(a)}
     a.spotRestAt=now();publish();if(e.message==='rate_limited')throw e}
  }
  try{
   if(now()>=catalogRetryAt&&(!catalogAt||now()-catalogAt>=discoveryMs)){
    try{
     const owner=master,discovery=discoverAccounts(owner,async()=>walletAccounts(owner,await query({type:'subAccounts',user:owner},20,signal)))
     // Let an already-resolved discovery commit first, but never wait for
     // a slow discovery network response before starting the known master.
     // The public leader keeps its existing bounded discovery head start.
     const known=accounts.get(owner)
     if(known&&!known.force&&(leaderReadOnly?!known.lastRest&&!known.positionAt:!known.lastRest||!known.spotRestAt)){
      let timer,settled=false
      try{await Promise.race([Promise.resolve(discovery).then(()=>{settled=true},()=>{settled=true}),new Promise(resolve=>timer=setTimeout(resolve,leaderReadOnly?250:0))])}finally{clearTimeout(timer)}
      if(!settled&&gen===epoch&&(!leaderReadOnly||!known.positionAt)){
       earlyAccount=known
       if(!leaderReadOnly)earlySpot=readSpot(known).then(()=>null,e=>e)
       earlyPositions=readPositions(known).then(()=>null,e=>e)
       if(!leaderReadOnly){earlyMode=refreshMode(known,signal,gen);kickEquity(gen,signal)}
      }
     }
     const found=await discovery;if(gen!==epoch)return
     // Preserve the live account object while its provisional read is in flight.
     const next=new Map();for(const a of found){const prior=accounts.get(a.address);next.set(a.address,restoreMetadata(prior?Object.assign(prior,a,{provisional:false}):fresh(a)))}
     accounts=next;events?.setAddresses([...accounts.keys()]);catalogAt=now();catalogError=false;catalogRetryAt=0;publish()
    }catch(e){if(gen!==epoch)return;
     // Keep confirmed accounts even when discovery is temporarily unavailable.
     catalogRetryAt=now()+Math.max(50,e.retryMs??(e.message==='budget_wait'?5000:pollMs))
     if(e.message!=='budget_wait'){catalogError=true;publish()}
    }
   }
   // The public venue catalogue is independent of wallet account discovery.
   // A deferred venue read must not discard confirmed subaccounts or block cheaper reads.
   if(now()>=dexRetryAt&&(!dexCatalogAt||now()-dexCatalogAt>=discoveryMs)){
    dexJob=(async()=>{try{
     const raw=await query({type:'perpDexs'},20,signal);if(gen!==epoch)return
     if(!Array.isArray(raw)||raw[0]!==null)throw Error('invalid_perp_dexs')
     const priorDexes=dexes
     dexes=[...new Set(raw.slice(1).map(x=>x?.name).filter(x=>typeof x==='string'&&/^[A-Za-z0-9_-]+$/.test(x)&&x!=='spot'))]
     dexCatalogAt=now();dexCatalogError=false;dexRetryAt=0
     if(dexes.some(d=>!priorDexes.includes(d)))for(const a of accounts.values()){if(!['',...dexes].every(d=>a.streamDexes.includes(d))){a.positionAt=0;a.streamPerpAt=0;a.lastRest=0;updateState(a)}}
     publish()
    }catch(e){if(gen!==epoch)return
     dexRetryAt=now()+Math.max(50,e.retryMs??(e.message==='budget_wait'?5000:pollMs))
     if(e.message!=='budget_wait'){dexCatalogError=true;publish()}
    }})();
    // Give a cached catalogue first refusal. If the network is slow, start
    // confirmed-account reads for known venues without asserting full scope.
    let timer;await Promise.race([dexJob,new Promise(resolve=>timer=setTimeout(resolve,leaderReadOnly?250:0))]);clearTimeout(timer);if(gen!==epoch)return
   }
   const due=[...accounts.values()].filter(a=>!a.provisional).sort((x,y)=>x.positionAt-y.positionAt)
   // Spot balances are independent of venue position reconciliation. Start
   // before other REST admissions so cash is not starved by orders or venue reads.
   spotJob=inBatches(due,2,async a=>{
    if(a===earlyAccount&&earlySpot){const error=await earlySpot;if(error)throw error}
    else await readSpot(a)
   }).then(()=>null,e=>e)
   // Admit position reads next; mode and orders can then run while the venue
   // snapshots are in flight without consuming the trade-only reserve.
   const positionsJob=inBatches(due,2,async a=>{
    if(a===earlyAccount){const error=await earlyPositions;if(error)throw error}
    else await readPositions(a)
   }).then(()=>null,e=>e)
   // Mode and orders do not depend on position or spot snapshots. Start their
   // reads now so a slow venue cannot hold up foreground trade controls.
   const positionsReady=new Promise(resolve=>releasePositions=resolve)
   modeJob=inBatches(due,2,async a=>{if(gen===epoch){if(a===earlyAccount&&earlyMode)await earlyMode;else await refreshMode(a,signal,gen)}})
   if(!leaderReadOnly)kickEquity(gen,signal)
   ordersJob=inBatches(due,leaderReadOnly?2:1,async a=>{
    if(gen!==epoch)return
    const orderVersion=a.ordersVersion
    try{await refreshOrders(a,signal,gen,positionsReady,manual(a)&&view!=='assets');if(gen===epoch)publish()}
    catch(e){if(gen!==epoch||a.ordersVersion!==orderVersion)return;if(a.ordersAt&&!a.ordersError&&orderSignatures.get(a.address)?.rich&&events?.healthy(a.address,'openOrders',Infinity)){a.ordersRetryAt=now()+Math.max(50,e.retryMs??ordersMs);return}if(['budget_wait','rate_limited'].includes(e.message))a.ordersRetryAt=now()+Math.max(50,e.retryMs??5000);if(e.message==='budget_wait'){if(a.ordersAt){a.ordersError=true;publish()}if(!leaderReadOnly||e.coreReserve)return;throw e}a.ordersError=true;publish();if(e.message==='rate_limited')throw e}
   }).then(()=>null,e=>e)
   if(leaderReadOnly)kickEquity(gen,signal)
   // A validated complete, fresh stream can satisfy the initial read. Keep
   // periodic REST reconciliation and immediate forced reads after trades.
   const positionsError=await positionsJob;if(gen!==epoch)return;if(positionsError)throw positionsError
   if(dexJob)await dexJob;if(gen!==epoch)return
   // New venues invalidate any provisional read. Reconcile immediately before
   // reporting complete scope; keep the already confirmed positions visible.
   if(due.some(a=>!a.lastRest&&now()>=a.retry&&!completeStream(a))&&!dexCatalogError&&dexCatalogAt){
    await inBatches(due.filter(a=>!a.lastRest&&now()>=a.retry&&!completeStream(a)),2,async a=>{if(gen===epoch)await refreshPositions(a,signal,gen)})
   }
   releasePositions(true)
   const spotError=await spotJob;if(gen!==epoch)return;if(spotError)throw spotError
   await modeJob
   const ordersError=await ordersJob;if(gen!==epoch)return;if(ordersError)throw ordersError
   // Historical funding is a bounded background lane: one job per account
   // epoch, sharing the existing quota, never holding the live poll lock.
   if(!fundingJob&&now()>=fundingRetryAt&&!(enablePortfolioLedger()&&[...accounts.values()].some(a=>!a.provisional&&!a.portfolioCertified))&&due.some(a=>fundingDue(a))){
    const job={};fundingJob=job
    void (async()=>{
     for(const a of due){
      if(gen!==epoch||signal.aborted||fundingJob!==job)return
      if(!fundingDue(a))continue
      try{await refreshFunding(a,signal,gen)}catch(e){if(gen!==epoch)return;if(['budget_wait','rate_limited'].includes(e.message)){fundingRetryAt=now()+Math.max(50,e.retryMs??5000);return}}
      if(gen===epoch)publish()
     }
    })().finally(()=>{if(fundingJob===job)fundingJob=null})
   }
   nextDelay=Math.min(pollMs,5000,catalogRetryAt>now()?catalogRetryAt-now():Infinity,dexRetryAt>now()?dexRetryAt-now():Infinity)
  }catch(e){if(gen!==epoch)return;failed=true;nextDelay=Math.max(50,e.retryMs??5000);if(e.retryMs)runRetryAt=Math.max(runRetryAt,now()+nextDelay)}
  finally{
   releasePositions?.(false)
   await Promise.allSettled([dexJob,modeJob,ordersJob,spotJob,earlyPositions,earlySpot,earlyMode].filter(Boolean))
   if(running===job){running=null;if(master&&!paused)schedule(gen===epoch&&(!refreshPending||failed)?nextDelay:0)}
  }
  return !failed&&gen===epoch
 }
 function setWallet(next){
  next=address(next);if(next===master)return
  previewPortfolio=null
  ++epoch;running=null;clearTimeout(timer);clearTimeout(equityTimer);equityTimer=null;controller?.abort();positionJobs.clear();venueVersions.clear();venueTimes.clear();orderSignatures.clear();master=next;walletStartedAt=master?now():null;runRetryAt=0;accounts=new Map();catalogAt=0;catalogRetryAt=0;catalogError=false;if(leaderReadOnly){dexes=['xyz'];dexCatalogAt=0;dexRetryAt=0;dexCatalogError=false}else if(dexCatalogAt&&now()-dexCatalogAt>=discoveryMs)dexCatalogAt=0;funding=new Map();fundingFrom={};fundingTo={};fundingAt=new Map();fundingCursor=new Map();fundingJob=null;fundingRetryAt=0;equityJob=null
  if(master)accounts.set(master,restoreMetadata(fresh({address:master,name:null})))
  events?.setAddresses(master&&!paused?[master]:[]);publish();if(master&&!paused){controller=new AbortController();schedule(0)}
 }
 // Subscribe to previously verified public account addresses immediately
 // after this session is validated. Only fresh WS/REST data is displayed;
 // the catalogue remains pending and these hints cannot authorize writes.
 function seedAccounts(owner,found){
  if(address(owner)!==master||!master||catalogAt||!Array.isArray(found))return
  let changed=false
  for(const a of found){const addr=address(a?.address);if(!addr||accounts.has(addr)||typeof a.name!=='string')continue;accounts.set(addr,fresh({address:addr,name:a.name,provisional:true}));changed=true}
  if(changed){events?.setAddresses(paused?[]:[...accounts.keys()]);publish()}
 }
 const list=()=>[...accounts.values()]
 async function refreshView(view,scope,{signal,waitMs=12000}={}){
  const gen=epoch
  if(!master||paused||signal?.aborted)return false
  const currentEpoch=()=>gen===epoch&&!paused&&!signal?.aborted
  // A manual gesture has a shorter lifetime than the shared data worker.
  const joinWithin=async work=>{
   let timer,abort
   try{
    const deadline=new Promise(resolve=>{timer=setTimeout(resolve,Math.max(0,Math.min(waitMs,12000)));abort=resolve;signal?.addEventListener('abort',abort,{once:true})})
    return await Promise.race([work,deadline])
   }finally{clearTimeout(timer);signal?.removeEventListener('abort',abort)}
  }
  // Positions already backed by a complete fresh live snapshot need no
  // extra REST reconciliation. Keep the validated TP/SL metadata current.
  const scopedRows=()=>list().filter(a=>!scope||a.address===scope)
  const livePositionsReady=()=>catalogAt&&!catalogError&&scopedRows().length&&scopedRows().every(a=>{
   const orderStream=orderSignatures.get(a.address)?.rich&&events?.healthy(a.address,'openOrders',Infinity)
   const orderTtl=orderStream?Math.max(120000,idleOrdersMs):a.positions.length?ordersMs:idleOrdersMs
   return !a.provisional&&!a.force&&completeStream(a)&&a.ordersAt&&!a.ordersError&&!a.ordersIncomplete.length&&now()-a.ordersAt<orderTtl
  })
  if(view==='overview'&&livePositionsReady())return true
  if(view==='assets'){
   const freshAt=at=>at&&now()>=at&&now()-at<pollMs
   const ready=()=>currentEpoch()&&catalogAt&&!catalogError&&dexCatalogAt&&!dexCatalogError&&scopedRows().length&&scopedRows().every(a=>
    !a.provisional&&!a.force&&!a.positionError&&!a.spotError&&
    (completeStream(a)||freshAt(a.positionAt))&&(streamFresh(a,'spotState',a.streamSpotAt)||freshAt(a.spotAt)))
   if(ready())return true
   if(cooldownUntil>now()||runRetryAt>now())return 'pending'
   const work=run(view,scope)
   await joinWithin(work)
   if(!currentEpoch())return false
   if(ready())return true
   if(cooldownUntil>now()||runRetryAt>now()||running)return 'pending'
   // If an already running poll only covered unrelated data, the existing
   // scheduler must still reconcile stale balances/positions on the next pass.
   return !catalogError&&!dexCatalogError&&scopedRows().length>0&&scopedRows().every(a=>!a.positionError&&!a.spotError)?'pending':false
  }
  if(view==='portfolio'){
   const owner=portfolioOwner===undefined?master:portfolioOwner,revision=portfolioRevision
   if(!owner||!enableEquity())return false
   const ready=()=>{
    const source=portfolioSource(owner),rows=source?.accounts.filter(a=>!scope||a.address===scope)
    return gen===epoch&&revision===portfolioRevision&&!paused&&!!rows?.length&&!source.status.accountDiscoveryPending&&!source.status.accountCatalogError&&rows.every(a=>{
     const history=a.portfolioHistory,age=now()-(history?.fetchedAt??0)
     if(a.provisional||!history||a.portfolioError||age<0||age>=120000)return false
     if(!enablePortfolioLedger())return true
     const bounds=Object.values(history.periods).flatMap(p=>[p.equity,p.pnl]).filter(s=>s.length)
     const ledger=a.portfolioLedger
     return bounds.length>0&&ledger?.address===a.address&&ledger.from<=Math.min(...bounds.map(s=>s[0][0]))&&ledger.to>=Math.max(...bounds.map(s=>s.at(-1)[0]))
    })
   }
   // The portfolio/ledger worker may legitimately wait one quota window.
   // A manual pull joins it, but only waits within the gesture's UI deadline.
   // Pending is not success, and never resets the existing quota/retry clocks.
   const current=()=>gen===epoch&&revision===portfolioRevision&&!paused&&!signal?.aborted&&enableEquity()
   const queued=()=>{
    if(!current()||!enablePortfolioLedger())return false
    const source=portfolioSource(owner),rows=source?.accounts.filter(a=>!scope||a.address===scope)??[]
    if(source?.status.accountCatalogError&&!(owner!==master&&previewPortfolio?.quotaWait))return false
    // Don't hide a genuine transport or malformed-history/ledger failure.
    if(rows.some(a=>a.portfolioError&&!a.portfolioQuotaWait||a.ledgerRetryAt>now()&&!a.ledgerQuotaWait))return false
    return cooldownUntil>now()||!!equityJob||!!equityTimer&&(
     source?.status.accountDiscoveryPending||rows.some(a=>a.portfolioQuotaWait||a.ledgerQuotaWait||
      a.portfolioHistory&&!a.portfolioError&&(!a.portfolioLedger||a.portfolioCertified?.history!==a.portfolioHistory))
    )
   }
   if(!current())return false
   if(ready())return true
   if(cooldownUntil>now()){scheduleEquity(gen,controller.signal);return queued()?'pending':false}
   // A slow quota admission or ledger request remains owned by the existing
   // session worker; stopping the gesture does not cancel shared reads.
   await joinWithin(kickEquity(gen,controller.signal))
   if(!current())return false
   if(ready())return true
   return queued()?'pending':false
  }
  if(cooldownUntil>now())return false
  // A background poll may only be reading orders or cash. Sharing it
  // must not report a position refresh that never reconciled positions.
  if(view==='overview'&&running){
   const before=new Map(scopedRows().map(a=>[a.address,a.lastRest]))
   const ok=await running.promise
   if(gen!==epoch||paused)return false
   if(livePositionsReady())return true
   if(!ok)return false
   const rows=scopedRows()
   if(rows.length&&rows.every(a=>!a.provisional&&a.lastRest>(before.get(a.address)??0)&&a.positionAt&&!a.positionError&&a.retry<=now())&&catalogAt&&!catalogError&&!dexCatalogError)return true
  }
  if(!await run(view,scope)||gen!==epoch||!catalogAt||catalogError)return false
  const rows=list().filter(a=>!a.provisional&&(!scope||a.address===scope))
  return !!rows.length&&rows.every(a=>view==='orders'?a.ordersAt&&!a.ordersError&&!a.ordersIncomplete.length:
   a.positionAt&&!a.positionError&&!dexCatalogError&&a.retry<=now()&&(view!=='assets'||a.spotAt&&!a.spotError))
 }
 return {refreshView,setPortfolioOwner,portfolioSource,requestPortfolio(){if(master&&controller&&!paused)kickEquity(epoch,controller.signal)},seedAccounts,pause(){if(paused)return;paused=true;++epoch;running=null;clearTimeout(timer);clearTimeout(equityTimer);equityTimer=null;controller?.abort();fundingJob=null;equityJob=null;events?.setAddresses([])},resume(){if(!paused)return;paused=false;if(!master)return;controller=new AbortController();for(const a of accounts.values()){a.at=0;a.positionAt=0;a.spotAt=0;a.venueSummaries={};if(!leaderReadOnly||!a.modeAt||now()-a.modeAt>=discoveryMs){a.mode=null;a.modeAt=0}a.modeRetryAt=0;a.portfolioPending=false;if(!a.portfolio)a.portfolioRetryAt=0;a.positionError=false;a.spotError=false;a.lastRest=0;a.spotRestAt=0;a.ordersAt=0;a.force=(a.force??0)+1;a.ordersVersion++;a.retry=0;a.error=false}catalogAt=0;catalogRetryAt=0;dexCatalogAt=0;dexRetryAt=0;venueTimes.clear();fundingAt=new Map();fundingRetryAt=0;events?.setAddresses([...accounts.keys()]);publish();schedule(0);if(enablePortfolioLedger())kickEquity(epoch,controller.signal)},setWallet,refreshPosition,refreshBalances(){if(!master||paused)return;let due=false;for(const a of accounts.values())if(!a.provisional&&(!a.spotAt||a.spotError||now()-a.spotAt>pollMs)){a.spotRestAt=0;due=true}if(due)requestRefresh()},close:()=>setWallet(null),refresh({funding=true,account=null,orders=true}={}){for(const a of accounts.values()){if(account&&a.address!==address(account))continue;a.at=0;a.spotRestAt=0;a.spotRefreshVersion++;a.force=(a.force??0)+1;if(orders){a.ordersAt=0;a.ordersVersion++}}if(orders&&master)publish();if(funding)fundingAt=new Map();if(master)requestRefresh()},get active(){return !!master},get master(){return master},get version(){return version},
  accounts:list,positions:coin=>list().flatMap(a=>a.positions).filter(p=>coin===undefined||p.coin===coin),orders:coin=>list().flatMap(a=>a.orders).filter(o=>coin===undefined||o.coin===coin),
  funding:()=>[...funding.values()],fundingFrom:()=>({...fundingFrom}),fundingTo:()=>({...fundingTo}),summary:()=>summarizeAccounts(list()),
  status:()=>{const synced=list().filter(a=>a.at&&!a.error);return {accounts:accounts.size,ready:synced.length,errors:list().filter(a=>a.error).length,positionReady:list().filter(a=>a.positionAt&&!a.positionError).length,positionErrors:list().filter(a=>a.positionError).length,accountCatalogError:catalogError,accountDiscoveryPending:!!master&&!catalogAt,catalogError:catalogError||dexCatalogError,discoveryPending:!!master&&(!catalogAt||!dexCatalogAt),
   syncedAt:synced.length===accounts.size&&synced.length?Math.min(...synced.map(a=>a.at)):null}}}
}
