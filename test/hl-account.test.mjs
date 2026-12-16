import test from 'node:test'
import assert from 'node:assert/strict'
import {normalizePerpState,normalizeSpotBalances,normalizeOrders,positionProtection,normalizeFunding,createAccountFeed,summarizeAccounts,isAddress,spotUsdcBalance,positionWatchStatus,normalizeSpotAccount,normalizeAccountMode,accountBalance,aggregateBalances,accountDisplaySnapshot,separateCollateral,positionOverviewMetrics,summarizePositionMetrics,normalizeOrderSnapshot,protectionCoverage,protectionCoverageText,positionDisplayPrice,positionDisplaySize,positionDisplayPercent,sortPositionsByValue} from '../public/hl-account.mjs'
const master='0x'+'a'.repeat(40),sub='0x'+'b'.repeat(40),acct={address:master,name:null}
const perp={marginSummary:{accountValue:'1234.5',totalNtlPos:'900',totalMarginUsed:'45'},withdrawable:'800',assetPositions:[
 {type:'oneWay',position:{coin:'ETH',szi:'-0.5',entryPx:'2000',positionValue:'950',unrealizedPnl:'-12.5',returnOnEquity:'-0.1',liquidationPx:'2400',marginUsed:'47.5',leverage:{type:'isolated',value:20},cumFunding:{sinceOpen:'0.2'}}},
 {type:'oneWay',position:{coin:'BTC',szi:'0.0',entryPx:'1',positionValue:'0',unrealizedPnl:'0',returnOnEquity:'0',liquidationPx:null,marginUsed:'0',leverage:{type:'cross',value:5}}}]}
test('perp state keeps open positions with signed size, liquidation price and leverage; zero positions are dropped',()=>{
 const s=normalizePerpState(acct,perp);assert.equal(s.accountValue,1234.5);assert.equal(s.positions.length,1)
 const p=s.positions[0];assert.equal(p.side,'short');assert.equal(p.size,-0.5);assert.equal(p.liquidationPx,2400);assert.deepEqual(p.leverage,{type:'isolated',value:20});assert.equal(p.fundingSinceOpen,0.2)
 assert.throws(()=>normalizePerpState(acct,{}),/invalid_account_state/);assert.equal(normalizePerpState(acct,{...perp,assetPositions:[]}).positions.length,0)
})
test('the funded-but-no-trades wallet shows its spot USDC balance',()=>{
 const b=normalizeSpotBalances({balances:[{coin:'USDC',token:0,hold:'0.0',total:'21.63'},{coin:'HYPE',total:'0'}]})
 assert.deepEqual(b,[{coin:'USDC',total:21.63,hold:0,tokenIndex:0}]);assert.throws(()=>normalizeSpotBalances(null),/invalid_spot_state/)
})
test('open orders keep trigger, reduce-only and position take-profit/stop flags',()=>{
 const o=normalizeOrders(acct,[{coin:'ETH',side:'B',limitPx:'2100',sz:'0.5',oid:7,timestamp:5,isTrigger:true,triggerPx:'2100',triggerCondition:'Price above 2100',reduceOnly:true,isPositionTpsl:true,orderType:'Stop Market'},{coin:'ETH',side:'X',sz:'1',oid:1},{coin:'ETH',side:'A',limitPx:'1',sz:'1',oid:-1}])
 assert.equal(o.length,1);assert.equal(o[0].trigger,true);assert.equal(o[0].triggerPx,2100);assert.equal(o[0].positionTpsl,true);assert.equal(o[0].reduceOnly,true)
})
test('funding rows are signed payments; other ledger types are ignored',()=>{
 const f=normalizeFunding(acct,[{time:10,delta:{type:'funding',coin:'ETH',usdc:'-0.4',fundingRate:'0.0000125'}},{time:11,delta:{type:'deposit',usdc:'5'}},{time:'x',delta:{type:'funding',coin:'ETH',usdc:'1'}}])
 assert.deepEqual(f,[{account:master,coin:'ETH',time:10,usdc:-0.4,rate:0.0000125}])
})
test('summary adds equity, unrealized pnl and notional only from synced accounts',()=>{
 const a=normalizePerpState(acct,perp)
 const s=summarizeAccounts([{summary:{accountValue:a.accountValue},positions:a.positions},{summary:null,positions:[]}])
 assert.equal(s.equity,1234.5);assert.equal(s.unrealizedPnl,-12.5);assert.equal(s.positions,1);assert.equal(summarizeAccounts([{summary:null,positions:[]}]).equity,null);assert.ok(isAddress(master)&&!isAddress('0x12'))
})
const wait=ms=>new Promise(r=>setTimeout(r,ms))
async function until(fn){for(let i=0;i<300;i++){if(fn())return;await wait(5)}throw Error('timed out')}
test('feed discovers subaccounts, loads positions, orders, spot and funding, reports sync time and clears on logout',async()=>{
 const calls=[],t0=Date.now()
 const feed=createAccountFeed({pollMs:20,discoveryMs:100000,fundingStart:a=>a===master?t0-86400000:null,fetcher:async(url,o)=>{
  const q=JSON.parse(o.body);calls.push(q.type+':'+(q.dex??'')+':'+(q.user??'').slice(2,4))
  if(q.type==='perpDexs')return Response.json([null,{name:'xyz'}])
  if(q.type==='subAccounts')return Response.json([{master,subAccountUser:sub,name:'Swing'}])
  if(q.type==='clearinghouseState')return Response.json(q.dex==='xyz'?{marginSummary:{accountValue:'0'},assetPositions:[]}:q.user===master?perp:{marginSummary:{accountValue:'5'},assetPositions:[]})
  if(q.type==='spotClearinghouseState')return Response.json({balances:[{coin:'USDC',total:q.user===sub?'21.63':'0',hold:'0'}]})
  if(q.type==='frontendOpenOrders')return Response.json([])
  if(q.type==='userFunding')return Response.json([{time:t0-3600000,delta:{type:'funding',coin:'ETH',usdc:'-0.1',fundingRate:'0.00001'}}])
  throw Error('unexpected '+q.type)
 }})
 try{
  feed.setWallet(master);await until(()=>feed.status().ready===2)
  assert.equal(feed.accounts().length,2);assert.equal(feed.positions('ETH').length,1);assert.equal(feed.summary().equity,1239.5)
  assert.equal(feed.accounts().find(a=>a.address===sub).spot[0].total,21.63);assert.ok(feed.status().syncedAt>=t0)
  await until(()=>feed.funding().length===1);assert.equal(feed.fundingFrom()[master],t0-86400000-3600000);assert.equal(feed.fundingFrom()[sub],undefined)
  assert.ok(calls.every(c=>!c.includes(':'+'cc')));feed.close();assert.equal(feed.active,false);assert.equal(feed.accounts().length,0);assert.equal(feed.funding().length,0)
 }finally{feed.close()}
})
test('rate limit pauses the feed instead of hammering the endpoint',async()=>{
 let n=0;const feed=createAccountFeed({pollMs:10,fetcher:async()=>{n++;return new Response('',{status:429})}})
 try{feed.setWallet(master);await wait(150);assert.ok(n<=3);assert.equal(feed.status().ready,0)}finally{feed.close()}
})

test('slow HIP-3 position history does not hold account mode or open orders',async()=>{
 let release,blocked=false
 const gate=new Promise(resolve=>release=resolve)
 const feed=createAccountFeed({pollMs:100000,fetcher:async(_,o)=>{
  const q=JSON.parse(o.body)
  if(q.type==='subAccounts')return Response.json([{master,subAccountUser:sub,name:'Desk'}])
  if(q.type==='perpDexs')return Response.json([null,{name:'xyz'},{name:'flx'}])
  if(q.type==='clearinghouseState'){
   if(q.dex==='flx'){blocked=true;await gate}
   return Response.json({marginSummary:{accountValue:'0'},assetPositions:[]})
  }
  if(q.type==='userAbstraction')return Response.json('disabled')
  if(q.type==='frontendOpenOrders')return Response.json([])
  if(q.type==='spotClearinghouseState')return Response.json({balances:[]})
  throw Error(q.type)
 }})
 try{
  feed.setWallet(master)
  await until(()=>blocked&&feed.accounts().every(a=>a.modeAt&&a.ordersAt))
  assert.equal(feed.status().positionReady,0)
  release();await until(()=>feed.status().positionReady===2)
 }finally{release();feed.close()}
})

