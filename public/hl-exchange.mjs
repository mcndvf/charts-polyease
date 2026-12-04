import {isFinancial} from './financial-symbols.mjs'
// On-chart execution planning for Hyperliquid. Pure functions build the exact exchange actions;
// nothing here signs or sends. A separate executor sends only after explicit user confirmation.
export const MAX_BUILDER_FEE=100 // tenths of a basis point: 100 = 0.10%, the perp cap
const ADDR=/^0x[0-9a-fA-F]{40}$/
const fin=x=>typeof x==='number'&&Number.isFinite(x)

export function builderConfig(env={}){
 const address=env.address,fee=Number(env.fee)
 if(!ADDR.test(address??'')||!Number.isInteger(fee)||fee<1||fee>MAX_BUILDER_FEE)return null
 return {b:address.toLowerCase(),f:fee}
}

// Hyperliquid price rule: at most 5 significant figures and at most (6 - szDecimals) decimals; integers always allowed.
export function formatPrice(px,szDecimals){
 if(!fin(px)||px<=0||!Number.isInteger(szDecimals)||szDecimals<0||szDecimals>6)throw Error('invalid_price')
 if(Number.isInteger(px))return String(px)
 const digits=Math.max(1,Math.floor(Math.log10(px))+1),decimals=Math.max(0,Math.min(6-szDecimals,5-digits))
 let s=px.toFixed(decimals)
 if(Number(s)<=0)throw Error('invalid_price')
 if(s.includes('.'))s=s.replace(/0+$/,'').replace(/\.$/,'')
 return s
}
// Explicit limit prices must never be silently rounded across the user's price.
export function exactLimitPrice(px,szDecimals){
 if(!fin(px)||px<=0||!Number.isInteger(szDecimals)||szDecimals<0||szDecimals>6)throw Error('invalid_price')
 const raw=px.toFixed(6-szDecimals)
 if(Number(raw)!==px||!/^[0-9]+(?:\.[0-9]+)?$/.test(raw))throw Error('invalid_price')
 const value=raw.includes('.')?raw.replace(/0+$/,'').replace(/\.$/,''):raw
 if(value.includes('.')&&value.replace('.','').replace(/^0+/,'').length>5)throw Error('invalid_price')
 return value
}
// A chart gesture supplies an approximate price, not a typed limit. Snap it
// to exchange precision before showing the exact price in confirmation.
export function snapChartLimitPrice(px,szDecimals){
 if(!fin(px)||px<=0||!Number.isInteger(szDecimals)||szDecimals<0||szDecimals>6)throw Error('invalid_price')
 const places=Math.max(0,Math.min(6-szDecimals,4-Math.floor(Math.log10(px))))
 return Number(exactLimitPrice(Number(px.toFixed(places)),szDecimals))
}
export function formatSize(sz,szDecimals){
 if(!fin(sz)||sz<=0||!Number.isInteger(szDecimals)||szDecimals<0||szDecimals>8)throw Error('invalid_size')
 const f=10**szDecimals,v=Math.floor(sz*f+1e-9)/f
 if(v<=0)throw Error('invalid_size')
 let s=v.toFixed(szDecimals);if(s.includes('.'))s=s.replace(/0+$/,'').replace(/\.$/,'')
 return s
}

