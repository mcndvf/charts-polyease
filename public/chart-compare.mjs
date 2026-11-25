// Join only identical, actually observed UTC candle starts. No interpolation,
// zero-fill or reuse of a price from another trading session.
export function compareSeries(primary,secondary,{mode='return',anchor=null}={}){
 const lookup=new Map(secondary.map(row=>[row.timestamp,row]))
 const common=primary.find(row=>(anchor===null||row.timestamp===anchor)&&lookup.has(row.timestamp))
 if(!common)return {anchor:null,rows:primary.map(()=>({}))}
 const ref=lookup.get(common.timestamp)
 if(!(common.close>0&&ref.close>0))throw Error('Invalid comparison anchor')
 const rows=primary.map(row=>{
  const other=lookup.get(row.timestamp)
  if(!other||!(other.close>0))return {}
  return {value:mode==='return'?common.close*other.close/ref.close:other.close,raw:other.close}
 })
 return {anchor:{timestamp:common.timestamp,primary:common.close,secondary:ref.close},rows}
}
export function registerComparison(k,name){
 k.registerIndicator({name,shortName:'市场比较',series:'price',precision:6,figures:[{key:'value',title:'比较: ',type:'line'}],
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
 k.registerIndicator({name,shortName:'独立价格叠加',series:'normal',figures:[],calc:()=>[],
  draw:({ctx,kLineDataList,indicator,visibleRange,bounding,xAxis})=>{
   const opts=indicator.extendData??{},byTime=new Map((opts.rows??[]).map(r=>[r.timestamp,r.close]))
   const from=Math.max(0,Math.floor(visibleRange.from)),to=Math.min(kLineDataList.length,Math.ceil(visibleRange.to)),rows=kLineDataList.slice(from,to)
   const values=rows.map(r=>byTime.get(r.timestamp)),axis=independentAxis(values,bounding.height,{reverse:opts.reverse,log:opts.log})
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