test('order fallback waits for verified HIP-3 positions instead of reporting a false empty list',async()=>{
 let release,blocked=false,allAttempted=false
 const gate=new Promise(r=>release=r)
 const feed=createAccountFeed({pollMs:100000,fetcher:async(_,o)=>{
  const q=JSON.parse(o.body)
  if(q.type==='subAccounts')return Response.json([])
  if(q.type==='perpDexs')return Response.json([null,{name:'xyz'}])
  if(q.type==='clearinghouseState'){
   if(q.dex==='xyz'){blocked=true;await gate;return Response.json({...perp,assetPositions:[{position:{coin:'xyz:ETH',szi:'1'}}]})}
   return Response.json({...perp,assetPositions:[]})
  }
  if(q.type==='userAbstraction')return Response.json('disabled')
  if(q.type==='frontendOpenOrders'){
   if(q.dex==='ALL_DEXS'){allAttempted=true;return new Response('',{status:503})}
   return Response.json(q.dex==='xyz'?[{coin:'xyz:ETH',side:'A',limitPx:'5',sz:'1',oid:123}]:[])
  }
  if(q.type==='spotClearinghouseState')return Response.json({balances:[]})
  throw Error(q.type)
 }})
 try{
  feed.setWallet(master);await until(()=>blocked&&allAttempted)
  assert.equal(feed.accounts()[0].ordersAt,0)
  release();await until(()=>feed.accounts()[0].ordersAt)
  assert.deepEqual(feed.orders().map(o=>o.coin),['xyz:ETH'])
 }finally{release();feed.close()}
})

test('HIP-3 feed discovers multiple DEXs, reads namespaced positions and all-DEX orders without conflating same ticker',async()=>{
 const seen=[],feed=createAccountFeed({pollMs:100000,fetcher:async(_,o)=>{
  const q=JSON.parse(o.body);seen.push(q)
  if(q.type==='subAccounts')return Response.json([])
  if(q.type==='perpDexs')return Response.json([null,{name:'xyz'},null,{name:'flx'}])
  if(q.type==='clearinghouseState')return Response.json({...perp,assetPositions:q.dex?[{position:{coin:q.dex+':ETH',szi:'1'}}]:[]})
  if(q.type==='spotClearinghouseState')return Response.json({balances:[]})
  if(q.type==='frontendOpenOrders')return Response.json([{coin:'flx:ETH',side:'A',limitPx:'5',sz:'1',oid:123},{coin:'xyz:ETH',side:'B',limitPx:'6',sz:'1',oid:456}])
  throw Error(q.type)
 }})
 try{feed.setWallet(master);await until(()=>feed.status().ready===1&&feed.orders().length===2)
  assert.deepEqual(feed.positions().map(p=>[p.coin,p.dex]),[['xyz:ETH','xyz'],['flx:ETH','flx']])
  assert.deepEqual(feed.orders().map(o=>[o.coin,o.dex]),[['flx:ETH','flx'],['xyz:ETH','xyz']])
  assert.ok(seen.some(q=>q.type==='frontendOpenOrders'&&q.dex==='ALL_DEXS'))
 }finally{feed.close()}
})


test('spot USDC balance is separate from perpetual equity and other tokens; pending accounts are unknown',()=>{
 const a={summary:{accountValue:0},spot:[{coin:'USDC',total:21.550261,hold:2},{coin:'HYPE',total:10}],positions:[]}
 const b={summary:{accountValue:500},spot:[{coin:'USDC',total:5}],positions:[]}
 assert.equal(spotUsdcBalance([a]),21.550261)
 assert.equal(spotUsdcBalance([a,b]),26.550261)
 assert.equal(summarizeAccounts([a,b]).equity,500)
 assert.equal(spotUsdcBalance([{summary:{accountValue:0},spot:[]}]),0)
 assert.equal(spotUsdcBalance([a,{summary:null,spot:[]}]),null)
 assert.equal(spotUsdcBalance([]),null)
})

test('confirmed-close refresh publishes the actual venue independently of slow background poll; stale poll cannot restore closed positions',async()=>{
 let block=false,release,started=false,closed=false,reads=0
 const gate=new Promise(r=>release=r),state=(coin,size)=>({marginSummary:{accountValue:'100'},assetPositions:size?[{position:{coin,szi:String(size),entryPx:'100',positionValue:'100'}}]:[]})
 const feed=createAccountFeed({pollMs:100000,fetcher:async(_,o)=>{
  const q=JSON.parse(o.body)
  if(q.type==='subAccounts')return Response.json([{master,subAccountUser:sub,name:'Desk'}])
  if(q.type==='perpDexs')return Response.json([null,{name:'xyz'}])
  if(q.type==='clearinghouseState'){
   if(q.user===sub&&q.dex==='xyz'){
    if(block&&!started){started=true;await gate;return Response.json(state('xyz:ETH',2))}
    if(closed)reads++
    return Response.json(state('xyz:ETH',closed?(reads===1?2:0):2))
   }
   return Response.json(state('ETH',q.user===master&&!q.dex?1:0))
  }
  if(q.type==='spotClearinghouseState')return Response.json({balances:[]})
  if(q.type==='frontendOpenOrders')return Response.json([])
  throw Error(q.type)
 }})
 try{
  feed.setWallet(master);await until(()=>feed.status().ready===2)
  assert.equal(feed.positions('xyz:ETH')[0].size,2)
  block=true;feed.refresh({account:sub,funding:false,orders:false});await until(()=>started)
  closed=true
  assert.equal(await feed.refreshPosition({account:sub,coin:'xyz:ETH',expectedSize:0}),true)
  assert.equal(reads,2);assert.equal(feed.positions('xyz:ETH').length,0);assert.equal(feed.positions('ETH').length,1)
  release();await wait(50);assert.equal(feed.positions('xyz:ETH').length,0)
 }finally{release();feed.close()}
})
test('targeted close sync preserves actual partial remainder and ignores response after wallet switch',async()=>{
 let remaining=2,hold=false,release,started=false
 const feed=createAccountFeed({pollMs:100000,fetcher:async(_,o)=>{
  const q=JSON.parse(o.body)
  if(q.type==='subAccounts')return Response.json(null)
  if(q.type==='perpDexs')return Response.json([null])
  if(q.type==='clearinghouseState'){
   const size=remaining
   if(hold){started=true;await new Promise(r=>release=r)}
   return Response.json({assetPositions:size?[{position:{coin:'BTC',szi:String(size),entryPx:'100'}}]:[]})
  }
  if(q.type==='spotClearinghouseState')return Response.json({balances:[]})
  if(q.type==='frontendOpenOrders')return Response.json([])
  throw Error(q.type)
 }})
 try{
  feed.setWallet(master);await until(()=>feed.status().ready===1)
  remaining=1.5;assert.equal(await feed.refreshPosition({account:master,coin:'BTC',expectedSize:1.5}),true);assert.equal(feed.positions('BTC')[0].size,1.5)
  hold=true;remaining=0;const pending=feed.refreshPosition({account:master,coin:'BTC',expectedSize:0});await until(()=>started)
  feed.close();release();assert.equal(await pending,false);assert.equal(feed.positions().length,0)
 }finally{feed.close()}
})

