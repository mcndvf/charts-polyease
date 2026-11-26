import test from 'node:test'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {mkdtemp,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {attachV3Alerts,startV3Poll} from '../services/v3/alerts.mjs'
import {createLocalCacheAlertSource} from '../services/v3/local-cache-source.mjs'
import {evaluatePrivatePineAlert} from '../services/v3/pine-alert.mjs'
const M=60000,T=10*M
const expression={op:'pineAlert',period:'1m',lookback:3,title:'Up',source:'//@version=6\nindicator("Alert")\nalertcondition(close>ta.sma(close,2),"Up","Up candle")'}
const rule={id:'fixture',revision:1,evaluationMode:'confirmed',expression}
const policy={mode:'once-per-bar',period:'1m'}
const row=(i,close,availableAt=(i+1)*M)=>({timestamp:i*M,open:close,high:close,low:close,close,volume:1,confirmed:true,availableAt})
const inputs={bars:{'1m':[row(7,9),row(8,10),row(9,12)]}}
test('private worker uses selected alert, only latest elapsed bar, complete history and no future data',async()=>{
 const result=await evaluatePrivatePineAlert(rule,inputs,T)
 assert.equal(result.hit,true);assert.equal(result.evidence.barEnd,T)
 assert.equal(result.evidence.condition.title,'Up');assert.equal(result.evidence.lookback,3)
 const no=await evaluatePrivatePineAlert(rule,{bars:{'1m':[row(7,9),row(8,12),row(9,10),row(10,100)]}},T)
 assert.equal(no.hit,false)
 await assert.rejects(evaluatePrivatePineAlert(rule,{bars:{'1m':[row(7,9),row(9,12)]}},T),/complete contiguous/)
 await assert.rejects(evaluatePrivatePineAlert(rule,{bars:{'1m':[row(7,9),row(8,10),row(9,12,T+1)]}},T),/complete contiguous/)
 await assert.rejects(evaluatePrivatePineAlert({...rule,expression:{...expression,title:'Missing'}},inputs,T),/exactly one/)
 await assert.rejects(evaluatePrivatePineAlert({...rule,expression:{...expression,source:expression.source+'\nalertcondition(close>0,"Up","Other")'}},inputs,T),/exactly one/)
 await assert.rejects(evaluatePrivatePineAlert({...rule,expression:{...expression,source:expression.source+'\nplot(fetch("https://example.com"))'}},inputs,T),/Unsupported/)
 await assert.rejects(evaluatePrivatePineAlert(rule,inputs,T,{timeoutMs:1}),/deadline/)
})
test('private Pine monitor persists, deduplicates, reloads and pauses on stale data; public capability rejects',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'pine-alert-')),file=join(dir,'rules.sqlite')
 let db=new DatabaseSync(file),store,poller,clock=T,candles=inputs.bars['1m'],id
 function attach(){db.exec('CREATE TABLE IF NOT EXISTS accounts(id INTEGER PRIMARY KEY);INSERT OR IGNORE INTO accounts VALUES(1)');store=attachV3Alerts(db,{allowPine:true})}
 function start(){const source=createLocalCacheAlertSource({database:'fixture-private',now:()=>clock,read:async()=>({coverage:{revisionConflicts:0},inputs:{bars:{'1m':candles}}})});poller=startV3Poll(store,{...source,allowPine:true,interval:1000000,now:()=>clock})}
 async function settle(){for(let i=0;i<100;i++){if(store.list(1).rules[0]?.health.length)return;await new Promise(r=>setTimeout(r,10))}throw Error('poll did not settle')}
 try{
  attach()
  assert.throws(()=>attachV3Alerts(db).add(1,{rule,coins:['BTC'],policy},clock),/private_pine_alert_unavailable/)
  assert.throws(()=>store.add(1,{rule,coins:['BTC']},clock),/pine_requires_once_per_closed_bar/)
  assert.throws(()=>store.add(1,{rule:{...rule,evaluationMode:'provisional'},coins:['BTC'],policy},clock))
  id=store.add(1,{rule,coins:['BTC'],policy},clock).id
  store.setEnabled(1,id,true,clock);assert.equal(attachV3Alerts(db).active(clock).length,0)
  start();await settle()
  let events=store.list(1).events;assert.equal(events.length,1)
  const event=store.event(1,events[0].id);assert.equal(event.evidence.evaluation.evidence.condition.title,'Up')
  assert.equal(event.evidence.inputs.bars['1m'].length,3);assert.equal(event.evidence.recovery,undefined)
  clock++;await poller.poll();assert.equal(store.list(1).events.length,1)
  poller.close();db.close()
  db=new DatabaseSync(file);attach();start();await new Promise(r=>setTimeout(r,150))
  assert.equal(store.list(1).events.length,1)
  clock=T+M;await poller.poll();assert.equal(store.list(1).events.length,1);assert.equal(store.list(1).rules[0].health[0].state,'degraded')
  candles=[...candles,row(10,15)];clock++;await poller.poll()
  events=store.list(1).events;assert.equal(events.length,2)
  assert.equal(db.prepare('SELECT count(*) n FROM v3_external_queue').get().n,0)
  const revised=store.revise(1,id,1,{...expression,title:'Other'},policy)
  assert.equal(revised.revision,2);assert.equal(store.list(1).rules[0].enabled,0)
 }finally{poller?.close();db.close();await rm(dir,{recursive:true,force:true})}
})
test('only conflicts in the actual Pine lookback block evaluation; original archive is untouched',async()=>{
 const rows=Array.from({length:10},(_,i)=>row(i,10+i))
 let conflicts=[6*M]
 const source=createLocalCacheAlertSource({database:'fixture-private',now:()=>T,read:async()=>({coverage:{revisionConflicts:conflicts.length,conflictTimestamps:conflicts},inputs:{bars:{'1m':rows}}})})
 const entry=(await source.loadUniverse())[0]
 const result=await source.loader(entry,rule)
 assert.equal(result.bars['1m'].length,3)
 assert.equal(result.coverage['1m'].archiveRevisionConflicts,1)
 assert.equal(result.coverage['1m'].windowRevisionConflicts,0)
 assert.equal((await evaluatePrivatePineAlert(rule,result,T)).hit,true)
 await assert.rejects(source.loader(entry,{...rule,expression:{...expression,lookback:4}}),/conflicting observations in required window/)
 await assert.rejects(source.loader(entry,{...rule,expression:{...expression,lookback:2,period:'5m'}}),/conflicting observations in required window/)
 conflicts=[9*M];await source.loadUniverse()
 await assert.rejects(source.loader(entry,rule),/conflicting observations in required window/)
})

