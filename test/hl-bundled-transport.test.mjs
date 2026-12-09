import test from 'node:test'
import assert from 'node:assert/strict'
test('separate entry bundles share one browser transport and upstream cooldown without Web Locks',async()=>{
 const priorFetch=globalThis.fetch;let calls=0
 globalThis.window={addEventListener(){}};globalThis.fetch=async()=>{calls++;return new Response('',{status:429,headers:{'Retry-After':'60'}})}
 try{
  const a=await import('../public/market-transport.mjs?preview'),b=await import('../public/market-transport.mjs?workspace')
  const opts={method:'POST',body:JSON.stringify({type:'meta'})}
  assert.equal((await a.infoFetch(a.DIRECT_INFO,opts)).status,429)
  assert.equal((await b.infoFetch(b.DIRECT_INFO,opts)).status,429)
  assert.equal(calls,1)
 }finally{delete globalThis.window;delete globalThis[Symbol.for('charts.hl.transport.v2')];globalThis.fetch=priorFetch}
})

test('read-only leader uses real rolling quota waits without borrowing personal or trade priority and cancels on wallet switch',async()=>{
 const {createAccountFeed}=await import('../public/hl-account.mjs'),{createInfoBudget,createInfoRotator,createLocalMarketCache}=await import('../public/market-transport.mjs')
 const key=Symbol.for('charts.hl.transport.v2'),prior=globalThis.fetch,priorWindow=globalThis.window,priorTransport=globalThis[key]
 const master='0x'+'a'.repeat(40),next='0x'+'b'.repeat(40);let clock=Date.now(),calls=[],configs=[],hold=false
 const wait=ms=>new Promise(r=>setTimeout(r,ms)),until=async fn=>{for(let i=0;i<400;i++){if(fn())return;await wait(5)}throw Error('timed out')}
 const budget=createInfoBudget({now:()=>clock,backgroundLimit:900,tradeLimit:1100})
 // Saturate exactly the ordinary account ceiling with a near-expiry debit.
 clock-=59920;assert.ok((await budget.reserve(820,'account')).id);assert.ok((await budget.reserve(40,'capacity')).id);clock+=59920
 const realReserve=budget.reserve.bind(budget);budget.reserve=async(w,p)=>hold&&p==='account'?{source:'local',until:clock+60000,used:860,remaining:0}:realReserve(w,p)
 const fetcher=async(_,o)=>{const q=JSON.parse(o.body);calls.push(q);switch(q.type){case 'subAccounts':return Response.json(null);case 'perpDexs':return Response.json([null]);case 'clearinghouseState':return Response.json({time:clock,assetPositions:[],marginSummary:{accountValue:'100'}});case 'spotClearinghouseState':return Response.json({balances:[]});case 'userAbstraction':return Response.json('default');case 'frontendOpenOrders':return Response.json([]);default:throw Error(q.type)}}
 globalThis.fetch=fetcher;globalThis.window={addEventListener(){}};globalThis[key]={rotator:null,cache:createLocalMarketCache({now:()=>clock})}
 const rotator=createInfoRotator({budget,now:()=>clock,fetcher,dispatchWidth:1,dispatchGap:0}),request=rotator.request.bind(rotator)
 globalThis[key].rotator={request:(u,o,c)=>{configs.push({q:JSON.parse(o.body),c,signal:o.signal});return request(u,o,c)}}
 const f=createAccountFeed({now:()=>clock,telemetryModule:'leader-account',eventFactory:null,fetcher})
 try{f.setWallet(master);await until(()=>configs.length>0);assert.equal(calls.length,0);assert.equal(configs[0].c.waitForBudget,true);assert.equal(configs[0].c.priority,'account');clock+=100;await until(()=>f.status().ready===1&&f.accounts()[0]?.ordersAt)
  for(const type of ['subAccounts','clearinghouseState','frontendOpenOrders','userAbstraction']){const reads=configs.filter(x=>x.q.type===type);assert.ok(reads.length,type);assert.ok(reads.every(x=>x.c.waitForBudget===true&&x.c.priority==='account'))}
  hold=true;clock+=310000;f.refresh({funding:false,orders:true});await until(()=>configs.filter(x=>x.q.type==='subAccounts'&&x.q.user===master).length>1);const old=configs.filter(x=>x.q.type==='subAccounts'&&x.q.user===master).at(-1),before=calls.filter(x=>x.user===master).length;f.setWallet(next);assert.equal(old.signal.aborted,true);hold=false;clock+=60001;await until(()=>f.status().ready===1&&f.master===next&&f.accounts()[0]?.ordersAt);assert.equal(calls.filter(x=>x.user===master).length,before)
 }finally{f.close();globalThis.fetch=prior;if(priorWindow===undefined)delete globalThis.window;else globalThis.window=priorWindow;if(priorTransport===undefined)delete globalThis[key];else globalThis[key]=priorTransport}
})

