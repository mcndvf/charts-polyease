import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {createLocalHistory} from '../services/data/local-history.mjs'
import {createLocalCacheAlertSource} from '../services/v3/local-cache-source.mjs'
import {startV3Poll,attachV3Alerts} from '../services/v3/alerts.mjs'
import {DatabaseSync} from 'node:sqlite'
const M=60000,T=10*M,market=coin=>({symbol:coin,venue:'Hyperliquid',source:'Hyperliquid Info candleSnapshot (local)',currency:'USD',type:'CRYPTO_PERP',priceType:'TRADE',session:'24x7 UTC',adjustment:'none'})
const expression={op:'gt',left:{kind:'close',period:'1m'},right:{kind:'constant',value:10}},rule={evaluationMode:'confirmed',expression}
const bar=(i,close)=>({timestamp:i*M,closeTime:(i+1)*M-1,open:close,high:close,low:close,close,volume:1})
test('private SQLite archive supplies observed candles with true capture time and no external fallback',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'charts-cache-source-')),database=join(dir,'history.sqlite')
 let clock=T
 const history=createLocalHistory({database,now:()=>clock})
 const add=(coin,rows)=>history.add(JSON.stringify({schema:'charts.market_history.v1',market:market(coin),period:'1m',retrievedAt:clock,rows}))
 try{
  await add('BTC',Array.from({length:10},(_,i)=>bar(i,i+1)))
  await add('ETH',Array.from({length:10},(_,i)=>bar(i,i+20)))
  const source=createLocalCacheAlertSource({database,now:()=>clock})
  const entries=await source.loadUniverse()
  const btc=entries.find(e=>e.market.coin==='BTC')
  const eth=entries.find(e=>e.market.coin==='ETH')
  const loaded=await source.loader(btc,rule)
  assert.equal(loaded.bars['1m'].at(-1).availableAt,T)
  assert.equal(loaded.bars['1m'].at(-1).close,10)
  const joint=await source.loader(eth,{...rule,expression:{op:'gt',left:{kind:'close',period:'5m'},right:{kind:'close',period:'5m',market:'BTC'}}})
  assert.equal(joint.bars['5m'].at(-1).close,29)
  assert.equal(joint.references.BTC.bars['5m'].at(-1).close,10)
  assert.equal(joint.references.BTC.bars['5m'].at(-1).availableAt,T)
  await assert.rejects(source.loader(eth,{...rule,expression:{op:'gt',left:{kind:'funding',maxAge:1000},right:{kind:'constant',value:0}}}),/elapsed candle rules only/)
  clock=T+M;await source.loadUniverse()
  await assert.rejects(source.loader(btc,rule),/stale or missing/)
  await add('BTC',[bar(10,12)]);await source.loadUniverse()
  assert.equal((await source.loader(btc,rule)).bars['1m'].at(-1).availableAt,clock)
  await add('BTC',[bar(10,13)]);await source.loadUniverse()
  await assert.rejects(source.loader(btc,rule),/conflicting/)
 }finally{history.close();await rm(dir,{recursive:true,force:true})}
})
test('cache-only poller emits one event and never requests API or fires from stale data',async()=>{
 const db=new DatabaseSync(':memory:');db.exec('CREATE TABLE accounts(id INTEGER PRIMARY KEY);INSERT INTO accounts VALUES(1)')
 const store=attachV3Alerts(db);let clock=T,calls=0,close=10
 const source=createLocalCacheAlertSource({database:'test-private',now:()=>clock,read:async({asOf})=>{
  calls++;const r={...bar(asOf/M-1,close),availableAt:asOf,confirmed:true};return {coverage:{revisionConflicts:0},inputs:{bars:{'1m':[r]}}}
 }})
 const added=store.add(1,{rule,coins:['BTC']},T)
 store.setEnabled(1,added.id,true,T)
 assert.throws(()=>startV3Poll(store,{loadUniverse:source.loadUniverse}),/no implicit network fallback/)
 const poller=startV3Poll(store,{...source,now:()=>clock,interval:1000000,marketFetcher:()=>{throw Error('Unexpected network')}})
 try{
  await new Promise(r=>setImmediate(r))
  assert.equal(store.list(1).events.length,0)
  clock+=M;close=12;await poller.poll()
  assert.equal(store.list(1).events.length,1)
  await poller.poll();assert.equal(store.list(1).events.length,1);assert.equal(calls,3)
 }finally{poller.close();db.close()}
})

import {startMinuteCollector} from '../services/v3/minute-collector.mjs'
test('fast private collector collects each asset once per minute, retries missing close and never overlaps',async()=>{
 let clock=T,calls=[],complete=false
 const collector=startMinuteCollector({store:{},now:()=>clock,interval:1000000,retry:5000,collect:async(_s,coin)=>{
  calls.push(coin);const ok=coin!=='BTC'||complete
  return {last:ok?Math.floor(clock/M)*M-M:Math.floor(clock/M)*M-2*M,completeThrough:ok,captured:clock}
 },fetcher:()=>{throw Error('unexpected network')}})
 try{
  await new Promise(r=>setImmediate(r));assert.equal(calls.length,4)
  await collector.tick();assert.equal(calls.length,4)
  clock+=5000;complete=true;await collector.tick();assert.equal(calls.length,5);assert.equal(calls.at(-1),'BTC')
  clock=T+M;await collector.tick();assert.equal(calls.length,9)
 }finally{collector.close()}
})

