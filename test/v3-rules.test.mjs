import {LOCALES} from '../public/i18n/locales.mjs'
import test from 'node:test';
import assert from 'node:assert/strict';
import {evaluateRule,transition,combine} from '../public/v3/rules.mjs';
const H=3600000;
const constant=value=>({kind:'constant',value});
const close={kind:'close',period:'1h'};
const rule=expression=>({id:'r',revision:1,evaluationMode:'confirmed',expression});
const bar=(timestamp,close,availableAt=timestamp+H)=>({timestamp,close,availableAt,confirmed:true});
test('positive funding is rejected, missing funding is unknown',()=>{
 const r=rule({op:'lt',left:{kind:'funding',maxAge:H},right:constant(0)});
 assert.equal(evaluateRule(r,{funding:[{time:H,availableAt:H,value:0.00005}]},H).hit,false);
 assert.equal(evaluateRule(r,{},H).hit,null);
});
test('cross is not repeated on subsequent bars; future availability excluded',()=>{
 const r=rule({op:'crossUp',left:close,right:constant(40)});
 const inputs={bars:{'1h':[bar(0,39),bar(H,42),bar(2*H,46),bar(3*H,50,5*H)]}};
 assert.equal(evaluateRule(r,inputs,2*H).hit,true);
 assert.equal(evaluateRule(r,inputs,3*H).hit,false);
 assert.equal(evaluateRule(r,inputs,4*H).hit,null);
});
test('state and edge distinct; unknown does not create an edge',()=>{
 assert.equal(transition(false,true),'entered');assert.equal(transition(true,true),'continuing');
 assert.equal(transition(null,true),'initial-match');assert.equal(transition(true,null),'unknown');
 assert.equal(combine('and',[true,null]),null);assert.equal(combine('and',[false,null]),false);
});
import {scan} from '../public/v3/scanner.mjs';
import {eventStudy} from '../public/v3/research.mjs';
test('scanner accounts for every declared market including unknown',async()=>{
 const r=rule({op:'lt',left:{kind:'funding',maxAge:H},right:constant(0)});
 const entries=['BTC','SOL','ETH'].map(id=>({market:{id}}));
 const result=await scan(entries,r,{loader:async e=>({funding:e.market.id==='ETH'?[]:[{time:Date.now(),availableAt:Date.now(),value:e.market.id==='BTC'?-0.01:0.01}]})});
 assert.equal(result.declared,3);assert.equal(result.processed,3);assert.equal(result.matched,1);assert.equal(result.unknown,1);
});
test('event study requires complete future windows and does not label strategy profit',()=>{
 const bars=[{timestamp:0,close:100},{timestamp:H,close:110,low:95,high:115}].map(b=>({...b,confirmed:true}));
 const out=eventStudy([{time:H,hit:true}],bars,'1h',[1,2]);
 assert.equal(out[0].count,1);assert.ok(Math.abs(out[0].mean-.1)<1e-10);assert.equal(out[1].count,0);
});

import {DatabaseSync} from 'node:sqlite';
import {attachV3Alerts} from '../services/v3/alerts.mjs';
test('V3 alert drafts, edge persistence, ownership and immutable event',()=>{
 const db=new DatabaseSync(':memory:');
 db.exec('CREATE TABLE accounts(id INTEGER PRIMARY KEY); INSERT INTO accounts VALUES(1),(2);');
 const s=attachV3Alerts(db);
 const draft=s.add(1,{rule:{evaluationMode:'confirmed',expression:{op:'gt',left:{kind:'close',period:'1h'},right:{kind:'constant',value:100}}},coins:['BTC']},0);
 assert.equal(draft.enabled,0);assert.equal(s.setEnabled(2,draft.id,true),false);
 assert.equal(s.setEnabled(1,draft.id,true),true);
 const r=s.active()[0],h=3600000;
 const input=(t,v)=>({bars:{'1h':[{timestamp:t-h,availableAt:t,confirmed:true,close:v}]}});
 assert.equal(s.record(r,'BTC',input(h,99),h),null);
 const event=s.record(r,'BTC',input(h*2,101),h*2);
 assert.ok(event);assert.equal(s.record(r,'BTC',input(h*2,101),h*2),null);
 assert.equal(s.record(r,'BTC',input(h*3,102),h*3),null);
 assert.equal(s.event(2,event.id),null);assert.equal(s.event(1,event.id).evidence.evaluation.hit,true);
 s.setEnabled(1,draft.id,false);assert.equal(s.record(r,'BTC',input(h*4,98),h*4),null);
 assert.equal(s.list(1).events.length,1);db.close();
});
import {drawingOperand,drawingValue} from '../public/v3/rules.mjs';
import {replayObservedRule} from '../public/v3/research.mjs';
test('drawing rules compare frozen geometry at each candle timestamp',()=>{
 const geometry=drawingOperand({id:'d1',name:'straightLine',points:[{timestamp:0,value:100},{timestamp:H,value:110}]},'1h');
 assert.equal(drawingValue(geometry.geometry,2*H),120);
 const r=rule({op:'crossUp',left:close,right:geometry});
 const input={bars:{'1h':[bar(0,99),bar(H,111)]}};
 assert.equal(evaluateRule(r,input,2*H).hit,true);
 assert.equal(drawingValue({...geometry.geometry,name:'segment'},2*H),null);
});
test('observed history refuses future acquisition and counts entry once',()=>{
 const r=rule({op:'gt',left:close,right:constant(40)});
 const input={bars:{'1h':[bar(0,39),bar(H,42),bar(2*H,46),bar(3*H,48,5*H)]}};
 const out=replayObservedRule(r,input,[H,2*H,3*H,4*H]);
 assert.equal(out.events.length,1);assert.equal(out.events[0].time,2*H);assert.equal(out.coverage.unknown,1);
});
import {compileDraft} from '../services/v3/ai.mjs';
test('AI draft is bounded, explicit and never active',()=>{
 const c={field:'RSI',period:'4h',length:14,op:'crossUp',threshold:40},raw={status:'draft',mode:'and',conditions:[c]};
 const d=compileDraft(raw);assert.equal(d.requiresConfirmation,true);assert.equal(d.rule.expression.children[0].left.name,'RSI');
 assert.throws(()=>compileDraft({...raw,conditions:[{...c,length:0}]}));
 assert.throws(()=>compileDraft({...raw,conditions:[{...c,field:'funding',period:'context',length:0}]}));
 assert.equal(compileDraft({status:'unsupported',mode:'and',conditions:[]}).status,'unsupported');
});
test('OI and basis use observed context and respect staleness',()=>{
 const inputs={openInterest:[{time:H,availableAt:H,value:100}],basis:[{time:H,availableAt:H,value:.01}]};
 const r=rule({op:'gt',left:{kind:'openInterest',maxAge:1000},right:constant(90)});
 assert.equal(evaluateRule(r,inputs,H).hit,true);
 assert.equal(evaluateRule(r,inputs,H+1001).hit,null);
});
import {simulateSignals} from '../public/v3/research.mjs';
import {observedHeatmap} from '../public/v3/heatmap.mjs';
import {createHash} from 'node:crypto';
test('fixed-hold simulation uses strictly later open, explicit costs, no invented funding',()=>{
 const bars=[{timestamp:H,open:100},{timestamp:2*H,open:110},{timestamp:3*H,open:121}].map(b=>({...b,confirmed:true}));
 const r=simulateSignals([{time:H,hit:true}],bars,'1h',{holdBars:1,notional:1000,feeBps:0,slippageBps:0,side:'long'});
 assert.equal(r.trades[0].entryAt,2*H);assert.ok(Math.abs(r.realizedBeforeFunding-100)<1e-8);assert.equal(r.netAfterFunding,null);
});
test('heatmap renders only hash-verified observed book frames',async()=>{
 const payload={schema:'charts.observed_market_archive.v1',coin:'BTC',source:'HYPERLIQUID:PERP:BTC:USD:TRADE',completeness:'observed_only_no_exchange_sequence_guarantee',start_ms:100,end_ms:200,records:[{kind:'book',received:150,data:{time:149,bids:[{price:99,size:2,orders:1}],asks:[{price:101,size:3,orders:1}]}}]};
 const payload_json=JSON.stringify(payload),sha256=createHash('sha256').update(payload_json).digest('hex');
 const r=await observedHeatmap({payload_json,sha256});assert.equal(r.frames.length,1);assert.equal(r.priceMin,99);assert.equal(r.priceMax,101);await assert.rejects(observedHeatmap({payload_json,sha256:'0'.repeat(64)}));
});
import {replayFrame} from '../public/v3/research.mjs';
test('replay frame shares cutoff across periods and never shows unavailable future bars',()=>{
 const inputs={bars:{'1h':[bar(0,30),bar(H,45)],'4h':[{timestamp:0,availableAt:4*H,confirmed:true,close:40}]}};
 const frame=replayFrame(rule({op:'gt',left:close,right:constant(40)}),inputs,H);
 assert.equal(frame.bars['1h'].length,1);assert.equal(frame.bars['4h'].length,0);assert.equal(frame.evaluation.hit,false);
});
test('revision is CAS-protected, pauses and preserves event; journal has independent CAS',()=>{
 const db=new DatabaseSync(':memory:');db.exec('CREATE TABLE accounts(id INTEGER PRIMARY KEY);INSERT INTO accounts VALUES(1),(2)');
 const s=attachV3Alerts(db),r=rule({op:'gt',left:close,right:constant(40)});
 const d=s.add(1,{rule:r,coins:['BTC']});s.setEnabled(1,d.id,true);
 const active=s.active()[0];s.record(active,'BTC',{bars:{'1h':[bar(0,30)]}},H);
 const e=s.record(active,'BTC',{bars:{'1h':[bar(H,45)]}},2*H);
 assert.ok(e);assert.equal(s.revise(2,d.id,1,r.expression),null);
 assert.equal(s.revise(1,d.id,1,r.expression).revision,2);assert.equal(s.active().length,0);
 assert.equal(s.revise(1,d.id,1,r.expression),null);
 assert.equal(s.event(1,e.id).evidence.rule.revision,1);
 assert.equal(s.note(2,e.id,0,'bad'),null);assert.equal(s.note(1,e.id,0,'review').revision,1);
 assert.equal(s.note(1,e.id,0,'conflict'),null);assert.equal(s.event(1,e.id).note.note,'review');db.close();
});
import {explicitRuleDraft} from '../services/v3/ai.mjs';
test('explicit natural language threshold is deterministic, unknown text never silently dropped',()=>{
 const result=explicitRuleDraft('4h RSI length 14 above 40');
 assert.equal(result.rule.expression.children[0].left.period,'4h');
 assert.equal(result.rule.expression.children[0].right.value,40);
 assert.equal(explicitRuleDraft('4h RSI length 14 above 40 and something else'),null);
 assert.equal(explicitRuleDraft('4h RSI length 14 crosses above 40 and 1h EMA length 20 below 100').rule.expression.children.length,2);
});
import {decodeStability,stabilityInputs,stabilityFields} from '../public/v3/stability.mjs';
test('Stability context is asset-scoped, snapshot-aged and cannot replace native funding',async()=>{
 const payload={schema:'charts.stability_context.v1',asset:'BTC',source_generated_ms:100,captured_at_ms:200,available_from_ms:200,timestamp_precision:'snapshot-only',rows:Object.entries(stabilityFields).map(([field,unit])=>({field,unit,source:'test provider',status:field==='funding_rate'?'observed':'unavailable',value:field==='funding_rate'?-.001:null}))};
 const payload_json=JSON.stringify(payload),sha256=createHash('sha256').update(payload_json).digest('hex');
 const snapshot=await decodeStability({payload_json,sha256});
 const r=rule({op:'lt',left:{kind:'stability',field:'funding_rate',maxAge:1000},right:constant(0)});
 const inputs={asset:'BTC',stability:stabilityInputs([snapshot],'BTC'),funding:[{time:200,availableAt:200,value:.001}]};
 assert.equal(evaluateRule(r,inputs,199).hit,null);assert.equal(evaluateRule(r,inputs,200).hit,true);assert.equal(evaluateRule(r,inputs,1101).hit,null);
 assert.equal(evaluateRule(r,{...inputs,asset:'ETH'},200).hit,null);
 assert.equal(evaluateRule(rule({op:'lt',left:{kind:'funding',maxAge:1000},right:constant(0)}),inputs,200).hit,false);
 await assert.rejects(decodeStability({payload_json,sha256:'0'.repeat(64)}));
});

