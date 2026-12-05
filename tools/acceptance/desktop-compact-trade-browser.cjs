const walletChoice=require('./login-wallet-choice.cjs')
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const {privateKeyToAccount,generatePrivateKey}=await import('viem/accounts'),signer=privateKeyToAccount(generatePrivateKey()),master=signer.address.toLowerCase(),sub='0x'+'2'.repeat(40),other='0x'+'3'.repeat(40)
 const {startAccounts}=await import('file://'+path.resolve('services/accounts/server.mjs')),{server,origin}=await startAccounts({port:0,database:':memory:',production:false})
 const b=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
 const hour=3600000,end=Math.floor(Date.now()/hour)*hour
 const fill=(coin,side,time,tid,px='101')=>({coin,side,time,tid,px,sz:'0.25',dir:side==='B'?'Open Long':'Close Long',closedPnl:'1.25',fee:'0.02',feeToken:'USDC'})
 try{
  for(const [width,height,mobile,primaryDown] of [[1440,900,false,false],[1920,1080,false,false],[1024,768,false,false],[390,844,true,false]]){
   const p=await b.newPage({locale:'en-US',viewport:{width,height},isMobile:mobile,hasTouch:mobile}),errors=[],calls=[],orders=[];let reduced=false,primaryCalls=0,backupWS=0,primaryWS=0,stream
   p.setDefaultTimeout(15000);p.on('pageerror',e=>{errors.push(e.message);console.log('PAGE ERROR',e.stack)})
   await p.exposeFunction('signFixture',message=>signer.signMessage({message}))
   await p.addInitScript(({master,agentKey})=>{window.SharedWorker=undefined;localStorage.setItem('charts-v1',JSON.stringify({layout:4,watch:['BTC','ETH'],panes:['BTC','BTC','ETH','BTC'].map(coin=>({coin,period:'1h',indicators:[],drawingsByMarket:{}})),theme:'dark'}));sessionStorage.setItem('charts.exchange.agent.v1',JSON.stringify({master,key:agentKey,expiresAt:Date.now()+3600000}));window.ethereum={request:async({method,params})=>{if(method==='personal_sign')return window.signFixture(params[0]);if(['eth_accounts','eth_requestAccounts'].includes(method))return [master];throw Error('unexpected wallet method '+method)}}},{master,agentKey:generatePrivateKey()})
   const respond=async r=>{
    const q=r.request().postDataJSON();calls.push(q)
    if(q.type==='activeAssetData'){const max=reduced?['0','0']:q.user===sub?['2','2']:['1','0.4'];return r.fulfill({json:{user:q.user,coin:q.coin,markPx:'100',leverage:{type:'cross',value:5},maxTradeSzs:max,availableToTrade:reduced?['0','0']:['100','100']}})}
    if(q.type==='perpDexs')return r.fulfill({json:[null]});if(q.type==='userAbstraction')return r.fulfill({json:'disabled'});if(q.type==='allMids')return r.fulfill({json:{BTC:'100',ETH:'100'}})
    if(q.type==='maxBuilderFee')return r.fulfill({json:0})
    if(q.type==='clearinghouseState'){
     const pos=(coin,szi,pnl)=>({position:{coin,szi,entryPx:'100',unrealizedPnl:pnl}})
     return r.fulfill({json:{assetPositions:q.user===master?(q.dex?[]:[pos('BTC','-72','-0.1159')]):q.user===sub?(q.dex?[pos('xyz:NVDA','0.109','3.1355')]:[pos('ETH','6.4','32.6528'),pos('BTC','1','2.5')]):[]}})
    }
    if(q.type==='spotClearinghouseState')return r.fulfill({json:{balances:[]}})
    if(q.type==='frontendOpenOrders')return r.fulfill({json:[]});if(q.type==='subAccounts')return r.fulfill({body:'null',contentType:'application/json'})
    if(q.type==='userFills'||q.type==='userFillsByTime')return r.fulfill({json:q.user===master?[fill('BTC','B',end-3*hour+20,1)]:q.user===sub?[fill('BTC','A',end-2*hour+40,1,'102'),fill('BTC','A',end-2*hour+100,2,'103'),fill('xyz:NVDA','B',end-hour+100,3,'149')]:[]})
    const universe=(q.dex?['xyz:NVDA']:['BTC','ETH']).map(name=>({name,szDecimals:2,maxLeverage:20}))
    if(q.type==='meta')return r.fulfill({json:{universe}})
    if(q.type==='spotMetaAndAssetCtxs')return r.fulfill({json:[{tokens:[{index:0,name:'USDC'},{index:1,name:'BTC'}],universe:[{name:'@10',tokens:[1,0]}]},[{coin:'@10',dayNtlVlm:'100'}]]});if(q.type==='metaAndAssetCtxs')return r.fulfill({json:[{universe},universe.map(()=>({dayNtlVlm:'100'}))]})
    if(q.type==='candleSnapshot'){const {coin,interval,endTime}=q.req,iv=({'1m':60000,'3m':180000,'5m':300000,'15m':900000,'30m':1800000,'1h':hour,'2h':2*hour,'4h':4*hour,'1d':24*hour})[interval]??hour,t0=Math.floor(endTime/iv)*iv-499*iv,px=coin==='xyz:NVDA'?149:101;return r.fulfill({json:Array.from({length:500},(_,i)=>({s:coin,i:interval,t:t0+i*iv,T:t0+(i+1)*iv-1,o:String(px+Math.sin(i/9)),h:String(px+3+Math.sin(i/9)),l:String(px-3+Math.sin(i/9)),c:String(px+Math.sin(i/9)+Math.cos(i/7)),v:String(10+i%70)}))})}
    return r.fulfill({json:[]})
   }
   await p.route('https://api.hyperliquid.xyz/info',r=>{primaryCalls++;return primaryDown?r.fulfill({status:503,body:'unavailable'}):respond(r)})
   await p.route('https://api-ui.hyperliquid.xyz/info',respond)
   // All order requests are intercepted, never sent to a real exchange.
   await p.route('https://api.hyperliquid.xyz/exchange',async r=>{orders.push(r.request().postDataJSON());return r.fulfill({json:{status:'ok',response:{type:'order',data:{statuses:[{filled:{totalSz:'0.5',avgPx:'100',oid:123}}]}}}})})
   await p.routeWebSocket('wss://api.hyperliquid.xyz/ws',ws=>{primaryWS++;ws.onMessage(raw=>{const q=JSON.parse(raw);if(q.method==='subscribe'&&q.subscription.type==='allMids')ws.send(JSON.stringify({channel:'allMids',data:{mids:{BTC:'102',ETH:'101'}}}))})})
   await p.routeWebSocket('wss://api-ui.hyperliquid.xyz/ws',ws=>{backupWS++;stream=ws;ws.onMessage(raw=>{const q=JSON.parse(raw);if(q.method==='subscribe'&&q.subscription.type==='allMids')ws.send(JSON.stringify({channel:'allMids',data:{mids:{BTC:'102',ETH:'101','xyz:NVDA':'149'}}}))})})
   const tap=loc=>loc[mobile?'tap':'click']()
   await p.route('**/vendor/klinecharts.min.js*',async r=>{const res=await r.fetch();const body=await res.text();await r.fulfill({response:res,body:body+';window.__charts=new WeakMap();{const k=window.klinecharts;window.klinecharts={...k,init:(el,...args)=>{const c=k.init(el,...args);window.__charts.set(el,c);return c}}}'})})
   await p.goto(origin)
   await tap(p.locator('#connect'));await tap((await walletChoice(p)));
   await p.waitForFunction(()=>document.querySelectorAll('#position-watch-list .position-watch-row').length===1);
   await p.waitForFunction(()=>!document.querySelector('.pane.selected .quick-buy').disabled);
   await p.waitForFunction(()=>document.querySelectorAll('#charts .pane').length===4);
   const pane=p.locator('.pane.selected'),bar=pane.locator('.quick-trade'),details=bar.locator('.quick-desktop-details');
   await pane.locator('.position-price-badge').waitFor({state:'visible'});
   const measure=()=>pane.evaluate(el=>{const r=s=>el.querySelector(s).getBoundingClientRect();return {paneWidth:el.getBoundingClientRect().width,paneHeight:el.getBoundingClientRect().height,canvas:r('.canvas').height,trade:r('.quick-trade').height,summary:r('.position-price-badge').height,overflow:el.querySelector('.quick-trade').scrollWidth-el.querySelector('.quick-trade').clientWidth,mode:getComputedStyle(el.querySelector('.quick-mode')).display}});
   if(!mobile){
    const compact=await measure();
    assert.equal(await details.isVisible(),true);assert.equal(await bar.locator('.quick-trade-info').isVisible(),false);assert.equal(await bar.locator('.quick-position').isVisible(),false);
    const narrow=compact.paneWidth<=470;
    for(const sel of ['.quick-account','.quick-leverage','.quick-unit','.quick-mode','.quick-buy','.quick-sell','.quick-amount'])assert.equal(await bar.locator(sel).isVisible(),!narrow,sel);
    assert.ok(compact.overflow<=1,JSON.stringify(compact));
    await details.click();assert.equal(await details.getAttribute('aria-expanded'),'true');
    for(const sel of ['.quick-account','.quick-leverage','.quick-unit','.quick-mode','.quick-buy','.quick-sell','.quick-amount'])assert.ok(await bar.locator(sel).isVisible(),sel);assert.ok(await bar.locator('.quick-position').isVisible());assert.ok(await bar.locator('.quick-manage').isVisible());assert.ok(await bar.locator('.quick-trigger-line').isVisible());assert.ok(await bar.locator('.quick-trade-info').isVisible());assert.ok(await bar.locator('.quick-presets').isVisible());
    const expanded=await measure();assert.ok(expanded.canvas>40,JSON.stringify(expanded));await details.click();assert.equal(await details.getAttribute('aria-expanded'),'false');await p.waitForTimeout(250);
    const collapsed=await measure();assert.ok(collapsed.canvas>=expanded.canvas+35,JSON.stringify({compact,expanded,collapsed}));assert.ok(collapsed.canvas/collapsed.paneHeight>.60,JSON.stringify(collapsed));
    assert.equal(orders.length,0);console.log('PASS desktop',width,height,JSON.stringify({compact,expanded,collapsed}));
    // The single-chart / focused view retains the full controls.
    await p.locator('#layout').selectOption('1');await p.waitForFunction(()=>document.querySelectorAll('#charts .pane').length===1);assert.equal(await p.locator('.quick-desktop-details').isVisible(),false);assert.ok(await p.locator('.quick-trade-info').isVisible());
   }else{
    assert.equal(await details.isVisible(),false);assert.ok(await bar.locator('.quick-open-trade').isVisible());
    await bar.locator('.quick-open-trade').tap();assert.ok(await bar.locator('.quick-buy').isVisible());assert.equal(await details.isVisible(),false);await bar.locator('.quick-mobile-close').tap();assert.equal(orders.length,0);console.log('PASS mobile unchanged');
   }
   assert.deepEqual(errors,[]);
   await p.close()
  }
 }finally{await b.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