test('fresh validated wallet snapshots reduce polling and stale stream cannot restore a closed position',async()=>{
 let clock=1800000000000,events,healthy=true,reads=0,closed=false
 const state=(size,time=clock)=>({...perp,time,assetPositions:size? [{position:{coin:'ETH',szi:String(size)}}]:[]})
 const feed=createAccountFeed({now:()=>clock,pollMs:20,discoveryMs:100000,eventFactory:e=>(events=e,{setAddresses(){},healthy:()=>healthy}),fetcher:async(_,o)=>{
  const q=JSON.parse(o.body)
  if(q.type==='subAccounts')return Response.json(null)
  if(q.type==='perpDexs')return Response.json([null])
  if(q.type==='clearinghouseState'){reads++;return Response.json(state(closed?0:1))}
  if(q.type==='spotClearinghouseState')return Response.json({balances:[]})
  if(q.type==='frontendOpenOrders')return Response.json([])
  throw Error(q.type)
 }})
 const snapshot=(size,time=clock)=>{events.onEvent(master,'allDexsClearinghouseState',{clearinghouseStates:[['',state(size,time)]]});events.onEvent(master,'spotState',{spotState:{balances:[{coin:'USDC',total:'12',hold:'0'}]}})}
 try{
  feed.setWallet(master);await until(()=>feed.status().ready===1)
  clock+=21;snapshot(2);assert.equal(feed.positions('ETH')[0].size,2);assert.equal(feed.accounts()[0].spot[0].total,12)
  const before=reads;await wait(55);assert.equal(reads,before)
  clock+=21;closed=true;assert.equal(await feed.refreshPosition({account:master,coin:'ETH',expectedSize:0}),true)
  snapshot(2,clock-1);snapshot(2,clock);assert.equal(feed.positions('ETH').length,0)
  healthy=false;clock+=30;events.onDisconnect();await until(()=>reads>before+1)
  assert.equal(feed.positions('ETH').length,0)
 }finally{feed.close()}
})

test('position protection uses exact account, venue and side, keeps multiple and partial triggers, distinguishes empty and stale',()=>{
 const p={account:master,dex:'xyz',coin:'xyz:ETH',size:-2}
 const order=(oid,orderType,extra={})=>({account:master,dex:'xyz',coin:'xyz:ETH',side:'B',trigger:true,triggerPx:100+oid,orderType,positionTpsl:true,reduceOnly:true,size:0,oid,...extra})
 const orders=[order(1,'Take Profit Market'),order(2,'Stop Market'),order(3,'Take Profit Limit',{positionTpsl:false,size:.5}),order(4,'Stop Market',{account:sub}),order(5,'Stop Market',{dex:'flx'}),order(6,'Stop Market',{side:'A'}),order(7,'Stop Market',{trigger:false}),order(8,'Stop Market',{positionTpsl:false,reduceOnly:false}),order(9,'Stop Market',{coin:'xyz:BTC'})]
 const a={orders,ordersAt:100,ordersIncomplete:[]}
 const r=positionProtection(a,p)
 assert.equal(r.status,'ready');assert.deepEqual(r.tp.map(o=>o.oid),[1,3]);assert.deepEqual(r.sl.map(o=>o.oid),[2])
 assert.equal(positionProtection({...a,ordersAt:0},p).status,'pending')
 assert.equal(positionProtection({...a,ordersError:true},p).status,'unknown')
 assert.equal(positionProtection({...a,ordersIncomplete:['xyz']},p).status,'unknown')
 assert.equal(positionProtection({...a,orders:[order(1,'unknown')]},p).status,'unknown')
 assert.deepEqual(positionProtection({...a,orders:[]},p),{status:'ready',tp:[],sl:[]})
})

test('confirmed positions publish before spot and remain visible if spot or orders fail',async()=>{
 let release,spotStarted=false,orderStarted=false
 const feed=createAccountFeed({fetcher:async(_,o)=>{
  const q=JSON.parse(o.body)
  if(q.type==='subAccounts')return Response.json(null)
  if(q.type==='perpDexs')return Response.json([null,{name:'xyz'}])
  if(q.type==='clearinghouseState')return Response.json(q.dex?{assetPositions:[]}:perp)
  if(q.type==='spotClearinghouseState'){spotStarted=true;await new Promise(r=>release=r);return new Response('',{status:503})}
  if(q.type==='frontendOpenOrders'){orderStarted=true;return new Response('',{status:503})}
  throw Error(q.type)
 }})
 try{
  feed.setWallet(master);await until(()=>spotStarted)
  assert.equal(feed.positions().length,1);assert.equal(feed.status().positionReady,1)
  assert.deepEqual(positionWatchStatus(feed.status(),1),{count:'1',message:''})
  assert.equal(spotUsdcBalance(feed.accounts()),null)
  release();await until(()=>orderStarted&&feed.accounts()[0].ordersError)
  assert.equal(feed.status().positionErrors,0);assert.equal(feed.status().ready,0)
  assert.deepEqual(positionWatchStatus(feed.status(),1),{count:'1',message:''})
 }finally{release?.();feed.close()}
})

test('a failed HIP-3 venue does not hide confirmed positions, or claim an unconfirmed zero',async()=>{
 const feed=createAccountFeed({fetcher:async(_,o)=>{
  const q=JSON.parse(o.body)
  if(q.type==='subAccounts')return Response.json(null)
  if(q.type==='perpDexs')return Response.json([null,{name:'xyz'},{name:'flx'}])
  if(q.type==='clearinghouseState')return q.dex==='xyz'?new Response('',{status:503}):Response.json(q.dex?{assetPositions:[{position:{coin:'flx:BTC',szi:'2'}}]}:perp)
  if(q.type==='spotClearinghouseState')return Response.json({balances:[]})
  if(q.type==='frontendOpenOrders')return Response.json([])
  throw Error(q.type)
 }})
 try{
  feed.setWallet(master);await until(()=>feed.accounts()[0].ordersAt)
  assert.deepEqual(feed.positions().map(p=>p.coin),['ETH','flx:BTC'])
  assert.equal(feed.status().positionErrors,1)
  assert.equal(positionWatchStatus(feed.status(),0).count,'—')
  assert.equal(positionWatchStatus(feed.status(),2).count,'2')
 }finally{feed.close()}
})

test('local 429 is a pending read, retries after the stated delay without a 60s account cooldown',async()=>{
 let attempts=0
 const feed=createAccountFeed({fetcher:async(_,o)=>{
  const q=JSON.parse(o.body)
  if(q.type==='subAccounts'&&++attempts===1)return new Response('',{status:429,headers:{'Retry-After':'1','X-Charts-Rate-Limit':'local'}})
  if(q.type==='subAccounts')return Response.json(null)
  if(q.type==='perpDexs')return Response.json([null])
  if(q.type==='clearinghouseState')return Response.json(perp)
  if(q.type==='spotClearinghouseState')return Response.json({balances:[]})
  if(q.type==='frontendOpenOrders')return Response.json([])
  throw Error(q.type)
 }})
 try{
  feed.setWallet(master);await until(()=>attempts===1)
  assert.deepEqual(positionWatchStatus(feed.status(),0),{count:'—',message:'同步中…'})
  await until(()=>feed.status().ready===1&&!feed.status().discoveryPending)
  assert.equal(attempts,2);assert.deepEqual(positionWatchStatus(feed.status(),1),{count:'1',message:''})
 }finally{feed.close()}
})

test('valid full position stream recovers position state independently of spot and catalog; scope error remains accurately labeled',async()=>{
 let events,now=1800000000000
 const feed=createAccountFeed({now:()=>now,eventFactory:e=>(events=e,{setAddresses(){},healthy:()=>true}),fetcher:async(_,o)=>{
  const q=JSON.parse(o.body)
  if(q.type==='subAccounts'||q.type==='clearinghouseState')return new Response('',{status:503})
  if(q.type==='spotClearinghouseState')return new Response('',{status:503})
  return Response.json([])
 }})
 try{
  feed.setWallet(master);await until(()=>feed.status().positionErrors===1)
  assert.equal(positionWatchStatus(feed.status(),0).count,'—')
  now+=10;events.onEvent(master,'allDexsClearinghouseState',{clearinghouseStates:[['',{...perp,time:now}],['xyz',{assetPositions:[],time:now}]]})
  assert.equal(feed.status().positionReady,1);assert.equal(feed.status().positionErrors,0)
  assert.deepEqual(positionWatchStatus(feed.status(),1),{count:'1',message:'账户范围读取失败，稍后重试'})
  assert.equal(feed.status().ready,0)
 }finally{feed.close()}
})

test('zero is only shown when the full account scope and positions are confirmed',()=>{
 const ready={accounts:1,positionReady:1,positionErrors:0,catalogError:false,discoveryPending:false}
 assert.deepEqual(positionWatchStatus(ready,0),{count:'0',message:'当前无持仓'})
 assert.deepEqual(positionWatchStatus({...ready,positionReady:0},0),{count:'—',message:'同步中…'})
 assert.equal(positionWatchStatus({...ready,catalogError:true},0).count,'—')
})