import {archiveStability,exportPrivateHistory} from '../services/v3/private-history.mjs';
import {mkdtemp,readFile,readdir,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createLocalHistory} from '../services/data/local-history.mjs';
test('private archive preserves earliest capture, refuses tampering, and exports exact observed history',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'charts-v3-private-'));
 const database=join(dir,'history.sqlite'),stabilityDir=join(dir,'stability');
 const t=4*H;
 let clock=t;
 const history=createLocalHistory({database,now:()=>clock});
 try{
 const make=(captured,rate)=>{const payload={schema:'charts.stability_context.v1',asset:'BTC',source_generated_ms:t-1000,captured_at_ms:captured,available_from_ms:captured,timestamp_precision:'snapshot-only',rows:Object.entries(stabilityFields).map(([field,unit])=>({field,unit,source:'fixture',status:field==='funding_rate'?'observed':'unavailable',value:field==='funding_rate'?rate:null}))};const payload_json=JSON.stringify(payload);return JSON.stringify({payload_json,sha256:createHash('sha256').update(payload_json).digest('hex')})};
 const a=make(t,-.001),b=make(t+100,-.001);
 assert.equal((await archiveStability(stabilityDir,a,{now:t})).reused,false);
 assert.equal((await archiveStability(stabilityDir,b,{now:t+100})).reused,true);
 assert.equal((await readdir(stabilityDir)).length,1);
 const first=JSON.parse(await readFile(join(stabilityDir,(await readdir(stabilityDir))[0]),'utf8'));
 assert.equal(JSON.parse(first.payload_json).captured_at_ms,t);
 await assert.rejects(archiveStability(stabilityDir,make(t+200,-.002),{now:t+100}));
 await assert.rejects(archiveStability(stabilityDir,make(t+200,-.002),{now:t+300,maxBytes:1}));
 const market={symbol:'BTC',venue:'Hyperliquid',source:'Hyperliquid Info candleSnapshot (local)',currency:'USD',type:'CRYPTO_PERP',priceType:'TRADE',session:'24x7 UTC',adjustment:'none'};
 const candle=(timestamp,close)=>({timestamp,closeTime:timestamp+H-1,open:100,high:110,low:90,close,volume:10});
 await history.add(JSON.stringify({schema:'charts.market_history.v1',market,period:'1h',retrievedAt:t,rows:[candle(2*H,100),candle(3*H,101)]}));
 clock=5*H;
 await history.add(JSON.stringify({schema:'charts.market_history.v1',market,period:'1h',retrievedAt:clock,rows:[candle(3*H,102),candle(4*H,103)]}));
 const data=await exportPrivateHistory({database,stabilityDir,coin:'BTC',asOf:clock});
 assert.equal(data.coverage.count,3);assert.equal(data.coverage.revisionConflicts,1);
 assert.equal(data.inputs.bars['1h'][1].close,101);
 assert.equal(data.inputs.bars['1h'][1].availableAt,t);
 assert.equal(data.inputs.stability[0].availableAt,t);
 assert.deepEqual(data.evaluationTimes,[t,clock]);
 const before=await exportPrivateHistory({database,stabilityDir,coin:'BTC',asOf:t-1});
 assert.equal(before.coverage.count,0);assert.equal(before.stabilitySnapshots,0);
 }finally{history.close();await rm(dir,{recursive:true,force:true})}
});
test('non-boundary observed signal uses next full bar, never a pre-signal price',()=>{
 const bars=[{timestamp:H,open:90,close:100,low:80,high:105},{timestamp:2*H,open:110,close:121,low:105,high:125}].map(b=>({...b,confirmed:true}));
 const result=eventStudy([{time:H+100,hit:true}],bars,'1h',[1])[0];
 assert.equal(result.count,1);assert.equal(result.observations[0].windowStart,2*H);assert.ok(Math.abs(result.mean-.1)<1e-10);
});
test('dynamic watchlist saves explicit or native scope without enabling alerts, CAS and isolation enforced',()=>{
 const db=new DatabaseSync(':memory:');db.exec('CREATE TABLE accounts(id INTEGER PRIMARY KEY);INSERT INTO accounts VALUES(1),(2)');
 const s=attachV3Alerts(db),expression={op:'gt',left:{kind:'stability',field:'funding_zscore',maxAge:H},right:constant(1)};
 const a=s.saveList(1,{revision:0,name:'Cross venue',expression,universe:{mode:'native-all'}});
 assert.equal(s.lists(1)[0].universe.mode,'native-all');assert.deepEqual(s.lists(2),[]);
 assert.equal(s.saveList(2,{...a,name:'Other',expression,universe:{mode:'native-all'}}),null);
 assert.equal(s.saveList(1,{...a,name:'Selected',expression,universe:{mode:'explicit',coins:['BTC','ETH']}}).revision,2);
 assert.equal(s.deleteList(1,a.id,1),false);assert.equal(s.deleteList(2,a.id,2),false);
 assert.throws(()=>s.add(1,{rule:rule(expression),coins:['BTC']}));
 assert.equal(s.active().length,0);assert.equal(s.deleteList(1,a.id,2),true);db.close();
});
import {startNotificationBridge} from '../services/v3/notification-bridge.mjs';
test('external consent uses verified wallet, authenticated loopback queue and immutable event identity',async()=>{
 const db=new DatabaseSync(':memory:');db.exec('CREATE TABLE accounts(id INTEGER PRIMARY KEY);INSERT INTO accounts VALUES(1),(2);CREATE TABLE wallet_identities(address TEXT PRIMARY KEY,account_id INTEGER);');
 const wallet='0x'+'a'.repeat(40);db.prepare('INSERT INTO wallet_identities VALUES(?,1)').run(wallet);
 const s=attachV3Alerts(db),d=s.add(1,{rule:rule({op:'gt',left:close,right:constant(40)}),coins:['BTC']});
 assert.equal(s.externalConsent(2,d.id,true,wallet),false);
 assert.throws(()=>s.externalConsent(1,d.id,true,'0x'+'b'.repeat(40)));
 s.externalConsent(1,d.id,true,wallet);s.setEnabled(1,d.id,true);
 const r=s.active()[0];s.record(r,'BTC',{bars:{'1h':[bar(0,30)]}},H);const e=s.record(r,'BTC',{bars:{'1h':[bar(H,45)]}},2*H);
 const secret='x'.repeat(43),server=await startNotificationBridge(s,{secret,port:0});
 const url='http://127.0.0.1:'+server.address().port,headers={authorization:'Bearer '+secret};
 try{
  assert.equal((await fetch(url+'/pending')).status,403);
  const q=await (await fetch(url+'/pending',{headers})).json();
  assert.equal(q.events.length,1);const {message,...metadata}=q.events[0];assert.deepEqual(metadata,{id:e.id,wallet,coin:'BTC',created:2*H,locale:'zh-Hans'});assert.match(message.body,/实际: 45/);assert.equal(message.url,'https://chats.polyease.app/v3/?event='+e.id);
  const receipt='aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee';
  const ack=await fetch(url+'/ack',{method:'POST',headers:{...headers,'content-type':'application/json'},body:JSON.stringify({id:e.id,status:'ACCEPTED',receipt})});
  assert.equal((await ack.json()).updated,true);assert.equal(s.pendingExternal().length,0);
  assert.equal(s.list(1).events[0].external_status,'ACCEPTED');
 }finally{await new Promise(r=>server.close(r));db.close()}
});
import {compareObservedWindows} from '../public/v3/research.mjs';
test('chronological study compares evaluable baseline and excludes cross-cutoff outcomes',()=>{
 const bars=Array.from({length:8},(_,i)=>({timestamp:i*H,open:100+i,close:101+i,low:99+i,high:102+i,confirmed:true}));
 const replay={coverage:{first:H,last:7*H},events:[{time:2*H,hit:true},{time:3*H,hit:true},{time:5*H,hit:true}],evaluations:[{time:H,hit:false},{time:2*H,hit:true},{time:3*H,hit:true},{time:4*H,hit:null},{time:5*H,hit:true},{time:6*H,hit:false}]};
 const r=compareObservedWindows(replay,bars,'1h',{cutoff:4*H,horizons:[2]});
 assert.equal(r.ranges[0].windows[0].signal.count,1);
 assert.equal(r.ranges[0].windows[0].benchmark.count,2);
 assert.equal(r.ranges[1].windows[0].benchmark.count,2);
 assert.equal(r.ranges[1].decisionCount,3);
 assert.match(r.validation,/not proof/);
});
import {createDataSession,createWeightedFetcher} from '../public/v3/data-session.mjs';
test('session shares confirmed series, incrementally refreshes and keeps real availability',async()=>{
 let clock=10*H+1,requests=[];
 const fetcher=async(_,options)=>{
  const body=JSON.parse(options.body);requests.push(body);
  if(body.type==='metaAndAssetCtxs')return Response.json([{universe:[{name:'BTC'}]},[{funding:'-0.001'}]]);
  const r=body.req,begin=Math.ceil(r.startTime/H)*H,end=Math.floor(r.endTime/H)*H;
  return Response.json(Array.from({length:(end-begin)/H+1},(_,i)=>({s:r.coin,i:r.interval,t:begin+i*H,T:begin+(i+1)*H-1,o:'100',h:'101',l:'99',c:'100',v:'1'})));
 };
 const s=createDataSession({fetcher,now:()=>clock,count:5});
 const [a,b]=await Promise.all([s.candles('BTC','1h'),s.candles('BTC','1h')]);
 assert.equal(requests.length,1);assert.equal(a,b);assert.equal(a.rows.at(-1).timestamp,9*H);assert.equal(a.rows.at(-1).availableAt,clock);
 assert.equal(await s.candles('BTC','1h'),a);assert.equal(requests.length,1);
 clock=11*H+1;const c=await s.candles('BTC','1h');assert.equal(s.stats.incrementalLoads,1);
 assert.equal(c.rows.at(-2).availableAt,10*H+1);assert.equal(c.rows.at(-1).availableAt,clock);assert.equal(c.rows.at(-1).timestamp,10*H);
 assert.ok(requests[1].req.endTime-requests[1].req.startTime<5*H);
});
test('weighted limit reserves requests across parallel callers',async()=>{
 let clock=100000,starts=[];
 const r=createWeightedFetcher({budget:60,windowMs:1000,now:()=>clock,sleep:async ms=>{clock+=ms},fetcher:async()=>{starts.push(clock);return Response.json([])}});
 const options={body:JSON.stringify({type:'metaAndAssetCtxs'})};
 await Promise.all(Array.from({length:4},()=>r.fetcher('http://fixture',options)));
 assert.equal(starts.length,4);assert.ok(starts[3]-starts[0]>=1000);assert.equal(r.stats.reservedWeight,80);
});
test('canceled queued requests never reach upstream',async()=>{
 let clock=100000,calls=0;const controller=new AbortController();
 const limiter=createWeightedFetcher({budget:30,windowMs:1000,now:()=>clock,sleep:async ms=>{clock+=ms;controller.abort()},fetcher:async()=>{calls++;return Response.json([])}});
 const options={body:JSON.stringify({type:'metaAndAssetCtxs'})};
 await limiter.fetcher('http://fixture',options);
 await assert.rejects(limiter.fetcher('http://fixture',{...options,signal:controller.signal}),/canceled/);
 assert.equal(calls,1);
});
test('reference market evidence never falls back to scanned asset',()=>{
 const r=rule({op:'gt',left:{kind:'close',period:'1h',market:'BTC'},right:constant(40)});
 const inputs={asset:'SOL',bars:{'1h':[bar(0,50)]},references:{BTC:{asset:'BTC',bars:{'1h':[bar(0,30)]}}}};
 const a=evaluateRule(r,inputs,H);assert.equal(a.hit,false);assert.equal(a.evidence.left.market,'BTC');
 assert.equal(evaluateRule(r,{...inputs,references:{}},H).hit,null);
 assert.equal(evaluateRule(r,{...inputs,references:{BTC:{asset:'SOL',bars:inputs.bars}}},H).hit,null);
});
import {collectMinuteHistory,minuteSeries} from '../services/v3/minute-history.mjs';
test('private minute collector bootstraps once then appends actual elapsed windows',async()=>{
 const m=60000;let clock=10000*m+1,calls=[];
 const store=createLocalHistory({now:()=>clock});
 const fetcher=async(_,opts)=>{const {req}=JSON.parse(opts.body);calls.push(req);const n=Math.floor((req.endTime-req.startTime+1)/m);return Response.json(Array.from({length:n},(_,i)=>({s:req.coin,i:'1m',t:req.startTime+i*m,T:req.startTime+(i+1)*m-1,o:'100',h:'101',l:'99',c:'100',v:'1'})))};
 try{
 const a=await collectMinuteHistory(store,'HYPE',{fetcher,now:()=>clock});
 assert.equal(a.rows,5000);assert.equal(a.completeThrough,true);
 assert.equal((await collectMinuteHistory(store,'HYPE',{fetcher,now:()=>clock})).reused,true);
 clock+=5*m;const b=await collectMinuteHistory(store,'HYPE',{fetcher,now:()=>clock});
 assert.equal(b.rows,7);assert.equal(calls.length,2);assert.equal(store.list().series[0].versions,2);
 assert.equal(store.asOf(minuteSeries('HYPE'),clock-1).captured,clock-5*m);
 }finally{store.close()}
});
test('trigger policies persist across restarts and stale activation cannot write',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'charts-monitor-')),path=join(dir,'alerts.sqlite');
 let db=new DatabaseSync(path);db.exec('CREATE TABLE accounts(id INTEGER PRIMARY KEY);INSERT INTO accounts VALUES(1),(2)');
 let s=attachV3Alerts(db);
 const input=(t,v=50)=>({bars:{'1h':[bar(Math.floor(t/H)*H-H,v,Math.floor(t/H)*H)]}});
 const expr=rule({op:'gt',left:close,right:constant(40)});
 const add=policy=>{const d=s.add(1,{rule:expr,coins:['BTC'],policy},0);s.setEnabled(1,d.id,true,H);return d.id};
 const once=add({mode:'once'}),perBar=add({mode:'once-per-bar',period:'1h'}),repeat=add({mode:'repeat',intervalMs:60000,cooldownMs:120000}),edge=add({mode:'edge',expiresAt:5*H});
 const r=id=>s.active(H).find(x=>x.id===id);
 try{
  assert.ok(s.record(r(once),'BTC',input(H),H));
  assert.ok(s.record(r(perBar),'BTC',input(H),H));
  assert.ok(s.record(r(repeat),'BTC',input(H),H));
  assert.equal(s.record(r(edge),'BTC',input(H,30),H),null);
  assert.equal(s.record(r(edge),'BTC',{},H+1,{unavailable:'market_unavailable'}),null);
  assert.equal(s.list(1).rules.find(x=>x.id===edge).health[0].state,'degraded');
  assert.equal(s.record(r(edge),'BTC',input(H+2),H+2),null);
  assert.equal(s.record(r(edge),'BTC',input(H+3,30),H+3),null);
  assert.ok(s.record(r(edge),'BTC',input(H+4),H+4));
  db.close();db=new DatabaseSync(path);s=attachV3Alerts(db);
  assert.equal(s.record(r(once),'BTC',input(2*H),2*H),null);
  assert.equal(s.record(r(perBar),'BTC',input(H+1000),H+1000),null);
  assert.ok(s.record(r(perBar),'BTC',input(2*H),2*H));
  assert.equal(s.record(r(repeat),'BTC',input(H+60000),H+60000),null);
  assert.ok(s.record(r(repeat),'BTC',input(H+120000),H+120000));
  const stale=r(perBar);
  assert.equal(s.setEnabled(1,perBar,false,2*H),true);
  assert.equal(s.setEnabled(1,perBar,true,2*H),true);
  assert.equal(s.record(stale,'BTC',input(3*H),3*H),null);
  assert.equal(s.record(r(perBar),'ETH',input(3*H),3*H),null);
  assert.ok(s.record(r(perBar),'BTC',input(3*H),3*H));
  assert.equal(s.active(5*H).some(x=>x.id===edge),false);
  assert.throws(()=>s.setEnabled(1,edge,true,5*H),/expired/);
  assert.equal(s.list(1).rules.find(x=>x.id===edge).health[0].state,'expired');
  assert.equal(s.list(2).events.length,0);
  assert.equal(s.list(1).events.length,7);
 }finally{db.close();await rm(dir,{recursive:true,force:true})}
});
import {aggregateObservedMinutes} from '../services/v3/private-history.mjs';
import {researchReport} from '../public/v3/research.mjs';
test('derived bars require every minute and inherit latest actual input availability',()=>{
 const m=60000,rows=Array.from({length:12},(_,i)=>({timestamp:i*m,open:100+i,high:102+i,low:99+i,close:101+i,volume:1,confirmed:true,availableAt:(i+1)*m+500,sourceDigest:'fixture'})).filter(r=>r.timestamp!==6*m);
 const result=aggregateObservedMinutes(rows,'5m');assert.equal(result.bars.length,1);assert.equal(result.coverage.incomplete,2);
 const a=result.bars[0];assert.equal(a.availableAt,5*m+500);assert.equal(a.volume,5);assert.equal(a.close,105);assert.deepEqual(a.sourceDigests,['fixture']);
 const r=rule({op:'gt',left:{kind:'close',period:'5m'},right:constant(100)});
 assert.equal(evaluateRule(r,{bars:{'5m':result.bars}},5*m).hit,null);
 assert.equal(evaluateRule(r,{bars:{'5m':result.bars}},5*m+500).hit,true);
});
test('research report is reproducible and binds exact source bytes and settings',async()=>{
 const raw=JSON.stringify({asset:'BTC',outcomePeriod:'1h',inputs:{bars:{'1h':[bar(0,30),bar(H,50)]}},evaluationTimes:[H,2*H]});
 const r=rule({op:'gt',left:close,right:constant(40)});
 const a=await researchReport(raw,r),b=await researchReport(raw,r);
 assert.deepEqual(a,b);assert.equal(a.inputSha256,createHash('sha256').update(raw).digest('hex'));assert.equal(a.signalCount,1);
 const {resultSha256,...body}=a;assert.equal(resultSha256,createHash('sha256').update(JSON.stringify(body)).digest('hex'));
 assert.notEqual((await researchReport(raw+' ',r)).resultSha256,resultSha256);
});
import {startV3Poll} from '../services/v3/alerts.mjs';
test('background worker records degraded and recovers without invented edge',async()=>{
 const db=new DatabaseSync(':memory:');db.exec('CREATE TABLE accounts(id INTEGER PRIMARY KEY);INSERT INTO accounts VALUES(1)');
 const s=attachV3Alerts(db),r=s.add(1,{rule:rule({op:'gt',left:close,right:constant(40)}),coins:['BTC']},0);
 s.setEnabled(1,r.id,true,H);
 let clock=H,value=30,available=true;
 const worker=startV3Poll(s,{interval:1000000,now:()=>clock,loadUniverse:async()=>available?[{market:{coin:'BTC',id:'BTC'}}]:[],loader:async()=>({bars:{'1h':[bar(Math.floor(clock/H)*H-H,value)]}})});
 try{
  for(let i=0;i<10&&!s.list(1).rules[0].health.length;i++)await new Promise(resolve=>setImmediate(resolve));
  assert.equal(s.list(1).rules[0].health[0].state,'not-matched');
  available=false;clock=2*H;await worker.poll();
  assert.equal(s.list(1).rules[0].health[0].reason,'market_unavailable');
  available=true;value=50;clock=3*H;await worker.poll();
  assert.equal(s.list(1).events.length,0);
  value=30;clock=4*H;await worker.poll();
  value=50;clock=5*H;await worker.poll();
  assert.equal(s.list(1).events.length,1);
  clock=5*H+1000;await worker.poll();assert.equal(s.list(1).events.length,1);
 }finally{worker.close();db.close()}
});
import {recoverClosedWindows} from '../services/v3/recovery.mjs';
import {reconstructClosedRule} from '../public/v3/rules.mjs';
test('late recovery preserves real availability, refuses gaps and context, and never rewrites normal replay',()=>{
 const r=rule({op:'gt',left:close,right:constant(40)}),detectedAt=5*H+500;
 const rows=[bar(0,30,H),bar(H,50,detectedAt),bar(2*H,30,detectedAt),bar(3*H,50,detectedAt),bar(4*H,30,detectedAt)];
 const inputs={bars:{'1h':rows}},checkpoint={checked:H+100,hit:0};
 assert.equal(evaluateRule(r,inputs,2*H).hit,null);
 const late=reconstructClosedRule(r,inputs,2*H,detectedAt);
 assert.equal(late.hit,true);assert.equal(late.evidence.left.availableAt,detectedAt);assert.equal(late.reconstructedAt,detectedAt);
 const recovery=recoverClosedWindows(r,inputs,checkpoint,detectedAt);
 assert.deepEqual(recovery.windows.map(w=>[w.evaluation.time,w.state]),[[2*H,'entered'],[3*H,'exited'],[4*H,'entered']]);
 assert.equal(recoverClosedWindows(r,{bars:{'1h':rows.filter(x=>x.timestamp!==2*H)}},checkpoint,detectedAt).reason,'incomplete_history');
 assert.equal(recoverClosedWindows(r,inputs,{...checkpoint,hit:1},detectedAt).reason,'baseline_mismatch');
 const context=rule({op:'and',children:[r.expression,{op:'lt',left:{kind:'funding',maxAge:H},right:constant(0)}]});
 assert.equal(recoverClosedWindows(context,inputs,checkpoint,detectedAt).windows.length,0);
 assert.throws(()=>reconstructClosedRule(context,inputs,2*H,detectedAt));
});
test('late events persist transactionally without duplicate replay or external handoff after restart',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'charts-late-')),file=join(dir,'alerts.sqlite');
 let db=new DatabaseSync(file);db.exec('CREATE TABLE accounts(id INTEGER PRIMARY KEY);INSERT INTO accounts VALUES(1);CREATE TABLE wallet_identities(address TEXT PRIMARY KEY,account_id INTEGER)');
 const wallet='0x'+'a'.repeat(40);db.prepare('INSERT INTO wallet_identities VALUES(?,1)').run(wallet);
 let s=attachV3Alerts(db);
 const d=s.add(1,{rule:rule({op:'gt',left:close,right:constant(40)}),coins:['BTC']},0);
 s.externalConsent(1,d.id,true,wallet);s.setEnabled(1,d.id,true,H);
 try{
 let r=s.active(H)[0];
 s.record(r,'BTC',{bars:{'1h':[bar(0,30)]}},H+100);
 s.record(r,'BTC',{},2*H+100,{unavailable:'market_unavailable'});
 db.close();db=new DatabaseSync(file);s=attachV3Alerts(db);r=s.active(5*H)[0];
 const t=5*H+500,inputs={bars:{'1h':[bar(0,30),bar(H,50,t),bar(2*H,30,t),bar(3*H,50,t),bar(4*H,30,t)]}};
 assert.ok(s.record(r,'BTC',inputs,t));
 const events=s.list(1).events;
 assert.equal(events.length,2);assert.ok(events.every(e=>e.recovery_kind==='late-reconstructed'&&e.created===t));
 assert.deepEqual(events.map(e=>e.market_time).sort((a,b)=>a-b),[2*H,4*H]);
 const snap=s.event(1,events.find(e=>e.market_time===2*H).id);
 assert.equal(snap.evidence.inputs.bars['1h'].at(-1).availableAt,t);
 assert.equal(snap.evidence.inputs.bars['1h'].at(-1).timestamp,H);
 assert.equal(createHash('sha256').update(JSON.stringify(snap.evidence)).digest('hex'),snap.digest);
 assert.equal(s.pendingExternal().length,0);
 assert.equal(s.record(r,'BTC',inputs,t+1),null);assert.equal(s.list(1).events.length,2);
 }finally{db.close();await rm(dir,{recursive:true,force:true})}
});
import {freezeChartView,snapshotOverlays} from '../public/v3/frozen-view.mjs';
test('frozen chart context is isolated by market and timeframe and retains original annotations',()=>{
 const drawing={id:'line',name:'horizontalStraightLine',points:[{timestamp:0,value:40}],color:'#ff0000',width:2,lineType:'dashed'};
 const annotation={id:'note',name:'simpleAnnotation',points:[{timestamp:H,value:43}],label:'Original note'};
 const hidden={id:'hidden',name:'simpleAnnotation',points:[{timestamp:H,value:45}],label:'Hidden',visible:false};
 const other={id:'rectangle',name:'PE_Rectangle',points:[{timestamp:0,value:30},{timestamp:H,value:50}]};
 const view={coin:'BTC',period:'1h',drawings:[drawing,annotation,hidden,other]};
 const frozen=freezeChartView(view,['BTC']);annotation.label='Edited';
 const r={...rule({op:'crossUp',left:close,right:drawingOperand(drawing,'1h')}),view:frozen};
 const overlays=snapshotOverlays(r,'BTC','1h');assert.equal(overlays.lines.length,1);assert.equal(overlays.lines[0].color,'#ff0000');assert.equal(overlays.annotations[0].label,'Original note');assert.deepEqual(overlays.unsupported,['PE_Rectangle']);assert.equal(overlays.captured,4);
 assert.equal(snapshotOverlays(r,'ETH','1h').annotations.length,0);
 assert.equal(snapshotOverlays(r,'BTC','4h').annotations.length,0);
 assert.throws(()=>freezeChartView(view,['ETH']));assert.throws(()=>freezeChartView(view,['BTC','ETH']));
 const db=new DatabaseSync(':memory:');db.exec('CREATE TABLE accounts(id INTEGER PRIMARY KEY);INSERT INTO accounts VALUES(1)');
 try{const store=attachV3Alerts(db),draft=store.add(1,{rule:r,coins:['BTC']},0);store.setEnabled(1,draft.id,true,H);
 const row=store.active(H)[0];store.record(row,'BTC',{bars:{'1h':[bar(0,30),bar(H,35)]}},2*H);
 const e=store.record(row,'BTC',{bars:{'1h':[bar(0,30),bar(H,35),bar(2*H,45)]}},3*H);
 assert.equal(store.event(1,e.id).evidence.rule.view.drawings[1].label,'Original note');
 store.revise(1,draft.id,1,r.expression,undefined,null);
 assert.equal(store.event(1,e.id).evidence.rule.view.drawings[1].label,'Original note');assert.equal(store.list(1).rules[0].spec.view,undefined);
 }finally{db.close()}
});
test('unreconstructible closed-window outage after restart does not manufacture an edge',()=>{
 const db=new DatabaseSync(':memory:');db.exec('CREATE TABLE accounts(id INTEGER PRIMARY KEY);INSERT INTO accounts VALUES(1)');
 try{
 const s=attachV3Alerts(db),d=s.add(1,{rule:rule({op:'gt',left:close,right:constant(40)}),coins:['BTC']},0);
 s.setEnabled(1,d.id,true,H);const r=s.active(H)[0];
 s.record(r,'BTC',{bars:{'1h':[bar(0,30)]}},H);
 assert.equal(s.record(r,'BTC',{bars:{'1h':[bar(3*H,50)]}},4*H),null);
 assert.equal(s.list(1).rules[0].health[0].reason,'recovery_skipped:incomplete_history');
 assert.equal(s.list(1).events.length,0);
 }finally{db.close()}
});
import {createPaperReplay} from '../public/v3/paper-replay.mjs';
test('manual paper replay fills only after next bar becomes observable and charges both sides',()=>{
 const bars=Array.from({length:6},(_,i)=>({timestamp:i*H,open:100+i*10,close:100+i*10,high:101+i*10,low:99+i*10,confirmed:true,availableAt:(i+1)*H}));
 const p=createPaperReplay({asset:'BTC',period:'1h',rows:bars,initialTime:H});
 p.submit('long',{notional:1200,feeBps:10,slippageBps:0});assert.equal(p.state().position,null);
 p.advance(2*H);assert.equal(p.state().position,null);assert.equal(p.state().pending.target,2*H);
 p.advance(3*H);assert.equal(p.state().position.entry,120);assert.equal(p.state().position.quantity,10);
 p.submit('exit');p.advance(5*H);const s=p.state();assert.equal(s.position,null);assert.equal(s.trades[0].exit,140);assert.ok(Math.abs(s.realizedBeforeFunding-197.4)<1e-8);assert.equal(s.netAfterFunding,null);
 assert.throws(()=>p.advance(H),/rewinding/);
});
test('paper replay never fills from missing, provisional or late data',()=>{
 const rows=[{timestamp:2*H,open:100,close:100,high:101,low:99,confirmed:true,availableAt:4*H}];
 const p=createPaperReplay({asset:'BTC',period:'1h',rows,initialTime:H});
 p.submit('short',{notional:1000,feeBps:0,slippageBps:0});p.advance(3*H);
 assert.equal(p.state().position,null);assert.equal(p.state().actions.at(-1).kind,'unfilled');p.advance(4*H);assert.equal(p.state().position,null);
 p.submit('short',{notional:1000,feeBps:0,slippageBps:0});p.cancel();assert.equal(p.state().actions.at(-1).kind,'canceled');
});
import {nativeSnapshotRecords} from '../public/v3/native-snapshot.mjs';
test('native snapshot restores complex geometry, retains labels, excludes trade-derived overlays without trades',()=>{
 const r={...rule({op:'gt',left:close,right:constant(40)}),view:{coin:'BTC',period:'1h',drawings:[
 {id:'rect',name:'PE_Rectangle',points:[{timestamp:0,value:30},{timestamp:H,value:50}]},
 {id:'note',name:'PE_Callout',points:[{timestamp:0,value:30},{timestamp:H,value:50}],label:'frozen'},
 {id:'vp',name:'PE_VolumeProfile',points:[{timestamp:0,value:30},{timestamp:H,value:50}]}
 ]}};
 const result=nativeSnapshotRecords(r,'BTC','1h',[bar(0,30),bar(H,50)]);
 assert.deepEqual(result.records.map(r=>r.id),['rect','note']);assert.equal(result.records[1].label,'frozen');assert.ok(result.records.every(r=>r.lock));assert.match(result.unavailable[0],/observed trades required/);
 assert.equal(r.view.drawings[0].lock,undefined);
});

