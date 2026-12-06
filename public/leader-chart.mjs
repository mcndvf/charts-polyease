// Tracking data is read-only and never passed to the order executor.
import {createAccountFeed,accountDisplaySnapshot} from './hl-account.mjs'
import {createWalletFillFeed} from './wallet-fills.mjs'
import {createAccountDiscovery} from './startup-reads.mjs'

export function createLeaderChartFeeds({onChange=()=>{},accountFactory=createAccountFeed,fillFactory=createWalletFillFeed}={}){
 const discovery=createAccountDiscovery()
 const discoverAccounts=(owner,read)=>discovery.read(owner,read)
 const accounts=accountFactory({discoverAccounts,telemetryModule:'leader-account',enableEquity:()=>true,onChange})
 const fills=fillFactory({discoverAccounts,startDelay:1000,telemetryModule:'leader-fills',onChange,deferHistory:()=>{const s=accounts.status();return s.discoveryPending||s.positionReady<s.accounts}})
 let current=null
 return {accounts,fills,setWallet(address){const next=typeof address==='string'?address.toLowerCase():null;if(next===current)return;current=next;discovery.reset();accounts.setWallet(next);fills.setWallet(next)},pause(){accounts.pause();fills.pause()},resume(){discovery.reset();accounts.resume();fills.resume()}}
}
export function completePositions(status){
 return !!status.accounts&&!status.discoveryPending&&!status.catalogError&&!status.positionErrors&&status.positionReady===status.accounts
}
export function trackingPosition(feed,coin){
 if(!feed?.active)return {state:'disconnected',positions:[],ratio:null,equityAt:null}
 const status=feed.status(),positions=feed.positions(coin)
 if(!completePositions(status))return {state:'pending',positions,ratio:null,equityAt:null}
 const long=positions.some(p=>p.size>0),short=positions.some(p=>p.size<0)
 const state=long&&short?'mixed':long?'long':short?'short':'flat'
 const equity=accountDisplaySnapshot(feed.accounts(),status).equity
 const gross=positions.every(p=>Number.isFinite(p.positionValue))?positions.reduce((sum,p)=>sum+Math.abs(p.positionValue),0):null
 const ratio=equity?.value>0&&gross!==null?100*gross/equity.value:null
 return {state,positions,ratio,equity:equity?.value??null,equityAt:equity?.at??null}
}
export function trackingRelation(leader,mine){
 if(['pending','disconnected'].includes(leader.state)||['pending','disconnected'].includes(mine.state))return 'pending'
 if(leader.state==='mixed'||mine.state==='mixed')return 'mixed'
 if(leader.state==='flat')return mine.state==='flat'?'flat':'ownOnly'
 if(mine.state==='flat')return 'unfollowed'
 return leader.state===mine.state?'same':'opposite'
}

