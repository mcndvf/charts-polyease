import test from 'node:test'
import assert from 'node:assert/strict'
import {createAccountDiscovery,inBatches} from '../public/startup-reads.mjs'
import {createAccountFeed,accountDisplaySnapshot} from '../public/hl-account.mjs'
import {createWalletFillFeed} from '../public/wallet-fills.mjs'
import {portfolioView} from '../public/portfolio-history.mjs'
const master='0x'+'a'.repeat(40),sub='0x'+'b'.repeat(40),other='0x'+'c'.repeat(40)
const wait=ms=>new Promise(r=>setTimeout(r,ms))
async function until(fn){for(let i=0;i<400;i++){if(fn())return;await wait(5)}throw Error('timed out')}
const state=(coin='BTC',size='1',time=Date.now())=>({time,marginSummary:{accountValue:'100'},assetPositions:[{position:{coin,szi:size,entryPx:'100'}}]})
test('discovery deduplicates successful concurrent reads and invalidates by identity and epoch',async()=>{
 let calls=0,clock=1000,release
 const d=createAccountDiscovery({now:()=>clock,ttl:100})
 const read=()=>{calls++;return Promise.resolve(['master','sub'])}
 const [a,b]=await Promise.all([d.read(master,read),d.read(master,read)])
 assert.deepEqual(a,b);assert.equal(calls,1)
 clock+=101;await d.read(master,read);assert.equal(calls,2)
 const stale=d.read(other,()=>new Promise(r=>release=r));await until(()=>release)
 d.reset();assert.deepEqual(await d.read(master,read),a);release(['other']);await stale
 assert.deepEqual(await d.read(master,read),a);assert.equal(calls,3)
 d.reset();await assert.rejects(d.read(master,()=>Promise.reject(Error('retry'))));assert.deepEqual(await d.read(master,read),a)
})
test('bounded concurrency waits for all in-flight work before propagating a failed batch',async()=>{
 let active=0,peak=0,done=[]
 await assert.rejects(inBatches([1,2,3],2,async i=>{peak=Math.max(peak,++active);await wait(i===1?5:20);active--;done.push(i);if(i===1)throw Error('failed')}),/failed/)
 assert.equal(peak,2);assert.equal(active,0);assert.deepEqual(done,[1,2])
})
test('fresh full all-venue wallet snapshots skip startup REST, but forced refresh and incomplete scope fall back',async()=>{
 let events,reads=0,healthy=true,clock=Date.now(),dexes=['xyz','flx']
 const f=createAccountFeed({now:()=>clock,pollMs:20,discoveryMs:100000,eventFactory:e=>(events=e,{setAddresses(){},healthy:()=>healthy}),fetcher:async(_,o)=>{
  const q=JSON.parse(o.body)
  if(q.type==='subAccounts')return Response.json(null)
  if(q.type==='perpDexs'){events.onEvent(master,'allDexsClearinghouseState',{clearinghouseStates:[['',state('BTC','2',clock)],['xyz',state('xyz:ETH','1',clock)],['flx',state('flx:ETH','1',clock)]]});events.onEvent(master,'spotState',{spotState:{balances:[]}});return Response.json([null,...dexes.map(name=>({name}))])}
  if(q.type==='clearinghouseState'){reads++;return Response.json(state(q.dex?q.dex+':ETH':'BTC','2',clock))}
  if(q.type==='spotClearinghouseState')return Response.json({balances:[]})
  if(q.type==='userAbstraction')return Response.json('default')
  if(q.type==='frontendOpenOrders')return Response.json([])
  throw Error(q.type)
 }})
 try{f.setWallet(master);await until(()=>f.status().ready===1&&!f.status().discoveryPending&&f.accounts()[0].ordersAt);assert.equal(reads,0);assert.equal(f.positions().length,3)
  clock+=100;f.refresh({funding:false,orders:false});await until(()=>reads>=3)
  assert.equal(f.positions().length,3)
  healthy=false;clock+=100;events.onDisconnect();await until(()=>reads>=6)
 }finally{f.close()}
})
test('a snapshot missing a newly discovered HIP-3 venue must not satisfy startup readiness',async()=>{
 let events,seen=[]
 const f=createAccountFeed({eventFactory:e=>(events=e,{setAddresses(){},healthy:()=>true}),fetcher:async(_,o)=>{
  const q=JSON.parse(o.body);seen.push(q)
  if(q.type==='subAccounts')return Response.json(null)
  if(q.type==='perpDexs'){const t=Date.now();events.onEvent(master,'allDexsClearinghouseState',{clearinghouseStates:[['',state('BTC','1',t)],['xyz',state('xyz:ETH','1',t)]]});return Response.json([null,{name:'xyz'},{name:'flx'}])}
  if(q.type==='clearinghouseState')return Response.json(state(q.dex?q.dex+':ETH':'BTC'))
  if(q.type==='spotClearinghouseState')return Response.json({balances:[]})
  if(q.type==='userAbstraction')return Response.json('default')
  if(q.type==='frontendOpenOrders')return Response.json([])
  throw Error(q.type)
 }})
 try{f.setWallet(master);await until(()=>f.status().ready===1&&!f.status().discoveryPending);assert.ok(seen.some(q=>q.type==='clearinghouseState'&&q.dex==='flx'));assert.equal(f.positions().length,3)}finally{f.close()}
})
test('shared discovery and all-account orders complete before slow historical funding',async()=>{
 let discovery=0,release,peak=0,active=0,ordersAtFunding=0
 const shared=createAccountDiscovery(),discoverAccounts=(owner,read)=>shared.read(owner,read)
 const fetcher=async(_,o)=>{
  const q=JSON.parse(o.body)
  if(q.type==='subAccounts'){discovery++;await wait(10);return Response.json([{master,subAccountUser:sub,name:'sub'}])}
  if(q.type==='perpDexs')return Response.json([null,{name:'xyz'},{name:'flx'},{name:'abc'}])
  if(q.type==='clearinghouseState'){peak=Math.max(peak,++active);await wait(15);active--;return Response.json(state(q.dex?q.dex+':ETH':'BTC'))}
  if(q.type==='spotClearinghouseState')return Response.json({balances:[]})
  if(q.type==='userAbstraction')return Response.json('default')
  if(q.type==='frontendOpenOrders')return Response.json([])
  if(q.type==='userFills')return Response.json([])
  if(q.type==='userFunding'){ordersAtFunding=f.accounts().filter(a=>a.ordersAt).length;await new Promise(r=>release=r);return Response.json([])}
  throw Error(q.type)
 }
 const f=createAccountFeed({fetcher,discoverAccounts,fundingStart:a=>a===master?Date.now()-3600000:null})
 const fills=createWalletFillFeed({fetcher,discoverAccounts})
 try{f.setWallet(master);fills.setWallet(master);await until(()=>release);assert.equal(discovery,1);assert.equal(ordersAtFunding,2);assert.equal(f.status().ready,2);assert.equal(peak,4);await until(()=>fills.status().ready===2)}finally{release?.();f.close();fills.close()}
})

