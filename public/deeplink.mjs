// Deep links from alerts / trades into the chart workspace. Pure; shared by browser and node.
import {isLocale} from './i18n/locales.mjs'
import {readShareType,userShareUrl} from './share-link.mjs'
export const DEEPLINK_PERIODS=['1m','3m','5m','15m','30m','1h','2h','4h','8h','12h','1d','3d','1w','1M']
export const DEEPLINK_REFS=['alert','trade']
export const DEEPLINK_VIEWS=['trigger','live']
const COIN=/^[A-Za-z0-9_:.\-]{1,40}$/
const ID=/^[A-Za-z0-9_:.\-]{1,96}$/

// "HYPERLIQUID:PERP:BTC:USD:TRADE" -> "BTC"; plain coins pass through
export function coinFromIdentity(identity){
  if(typeof identity!=='string')return null
  if(/^BINANCE:(SPOT|PERP):[\p{L}\p{N}]{2,30}:TRADE$/u.test(identity))return identity.slice(0,-6).replace('BINANCE:PERP:','BINANCE:USDM:')
  if(/^BINANCE:(SPOT|USDM):[\p{L}\p{N}]{2,30}$/u.test(identity))return identity
  const perp=/^HYPERLIQUID:PERP:(.+):USD:TRADE$/i.exec(identity)
  const spot=/^HYPERLIQUID:SPOT:(.+):TRADE$/i.exec(identity)
  const coin=perp?.[1]??spot?.[1]??identity
  return (COIN.test(coin)||/^@\d{1,12}$/.test(coin)||coin==='PURR/USDC')?coin:null
}

export function buildDeepLink({coin,period,t,ref,id,view,base='/'}={}){
  const q=new URLSearchParams()
  const c=coinFromIdentity(coin)
  if(c)q.set('coin',c)
  if(DEEPLINK_PERIODS.includes(period))q.set('period',period)
  if(Number.isFinite(t)&&t>0)q.set('t',String(Math.trunc(t)))
  if(DEEPLINK_REFS.includes(ref))q.set('ref',ref)
  if(typeof id==='string'&&ID.test(id))q.set('id',id)
  if(DEEPLINK_VIEWS.includes(view))q.set('view',view)
  const s=q.toString()
  return s?`${base}?${s}`:base
}

export function parseDeepLink(search){
  const q=new URLSearchParams(typeof search==='string'?search:'')
  const coin=q.has('coin')?coinFromIdentity(q.get('coin')):null
  const period=DEEPLINK_PERIODS.includes(q.get('period'))?q.get('period'):null
  const raw=q.get('t'),tn=raw&&/^\d{1,15}$/.test(raw)?Number(raw):null
  const t=tn&&tn>=1e11&&tn<=4e12?tn:null
  const ref=DEEPLINK_REFS.includes(q.get('ref'))?q.get('ref'):null
  const id=q.get('id')&&ID.test(q.get('id'))?q.get('id'):null
  const view=DEEPLINK_VIEWS.includes(q.get('view'))?q.get('view'):(t?'trigger':null)
  if(!coin&&!period&&!t)return null
  return {coin,period,t,ref,id,view}
}

const PRESETS=Object.freeze({compare:[['BTC','1h'],['ETH','1h'],['SOL','1h'],['HYPE','1h']], '16-charts':['BTC','ETH','SOL','HYPE'].flatMap(coin=>['15m','1h','4h','1d'].map(period=>[coin,period]))})
export function readPublicPreset(search){
 const q=new URLSearchParams(search)
 const name=q.get('preset')
 return Object.hasOwn(PRESETS,name)?{name,panes:PRESETS[name].map(([coin,period])=>({coin,period}))}:null
}
export function applyPublicPreset(state,preset,createPane){
 if(!preset||!Object.hasOwn(PRESETS,preset.name))return false
 const rows=PRESETS[preset.name]
 while(state.panes.length<rows.length)state.panes.push(createPane())
 rows.forEach(([coin,period],i)=>{const p=state.panes[i];p.coin=coin;p.period=period;delete p.customMinutes;p.syncGroup='none'})
 state.layout=rows.length;delete state.layoutGeometry
 return true
}

