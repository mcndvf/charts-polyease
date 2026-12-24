import test from 'node:test'
import assert from 'node:assert/strict'
import {createInfoRotator,createInfoBudget,estimatedInfoWeight,historyRetryDelay,DIRECT_INFO,BACKUP_INFO} from '../public/market-transport.mjs'
const opts={method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({type:'allMids'})}
test('read-only endpoint failover, sticky backup, cooldown and primary recovery',async()=>{
 let now=1000,down=true;const seen=[]
 const r=createInfoRotator({now:()=>now,fetcher:async url=>{seen.push(url);return down&&url===DIRECT_INFO?new Response('',{status:503}):Response.json({BTC:'100'})}})
 assert.deepEqual(await (await r.request(DIRECT_INFO,opts)).json(),{BTC:'100'})
 assert.deepEqual(seen,[DIRECT_INFO,BACKUP_INFO])
 await r.request(DIRECT_INFO,opts);assert.equal(seen.at(-1),BACKUP_INFO)
 down=false;now+=15001;await r.request(DIRECT_INFO,opts);assert.equal(seen.at(-1),DIRECT_INFO)
 assert.equal(r.status()[0].failures,0)
})
test('timeouts, 429 cooldown, Retry-After and both endpoints down are bounded',async()=>{
 let now=1000,calls=0
 const r=createInfoRotator({now:()=>now,timeoutMs:20,fetcher:async(url,o)=>{calls++;if(url===DIRECT_INFO)return new Response('',{status:429,headers:{'Retry-After':'90'}});return new Promise((_,reject)=>{o.signal.addEventListener('abort',()=>reject(o.signal.reason),{once:true});setTimeout(()=>reject(Error('timeout')),25)})}})
 assert.equal((await r.request(DIRECT_INFO,opts)).status,429)
 assert.equal(calls,1);assert.equal((await r.request(DIRECT_INFO,opts)).status,429);assert.equal(calls,1)
 assert.equal(r.status()[0].until,91000)
})
test('invalid response triggers failover, 4xx and writes never replay, cancellation respected',async()=>{
 const seen=[];const r=createInfoRotator({fetcher:async(url,o)=>{seen.push(url);if(o.signal?.aborted)throw o.signal.reason;return url===DIRECT_INFO?new Response('<html>'):Response.json({BTC:'100'})}})
 assert.equal((await r.request(DIRECT_INFO,opts)).status,200);assert.deepEqual(seen,[DIRECT_INFO,BACKUP_INFO])
 const calls=[];const bad=createInfoRotator({fetcher:async url=>{calls.push(url);return new Response('',{status:400})}})
 assert.equal((await bad.request(DIRECT_INFO,opts)).status,400);assert.deepEqual(calls,[DIRECT_INFO])
 await bad.request('https://api.hyperliquid.xyz/exchange',{...opts,body:JSON.stringify({action:{type:'order'},signature:'test'})})
 assert.deepEqual(calls,[DIRECT_INFO,'https://api.hyperliquid.xyz/exchange'])
 const c=new AbortController();c.abort();await assert.rejects(()=>bad.request(DIRECT_INFO,{...opts,signal:c.signal}));assert.equal(calls.length,2)
})
test('valid null subAccounts must not quarantine either healthy endpoint or block account reads',async()=>{
 for(const primaryDown of [false,true]){
  const seen=[],r=createInfoRotator({fetcher:async(url,o)=>{
   const q=JSON.parse(o.body);seen.push([url,q.type])
   if(primaryDown&&url===DIRECT_INFO)return new Response('',{status:503})
   return Response.json(q.type==='subAccounts'?null:{assetPositions:[],marginSummary:{accountValue:'100'}})
  }})
  const sub=await r.request(DIRECT_INFO,{...opts,body:JSON.stringify({type:'subAccounts',user:'0x'+'a'.repeat(40)})})
  assert.equal(sub.status,200);assert.equal(await sub.json(),null)
  const state=await r.request(DIRECT_INFO,{...opts,body:JSON.stringify({type:'clearinghouseState',user:'0x'+'a'.repeat(40)})})
  assert.equal(state.status,200);assert.equal((await state.json()).marginSummary.accountValue,'100')
  assert.equal(seen.length,primaryDown?3:2)
  assert.equal(r.status()[primaryDown?1:0].failures,0)
 }
})
test('unexpected null for an unrelated info request remains invalid',async()=>{
 const seen=[],r=createInfoRotator({fetcher:async(url)=>{seen.push(url);return Response.json(url===DIRECT_INFO?null:{BTC:'100'})}})
 assert.deepEqual(await(await r.request(DIRECT_INFO,opts)).json(),{BTC:'100'})
 assert.deepEqual(seen,[DIRECT_INFO,BACKUP_INFO])
})
test('shared background weight budget reserves capacity for user-initiated balance recheck',async()=>{
 let now=1000,calls=0
 const r=createInfoRotator({now:()=>now,backgroundLimit:40,tradeLimit:80,fetcher:async()=>{calls++;return Response.json({ok:true})}})
 const query={...opts,body:JSON.stringify({type:'activeAssetData'})}
 for(let i=0;i<2;i++)assert.equal((await r.request(DIRECT_INFO,query)).status,200)
 const limited=await r.request(DIRECT_INFO,query)
 assert.equal(limited.status,429);assert.equal(limited.headers.get('Retry-After'),'60');assert.equal(calls,2)
 assert.equal((await r.request(DIRECT_INFO,query,{priority:true})).status,200)
 assert.equal((await r.request(DIRECT_INFO,query,{priority:true})).status,200)
 assert.equal((await r.request(DIRECT_INFO,query,{priority:true})).status,429)
 assert.equal(calls,4);assert.equal(r.status()[0].failures,0)
 now+=60001;assert.equal((await r.request(DIRECT_INFO,query)).status,200)
})