test('first confirmed HIP-3 positions publish while native state is still pending',async()=>{
 let release,started=false,hip3=false
 const feed=createAccountFeed({eventFactory:null,fetcher:async(_,o)=>{
  const q=JSON.parse(o.body)
  if(q.type==='subAccounts')return Response.json(null)
  if(q.type==='perpDexs')return Response.json([null,{name:'xyz'}])
  if(q.type==='clearinghouseState'&&!q.dex){started=true;await new Promise(r=>release=r);return Response.json(state('BTC'))}
  if(q.type==='clearinghouseState'&&q.dex==='xyz'){hip3=true;return Response.json(state('xyz:ETH'))}
  if(q.type==='spotClearinghouseState')return Response.json({balances:[]})
  if(q.type==='userAbstraction')return Response.json('default')
  if(q.type==='frontendOpenOrders')return Response.json([])
  throw Error(q.type)
 }})
 try{feed.setWallet(master);await until(()=>started&&hip3&&feed.positions().some(p=>p.coin==='xyz:ETH'));assert.equal(feed.status().positionReady,0);release();await until(()=>feed.status().ready===1);assert.equal(feed.positions().length,2)}finally{release?.();feed.close()}
})

test('slow public venue catalogue does not block confirmed known positions or falsely declare complete scope',async()=>{
 let release,started=false
 const feed=createAccountFeed({eventFactory:null,fetcher:async(_,o)=>{
  const q=JSON.parse(o.body)
  if(q.type==='subAccounts')return Response.json(null)
  if(q.type==='perpDexs'){started=true;await new Promise(r=>release=r);return Response.json([null,{name:'xyz'},{name:'flx'}])}
  if(q.type==='clearinghouseState')return Response.json(state(q.dex?q.dex+':ETH':'BTC'))
  if(q.type==='spotClearinghouseState')return Response.json({balances:[]})
  if(q.type==='userAbstraction')return Response.json('default')
  if(q.type==='frontendOpenOrders')return Response.json([])
  throw Error(q.type)
 }})
 try{feed.setWallet(master);await until(()=>started&&feed.positions().some(p=>p.coin==='xyz:ETH'));assert.equal(feed.status().discoveryPending,true);assert.equal(feed.positions().some(p=>p.coin==='flx:ETH'),false);release();await until(()=>!feed.status().discoveryPending&&feed.status().ready===1&&feed.positions().some(p=>p.coin==='flx:ETH'));assert.equal(feed.positions().length,3)}finally{release?.();feed.close()}
})

