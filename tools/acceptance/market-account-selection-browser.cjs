const walletChoice=require('./login-wallet-choice.cjs')
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const {privateKeyToAccount,generatePrivateKey}=await import('viem/accounts'),signer=privateKeyToAccount(generatePrivateKey()),master=signer.address.toLowerCase(),sub='0x'+'2'.repeat(40),other='0x'+'3'.repeat(40)
 const {startAccounts}=await import('file://'+path.resolve('services/accounts/server.mjs')),{server,origin}=await startAccounts({port:0,database:':memory:',production:false})
 const b=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
 const hour=3600000,end=Math.floor(Date.now()/hour)*hour
 const fill=(coin,side,time,tid,px='101')=>({coin,side,time,tid,px,sz:'0.25',dir:side==='B'?'Open Long':'Close Long',closedPnl:'1.25',fee:'0.02',feeToken:'USDC'})
 try{
  for(const [width,height,mobile,primaryDown] of [[1440,900,false,false],[390,844,true,false]]){
   const p=await b.newPage({locale:'en-US',viewport:{width,height},isMobile:mobile,hasTouch:mobile}),errors=[],calls=[],orders=[];let reduced=false,primaryCalls=0,backupWS=0,primaryWS=0,stream
   p.setDefaultTimeout(15000);p.on('pageerror',e=>{errors.push(e.message);console.log('PAGE ERROR',e.stack)})
   await p.exposeFunction('signFixture',message=>signer.signMessage({message}))
   await p.addInitScript(({master,agentKey})=>{window.SharedWorker=undefined;localStorage.setItem('charts-v1',JSON.stringify({layout:1,watch:['xyz:GOLD','xyz:SKHX','BTC'],panes:['xyz:GOLD'].map(coin=>({coin,period:'1h',indicators:[],drawingsByMarket:{}})),theme:'dark'}));sessionStorage.setItem('charts.exchange.agent.v1',JSON.stringify({master,key:agentKey,expiresAt:Date.now()+3600000}));window.ethereum={request:async({method,params})=>{if(method==='personal_sign')return window.signFixture(params[0]);if(['eth_accounts','eth_requestAccounts'].includes(method))return [master];throw Error('unexpected wallet method '+method)}}},{master,agentKey:generatePrivateKey()})
   const respond=async r=>{
    const q=r.request().postDataJSON();calls.push(q)
    if(q.type==='activeAssetData'){const max=q.coin==='xyz:GOLD'&&q.user===master?['0','0']:q.user===sub?['2','2']:['1','0.4'];return r.fulfill({json:{user:q.user,coin:q.coin,markPx:'100',leverage:{type:'cross',value:5},maxTradeSzs:max,availableToTrade:q.coin==='xyz:GOLD'&&q.user===master?['0','0']:['100','100']}})}
    if(q.type==='perpDexs')return r.fulfill({json:[null,{name:'xyz'}]});if(q.type==='userAbstraction')return r.fulfill({json:q.user===sub?'unifiedAccount':'disabled'});if(q.type==='allMids')return r.fulfill({json:{BTC:'100',ETH:'100'}})
    if(q.type==='maxBuilderFee')return r.fulfill({json:0})
    if(q.type==='clearinghouseState'){
     const pos=(coin,szi,pnl)=>({position:{coin,szi,entryPx:'100',unrealizedPnl:pnl}})
     return r.fulfill({json:{marginSummary:{accountValue:q.user===master?(q.dex?'0':'119.8'):'1756.75',totalMarginUsed:'0'},withdrawable:q.user===master?(q.dex?'0':'119.8'):'1249.71',assetPositions:q.user===master?(q.dex?[]:[pos('BTC','-72','-0.1159')]):q.user===sub?(q.dex?[pos('xyz:SKHX','0.109','3.1355')]:[pos('ETH','6.4','32.6528'),pos('BTC','1','2.5')]):[]}})
    }
    if(q.type==='spotClearinghouseState')return r.fulfill({json:q.user===sub?{balances:[{coin:'USDC',token:0,total:'1756.75',hold:'507.04'}],tokenToAvailableAfterMaintenance:[[0,'1249.71']]}:{balances:[]}})
    if(q.type==='frontendOpenOrders')return r.fulfill({json:[]});if(q.type==='subAccounts')return r.fulfill({json:[{master,subAccountUser:sub,name:'sub1'}]})
    if(q.type==='userFills'||q.type==='userFillsByTime')return r.fulfill({json:q.user===master?[fill('BTC','B',end-3*hour+20,1)]:q.user===sub?[fill('BTC','A',end-2*hour+40,1,'102'),fill('BTC','A',end-2*hour+100,2,'103'),fill('xyz:NVDA','B',end-hour+100,3,'149')]:[]})
    const universe=(q.dex?['xyz:GOLD','xyz:SKHX']:['BTC','ETH']).map(name=>({name,szDecimals:2,maxLeverage:20}))
    if(q.type==='meta')return r.fulfill({json:{universe,collateralToken:0}})
    if(q.type==='spotMetaAndAssetCtxs')return r.fulfill({json:[{tokens:[{index:0,name:'USDC'},{index:1,name:'BTC'}],universe:[{name:'@10',tokens:[1,0]}]},[{coin:'@10',dayNtlVlm:'100'}]]});if(q.type==='metaAndAssetCtxs')return r.fulfill({json:[{universe},universe.map(()=>({dayNtlVlm:'100'}))]})
    if(q.type==='candleSnapshot'){const {coin,interval,endTime}=q.req,iv=({'1m':60000,'3m':180000,'5m':300000,'15m':900000,'30m':1800000,'1h':hour,'2h':2*hour,'4h':4*hour,'1d':24*hour})[interval]??hour,t0=Math.floor(endTime/iv)*iv-499*iv,px=coin==='xyz:NVDA'?149:101;return r.fulfill({json:Array.from({length:500},(_,i)=>({s:coin,i:interval,t:t0+i*iv,T:t0+(i+1)*iv-1,o:String(px+Math.sin(i/9)),h:String(px+3+Math.sin(i/9)),l:String(px-3+Math.sin(i/9)),c:String(px+Math.sin(i/9)+Math.cos(i/7)),v:String(10+i%70)}))})}
    return r.fulfill({json:[]})
   }
   await p.route('https://api.hyperliquid.xyz/info',r=>{primaryCalls++;return primaryDown?r.fulfill({status:503,body:'unavailable'}):respond(r)})
   await p.route('https://api-ui.hyperliquid.xyz/info',respond)
   // All order requests are intercepted, never sent to a real exchange.
   await p.route('https://api.hyperliquid.xyz/exchange',async r=>{orders.push(r.request().postDataJSON());return r.fulfill({json:{status:'ok',response:{type:'order',data:{statuses:[{filled:{totalSz:'0.5',avgPx:'100',oid:123}}]}}}})})
   await p.routeWebSocket('wss://api.hyperliquid.xyz/ws',ws=>{primaryWS++;ws.onMessage(raw=>{const q=JSON.parse(raw);if(q.method==='subscribe'&&q.subscription.type==='allMids')ws.send(JSON.stringify({channel:'allMids',data:{mids:{BTC:'102',ETH:'101','xyz:GOLD':'100','xyz:SKHX':'100'}}}))})})
   await p.routeWebSocket('wss://api-ui.hyperliquid.xyz/ws',ws=>{backupWS++;stream=ws;ws.onMessage(raw=>{const q=JSON.parse(raw);if(q.method==='subscribe'&&q.subscription.type==='allMids')ws.send(JSON.stringify({channel:'allMids',data:{mids:{BTC:'102',ETH:'101','xyz:GOLD':'100','xyz:SKHX':'100'}}}))})})
   const tap=loc=>loc[mobile?'tap':'click']()
   await p.route('**/vendor/klinecharts.min.js*',async r=>{const res=await r.fetch();const body=await res.text();await r.fulfill({response:res,body:body+';window.__charts=new WeakMap();{const k=window.klinecharts;window.klinecharts={...k,init:(el,...args)=>{const c=k.init(el,...args);window.__charts.set(el,c);return c}}}'})})
   await p.goto(origin)
   await tap(p.locator('#connect'));await tap((await walletChoice(p)));
   const bar=p.locator('.pane.selected .quick-trade'),account=bar.locator('.quick-account');
   await p.waitForFunction(sub=>document.querySelector('.pane.selected .quick-account')?.value===sub,sub);
   if(mobile)await bar.locator('.quick-open-trade').tap();
   await p.waitForFunction(()=>!document.querySelector('.pane.selected .quick-buy').disabled);
   assert.equal(await account.inputValue(),sub);
   assert.ok(calls.some(q=>q.type==='activeAssetData'&&q.coin==='xyz:GOLD'&&q.user===master));
   assert.ok(calls.some(q=>q.type==='activeAssetData'&&q.coin==='xyz:GOLD'&&q.user===sub));
   await account.selectOption(master);
   await bar.locator('.quick-switch-account').waitFor({state:'visible'});
   assert.equal(await account.inputValue(),master);assert.ok(await bar.locator('.quick-buy').isDisabled());
   assert.match(await bar.locator('.quick-capacity-warning').innerText(),/Insufficient balance in the selected account.*xyz.*0.00/);
   await p.waitForTimeout(400);assert.equal(await account.inputValue(),master);
   await tap(bar.locator('.quick-switch-account'));assert.equal(await account.inputValue(),sub);assert.equal(await bar.locator('.quick-capacity-warning').isVisible(),false);
   assert.equal(await bar.locator('.quick-buy').isEnabled(),true);
   // Explicit selection is durable and the venue balance is not aggregated into shared accounts.
   assert.equal(await p.evaluate(({master})=>JSON.parse(localStorage.getItem('charts.quick-trade.v1'))[master]['xyz:GOLD'].account,{master}),sub);
   if(mobile)await bar.locator('.quick-mobile-close').tap();
   await tap(p.locator(mobile?'#mobile-hub':'#account-hub-open'));await tap(p.locator('#account-hub [data-tab=overview]'));
   const venues=p.locator('.hub-venue-balances');await venues.waitFor();assert.equal(await venues.count(),1);
   await tap(venues.locator('summary'));assert.match(await venues.innerText(),/xyz.*0.*0.*0/);
   assert.equal(orders.length,0);assert.deepEqual(errors,[]);
   console.log('PASS',mobile?'mobile':'desktop','GOLD auto selects funded subaccount; explicit zero-capacity choice retained; switch clears warning; separate venue balances; no orders');
   await p.close()
  }
 }finally{await b.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
