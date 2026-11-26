// A recorded sequence of actual OHLCV revisions, not reconstructed ticks.
// The producer must provide observedAt and explicit confirmation evidence.
export function observedUpdates(updates,rows,interval,now=Date.now()){
 if(!Array.isArray(updates)||!updates.length||updates.length>2048)throw Error('Observed replay needs 1–2048 recorded updates')
 const groups=new Map(),index=new Map(rows.map((r,i)=>[r.openTime,i]))
 let previous=null,first=-1,lastIndex=-1,lastTradeTime=-1
 const trades=new Set()
 for(const u of updates){
  if(!u||Object.keys(u).some(k=>!['timestamp','observedAt','confirmed','open','high','low','close','volume','evidence','tradeTime','tradeId','receivedAt'].includes(k))||!Number.isSafeInteger(u.timestamp)||!Number.isSafeInteger(u.observedAt)||u.observedAt>now||u.evidence!==undefined&&!(u.evidence==='elapsed_snapshot_match'&&u.confirmed===true||u.evidence==='ws_trade'&&u.confirmed===false&&Number.isSafeInteger(u.tradeTime)&&u.tradeTime>=u.timestamp&&u.tradeTime<u.timestamp+interval&&Number.isSafeInteger(u.tradeId)&&u.tradeId>=0&&Number.isSafeInteger(u.receivedAt)&&u.receivedAt>=u.tradeTime&&u.receivedAt<=u.observedAt)||u.evidence!=='ws_trade'&&['tradeTime','tradeId','receivedAt'].some(k=>Object.hasOwn(u,k))||typeof u.confirmed!=='boolean'||![u.open,u.high,u.low,u.close,u.volume].every(Number.isFinite)||u.volume<0||u.high<Math.max(u.open,u.close,u.low)||u.low>Math.min(u.open,u.close)||u.observedAt<u.timestamp||u.confirmed!==(u.observedAt>=u.timestamp+interval))throw Error('Invalid observed update')
  if(u.evidence==='ws_trade'){
   const key=u.tradeTime+':'+u.tradeId
   if(trades.has(key)||u.tradeTime<lastTradeTime)throw Error('Duplicate or late trade observation')
   trades.add(key);lastTradeTime=u.tradeTime
  }
  const i=index.get(u.timestamp)
  if(i===undefined||u.open!==rows[i].open||previous&&u.observedAt<previous.observedAt)throw Error('Observed update identity/order mismatch')
  if(first===-1)first=i
  if(i!==lastIndex){
   if(lastIndex>=0&&(i!==lastIndex+1||!previous.confirmed))throw Error('Missing confirmed update or discontinuous observed sequence')
   groups.set(i,[]);lastIndex=i
  }else if(previous.confirmed||u.high<previous.high||u.low>previous.low||u.volume<previous.volume)throw Error('Invalid cumulative revision')
  groups.get(i).push({...u});previous=u
 }
 if(lastIndex!==rows.length-1)throw Error('Observed updates must cover the dataset suffix')
 for(const [i,group] of groups){
  const last=group.at(-1)
  if(['open','high','low','close','volume'].some(k=>last[k]!==rows[i][k]))throw Error('Final observed revision must match the supplied bar')
 }
 if(rows.slice(0,first).some(r=>r.openTime+interval>updates[0].observedAt))throw Error('Historical warmup was not closed before observation')
 return {first,groups,trace:[]}
}
