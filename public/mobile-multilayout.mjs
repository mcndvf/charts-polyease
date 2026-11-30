// Presentation only: never change the shared workspace geometry or pane settings.
export const mobileViews=Object.freeze(['auto','fit','scroll','tabs','custom'])
export function mobileLayout(count,preference='auto',landscape=false){
 const view=count===1?'fit':mobileViews.includes(preference)&&preference!=='auto'?preference:'fit'
 const overview=count>1&&view==='fit'
 const columns=count===2?(landscape?2:1):count===3?2:count<=8?2:3
 return {view,overview,columns,rows:count===3?2:Math.ceil(count/columns),scroll:overview&&count>4,main:overview&&count===3}
}
export function previewCandles(rows,limit=30){
 const data=rows.slice(-limit).filter(r=>[r.open,r.high,r.low,r.close].every(Number.isFinite)&&r.high>=r.low)
 if(!data.length)return []
 const lo=Math.min(...data.map(r=>r.low)),hi=Math.max(...data.map(r=>r.high)),range=hi-lo||Math.max(Math.abs(hi)*.00001,1e-10)
 const y=v=>6+48*(hi-v)/range
 return data.map((r,i)=>({x:5+(i+.5)*150/data.length,w:Math.max(1,100/data.length),high:y(r.high),low:y(r.low),top:Math.min(y(r.open),y(r.close)),height:Math.max(.8,Math.abs(y(r.open)-y(r.close))),up:r.close>=r.open}))
}
