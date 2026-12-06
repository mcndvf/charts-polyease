// Presentation only: never change the shared workspace geometry or pane settings.
export const mobileViews=Object.freeze(['auto','fit','scroll','tabs','custom'])
export function mobileLayout(count,preference='auto',landscape=false){
 const view=count===1?'fit':mobileViews.includes(preference)&&preference!=='auto'?preference:'fit'
 const dual=landscape&&count===2&&view==='fit'
 const overview=count>1&&view==='fit'&&!dual
 const columns=count===1?1:landscape?(count===2||count===4?2:count<=6?3:4):count===2?1:count<=8?2:3
 const main=overview&&count===3&&!landscape
 const rows=main?2:Math.ceil(count/columns)
 return {view,overview,columns,rows,scroll:overview&&(landscape?count>8:count>4),main,dual}
}
export function previewCandles(rows,limit=30){
 const data=rows.slice(-limit).filter(r=>[r.open,r.high,r.low,r.close].every(Number.isFinite)&&r.high>=r.low)
 if(!data.length)return []
 const lo=Math.min(...data.map(r=>r.low)),hi=Math.max(...data.map(r=>r.high)),range=hi-lo||Math.max(Math.abs(hi)*.00001,1e-10)
 const y=v=>6+48*(hi-v)/range
 return data.map((r,i)=>({x:5+(i+.5)*150/data.length,w:Math.max(1,100/data.length),high:y(r.high),low:y(r.low),top:Math.min(y(r.open),y(r.close)),height:Math.max(.8,Math.abs(y(r.open)-y(r.close))),up:r.close>=r.open}))
}

// Only background recovery for a completely hidden, ordinary candle pane
// can be deferred. Preview cards are visible and complex data stays live.
export function deferMobileRecovery({mobile,hidden,active,ordinary,background}){
 return !!(mobile&&hidden&&!active&&ordinary&&background)
}
export function displayedWorkspacePanes(panes,layout){
 return panes.slice(0,Math.max(0,layout))
}

// Cold hidden ordinary tabs need no history until the user opens them.
// Keep previews, visible panes, and complex indicator contexts eager.
export function deferMobileInitialHistory({mobile,hidden,active,ordinary,hasHistory}){
 return !!(mobile&&hidden&&!active&&ordinary&&!hasHistory)
}