test('unified USDC uses exact exchange available and hold, not total minus hold or perpetual equity',()=>{
 const raw={balances:[{coin:'USDC',token:0,total:'1751.56807184',hold:'510.632089'}],tokenToAvailableAfterMaintenance:[[42,'999'],[0,'1247.03736984']]}
 const a={...normalizeSpotAccount(raw),mode:normalizeAccountMode('unifiedAccount'),spotAt:123,summary:{accountValue:3.612328}}
 assert.deepEqual(accountBalance(a),{total:1751.56807184,hold:510.632089,available:1247.03736984,at:123})
 assert.notEqual(accountBalance(a).available,accountBalance(a).total-accountBalance(a).hold)
 assert.equal(separateCollateral(a),false)
 assert.equal(separateCollateral({...a,mode:'portfolioMargin'}),false)
 assert.equal(accountBalance({...a,spotError:true}).total,null)
 assert.equal(accountBalance({...a,spotAt:0}).available,null)
})
test('traditional and unified balances aggregate without counting perps twice, and unknown availability stays unknown',()=>{
 const legacy={...normalizeSpotAccount({balances:[{coin:'USDC',token:0,total:'10',hold:'2'}]}),mode:'disabled',spotAt:100}
 const unified={...normalizeSpotAccount({balances:[{coin:'USDC',token:0,total:'20',hold:'7'}],tokenToAvailableAfterMaintenance:[[0,'15']]}),mode:'unifiedAccount',spotAt:200}
 assert.deepEqual(aggregateBalances([legacy,unified]),{total:30,available:23,hold:9,at:100})
 assert.equal(accountBalance({...legacy,mode:null}).available,null)
 assert.equal(accountBalance({...legacy,mode:'unifiedAccount'}).available,null)
 assert.equal(accountBalance({...legacy,usdc:{...legacy.usdc,hasAvailableMap:true}}).available,null)
 assert.equal(accountBalance({...unified,usdc:{...unified.usdc,available:0}}).available,0)
 assert.equal(aggregateBalances([legacy,{...unified,spotAt:0}]).total,null)
 assert.equal(normalizeAccountMode('unrecognized'),null)
})
test('mode discovery is per account and REST and live spot snapshots update all three balance fields atomically',async()=>{
 let events,clock=1800000000000
 const feed=createAccountFeed({now:()=>clock,eventFactory:e=>(events=e,{setAddresses(){},healthy:()=>true}),fetcher:async(_,o)=>{
  const q=JSON.parse(o.body)
  if(q.type==='subAccounts')return Response.json([{master,subAccountUser:sub,name:'Desk'}])
  if(q.type==='perpDexs')return Response.json([null])
  if(q.type==='clearinghouseState')return Response.json(perp)
  if(q.type==='spotClearinghouseState')return Response.json({balances:[{coin:'USDC',token:0,total:'100',hold:'30'}],...(q.user===sub?{tokenToAvailableAfterMaintenance:[[0,'75']]}:{})})
  if(q.type==='userAbstraction')return Response.json(q.user===sub?'unifiedAccount':'disabled')
  if(q.type==='frontendOpenOrders')return Response.json([])
  throw Error(q.type)
 }})
 try{
  feed.setWallet(master);await until(()=>feed.accounts().every(a=>a.mode)&&feed.accounts().length===2)
  assert.deepEqual(feed.accounts().map(a=>a.mode),['disabled','unifiedAccount'])
  assert.deepEqual(aggregateBalances(feed.accounts()),{total:200,hold:60,available:145,at:clock})
  clock+=5000
  events.onEvent(sub,'spotState',{spotState:{balances:[{coin:'USDC',token:0,total:'101.12345678',hold:'31'}],tokenToAvailableAfterMaintenance:[[0,'76.12345678']]}})
  const a=feed.accounts().find(a=>a.address===sub)
  assert.deepEqual(accountBalance(a),{total:101.12345678,hold:31,available:76.12345678,at:clock})
  assert.equal(aggregateBalances(feed.accounts()).at,clock-5000)
 }finally{feed.close()}
})

test('position cost uses remaining signed Hyperliquid size and entry price, independent of mark and leverage',()=>{
 const account={address:'0x'+'1'.repeat(40),name:null}
 const {positions}=normalizePerpState(account,{assetPositions:[
 {position:{coin:'xyz:XYZ100',szi:'-0.2098',entryPx:'27194.51',positionValue:'5662.29',marginUsed:'283.1146'}},
 {position:{coin:'xyz:STRC',szi:'-11',entryPx:'96.98872',positionValue:'1045.39'}},
 {position:{coin:'BTC',szi:'0.25',entryPx:'100000',positionValue:'26000'}},
 {position:{coin:'ETH',szi:'1',entryPx:null,positionValue:'2000'}}
 ]},'xyz')
 const [xyz,strc,long,missing]=positions.map(positionOverviewMetrics)
 assert.equal(xyz.size,0.2098);assert.equal(xyz.cost.toFixed(2),'5705.41');assert.equal(xyz.entry,27194.51)
 assert.equal(strc.size,11);assert.equal(strc.cost.toFixed(2),'1066.88')
 assert.equal(long.cost,25000);assert.equal(long.value,26000)
 assert.equal(missing.cost,null);assert.equal(missing.entry,null)
 for(const entryPx of [0,-1,NaN,Infinity])assert.equal(positionOverviewMetrics({...positions[0],entryPx}).cost,null)
 assert.equal(positionOverviewMetrics({...positions[0],size:0}).cost,null)
 assert.equal(positionOverviewMetrics({...positions[0],positionValue:null}).cost,xyz.cost)
})

test('position overview uses exchange mark and funding sign, and preserves missing data',()=>{
 const long={size:0.109,side:'long',positionValue:90.08,roe:1.017,marginUsed:9.01,fundingSinceOpen:-0.42,liquidationPx:null}
 const short={size:-6.4,side:'short',positionValue:337.216,roe:0.172,marginUsed:504.34,fundingSinceOpen:-0.05,liquidationPx:125.23}
 const a=positionOverviewMetrics(long),b=positionOverviewMetrics(short)
 assert.ok(Math.abs(a.mark-826.4220183486238)<1e-9)
 assert.equal(a.funding,0.42);assert.equal(a.liq,null);assert.equal(a.distance,null)
 assert.ok(Math.abs(b.mark-52.69)<1e-9);assert.equal(b.funding,0.05)
 assert.ok(Math.abs(b.distance-(125.23-52.69)/52.69*100)<1e-9)
 assert.equal(positionOverviewMetrics({...short,fundingSinceOpen:0.06}).funding,-0.06)
 assert.equal(positionOverviewMetrics({...short,fundingSinceOpen:null}).funding,null)
 assert.equal(positionOverviewMetrics({...short,positionValue:null}).mark,null)
 assert.equal(positionOverviewMetrics({...short,roe:null}).roe,null)
 assert.equal(positionOverviewMetrics({...short,liquidationPx:0}).liq,null)
 const totals=summarizePositionMetrics([{positions:[long,short]}],true)
 assert.equal(totals.margin,513.35);assert.equal(totals.funding,0.47)
 assert.equal(totals.long,90.08);assert.equal(totals.short,337.216)
 assert.ok(Math.abs(totals.net+247.136)<1e-9)
 assert.equal(summarizePositionMetrics([{positions:[long,short]}],false).funding,null)
 assert.equal(summarizePositionMetrics([{positions:[long,{...short,fundingSinceOpen:null}]}],true).funding,null)
 assert.equal(summarizePositionMetrics([{positions:[]}],true).funding,0)
})