// Resolve the venue from the full exchange symbol, never from its ticker.
export const perpDexOf=coin=>typeof coin==='string'&&coin.includes(':')?coin.split(':')[0]:''
export const isPerpTradeCoin=coin=>!isFinancial(coin)&&typeof coin==='string'&&/^(?:[A-Za-z0-9_-]+:)?[A-Za-z0-9_.-]+$/.test(coin)
export function perpDexIndex(rows,dex){
 if(!Array.isArray(rows)||rows[0]!==null||!dex)throw Error('asset_unavailable')
 const matches=rows.flatMap((x,i)=>i>0&&x?.name===dex?[i]:[])
 if(matches.length!==1)throw Error('asset_unavailable')
 return matches[0]
}
function needAsset(asset,coin,dex=perpDexOf(coin)){
 if(dex!==perpDexOf(coin))throw Error('dex_unsupported')
 if(!isPerpTradeCoin(coin)||!asset||!Number.isSafeInteger(asset.index)||asset.index<0||!Number.isInteger(asset.szDecimals)||asset.szDecimals<0||asset.szDecimals>6)throw Error('asset_unavailable')
 if(dex){
  if(asset.dex!==dex||asset.coin!==coin||asset.index<110000)throw Error('dex_unsupported')
 }else if(asset.index>=10000||asset.dex||asset.coin&&asset.coin!==coin)throw Error('asset_unavailable')
}
function need(asset,position){
 if(!position||!fin(position.size)||position.size===0)throw Error('no_position')
 needAsset(asset,position.coin,position.dex??'')
}
const meta=(kind,position,asset,extra)=>({kind,account:position.account,subAccount:position.name!==null&&position.name!==undefined,coin:position.coin,dex:perpDexOf(position.coin),side:position.size>0?'long':'short',positionSize:Math.abs(position.size),...extra})

// Reduce-only IOC at a bounded price around the mark: a "market" close with explicit slippage protection.
export function planClose({position,asset,mark,fraction=1,slippage=0.03,builder=null,orderMode='market',limitPrice=null}){
 need(asset,position)
 if(!fin(mark)||mark<=0)throw Error('mark_unavailable')
 if(!(fraction>0&&fraction<=1))throw Error('invalid_fraction')
 if(!(slippage>0&&slippage<=0.1))throw Error('invalid_slippage')
 const long=position.size>0,size=formatSize(Math.abs(position.size)*fraction,asset.szDecimals)
 if(!['market','limit'].includes(orderMode))throw Error('invalid_order_mode')
 const limit=orderMode==='limit'?exactLimitPrice(limitPrice,asset.szDecimals):formatPrice(long?mark*(1-slippage):mark*(1+slippage),asset.szDecimals)
 const action={type:'order',orders:[{a:asset.index,b:!long,p:limit,s:size,r:true,t:{limit:{tif:orderMode==='limit'?'Gtc':'Ioc'}}}],grouping:'na',...(builder?{builder}:{})}
 return {action,vaultAddress:position.name!==null&&position.name!==undefined?position.account:undefined,
  summary:meta('close',position,asset,{size,limitPrice:limit,mark,slippage,builder,...(orderMode==='limit'?{orderMode}:{})})}
}

export const MIN_NOTIONAL=10
// Minimum selectable quote amount at cent precision, accounting for size rounding.
export function minimumOpenNotional(mark,szDecimals){
 if(!fin(mark)||mark<=0||!Number.isInteger(szDecimals)||szDecimals<0||szDecimals>6)throw Error('invalid_size')
 const scale=10**szDecimals
 const units=Math.max(1,Math.ceil(MIN_NOTIONAL/mark*scale-1e-9))
 let amount=Math.max(MIN_NOTIONAL,Math.ceil(units/scale*mark*100-1e-9)/100)
 // Verify with exactly the same rounding used by planOpen.
 for(let i=0;i<3;i++){
  try{if(Number(formatSize(amount/mark,szDecimals))*mark>=MIN_NOTIONAL)return amount}catch(e){if(e.message!=='invalid_size')throw e}
  amount=Math.round((amount+.01)*100)/100
 }
 throw Error('invalid_size')
}

 // Default only: never increase a manually entered amount or bypass the side-specific ceiling.