test('two browser tabs coordinate rolling admission and refund under the same lock',async()=>{
 let now=1000,raw=null,tail=Promise.resolve()
 const storage={getItem:()=>raw,setItem:(_k,v)=>{raw=v}},locks={request:(_k,fn)=>{const p=tail.then(fn);tail=p.catch(()=>{});return p}}
 const opts={now:()=>now,storage,locks,backgroundLimit:40,tradeLimit:80}
 const a=createInfoBudget(opts),b=createInfoBudget(opts)
 const [x,y,z]=await Promise.all([a.reserve(20),b.reserve(20),a.reserve(20)])
 assert.ok(x.id&&y.id);assert.equal(z.id,undefined)
 await a.settle(x.id,2);assert.ok((await b.reserve(18)).id)
 await b.cooldown(now+90000);assert.equal((await a.reserve(2,true)).until,91000)
 now+=90001;assert.ok((await b.reserve(2)).id)
})
test('large response weights are reserved before network concurrency',async()=>{
 assert.equal(estimatedInfoWeight({type:'perpDexs'}),20)
 assert.equal(estimatedInfoWeight({type:'userFills'}),120)
 assert.equal(estimatedInfoWeight({type:'candleSnapshot',req:{interval:'1m',startTime:0,endTime:600*60000}}),31)
 let calls=0,done
 const r=createInfoRotator({backgroundLimit:150,tradeLimit:200,fetcher:()=>{calls++;return new Promise(resolve=>done=resolve)}})
 const q={...opts,body:JSON.stringify({type:'userFills'})}
 const first=r.request(DIRECT_INFO,q)
 await new Promise(resolve=>setTimeout(resolve,0))
 assert.equal((await r.request(DIRECT_INFO,q)).status,429);assert.equal(calls,1)
 done(Response.json([]));assert.equal((await first).status,200)
})

test('history retry honors shared budget and upstream Retry-After, including HTTP dates',()=>{
 const now=1800000000000
 assert.equal(historyRetryDelay({status:429,retryAfter:'90'},1,now),90000)
 assert.equal(historyRetryDelay({status:429,retryAfter:'1'},1,now),1000)
 assert.equal(historyRetryDelay({status:429,retryAfter:new Date(now+120000).toUTCString()},1,now),120000)
 assert.equal(historyRetryDelay({status:429},1,now),60000)
 assert.equal(historyRetryDelay({status:429},9,now),300000)
 assert.equal(historyRetryDelay({status:503},2,now),4000)
 assert.equal(historyRetryDelay({status:404},1,now),null)
 assert.equal(historyRetryDelay({status:400},1,now),null)
})

