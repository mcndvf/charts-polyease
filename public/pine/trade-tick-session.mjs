// Record actual exchange trades, not reconstructed OHLC ticks. Start at the
// next full native bar and reconcile every elapsed bar against a direct snapshot.
import {createLiveObservationSession} from './live-observations.mjs'
const scale=100000000n
function units(value){
 if(!Number.isFinite(value)||value<=0||value>=1e12)throw Error('Unsupported trade size')
 const fixed=value.toFixed(8)
 if(Number(fixed)!==value||value<=0)throw Error('Unsupported trade size precision')
 return BigInt(fixed.replace('.',''))
}
export function createTradeTickSession(rows,{symbol,timeframe,interval,now=Date.now,closeSnapshot,libraries=[],tickSize,source='Hyperliquid WebSocket individual trades; elapsed direct snapshot reconciliation'}){
 const created=now(),start=Math.floor(created/interval)*interval+interval
 const warm=rows.filter(r=>r.timestamp<start-interval&&!r.provisional).slice(-1998)
 if(!warm.length||warm.at(-1).timestamp!==start-2*interval||warm.some((r,i)=>i&&r.timestamp!==warm[i-1].timestamp+interval))throw Error('Continuous warmup required before next full trade bar')
 let recorder=null,stopped=null,pending=0,tail=Promise.resolve(),volume=0n,lastTrade=null,current=null
 const seen=new Map()
 const session={
  get stopped(){return stopped??recorder?.stopped??null},get count(){return recorder?.count??0},get skipped(){return 0},
  stop(reason){stopped??=reason;recorder?.stop(reason);return false},
  dataset(){if(this.stopped||!recorder)throw Error(this.stopped??'Waiting for first complete trade bar');return recorder.dataset()},
  acknowledge(count){if(!recorder||this.stopped)throw Error(this.stopped??"No trade recorder");return recorder.acknowledge(count)},
  pending(){if(!recorder||this.stopped)throw Error(this.stopped??"No trade recorder");return recorder.pending()},
  feed(trades,onUpdate=()=>{}){
   if(this.stopped)return Promise.resolve(false)
   if(pending+trades.length>2048)return Promise.resolve(this.stop('Trade backlog limit'))
   pending+=trades.length
   const work=async()=>{
    let changed=false
    for(const t of trades){
     if(this.stopped)break
     if(t.time<start)continue
     const key=String(t.time)+':'+String(t.tid),identity=JSON.stringify([t.price,t.size,t.side])
     if(seen.has(key)){if(seen.get(key)!==identity)this.stop('Conflicting trade identity');continue}
     if(!Number.isSafeInteger(t.time)||!Number.isSafeInteger(t.tid)||!Number.isSafeInteger(t.receivedAt)||t.receivedAt<t.time||t.receivedAt>now()||!Number.isFinite(t.price)||t.price<=0||!Number.isFinite(t.size)||t.size<=0||lastTrade&&t.time<lastTrade.time)throw Error('Invalid or late trade observation')
     const ts=Math.floor(t.time/interval)*interval
     if(!recorder){
      if(ts!==start)throw Error('First full trade bar was missed')
      const snapshot=await closeSnapshot(start-interval)
      if(this.stopped)break
      if(snapshot.row.timestamp!==start-interval||snapshot.observedAt<start)throw Error('Initial elapsed snapshot unavailable')
      const first={timestamp:ts,open:t.price,high:t.price,low:t.price,close:t.price,volume:t.size}
      recorder=createLiveObservationSession([...warm,snapshot.row,first],{symbol,timeframe,interval,now:now(),libraries,tickSize,source})
     }
     if(current&&ts!==current.timestamp){
      if(ts!==current.timestamp+interval)throw Error('Trade bar gap')
      const snapshot=await closeSnapshot(current.timestamp)
      if(this.stopped)break
      if(!recorder.reconcile(snapshot.row,snapshot.observedAt))throw Error(recorder.stopped)
      changed=true
      current=null
     }
     volume=(current?volume:0n)+units(t.size)
     const v=Number(String(volume/scale)+'.'+String(volume%scale).padStart(8,'0'))
     const row=current?{...current,high:Math.max(current.high,t.price),low:Math.min(current.low,t.price),close:t.price,volume:v}:{timestamp:ts,open:t.price,high:t.price,low:t.price,close:t.price,volume:v}
     const observedAt=now()
     if(!recorder.append(row,observedAt,false,'ws_trade',{tradeTime:t.time,tradeId:t.tid,receivedAt:t.receivedAt}))throw Error(recorder.stopped??'Trade observation not recorded')
     seen.set(key,identity);lastTrade=t;current=row;changed=true
    }
    if(changed&&!this.stopped)onUpdate()
    return changed&&!this.stopped
   }
   const job=tail.then(work).catch(e=>this.stop(e.message)).finally(()=>{pending-=trades.length})
   tail=job;return job
  }
 }
 return session
}