export function defaultOpenNotional(cap,preferred=50){
 if(!cap||!Number.isFinite(cap.minimum)||!Array.isArray(cap.max)||cap.max.length!==2||!Array.isArray(cap.available)||cap.available.length!==2||![...cap.max,...cap.available,preferred].every(n=>Number.isFinite(n)&&n>=0))return null
 // Defaults are conservative: never multiply the available collateral by
 // leverage. Explicitly selected notionals still use the execution ceiling.
 const max=Math.max(...cap.max.map((n,i)=>Math.min(n,cap.available[i])))
 const amount=Math.floor(Math.min(preferred,max)*100)/100
 return amount>=cap.minimum?amount:null
}

// Market-style open (or add) from flat or existing position: IOC limit bounded by slippage, optional
// attached TP/SL (normalTpsl: reduce-only triggers sized to the entry).
export function planOpen({account,asset,coin,side,notional,mark,slippage=0.01,tp=null,sl=null,builder=null,leverage=null,orderMode='market',limitPrice=null}){
 if(!account||!ADDR.test(account.address??''))throw Error('account_unavailable')
 needAsset(asset,coin)
 if(!['long','short'].includes(side))throw Error('invalid_side')
 if(!fin(mark)||mark<=0)throw Error('mark_unavailable')
 if(!fin(notional)||notional<MIN_NOTIONAL)throw Error('notional_too_small')
 if(!(slippage>0&&slippage<=0.1))throw Error('invalid_slippage')
 if(!['market','limit'].includes(orderMode))throw Error('invalid_order_mode')
 const isLimit=orderMode==='limit',long=side==='long'
 if(isLimit&&(tp!==null||sl!==null))throw Error('limit_attached_triggers')
 const limit=isLimit?exactLimitPrice(limitPrice,asset.szDecimals):formatPrice(long?mark*(1+slippage):mark*(1-slippage),asset.szDecimals)
 const basis=isLimit?Number(limit):mark,size=formatSize(notional/basis,asset.szDecimals)
 if(Number(size)*basis<MIN_NOTIONAL)throw Error('notional_too_small')
 const orders=[{a:asset.index,b:long,p:limit,s:size,r:false,t:{limit:{tif:isLimit?'Gtc':'Ioc'}}}]
 const triggers={}
 for(const [kind,px] of [['tp',tp],['sl',sl]]){
  if(px===null)continue
  if(!fin(px)||px<=0)throw Error('invalid_trigger')
  const above=kind==='tp'?long:!long
  if(above?px<=mark:px>=mark)throw Error(kind+'_wrong_side')
  const trigger=formatPrice(px,asset.szDecimals);triggers[kind]=trigger
  orders.push({a:asset.index,b:!long,p:trigger,s:size,r:true,t:{trigger:{isMarket:true,triggerPx:trigger,tpsl:kind}}})
 }
 const sub=account.name!==null&&account.name!==undefined
 return {action:{type:'order',orders,grouping:orders.length>1?'normalTpsl':'na',...(builder?{builder}:{})},vaultAddress:sub?account.address:undefined,
  summary:{kind:'open',account:account.address,subAccount:sub,coin,dex:perpDexOf(coin),side,size,notional:Number(size)*basis,limitPrice:limit,mark,slippage,...(isLimit?{orderMode}:{}),tp:triggers.tp??null,sl:triggers.sl??null,leverage,builder}}
}

// Gross price P&L for a full linear perpetual close, before fees and funding.
export function estimatePositionPnl(position,exitPrice){
 const entry=position?.entryPx,size=position?.size
 if(!fin(entry)||entry<=0||!fin(size)||size===0||!fin(exitPrice)||exitPrice<=0)return null
 const pnl=(exitPrice-entry)*size
 return fin(pnl)?pnl===0?0:pnl:null
}

