import {intervals,seedCoins} from './market.mjs'
const key=Symbol.for('charts.first-chart-read.v1')
// Prefetch only an unambiguous ordinary chart. Deep links, wallet restore
// handoffs, custom periods and expanded Pine history keep their normal path.
export function initialChartSpec({search='',hash='',hidden=false,storage,session}={}){
 if(hash||hidden)return null
 try{
  if(storage?.getItem('charts.market.explicitDisconnect')==='1'||session?.getItem('charts.leader.follow.resume.v1'))return null
  const saved=JSON.parse(storage?.getItem('charts-v1')||'null')
  const base=saved?saved.panes?.[0]:{coin:'BTC',period:'1h'}
  const q=new URLSearchParams(search)
  if([...q.keys()].some(k=>!['coin','period'].includes(k))||q.getAll('coin').length>1||q.getAll('period').length>1)return null
  const pane=base&&{...base,coin:q.get('coin')??base.coin,period:q.get('period')??base.period}
  if(!pane||!seedCoins.includes(pane.coin)||!intervals[pane.period]||pane.period==='1w'||pane.customMinutes||pane.pine?.length)return null
  return {coin:pane.coin,period:pane.period}
 }catch{return null}
}
export function createFirstChartRead({now=Date.now}={}){
 let entry=null,claimed=false
 return {
  start(spec,read){
   if(!spec||claimed||entry)return
   const end=now(),interval=intervals[spec.period]
   if(!interval)return
   const request={type:'candleSnapshot',req:{coin:spec.coin,interval:spec.period,startTime:end-500*interval,endTime:end}}
   const promise=Promise.resolve().then(()=>read(request))
   promise.catch(()=>{})
   entry={spec,end,promise}
  },
  take(spec,{eligible=true}={}){
   claimed=true
   const current=entry
   entry=null
   if(!current||!eligible||current.spec.coin!==spec.coin||current.spec.period!==spec.period)return null
   const t=now(),interval=intervals[spec.period]
   if(t-current.end>=15000||t<current.end||Math.floor(t/interval)!==Math.floor(current.end/interval))return null
   return current.promise
  }
 }
}
export function firstChartRead(){return globalThis[key]??=(createFirstChartRead())}
