import WebSocket from 'ws'
import {normalizeTrades} from '../../public/pro/market.mjs'
import {normalizeHistory} from '../../public/market.mjs'
import {createTradeTickSession} from '../../public/pine/trade-tick-session.mjs'
import {runResinHistory} from '../../services/pine/resin-runner.bundle.mjs'
const coin='ETH',spec={coin,period:'1m'},M=60000,base=Date.now()
async function candles(startTime,endTime){
 const r=await fetch('https://api.hyperliquid.xyz/info',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({type:'candleSnapshot',req:{coin,interval:'1m',startTime,endTime}}),signal:AbortSignal.timeout(10000)})
 if(!r.ok)throw Error('snapshot HTTP '+r.status)
 const raw=await r.json(),observedAt=Date.now(),{rows,rejected,duplicates}=normalizeHistory(raw,spec)
 if(rejected||duplicates)throw Error('Invalid direct history')
 return {rows,observedAt}
}
const h=await candles(base-8*M,base)
const session=createTradeTickSession(h.rows,{symbol:coin,timeframe:'1',interval:M,closeSnapshot:async t=>{const r=await candles(t,t+M-1);const row=r.rows.find(x=>x.timestamp===t);if(!row)throw Error('Missing elapsed snapshot');return {row,observedAt:r.observedAt}}})
let done=false,received=0,ws=new WebSocket('wss://api.hyperliquid.xyz/ws'),timer
async function finish(reason){
 if(done)return;done=true;clearTimeout(timer);ws.close()
 console.log(JSON.stringify({reason,received,count:session.count,stopped:session.stopped}))
 if(session.count&&!session.stopped){const dataset=session.dataset(),d=JSON.parse(dataset),result=await runResinHistory({source:'//@version=6\nindicator("Live feed proof")\nvar int a=0\nvarip int b=0\na+=1\nb+=1\nplot(a)\nplot(b)\nplot(close)',dataset,mode:'resin-observed'});console.log(JSON.stringify({execution:result.execution,error:result.error,observedTrades:d.updates.filter(x=>x.evidence==='ws_trade').length,matchedCloses:d.updates.filter(x=>x.evidence==='elapsed_snapshot_match').length,first:d.updates[0]?.timestamp,last:d.updates.at(-1)?.timestamp,lastValues:result.observedReplay?.trace.at(-1)?.values}));if(reason!=='two reconciled closes'||result.execution!=='passed')process.exitCode=1}else process.exitCode=1
}
timer=setTimeout(()=>void finish('bounded observation deadline'),200000)
ws.on('open',()=>ws.send(JSON.stringify({method:'subscribe',subscription:{type:'trades',coin}})))
ws.on('message',buf=>{try{const x=JSON.parse(buf);if(done||x.channel!=='trades')return;const now=Date.now(),trades=normalizeTrades(x.data,coin).map(t=>({...t,receivedAt:now})).sort((a,b)=>a.time-b.time||a.tid-b.tid);received+=trades.length;void session.feed(trades).then(()=>{if(session.stopped)return finish('session stopped');if(session.count){const d=JSON.parse(session.dataset());if(d.updates.filter(x=>x.confirmed).length>=2)void finish('two reconciled closes')}})}catch(e){void finish(e.message)}})
ws.on('error',e=>void finish(e.message))