test('tab scope hints expire, isolate verified sessions and retain no financial data',async()=>{
 const {createAccountScopeHint,accountScopeDigest}=await import('../public/startup-reads.mjs')
 let raw=null,clock=1000
 const storage={getItem:()=>raw,setItem:(_k,v)=>raw=v,removeItem:()=>raw=null}
 const scope=await accountScopeDigest('session-a'),otherScope=await accountScopeDigest('session-b')
 const a=createAccountScopeHint({storage,now:()=>clock})
 a.write(master,scope,[{address:master,name:null,positions:[{coin:'BTC'}]},{address:sub,name:'Desk',balance:1}])
 assert.ok(!raw.includes('session-a')&&!raw.includes('positions')&&!raw.includes('balance'))
 const b=createAccountScopeHint({storage,now:()=>clock})
 assert.deepEqual(b.read(master,scope),[{address:master,name:null},{address:sub,name:'Desk'}])
 assert.equal(b.read(other,scope),null);assert.equal(b.read(master,otherScope),null)
 clock+=60000;assert.equal(b.read(master,scope),null)
 a.clear();assert.equal(raw,null)
})

test('verified-session hint subscribes to fresh subaccount positions while discovery is blocked, then reconciles scope',async()=>{
 let events,release,subscribed=[]
 const gate=new Promise(r=>release=r)
 const f=createAccountFeed({eventFactory:e=>(events=e,{setAddresses:a=>subscribed=[...a],healthy:()=>true}),fetcher:async(_,o)=>{
  const q=JSON.parse(o.body)
  if(q.type==='subAccounts'){await gate;return Response.json([{master,subAccountUser:sub,name:'Desk'}])}
  if(q.type==='perpDexs')return Response.json([null,{name:'xyz'}])
  if(q.type==='clearinghouseState')return Response.json({...state(),assetPositions:[]})
  if(q.type==='spotClearinghouseState')return Response.json({balances:[]})
  if(q.type==='frontendOpenOrders')return Response.json([])
  if(q.type==='userAbstraction')return Response.json('default')
  throw Error(q.type)
 }})
 try{
  f.setWallet(master)
  f.seedAccounts(other,[{address:sub,name:'Wrong'}]);assert.deepEqual(subscribed,[master])
  f.seedAccounts(master,[{address:master,name:null},{address:sub,name:'Desk'},{address:other,name:'Old'}])
  assert.deepEqual(subscribed,[master,sub,other])
  const t=Date.now()
  events.onEvent(sub,'allDexsClearinghouseState',{clearinghouseStates:[['',state('BTC','1',t)],['xyz',{...state('xyz:ETH','1',t),assetPositions:[]}]]})
  assert.equal(f.positions()[0].account,sub);assert.equal(f.accounts().find(a=>a.address===sub).provisional,true)
  assert.equal(f.status().discoveryPending,true)
  release();await until(()=>!f.status().discoveryPending)
  assert.deepEqual(f.accounts().map(a=>a.address),[master,sub]);assert.equal(f.accounts().find(a=>a.address===sub).provisional,false)
  f.close();assert.deepEqual(f.positions(),[])
 }finally{release();f.close()}
})