// Position-level take profit / stop loss (size 0 = whole position, follows later size changes).
export function planTpsl({position,asset,mark,tp=null,sl=null,builder=null}){
 need(asset,position)
 if(!fin(mark)||mark<=0)throw Error('mark_unavailable')
 if(tp===null&&sl===null)throw Error('no_trigger')
 const long=position.size>0,orders=[]
 for(const [kind,px] of [['tp',tp],['sl',sl]]){
  if(px===null)continue
  if(!fin(px)||px<=0)throw Error('invalid_trigger')
  const above=kind==='tp'?long:!long // long TP and short SL sit above the mark
  if(above?px<=mark:px>=mark)throw Error(kind+'_wrong_side')
  const trigger=formatPrice(px,asset.szDecimals)
  orders.push({a:asset.index,b:!long,p:trigger,s:'0',r:true,t:{trigger:{isMarket:true,triggerPx:trigger,tpsl:kind}}})
 }
 const action={type:'order',orders,grouping:'positionTpsl',...(builder?{builder}:{})}
 return {action,vaultAddress:position.name!==null&&position.name!==undefined?position.account:undefined,
  summary:meta('tpsl',position,asset,{tp:tp===null?null:orders.find(o=>o.t.trigger.tpsl==='tp').p,sl:sl===null?null:orders.find(o=>o.t.trigger.tpsl==='sl').p,mark,builder})}
}

// Explicit replacement uses only documented cancel and positionTpsl order actions.
 // Never silently cancel an unchanged trigger or convert an entire position to fixed size.
export function planProtectionChanges({position,asset,mark,changes,existing,builder=null}){
 const intent=planTpsl({position,asset,mark,tp:changes.tp??null,sl:changes.sl??null,builder})
 const replacements=[],unchanged=[]
 for(const kind of ['tp','sl']){
  const px=changes[kind],orders=existing[kind]??[]
  if(px==null||!orders.length)continue
  const o=orders[0]
  if(orders.length!==1||!o.positionTpsl||o.orderType!==(kind==='tp'?'Take Profit Market':'Stop Market')||o.account!==position.account||o.dex!==position.dex||o.coin!==position.coin||o.side!==(position.size>0?'A':'B'))throw Error('ambiguous_protection')
  if(Number(intent.summary[kind])===o.triggerPx){unchanged.push(kind);intent.summary[kind]=null;continue}
  const cancel=planCancel({orders:[o],assets:{[position.coin]:asset}})
  replacements.push({kind,oid:o.oid,oldPrice:o.triggerPx,cancel})
 }
 intent.action.orders=intent.action.orders.filter(o=>!unchanged.includes(o.t.trigger.tpsl))
 if(!intent.action.orders.length)throw Error('no_new_trigger')
 intent.replacements=replacements
 return intent
}
// Only amend a verified, still-open, ordinary limit order. Preserve the
// original side, reduce-only flag, TIF, account and exchange asset ID.
export function amendableLimitOrder(order){
 return !!order&&order.orderType==='Limit'&&!order.trigger&&!order.positionTpsl&&Number.isSafeInteger(order.oid)&&order.oid>=0&&['B','A'].includes(order.side)&&fin(order.price)&&order.price>0&&fin(order.size)&&order.size>0
}
export function verifiedLimitOrder(subject,response){
 const raw=response?.order?.order
 if(response?.status!=='order'||response.order.status!=='open'||!raw||raw.oid!==subject.oid||raw.coin!==subject.coin||raw.side!==subject.side||raw.orderType!=='Limit'||raw.isTrigger!==false||raw.isPositionTpsl!==false||typeof raw.reduceOnly!=='boolean'||!Array.isArray(raw.children)||raw.children.length||!['Gtc','Alo'].includes(raw.tif))throw Error('order_changed')
 const order={...subject,price:Number(raw.limitPx),size:Number(raw.sz),reduceOnly:raw.reduceOnly,tif:raw.tif,cloid:raw.cloid??null}
 if(!amendableLimitOrder(order)||order.price!==subject.price||order.size!==subject.size||order.reduceOnly!==subject.reduceOnly||(subject.tif&&order.tif!==subject.tif)||(subject.cloid&&order.cloid!==subject.cloid))throw Error('order_changed')
 return order
}
export function planModify({order,asset,price,size}){
 if(!amendableLimitOrder(order)||!ADDR.test(order.account??'')||!['Gtc','Alo'].includes(order.tif)||typeof order.reduceOnly!=='boolean')throw Error('order_changed')
 needAsset(asset,order.coin,order.dex??'')
 const px=exactLimitPrice(price,asset.szDecimals),sz=formatSize(size,asset.szDecimals)
 if(Number(sz)!==size)throw Error('invalid_size')
 if(!order.reduceOnly&&Number(px)*Number(sz)<MIN_NOTIONAL)throw Error('notional_too_small')
 if(price===order.price&&size===order.size)return null
 const sub=order.name!==null&&order.name!==undefined
 return {action:{type:'modify',oid:order.oid,order:{a:asset.index,b:order.side==='B',p:px,s:sz,r:order.reduceOnly,t:{limit:{tif:order.tif}},...(order.cloid?{c:order.cloid}:{})}},vaultAddress:sub?order.account:undefined,originalOrder:order,
 summary:{kind:'modify',account:order.account,subAccount:sub,coin:order.coin,oid:order.oid,side:order.side==='B'?'long':'short',oldPrice:order.price,oldSize:order.size,limitPrice:px,size:sz,notional:Number(px)*Number(sz),tif:order.tif,reduceOnly:order.reduceOnly}}
}
export function planCancel({orders,assets}){
 if(!Array.isArray(orders)||!orders.length||orders.length>20)throw Error('invalid_orders')
 const account=orders[0].account
 const cancels=orders.map(o=>{
  const asset=assets[o.coin]
  if(o.account!==account)throw Error('mixed_accounts')
  needAsset(asset,o.coin,o.dex??'')
  if(!Number.isSafeInteger(o.oid)||o.oid<0)throw Error('asset_unavailable')
  return {a:asset.index,o:o.oid}
 })
 const first=orders[0]
 return {action:{type:'cancel',cancels},vaultAddress:first.name!==null&&first.name!==undefined?account:undefined,
  summary:{kind:'cancel',account,subAccount:first.name!==null&&first.name!==undefined,count:cancels.length,coins:[...new Set(orders.map(o=>o.coin))]}}
}