test('V3 browser candle reads wait on shared quota, preserve scanner priority and cancel without a send',async()=>{
 const {createWeightedFetcher}=await import('../public/v3/data-session.mjs'),{info}=await import('../public/v3/market-data.mjs'),{createInfoRotator,createLocalMarketCache,DIRECT_INFO}=await import('../public/market-transport.mjs')
 const key=Symbol.for('charts.hl.transport.v2'),priorFetch=globalThis.fetch,priorWindow=globalThis.window,priorTransport=globalThis[key];let clock=Date.now(),calls=0,attempts=0,available=false,configs=[]
 const fetcher=async()=>{calls++;return Response.json([])},budget={reserve:async()=>{attempts++;return available?{id:'v3'}:{source:'local',until:clock+40,used:832,remaining:28}},settle:async()=>{}}
 const rotator=createInfoRotator({now:()=>clock,fetcher,budget,dispatchWidth:1,dispatchGap:0}),request=rotator.request.bind(rotator)
 globalThis.fetch=fetcher;globalThis.window={addEventListener(){}};globalThis[key]={cache:createLocalMarketCache({now:()=>clock}),rotator:{request:(u,o,c)=>{configs.push(c);return request(u,o,c)}}}
 const q={type:'candleSnapshot',req:{coin:'BTC',interval:'1m',startTime:clock-500*60000,endTime:clock}},rate=createWeightedFetcher({fetcher,now:()=>clock})
 const wait=ms=>new Promise(r=>setTimeout(r,ms)),until=async fn=>{for(let i=0;i<200;i++){if(fn())return;await wait(2)}throw Error('timed out')}
 try{const task=info(q,rate.fetcher);await until(()=>attempts>0);assert.equal(calls,0);assert.equal(configs[0].waitForBudget,true);assert.equal(configs[0].priority,undefined);available=true;clock+=50;assert.deepEqual(await task,[]);assert.equal(calls,1)
  available=false;const c=new AbortController(),before=attempts;const pending=rate.fetcher(DIRECT_INFO,{method:'POST',body:JSON.stringify(q),signal:c.signal});await until(()=>attempts>before);c.abort();await assert.rejects(pending,e=>e.name==='AbortError');assert.equal(calls,1)
 }finally{globalThis.fetch=priorFetch;if(priorWindow===undefined)delete globalThis.window;else globalThis.window=priorWindow;if(priorTransport===undefined)delete globalThis[key];else globalThis[key]=priorTransport}
})

test('fallback withdrawal reads use shared admission and cannot send during an existing cooldown',async()=>{
 const {readWithdrawalInfo}=await import('../public/wallet-funds.mjs'),{createInfoBudget,createInfoRotator}=await import('../public/market-transport.mjs');const key=Symbol.for('charts.hl.transport.v2'),prior=globalThis.fetch,priorWindow=globalThis.window,priorTransport=globalThis[key];let clock=Date.now(),calls=0
 const budget=createInfoBudget({now:()=>clock}),fetcher=async()=>{calls++;return Response.json({balances:[]})};globalThis.fetch=fetcher;globalThis.window={addEventListener(){}};globalThis[key]={rotator:createInfoRotator({budget,now:()=>clock,fetcher})}
 try{await budget.cooldown(clock+60000);const query={type:'spotClearinghouseState',user:'0x'+'a'.repeat(40)};await assert.rejects(readWithdrawalInfo(query),/balance_unavailable/);assert.equal(calls,0);clock+=60001;assert.deepEqual(await readWithdrawalInfo(query),{balances:[]});assert.equal(calls,1)}finally{globalThis.fetch=prior;if(priorWindow===undefined)delete globalThis.window;else globalThis.window=priorWindow;if(priorTransport===undefined)delete globalThis[key];else globalThis[key]=priorTransport}
})
