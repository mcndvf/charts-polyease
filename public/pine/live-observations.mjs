// Bounded in-page session. Only actual received candle revisions become events.
// Hyperliquid's T is the scheduled end, NOT an exchange finality flag.
const fields=['open','high','low','close','volume']
const copy=r=>({timestamp:r.timestamp,...Object.fromEntries(fields.map(k=>[k,r[k]]))})
export function createLiveObservationSession(rows,{symbol,timeframe,interval,now=Date.now(),libraries=[],tickSize}){
 const first=rows.at(-1)
 if(!first||first.timestamp>now||first.timestamp+interval<=now||first.provisional)throw Error('Wait for an observed forming native candle')
 const warm=rows.slice(0,-1).slice(-1999)
 if(!warm.length||warm.at(-1).timestamp+interval!==first.timestamp||warm.some((r,i)=>i&&r.timestamp!==warm[i-1].timestamp+interval))throw Error('Continuous closed warmup required')
 const data={datasetId:symbol+':live:'+now,source:'Browser WebSocket observed candle revisions; not complete tick history',symbol,timeframe,...(libraries.length?{libraries}:{}),...(tickSize===undefined?{}:{tickSize}),rows:warm.map(copy),updates:[]}
 let stopped=null
 return {
  get stopped(){return stopped},get count(){return data.updates.length},
  stop(reason){stopped??=reason;return false},
  append(row,observedAt,confirmed=false){
   if(stopped)return false
   if(!Number.isSafeInteger(observedAt)||!Number.isSafeInteger(row.timestamp)||!fields.every(k=>Number.isFinite(row[k]))||row.low>Math.min(row.open,row.close)||row.high<Math.max(row.open,row.close,row.low)||row.volume<0||row.timestamp>observedAt||confirmed!==(observedAt>=row.timestamp+interval)||row.provisional)return this.stop('No explicit usable candle confirmation')
   const prior=data.updates.at(-1)
   if(prior&&(observedAt<prior.observedAt||row.timestamp<prior.timestamp))return this.stop('Late or reordered candle revision')
   if(prior&&row.timestamp===prior.timestamp){
    if(prior.confirmed||row.open!==prior.open||row.high<prior.high||row.low>prior.low||row.volume<prior.volume)return this.stop('Conflicting candle revision')
    if(!confirmed&&fields.every(k=>row[k]===prior[k]))return false
   }else if(prior?row.timestamp!==prior.timestamp+interval||!prior.confirmed:row.timestamp!==first.timestamp)return this.stop('Missing confirmed close; session stopped without fabricating ticks')
   if(data.updates.length>=2048)return this.stop('Recorded update limit reached')
   const r=copy(row)
   if(prior&&row.timestamp===prior.timestamp)data.rows[data.rows.length-1]=r
   else {if(data.rows.length>=2000)return this.stop('Recorded bar limit reached');data.rows.push(r)}
   data.updates.push({...r,observedAt,confirmed})
   if(new TextEncoder().encode(JSON.stringify(data)).length>524288){data.updates.pop();return this.stop('Recorded data byte limit reached')}
   return true
  },
  dataset(){if(stopped||!data.updates.length)throw Error(stopped??'Waiting for first observed WebSocket update');return JSON.stringify(data)}
 }
}