test('current positions and active chart retain independent headroom under repeated background admission; trade reserve is unchanged',async()=>{
 let calls=0
 const r=createInfoRotator({backgroundLimit:900,tradeLimit:1100,fetcher:async()=>{calls++;return Response.json({ok:true})}})
 const q={...opts,body:JSON.stringify({type:'meta'})}
 for(let i=0;i<41;i++)assert.equal((await r.request(DIRECT_INFO,q)).status,200)
 const limited=await r.request(DIRECT_INFO,q);assert.equal(limited.status,429);assert.equal(limited.headers.get('X-Charts-Rate-Limit'),'local');assert.equal(calls,41)
 assert.equal((await r.request(DIRECT_INFO,q,{priority:'account'})).status,429)
 const positions={...opts,body:JSON.stringify({type:'subAccounts',user:'0x'+'a'.repeat(40)})}
 for(let i=0;i<5;i++)assert.equal((await r.request(DIRECT_INFO,positions,{priority:'position'})).status,200)
 assert.equal((await r.request(DIRECT_INFO,positions,{priority:'position'})).status,429)
 const candle={...opts,body:JSON.stringify({type:'candleSnapshot',req:{coin:'xyz:SNXX',interval:'1d',startTime:0,endTime:500*86400000}})}
 assert.equal((await r.request(DIRECT_INFO,candle,{priority:'chart'})).status,200)
 assert.equal((await r.request(DIRECT_INFO,q,{priority:'chart'})).status,200)
 assert.equal((await r.request(DIRECT_INFO,q,{priority:'chart'})).status,429)
 for(let i=0;i<2;i++)assert.equal((await r.request(DIRECT_INFO,q,{priority:'capacity'})).status,200)
 assert.equal((await r.request(DIRECT_INFO,q,{priority:'capacity'})).status,429)
 for(let i=0;i<5;i++)assert.equal((await r.request(DIRECT_INFO,q,{priority:true})).status,200)
 assert.equal((await r.request(DIRECT_INFO,q,{priority:true})).status,429);assert.equal(calls,55)
 const upstream=createInfoRotator({fetcher:async()=>new Response('',{status:429,headers:{'Retry-After':'90'}})})
 const result=await upstream.request(DIRECT_INFO,positions,{priority:'position'})
 assert.equal(result.headers.get('X-Charts-Rate-Limit'),'upstream');assert.equal(result.headers.get('Retry-After'),'90')
})
test('chart admission cannot consume the remaining current-position quota',async()=>{
 const budget=createInfoBudget()
 for(let i=0;i<41;i++)assert.ok((await budget.reserve(20)).id)
 assert.ok((await budget.reserve(40,'chart')).id)
 assert.equal((await budget.reserve(2,'chart')).id,undefined)
 assert.ok((await budget.reserve(20,'position')).id)
 assert.ok((await budget.reserve(80,'position')).id)
 assert.equal((await budget.reserve(2,'position')).id,undefined)
 assert.ok((await budget.reserve(40,'capacity')).id)
 assert.equal((await budget.reserve(2,'capacity')).id,undefined)
 assert.ok((await budget.reserve(100,true)).id)
})