// Wallet research opening links carry only a historical market and direction.
// Amount, leverage, account and any transaction authorization are never accepted from a URL.
export function buildWalletOpeningLink({wallet,coin,side,time,base='/'}={}){
 if(!/^0x[0-9a-f]{40}$/.test(wallet??'')||!['long','short'].includes(side)||!Number.isSafeInteger(time)||time<1e11||time>4e12||! /^[A-Za-z0-9_.-]+(?::[A-Za-z0-9_.-]+)?$/.test(coin??'')||coin.length>40)return null
 return buildDeepLink({coin,period:'5m',t:time,ref:'trade',view:'live',base})+'&wallet_open='+wallet+'&side='+side
}
export function parseWalletOpeningLink(search){
 const q=new URLSearchParams(search),link=parseDeepLink(search),wallet=q.get('wallet_open'),side=q.get('side')
 if(q.has('research_wallet')||q.getAll('coin').length!==1||q.getAll('wallet_open').length!==1||q.getAll('side').length!==1||link?.ref!=='trade'||!link.t||!buildWalletOpeningLink({wallet,coin:link.coin,side,time:link.t}))return null
 return {wallet,coin:link.coin,side,time:link.t}
}

export const WALLET_OPENING_RESUME_KEY='charts.wallet-opening.resume.v1'
export function walletOpeningResume(search,storage){
 const explicit=parseWalletOpeningLink(search)
 if(explicit)return explicit
 const q=new URLSearchParams(search)
 if([...q.keys()].some(k=>k!=='google_login'))return null
 try{return parseWalletOpeningLink(storage.getItem(WALLET_OPENING_RESUME_KEY)??'')}catch{return null}
}
export function rememberWalletOpening(storage,opening){
 try{if(opening){const url=buildWalletOpeningLink(opening);if(url)storage.setItem(WALLET_OPENING_RESUME_KEY,url.slice(1))}else storage.removeItem(WALLET_OPENING_RESUME_KEY)}catch{}
}
export function openingFillPrice(rows,opening){
 if(!Array.isArray(rows))return null
 const matches=rows.filter(r=>r?.coin===opening.coin&&Number(r.time)===opening.time&&Number(r.startPosition)===0&&r.startPosition!==null&&r.startPosition!==''&&r.dir===(opening.side==='long'?'Open Long':'Open Short')&&r.side===(opening.side==='long'?'B':'A'))
 const prices=[...new Set(matches.map(r=>Number(r.px)))]
 return prices.length===1&&Number.isFinite(prices[0])&&prices[0]>0?prices[0]:null
}

// Wallet-app handoff contains public reference identifiers only. Never carry
// a user account, quantity, equity, price, leverage, authorization or token.
const TRACKING_ADDRESS=/^0x[0-9a-f]{40}$/
const TRACKING_COIN=/^(?:[A-Za-z0-9_-]{1,32}:)?[A-Za-z0-9_.-]{1,40}$/
export function buildLeaderFollowLink({wallet,coins,coin,kind,source,oid,time,tid,base='/'}={}){
 if(!TRACKING_ADDRESS.test(wallet??'')||!TRACKING_COIN.test(coin??'')||!['position','order','protection','fill'].includes(kind))return null
 if(!Array.isArray(coins)||coins.some(c=>!TRACKING_COIN.test(c)))return null
 const markets=[...new Set([coin,...coins])].slice(0,16)
 const q=new URLSearchParams({research_wallet:wallet,research_positions:markets.join(','),follow_kind:kind,follow_coin:coin})
 if(kind!=='position'){
  if(!TRACKING_ADDRESS.test(source??''))return null
  q.set('follow_source',source)
  if(kind==='fill'){
   if(!Number.isSafeInteger(time)||time<1e11||time>4e12||!/^\d{1,24}$/.test(String(tid??'')))return null
   q.set('follow_time',String(time));q.set('follow_tid',String(tid))
  }else{
   if(!Number.isSafeInteger(oid)||oid<0)return null
   q.set('follow_oid',String(oid))
  }
 }
 return base+'?'+q
}
export function parseLeaderFollowLink(search){
 const q=new URLSearchParams(search),wallet=q.get('research_wallet'),coins=(q.get('research_positions')??'').split(','),kind=q.get('follow_kind'),coin=q.get('follow_coin')
 const expected=['research_wallet','research_positions','follow_kind','follow_coin',...(kind==='position'?[]:kind==='fill'?['follow_source','follow_time','follow_tid']:['follow_source','follow_oid'])]
 if(kind==='fill'){
  if(q.has('share')&&!readShareType(q)||q.has('app-lang')&&(q.getAll('app-lang').length!==1||!isLocale(q.get('app-lang'))))return null
  q.delete('share');q.delete('app-lang')
  if(!/^\d{12,13}$/.test(q.get('follow_time')??''))return null
 }
 if([...q.keys()].length!==expected.length||expected.some(k=>q.getAll(k).length!==1)||coins.length>16||new Set(coins).size!==coins.length||!coins.includes(coin))return null
 const result={wallet,coins,coin,kind,...(kind==='position'?{}:{source:q.get('follow_source')}),...(kind==='fill'?{time:Number(q.get('follow_time')),tid:q.get('follow_tid')}:['order','protection'].includes(kind)?{oid:Number(q.get('follow_oid'))}:{})}
 return buildLeaderFollowLink(result)?result:null
}