test('wallet switch commits confirmed subaccounts before a deferred venue catalogue and recovers independently',async()=>{
 const second='0x'+'c'.repeat(40),old=master,subscriptions=[],calls=[]
 let clock=Date.now(),defer=true
 const state=(coin,size)=>({...perp,assetPositions:size?[{position:{coin,szi:String(size)}}]:[]})
 const feed=createAccountFeed({now:()=>clock,pollMs:20,discoveryMs:300000,eventFactory:()=>({setAddresses:a=>subscriptions.push([...a]),healthy:()=>false}),fetcher:async(_,o)=>{
  const q=JSON.parse(o.body);calls.push(q)
  if(q.type==='subAccounts')return Response.json(q.user===second?[{master:second,subAccountUser:sub,name:'sub1'}]:null)
  if(q.type==='perpDexs'){
   if(feed.master===second&&defer){
    assert.deepEqual(feed.accounts().map(a=>a.address),[second,sub])
    assert.deepEqual(subscriptions.at(-1),[second,sub])
    return new Response('',{status:429,headers:{'X-Charts-Rate-Limit':'local','Retry-After':'1'}})
   }
   return Response.json(feed.master===second?[null,{name:'xyz'},{name:'flx'}]:[null,{name:'xyz'}])
  }
  if(q.type==='clearinghouseState')return Response.json(q.user===sub?state(q.dex?q.dex+':ETH':'INIT',q.dex==='flx'?1:q.dex?2:-72):state('BTC',q.user===old&&!q.dex?1:0))
  if(q.type==='spotClearinghouseState')return Response.json({balances:[{coin:'USDC',total:q.user===old?'999':q.user===second?'125':'25',hold:'5'}]})
  if(q.type==='frontendOpenOrders')return Response.json([])
  if(q.type==='userAbstraction')return Response.json('default')
  throw Error(q.type)
 }})
 try{
  feed.setWallet(old);await until(()=>feed.status().ready===1);assert.equal(feed.positions()[0].coin,'BTC')
  clock+=300001 // An expired public venue catalogue must be refreshed.
  feed.setWallet(second);assert.equal(feed.positions().length,0);assert.equal(accountDisplaySnapshot(feed.accounts(),feed.status()).balances.total,null)
  await until(()=>feed.positions().some(p=>p.coin==='INIT')&&feed.positions().some(p=>p.coin==='xyz:ETH'))
  assert.equal(feed.status().catalogError,false);assert.equal(feed.status().discoveryPending,true)
  await until(()=>accountDisplaySnapshot(feed.accounts(),feed.status()).balances.at)
  assert.equal(accountDisplaySnapshot(feed.accounts(),feed.status()).balances.total,150)
  assert.equal(accountDisplaySnapshot(feed.accounts(),feed.status()).pnl,null)
  assert.ok(feed.positions().every(p=>p.account===sub))
  defer=false;clock+=2000
  await until(()=>!feed.status().discoveryPending&&feed.positions().some(p=>p.coin==='flx:ETH'))
  assert.equal(calls.filter(q=>q.type==='subAccounts'&&q.user===second).length,1)
  assert.equal(feed.positions().length,3)
 }finally{feed.close()}
})

test('upstream venue limit preserves confirmed subaccount subscription and honors cooldown',async()=>{
 const seen=[],subscriptions=[];let clock=Date.now(),limited=true
 const feed=createAccountFeed({now:()=>clock,pollMs:20,eventFactory:()=>({setAddresses:a=>subscriptions.push([...a]),healthy:()=>false}),fetcher:async(_,o)=>{
  const q=JSON.parse(o.body);seen.push(q)
  if(q.type==='subAccounts')return Response.json([{master,subAccountUser:sub,name:'sub1'}])
  if(q.type==='perpDexs')return limited?new Response('',{status:429,headers:{'Retry-After':'1'}}):Response.json([null,{name:'xyz'}])
  if(q.type==='clearinghouseState')return Response.json({...perp,assetPositions:q.user===sub&&!q.dex?perp.assetPositions:[]})
  if(q.type==='spotClearinghouseState')return Response.json({balances:[]})
  if(q.type==='frontendOpenOrders')return Response.json([])
  if(q.type==='userAbstraction')return Response.json('default')
  throw Error(q.type)
 }})
 try{
  feed.setWallet(master);await until(()=>feed.status().catalogError)
  assert.deepEqual(subscriptions.at(-1),[master,sub]);assert.equal(feed.status().discoveryPending,true)
  await wait(80);assert.equal(seen.length,2)
  limited=false;clock+=2000
  await until(()=>feed.status().ready===2&&!feed.status().discoveryPending)
  assert.equal(feed.status().catalogError,false);assert.equal(feed.positions()[0].account,sub)
  assert.equal(seen.filter(q=>q.type==='subAccounts').length,1)
 }finally{feed.close()}
})

test('slow subaccount discovery does not block the first verified master positions',async()=>{
 let release,discovered=false
 const gate=new Promise(r=>release=r),calls=[]
 const empty={...perp,assetPositions:[]}
 const feed=createAccountFeed({pollMs:100000,fetcher:async(_,o)=>{
  const q=JSON.parse(o.body);calls.push(q)
  if(q.type==='subAccounts'){await gate;discovered=true;return Response.json([{master,subAccountUser:sub,name:'Desk'}])}
  if(q.type==='perpDexs')return Response.json([null,{name:'xyz'},{name:'flx'}])
  if(q.type==='clearinghouseState')return Response.json(q.user===master&&!q.dex?perp:q.user===sub&&q.dex==='flx'?{...empty,assetPositions:[{position:{coin:'flx:ETH',szi:'1'}}]}:empty)
  if(q.type==='spotClearinghouseState')return Response.json({balances:[]})
  if(q.type==='frontendOpenOrders')return Response.json([])
  if(q.type==='userAbstraction')return Response.json('default')
  throw Error(q.type)
 }})
 try{
  feed.setWallet(master)
  await until(()=>feed.positions().length===1)
  assert.equal(discovered,false)
  assert.equal(feed.positions()[0].account,master)
  assert.equal(feed.status().discoveryPending,true)
  assert.equal(positionWatchStatus(feed.status(),1).message,'同步中…')
  release();await until(()=>feed.status().ready===2&&!feed.status().discoveryPending)
  assert.deepEqual(feed.positions().map(p=>p.coin).sort(),['ETH','flx:ETH'])
  assert.equal(calls.filter(q=>q.type==='subAccounts').length,1)
 }finally{release();feed.close()}
})

test('locally interrupted venue reconciliation resumes only missing venues within existing freshness window',async()=>{
 const calls=[];let limited=true,clock=Date.now()
 const feed=createAccountFeed({eventFactory:null,now:()=>clock,pollMs:15000,fetcher:async(_,o)=>{
  const q=JSON.parse(o.body)
  if(q.type==='subAccounts')return Response.json(null)
  if(q.type==='perpDexs')return Response.json([null,{name:'xyz'},{name:'flx'},{name:'para'}])
  if(q.type==='clearinghouseState'){
   const dex=q.dex??'';calls.push(dex)
   if(dex==='flx'&&limited){limited=false;return new Response('',{status:429,headers:{'X-Charts-Rate-Limit':'local','Retry-After':'0.05'}})}
   return Response.json({...perp,time:clock,assetPositions:dex?[{position:{coin:dex+':ETH',szi:'1'}}]:[]})
  }
  if(q.type==='spotClearinghouseState')return Response.json({balances:[]})
  if(q.type==='frontendOpenOrders')return Response.json([])
  if(q.type==='userAbstraction')return Response.json('default')
  throw Error(q.type)
 }})
 try{
  feed.setWallet(master);await until(()=>calls.includes('flx'))
  assert.equal(feed.status().positionReady,0)
  clock+=1100;await until(()=>feed.status().ready===1)
  assert.equal(calls.filter(x=>x==='').length,1)
  assert.equal(calls.filter(x=>x==='xyz').length,1)
  assert.equal(calls.filter(x=>x==='para').length,1)
  assert.equal(calls.filter(x=>x==='flx').length,2)
  assert.equal(feed.positions().length,3)
  // A forced post-trade refresh must never reuse partial progress.
  feed.refresh({account:master,funding:false,orders:false});await until(()=>calls.length>=9)
  assert.equal(calls.filter(x=>x==='').length,2)
  assert.equal(calls.filter(x=>x==='xyz').length,2)
 }finally{feed.close()}
})