const positive=x=>Number.isFinite(x)&&x>0
// Safe-by-default follow settings: leverage capped at 5x and a protective stop.
// stopLoss is an adverse price move in percent (0 = off), always bounded by leverage.
export const FOLLOW_DEFAULTS=Object.freeze({mode:'ratio',multiple:1,fixed:50,maxNotional:0,maxLeverage:5,deviation:1,stopLoss:10})
export const FOLLOW_SETTINGS_KEY='charts.leader.follow.settings.v2'
const LEGACY_FOLLOW_SETTINGS_KEY='charts.leader.follow.settings.v1'
// v1 stored the old "no leverage cap" default; it was never an explicit user choice.
export function storedFollowSettings(storage){
 try{const v2=storage.getItem(FOLLOW_SETTINGS_KEY);if(v2)return followSettings(JSON.parse(v2))}catch{}
 try{const v1=JSON.parse(storage.getItem(LEGACY_FOLLOW_SETTINGS_KEY)??'null');if(v1&&typeof v1==='object')return followSettings({...v1,maxLeverage:v1.maxLeverage>0?v1.maxLeverage:FOLLOW_DEFAULTS.maxLeverage,stopLoss:FOLLOW_DEFAULTS.stopLoss})}catch{}
 return FOLLOW_DEFAULTS
}
// The stop never sits beyond roughly half the liquidation distance of the chosen leverage.
export function followStopPercent(cfg,leverage){
 if(!(cfg.stopLoss>0))return null
 const bound=Number.isFinite(leverage)&&leverage>0?50/leverage:cfg.stopLoss
 return Math.max(.1,Math.min(cfg.stopLoss,bound))
}
export function followStopPrice(side,mark,percent){
 if(!positive(mark)||!(percent>0))return null
 return side==='long'?mark*(1-percent/100):mark*(1+percent/100)
}
export function followSettings(raw={}){
 const x={...FOLLOW_DEFAULTS,...raw}
 if(!['ratio','fixed'].includes(x.mode)||!positive(x.multiple)||!positive(x.fixed)||!Number.isFinite(x.maxNotional)||x.maxNotional<0||!Number.isFinite(x.maxLeverage)||x.maxLeverage<0||!Number.isFinite(x.deviation)||x.deviation<0||x.deviation>100||!Number.isFinite(x.stopLoss)||x.stopLoss<0||x.stopLoss>90)throw Error('invalid_follow_settings')
 return x
}
export function adverseDeviation(side,reference,mark){
 if(!positive(reference)||!positive(mark))return null
 return (side==='long'?1:-1)*(mark/reference-1)*100
}
export function classifyLeaderFill(f){
 if(f?.dir==='Open Long'&&f.side==='B')return 'long'
 if(f?.dir==='Open Short'&&f.side==='A')return 'short'
 return null
}
// Only the selected account is the execution subject. Never combine another
// account's equity or silently net multiple accounts' opposing positions.
export function followAccount(feed,address,coin,now=Date.now()){
 const status=feed.status(),a=feed.accounts().find(x=>x.address===address)
 if(!completePositions(status)||!a||a.provisional||!a.positionAt||now-a.positionAt>90000||!a.ordersAt||now-a.ordersAt>90000||a.ordersError||a.ordersIncomplete?.includes(coin.includes(':')?coin.split(':')[0]:''))throw Error('follow_sync_pending')
 const positions=a.positions.filter(p=>p.coin===coin)
 if(positions.length>1)throw Error('follow_mixed')
 const p=positions[0]??null
 const equity=a.portfolio
 const value=positive(equity?.value)&&Number.isFinite(equity.at)&&now-equity.at<=300000&&equity.at<=now+60000?equity.value:null
 return {a,p,size:p?.size??0,equity:value,orders:a.orders.filter(o=>o.coin===coin&&!o.trigger)}
}
// entry: 'market' (default) or 'leader' (GTC at the leader's entry). A late entry is
// never silently converted into a resting order; the caller asks the user (plan.late).
export function followPlan({leader,mine,settings,mark,kind='position',reference=null,order=null,fill=null,entry='market'}){
 const cfg=followSettings(settings)
 if(!positive(mark))throw Error('mark_unavailable')
 if(mine.orders.length)throw Error('follow_pending_orders')
 if(kind!=='close'&&!positive(mine.equity)&&cfg.mode==='ratio')throw Error('follow_equity_unavailable')
 if(!['long','short','flat'].includes(leader.state))throw Error('follow_sync_pending')
 const direction=leader.state==='long'?1:leader.state==='short'?-1:0
 let target=mine.size,delta=0,mode='market',price=null,side
 if(kind==='position'){
  if(!direction)throw Error('follow_no_leader_position')
  if(cfg.mode==='ratio'&&(!Number.isFinite(leader.ratio)||!positive(leader.equityAt)||Date.now()-leader.equityAt>300000))throw Error('follow_equity_unavailable')
  target=direction*(cfg.mode==='fixed'?cfg.fixed:mine.equity*leader.ratio/100*cfg.multiple)/mark
  delta=target-mine.size
  reference=leader.positions.length===1?leader.positions[0].entryPx:null
 }else if(kind==='order'){
  if(!order||order.trigger||order.orderType!=='Limit'||!positive(order.price)||!positive(order.size)||!['A','B'].includes(order.side))throw Error('follow_order_unsupported')
  const d=order.side==='B'?1:-1;mode='limit';price=order.price;reference=price
  if(cfg.mode==='ratio'&&(!positive(leader.equity)||!positive(leader.equityAt)||Date.now()-leader.equityAt>300000))throw Error('follow_equity_unavailable')
  delta=d*(cfg.mode==='fixed'?cfg.fixed/price:order.size*mine.equity/leader.equity*cfg.multiple)
  if(order.reduceOnly){if(!mine.size||Math.sign(mine.size)===d)throw Error('no_position');delta=d*Math.min(Math.abs(delta),Math.abs(mine.size))}
  target=mine.size+delta
 }else if(kind==='fill'){
  side=classifyLeaderFill(fill);if(!side)throw Error('follow_fill_not_open')
  reference=fill.price;mode='limit';price=reference
  if(!positive(price)||!positive(fill.size))throw Error('follow_fill_not_open')
  if(cfg.mode==='ratio'&&(!positive(leader.equity)||!positive(leader.equityAt)||Date.now()-leader.equityAt>300000))throw Error('follow_equity_unavailable')
  delta=(side==='long'?1:-1)*(cfg.mode==='fixed'?cfg.fixed/price:fill.size*mine.equity/leader.equity*cfg.multiple)
  target=mine.size+delta
 }else if(kind==='close'){
  if(!mine.size)throw Error('no_position');target=0;delta=-mine.size
 }else throw Error('follow_order_unsupported')
 if(Math.abs(delta)<1e-10)return {action:'aligned',target:mine.size,delta:0}
 side=delta>0?'long':'short'
 let reducing=mine.size!==0&&Math.sign(delta)!==Math.sign(mine.size)&&Math.abs(delta)<=Math.abs(mine.size)+1e-10
 const late=kind==='position'&&!reducing&&adverseDeviation(side,reference,mark)>cfg.deviation
 if(kind==='position'&&!reducing&&entry==='leader'&&positive(reference)){mode='limit';price=reference}
 if(cfg.maxNotional>0&&Math.abs(delta)*(price??mark)>cfg.maxNotional){
  delta=Math.sign(delta)*cfg.maxNotional/(price??mark);target=mine.size+delta
  reducing=mine.size!==0&&Math.sign(delta)!==Math.sign(mine.size)&&Math.abs(delta)<=Math.abs(mine.size)+1e-10
 }
 return {action:reducing?'close':'open',side,delta,target,mode,price,reference,late,deviation:adverseDeviation(side,reference,mark),fraction:reducing?Math.min(1,Math.abs(delta/mine.size)):null}
}

