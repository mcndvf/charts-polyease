import {RETAINED_BAR_CAPACITY} from './runtime-limits.mjs'
// Bounded in-page session. Only actual received candle revisions become events.
// Hyperliquid's T is the scheduled end, NOT an exchange finality flag.
const fields=['open','high','low','close','volume']
const copy=r=>({timestamp:r.timestamp,...Object.fromEntries(fields.map(k=>[k,r[k]]))})
export function createLiveObservationSession(rows,{symbol,timeframe,interval,now=Date.now(),libraries=[],tickSize,source='Browser WebSocket observed candle revisions; not complete tick history'}){
 const first=rows.at(-1)
 if(!first||first.timestamp>now||first.timestamp+interval<=now||first.provisional)throw Error('Wait for an observed forming native candle')
 const warm=rows.slice(0,-1).slice(-1999)
 if(!warm.length||warm.at(-1).timestamp+interval!==first.timestamp||warm.some((r,i)=>i&&r.timestamp!==warm[i-1].timestamp+interval))throw Error('Continuous closed warmup required')
 const data={datasetId:symbol+':live:'+now,source,symbol,timeframe,...(libraries.length?{libraries}:{}),...(tickSize===undefined?{}:{tickSize}),rows:warm.map(copy),updates:[]}
 let stopped=null,skipped=0,acknowledged=0,last=null,retained=false,pendingBytes=0
 return {
  get stopped(){return stopped},get count(){return acknowledged+data.updates.length},get skipped(){return skipped},get last(){return last},
  get acknowledged(){return acknowledged},
  // After successful isolated execution, discard only acknowledged inputs.
  // The caller must persist exact events separately if recovery is required.
  acknowledge(count){
   if(stopped||!Number.isSafeInteger(count)||count<=acknowledged||count>this.count)throw Error("Invalid retained observation acknowledgement")
   retained=true;data.updates.splice(0,count-acknowledged);acknowledged=count
   pendingBytes=data.updates.reduce((sum,u)=>sum+new TextEncoder().encode(JSON.stringify(u)).length+1,0)
  },
  pending(){
   if(stopped||!retained)throw Error(stopped??"Retained observation not started")
   return {from:acknowledged,count:this.count,updates:data.updates.map(u=>({...u})),rows:data.rows.length,first:data.rows[0].timestamp,last:last.timestamp,forming:!last.confirmed}
  },
  noteSkipped(){skipped++;},
  reconcile(row,observedAt){
   const prior=last
   if(!prior||prior.confirmed||row.timestamp!==prior.timestamp||observedAt<row.timestamp+interval||fields.some(k=>row[k]!==prior[k]))return this.stop("Closed snapshot differs from observed revisions or is not elapsed")
   return this.append(row,observedAt,true,"elapsed_snapshot_match")
  },
  stop(reason){stopped??=reason;return false},
  append(row,observedAt,confirmed=false,evidence,provenance={}){
   if(stopped)return false
   if(!Number.isSafeInteger(observedAt)||!Number.isSafeInteger(row.timestamp)||!fields.every(k=>Number.isFinite(row[k]))||row.low>Math.min(row.open,row.close)||row.high<Math.max(row.open,row.close,row.low)||row.volume<0||row.timestamp>observedAt||confirmed!==(observedAt>=row.timestamp+interval)||row.provisional)return this.stop('No explicit usable candle confirmation')
   const prior=last
   if(prior&&(observedAt<prior.observedAt||row.timestamp<prior.timestamp))return this.stop('Late or reordered candle revision')
   if(prior&&row.timestamp===prior.timestamp){
    if(prior.confirmed||row.open!==prior.open||row.high<prior.high||row.low>prior.low||row.volume<prior.volume)return this.stop('Conflicting candle revision')
    if(!confirmed&&evidence!=='ws_trade'&&fields.every(k=>row[k]===prior[k]))return false
   }else if(prior?row.timestamp!==prior.timestamp+interval||!prior.confirmed:row.timestamp!==first.timestamp)return this.stop('Missing confirmed close; session stopped without fabricating ticks')
   if(data.updates.length>=2048)return this.stop(retained?'Unacknowledged update backlog limit reached':'Recorded update limit reached')
   const r=copy(row)
   if(prior&&row.timestamp===prior.timestamp)data.rows[data.rows.length-1]=r
   else {if(data.rows.length>=(retained?RETAINED_BAR_CAPACITY:2000))return this.stop('Recorded bar limit reached');data.rows.push(r)}
   const u={...r,observedAt,confirmed,...(evidence?{evidence}:{}),...provenance}
   data.updates.push(u)
   if(retained){pendingBytes+=new TextEncoder().encode(JSON.stringify(u)).length+1;if(pendingBytes>524288){data.updates.pop();return this.stop('Unacknowledged data byte limit reached')}}
   else if(new TextEncoder().encode(JSON.stringify(data)).length>524288){data.updates.pop();return this.stop('Recorded data byte limit reached')}
   last=u
   return true
  },
  dataset(){if(retained)throw Error('Retained observation uses acknowledged event cursor');if(stopped||!data.updates.length)throw Error(stopped??'Waiting for first observed WebSocket update');return JSON.stringify(data)}
 }
}
