// Private read-only actual exchange verification. No customer-facing redistribution.
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {createHistoryStore} from '../../services/data/history-store.mjs'
import {createHistoryArchive,nativeHistoryAvailable,historyRange} from '../../public/history-archive.mjs'
import {createBinanceClient} from '../../public/binance-market.mjs'
import {normalizeHistory,summarizeBars} from '../../public/market.mjs'
import {executeWorkspacePine} from '../../public/workspace-pine.mjs'
import {runMitIndicator} from '../../public/pine/mit-worker.mjs'
import {runResinHistory} from '../../services/pine/resin-runner.bundle.mjs'
const ms=60000,now=Date.now(),spec={coin:'BINANCE:SPOT:BTCUSDT',period:'1m'}
const dir=mkdtempSync(join(tmpdir(),'m4-live-history-'))
let calls=0
const binance=createBinanceClient({fetcher:async(...args)=>{calls++;return fetch(...args)}})
const db=join(dir,'history.sqlite')
let store=createHistoryStore(db)
try{
 let archive=createHistoryArchive({store,now:()=>now,canFetch:nativeHistoryAvailable,fetchPage:(s,a,b)=>binance.request(s.coin,s.period,a,b)})
 const q=historyRange(spec,now,20000),start=performance.now()
 const first=await archive.get(spec,q.start,q.end),firstMs=performance.now()-start,firstCalls=calls
 assert.equal(first.rows.length,20000);assert.deepEqual(first.missing,[]);assert.ok(firstCalls>0)
 store.close();store=createHistoryStore(db)
 archive=createHistoryArchive({store,now:()=>now,canFetch:nativeHistoryAvailable,fetchPage:()=>{throw Error('Unexpected upstream call on hit')}})
 const hitStart=performance.now(),second=await archive.get(spec,q.start,q.end),hitMs=performance.now()-hitStart
 assert.deepEqual(second.rows,first.rows);assert.equal(second.upstream,0);assert.equal(calls,firstCalls)
 if(process.env.M4_CAPTURE_PATH)writeFileSync(process.env.M4_CAPTURE_PATH,JSON.stringify(first.rows),{mode:0o600});
 const rows=normalizeHistory(first.rows,spec).rows;assert.equal(summarizeBars(rows,ms).length,0)
 console.log(JSON.stringify({market:spec.coin,period:spec.period,realRows:rows.length,firstCalls,firstMs:Math.round(firstMs),cachedCalls:0,cachedMs:Math.round(hitMs),first:new Date(rows[0].timestamp).toISOString(),last:new Date(rows.at(-1).timestamp).toISOString()}))
 const setting={name:'20k SMA',source:'//@version=6\nindicator("20k SMA")\nplot(ta.sma(close,20))',input:'raw',placement:'main',historyDepth:20000}
 for(const mode of ['indicator','resin-history']){
  const t=performance.now(),r=await executeWorkspacePine({...setting,mode},rows,{symbol:'BINANCE:SPOT:BTCUSDT:TRADE',interval:ms,now},mode==='indicator'?runMitIndicator:runResinHistory)
  assert.equal(r.result.execution,'passed',r.result.error);assert.equal(r.input.count,20000);assert.equal(r.result.plots[0].points.length,20000)
  console.log(JSON.stringify({mode,execution:r.result.execution,rows:r.input.count,elapsedMs:Math.round(performance.now()-t)}))
 }
 const hl={coin:'BTC',period:'1m'},range=historyRange(hl,now,20000)
 let hlCalls=0
 archive=createHistoryArchive({store,now:()=>now,canFetch:nativeHistoryAvailable,fetchPage:async(s,a,b)=>{
  hlCalls++;const r=await fetch('https://api.hyperliquid.xyz/info',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({type:'candleSnapshot',req:{coin:s.coin,interval:s.period,startTime:a,endTime:b}}),signal:AbortSignal.timeout(15000)});if(!r.ok)throw Error('HL HTTP '+r.status);return r.json()
 }})
 const h=await archive.get(hl,range.start,range.end);assert.ok(h.rows.length>0&&h.rows.length<=5000);assert.ok(h.missing.length)
 console.log(JSON.stringify({market:'Hyperliquid BTC',actualRows:h.rows.length,requested:20000,upstream:hlCalls,missing:h.missing.reduce((n,g)=>n+(g.end-g.start+1)/ms,0)}))
 const h2=await archive.get(hl,range.start,range.end);console.log(JSON.stringify({market:'Hyperliquid BTC repeat',rows:h2.rows.length,newRequests:hlCalls-1}))
}finally{store.close();rmSync(dir,{recursive:true,force:true})}
