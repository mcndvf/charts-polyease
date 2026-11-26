import test from 'node:test'
import assert from 'node:assert/strict'
import {normalizePerpState,normalizeSpotBalances,normalizeOrders,normalizeFunding,createAccountFeed,summarizeAccounts,isAddress,spotUsdcBalance} from '../public/hl-account.mjs'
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
 assert.deepEqual(b,[{coin:'USDC',total:21.63,hold:0}]);assert.throws(()=>normalizeSpotBalances(null),/invalid_spot_state/)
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
  const q=JSON.parse(o.body);calls.push(q.type+':'+(q.dex??'')+':'+q.user.slice(2,4))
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