export function buildHistoricalFillLink({wallet,coin,time,tid,period='1h',locale,compose=false}={}){
 if(!TRACKING_ADDRESS.test(wallet??'')||!coinFromIdentity(coin)||coinFromIdentity(coin)!==coin||!Number.isSafeInteger(time)||time<1e11||time>4e12||!DEEPLINK_PERIODS.includes(period))return null
 if(tid!=null&&!(typeof tid==='string'&&/^\d{1,24}$/.test(tid)||Number.isSafeInteger(tid)&&tid>=0))return null
 const q=new URLSearchParams({research_wallet:wallet,coin,period,fill_time:String(time)})
 if(tid!=null)q.set('fill_tid',String(tid))
 if(isLocale(locale))q.set('app-lang',locale)
 return '/?'+q+(compose?'#share-fill':'')
}

// Historical links have no order/follow parameters. Official editorial links can
// carry the same bounded Telegram campaign metadata as the original post.
export function parseHistoricalFillLink(search){
 const q=new URLSearchParams(search)
 const fields=['research_wallet','coin','period','fill_time','fill_tid','app-lang','share']
 if(q.has('utm_source')){
  if(q.get('utm_source')!=='telegram'||q.get('utm_medium')!=='social'||q.get('utm_campaign')!=='wallet_activity'||!/^\d{8}_[a-f0-9]{12}$/.test(q.get('utm_content')??'')||q.has('share'))return null
  fields.push('utm_source','utm_medium','utm_campaign','utm_content')
 }
 if([...q.keys()].some(k=>!fields.includes(k)||q.getAll(k).length!==1)||!/^\d{12,13}$/.test(q.get('fill_time')??'')||q.has('share')&&readShareType(q)!=='fill'||q.has('app-lang')&&!isLocale(q.get('app-lang')))return null
 const ref={wallet:q.get('research_wallet'),coin:q.get('coin'),period:q.get('period'),time:Number(q.get('fill_time')),tid:q.get('fill_tid')}
 return buildHistoricalFillLink(ref)?ref:null
}

export function chartShareLink({coin,period,customMinutes,wallet,locale,fill}){
 if(fill&&fill.wallet===wallet&&fill.coin===coin){
  const path=buildHistoricalFillLink({...fill,period})
  if(path&&!customMinutes)return userShareUrl(path,'fill',locale)
 }
 const q=new URLSearchParams(buildDeepLink({coin,period}).split('?')[1])
 if(period==='1m'&&Number.isInteger(customMinutes)&&customMinutes>=2&&customMinutes<=1440)q.set('minutes',String(customMinutes))
 if(TRACKING_ADDRESS.test(wallet??'')){
  q.set('research_wallet',wallet)
  if(TRACKING_COIN.test(coin))q.set('research_positions',coin)
  return userShareUrl('/?'+q,'leader',locale)
 }
 return userShareUrl('/?'+q,'chart',locale)
}

export function sharedChartPeriod(search){
 const q=new URLSearchParams(search)
 if(!['chart','leader'].includes(readShareType(q))||!DEEPLINK_PERIODS.includes(q.get('period')))return null
 const minutes=q.get('minutes')
 return {period:q.get('period'),...(q.get('period')==='1m'&&/^\d{1,4}$/.test(minutes??'')&&Number(minutes)>=2&&Number(minutes)<=1440?{customMinutes:Number(minutes)}:{})}
}