// The exchange keeps slots for delisted coins. Do not filter before indexing.
// HIP-3 IDs use the original index from perpDexs (including its null first slot).
export function assetsFromMeta(meta,{dex='',dexIndex=0}={}){
 const out=Object.create(null)
 if(!Array.isArray(meta?.universe)||meta.universe.length>=10000||!Number.isSafeInteger(dexIndex)||(dex?dexIndex<1:dexIndex!==0))return out
 meta.universe.forEach((u,index)=>{
  if(isPerpTradeCoin(u?.name)&&perpDexOf(u.name)===dex&&Number.isInteger(u.szDecimals)&&u.szDecimals>=0&&u.szDecimals<=6&&!u.isDelisted){
   const id=dex?100000+dexIndex*10000+index:index
   if(Number.isSafeInteger(id))out[u.name]={index:id,szDecimals:u.szDecimals,maxLeverage:u.maxLeverage??null,...(u.onlyIsolated||['strictIsolated','noCross'].includes(u.marginMode)?{isolatedOnly:true}:{}),...(dex?{coin:u.name,dex}:{})}
  }
 })
 return out
}

// Leverage is an independent exchange action; no order or builder fee.
export function planLeverage({account,coin,asset,leverage,mode}){
 if(!account||!ADDR.test(account.address??''))throw Error('account_unavailable')
 needAsset(asset,coin)
 if(!Number.isSafeInteger(asset.maxLeverage)||!Number.isSafeInteger(leverage)||leverage<1||leverage>asset.maxLeverage)throw Error('invalid_leverage')
 if(!['cross','isolated'].includes(mode)||mode==='cross'&&asset.isolatedOnly)throw Error('invalid_margin_mode')
 return {action:{type:'updateLeverage',asset:asset.index,isCross:mode==='cross',leverage},vaultAddress:account.name!=null?account.address:undefined}
}
export async function executeLeverage(intent,client,{confirmed}={}){
 if(confirmed!==true)throw Error('confirmation_required')
 const {asset,isCross,leverage}=intent.action
 const res=await client.updateLeverage({asset,isCross,leverage},intent.vaultAddress?{vaultAddress:intent.vaultAddress}:{})
 if(res?.status!=='ok')throw Error(typeof res?.response==='string'?res.response:'leverage_update_failed')
 return res
}
export function estimatedMargin(notional,leverage){
 return fin(notional)&&notional>=0&&fin(leverage)&&leverage>0?notional/leverage:null
}