test('fixed-weight successful reads avoid redundant cross-tab quota lock and write; dynamic refunds still settle',async()=>{
 let now=1800000000000,locked=0,writes=0,stored=null,calls=0
 const storage={getItem:()=>stored,setItem:(_,value)=>{writes++;stored=value}}
 const locks={request:async(_,fn)=>{locked++;return fn()}}
 const budget=createInfoBudget({now:()=>now,storage,locks})
 const r=createInfoRotator({now:()=>now,budget,fetcher:async(_,o)=>{
  calls++;const q=JSON.parse(o.body)
  return Response.json(q.type==='subAccounts'?null:q.type==='userFills'?[]:q.type==='candleSnapshot'?[{s:'BTC'}]:{BTC:'100'})
 }})
 const post=q=>r.request(DIRECT_INFO,{method:'POST',body:JSON.stringify(q)})
 for(let i=0;i<6;i++)assert.equal((await post({type:'allMids'})).status,200)
 assert.equal(calls,6);assert.equal(locked,6);assert.equal(writes,6)
 assert.equal((await post({type:'subAccounts',user:'0x'+'a'.repeat(40)})).status,200)
 assert.equal(locked,7);assert.equal(writes,7)
 const raw=await post({type:'userFills',user:'0x'+'a'.repeat(40)})
 assert.deepEqual(await raw.json(),[]);assert.equal(locked,9);assert.equal(writes,9)
 const req={coin:'BTC',interval:'1m',startTime:now-600*60000,endTime:now}
 await post({type:'candleSnapshot',req});assert.equal(locked,11);assert.equal(writes,11)
 assert.deepEqual(JSON.parse(stored).spent.map(x=>x.weight),[2,2,2,2,2,2,20,20,21])
 // The next browser/tab observes precisely the same admission accounting.
 const second=createInfoBudget({now:()=>now,storage,locks,backgroundLimit:75,tradeLimit:75})
 assert.equal((await second.reserve(3)).source,'local')
})

test('local admission retry waits until enough weight expires, including staggered protected lanes',async()=>{
 const start=1800000000000;let t=start
 const budget=createInfoBudget({now:()=>t})
 assert.ok((await budget.reserve(20)).id)
 t+=5000;assert.ok((await budget.reserve(20)).id)
 t+=5000;for(let i=0;i<39;i++)assert.ok((await budget.reserve(20)).id)
 // Background ceiling 820, first two entries only release 40.
 const denied=await budget.reserve(60)
 assert.equal(denied.source,'local');assert.equal(denied.until,start+70000)
 t=start+60000;assert.equal((await budget.reserve(60)).until,start+70000)
 t=start+65000;assert.equal((await budget.reserve(60)).until,start+70000)
 t=start+70000;assert.ok((await budget.reserve(60)).id)
 // A chart debit expiring restores the reserved headroom, not additional
 // background capacity. The earliest viable time is the later background expiry.
 t=start
 const other=createInfoBudget({now:()=>t})
 assert.ok((await other.reserve(40,'chart')).id)
 t+=5000
 for(let i=0;i<41;i++)assert.ok((await other.reserve(20)).id)
 assert.equal((await other.reserve(20)).until,start+65000)
 t=start+60000;assert.equal((await other.reserve(20)).until,start+65000)
 t=start+65000;assert.ok((await other.reserve(20)).id)
})

test('foreground capacity reserve survives background saturation without borrowing position, chart or execution reserve',async()=>{
 let t=1000
 const budget=createInfoBudget({now:()=>t})
 for(let i=0;i<41;i++)assert.ok((await budget.reserve(20)).id)
 assert.equal((await budget.reserve(20)).source,'local')
 assert.equal((await budget.reserve(20,'account')).source,'local')
 assert.ok((await budget.reserve(20,'capacity')).id)
 assert.ok((await budget.reserve(20,'capacity')).id)
 const denied=await budget.reserve(20,'capacity')
 assert.equal(denied.source,'local');assert.equal(denied.until,t+60000)
 assert.ok((await budget.reserve(100,'position')).id)
 assert.ok((await budget.reserve(40,'chart')).id)
 assert.ok((await budget.reserve(100,true)).id)
 assert.equal((await budget.reserve(2,true)).source,'local')
 await budget.cooldown(t+90000)
 t+=60000
 assert.equal((await budget.reserve(20,'capacity')).source,'upstream')
 t+=30001
 assert.ok((await budget.reserve(20,'capacity')).id)
})