test('verified spot balances publish before a slow HIP-3 position response without duplicating reads',async()=>{
 let release,blocked=false,spotCalls=0
 const gate=new Promise(r=>release=r)
 const feed=createAccountFeed({eventFactory:null,pollMs:100000,fetcher:async(_,o)=>{
  const q=JSON.parse(o.body)
  if(q.type==='subAccounts')return Response.json(null)
  if(q.type==='perpDexs')return Response.json([null,{name:'xyz'}])
  if(q.type==='clearinghouseState'){if(q.dex){blocked=true;await gate}return Response.json(state(q.dex?'xyz:ETH':'BTC'))}
  if(q.type==='spotClearinghouseState'){spotCalls++;return Response.json({balances:[{coin:'USDC',total:'125',hold:'5'}]})}
  if(q.type==='userAbstraction')return Response.json('disabled')
  if(q.type==='frontendOpenOrders')return Response.json([])
  throw Error(q.type)
 }})
 try{
  feed.setWallet(master);await until(()=>blocked&&feed.accounts()[0]?.spotAt)
  assert.equal(feed.accounts()[0].usdc.total,125);assert.equal(feed.status().positionReady,0);assert.equal(spotCalls,1)
  release();await until(()=>feed.status().ready===1);assert.equal(spotCalls,1)
 }finally{release();feed.close()}
})

test('slow historical funding cannot block equity or the next forced live account refresh',async()=>{
 let release,fundingCalls=0,positionCalls=0,spotCalls=0,orderCalls=0,equityCalls=0
 const gate=new Promise(r=>release=r)
 const feed=createAccountFeed({eventFactory:null,pollMs:100000,enableEquity:()=>true,fundingStart:()=>Date.now()-3600000,fetcher:async(_,o)=>{
  const q=JSON.parse(o.body)
  if(q.type==='subAccounts')return Response.json(null)
  if(q.type==='perpDexs')return Response.json([null])
  if(q.type==='clearinghouseState'){positionCalls++;return Response.json(state('BTC',String(positionCalls)))}
  if(q.type==='spotClearinghouseState'){spotCalls++;return Response.json({balances:[{coin:'USDC',total:String(spotCalls),hold:'0'}]})}
  if(q.type==='userAbstraction')return Response.json('disabled')
  if(q.type==='frontendOpenOrders'){orderCalls++;return Response.json([])}
  if(q.type==='portfolio'){equityCalls++;return Response.json([['day',{accountValueHistory:[[Date.now(), '123']]}]])}
  if(q.type==='userFunding'){fundingCalls++;await gate;return Response.json([])}
  throw Error(q.type)
 }})
 try{
  feed.setWallet(master);await until(()=>fundingCalls===1&&feed.accounts()[0]?.portfolio?.value===123)
  await wait(20);feed.refresh({funding:false,account:master,orders:true})
  await until(()=>positionCalls===2&&spotCalls===2&&orderCalls===2&&feed.positions()[0]?.size===2)
  assert.equal(fundingCalls,1);assert.equal(equityCalls,1)
  assert.equal(feed.accounts()[0].usdc.total,2)
  release();await until(()=>feed.fundingFrom()[master]!==undefined)
 }finally{release();feed.close()}
})