import {createPrivateLiveState,readPrivateLive} from '../services/v3/private-live-source.mjs'
import {writeFile} from 'node:fs/promises'
test('private forming input expires and cannot become a confirmed candle',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'charts-forming-')),file=join(dir,'forming.json')
 let clock=T+1000
 const state=createPrivateLiveState({now:()=>clock})
 const raw=(close,volume)=>({s:'BTC',i:'1m',t:T,T:T+M-1,o:'10',h:String(Math.max(10,close)),l:'9',c:String(close),v:String(volume)})
 try{
  assert.equal(state.observe(raw(10,1)),false)
  state.connect();assert.equal(state.observe(raw(10,1)),true)
  assert.equal(state.observe(raw(12,2)),true)
  assert.equal(state.observe(raw(10,1)),false)
  await writeFile(file,JSON.stringify(state.snapshot()))
  const feed=await readPrivateLive(file,clock)
  assert.equal(feed.get('BTC|1m').close,12)
  assert.equal(feed.get('BTC|1m').confirmed,false)
  assert.equal(feed.get('BTC|1m').availableAt,clock)
  assert.equal((await readPrivateLive(file,clock+5000)).size,1)
  await assert.rejects(readPrivateLive(file,clock+5001),/stale/)
  clock=T+M;assert.equal(state.snapshot().rows.length,0)
  state.disconnect();await writeFile(file,JSON.stringify(state.snapshot()))
  await assert.rejects(readPrivateLive(file,clock),/disconnected/)
 }finally{await rm(dir,{recursive:true,force:true})}
})
test('private background provisional rules trigger once with frozen forming evidence and never reconstruct or run when capability is disabled',async()=>{
 const db=new DatabaseSync(':memory:');db.exec('CREATE TABLE accounts(id INTEGER PRIMARY KEY);INSERT INTO accounts VALUES(1)')
 let clock=T+1000,forming=9,disconnected=false
 const realtime={...rule,evaluationMode:'provisional'}
 assert.throws(()=>attachV3Alerts(db).add(1,{rule:realtime,coins:['BTC']},clock),/confirmed_only/)
 const store=attachV3Alerts(db,{allowProvisional:true})
 assert.throws(()=>store.add(1,{rule:realtime,coins:['BTC'],policy:{mode:'once-per-bar',period:'1m'}},clock),/once_per_bar/)
 const added=store.add(1,{rule:realtime,coins:['BTC']},clock)
 assert.equal(added.spec.evaluationMode,'provisional')
 store.setEnabled(1,added.id,true,clock)
 assert.equal(attachV3Alerts(db).active(clock).length,0)
 const source=createLocalCacheAlertSource({database:'fixture-private',now:()=>clock,read:async()=>({coverage:{revisionConflicts:0},inputs:{bars:{'1m':[{...bar(9,9),confirmed:true,availableAt:T}]}}}),readLive:async()=>{
  if(disconnected)throw Error('disconnected')
  return new Map([['BTC|1m',{...bar(10,forming),confirmed:false,availableAt:clock,source:'controlled forming observation'}]])
 }})
 const poller=startV3Poll(store,{...source,interval:1000000,now:()=>clock})
 try{
  await new Promise(r=>setImmediate(r));assert.equal(store.list(1).events.length,0)
  clock+=2000;forming=12;await poller.poll()
  const events=store.list(1).events;assert.equal(events.length,1)
  const e=store.event(1,events[0].id).evidence
  assert.equal(e.inputs.provisionalBars['1m'].confirmed,false)
  assert.equal(e.inputs.provisionalBars['1m'].close,12)
  assert.equal(e.rule.evaluationMode,'provisional')
  assert.equal(e.detectedAt-e.inputs.provisionalBars['1m'].availableAt,0)
  assert.equal(e.recovery,undefined)
  clock+=2000;await poller.poll();assert.equal(store.list(1).events.length,1)
  disconnected=true;clock+=2000;await poller.poll()
  assert.equal(store.list(1).events.length,1)
  assert.equal(store.list(1).rules[0].health[0].state,'degraded')
 }finally{poller.close();db.close()}
})

test('private collector waits for configured close settling interval without backdating or extra requests',async()=>{
 let clock=T+100,requests=[]
 const collector=startMinuteCollector({store:{},now:()=>clock,interval:1000000,settleMs:3000,collect:async(_s,coin)=>{
  requests.push({coin,clock})
  return {completeThrough:true,last:Math.floor(clock/M)*M-M,captured:clock}
 }})
 try{
  await new Promise(r=>setImmediate(r));assert.equal(requests.length,0)
  clock=T+2999;await collector.tick();assert.equal(requests.length,0)
  clock=T+3000;await collector.tick();assert.equal(requests.length,4)
  assert.ok(requests.every(r=>r.clock===T+3000))
  clock=T+7000;await collector.tick();assert.equal(requests.length,4)
  clock=T+M+100;await collector.tick();assert.equal(requests.length,4)
  clock=T+M+3000;await collector.tick();assert.equal(requests.length,8)
 }finally{collector.close()}
 assert.throws(()=>startMinuteCollector({store:{},settleMs:6000}),/Invalid collector cadence/)
})