import {validateExpression,ENGINE_VERSION} from '../public/v3/rules.mjs';
test('nested indicator source is applied, warmup and gaps remain unknown, unsupported input fails',()=>{
 const bars=Array.from({length:100},(_,i)=>({...bar(i*H,100+i),open:100+i,high:101+i,low:99+i,volume:1}));
 const r=rule({op:'gt',left:{kind:'indicator',period:'1h',name:'EMA',params:[20],field:'p0',input:{kind:'indicator',period:'1h',name:'RSI',params:[14],field:'p0'}},right:constant(40)});
 const ev=evaluateRule(r,{bars:{'1h':bars}},100*H);
 assert.equal(ev.evidence.left.value,100);assert.equal(ev.evidence.left.input.name,'RSI');assert.equal(ev.engineVersion,ENGINE_VERSION);
 assert.equal(evaluateRule(r,{bars:{'1h':bars}},20*H).hit,null);
 assert.equal(evaluateRule(r,{bars:{'1h':bars.filter(x=>x.timestamp!==90*H)}},100*H).hit,null);
 assert.throws(()=>validateExpression({...r.expression,left:{...r.expression.left,name:'ATR'}}),/unsupported_nested_indicator/);
 assert.throws(()=>validateExpression({...r.expression,left:{...r.expression.left,source:'ignored'}}),/invalid_expression_fields/);
 const cycle={...r.expression.left};cycle.input=cycle;
 assert.throws(()=>validateExpression({...r.expression,left:cycle}));
});
test('explicit interval, consecutive bars and UTC session conditions are causal',()=>{
 const bars=[bar(0,30,4*H),bar(H,45,4*H),bar(2*H,50,4*H),bar(3*H,55,4*H)],inputs={bars:{'1h':bars}};
 const interval={op:'between',left:close,right:constant(40),upper:constant(55)};
 const r=rule({op:'consecutive',period:'1h',count:3,children:[interval]});
 assert.equal(evaluateRule(r,inputs,4*H).hit,true);
 assert.equal(evaluateRule(r,inputs,3*H).hit,null);
 assert.equal(evaluateRule(r,{bars:{'1h':bars.filter(x=>x.timestamp!==2*H)}},4*H).hit,null);
 const g=rule({op:'timeWindow',start:'22:00',end:'05:00',children:[r.expression]});
 assert.equal(evaluateRule(g,inputs,4*H).hit,true);assert.equal(evaluateRule(g,inputs,5*H).hit,false);
 assert.throws(()=>validateExpression({...r.expression,children:[{op:'gt',left:{kind:'funding',maxAge:H},right:constant(0)}]}),/consecutive_requires_same_period/);
 assert.equal(evaluateRule(rule({...interval,upper:constant(30)}),inputs,4*H).hit,null);
});
test('revision selection is chronological regardless of order and rejects ambiguous equal-time revisions',()=>{
 const r=rule({op:'gt',left:close,right:constant(40)});
 const original=bar(0,30),revised=bar(0,50,H+1);
 assert.equal(evaluateRule(r,{bars:{'1h':[revised,original]}},H).hit,false);
 assert.equal(evaluateRule(r,{bars:{'1h':[revised,original]}},H+1).hit,true);
 assert.throws(()=>evaluateRule(r,{bars:{'1h':[revised,{...revised,close:51}]}},H+1),/conflicting_bar_revision/);
});
test('daily historical study reports compatible 24h horizon instead of crashing',()=>{
 const D=24*H,rows=Array.from({length:4},(_,i)=>({...bar(i*D,100+i,(i+1)*D),open:100+i,high:102+i,low:99+i}));
 const result=compareObservedWindows({coverage:{first:D,last:3*D},evaluations:[{time:D,hit:true}],events:[{time:D,hit:true}]},rows,'1d');
 assert.deepEqual(result.ranges[0].windows.map(x=>x.hours),[24]);assert.equal(result.ranges[0].windows[0].signal.count,1);
 assert.deepEqual(result.excludedHorizons,[{hours:4,reason:'not aligned with outcome period'}]);
});
test('explicit language parser supports conventional parentheses, compound context and units without guessing',()=>{
 assert.equal(explicitRuleDraft('4h RSI(14) > 40').rule.expression.children[0].left.name,'RSI');
 assert.equal(explicitRuleDraft('1h EMA(20) > 100 and funding < 0').rule.expression.children.length,2);
 assert.equal(explicitRuleDraft('4小时 RSI（14）上穿40 且 资金费率 < 0').rule.expression.children.length,2);
 assert.equal(explicitRuleDraft('4h RSI(14) > 40 or funding < -0.01%').rule.expression.children[1].right.value,-0.0001);
 for(const q of ['volume is high','4h RSI(14) > 40 and junk','funding < -0.01','1h EMA(20) > 100 and funding < 0 or basis > 0','openInterest > 100'])assert.equal(explicitRuleDraft(q),null,q);
});
test('provisional mode keeps forming observations separate and never leaks into confirmed research',()=>{
 const t=2*H+10000,inputs={bars:{'1h':[bar(0,30),bar(H,39)]},provisionalBars:{'1h':{timestamp:2*H,close:42,confirmed:false,availableAt:t}}};
 const r=rule({op:'crossUp',left:close,right:constant(40)}),p={...r,evaluationMode:'provisional'};
 assert.equal(evaluateRule(r,inputs,t).hit,false);const e=evaluateRule(p,inputs,t);
 assert.equal(e.hit,true);assert.equal(e.evaluationMode,'provisional');assert.equal(e.evidence.left.time,t);assert.equal(e.evidence.left.scheduledClose,3*H);
 assert.equal(evaluateRule(p,inputs,t-1).hit,null);assert.equal(evaluateRule(p,inputs,t+15001).hit,null);
 assert.equal(evaluateRule(p,inputs,3*H).hit,null);
 assert.throws(()=>replayObservedRule(p,inputs,[t]),/requires confirmed mode/);
 assert.throws(()=>reconstructClosedRule(p,inputs,2*H,t),/unsupported_reconstruction/);
});
import {scanSubscriptions,startLiveScan} from '../public/v3/live-scan.mjs';
test('warm stream updates only actually elapsed received candles and disconnect requires HTTP reconciliation',async()=>{
 let clock=10*H+1,calls=0;
 const raw=(t,c=100)=>({s:'BTC',i:'1h',t,T:t+H-1,o:'100',h:'110',l:'90',c:String(c),v:'1'});
 const fetcher=async(_,opts)=>{calls++;const {req}=JSON.parse(opts.body);const start=Math.ceil(req.startTime/H)*H,end=Math.floor(req.endTime/H)*H;return Response.json(Array.from({length:(end-start)/H+1},(_,i)=>raw(start+i*H)))};
 const session=createDataSession({fetcher,now:()=>clock,count:5});
 await session.candles('BTC','1h');assert.equal(calls,1);
 assert.equal(session.observeCandle(raw(10*H,105),clock),true);assert.equal(session.stats.streamElapsed,0);
 clock=11*H+1;
 // An explicitly received elapsed update, not automatic promotion.
 assert.equal(session.observeCandle(raw(10*H,106),clock),true);
 const warm=await session.candles('BTC','1h');assert.equal(warm.rows.at(-1).close,106);assert.equal(warm.rows.at(-1).availableAt,clock);assert.equal(calls,1);
 session.invalidateStream(['BTC|1h']);await session.candles('BTC','1h');assert.equal(calls,2);
 clock=13*H+1;assert.equal(session.observeCandle(raw(12*H,108),clock),false);
 await session.candles('BTC','1h');assert.equal(calls,3);
});
test('subscription scope deduplicates BTC reference and caps the session',()=>{
 const r=rule({op:'and',children:[{op:'gt',left:close,right:constant(0)},{op:'gt',left:{...close,market:'BTC'},right:constant(0)}]});
 const entries=['BTC','ETH','SOL'].map(coin=>({market:{coin}}));
 assert.equal(scanSubscriptions(entries,r).size,3);
 assert.throws(()=>scanSubscriptions(Array.from({length:401},(_,i)=>({market:{coin:'X'+i}})),r),/400/);
});