test('historical backfill cannot consume the full shared ordinary budget; actual settlement releases unused weight',async()=>{
 let t=1000;const b=createInfoBudget({now:()=>t})
 const a=await b.reserve(120,'history');assert.ok(a.id)
 assert.ok((await b.reserve(120,'history')).id)
 assert.ok((await b.reserve(120,'history')).id)
 assert.equal((await b.reserve(120,'history')).source,'local')
 await b.settle(a.id,20)
 assert.ok((await b.reserve(100,'history')).id)
 assert.ok((await b.reserve(20,'position')).id)
 assert.ok((await b.reserve(40,'chart')).id)
 assert.ok((await b.reserve(100,true)).id)
})

test('foreground-safe deferred admission waits for a variable reservation refund without increasing caps',async()=>{
 let release,calls=0
 const rotator=createInfoRotator({backgroundLimit:150,tradeLimit:200,fetcher:async(_,o)=>{calls++;if(JSON.parse(o.body).type==='userFills'&&calls===1)return new Promise(r=>release=r);return Response.json([])}})
 const q={...opts,body:JSON.stringify({type:'userFills'})}
 const a=rotator.request(DIRECT_INFO,q);while(!release)await new Promise(r=>setTimeout(r,1))
 const b=rotator.request(DIRECT_INFO,q,{waitForRefund:true});await new Promise(r=>setTimeout(r,10));assert.equal(calls,1)
 release(Response.json([]));assert.equal((await a).status,200);assert.equal((await b).status,200);assert.equal(calls,2)
})
test('denial reports actual used and lane-specific remaining weights',async()=>{
 const b=createInfoBudget();for(let i=0;i<41;i++)assert.ok((await b.reserve(20)).id)
 const r=await b.reserve(20);assert.equal(r.used,820);assert.equal(r.remaining,0)
})

test('admission waits for multiple in-flight refunds within one bounded wait, without borrowing execution reserve',async()=>{
 let calls=0;const releases=[]
 const rotator=createInfoRotator({backgroundLimit:250,tradeLimit:350,fetcher:async(_,o)=>{
  calls++;const q=JSON.parse(o.body)
  if(q.type==='userFills')return new Promise(resolve=>releases.push(resolve))
  return Response.json({})
 }})
 const q={...opts,body:JSON.stringify({type:'userFills'})}
 const first=rotator.request(DIRECT_INFO,q),second=rotator.request(DIRECT_INFO,q)
 while(releases.length<2)await new Promise(r=>setTimeout(r,1))
 // A third 120-weight request needs both of the smaller 60-weight refunds.
 const third=rotator.request(DIRECT_INFO,q,{waitForRefund:true})
 await new Promise(r=>setTimeout(r,5));assert.equal(calls,2)
 releases[0](Response.json(Array(800).fill({})))
 await first;await new Promise(r=>setTimeout(r,5));assert.equal(calls,2)
 releases[1](Response.json(Array(800).fill({})))
 await second
 while(releases.length<3)await new Promise(r=>setTimeout(r,1))
 releases[2](Response.json([]));assert.equal((await third).status,200);assert.equal(calls,3)
})

test('wallet history waits for a real shared slot, then sends exactly once',async()=>{
 let calls=0,tries=0;const budget={reserve:async()=>++tries===1?{source:'local',until:Date.now()+20,used:960,remaining:0}:{id:'1'},settle:async()=>{}}
 const r=createInfoRotator({budget,fetcher:async()=>{calls++;return Response.json([])}})
 const pending=r.request(DIRECT_INFO,{...opts,body:JSON.stringify({type:'userFills'})},{priority:'chart',waitForBudget:true})
 await new Promise(r=>setTimeout(r,5));assert.equal(calls,0);assert.equal((await pending).status,200);assert.equal(calls,1);assert.equal(tries,2)
})
test('queued wallet history is cancelled on session change, and upstream cooldown is not queued',async()=>{
 let calls=0,source='local';const budget={reserve:async()=>({source,until:Date.now()+60000,used:900,remaining:0})}
 const r=createInfoRotator({budget,fetcher:async()=>{calls++;return Response.json([])}}),controller=new AbortController()
 const q={...opts,body:JSON.stringify({type:'userFunding'}),signal:controller.signal}
 const pending=r.request(DIRECT_INFO,q,{priority:'history',waitForBudget:true});await new Promise(r=>setTimeout(r,5));controller.abort();await assert.rejects(pending,e=>e.name==='AbortError');assert.equal(calls,0)
 source='upstream';assert.equal((await r.request(DIRECT_INFO,{...q,signal:undefined},{priority:'history',waitForBudget:true})).status,429);assert.equal(calls,0)
})

