import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {createHistoryArchive,historyRange,historyKey,nativeHistoryAvailable,browserHistoryStore} from '../public/history-archive.mjs'
import {createHistoryClient} from '../public/history-client.mjs'
import {createHistoryStore} from '../services/data/history-store.mjs'
import {createHistoryServer} from '../services/data/history-server.mjs'
import {normalizeHistory} from '../public/market.mjs'
import {executeWorkspacePine} from '../public/workspace-pine.mjs'
import {runMitIndicator} from '../public/pine/mit-worker.mjs'
import {runResinHistory} from '../services/pine/resin-runner.bundle.mjs'
const ms=60000,now0=Date.UTC(2026,10,27,12),spec={coin:'BINANCE:SPOT:BTCUSDT',period:'1m'}
const rows=(s,a,b)=>Array.from({length:(b-a+1)/ms},(_,i)=>({s:s.coin,i:s.period,t:a+i*ms,T:a+(i+1)*ms-1,o:'100',h:'102',l:'99',c:'101',v:'1'}))
test('20k closed candles, shared persistent cache across callers and restart; only missing increment fetched',async t=>{
 let now=now0,calls=[]
 const dir=mkdtempSync(join(tmpdir(),'m4-history-'));t.after(()=>rmSync(dir,{recursive:true,force:true}))
 const db=join(dir,'history.sqlite')
 let store=createHistoryStore(db)
 const fetchPage=async(s,a,b)=>{calls.push([s.coin,a,b]);return rows(s,a,b)}
 let archive=createHistoryArchive({store,fetchPage,now:()=>now})
 const q=historyRange(spec,now,20000),batch=await Promise.all(Array.from({length:10},()=>archive.get(spec,q.start,q.end)))
 assert.equal(calls.length,4);assert.equal(batch[0].rows.length,20000)
 for(const result of batch.slice(1)){assert.equal(result.upstream,0);assert.equal(result.cacheRows,20000)}
 store.close();store=createHistoryStore(db);archive=createHistoryArchive({store,fetchPage,now:()=>now})
 assert.equal((await archive.get(spec,q.start,q.end)).upstream,0);assert.equal(calls.length,4)
 now+=ms;const next=historyRange(spec,now,20000),r=await archive.get(spec,next.start,next.end)
 assert.equal(r.rows.length,20000);assert.equal(r.cacheRows,19999);assert.equal(r.upstream,1);assert.equal(calls.at(-1)[2]-calls.at(-1)[1]+1,ms)
 assert.equal(store.count(),20001);store.close()
})
test('series identity, no fabricated older Hyperliquid bars, missing ranges remain explicit',async()=>{
 const store=createHistoryStore(':memory:'),coin={coin:'BTC',period:'1m'},q=historyRange(coin,now0,20000)
 const calls=[],a=createHistoryArchive({store,now:()=>now0,canFetch:nativeHistoryAvailable,fetchPage:async(s,x,y)=>{calls.push([x,y]);return rows(s,Math.max(x,now0-4999*ms),y)}})
 const r=await a.get(coin,q.start,q.end);assert.equal(r.rows.length,4999);assert.equal(calls.length,1);assert.equal(r.missing[0].end-r.missing[0].start+1,15001*ms)
 assert.notEqual(historyKey(coin),historyKey(spec));assert.notEqual(historyKey(coin),historyKey({...coin,period:'5m'}));store.close()
})
test('reject wrong-market, future, duplicates and unconfirmed data; no writes',async()=>{
 const store=createHistoryStore(':memory:'),q=historyRange(spec,now0,500)
 for(const mutate of [a=>[{...a[0],s:'ETH'}],a=>[a[0],a[0]],a=>[{...a[0],t:now0,T:now0+ms-1}],a=>[{...a[0],confirmed:false}]]){
  const a=createHistoryArchive({store,now:()=>now0,fetchPage:async(s,x,y)=>mutate(rows(s,x,y))});await assert.rejects(a.get(spec,q.start,q.end));assert.equal(store.count(),0)
 }store.close()
})
test('unauthorized public source returns 403 without fetching; local fallback caches',async()=>{
 let calls=0
 const h=createHistoryServer({database:':memory:',enabled:true,now:()=>now0,fetcher:async()=>{calls++;throw Error('unexpected')}})
 await new Promise(r=>h.server.listen(0,'127.0.0.1',r))
 try{
  const q=historyRange(spec,now0,500),url='http://127.0.0.1:'+h.server.address().port+'/history/api/candles?'+new URLSearchParams({coin:spec.coin,period:spec.period,start:q.start,end:q.end})
  assert.equal((await fetch(url)).status,403);assert.equal(calls,0);assert.equal(h.store.count(),0)
 }finally{await new Promise(r=>h.server.close(r));h.close()}
 let api=0,sharedRequests=0
 const c=createHistoryClient({store:browserHistoryStore({indexedDB:null}),now:()=>now0,fetcher:async()=>{sharedRequests++;return new Response('',{status:403})},fetchPage:async(s,a,b)=>{api++;return rows(s,a,b)}})
 assert.equal((await c.get(spec,20000)).length,20000);assert.equal(api,4)
 assert.equal((await c.get(spec,20000)).length,20000);assert.equal(api,4);assert.equal(sharedRequests,0)
})
test('20k workspace historical execution: MIT, strategy, Resin; old lab import cap remains',async()=>{
 const q=historyRange(spec,now0,20000),data=normalizeHistory(rows(spec,q.start,q.end),spec).rows
 const base={name:'M4',input:'raw',placement:'main',historyDepth:20000}
 for(const [mode,source] of [['indicator','//@version=6\nindicator("SMA")\nplot(ta.sma(close,20))'],['strategy','//@version=5\nstrategy("S")\nif ta.crossover(close,ta.sma(close,10))\n    strategy.entry("L",strategy.long,qty=1)\nif ta.crossunder(close,ta.sma(close,10))\n    strategy.close("L")'],['resin-history','//@version=6\nindicator("SMA")\nplot(ta.sma(close,20))']]){
  const start=performance.now(),r=await executeWorkspacePine({...base,mode,source},data,{symbol:'BINANCE:SPOT:BTCUSDT:TRADE',interval:ms,now:now0},mode==='resin-history'?runResinHistory:runMitIndicator)
  console.log('20k',mode,r.result.execution,r.result.error??'',Math.round(performance.now()-start)+'ms')
  assert.equal(r.input.count,20000);assert.equal(r.result.execution,'passed',r.result.error);assert.equal(r.result.data.rows,20000)
  if(mode!=='strategy')assert.equal(r.result.plots[0].points.length,20000)
 }
})
test('shared HTTP singleflight serves independent clients without repeated upstream; transient busy is not direct bypass',async()=>{
 let calls=0
 const coin={coin:'BTC',period:'1m'},q=historyRange(coin,now0,500)
 const h=createHistoryServer({database:':memory:',enabled:true,entitled:c=>c==='BTC',now:()=>now0,fetcher:async(_,opts)=>{calls++;const r=JSON.parse(opts.body).req;await new Promise(r=>setTimeout(r,30));return Response.json(rows({coin:r.coin,period:r.interval},r.startTime,r.endTime))}})
 await new Promise(r=>h.server.listen(0,'127.0.0.1',r))
 try{
  const url='http://127.0.0.1:'+h.server.address().port+'/history/api/candles?'+new URLSearchParams({coin:coin.coin,period:coin.period,start:q.start,end:q.end})
  const batch=await Promise.all(Array.from({length:12},async()=>{const r=await fetch(url);assert.equal(r.status,200);return r.json()}))
  assert.equal(calls,1);assert.ok(batch.every(x=>x.rows.length===500))
  const after=await (await fetch(url)).json();assert.equal(after.upstream,0);assert.equal(calls,1)
 }finally{await new Promise(r=>h.server.close(r));h.close()}
 const client=createHistoryClient({store:browserHistoryStore({indexedDB:null}),now:()=>now0,entitled:()=>true,fetcher:async()=>new Response('',{status:503}),fetchPage:async()=>{throw Error('direct bypass should not occur')}})
 await assert.rejects(()=>client.get(spec,500),/Shared historical data temporarily unavailable/)
})