import {simulateObservedStrategy} from '../public/v3/research.mjs';
test('independent exit strategy uses observed rule and later open, with equity sizing and explicit costs',()=>{
 const entry=rule({op:'gt',left:close,right:constant(100)});
 const exitExpression={op:'lt',left:close,right:constant(100)};
 const rows=[90,110,120,80,70,60,50].map((c,i)=>({...bar(i*H,c),open:c}));
 const settings={exitExpression,holdBars:10,notional:500,initialEquity:1000,sizeMode:'equity',equityPct:50,feeBps:0,slippageBps:0,side:'long'};
 const result=simulateObservedStrategy(entry,{bars:{'1h':rows}},rows.map((_,i)=>(i+1)*H),'1h',settings);
 assert.equal(result.count,1);const trade=result.trades[0];
 assert.equal(trade.signalAt,2*H);assert.equal(trade.entryAt,3*H);assert.equal(trade.entryKnownAt,4*H);
 assert.equal(trade.exitSignalAt,4*H);assert.equal(trade.exitAt,5*H);assert.equal(trade.exitKnownAt,6*H);
 assert.equal(trade.capital,500);assert.equal(trade.beforeFunding,-125);assert.equal(result.netAfterFunding,null);assert.equal(result.realizedMaxDrawdownUSD,125);
 const truncated=simulateObservedStrategy(entry,{bars:{'1h':rows}},[H,2*H,3*H,4*H],'1h',settings);
 assert.equal(truncated.count,0);assert.ok(truncated.openPosition);assert.equal(truncated.pendingOrder.kind,'exit');
});
test('strategy ignores later price revisions for fills and does not invent missing exit',()=>{
 const entry=rule({op:'gt',left:close,right:constant(100)}),exitExpression={op:'lt',left:close,right:constant(100)};
 const rows=[90,110,120,80,70,60,50].map((c,i)=>({...bar(i*H,c),open:c}));
 const settings={exitExpression,holdBars:10,notional:500,initialEquity:1000,feeBps:0,slippageBps:0,side:'long'};
 const revised=[...rows,{...rows[3],open:1000,availableAt:7*H}];
 const result=simulateObservedStrategy(entry,{bars:{'1h':revised}},rows.map((_,i)=>(i+1)*H),'1h',settings);
 assert.equal(result.trades[0].entry,80);
 const missing=simulateObservedStrategy(entry,{bars:{'1h':rows.filter(x=>x.timestamp!==5*H)}},rows.map((_,i)=>(i+1)*H),'1h',settings);
 assert.equal(missing.count,0);assert.equal(missing.unresolved.reason,'missing_execution_bar');
});

