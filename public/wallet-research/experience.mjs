export const finite=v=>typeof v==='number'&&Number.isFinite(v)
export function rankingValue(row,profiles,period,metric,delayResults={}){
 if(metric==='delay30'||metric==='delay5'){const r=delayResults[row.address];return r?.status==='available'?r[metric==='delay30'?'30s':'5m']?.return_pct:null}
 if(metric==='equity')return row.equity
 if(metric==='pnl'||metric==='roi')return row.periods?.[period]?.[metric]
 const p=profiles?.[row.address]?.portfolio?.data?.[period]
 return metric==='volume'?p?.volume:p?.drawdown_usd
}
export function rankWallets(rows,profiles,period='month',metric='pnl',direction=metric==='drawdown'?'asc':'desc',delayResults={}){
 return [...rows].sort((a,b)=>{
  const av=rankingValue(a,profiles,period,metric,delayResults),bv=rankingValue(b,profiles,period,metric,delayResults)
  if(!finite(av)||!finite(bv))return finite(av)?-1:finite(bv)?1:a.address.localeCompare(b.address)
  return (direction==='asc'?av-bv:bv-av)||a.address.localeCompare(b.address)
 })
}
export function geometry(rows,width,height,pad=0){
 const data=Array.isArray(rows)?rows.filter(r=>Array.isArray(r)&&finite(r[0])&&finite(r[1])).sort((a,b)=>a[0]-b[0]):[]
 if(data.length<2)return null
 let min=Math.min(...data.map(r=>r[1])),max=Math.max(...data.map(r=>r[1]))
 if(min===max){const delta=Math.max(Math.abs(min)*.01,1);min-=delta;max+=delta}
 const start=data[0][0],end=data.at(-1)[0];if(end<=start)return null
 return {data,min,max,start,end,points:data.map(([t,v])=>[pad+(t-start)/(end-start)*(width-2*pad),pad+(max-v)/(max-min)*(height-2*pad)])}
}