test('dispatch gate prevents queued requests from reaching either host after an upstream 429',async()=>{
 let calls=0,release;const r=createInfoRotator({dispatchWidth:1,dispatchGap:0,fetcher:async()=>{calls++;return new Promise(resolve=>release=resolve)}})
 const q={...opts,body:JSON.stringify({type:'meta'})};const first=r.request(DIRECT_INFO,q)
 while(!release)await new Promise(r=>setTimeout(r,1))
 const queued=[r.request(DIRECT_INFO,{...q,body:JSON.stringify({type:'subAccounts'})}),r.request(DIRECT_INFO,{...q,body:JSON.stringify({type:'candleSnapshot'})})]
 await new Promise(r=>setTimeout(r,5));assert.equal(calls,1);release(new Response('',{status:429,headers:{'Retry-After':'60'}}))
 assert.equal((await first).status,429);for(const p of queued)assert.equal((await p).status,429);assert.equal(calls,1)
})
test('ordinary dispatch is bounded and cancellation releases an unsent debit; trade validation remains independent',async()=>{
 let calls=0,active=0,peak=0;const releases=[];const r=createInfoRotator({dispatchWidth:2,dispatchGap:0,fetcher:async(_,o)=>{calls++;active++;peak=Math.max(peak,active);return new Promise(resolve=>releases.push(()=>{active--;resolve(Response.json({ok:true}))}))}})
 const a=r.request(DIRECT_INFO,opts),b=r.request(DIRECT_INFO,opts);while(releases.length<2)await new Promise(r=>setTimeout(r,1))
 const c=new AbortController(),queued=r.request(DIRECT_INFO,{...opts,signal:c.signal});await new Promise(r=>setTimeout(r,5));assert.equal(calls,2);c.abort();await assert.rejects(queued,e=>e.name==='AbortError')
 const trade=r.request(DIRECT_INFO,opts,{priority:true});while(releases.length<3)await new Promise(r=>setTimeout(r,1));assert.equal(peak,3);releases.forEach(fn=>fn());await Promise.all([a,b,trade]);assert.equal(calls,3)
})

test('queued dispatch respects cooldown imposed by a different budget client',async()=>{
 let stored=null,tail=Promise.resolve(),calls=0,release;const storage={getItem:()=>stored,setItem:(_,v)=>stored=v},locks={request:(_,fn)=>{const p=tail.then(fn);tail=p.catch(()=>{});return p}}
 const budget=createInfoBudget({storage,locks}),other=createInfoBudget({storage,locks})
 const r=createInfoRotator({budget,dispatchWidth:1,dispatchGap:0,fetcher:async()=>{calls++;return new Promise(resolve=>release=resolve)}})
 const first=r.request(DIRECT_INFO,opts);while(!release)await new Promise(r=>setTimeout(r,1));const second=r.request(DIRECT_INFO,opts);await new Promise(r=>setTimeout(r,5));await other.cooldown(Date.now()+60000);release(Response.json({ok:true}));assert.equal((await first).status,200);assert.equal((await second).status,429);assert.equal(calls,1)
})

test('queued demand does not reserve quota before a dispatch slot exists',async()=>{
 let release,calls=0;const budget=createInfoBudget({backgroundLimit:60,tradeLimit:100});const rotator=createInfoRotator({budget,dispatchWidth:1,dispatchGap:0,fetcher:async()=>{calls++;if(calls===1)return new Promise(r=>release=r);return Response.json({ok:true})}})
 const q={...opts,body:JSON.stringify({type:'meta'})};const first=rotator.request(DIRECT_INFO,q);while(!release)await new Promise(r=>setTimeout(r,1));const c=new AbortController(),queued=rotator.request(DIRECT_INFO,{...q,signal:c.signal});await new Promise(r=>setTimeout(r,5));const direct=await budget.reserve(20);assert.ok(direct.id);c.abort();await assert.rejects(queued,e=>e.name==='AbortError');release(Response.json({ok:true}));await first;assert.equal(calls,1)
})