import {previewWatchlist} from '../public/v3/migration.mjs';
test('watchlist migration validates native market identity and reports unsupported entries without truncating',()=>{
 const p=previewWatchlist('Symbol\r\n"HYPERLIQUID:BTCUSD.P",SOL\nBINANCE:BTCUSDT.P,ETHUSD,BTC',['BTC','SOL','ETH']);
 assert.deepEqual(p.mapped.map(x=>x.coin),['BTC','SOL']);assert.equal(p.unsupported.length,2);assert.equal(p.duplicates.length,1);assert.equal(p.canApply,true);
 const coins=Array.from({length:17},(_,i)=>'COIN'+i);assert.equal(previewWatchlist(coins.join(','),coins).canApply,false);
});

import {compareStrategyWindows} from '../public/v3/research.mjs';
test('rolling strategy validation uses independent windows and predeclared variants without cross-window fills',async()=>{
 const entry=rule({op:'gt',left:close,right:constant(100)}),exitExpression={op:'lt',left:close,right:constant(100)};
 const rows=[90,110,120,80,70,60,50,110,120,80,70,60].map((c,i)=>({...bar(i*H,c),open:c}));
 const times=rows.map((_,i)=>(i+1)*H),settings={exitExpression,holdBars:10,notional:500,initialEquity:1000,feeBps:0,slippageBps:0,side:'long'};
 const result=compareStrategyWindows(entry,{bars:{'1h':rows}},times,'1h',settings,{windowCount:2,holdVariants:[2,10]});
 assert.deepEqual(result.variants.map(x=>x.holdBars),[10,2]);assert.equal(result.variants[0].windows[0].count,1);
 assert.equal(result.variants[0].windows[1].from,7*H);assert.equal(result.variants[0].windows[1].netAfterFunding,null);
 const raw=JSON.stringify({inputs:{bars:{'1h':rows}},outcomePeriod:'1h',evaluationTimes:times}),options={simulation:settings,validation:{windowCount:2,holdVariants:[2]}};
 const a=await researchReport(raw,entry,options),b=await researchReport(raw,entry,options);
 assert.deepEqual(a,b);assert.equal(a.validation.variants.length,2);
});