test('forced account refresh queued during a pending balance read runs immediately and rejects superseded balance',async()=>{
 let release,spotCalls=0,positions=0
 const gate=new Promise(r=>release=r)
 const feed=createAccountFeed({eventFactory:null,pollMs:100000,fetcher:async(_,o)=>{
  const q=JSON.parse(o.body)
  if(q.type==='subAccounts')return Response.json(null)
  if(q.type==='perpDexs')return Response.json([null])
  if(q.type==='clearinghouseState'){positions++;return Response.json(state('BTC',String(positions)))}
  if(q.type==='spotClearinghouseState'){const call=++spotCalls;if(call===1)await gate;return Response.json({balances:[{coin:'USDC',total:String(call),hold:'0'}]})}
  if(q.type==='userAbstraction')return Response.json('disabled')
  if(q.type==='frontendOpenOrders')return Response.json([])
  throw Error(q.type)
 }})
 try{
  feed.setWallet(master);await until(()=>spotCalls===1&&feed.status().positionReady===1)
  feed.refresh({account:master,funding:false,orders:true});await wait(20);assert.equal(spotCalls,1)
  release();await until(()=>spotCalls===2&&feed.accounts()[0].usdc?.total===2&&positions===2)
  for(let i=0;i<10;i++)feed.refreshBalances()
  await wait(30);assert.equal(spotCalls,2);assert.equal(positions,2)
 }finally{release();feed.close()}
})

test('account and fills discovery share a rate-limit deadline rather than immediately repeating the same read',async()=>{
 let t=1000,calls=0;const d=createAccountDiscovery({now:()=>t});const read=async()=>{calls++;throw Object.assign(Error('budget_wait'),{retryMs:30000})}
 await assert.rejects(d.read(master,read));t+=15000;await assert.rejects(d.read(master,read),e=>e.retryMs===15000);assert.equal(calls,1);t+=15000;await assert.rejects(d.read(master,read));assert.equal(calls,2);d.reset();await d.read(other,async()=>++calls);assert.equal(calls,3)
})

test('leader healthy complete stream avoids redundant one-minute REST while personal reconciliation and stale stream fallback remain unchanged',async()=>{
 for(const leader of [false,true]){
  let clock=1800000000000,events,reads=0,spotReads=0,healthy=true
  const snapshot=()=>{events.onEvent(master,'allDexsClearinghouseState',{clearinghouseStates:[['',state('BTC','1',clock)],['xyz',state('xyz:ETH','2',clock)]]});events.onEvent(master,'spotState',{spotState:{balances:[]}})}
  const f=createAccountFeed({now:()=>clock,pollMs:20,telemetryModule:leader?'leader-account':'account',eventFactory:e=>(events=e,{setAddresses(){},healthy:()=>healthy}),fetcher:async(_,o)=>{
   const q=JSON.parse(o.body);if(q.type==='subAccounts')return Response.json(null);if(q.type==='perpDexs'){snapshot();return Response.json([null,{name:'xyz'}])}if(q.type==='clearinghouseState'){reads++;return Response.json(state(q.dex?'xyz:ETH':'BTC','1',clock))}if(q.type==='spotClearinghouseState'){spotReads++;return Response.json({balances:[]})}if(q.type==='userAbstraction')return Response.json('default');if(q.type==='frontendOpenOrders')return Response.json([]);throw Error(q.type)
  }})
  try{f.setWallet(master);await until(()=>f.status().ready===1&&f.accounts()[0]?.ordersAt);assert.equal(reads,0);assert.equal(spotReads,0)
   clock+=61000;snapshot();await wait(80);assert.equal(reads,leader?0:2);assert.equal(spotReads,leader?0:1)
   if(leader){clock+=240000;snapshot();await until(()=>reads===2&&spotReads===1)}
   healthy=false;clock+=100;events.onDisconnect();await until(()=>reads>=4&&spotReads>=2)
  }finally{f.close()}
 }
})