test('chart history waits past the former 8s ceiling without sending a premature request',async()=>{
 let calls=0,tries=0,t=Date.now();const budget={reserve:async()=>++tries===1?{source:'local',until:t+8050,used:908,remaining:18}:{id:'chart'},settle:async()=>{}}
 const rotator=createInfoRotator({budget,now:()=>t,fetcher:async()=>{calls++;return Response.json([])}})
 const q={...opts,body:JSON.stringify({type:'candleSnapshot',req:{coin:'BTC',interval:'1m',startTime:0,endTime:500*60000}})}
 const pending=rotator.request(DIRECT_INFO,q,{priority:'chart',waitForBudget:true})
 await new Promise(r=>setTimeout(r,10));assert.equal(calls,0);t+=8050
 assert.equal((await pending).status,200);assert.equal(calls,1);assert.equal(tries,2)
})

test('cooldown recovery admits one probe across browser tabs and endpoints; repeated upstream 429 escalates the shared deadline',async()=>{
 let t=1000,raw=null,tail=Promise.resolve(),calls=0,release,mode='limited'
 const storage={getItem:()=>raw,setItem:(_,v)=>raw=v},locks={request:(_,fn)=>{const p=tail.then(fn);tail=p.catch(()=>{});return p}},config={now:()=>t,storage,locks}
 const a=createInfoBudget(config),b=createInfoBudget(config),fetcher=async()=>{calls++;if(mode==='hold')return new Promise(r=>release=r);return mode==='limited'?new Response('',{status:429}):Response.json({ok:true})}
 const x=createInfoRotator({budget:a,now:()=>t,fetcher}),y=createInfoRotator({budget:b,now:()=>t,fetcher})
 assert.equal((await x.request(DIRECT_INFO,opts)).headers.get('Retry-After'),'60');assert.equal(calls,1)
 t+=60001;mode='hold';const probe=y.request(BACKUP_INFO,opts);while(!release)await new Promise(r=>setTimeout(r,1))
 assert.equal((await x.request(DIRECT_INFO,opts,{priority:true})).status,429);assert.equal(calls,2)
 release(new Response('',{status:429}));const again=await probe;assert.equal(again.status,429);assert.equal(again.headers.get('Retry-After'),'120')
 t+=60001;assert.equal((await x.request(DIRECT_INFO,opts)).status,429);assert.equal(calls,2)
 t+=60000;mode='ok';assert.equal((await x.request(DIRECT_INFO,opts)).status,200);assert.equal((await y.request(BACKUP_INFO,opts)).status,200);assert.equal(calls,4)
 mode='limited';assert.equal((await x.request(DIRECT_INFO,opts)).headers.get('Retry-After'),'60')
})

test('cancelled recovery lease can be retried and late successes cannot clear a newer cooldown',async()=>{
 let t=1000;const b=createInfoBudget({now:()=>t});await b.cooldown(t+60000);t+=60001
 const first=await b.reserve(20);assert.equal(first.recovery,true);assert.equal((await b.reserve(2)).source,'upstream');await b.settle(first.id,0);await b.finishRecovery(first.id,false)
 const next=await b.reserve(20);assert.equal(next.recovery,true);await b.cooldown(t+60000);await b.finishRecovery(next.id,true);assert.equal((await b.reserve(2)).source,'upstream');assert.equal((await b.reserve(2)).until,t+120000)
})

