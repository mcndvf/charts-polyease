import {defaultGeometry} from '../multilayout.mjs'
export const MAX_RESEARCH_PANES=16
const addressPattern=/^0x[0-9a-f]{40}$/i
// A position is a Hyperliquid perpetual market, retaining the HIP-3 namespace.
const marketPattern=/^(?:[A-Za-z0-9_-]{1,32}:)?[A-Za-z0-9_.-]{1,40}$/
export function rankedPositionMarkets(positions){
 const totals=new Map()
 for(const p of Array.isArray(positions)?positions:[]){
  if(!marketPattern.test(p?.coin??'')||!Number.isFinite(p.size)||p.size===0||!Number.isFinite(p.notional))continue
  totals.set(p.coin,(totals.get(p.coin)??0)+Math.abs(p.notional))
 }
 return [...totals].sort((a,b)=>b[1]-a[1]||(a[0]<b[0]?-1:a[0]>b[0]?1:0)).map(([coin])=>coin)
}
export function positionResearchLink(address,markets){
 if(!addressPattern.test(address??'')||!markets.length)return null
 return '/?'+new URLSearchParams({research_wallet:address.toLowerCase(),research_positions:markets.slice(0,MAX_RESEARCH_PANES).join(',')})
}
export function readPositionResearch(search){
 const q=new URLSearchParams(search),address=q.get('research_wallet'),raw=q.get('research_positions')
 if(!addressPattern.test(address??'')||!raw)return null
 const coins=raw.split(',')
 if(coins.length>MAX_RESEARCH_PANES||new Set(coins).size!==coins.length||coins.some(c=>!marketPattern.test(c)))return null
 // An exit alert may mark one of the opened markets as closed by the leader.
 const closed=q.get('leader_closed')
 return {address:address.toLowerCase(),coins,...(closed&&coins.includes(closed)?{closed}:{})}
}
export function applyPositionResearch(state,research,createPane){
 if(!research?.coins?.length)return false
 // This is a temporary research workspace, not the user's saved chart layout.
 state.panes=research.coins.map(coin=>({...createPane(),coin,period:'1h',syncGroup:'none'}))
 state.layout=state.panes.length
 state.layoutGeometry={...defaultGeometry(state.layout),view:'auto'}
 return true
}
