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
export function formatSize(sz,szDecimals){
 if(!fin(sz)||sz<=0||!Number.isInteger(szDecimals)||szDecimals<0||szDecimals>8)throw Error('invalid_size')
 const f=10**szDecimals,v=Math.floor(sz*f+1e-9)/f
 if(v<=0)throw Error('invalid_size')
 let s=v.toFixed(szDecimals);if(s.includes('.'))s=s.replace(/0+$/,'').replace(/\.$/,'')
 return s
}

function need(asset,position){
 if(!asset||!Number.isSafeInteger(asset.index)||asset.index<0||!Number.isInteger(asset.szDecimals))throw Error('asset_unavailable')
 if(!position||!fin(position.size)||position.size===0)throw Error('no_position')
 if(position.dex)throw Error('dex_unsupported') // HIP-3 markets are read-only here
}
const meta=(kind,position,asset,extra)=>({kind,account:position.account,subAccount:position.name!==null&&position.name!==undefined,coin:position.coin,side:position.size>0?'long':'short',positionSize:Math.abs(position.size),...extra})

// Reduce-only IOC at a bounded price around the mark: a "market" close with explicit slippage protection.
export function planClose({position,asset,mark,fraction=1,slippage=0.03,builder=null}){
 need(asset,position)
 if(!fin(mark)||mark<=0)throw Error('mark_unavailable')
 if(!(fraction>0&&fraction<=1))throw Error('invalid_fraction')
 if(!(slippage>0&&slippage<=0.1))throw Error('invalid_slippage')
 const long=position.size>0,size=formatSize(Math.abs(position.size)*fraction,asset.szDecimals)
 const limit=formatPrice(long?mark*(1-slippage):mark*(1+slippage),asset.szDecimals)
 const action={type:'order',orders:[{a:asset.index,b:!long,p:limit,s:size,r:true,t:{limit:{tif:'Ioc'}}}],grouping:'na',...(builder?{builder}:{})}
 return {action,vaultAddress:position.name!==null&&position.name!==undefined?position.account:undefined,
  summary:meta('close',position,asset,{size,limitPrice:limit,mark,slippage,builder})}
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

export function planCancel({orders,assets}){
 if(!Array.isArray(orders)||!orders.length||orders.length>20)throw Error('invalid_orders')
 const account=orders[0].account
 const cancels=orders.map(o=>{
  const asset=assets[o.coin]
  if(o.account!==account)throw Error('mixed_accounts')
  if(o.dex)throw Error('dex_unsupported')
  if(!asset||!Number.isSafeInteger(asset.index)||!Number.isSafeInteger(o.oid))throw Error('asset_unavailable')
  return {a:asset.index,o:o.oid}
 })
 const first=orders[0]
 return {action:{type:'cancel',cancels},vaultAddress:first.name!==null&&first.name!==undefined?account:undefined,
  summary:{kind:'cancel',account,subAccount:first.name!==null&&first.name!==undefined,count:cancels.length,coins:[...new Set(orders.map(o=>o.coin))]}}
}

// Perp universe -> coin => {index, szDecimals, maxLeverage}; only the first (core) dex.
export function assetsFromMeta(meta){
 const out={}
 if(!Array.isArray(meta?.universe))return out
 meta.universe.forEach((u,index)=>{if(typeof u?.name==='string'&&Number.isInteger(u.szDecimals)&&!u.isDelisted)out[u.name]={index,szDecimals:u.szDecimals,maxLeverage:u.maxLeverage??null}})
 return out
}

// Human-checkable lines for the confirmation dialog. The caller renders them as text only.
export function describeIntent(intent,{builderFeePct=null}={}){
 const s=intent.summary,lines=[]
 lines.push(['account',s.account+(s.subAccount?' (sub-account)':'')])
 if(s.kind==='close'){
  lines.push(['market',s.coin],['position',s.side+' '+s.positionSize],['action','Reduce-only close '+s.size+' (IOC, limit '+s.limitPrice+', mark '+s.mark+', slippage '+(s.slippage*100).toFixed(1)+'%)'])
 }else if(s.kind==='tpsl'){
  lines.push(['market',s.coin],['position',s.side+' '+s.positionSize],['take profit',s.tp??'-'],['stop loss',s.sl??'-'],['note','Market trigger on the whole position; fills at the then-current market price'])
 }else if(s.kind==='cancel'){
  lines.push(['action','Cancel '+s.count+' open order(s): '+s.coins.join(', ')])
 }
 if(s.builder)lines.push(['builder fee',(builderFeePct??s.builder.f/10)+' bp to '+s.builder.b+' (requires one-time approval)'])
 return lines
}

// Executor: sends only an intent the caller has confirmed. `client` is an SDK ExchangeClient (or a test double).
export async function executeIntent(intent,client,{confirmed}){
 if(confirmed!==true)throw Error('confirmation_required')
 const a=intent.action,opts=intent.vaultAddress?{vaultAddress:intent.vaultAddress}:{}
 const res=a.type==='cancel'?await client.cancel({cancels:a.cancels},opts):await client.order({orders:a.orders,grouping:a.grouping,...(a.builder?{builder:a.builder}:{})},opts)
 return parseExchangeResult(res)
}
export function parseExchangeResult(res){
 if(res?.status!=='ok')return {ok:false,errors:[String(res?.response??'unknown_error').slice(0,200)],statuses:[]}
 const statuses=res.response?.data?.statuses??[]
 const errors=statuses.filter(s=>s&&typeof s==='object'&&'error' in s).map(s=>String(s.error).slice(0,200))
 return {ok:errors.length===0,errors,statuses}
}
