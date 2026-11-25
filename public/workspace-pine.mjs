import {runInWorker} from './pine/client.mjs'
export const PINE_MODES=['indicator','strategy','advanced-strategy','alert-replay']
export function validPineSetting(s){
 return !!s&&typeof s==='object'&&!Array.isArray(s)&&Object.keys(s).every(k=>['name','source','mode','placement','input','tickSize'].includes(k))&&
 typeof s.name==='string'&&s.name.trim().length>0&&s.name.length<=64&&typeof s.source==='string'&&s.source.length>0&&s.source.length<=16384&&
 PINE_MODES.includes(s.mode)&&['main','separate'].includes(s.placement)&&['raw','displayed'].includes(s.input)&&
 (s.tickSize===undefined||Number.isFinite(s.tickSize)&&s.tickSize>=1e-8&&s.tickSize<=1e6)
}
const frames={60000:'1',300000:'5',900000:'15',1800000:'30',3600000:'60',14400000:'240',86400000:'1D'}
export function pineDataset(rows,{symbol,interval,input='raw',now=Date.now(),tickSize}){
 const timeframe=frames[interval];if(!timeframe)throw Error('现有 Pine 执行器不支持该周期；请选择 1/5/15/30/60/240 分钟或日线')
 const complete=rows.filter(r=>r.timestamp+interval<=now&&!r.provisional).slice(-2000)
 if(!complete.length)throw Error('尚无已结束蜡烛')
 // Never pass a discontinuous sequence as continuous indicator or strategy input.
 let start=0
 for(let i=1;i<complete.length;i++)if(complete[i].timestamp-complete[i-1].timestamp!==interval)start=i
 const suffix=complete.slice(start)
 const dataset=JSON.stringify({datasetId:symbol+':'+suffix[0].timestamp+':'+suffix.at(-1).timestamp,source:input==='raw'?'workspace observed OHLCV':'workspace displayed OHLCV',symbol,timeframe,...(tickSize===undefined?{}:{tickSize}),rows:suffix.map(({timestamp,open,high,low,close,volume})=>({timestamp,open,high,low,close,volume}))})
 return {dataset,count:suffix.length,excluded:complete.length-suffix.length,first:suffix[0].timestamp,last:suffix.at(-1).timestamp}
}
export function alignPinePlots(rows,plots){
 const maps=plots.map(p=>new Map(p.points.filter(x=>Number.isSafeInteger(x.timestamp)&&Number.isFinite(x.value)).map(x=>[x.timestamp,x.value])))
 return rows.map(r=>Object.fromEntries(maps.flatMap((m,i)=>m.has(r.timestamp)?[['p'+i,m.get(r.timestamp)]]:[])))
}
export async function executeWorkspacePine(setting,rows,context,run=runInWorker){
 if(!validPineSetting(setting))throw Error('Pine 参数无效')
 const input=pineDataset(rows,{...context,input:setting.input,tickSize:setting.tickSize})
 const result=await run({source:setting.source,dataset:input.dataset,mode:setting.mode})
 return {result,input:{count:input.count,excluded:input.excluded,first:input.first,last:input.last},dataset:input.dataset}
}
export function registerPinePlot(k,name,title,plots){
 k.registerIndicator({name,shortName:title,series:'normal',precision:6,figures:plots.map((p,i)=>({key:'p'+i,title:p.title+': ',type:'line'})),calc:rows=>alignPinePlots(rows,plots)})
}