test('active 1000-bar archive fallback retains chart priority under saturated non-trade background admission',async()=>{
 const {createInfoBudget,createInfoRotator,DIRECT_INFO}=await import('../public/market-transport.mjs')
 const budget=createInfoBudget({now:()=>now0})
 for(let i=0;i<41;i++)assert.ok((await budget.reserve(20)).id)
 for(let i=0;i<5;i++)assert.ok((await budget.reserve(20,'position')).id)
 let calls=0
 const rotator=createInfoRotator({now:()=>now0,budget,fetcher:async(_,opts)=>{calls++;const r=JSON.parse(opts.body).req;return Response.json(rows({coin:r.coin,period:r.interval},r.startTime,r.endTime))}})
 const client=createHistoryClient({store:browserHistoryStore({indexedDB:null}),now:()=>now0,entitled:()=>false,fetchPage:async(s,a,b)=>{
  const r=await rotator.request(DIRECT_INFO,{method:'POST',body:JSON.stringify({type:'candleSnapshot',req:{coin:s.coin,interval:s.period,startTime:a,endTime:b}})},{priority:s.priority??false})
  if(!r.ok)throw Object.assign(Error('history admission denied'),{status:r.status});return r.json()
 }})
 const coin={coin:'BTC',period:'1m'}
 await assert.rejects(()=>client.get(coin,1000),{status:429});assert.equal(calls,0)
 const actual=await client.get({...coin,priority:'chart'},1000);assert.equal(actual.length,1000);assert.equal(calls,1)
 assert.ok((await budget.reserve(40,'capacity')).id);assert.ok((await budget.reserve(100,true)).id);assert.equal((await budget.reserve(4,true)).id,undefined)
})

test('one browser history client shares exact concurrent HTTP reads, not later or different ranges',async()=>{
 const coin={coin:'BTC',period:'1m'},calls=[]
 const client=createHistoryClient({store:browserHistoryStore({indexedDB:null}),now:()=>now0,entitled:()=>true,fetcher:async url=>{
  calls.push(url);const p=new URL(url,'https://local.invalid').searchParams
  await new Promise(r=>setTimeout(r,5));return Response.json({rows:rows({coin:p.get('coin'),period:p.get('period')},Number(p.get('start')),Number(p.get('end')))})
 },fetchPage:async()=>{throw Error('unexpected fallback')}})
 const values=await Promise.all(Array.from({length:8},()=>client.get(coin,500)))
 assert.equal(calls.length,1);assert.ok(values.every(x=>x.length===500));assert.deepEqual(values[0],values[7]);assert.notEqual(values[0],values[7])
 values[0][0].c='999';assert.notEqual(values[7][0].c,'999')
 await Promise.all([client.get(coin,500),client.get(coin,1000),client.get({...coin,coin:'ETH'},500)])
 assert.equal(calls.length,4)
})
