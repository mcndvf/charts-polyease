import test from 'node:test'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {validHlRateLimit,attachHlRateLimits} from '../services/accounts/hl-rate-limit.mjs'
import {hlRateEvent} from '../public/hl-rate-telemetry.mjs'
import {HL_RATE_SOURCES} from '../public/hl-rate-types.mjs'
import {createInfoRotator} from '../public/market-transport.mjs'

const visitor='a'.repeat(32)
const body=(events,extra={})=>({visitor,device:'desktop',locale:'ja',test:false,events,...extra})

test('only anonymous type, source and count are accepted',()=>{
 assert.ok(validHlRateLimit(body([{type:'l2Book',source:'upstream',count:3}])))
 assert.ok(validHlRateLimit(body([{type:'other',source:'browser_budget',count:1},{type:'other',source:'cooldown',count:1}])))
 assert.equal(validHlRateLimit(body([{type:'l2Book',source:'upstream',count:1,user:'0x1'}])),false)
 assert.equal(validHlRateLimit(body([{type:'free text',source:'upstream',count:1}])),false)
 assert.equal(validHlRateLimit(body([{type:'l2Book',source:'server',count:1}])),false)
 assert.equal(validHlRateLimit(body([{type:'l2Book',source:'upstream',count:0}])),false)
 assert.equal(validHlRateLimit(body([{type:'l2Book',source:'upstream',count:1},{type:'l2Book',source:'upstream',count:1}])),false)
 assert.equal(validHlRateLimit(body([],{})),false)
 assert.equal(validHlRateLimit({...body([{type:'l2Book',source:'upstream',count:1}]),wallet:'0x1'}),false)
})

test('daily rows aggregate by type and source and keep unknown locales generic',()=>{
 const db=new DatabaseSync(':memory:'),store=attachHlRateLimits(db),now=Date.parse('2026-12-04T10:00:00Z')
 store.record(body([{type:'l2Book',source:'upstream',count:2}]),null,now)
 store.record(body([{type:'l2Book',source:'upstream',count:5}]),7,now+1000)
 store.record(body([{type:'portfolio',source:'cooldown',count:1}],{locale:'xx'}),null,now)
 const rows=db.prepare('SELECT type,source,locale,count,account_id FROM charts_hl_rate_limit_daily ORDER BY type').all().map(r=>({...r}))
 assert.deepEqual(rows,[{type:'l2Book',source:'upstream',locale:'ja',count:7,account_id:7},{type:'portfolio',source:'cooldown',locale:'unknown',count:1,account_id:null}])
})

test('client events never carry free-form request types or sources',()=>{
 assert.deepEqual(hlRateEvent('l2Book','upstream'),{type:'l2Book',source:'upstream'})
 assert.deepEqual(hlRateEvent('someNewType','x'),{type:'other',source:'browser_budget'})
 assert.deepEqual(HL_RATE_SOURCES,['upstream','cooldown','browser_budget'])
})

test('the info rotator still returns a 429 to callers after recording it',async()=>{
 const fetcher=async()=>new Response('{}',{status:429,headers:{'Retry-After':'7'}})
 const r=createInfoRotator({fetcher,endpoints:['https://api.hyperliquid.xyz/info']})
 const res=await r.request('https://api.hyperliquid.xyz/info',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({type:'l2Book',coin:'BTC'})})
 assert.equal(res.status,429)
})

test('operations summary separates Hyperliquid 429s from requests held back in the browser',async()=>{
 const {collectHlRateLimits}=await import('../ops/phase1/charts-hl-rate-limits.mjs')
 const db=new DatabaseSync(':memory:'),store=attachHlRateLimits(db),now=Date.parse('2026-12-04T10:00:00Z')
 assert.equal(collectHlRateLimits(new DatabaseSync(':memory:'),{days:1,now}).telemetry,'NOT_INSTALLED')
 store.record(body([{type:'l2Book',source:'upstream',count:2},{type:'l2Book',source:'cooldown',count:9}]),null,now)
 store.record({...body([{type:'portfolio',source:'browser_budget',count:4}]),visitor:'b'.repeat(32)},null,now)
 store.record(body([{type:'l2Book',source:'upstream',count:50}],{test:true}),null,now)
 const d=collectHlRateLimits(db,{days:1,now})
 assert.equal(d.production.upstream.events,2);assert.equal(d.production.cooldown.events,9);assert.equal(d.production.browser_budget.events,4)
 assert.equal(d.production.visitors,2);assert.equal(d.tests.upstream.events,50)
 assert.equal(d.types[0].key,'l2Book');assert.equal(d.daily[0].key,'2026-12-04')
})