test('equity read stays single-flight across poll deadlines and does not hold forced positions',async()=>{
 let clock=1800000000000,release,portfolioCalls=0,positionCalls=0
 const gate=new Promise(r=>release=r)
 const f=createAccountFeed({now:()=>clock,pollMs:20,enableEquity:()=>true,eventFactory:null,fetcher:async(_,o)=>{
  const q=JSON.parse(o.body);if(q.type==='subAccounts')return Response.json(null);if(q.type==='perpDexs')return Response.json([null]);if(q.type==='clearinghouseState'){positionCalls++;return Response.json(state('BTC','1',clock))}if(q.type==='spotClearinghouseState')return Response.json({balances:[]});if(q.type==='userAbstraction')return Response.json('default');if(q.type==='frontendOpenOrders')return Response.json([]);if(q.type==='portfolio'){portfolioCalls++;await gate;return Response.json([['day',{accountValueHistory:[[clock,'123']]}]])}throw Error(q.type)
 }})
 try{f.setWallet(master);await until(()=>portfolioCalls===1);clock+=121000;f.refresh({funding:false,orders:false});await until(()=>positionCalls>=2);await wait(55);assert.equal(portfolioCalls,1);release();await until(()=>f.accounts()[0].portfolio?.value===123);await wait(50);assert.equal(portfolioCalls,1)}finally{release();f.close()}
})


test('new wallet starts immediately while cancelled old account poll is still awaiting an uncooperative network response',async()=>{
 let release,oldBlocked=false,newReads=0,newOrders=0
 const gate=new Promise(r=>release=r)
 const feed=createAccountFeed({eventFactory:null,pollMs:100000,fetcher:async(_,o)=>{
  const q=JSON.parse(o.body)
  if(q.type==='subAccounts')return Response.json(null)
  if(q.type==='perpDexs')return Response.json([null])
  if(q.type==='clearinghouseState')return Response.json({...state(),assetPositions:[]})
  if(q.type==='spotClearinghouseState'){if(q.user===master){oldBlocked=true;await gate;return Response.json({balances:[{coin:'USDC',total:'999',hold:'0'}]})}newReads++;return Response.json({balances:[{coin:'USDC',total:'42',hold:'0'}],tokenToAvailableAfterMaintenance:[[0,'42']]})}
  if(q.type==='userAbstraction')return Response.json('unifiedAccount')
  if(q.type==='frontendOpenOrders'){if(q.user===other)newOrders++;return Response.json([])}
  throw Error(q.type)
 }})
 try{
  feed.setWallet(master);await until(()=>oldBlocked)
  feed.setWallet(other);assert.equal(accountDisplaySnapshot(feed.accounts(),feed.status()).balances.total,null)
  await until(()=>feed.status().ready===1&&newOrders===1)
  assert.equal(accountDisplaySnapshot(feed.accounts(),feed.status()).balances.total,42);assert.equal(newReads,1)
  release();await wait(40);assert.equal(feed.master,other);assert.equal(accountDisplaySnapshot(feed.accounts(),feed.status()).balances.total,42);assert.equal(newReads,1)
 }finally{release();feed.close()}
})