test('opt-in private Resin alert uses isolated confirmed local data and queues only consented notification evidence',async()=>{
 const start=1704067200000,clock=start+3*M
 const bars=[10,11,12].map((close,i)=>({timestamp:start+i*M,open:close,high:close,low:close,close,volume:1,confirmed:true,availableAt:start+(i+1)*M}))
 const source='//@version=6\nindicator("Complex alert")\ntype State\n    float prev=0\nvar State s=State.new()\nalertcondition(close>s.prev,"Up","{{close}}")\ns.prev:=close'
 const local={asset:'BTC',bars:{'1m':bars}}
 const r={...rule,expression:{...expression,source,engine:'resin'}}
 const hit=await evaluatePrivatePineAlert(r,local,clock)
 assert.equal(hit.hit,true);assert.equal(hit.engineVersion,'private-resin-pine-alert.v1')
 assert.equal(hit.evidence.condition.title,'Up')
 const no=await evaluatePrivatePineAlert(r,{asset:'BTC',bars:{'1m':bars.map((b,i)=>i===2?{...b,open:9,high:9,low:9,close:9}:b)}},clock)
 assert.equal(no.hit,false)
 await assert.rejects(evaluatePrivatePineAlert({...r,expression:{...r.expression,source:source+'\nalertcondition(false,"Up","Duplicate")'}},local,clock),/exactly one/)
 const db=new DatabaseSync(':memory:')
 try{
  const wallet='0x'+'a'.repeat(40)
  db.exec('CREATE TABLE accounts(id INTEGER PRIMARY KEY);INSERT INTO accounts VALUES(1);CREATE TABLE wallet_identities(account_id INTEGER,address TEXT)')
  db.prepare('INSERT INTO wallet_identities VALUES(1,?)').run(wallet)
  const store=attachV3Alerts(db,{allowPine:true}),added=store.add(1,{rule:r,coins:['BTC'],policy},clock-1)
  store.setEnabled(1,added.id,true,clock-1);store.externalConsent(1,added.id,true,wallet)
  const active=store.active(clock)[0],evaluation=await evaluatePrivatePineAlert(active.spec,local,clock)
  store.record(active,'BTC',local,clock,{pineEvaluation:evaluation})
  assert.equal(store.pendingExternal().length,1)
  assert.equal(store.pendingExternal()[0].wallet,wallet)
  store.record(active,'BTC',local,clock+1,{pineEvaluation:evaluation});assert.equal(store.pendingExternal().length,1)
  // This fixture verifies queueing/deduplication only; no real Telegram delivery.
 }finally{db.close()}
})