test('detailed anonymous telemetry preserves version, module, weights and occurrence vs report time; reset rejects older detailed events',async()=>{
 const {collectHlRateLimits}=await import('../ops/phase1/charts-hl-rate-limits.mjs'),db=new DatabaseSync(':memory:'),store=attachHlRateLimits(db),now=Date.parse('2026-12-05T20:00:00Z')
 const e={type:'activeAssetData',source:'browser_budget',count:2,module:'capacity',version:'a'.repeat(20),firstAt:now-3000,lastAt:now-1000,weight:20,used:820,remaining:0}
 assert.equal(validHlRateLimit(body([e])),true);assert.equal(validHlRateLimit(body([{...e,module:'wallet address'}])),false)
 store.record(body([e]),null,now);store.record(body([{...e,firstAt:now+1000,lastAt:now+2000,count:1,used:900}]),null,now+3000)
 let d=collectHlRateLimits(db,{days:1,now:now+3000});assert.equal(d.production.browser_budget.events,3);assert.equal(d.details[0].count,3);assert.equal(d.details[0].firstEventAt,now-3000);assert.equal(d.details[0].lastEventAt,now+2000);assert.equal(d.details[0].lastReportAt,now+3000);assert.equal(d.details[0].used,900);assert.equal(d.details[0].remaining,0)
 db.exec('DELETE FROM charts_hl_rate_limit_daily; DELETE FROM charts_hl_rate_limit_detail;');db.prepare('INSERT INTO charts_hl_rate_limit_baseline VALUES(1,?)').run(now+4000)
 store.record(body([e]),null,now+5000);d=collectHlRateLimits(db,{days:1,now:now+5000});assert.equal(d.production.browser_budget.events,0);assert.equal(d.resetAt,now+4000)
})

test('non-destructive checkpoint resets every window and counts only increments on existing aggregate keys',async()=>{
 const {collectHlRateLimits,checkpointHlRateLimits}=await import('../ops/phase1/charts-hl-rate-limits.mjs'),db=new DatabaseSync(':memory:'),store=attachHlRateLimits(db),now=Date.parse('2026-12-06T20:00:00Z')
 const e={type:'candleSnapshot',source:'browser_budget',count:4,module:'chart-history',version:'a'.repeat(20),firstAt:now-3000,lastAt:now-1000,weight:29,used:950,remaining:10}
 store.record(body([e]),null,now);store.record(body([e],{test:true}),null,now)
 checkpointHlRateLimits(db,{now:now+1000})
 for(const days of [1,7,30]){const r=collectHlRateLimits(db,{days,now:now+1000});assert.equal(r.production.browser_budget.events,0);assert.equal(r.tests.browser_budget.events,0);assert.equal(r.details.length,0);assert.equal(r.resetAt,now+1000)}
 assert.equal(db.prepare('SELECT sum(count) n FROM charts_hl_rate_limit_daily').get().n,8)
 store.record(body([e]),null,now+2000)
 store.record(body([{...e,count:2,firstAt:now+2000,lastAt:now+3000}]),null,now+4000)
 const r=collectHlRateLimits(db,{days:7,now:now+4000});assert.equal(r.production.browser_budget.events,2);assert.equal(r.production.visitors,1);assert.equal(r.details[0].count,2);assert.equal(r.details[0].firstEventAt,null);assert.equal(r.details[0].lastEventAt,now+3000)
 checkpointHlRateLimits(db,{now:now+5000});assert.equal(collectHlRateLimits(db,{days:7,now:now+5000}).production.browser_budget.events,0);assert.equal(db.prepare('SELECT sum(count) n FROM charts_hl_rate_limit_daily').get().n,10);db.close()
})

test('server upstream and account HTTP 429s are separate from browser visitors and honor exact checkpoint',async()=>{
 const {collectHlRateLimits,checkpointHlRateLimits}=await import('../ops/phase1/charts-hl-rate-limits.mjs'),db=new DatabaseSync(':memory:'),store=attachHlRateLimits(db),now=Date.parse('2026-12-07T18:46:07Z')
 store.recordServer('hl_upstream','wallet-alert','userFillsByTime',now);store.recordServer('account_http','account-api','hl-rate-limit',now+1)
 const d=collectHlRateLimits(db,{days:1,now:now+2});assert.equal(d.server.hl_upstream,1);assert.equal(d.server.account_http,1);assert.equal(d.production.visitors,0);assert.equal(d.production.upstream.events,0)
 checkpointHlRateLimits(db,{now:now+3});assert.equal(collectHlRateLimits(db,{days:7,now:now+4}).server.hl_upstream,0)
 store.recordServer('hl_upstream','follow-reconcile','orderStatus',now+4);assert.equal(collectHlRateLimits(db,{days:30,now:now+4}).server.hl_upstream,1);assert.equal(db.prepare('SELECT sum(count) n FROM charts_server_rate_limit').get().n,3);db.close()
})