test('portfolio ledger catches up after refresh and keeps a coherent verified ROI and share interval during the wait',async()=>{
 let clock=1800000000000,visible=false,portfolioCalls=0,ledgerCalls=0,release
 const gate=new Promise(r=>release=r)
 const f=createAccountFeed({now:()=>clock,pollMs:100000,enableEquity:()=>true,enablePortfolioLedger:()=>visible,eventFactory:null,fetcher:async(_,o)=>{
  const q=JSON.parse(o.body)
  if(q.type==='subAccounts')return Response.json(null)
  if(q.type==='perpDexs')return Response.json([null])
  if(q.type==='clearinghouseState')return Response.json(state('BTC','1',clock))
  if(q.type==='spotClearinghouseState')return Response.json({balances:[]})
  if(q.type==='userAbstraction')return Response.json('default')
  if(q.type==='frontendOpenOrders')return Response.json([])
  if(q.type==='portfolio'){
   portfolioCalls++
   return Response.json([['day',{accountValueHistory:[[1800000000000-86400000,100],[clock,100+portfolioCalls*10]],pnlHistory:[[1800000000000-86400000,0],[clock,portfolioCalls*10]]}]])
  }
  if(q.type==='userNonFundingLedgerUpdates'){ledgerCalls++;if(ledgerCalls===2)await gate;return Response.json([])}
  throw Error(q.type)
 }})
 const view=()=>portfolioView(f.accounts(),{period:'24h',now:clock,verifiedFallback:true})
 try{
  f.setWallet(master);await until(()=>f.accounts()[0]?.portfolio&&f.status().ready===1);await wait(20)
  assert.equal(ledgerCalls,0);assert.equal(view().roi,null)
  // Opening the assets panel must certify the already-read history.
  visible=true;f.requestPortfolio();await until(()=>view().roi===10);await wait(20)
  const old=view();assert.equal(ledgerCalls,1);assert.equal(old.netPnl,10)
  clock+=120001;f.requestPortfolio()
  await until(()=>portfolioCalls===2&&ledgerCalls===2)
  const pending=view()
  assert.equal(pending.status,'stale');assert.equal(pending.ledgerPending,true)
  assert.equal(pending.to,old.to);assert.equal(pending.roi,old.roi);assert.equal(pending.netPnl,old.netPnl);assert.equal(pending.equity,old.equity)
  // The live observations are still available to the sidebar.
  assert.equal(portfolioView(f.accounts(),{period:'24h',now:clock}).netPnl,20)
  release();await until(()=>view().roi===20)
  assert.equal(view().to,clock);assert.equal(view().status,'ready');assert.equal(view().netPnl,20)
  assert.equal(ledgerCalls,2)
 }finally{release();f.close()}
})

test('first portfolio ledger for both accounts is not starved by ten HIP-3 venues and ongoing reads',async()=>{
 const start=1800000000000,dexes=['xyz','flx','vntl','hyna','km','abcd','cash','para','mkts','io']
 let clock=start,visible=false,events
 const calls=[]
 const f=createAccountFeed({now:()=>clock,pollMs:15000,enableEquity:()=>true,enablePortfolioLedger:()=>visible,fundingStart:()=>start-86400000,eventFactory:e=>(events=e,{setAddresses(){},healthy:()=>false}),fetcher:async(_,o)=>{
  const q=JSON.parse(o.body);calls.push({at:clock,type:q.type,user:q.user})
  if(q.type==='subAccounts')return Response.json([{master,subAccountUser:sub,name:'sub1'}])
  if(q.type==='perpDexs')return Response.json([null,...dexes.map(name=>({name}))])
  if(q.type==='clearinghouseState')return Response.json(state(q.dex?q.dex+':ETH':'BTC','1',clock))
  if(q.type==='spotClearinghouseState')return Response.json({balances:[]})
  if(q.type==='userAbstraction')return Response.json('default')
  if(['frontendOpenOrders','userFunding','userNonFundingLedgerUpdates'].includes(q.type))return Response.json([])
  if(q.type==='portfolio')return Response.json([['day',{accountValueHistory:[[start-86400000,50],[clock,60]],pnlHistory:[[start-86400000,0],[clock,10]]}]])
  throw Error(q.type)
 }})
 try{
  f.setWallet(master)
  let verified=false
  for(let i=0;i<40;i++){
   if(i===16){assert.equal(f.status().ready,2);assert.equal(calls.filter(q=>q.type==='userNonFundingLedgerUpdates').length,0);visible=true;f.requestPortfolio()}
   events.onDisconnect();await wait(20)
   if(visible&&portfolioView(f.accounts(),{period:'24h',now:clock,verifiedFallback:true}).roi===20){verified=true;break}
   clock+=5000
  }
  assert.ok(verified,JSON.stringify(f.accounts().map(a=>({address:a.address,ledger:!!a.portfolioLedger,certified:!!a.portfolioCertified,retry:a.ledgerRetryAt}))))
  assert.deepEqual(new Set(calls.filter(q=>q.type==='userNonFundingLedgerUpdates').map(q=>q.user)),new Set([master,sub]))
 }finally{f.close()}
})