test('rich open-order stream confirms directly; sparse changes fall back to REST',async()=>{
 let clock=1800000000000,events,reads=0
 const feed=createAccountFeed({now:()=>clock,pollMs:20,ordersMs:30,discoveryMs:1000000,eventFactory:e=>(events=e,{setAddresses(){},healthy:()=>true}),fetcher:async(_,o)=>{
  const q=JSON.parse(o.body)
  if(q.type==='subAccounts')return Response.json(null)
  if(q.type==='perpDexs')return Response.json([null])
  if(q.type==='clearinghouseState')return Response.json({...perp,time:clock})
  if(q.type==='spotClearinghouseState')return Response.json({balances:[]})
  if(q.type==='userAbstraction')return Response.json('default')
  if(q.type==='frontendOpenOrders'){reads++;return Response.json([])}
  throw Error(q.type)
 }})
 try{
  feed.setWallet(master);await until(()=>feed.accounts()[0]?.ordersAt)
  events.onEvent(master,'openOrders',{orders:[]});assert.ok(feed.accounts()[0].ordersAt)
  clock+=1000;await wait(70);assert.equal(reads,1)
  const order={coin:'ETH',side:'B',sz:'0.5',limitPx:'3000',oid:7,isTrigger:true,triggerPx:'2500',orderType:'Stop Market',isPositionTpsl:false,reduceOnly:true}
  events.onEvent(master,'openOrders',{orders:[order]})
  assert.equal(positionProtection(feed.accounts()[0],feed.positions()[0]).status,'ready')
  assert.equal(positionProtection(feed.accounts()[0],feed.positions()[0]).sl[0].oid,7)
  assert.equal(reads,1)
  events.onEvent(master,'openOrders',{orders:[{oid:8}]});assert.equal(feed.accounts()[0].ordersAt,0);await until(()=>reads===2)
  assert.ok(feed.accounts()[0].ordersAt)
 }finally{feed.close()}
})

test('orders honor their own longer retry deadline when another account job fails first',async()=>{
 let clock=1800000000000,reads=0,positionReads=0
 const limited=seconds=>new Response('',{status:429,headers:{'X-Charts-Rate-Limit':'local','Retry-After':String(seconds)}})
 const feed=createAccountFeed({now:()=>clock,pollMs:20,eventFactory:null,fetcher:async(_,o)=>{
  const q=JSON.parse(o.body)
  if(q.type==='subAccounts')return Response.json(null)
  if(q.type==='perpDexs')return Response.json([null])
  if(q.type==='clearinghouseState'){positionReads++;return positionReads===1?limited(1):Response.json({...perp,time:clock})}
  if(q.type==='spotClearinghouseState')return Response.json({balances:[]})
  if(q.type==='userAbstraction')return Response.json('default')
  if(q.type==='frontendOpenOrders'){reads++;return reads===1?limited(60):Response.json([])}
  throw Error(q.type)
 }})
 try{
  feed.setWallet(master);await until(()=>feed.accounts()[0]?.ordersRetryAt===clock+60000)
  await wait(20);clock+=2000;feed.refresh({funding:false,orders:true})
  await until(()=>positionReads>=2)
  assert.equal(reads,1)
  clock+=60000;feed.refresh({funding:false,orders:true})
  await until(()=>reads===2);await until(()=>feed.accounts()[0]?.ordersAt)
  assert.equal(feed.accounts()[0].ordersRetryAt,0)
 }finally{feed.close()}
})

 test('cash scope is independent of the public venue catalogue but never incomplete wallet discovery',()=>{
 const a={...normalizeSpotAccount({balances:[{coin:'USDC',total:'125',hold:'5'}]}),mode:'disabled',spotAt:123,positions:[]}
 const status={accounts:1,positionReady:0,positionErrors:0,discoveryPending:true,catalogError:true,accountDiscoveryPending:false,accountCatalogError:false}
 const d=accountDisplaySnapshot([a],status);assert.equal(d.balances.total,125);assert.equal(d.balances.available,120);assert.equal(d.pnl,null)
 assert.equal(accountDisplaySnapshot([a],{...status,accountDiscoveryPending:true}).balances.total,null)
 assert.equal(accountDisplaySnapshot([a],{...status,accountCatalogError:true}).balances.total,null)
})

test('older fills extend funding coverage by fetching only the missing prefix',async()=>{
 const t=Date.now(),day=86400000;let oldest=t-day;const reads=[]
 const feed=createAccountFeed({pollMs:20,weightLimit:100000,discoveryMs:100000,fundingStart:()=>oldest,fetcher:async(_,o)=>{
  const q=JSON.parse(o.body)
  if(q.type==='subAccounts')return Response.json(null)
  if(q.type==='perpDexs')return Response.json([null])
  if(q.type==='clearinghouseState')return Response.json(perp)
  if(q.type==='spotClearinghouseState')return Response.json({balances:[]})
  if(q.type==='frontendOpenOrders')return Response.json([])
  if(q.type==='userFunding'){reads.push(q);return Response.json([])}
  return Response.json({})
 }})
 try{feed.setWallet(master);await until(()=>feed.fundingFrom()[master]!==undefined);const first=reads[0];oldest=t-3*day;await until(()=>feed.fundingFrom()[master]===oldest-3600000);assert.equal(reads.length,2);assert.equal(reads[1].startTime,oldest-3600000);assert.equal(reads[1].endTime,first.startTime);assert.equal(feed.fundingTo()[master],first.endTime)}finally{feed.close()}
})

test('wallet switch starts master cash, mode, positions and equity before slow discovery; never displays partial totals',async()=>{
 const second='0x'+'c'.repeat(40),calls=[],started=Date.now()
 let releaseDiscovery,releaseOrders,releasePositions
 const discovery=new Promise(r=>releaseDiscovery=r),orders=new Promise(r=>releaseOrders=r),positions=new Promise(r=>releasePositions=r)
 const feed=createAccountFeed({eventFactory:null,pollMs:15000,enableEquity:()=>true,fetcher:async(_,o)=>{
  const q=JSON.parse(o.body);calls.push(q)
  if(q.type==='subAccounts'){if(q.user===second){await discovery;return Response.json([{master:second,subAccountUser:sub,name:'Desk'}])}return Response.json([])}
  if(q.type==='perpDexs')return Response.json([null,{name:'xyz'}])
  if(q.type==='clearinghouseState'){if(q.user===second&&q.dex==='xyz')await positions;return Response.json(q.dex?{...perp,assetPositions:[]}:perp)}
  if(q.type==='spotClearinghouseState')return Response.json({balances:[{coin:'USDC',total:q.user===second?'200':q.user===sub?'50':'999',hold:'10'}]})
  if(q.type==='userAbstraction')return Response.json('disabled')
  if(q.type==='frontendOpenOrders'){if(q.user===second)await orders;return Response.json([])}
  if(q.type==='portfolio')return Response.json([['day',{accountValueHistory:[[started,q.user===second?'500':q.user===sub?'75':'999']]}]])
  throw Error(q.type)
 }})
 const display=()=>accountDisplaySnapshot(feed.accounts(),feed.status())
 try{
  feed.setWallet(master);await until(()=>display().equity?.value===999&&display().balances.available===989)
  feed.setWallet(second);assert.equal(display().balances.total,null);assert.equal(display().equity,null)
  await until(()=>{const a=feed.accounts()[0];return a.spotAt&&a.modeAt&&a.portfolio&&feed.positions().length})
  assert.equal(feed.status().accountDiscoveryPending,true)
  assert.equal(feed.accounts()[0].usdc.total,200);assert.equal(feed.accounts()[0].portfolio.value,500)
  assert.equal(display().balances.total,null);assert.equal(display().equity,null)
  releaseDiscovery()
  await until(()=>display().balances.available===230&&display().equity?.value===575)
  assert.equal(display().balances.total,250);assert.equal(display().pnl,null)
  assert.equal(feed.accounts()[0].ordersAt,0)
  assert.equal(calls.filter(q=>q.type==='perpDexs').length,1)
  for(const type of ['subAccounts','spotClearinghouseState','userAbstraction','portfolio'])assert.equal(calls.filter(q=>q.type===type&&q.user===second).length,1,type)
  releasePositions();await until(()=>display().pnl===-25)
  assert.equal(feed.accounts()[0].ordersAt,0)
  releaseOrders();await until(()=>feed.accounts().every(a=>a.ordersAt))
 }finally{releaseDiscovery();releaseOrders();releasePositions();feed.close()}
})

