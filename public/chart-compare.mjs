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