test('independent Telegram rule consent queues exactly one event without any wallet, rejects late retry and revokes pending delivery',()=>{
 const db=new DatabaseSync(':memory:');db.exec('CREATE TABLE accounts(id INTEGER PRIMARY KEY);INSERT INTO accounts VALUES(1),(2);CREATE TABLE wallet_identities(address TEXT PRIMARY KEY,account_id INTEGER);')
 const s=attachV3Alerts(db),tg=s.telegram,clock=Date.now();tg.heartbeat('fixture_bot',clock)
 const token=new URL(tg.start(1,clock).url).searchParams.get('start')
 assert.equal(tg.complete(token,'10000001','alice',clock),true)
 const d=s.add(1,{rule:rule({op:'gt',left:close,right:constant(40)}),coins:['BTC']})
 assert.equal(tg.consent(2,d.id,true),false);assert.equal(tg.consent(1,d.id,true),true);s.setEnabled(1,d.id,true)
 const r=s.active()[0],t=Math.floor(clock/H)*H
 s.record(r,'BTC',{bars:{'1h':[bar(t-H,30)]}},t)
 const e=s.record(r,'BTC',{bars:{'1h':[bar(t,45)]}},t+H)
 assert.ok(e);assert.equal(s.record(r,'BTC',{bars:{'1h':[bar(t,45)]}},t+H),null)
 assert.deepEqual(s.pendingExternal(),[]);assert.equal(s.list(1).events[0].external_status,'PENDING')
 tg.setLocale(1,'zh-Hant');const [job]=tg.claim(t+H);assert.equal(job.id,e.id);assert.equal(job.chat,'10000001');assert.equal(job.locale,'zh-Hant');assert.match(job.message.body,/實際: 45/);assert.equal(job.message.url,'https://chats.polyease.app/v3/?event='+e.id);tg.setLocale(1,'ja');assert.equal(db.prepare('SELECT locale FROM charts_tg_queue WHERE id=?').get(e.id).locale,'zh-Hant')
 assert.deepEqual(tg.claim(t+H),[]);assert.equal(tg.ack(job.id,'SENT',t+H),true)
 assert.equal(s.list(1).events[0].external_status,'SENT')
 tg.test(1,clock);tg.unlink(1);assert.deepEqual(tg.claim(clock),[]);assert.equal(s.list(1).rules[0].external_enabled,0)
 db.close()
})

