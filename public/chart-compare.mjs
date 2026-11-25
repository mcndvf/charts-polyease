import {t as uiText,tr as uiFormat} from "./i18n/runtime.mjs"
// Join only identical, actually observed UTC candle starts. No interpolation,
// zero-fill or reuse of a price from another trading session.
// A cross-session comparison may opt into the last genuinely observed
// secondary close inside the primary bar's elapsed window. This is a
// within-window comparison, not simultaneous prices or forward fill.
export function matchComparisonRows(primary,secondary,alignment='exact'){
 if(alignment==='exact'){const lookup=new Map(secondary.map(row=>[row.timestamp,row]));return primary.map(row=>lookup.get(row.timestamp))}
 let i=0
 return primary.map(r=>{
  if(!Number.isSafeInteger(r.closeTime))return undefined
  let matched
  while(i<secondary.length&&secondary[i].closeTime<=r.closeTime){const other=secondary[i++];if(other.closeTime>=r.timestamp)matched=other}
  return matched
 })
}
export function compareSeries(primary,secondary,{mode='return',anchor=null,anchorPrices=null,alignment='exact'}={}){
 const matched=matchComparisonRows(primary,secondary,alignment)
 if(mode!=='return')return {anchor:null,rows:matched.map(other=>other&&other.close>0?{value:other.close,raw:other.close,...(alignment==='within'?{observedAt:other.closeTime}: {})}:{})}
 const index=primary.findIndex((row,i)=>(anchor===null||row.timestamp===anchor)&&matched[i]&&row.close>0&&matched[i].close>0)
 const common=index>=0?primary[index]:null,ref=index>=0?matched[index]:null
 const base=anchorPrices??(common?{timestamp:common.timestamp,primary:common.close,secondary:ref.close}:null)
 if(!base||!(base.primary>0&&base.secondary>0))return {anchor:null,rows:primary.map(()=>({}))}
 const rows=matched.map(other=>other&&other.close>0?{value:base.primary*other.close/base.secondary,raw:other.close,...(alignment==='within'?{observedAt:other.closeTime}: {})}:{})
 return {anchor:base,rows}
}
export const MAX_COMPARISONS=9
export const COMPARISON_COLORS=Object.freeze(['#e5a329','#648cf3','#13b6a0','#ad80e9','#ec729a','#42afd8','#d4c34d','#fa8a4f','#85b95d','#aab4c4'])
export function nextComparisonColor(used){return COMPARISON_COLORS.find(c=>!used.includes(c))??COMPARISON_COLORS[used.length%COMPARISON_COLORS.length]}
export const comparisonReturn=(price,base)=>Number.isFinite(price)&&price>0&&Number.isFinite(base)&&base>0?(price/base-1)*100:null
export function formatComparisonReturn(value,format='percentage'){return value===null||!Number.isFinite(value)?'—':format==='index'?(100+value).toFixed(2):(Math.abs(value)<.005?'0.00':(value>0?'+':'')+value.toFixed(2))+'%'}
// One closed, genuinely observed UTC anchor for the entire group. Frozen
// prices survive history eviction and later revisions; missing new assets do
// not silently rebase the existing group.
export function commonComparisonBase(primary,secondary,{primaryCoin,from=0,to=primary.length,anchor=null,prices=[],now=Date.now()}={}){
 const stored=new Map(prices.map(p=>[p.coin,p.price])),valid=r=>r&&Number.isFinite(r.close)&&r.close>0&&Number.isFinite(r.closeTime)&&r.closeTime<now&&!r.provisional
 const matched=secondary.map(c=>matchComparisonRows(primary,c.rows,c.alignment))
 const lookup=anchor===null?null:primary.findIndex(r=>r.timestamp===anchor)
 const coins=[primaryCoin,...secondary.map(c=>c.coin)]
 const at=i=>{const row=primary[i],timestamp=anchor??row?.timestamp;if(!Number.isSafeInteger(timestamp))return null
  const values=coins.map((coin,j)=>{const r=j===0?row:matched[j-1][i]??(anchor!==null&&secondary[j-1].alignment!=='within'?secondary[j-1].rows.find(r=>r.timestamp===anchor):null);return {coin,price:stored.get(coin)??(valid(r)?r.close:null)}})
  if(values.some(v=>!(v.price>0)))return null
  return {timestamp,primary:values[0].price,prices:values}
 }
 if(anchor!==null)return at(lookup)
 for(let i=Math.max(0,Math.floor(from));i<Math.min(primary.length,Math.ceil(to));i++){const b=at(i);if(b)return b}
 return null
}
export function comparisonTicks(ticks,base,format){return ticks.map(t=>({...t,text:formatComparisonReturn(comparisonReturn(Number(t.value),base),format)}))}
export function registerComparison(k,name){
 k.registerIndicator({name,shortName:uiText('市场比较'),series:'price',precision:6,figures:[{key:'value',title:uiText('比较: '),type:'line'}],
  calc:(primary,indicator)=>indicator.extendData?.groupPending?primary.map(()=>({})):compareSeries(primary,indicator.extendData?.rows??[],indicator.extendData??{}).rows,
  createTooltipDataSource:({indicator,crosshair})=>{const o=indicator.extendData??{},r=indicator.result?.[crosshair?.realDataIndex];return {name:o.group?'':indicator.shortName,calcParamsText:'',icons:[],values:o.group?[]:r?.raw!==undefined?[{title:uiText('比较: '),value:String(r.raw)}]:[]}}})
}