test('HL telemetry retry uses its own endpoint and retains explicitly rejected batches',async()=>{
 const {createUsageSender}=await import('../public/usage-transport.mjs');let now=1000,ok=false,calls=[],timers=[]
 const sender=createUsageSender({path:'/account/api/hl-rate-limit',key:'charts.hl-rate-limit.retry.v1',now:()=>now,schedule:(fn,ms)=>{timers.push({fn,ms});return fn},cancel:()=>{},fetcher:async(url,o)=>{calls.push([url,JSON.parse(o.body)]);return new Response('{}',{status:ok?200:429,headers:{'Retry-After':'3'}})}})
 const payload=body([{type:'meta',source:'upstream',count:3}]);assert.ok(sender.enqueue(payload));await new Promise(r=>setImmediate(r));assert.equal(sender.pending,1);assert.equal(timers[0].ms,3000);now+=3000;ok=true;timers.shift().fn();await new Promise(r=>setImmediate(r));assert.equal(sender.pending,0);assert.deepEqual(calls,[['/account/api/hl-rate-limit',payload],['/account/api/hl-rate-limit',payload]])
})

test('research daily quota metrics have independent non-destructive checkpoint and unknown historical boundary',async()=>{
 const {collectHlRateLimits,checkpointHlRateLimits}=await import('../ops/phase1/charts-hl-rate-limits.mjs'),db=new DatabaseSync(':memory:'),now=Date.parse('2026-12-08T01:31:05Z');attachHlRateLimits(db);checkpointHlRateLimits(db,{now});const old=[{day:'2026-12-08',kind:'portfolio',count:4}];assert.equal(collectHlRateLimits(db,{now,days:7,researchRows:old}).research.telemetry,'PARTIAL');checkpointHlRateLimits(db,{now:now+1000,researchRows:old});assert.equal(collectHlRateLimits(db,{now:now+1000,days:7,researchRows:old}).research.events,0);const next=[{...old[0],count:6},{day:'2026-12-08',kind:'meta',count:1}];assert.equal(collectHlRateLimits(db,{now:now+2000,days:7,researchRows:next}).research.events,3);assert.equal(collectHlRateLimits(db,{now:now+2000,days:7}).research.events,null);db.close()
})

test('a real upstream 429 retains anonymous admission-time quota diagnostics without an extra ledger read',async()=>{
 const {createInfoBudget,DIRECT_INFO}=await import('../public/market-transport.mjs'),{_test}=await import('../public/hl-rate-telemetry.mjs');const priorWindow=globalThis.window,priorDoc=globalThis.document;let calls=0
 globalThis.window={};globalThis.document={querySelector:()=>null};const budget=createInfoBudget({now:()=>1000});await budget.reserve(20,'account')
 try{const r=createInfoRotator({now:()=>1000,budget,fetcher:async()=>{calls++;return new Response('',{status:429})}});const out=await r.request(DIRECT_INFO,{method:'POST',body:JSON.stringify({type:'spotClearinghouseState'})},{priority:'position',module:'account'});assert.equal(out.status,429);assert.equal(calls,1);const event=[..._test.pending.values()].find(e=>e.source==='upstream');assert.equal(event.weight,2);assert.equal(event.used,22);assert.equal(event.remaining,898);assert.ok(validHlRateLimit(body([event])));const db=new DatabaseSync(':memory:');attachHlRateLimits(db).record(body([event]),null,Date.now());const row=db.prepare('SELECT weight,used,remaining FROM charts_hl_rate_limit_detail').get();assert.equal(row.used,22);assert.equal(row.remaining,898);db.close()}
 finally{_test.flush();if(priorWindow===undefined)delete globalThis.window;else globalThis.window=priorWindow;if(priorDoc===undefined)delete globalThis.document;else globalThis.document=priorDoc}
})

 test('leaderboard rate counts use the existing independent research checkpoint without changing browser or /info server totals',async()=>{
 const {collectHlRateLimits,checkpointHlRateLimits}=await import('../ops/phase1/charts-hl-rate-limits.mjs'),db=new DatabaseSync(':memory:'),now=Date.parse('2026-12-12T19:25:00Z');attachHlRateLimits(db);const old=[{day:'2026-12-12',kind:'leaderboard',count:1}];checkpointHlRateLimits(db,{now,researchRows:old});const d=collectHlRateLimits(db,{now:now+1000,researchRows:[{...old[0],count:2}]});assert.equal(d.research.events,1);assert.deepEqual(d.research.details,[{day:'2026-12-12',type:'leaderboard',count:1}]);assert.equal(d.production.upstream.events,0);assert.equal(d.server.hl_upstream,0);db.close()
})
