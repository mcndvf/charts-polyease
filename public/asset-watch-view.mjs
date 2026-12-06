export function normalizeWatchView(raw){
 return {sort:['default','symbol','change','volume','funding','oi'].includes(raw?.sort)?raw.sort:'default',group:raw?.group===true,columns:['volume','funding','oi'].filter(k=>(Array.isArray(raw?.columns)?raw.columns:['volume']).includes(k))}
}
export function watchViewRows(coins,read,settings){
 const opts=normalizeWatchView(settings),rows=coins.map((coin,index)=>({coin,index,entry:read(coin)}))
 const value=r=>opts.sort==='change'?r.entry.change24h:opts.sort==='volume'?r.entry.volume:opts.sort==='funding'?r.entry.funding:opts.sort==='oi'?r.entry.openInterest:null
 rows.sort((a,b)=>{
  if(opts.group&&a.entry.category!==b.entry.category)return String(a.entry.category).localeCompare(String(b.entry.category))
  if(opts.sort==='symbol')return a.coin.localeCompare(b.coin)
  const x=value(a),y=value(b)
  if(Number.isFinite(x)&&Number.isFinite(y))return y-x||a.index-b.index
  if(Number.isFinite(x)!==Number.isFinite(y))return Number.isFinite(x)?-1:1
  return a.index-b.index
 })
 return rows
}