test('opted-in chart reads wait for the single recovery probe instead of failing during a healthy recovery',async()=>{
 let t=1000,calls=0,release;const budget=createInfoBudget({now:()=>t});await budget.cooldown(t+60000);t+=60001
 const r=createInfoRotator({budget,now:()=>t,dispatchWidth:3,dispatchGap:0,fetcher:async()=>{calls++;if(calls===1)return new Promise(resolve=>release=resolve);return Response.json([])}})
 const q={...opts,body:JSON.stringify({type:'candleSnapshot',req:{coin:'BTC',interval:'1m',startTime:0,endTime:500*60000}})}
 const first=r.request(DIRECT_INFO,q,{waitForBudget:true}),second=r.request(DIRECT_INFO,q,{waitForBudget:true});while(!release)await new Promise(r=>setTimeout(r,1));await new Promise(r=>setTimeout(r,10));assert.equal(calls,1);release(Response.json([]));assert.equal((await first).status,200);assert.equal((await second).status,200);assert.equal(calls,2)
})
test('fills waiting for a cross-tab quota refund recheck before the predicted sixty-second expiry',async()=>{
 let calls=0,stored=null,tail=Promise.resolve();const storage={getItem:()=>stored,setItem:(_,v)=>{stored=v}},locks={request:(_,fn)=>{const p=tail.then(fn);tail=p.catch(()=>{});return p}}
 const other=createInfoBudget({storage,locks}),budget=createInfoBudget({storage,locks});const a=await other.reserve(120,'history'),b=await other.reserve(120,'history'),c=await other.reserve(100,'history');assert.ok(a.id&&b.id&&c.id)
 const r=createInfoRotator({budget,fetcher:async()=>{calls++;return Response.json([])}}),q={...opts,body:JSON.stringify({type:'userFillsByTime'})};const pending=r.request(DIRECT_INFO,q,{priority:'history',waitForBudget:2000});await new Promise(r=>setTimeout(r,20));assert.equal(calls,0);await other.settle(a.id,20);assert.equal((await pending).status,200);assert.equal(calls,1)
})
test('a recovery wait ends immediately after the probe establishes a real new upstream cooldown',async()=>{
 let t=1000,calls=0,release;const budget=createInfoBudget({now:()=>t});await budget.cooldown(t+60000);t+=60001
 const r=createInfoRotator({budget,now:()=>t,fetcher:async()=>{calls++;return new Promise(resolve=>release=resolve)}})
 const first=r.request(DIRECT_INFO,opts),second=r.request(DIRECT_INFO,opts,{waitForBudget:true});while(!release)await new Promise(r=>setTimeout(r,1));release(new Response('',{status:429}));assert.equal((await first).status,429);assert.equal((await second).status,429);assert.equal(calls,1)
})

test('trade seeds and ordinary order reads recheck cross-tab refunds within their existing wait deadlines',async()=>{
 for(const type of ['recentTrades','frontendOpenOrders']){
  let calls=0,tries=0,refunded=false
  const r=createInfoRotator({budget:{reserve:async()=>{tries++;return refunded?{id:'ready'}:{source:'local',until:Date.now()+60000,used:991,remaining:9}},settle:async()=>{}},fetcher:async()=>{calls++;return Response.json([])}})
  const p=r.request(DIRECT_INFO,{...opts,body:JSON.stringify({type})},{waitForBudget:2000});await new Promise(r=>setTimeout(r,20));assert.equal(calls,0);refunded=true;assert.equal((await p).status,200);assert.equal(calls,1);assert.ok(tries>1)
 }
})

test('a cold 16-chart workspace is admitted without waiting for the rolling window',async()=>{
 const now=Date.UTC(2026,11,24,5,45),budget=createInfoBudget({now:()=>now})
 const weight=estimatedInfoWeight({type:'candleSnapshot',req:{coin:'BTC',interval:'1h',startTime:now-500*3600000,endTime:now}})
 for(let i=0;i<4;i++)assert.ok((await budget.reserve(20)).id)
 assert.ok((await budget.reserve(weight,'chart')).id)
 for(let i=0;i<15;i++)assert.ok((await budget.reserve(weight,'history')).id,'background pane '+(i+1))
 // History still cannot consume the rest of the background quota.
 assert.equal((await budget.reserve(weight,'history')).source,'local')
 assert.ok((await budget.reserve(300)).id)
 assert.ok((await budget.reserve(100,true)).id)
})