test('portfolio and cash are visible independently of a slow public venue catalogue without partial PnL',async()=>{
 let releaseDex;const gate=new Promise(r=>releaseDex=r),calls=[]
 const feed=createAccountFeed({eventFactory:null,enableEquity:()=>true,fetcher:async(_,o)=>{
  const q=JSON.parse(o.body);calls.push(q)
  if(q.type==='subAccounts')return Response.json([])
  if(q.type==='perpDexs'){await gate;return Response.json([null,{name:'xyz'},{name:'flx'}])}
  if(q.type==='spotClearinghouseState')return Response.json({balances:[{coin:'USDC',total:'100',hold:'0'}]})
  if(q.type==='userAbstraction')return Response.json('disabled')
  if(q.type==='clearinghouseState')return Response.json(q.dex?{...perp,assetPositions:[]}:perp)
  if(q.type==='frontendOpenOrders')return Response.json([])
  if(q.type==='portfolio')return Response.json([['day',{accountValueHistory:[[Date.now(),123]]}]])
  throw Error(q.type)
 }})
 const display=()=>accountDisplaySnapshot(feed.accounts(),feed.status())
 try{
  feed.setWallet(master);await until(()=>display().balances.available===100&&display().equity?.value===123)
  assert.equal(feed.status().discoveryPending,true);assert.equal(display().pnl,null)
  releaseDex();await until(()=>display().pnl===-12.5)
  for(const dex of ['', 'xyz','flx'])assert.equal(calls.filter(q=>q.type==='clearinghouseState'&&(q.dex??'')===dex).length,1,dex)
 }finally{releaseDex();feed.close()}
})

test('late old wallet spot and portfolio responses cannot populate a third wallet',async()=>{
 const third='0x'+'c'.repeat(40),calls=[],releases=[]
 const feed=createAccountFeed({eventFactory:null,enableEquity:()=>true,fetcher:async(_,o)=>{
  const q=JSON.parse(o.body);calls.push(q)
  if(q.type==='subAccounts')return Response.json([])
  if(q.type==='perpDexs')return Response.json([null])
  if(q.type==='clearinghouseState')return Response.json({...perp,assetPositions:[]})
  if(q.type==='userAbstraction')return Response.json('disabled')
  if(q.type==='frontendOpenOrders')return Response.json([])
  if(q.type==='spotClearinghouseState'||q.type==='portfolio'){
   if(q.user!==third)await new Promise(r=>releases.push(r)) // deliberately ignore abort
   const value=q.user===third?30:q.user===master?10:20
   return q.type==='portfolio'?Response.json([['day',{accountValueHistory:[[Date.now(),value]]}]]):Response.json({balances:[{coin:'USDC',total:String(value),hold:'0'}]})
  }
  throw Error(q.type)
 }})
 const display=()=>accountDisplaySnapshot(feed.accounts(),feed.status())
 try{
  feed.setWallet(master);await until(()=>releases.length===2)
  feed.setWallet(sub);await until(()=>releases.length===4)
  feed.setWallet(third);await until(()=>display().balances.total===30&&display().equity?.value===30)
  for(const release of releases)release()
  await wait(30)
  assert.equal(feed.master,third);assert.equal(feed.accounts().length,1);assert.equal(display().balances.total,30);assert.equal(display().equity.value,30)
  assert.equal(calls.filter(q=>q.type==='perpDexs').length,1)
 }finally{for(const release of releases)release();feed.close()}
})

test('A to B to A with all eleven venues and funding stays within the original rolling account budget',async()=>{
 const other='0x'+'c'.repeat(40),calls=[],clock=Date.now(),venues=['xyz','flx','vntl','hyna','km','abcd','cash','para','mkts','io']
 let aCash=100
 const feed=createAccountFeed({eventFactory:null,now:()=>clock,enableEquity:()=>true,fundingStart:()=>clock-86400000,fetcher:async(_,o)=>{
  const q=JSON.parse(o.body);calls.push(q)
  if(q.type==='subAccounts')return Response.json([])
  if(q.type==='perpDexs')return Response.json([null,...venues.map(name=>({name}))])
  if(q.type==='clearinghouseState')return Response.json({...perp,assetPositions:q.dex?[]:perp.assetPositions})
  if(q.type==='spotClearinghouseState')return Response.json({balances:[{coin:'USDC',total:String(q.user===master?aCash:200),hold:'0'}]})
  if(q.type==='userAbstraction')return Response.json('disabled')
  if(q.type==='frontendOpenOrders'||q.type==='userFunding')return Response.json([])
  if(q.type==='portfolio')return Response.json([['day',{accountValueHistory:[[clock,q.user===master?123:234]]}]])
  throw Error(q.type)
 }})
 const display=()=>accountDisplaySnapshot(feed.accounts(),feed.status())
 try{
  feed.setWallet(master);await until(()=>display().balances.available===100&&display().equity?.value===123&&feed.accounts()[0].ordersAt&&calls.some(q=>q.type==='userFunding'&&q.user===master))
  feed.setWallet(other);await until(()=>display().balances.available===200&&display().equity?.value===234&&feed.accounts()[0].ordersAt&&display().pnl===-12.5)
  aCash=105;feed.setWallet(master)
  assert.equal(display().balances.total,null);assert.equal(display().equity,null);assert.equal(feed.positions().length,0)
  await until(()=>display().balances.available===105&&display().equity?.value===123&&display().pnl===-12.5)
  assert.equal(feed.accounts()[0].ordersAt,0) // nonessential orders wait for quota, not the asset panel
  for(const type of ['userAbstraction','portfolio'])assert.equal(calls.filter(q=>q.type===type&&q.user===master).length,1,type)
  assert.equal(calls.filter(q=>q.type==='subAccounts'&&q.user===master).length,2)
  assert.equal(calls.filter(q=>q.type==='spotClearinghouseState'&&q.user===master).length,2)
  assert.equal(calls.filter(q=>q.type==='clearinghouseState'&&q.user===master).length,22)
  const weight=calls.reduce((n,q)=>n+(['clearinghouseState','spotClearinghouseState'].includes(q.type)?2:20),0)
  assert.ok(weight<=300,weight)
 }finally{feed.close()}
})

test('returning wallet metadata expires at original deadline and never crosses wallet scope',async()=>{
 const other='0x'+'c'.repeat(40),calls=[];let clock=Date.now()
 const feed=createAccountFeed({eventFactory:null,now:()=>clock,enableEquity:()=>true,fetcher:async(_,o)=>{
  const q=JSON.parse(o.body);calls.push(q)
  if(q.type==='subAccounts')return Response.json([])
  if(q.type==='perpDexs')return Response.json([null])
  if(q.type==='clearinghouseState')return Response.json({...perp,assetPositions:[]})
  if(q.type==='spotClearinghouseState')return Response.json({balances:[{coin:'USDC',total:'100',hold:'10'}]})
  if(q.type==='userAbstraction')return Response.json(q.user===master?'disabled':'unifiedAccount')
  if(q.type==='frontendOpenOrders')return Response.json([])
  if(q.type==='portfolio')return Response.json([['day',{accountValueHistory:[[clock,q.user===master?123:234]]}]])
  throw Error(q.type)
 }})
 try{
  feed.setWallet(master);await until(()=>feed.accounts()[0].portfolio&&feed.accounts()[0].modeAt)
  const first=clock
  clock+=1000;feed.setWallet(other);await until(()=>feed.accounts()[0].portfolio&&feed.accounts()[0].modeAt)
  assert.equal(feed.accounts()[0].mode,'unifiedAccount');assert.equal(feed.accounts()[0].portfolio.value,234)
  clock+=120000;feed.setWallet(master)
  assert.equal(feed.accounts()[0].modeAt,first);assert.equal(feed.accounts()[0].portfolio,null)
  await until(()=>feed.accounts()[0].portfolio?.at===clock)
  clock=first+300001;feed.setWallet(other)
  await until(()=>feed.accounts()[0].portfolio?.at===clock)
  clock+=1000;feed.setWallet(master);assert.equal(feed.accounts()[0].mode,null)
  await until(()=>feed.accounts()[0].modeAt===clock)
 }finally{feed.close()}
})