// Human-checkable lines for the confirmation dialog. The caller renders them as text only.
export function describeIntent(intent,{builderFeePct=null}={}){
 const s=intent.summary,lines=[]
 lines.push(['account',s.account+(s.subAccount?' (sub-account)':'')])
 if(s.kind==='close'){
  lines.push(['market',s.coin],['position',s.side+' '+s.positionSize],['action','Reduce-only close '+s.size+' (IOC, limit '+s.limitPrice+', mark '+s.mark+', slippage '+(s.slippage*100).toFixed(1)+'%)'])
 }else if(s.kind==='tpsl'){
  lines.push(['market',s.coin],['position',s.side+' '+s.positionSize],['take profit',s.tp??'-'],['stop loss',s.sl??'-'],['note','Market trigger on the whole position; fills at the then-current market price'])
 }else if(s.kind==='open'){
  lines.push(['market',s.coin],['action',(s.side==='long'?'Open long ':'Open short ')+s.size+' (~$'+s.notional.toFixed(2)+', '+(s.orderMode==='limit'?'GTC, limit '+s.limitPrice+', mark '+s.mark:'IOC, limit '+s.limitPrice+', mark '+s.mark+', slippage '+(s.slippage*100).toFixed(1)+'%')+')'])
  if(s.leverage)lines.push(['leverage',s.leverage])
  if(s.tp||s.sl)lines.push(['take profit',s.tp??'-'],['stop loss',s.sl??'-'])
 }else if(s.kind==='cancel'){
  lines.push(['action','Cancel '+s.count+' open order(s): '+s.coins.join(', ')])
 }
 if(s.builder)lines.push(['builder fee',(builderFeePct??s.builder.f/10)+' bp to '+s.builder.b])
 return lines
}

// Executor: sends only an intent the caller has confirmed. `client` is an SDK ExchangeClient (or a test double).
export async function executeIntent(intent,client,{confirmed}){
 if(confirmed!==true)throw Error('confirmation_required')
 const a=intent.action,opts=intent.vaultAddress?{vaultAddress:intent.vaultAddress}:{}
 const res=a.type==='modify'?await client.modify({oid:a.oid,order:a.order},opts):a.type==='cancel'?await client.cancel({cancels:a.cancels},opts):await client.order({orders:a.orders,grouping:a.grouping,...(a.builder?{builder:a.builder}:{})},opts)
 return parseExchangeResult(res)
}
export async function executeProtectionReplacement(intent,client,{confirmed,recheck}={}){
 if(confirmed!==true||!intent.replacements?.length)throw Error('confirmation_required')
 const statuses=[]
 for(const order of intent.action.orders){
  const replacement=intent.replacements.find(r=>r.kind===order.t.trigger.tpsl)
  if(replacement){
   await recheck?.(replacement)
   const canceled=await executeIntent(replacement.cancel,client,{confirmed:true})
   if(!canceled.ok||!canceled.statuses.length||!canceled.statuses.every(x=>x==='success'))throw Error('protection_replace_incomplete')
  }
  const result=await executeIntent({...intent,action:{...intent.action,orders:[order]}},client,{confirmed:true})
  if(!result.ok||!result.statuses.length||!result.statuses.every(x=>x?.resting))throw Error('protection_replace_incomplete')
  statuses.push(...result.statuses)
 }
 return {ok:true,errors:[],statuses}
}
export function parseExchangeResult(res){
 if(res?.status!=='ok')return {ok:false,errors:[String(res?.response??'unknown_error').slice(0,200)],statuses:[]}
 const statuses=res.response?.data?.statuses??[]
 const errors=statuses.filter(s=>s&&typeof s==='object'&&'error' in s).map(s=>String(s.error).slice(0,200))
 return {ok:errors.length===0,errors,statuses}
}

