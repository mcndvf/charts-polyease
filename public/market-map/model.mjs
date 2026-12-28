// Market overview model. Display only: never feed these rows into order validation.
import {combinePerpCatalogs} from '../hl-catalog-batch.mjs'
import {readCatalog} from '../market-catalog.mjs'
export const MIN_VOLUME=1e6,PHONE_LIMIT=40
export const CATEGORIES=Object.freeze(['crypto','stock','index','etf','commodity','forex','other'])
export const CHANGE_STEPS=Object.freeze([.25,1,3,6])
const dexOf=name=>typeof name==='string'&&name.includes(':')?name.split(':',1)[0]:''
export function venuesOf(metas){
 return Array.isArray(metas)?[...new Set(metas.flatMap(m=>typeof m?.universe?.[0]?.name==='string'?[dexOf(m.universe[0].name)]:[]))]:[]
}
// A venue whose catalogue and prices do not line up is reported as missing; it is
// never matched by position to another venue or guessed from a bare ticker.
export function decodeMarkets(metas,snapshot,{now=Date.now}={}){
 const venues=venuesOf(metas),combined=combinePerpCatalogs(metas,snapshot,venues,{now}),byVenue=new Map(),missing=[]
 for(const dex of venues){
  if(!combined.has(dex)){missing.push(dex);continue}
  try{byVenue.set(dex,readCatalog(combined.get(dex),dex))}catch{missing.push(dex)}
 }
 return {byVenue,missing}
}
export const openInterestUsd=e=>Number.isFinite(e.openInterest)&&Number.isFinite(e.mark)?e.openInterest*e.mark:null
const usable=(e,min)=>e&&e.source!=='spot'&&Number.isFinite(e.change24h)&&Number.isFinite(e.volume)&&e.volume>=min&&e.mark>0
// The same underlying can trade on several HIP-3 venues. Draw the most active one and
// keep the others beside it. Unclassified tickers are never assumed to be the same asset.
export function selectMarkets(entries,{category='all',minVolume=MIN_VOLUME,limit=Infinity}={}){
 const rows=new Map()
 for(const e of [...entries].filter(e=>usable(e,minVolume)).sort((a,b)=>b.volume-a.volume)){
  const group=CATEGORIES.includes(e.category)?e.category:'other'
  if(category!=='all'&&group!==category)continue
  const key=group==='other'?e.coin:group+'|'+e.ticker,known=rows.get(key)
  if(known)known.alternates.push(e)
  else rows.set(key,{...e,category:group,alternates:[]})
 }
 return [...rows.values()].slice(0,limit)
}
// Square-root scaling: with raw volume one market fills almost half of the map.
export function tileWeight(e,size='volume'){
 const v=size==='oi'?openInterestUsd(e):e.volume
 return Number.isFinite(v)&&v>0?Math.sqrt(v):0
}
export function groupMarkets(rows,size='volume'){
 const groups=new Map()
 for(const e of rows){const weight=tileWeight(e,size);if(!weight)continue;if(!groups.has(e.category))groups.set(e.category,[]);groups.get(e.category).push({key:e.coin,weight})}
 return [...groups].map(([key,items])=>({key,items:items.sort((a,b)=>b.weight-a.weight),weight:items.reduce((n,x)=>n+x.weight,0)})).sort((a,b)=>b.weight-a.weight)
}
export function changeLevel(change){
 if(!Number.isFinite(change))return 0
 const level=CHANGE_STEPS.filter(step=>Math.abs(change)>=step).length
 return change<0?-level||0:level
}
export function breadth(rows){
 const out=[]
 for(const category of CATEGORIES){
  const list=rows.filter(e=>e.category===category);if(!list.length)continue
  out.push({category,up:list.filter(e=>e.change24h>0).length,down:list.filter(e=>e.change24h<0).length,total:list.length})
 }
 return out
}
export function sortMarkets(rows,sort='volume'){
 const value={volume:e=>e.volume,gainers:e=>e.change24h,losers:e=>-e.change24h,funding:e=>Number.isFinite(e.funding)?Math.abs(e.funding):-1}[sort]??(e=>e.volume)
 return [...rows].sort((a,b)=>value(b)-value(a)||b.volume-a.volume)
}
// Observed public-wallet positions, already aggregated per market by the wallet job.
// Anything malformed or older than two hours is unavailable rather than zero.
export const WALLET_MAX_AGE=7200000
export function readWalletMarkets(doc,now=Date.now()){
 const at=doc?.position_median_ms
 if(doc?.schema!=='charts.wallet-markets.v1'||!doc.markets||typeof doc.markets!=='object'||!Number.isSafeInteger(doc.universe)||!Number.isFinite(at)||at>now+60000||now-at>WALLET_MAX_AGE||!Number.isFinite(doc.generated_ms)||now-doc.generated_ms>1800000)return null
 const markets=new Map()
 for(const [coin,row] of Object.entries(doc.markets))if(Array.isArray(row)&&row.length===4&&row.every(n=>Number.isFinite(n)&&n>=0))markets.set(coin,{long:row[0],short:row[1],longUsd:row[2],shortUsd:row[3]})
 return {at,universe:doc.universe,markets}
}
const query=(base,values)=>base+'?'+new URLSearchParams(values)
export const chartLink=coin=>query('/',{symbol:coin})
// Opens the existing trading panel for this market. Side, amount and leverage are never
// passed in a link, and nothing is submitted without the user's own confirmation.
export const tradeLink=coin=>query('/',{symbol:coin,nav:'trade'})
export const walletLink=coin=>query('/wallet-research/',{market:coin})