test('long-running personal wallet reserves quota for a new wallet even with three accounts and REST-only reconciliation',async()=>{
 const other='0x'+'c'.repeat(40),extra='0x'+'d'.repeat(40),venues=['xyz','flx','vntl','hyna','km','abcd','cash','para','mkts','io']
 let clock=Date.now()-360000,events,calls=[]
 const base=clock,feed=createAccountFeed({now:()=>clock,eventFactory:e=>(events=e,{setAddresses(){},healthy:()=>false}),enableEquity:()=>true,fundingStart:()=>base-86400000,fetcher:async(_,o)=>{
  const q=JSON.parse(o.body);calls.push({q,at:clock,weight:['clearinghouseState','spotClearinghouseState'].includes(q.type)?2:20})
  if(q.type==='subAccounts')return Response.json(q.user===master?[{master,subAccountUser:sub,name:'Desk'},{master,subAccountUser:extra,name:'Extra'}]:[])
  if(q.type==='perpDexs')return Response.json([null,...venues.map(name=>({name}))])
  if(q.type==='clearinghouseState')return Response.json({...perp,assetPositions:q.dex?[]:perp.assetPositions})
  if(q.type==='spotClearinghouseState')return Response.json({balances:[{coin:'USDC',total:q.user===other?'200':'100',hold:'10'}]})
  if(q.type==='userAbstraction')return Response.json('disabled')
  if(q.type==='frontendOpenOrders'||q.type==='userFunding')return Response.json([])
  if(q.type==='portfolio')return Response.json([['day',{accountValueHistory:[[clock,q.user===other?234:123]]}]])
  throw Error(q.type)
 }})
 const display=()=>accountDisplaySnapshot(feed.accounts(),feed.status())
 try{
  feed.setWallet(master);await until(()=>feed.status().ready===3)
  for(let i=1;i<=24;i++){clock=base+i*15000;events.onDisconnect();await wait(30)}
  assert.ok(calls.filter(x=>x.at>=base+60000&&x.q.type==='clearinghouseState').length>33)
  const switchAt=clock,before=calls.length
  feed.setWallet(other);assert.equal(display().balances.total,null);assert.equal(display().equity,null)
  await until(()=>display().balances.available===190&&display().equity?.value===234&&display().pnl===-12.5)
  assert.equal(clock,switchAt) // no simulated quota-window expiry
  assert.equal(feed.accounts().length,1)
  assert.equal(calls.slice(before).filter(x=>x.q.type==='subAccounts').length,1)
  assert.ok(calls.filter(x=>clock-x.at<60000).reduce((n,x)=>n+x.weight,0)<=300)
 }finally{feed.close()}
})


test('live four-stop fixture: all venues confirmed, fixed sizes preserved, coverage is distinct from dynamic flag',()=>{
 const fixture=[['BTC','A','0.1253','32249'],['ZETA','B','1574.6','0.06114'],['STRK','B','15902.3','0.06512'],['xyz:MINIMAX','B','1.14','31.63']].map(([coin,side,sz,triggerPx],i)=>({coin,side,sz,triggerPx,limitPx:triggerPx,oid:i+1,isTrigger:true,isPositionTpsl:false,reduceOnly:true,orderType:'Stop Market'}))
 const orders=normalizeOrderSnapshot(acct,fixture);assert.equal(orders.length,4)
 const a={orders,ordersAt:123,ordersError:false,ordersIncomplete:[]}
 const positions=[['BTC',0.1253,6309],['ZETA',-1574.6,51.77],['STRK',-14607.1,645.63],['xyz:MINIMAX',-1.14,26.83]].map(([coin,size,positionValue])=>({account:master,coin,dex:coin.includes(':')?'xyz':'',size,positionValue}))
 for(const p of positions){const risk=positionProtection(a,p);assert.equal(risk.status,'ready');assert.equal(risk.tp.length,0);assert.equal(risk.sl.length,1);assert.equal(risk.sl[0].reduceOnly,true);assert.equal(risk.sl[0].positionTpsl,false);assert.equal(protectionCoverage(risk.sl[0],p).label,p.coin==='STRK'?'超过当前仓位':'整个仓位')}
 assert.equal(protectionCoverage(orders[2],positions[2]).size,15902.3)
 assert.equal(protectionCoverage({...orders[2],size:1000},positions[2]).label,'部分仓位')
 assert.deepEqual(protectionCoverage({...orders[2],positionTpsl:true,size:0},positions[2]),{label:'整个仓位',size:null})
 assert.deepEqual(sortPositionsByValue(positions).map(p=>p.coin),['BTC','STRK','ZETA','xyz:MINIMAX'])
 assert.equal(positions[1].coin,'ZETA')
 assert.equal(normalizeOrderSnapshot(acct,[{oid:1}]),null)
 assert.equal(normalizeOrderSnapshot(acct,[fixture[0],fixture[0]]),null)
 assert.deepEqual(normalizeOrderSnapshot(acct,[]),[])
 assert.match(protectionCoverageText(orders[2],positions[2],x=>x),/^超过当前仓位 /)
 assert.equal(positionDisplayPrice(4859.7352137149), (4859.7).toLocaleString())
 assert.equal(positionDisplayPrice(.0000000123456), (.000000012346).toLocaleString(undefined,{maximumSignificantDigits:5}))
 assert.equal(positionDisplaySize(14607.1),(14607.1).toLocaleString())
 assert.equal(positionDisplayPercent(143.4439,true),'+'+(143.4).toLocaleString()+'%')
})

test('rich stream protects order state from an older in-flight REST result and disconnect requires revalidation',async()=>{
 let events,release,started=false,healthy=true
 const feed=createAccountFeed({pollMs:20,weightLimit:10000,eventFactory:e=>(events=e,{setAddresses(){},healthy:()=>healthy}),fetcher:async(_,o)=>{
  const q=JSON.parse(o.body)
  if(q.type==='subAccounts')return Response.json(null)
  if(q.type==='perpDexs')return Response.json([null])
  if(q.type==='clearinghouseState')return Response.json(perp)
  if(q.type==='spotClearinghouseState')return Response.json({balances:[]})
  if(q.type==='userAbstraction')return Response.json('default')
  if(q.type==='frontendOpenOrders'){if(!started){started=true;await new Promise(r=>release=r)}return Response.json([])}
  throw Error(q.type)
 }})
 try{
  feed.setWallet(master);await until(()=>started&&feed.positions().length)
  const order={coin:'ETH',side:'B',sz:'0.5',limitPx:'3000',oid:7,isTrigger:true,triggerPx:'2500',orderType:'Stop Market',isPositionTpsl:false,reduceOnly:true}
  events.onEvent(master,'openOrders',{orders:[order]})
  assert.equal(feed.orders()[0].oid,7);release();await wait(40);assert.equal(feed.orders()[0].oid,7)
  healthy=false;events.onDisconnect();assert.equal(feed.accounts()[0].ordersAt,0)
  await until(()=>feed.accounts()[0].ordersAt);assert.equal(feed.orders().length,0)
 }finally{release?.();feed.close()}
})

test('visible assets load every account portfolio without waiting for a quota window',async()=>{
 const master='0x'+'a'.repeat(40),subs=['0x'+'1'.repeat(40),'0x'+'2'.repeat(40)]
 const st={marginSummary:{accountValue:'100',totalNtlPos:'0',totalMarginUsed:'0'},withdrawable:'100',assetPositions:[]}
 const feed=createAccountFeed({eventFactory:null,enableEquity:()=>true,enablePortfolioLedger:()=>true,fetcher:async(_,o)=>{
  const q=JSON.parse(o.body),n=Date.now()
  if(q.type==='subAccounts')return Response.json(subs.map((s,i)=>({subAccountUser:s,master,name:'s'+i})))
  if(q.type==='perpDexs')return Response.json([null,...Array.from({length:8},(_,i)=>({name:'d'+i}))])
  if(q.type==='clearinghouseState')return Response.json(st)
  if(q.type==='spotClearinghouseState')return Response.json({balances:[]})
  if(q.type==='userAbstraction')return Response.json('disabled')
  if(q.type==='frontendOpenOrders'||q.type==='userNonFundingLedgerUpdates')return Response.json([])
  if(q.type==='portfolio')return Response.json(['day','week','month','allTime'].map(p=>[p,{accountValueHistory:[[n-86400000,'90'],[n-60000,'100']],pnlHistory:[[n-86400000,'0'],[n-60000,'10']],vlm:'0'}]))
  return Response.json(null)
 }})
 try{
  feed.setWallet(master)
  const started=Date.now()
  await until(()=>{const s=feed.portfolioSource(master);return s?.accounts.length===3&&s.accounts.every(a=>a.portfolioHistory)})
  assert.ok(Date.now()-started<10000)
 }finally{feed.close()}
})
