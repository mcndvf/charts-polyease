// Read-only, bounded live-source acceptance. An independent witness stays
// connected while the consumer connection and worker are deliberately lost.
// Only witness-recorded exact observations may be supplied during recovery.
// This does not infer missing ticks from OHLC or claim exchange-wide replay.
import WebSocket from 'ws'
import assert from 'node:assert/strict'
import {mkdtemp,rm,writeFile} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {normalizeTrades} from '../../public/pro/market.mjs'
import {normalizeHistory} from '../../public/market.mjs'
import {createTradeTickSession} from '../../public/pine/trade-tick-session.mjs'
import {openObservedJournal} from '../../services/pine/observed-journal.mjs'
import {openResinObservedRuntime} from '../../services/pine/resin-runner.bundle.mjs'
const coin='ETH',M=60000,base=Date.now(),spec={coin,period:'1m'}
const out=process.argv[2]
if(!out?.startsWith('/tmp/')||!out.endsWith('.json'))throw Error('Explicit /tmp evidence path required')
async function history(startTime,endTime){
 const response=await fetch('https://api.hyperliquid.xyz/info',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({type:'candleSnapshot',req:{coin,interval:'1m',startTime,endTime}}),signal:AbortSignal.timeout(10000)})
 if(!response.ok)throw Error('Snapshot HTTP '+response.status)
 const {rows,rejected,duplicates}=normalizeHistory(await response.json(),spec)
 if(rejected||duplicates)throw Error('Invalid direct history')
 return {rows,observedAt:Date.now()}
}
const h=await history(base-8*M,base)
const session=createTradeTickSession(h.rows,{symbol:coin,timeframe:'1',interval:M,closeSnapshot:async timestamp=>{const r=await history(timestamp,timestamp+M-1);const row=r.rows.find(x=>x.timestamp===timestamp);if(!row)throw Error('Missing closed snapshot');return {row,observedAt:r.observedAt}}})
const dir=await mkdtemp(join(tmpdir(),'pe-pine-live-recover-')),path=join(dir,'journal.sqlite')
const source='//@version=6\nindicator("Exact observed recovery")\nvar int a=0\nvarip int b=0\na+=1\nb+=1\nplot(a)\nplot(b)\nplot(ta.ema(close,3))\nplot(close)'
let witness,primary,journal,reference,done=false,disconnected=false,reconnected=false,seq=0,buffer=[],before=0,after=0,gap=0,last,first,confirmed=0,preMatches=0,postMatches=0,consumerSeen=new Set(),all=[],initial=null
let tail=Promise.resolve(),timer
let resolveDone,rejectDone
const finished=new Promise((resolve,reject)=>{resolveDone=resolve;rejectDone=reject})
const key=t=>t.tradeTime+':'+t.tradeId
function fail(e){if(!done){done=true;rejectDone(e)}}
function subscribe(onTrade,onOpen){
 const ws=new WebSocket('wss://api.hyperliquid.xyz/ws')
 ws.on('open',()=>{ws.send(JSON.stringify({method:'subscribe',subscription:{type:'trades',coin}}));onOpen?.()})
 ws.on('message',data=>{try{const x=JSON.parse(data);if(x.channel==='trades'&&!done){const now=Date.now(),trades=normalizeTrades(x.data,coin).map(t=>({...t,receivedAt:now})).sort((a,b)=>a.time-b.time||a.tid-b.tid);onTrade(trades)}}catch(e){fail(e)}})
 ws.on('error',e=>{if(!done)fail(e)})
 return ws
}
function consumer(trades){for(const t of trades)consumerSeen.add(t.time+':'+t.tid)}
function openConsumer(){return subscribe(consumer)}
async function processUpdates(trades){
 if(done)return
 if(!await session.feed(trades)){if(session.stopped)throw Error(session.stopped);return}
 const data=JSON.parse(session.dataset())
 if(!initial){
  first=data.updates[0]
  initial={source,dataset:JSON.stringify({...data,rows:data.rows.filter(x=>x.timestamp<first.timestamp).concat([{timestamp:first.timestamp,open:first.open,high:first.high,low:first.low,close:first.close,volume:first.volume}]),updates:[first]})}
  reference=await openResinObservedRuntime(initial);journal=await openObservedJournal(path,initial);assert.deepEqual(reference.initial,journal.initial)
  all.push(first)
 }
 for(const u of data.updates.slice(all.length)){
  all.push(u);seq++
  if(u.confirmed)confirmed++
  const expected=reference.push(u);last=expected
  if(!disconnected){
   assert.deepEqual(journal.push(seq,u),expected);before++
   if(u.evidence==='ws_trade'&&consumerSeen.has(key(u)))preMatches++
   if(before>=5&&preMatches>=1){
    disconnected=true;journal.close();journal=null;primary.close()
    console.log(JSON.stringify({stage:'actual consumer disconnected',seq,preMatches}))
   }
  }else if(!reconnected){
   buffer.push({seq,u,expected});gap++
   if(gap>=5){
    consumerSeen=new Set()
    primary=openConsumer()
    journal=await openObservedJournal(path)
    for(const b of buffer)assert.deepEqual(journal.push(b.seq,b.u),b.expected)
    buffer=[];reconnected=true
    console.log(JSON.stringify({stage:'checkpoint reopened; exact witness gap replayed',seq,gap}))
   }
  }else{
   assert.deepEqual(journal.push(seq,u),expected);after++
   if(u.evidence==='ws_trade'&&consumerSeen.has(key(u)))postMatches++
  }
  if(reconnected&&after>=5&&postMatches>=1&&confirmed>=1){
   const checkpoint=journal.checkpoint
   assert.equal(checkpoint.seq,seq)
   assert.throws(()=>journal.push(seq+2,u),/sequence gap/)
   assert.equal(journal.closed,true)
   journal=await openObservedJournal(path);assert.deepEqual(journal.checkpoint,checkpoint)
   const report={status:'PASS',source:'Hyperliquid independent live WebSocket trade witness plus direct elapsed candle snapshot',symbol:coin,recordedAt:new Date().toISOString(),observations:all.length,committed:seq,before,gap,after,preMatches,postMatches,confirmedCloses:confirmed,checkpoint,exactState:true,missingEventRejected:true,consumerDisconnected:true,limitations:'Controlled consumer disconnect/reconnect with continuously available independent witness; not recovery when the exchange events are unavailable or automatic public workspace reconnect.'}
   await writeFile(out,JSON.stringify({report,initial,events:all},null,2)+'\n')
   console.log('LIVE_EXACT_RECOVERY_PASS',JSON.stringify(report))
   done=true;resolveDone(report);return
  }
 }
}
try{
 primary=openConsumer()
 witness=subscribe(trades=>{tail=tail.then(()=>processUpdates(trades)).catch(fail)})
 timer=setTimeout(()=>fail(Error('Bounded live observation deadline')),200000)
 await finished
}catch(e){console.error(e);process.exitCode=1}
finally{done=true;clearTimeout(timer);witness?.close();primary?.close();journal?.close();reference?.close();await rm(dir,{recursive:true,force:true})}