test('existing PolyEase connection requires verified wallet lookup and explicit Chats confirmation',()=>{
 const db=new DatabaseSync(':memory:');db.exec('CREATE TABLE accounts(id INTEGER PRIMARY KEY);INSERT INTO accounts VALUES(1),(2);CREATE TABLE wallet_identities(address TEXT PRIMARY KEY,account_id INTEGER);')
 const tg=attachV3Alerts(db).telegram,clock=Date.now(),wallet='0x'+'b'.repeat(40)
 db.prepare('INSERT INTO wallet_identities VALUES(?,1)').run(wallet)
 tg.heartbeat('fixture_bot',clock)
 assert.throws(()=>tg.requestReuse(2,wallet,clock),/verified_wallet_required/)
 tg.requestReuse(1,wallet,clock)
 const [r]=tg.reuseRequests(clock);assert.equal(r.wallet,wallet)
 assert.equal(tg.reuseResult(r.id,'123456789',clock),true)
 assert.equal(tg.status(1,clock).reuse,'AVAILABLE');assert.equal(tg.status(1,clock).linked,false)
 assert.throws(()=>tg.confirmReuse(2,clock),/reuse_unavailable/)
 assert.equal(tg.confirmReuse(1,clock),true);assert.equal(tg.status(1,clock).linked,true)
 assert.equal(tg.status(2,clock).linked,false)
 const token=new URL(tg.start(2,clock).url).searchParams.get('start')
 assert.equal(tg.complete(token,'123456789','fixture_user',clock),false)
 assert.equal(tg.status(1,clock).linked,true)
 db.close()
})