// Independent axes map visible secondary prices directly into the main plot,
// without feeding their extrema into the primary instrument's price range.
export function independentAxis(values,height,{reverse=false,log=false}={}){
 const valid=values.filter(x=>Number.isFinite(x)&&(!log||x>0))
 if(!valid.length||!(height>0))return null
 const transform=v=>log?Math.log(v):v,untransform=v=>log?Math.exp(v):v
 let lo=Math.min(...valid.map(transform)),hi=Math.max(...valid.map(transform))
 const pad=(hi-lo||Math.max(Math.abs(lo)*.01,.00000001))*.08;lo-=pad;hi+=pad
 const toPixel=v=>{if(!Number.isFinite(v)||log&&v<=0)return null;const ratio=(transform(v)-lo)/(hi-lo);return (reverse?ratio:1-ratio)*height}
 const fromPixel=y=>untransform(lo+(reverse?y/height:1-y/height)*(hi-lo))
 return {toPixel,fromPixel,ticks:Array.from({length:5},(_,i)=>({y:(i+.5)*height/5,value:fromPixel((i+.5)*height/5)}))}
}
export function registerIndependentComparison(k,name,updateAxis){
 k.registerIndicator({name,shortName:uiText('独立价格叠加'),series:'normal',figures:[],calc:()=>[],
  draw:({ctx,kLineDataList,indicator,visibleRange,bounding,xAxis})=>{
   const opts=indicator.extendData??{},matched=matchComparisonRows(kLineDataList,opts.rows??[],opts.alignment)
   const from=Math.max(0,Math.floor(visibleRange.from)),to=Math.min(kLineDataList.length,Math.ceil(visibleRange.to)),rows=kLineDataList.slice(from,to)
   const values=matched.slice(from,to).map(r=>r?.close),axis=independentAxis(values,bounding.height,{reverse:opts.reverse,log:opts.log})
   updateAxis(axis,bounding.height)
   if(!axis)return true
   ctx.save();ctx.beginPath();ctx.rect(0,0,bounding.width,bounding.height);ctx.clip();ctx.strokeStyle=opts.color??'#f0ad4e';ctx.lineWidth=opts.width??1.5;ctx.setLineDash(opts.lineType==='dashed'?[5,3]:[]);ctx.beginPath()
   let started=false
   for(let i=0;i<rows.length;i++){
    const y=axis.toPixel(values[i]);if(y===null){started=false;continue}
    const x=xAxis.convertToPixel(from+i);if(started)ctx.lineTo(x,y);else ctx.moveTo(x,y);started=true
   }
   ctx.stroke();ctx.restore();return true
  },createTooltipDataSource:()=>({name:'',calcParamsText:'',icons:[],values:[]})})
}
