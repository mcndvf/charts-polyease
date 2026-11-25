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
export function registerComparison(k,name){
 k.registerIndicator({name,shortName:uiText('市场比较'),series:'price',precision:6,figures:[{key:'value',title:uiText('比较: '),type:'line'}],
  calc:(primary,indicator)=>compareSeries(primary,indicator.extendData?.rows??[],indicator.extendData??{}).rows})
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
   ctx.save();ctx.beginPath();ctx.rect(0,0,bounding.width,bounding.height);ctx.clip();ctx.strokeStyle=opts.color??'#f0ad4e';ctx.lineWidth=1.5;ctx.beginPath()
   let started=false
   for(let i=0;i<rows.length;i++){
    const y=axis.toPixel(values[i]);if(y===null){started=false;continue}
    const x=xAxis.convertToPixel(from+i);if(started)ctx.lineTo(x,y);else ctx.moveTo(x,y);started=true
   }
   ctx.stroke();ctx.restore();return true
  },createTooltipDataSource:()=>({name:'',calcParamsText:'',icons:[],values:[]})})
}