// A builder can only be attached when the builder account is funded (>= 100 USDC perps) and the user approved it.
export const BUILDER_MIN_EQUITY=100
export function builderUsable({builderEquity,approvedMax,builder}){
 if(!builder)return {use:false,reason:'disabled'}
 if(!(builderEquity>=BUILDER_MIN_EQUITY))return {use:false,reason:'builder_unfunded'}
 return {use:true,needsApproval:!(Number(approvedMax)>=builder.f)}
}

// The exchange's side-specific maximum size already incorporates the selected
// account's current margin and leverage. Never use total equity as buying power.
export function tradeCapacity(raw,{account,coin,slippage=0.01}){
 const number=x=>(typeof x==='number'||typeof x==='string'&&x.trim()!=='')?Number(x):NaN
 if(!raw||typeof raw.user!=='string'||raw.user.toLowerCase()!==account?.toLowerCase()||raw.coin!==coin||!Array.isArray(raw.maxTradeSzs)||raw.maxTradeSzs.length!==2||!Array.isArray(raw.availableToTrade)||raw.availableToTrade.length!==2)throw Error('capacity_unavailable')
 const mark=number(raw.markPx),lev=number(raw.leverage?.value),sizes=raw.maxTradeSzs.map(number),available=raw.availableToTrade.map(number)
 if(!(mark>0&&Number.isFinite(mark)&&lev>0&&Number.isFinite(lev)&&slippage>=.001&&slippage<=.1)||!['cross','isolated'].includes(raw.leverage?.type)||![...sizes,...available].every(n=>Number.isFinite(n)&&n>=0))throw Error('capacity_unavailable')
 // Reserve price movement up to the configured slippage and 0.2% for fees.
 // Round down the UI ceiling; check the planned size again before sending.
 const buffer=1+slippage+(perpDexOf(coin)? .005 : .002)
 const max=sizes.map((sz,i)=>Math.floor(Math.min(sz*mark,available[i]*lev)/buffer*100)/100)
 return {account,coin,mark,leverage:lev,leverageType:raw.leverage.type,sizes,available,max,buffer}
}
export function limitOpenMax(cap,price){
 if(!cap||!fin(price)||price<=0)return [0,0]
 return cap.max.map((max,i)=>Math.floor(Math.min(max,cap.sizes[i]*price,max*cap.buffer*price/Math.max(cap.mark,price))*100)/100)
}
export function checkOpenCapacity(cap,side,notional,intent=null){
 const i=side==='long'?0:side==='short'?1:-1
 if(i<0||!cap||!Number.isFinite(notional)||notional<MIN_NOTIONAL||!Number.isFinite(cap.max[i]))throw Error('capacity_unavailable')
 if(notional>(intent?.summary.orderMode==='limit'?limitOpenMax(cap,Number(intent.summary.limitPrice))[i]:cap.max[i])||intent&&(Number(intent.summary.size)>cap.sizes[i]||Number(intent.summary.size)*Math.max(cap.mark,Number(intent.summary.limitPrice))>cap.max[i]*cap.buffer+1e-8))throw Error('insufficient_balance')
 return cap.max[i]
}