test('existing three-locale Telegram table upgrades atomically, preserving preference and queue locale',()=>{
 const db=new DatabaseSync(':memory:');
 db.exec("CREATE TABLE accounts(id INTEGER PRIMARY KEY); INSERT INTO accounts VALUES(1),(2); CREATE TABLE wallet_identities(address TEXT PRIMARY KEY,account_id INTEGER); CREATE TABLE charts_tg_locale(owner INTEGER PRIMARY KEY REFERENCES accounts(id),locale TEXT NOT NULL CHECK(locale IN ('zh-Hans','zh-Hant','en'))) STRICT; INSERT INTO charts_tg_locale VALUES(1,'zh-Hant')")
 const tg=attachV3Alerts(db).telegram,now=Date.now();assert.equal(tg.locale(1),'zh-Hant');assert.equal(tg.locale(2),'zh-Hans')
 tg.heartbeat('fixture_bot',now)
 const token=new URL(tg.start(1,now).url).searchParams.get('start')
 tg.setLocale(1,'ar');assert.deepEqual(tg.completeWithLocale(token,'123456789','fixture',now),{linked:true,locale:'ar'})
 for(const l of LOCALES){tg.setLocale(1,l);assert.equal(tg.locale(1),l);assert.equal(tg.locale(2),'zh-Hans')}
 tg.setLocale(1,'ko');tg.test(1,now);assert.equal(tg.claim(now)[0].locale,'ko')
 assert.throws(()=>tg.setLocale(1,'unknown'),/invalid_locale/)
 assert.throws(()=>db.prepare('UPDATE charts_tg_locale SET locale=? WHERE owner=1').run('unknown'),/CHECK/)
 assert.equal(attachV3Alerts(db).telegram.locale(1),'ko');db.close()
})

test('V3 universe starts spot while independent HIP-3 discovery is pending, keeps order and partial-source contract',async()=>{
 const {universe}=await import('../public/v3/market-data.mjs')
 let release,spotStarted=false;const calls=[]
 const gate=new Promise(r=>release=r)
 const fetcher=async(_,o)=>{
  const q=JSON.parse(o.body);calls.push(q.type+':'+(q.dex??''))
  if(q.type==='perpDexs'){await gate;return Response.json([null,{name:'xyz'},{name:'flx'}])}
  if(q.type==='spotMetaAndAssetCtxs'){spotStarted=true;return Response.json([{tokens:[{index:0,name:'USDC'},{index:1,name:'HYPE'}],universe:[{name:'@1',tokens:[1,0]}]},[{coin:'@1',dayNtlVlm:'100'}]])}
  if(q.dex==='flx')return new Response('',{status:503})
  return Response.json([{universe:[{name:q.dex?'xyz:NVDA':'BTC'}]},[{funding:'0.001',openInterest:'10',markPx:'10',oraclePx:'10'}]])
 }
 const job=universe(fetcher,{includeHIP3:true,includeSpot:true})
 try{for(let i=0;i<50&&!spotStarted;i++)await new Promise(r=>setTimeout(r,2));assert.equal(spotStarted,true)}finally{release()}
 const result=await job;assert.deepEqual(result.map(e=>e.market.coin),['BTC','@1','xyz:NVDA'])
 assert.deepEqual(result.failedSources,['flx']);assert.equal(calls.length,5)
})

test('weighted scanner refunds validated short candle responses, preserving admission ceiling and payloads',async()=>{
 let clock=100000,starts=[];
 const candle={s:'BTC',i:'1m',t:60000,T:119999,o:'1',h:'2',l:'1',c:'2',v:'1'};
 const q={body:JSON.stringify({type:'candleSnapshot',req:{coin:'BTC',interval:'1m',startTime:0,endTime:100*60000}})};
 // Estimated cost 22; actual 21. A two-request budget of 43 admits both
 // sequential requests without holding unused reserved weight.
 const tight=createWeightedFetcher({budget:43,windowMs:1000,now:()=>clock,sleep:async ms=>{clock+=ms},fetcher:async()=>{starts.push(clock);return Response.json([candle])}});
 assert.deepEqual(await (await tight.fetcher('http://fixture',q)).json(),[candle]);
 assert.deepEqual(await (await tight.fetcher('http://fixture',q)).json(),[candle]);
 assert.equal(starts[1],starts[0]);
 await tight.fetcher('http://fixture',q);assert.ok(starts[2]-starts[0]>=1000);
});
test('weighted scanner local 429 uses actual shared admission delay; upstream cooldown is never shortened',async()=>{
 for(const local of [true,false]){
  let clock=100000,calls=0,starts=[];
  const limiter=createWeightedFetcher({budget:30,windowMs:60000,now:()=>clock,sleep:async ms=>{clock+=ms},fetcher:async()=>{starts.push(clock);calls++;return calls===1?new Response('',{status:429,headers:{'Retry-After':'2',...(local?{'X-Charts-Rate-Limit':'local'}:{})}}):Response.json([])}});
  const q={body:JSON.stringify({type:'metaAndAssetCtxs'})};
  assert.equal((await limiter.fetcher('http://fixture',q)).status,429);
  assert.equal((await limiter.fetcher('http://fixture',q)).status,200);
  assert.equal(starts[1]-starts[0],local?2000:60000);
 }
});


test('canonical Hyperliquid spot identity never maps to a same-named perpetual',()=>{
 const r=previewWatchlist('HYPERLIQUID:SPOT:BTC:TRADE,HYPERLIQUID:SPOT:@107:TRADE,HYPERLIQUID:SPOT:PURR/USDC:TRADE',['BTC','@107','PURR/USDC']);
 assert.deepEqual(r.mapped.map(x=>x.coin),['@107','PURR/USDC']);assert.equal(r.unsupported.length,1);assert.equal(r.unsupported[0].input,'HYPERLIQUID:SPOT:BTC:TRADE');
});

test('a late Telegram acknowledgement replaces the restart-sweep UNKNOWN guess, but never after 15 minutes',()=>{
 const db=new DatabaseSync(':memory:');
 db.exec("CREATE TABLE accounts(id INTEGER PRIMARY KEY); INSERT INTO accounts VALUES(1); CREATE TABLE wallet_identities(address TEXT PRIMARY KEY,account_id INTEGER)")
 const tg=attachV3Alerts(db).telegram,now=Date.now()
 tg.heartbeat('fixture_bot',now)
 const token=new URL(tg.start(1,now).url).searchParams.get('start');tg.completeWithLocale(token,'123456789','fixture',now)
 tg.test(1,now);const [a]=tg.claim(now)
 tg.claim(now+61000) // sweep: claimed send without ack becomes UNKNOWN
 assert.equal(db.prepare('SELECT status FROM charts_tg_queue WHERE id=?').get(a.id).status,'UNKNOWN')
 assert.equal(tg.ack(a.id,'SENT',now+70000),true)
 assert.equal(db.prepare('SELECT status FROM charts_tg_queue WHERE id=?').get(a.id).status,'SENT')
 assert.equal(tg.ack(a.id,'FAILED',now+80000),false,'a definite result is final')
 tg.heartbeat('fixture_bot',now+200000);tg.test(1,now+200000);const [b]=tg.claim(now+200000);tg.claim(now+261000)
 assert.equal(tg.ack(b.id,'SENT',now+261000+900001),false,'too late')
 assert.equal(tg.ack(b.id,'UNKNOWN',now+262000),false,'an UNKNOWN ack never rewrites')
 db.close()
})