test('visible portfolio ledger retries at its own deadline without waiting for another account poll',async()=>{
 let visible=false,ledgerCalls=0,positionCalls=0
 const end=Date.now(),start=end-86400000
 const f=createAccountFeed({pollMs:100000,enableEquity:()=>true,enablePortfolioLedger:()=>visible,eventFactory:null,fetcher:async(_,o)=>{
  const q=JSON.parse(o.body)
  if(q.type==='subAccounts')return Response.json(null)
  if(q.type==='perpDexs')return Response.json([null])
  if(q.type==='clearinghouseState'){positionCalls++;return Response.json(state())}
  if(q.type==='spotClearinghouseState')return Response.json({balances:[]})
  if(q.type==='userAbstraction')return Response.json('default')
  if(q.type==='frontendOpenOrders')return Response.json([])
  if(q.type==='portfolio')return Response.json([['day',{accountValueHistory:[[start,100],[end,110]],pnlHistory:[[start,0],[end,10]]}]])
  if(q.type==='userNonFundingLedgerUpdates'){
   if(++ledgerCalls===1)return new Response('{}',{status:429,headers:{'X-Charts-Rate-Limit':'local','Retry-After':'0.1'}})
   return Response.json([])
  }
  throw Error(q.type)
 }})
 try{
  f.setWallet(master);await until(()=>f.status().ready===1&&f.accounts()[0]?.portfolioHistory);await wait(30)
  const before=positionCalls
  visible=true;f.requestPortfolio()
  await until(()=>ledgerCalls===1)
  await until(()=>portfolioView(f.accounts(),{period:'24h'}).roi===10)
  assert.equal(ledgerCalls,2);assert.equal(positionCalls,before)
 }finally{f.close()}
})

test('mobile first assets entry shows complete equity and PnL before a slow cash-flow ledger',async()=>{
 let visible=false,release,ledgerStarted=false
 const gate=new Promise(r=>release=r),end=Date.now(),start=end-30*86400000
 let clock=end
 const f=createAccountFeed({now:()=>clock,pollMs:100000,enableEquity:()=>visible,enablePortfolioLedger:()=>visible,eventFactory:null,fetcher:async(_,o)=>{
  const q=JSON.parse(o.body)
  if(q.type==='subAccounts')return Response.json([{master,subAccountUser:sub,name:'sub1'}])
  if(q.type==='perpDexs')return Response.json([null])
  if(q.type==='clearinghouseState')return Response.json(state('BTC','1',end))
  if(q.type==='spotClearinghouseState')return Response.json({balances:[]})
  if(q.type==='userAbstraction')return Response.json('default')
  if(q.type==='frontendOpenOrders')return Response.json([])
  if(q.type==='portfolio')return Response.json([['month',{accountValueHistory:[[start,100],[end,110]],pnlHistory:[[start,0],[end,10]]}]])
  if(q.type==='userNonFundingLedgerUpdates'){ledgerStarted=true;await gate;return Response.json([])}
  throw Error(q.type)
 }})
 const view=()=>portfolioView(f.portfolioSource(master).accounts,{period:'30d',now:end,verifiedFallback:true,complete:!f.status().accountDiscoveryPending})
 try{
  f.setWallet(master);await until(()=>f.status().ready===2&&!f.status().accountDiscoveryPending);await wait(30)
  visible=true;f.requestPortfolio();await until(()=>ledgerStarted)
  assert.equal(view().equity,220,'all confirmed account histories must be available before blocking on cash flow')
  assert.equal(view().netPnl,20);assert.equal(view().roi,null);assert.equal(view().ledgerPending,true)
  release();await until(()=>f.accounts()[0].portfolioLedger);await wait(20)
  clock+=60001;f.requestPortfolio();await until(()=>view().roi===10)
 }finally{release();f.close()}
})
