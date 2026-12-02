import test from 'node:test'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {createFinancialReferenceReader,readFinancialObservation,financialOperands} from '../public/v3/financial-reference.mjs'
import {evaluateRule,validateExpression,candleOnly} from '../public/v3/rules.mjs'
import {createDataSession} from '../public/v3/data-session.mjs'
import {scan} from '../public/v3/scanner.mjs'
import {market} from '../public/market.mjs'
import {attachV3Alerts,startV3Poll} from '../services/v3/alerts.mjs'
const M=60000,T=Date.now()-1000
const entry=(value=22,at=T)=>({id:'CBOE:VIX',kind:'ohlc',tradable:false,available:true,capturedAt:at,latest:{period:new Date(at-86400000).toISOString().slice(0,10),open:value,high:value,low:value,close:value}})
const expr={op:'gt',left:{kind:'financial',series:'CBOE:VIX'},right:{kind:'constant',value:20}}
const rule={evaluationMode:'confirmed',expression:expr}
test('financial thresholds preserve capture date and source; missing/stale/unauthorized data is unknown',()=>{
 assert.deepEqual(financialOperands(expr),['CBOE:VIX']);assert.equal(candleOnly(rule),false)
 const observation=readFinancialObservation(entry(), 'CBOE:VIX',T)
 assert.equal(observation.value,22);assert.equal(observation.source,'CBOE')
 assert.equal(evaluateRule(rule,{financial:{'CBOE:VIX':observation}},T).hit,true)
 assert.equal(evaluateRule(rule,{financial:{'CBOE:VIX':observation}},T+13*3600000).hit,null)
 assert.equal(evaluateRule(rule,{financial:{'CBOE:VIX':observation}},T-1).hit,null)
 assert.equal(evaluateRule(rule,{},T).hit,null)
 assert.equal(readFinancialObservation(entry(22,T+1),'CBOE:VIX',T),null)
 assert.equal(readFinancialObservation({...entry(),latest:{...entry().latest,status:'invalid_ohlc'}},'CBOE:VIX',T),null)
 assert.throws(()=>validateExpression({...expr,left:{kind:'financial',series:'CBOE:VVIX'}}),/invalid_financial_series/)
 assert.throws(()=>validateExpression({...expr,op:'crossUp'}),/invalid_cross/)
})
test('scanner combines the financial threshold with existing confirmed market inputs; one shared catalog read across markets',async()=>{
 let calls=0
 const read=createFinancialReferenceReader({now:()=>T,fetcher:async url=>{calls++;assert.equal(url,'/gateway/financial/catalog');return new Response(JSON.stringify({symbols:[entry()]}))}})
 const items=['BTC','ETH','SOL'].map(coin=>({market:market(coin)}))
 const compound={evaluationMode:'confirmed',expression:{op:'and',children:[expr,{op:'gt',left:{kind:'close',period:'1m'},right:{kind:'constant',value:100}}]}}
 const result=await scan(items,compound,{concurrency:3,loader:async (item,r)=>{
  const at=Math.floor(Date.now()/M)*M
  return {financial:await read(r.expression),bars:{'1m':[{timestamp:at-M,availableAt:at,confirmed:true,close:item.market.coin==='ETH'?90:110}]},coverage:{},errors:[]}
 }})
 assert.equal(calls,1);assert.equal(result.matched,2);assert.equal(result.unknown,0)
 // The actual shared data session must carry the financial operand.
 const session=createDataSession({now:()=>T,financialReader:read,fetcher:async()=>{throw Error('no exchange input required for financial threshold')}})
 const inputs=await session.load(items[0],rule)
 assert.equal(inputs.financial['CBOE:VIX'].value,22)
})
test('backend alert store observes a new financial threshold match once; stale inputs never trigger',async()=>{
 const db=new DatabaseSync(':memory:');db.exec('CREATE TABLE accounts(id INTEGER PRIMARY KEY);INSERT INTO accounts VALUES(1)')
 const store=attachV3Alerts(db);let clock=T,value=19,calls=0,stale=false
 const added=store.add(1,{rule,coins:['BTC']},clock);store.setEnabled(1,added.id,true,clock)
 const read=createFinancialReferenceReader({ttl:1,now:()=>clock,fetcher:async()=>{calls++;return new Response(JSON.stringify({symbols:[entry(value,stale?clock-13*3600000:clock)]}))}})
 const poller=startV3Poll(store,{now:()=>clock,interval:1000000,financialReader:read,loadUniverse:async()=>[{market:market('BTC')}],loader:async()=>({bars:{},coverage:{},errors:[]})})
 try{
  for(let i=0;i<20&&!calls;i++)await new Promise(r=>setTimeout(r,5))
  await new Promise(r=>setTimeout(r,10));assert.equal(store.list(1).events.length,0)
  clock+=M;value=22;await poller.poll();assert.equal(store.list(1).events.length,1)
  const evidence=store.event(1,store.list(1).events[0].id).evidence
  assert.equal(evidence.evaluation.evidence.left.series,'CBOE:VIX');assert.equal(evidence.evaluation.evidence.left.value,22)
  clock+=M;await poller.poll();assert.equal(store.list(1).events.length,1)
  clock+=M;stale=true;await poller.poll();assert.equal(store.list(1).events.length,1);assert.equal(store.list(1).rules[0].health[0].state,'degraded')
 }finally{poller.close();db.close()}
})

test('direct financial alert needs no exchange universe or market loader, rejects incompatible rules',async()=>{
 const db=new DatabaseSync(':memory:');db.exec('CREATE TABLE accounts(id INTEGER PRIMARY KEY);INSERT INTO accounts VALUES(1)')
 const store=attachV3Alerts(db);let clock=T,value=19,calls=0
 assert.throws(()=>store.add(1,{rule:{evaluationMode:'confirmed',expression:{op:'gt',left:{kind:'close',period:'1d'},right:{kind:'constant',value:20}}},coins:['CBOE:VIX']},clock),/financial_subject/)
 const added=store.add(1,{rule,coins:['CBOE:VIX']},clock);store.setEnabled(1,added.id,true,clock)
 const read=createFinancialReferenceReader({ttl:1,now:()=>clock,fetcher:async()=>{calls++;return new Response(JSON.stringify({symbols:[entry(value,clock)]}))}})
 let exchangeCalls=0
 const poller=startV3Poll(store,{now:()=>clock,interval:1000000,financialReader:read,loadUniverse:async()=>{exchangeCalls++;throw Error('offline exchange')},loader:async()=>{exchangeCalls++;throw Error('no exchange loader')}})
 try{
  for(let i=0;i<20&&!calls;i++)await new Promise(r=>setTimeout(r,5))
  await new Promise(r=>setTimeout(r,10));assert.equal(store.list(1).events.length,0)
  clock+=M;value=22;await poller.poll();const events=store.list(1).events;assert.equal(events.length,1);assert.equal(events[0].coin,'CBOE:VIX')
  clock+=M;await poller.poll();assert.equal(store.list(1).events.length,1);assert.equal(exchangeCalls,0)
 }finally{poller.close();db.close()}
})