export const TRACKING_TABS_KEY='charts.leader.tabs.v1'
const validAddress=a=>/^0x[0-9a-f]{40}$/.test(a??'')
export function readTrackingTabs(storage){
 try{
  const rows=JSON.parse(storage.getItem(TRACKING_TABS_KEY)??'[]')
  return Array.isArray(rows)?rows.filter(x=>validAddress(x.address)&&Array.isArray(x.coins)&&x.coins.length>0&&x.coins.length<=16&&x.coins.every(c=>typeof c==='string'&&/^[A-Za-z0-9_.:-]{1,72}$/.test(c))).slice(0,3):[]
 }catch{return []}
}
export function rememberTrackingTab(storage,research){
 if(!validAddress(research?.address)||!research.coins?.length)return []
 const rows=[{address:research.address,coins:[...research.coins].slice(0,16)},...readTrackingTabs(storage).filter(x=>x.address!==research.address)].slice(0,3)
 try{storage.setItem(TRACKING_TABS_KEY,JSON.stringify(rows))}catch{}
 return rows
}
export function removeTrackingTab(storage,address){
 const rows=readTrackingTabs(storage).filter(x=>x.address!==address)
 try{storage.setItem(TRACKING_TABS_KEY,JSON.stringify(rows));storage.removeItem('charts.leader.slot.v1:'+address)}catch{}
 return rows
}
export function trackingMarketOrder(coins,leader,own){
 const l=new Set(leader),m=new Set(own)
 return [...coins].sort((a,b)=>Number(l.has(b)&&m.has(b))-Number(l.has(a)&&m.has(a))||Number(l.has(b))-Number(l.has(a)))
}
