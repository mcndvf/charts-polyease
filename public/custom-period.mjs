import {t as uiText,tr as uiFormat} from "./i18n/runtime.mjs"
import {validBar} from './market.mjs'
export const validCustomMinutes=n=>Number.isInteger(n)&&n>=2&&n<=1440
// Local 24/7 UTC derived bars. Elapsed buckets must have every source minute;
// a current bucket is allowed only if its observed prefix is contiguous.
export function aggregateChartMinutes(rows,minutes,now=Date.now()){
 if(!validCustomMinutes(minutes))throw Error(uiText('自定义周期须为2–1440分钟'))
 const source=60000,interval=minutes*source,groups=new Map()
 let previous=-1
 for(const r of rows){
  if(!validBar(r)||r.timestamp%source||r.closeTime!==r.timestamp+source-1||r.timestamp<=previous)throw Error(uiText('无效或乱序的1分钟源K线'))
  previous=r.timestamp
  const t=Math.floor(r.timestamp/interval)*interval
  if(!groups.has(t))groups.set(t,[])
  groups.get(t).push(r)
 }
 const out=[],excluded=[]
 for(const [t,g] of groups){
  const elapsed=now>t+interval-1,contiguous=g.every((r,i)=>r.timestamp===t+i*source)
  if(!contiguous||elapsed&&g.length!==minutes||g.length>minutes){excluded.push({timestamp:t,observed:g.length,expected:minutes});continue}
  const r={timestamp:t,closeTime:t+interval-1,open:g[0].open,high:Math.max(...g.map(x=>x.high)),low:Math.min(...g.map(x=>x.low)),close:g.at(-1).close,volume:g.reduce((n,x)=>n+x.volume,0),sourceCount:g.length,expectedCount:minutes,provisional:!elapsed}
  if(g.every(x=>x.turnover!==undefined))r.turnover=g.reduce((n,x)=>n+x.turnover,0)
  if(!validBar(r))throw Error(uiText('自定义周期聚合值无效'))
  out.push(r)
 }
 return {rows:out,excluded,interval,source:'1m observed UTC trade bars'}
}
