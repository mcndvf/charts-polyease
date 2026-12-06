// Keep interactive trade capacity and degraded market polling bounded. Healthy
// WebSocket subscriptions and explicit trade verification are unchanged.
export function automaticCapacityDue({active,visible,opened,ready,elapsed}){
 return !!visible&&(!!opened||!!active&&(!!ready||elapsed>=2500))
}
// The active pane is refreshed every degraded tick; distribute other panes
// across four ticks instead of issuing an entire workspace every 15 seconds.
// Healthy stream subscriptions continue to include every displayed pane.
export function degradedRecoveryPanes(count,active,tick){
 if(!Number.isSafeInteger(count)||count<1)return []
 const indices=Array.from({length:count},(_,i)=>i).filter(i=>i!==active)
 return [...(active>=0&&active<count?[active]:[]),...indices.filter((_,i)=>i%4===tick%4)]
}
export function recoveryStart(feed,depth,interval,now){
 if(!feed?.rows?.length||feed.gaps?.length||feed.archiveDepth||depth>(feed.requestedDepth??500))return null
 const last=feed.rows.at(-1)?.timestamp
 return Number.isFinite(last)&&Number.isFinite(interval)&&interval>0&&last<=now&&last>=now-4999*interval?last:null
}
