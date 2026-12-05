const walletChoice=require('./login-wallet-choice.cjs')
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const {privateKeyToAccount,generatePrivateKey}=await import('viem/accounts'),signer=privateKeyToAccount(generatePrivateKey()),master=signer.address.toLowerCase(),sub='0x'+'2'.repeat(40),other='0x'+'3'.repeat(40)
 const {startAccounts}=await import('file://'+path.resolve('services/accounts/server.mjs')),{server,origin}=await startAccounts({port:0,database:':memory:',production:false})
 const b=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
 const hour=3600000,end=Math.floor(Date.now()/hour)*hour
 const fill=(coin,side,time,tid,px='101')=>({coin,side,time,tid,px,sz:'0.25',dir:side==='B'?'Open Long':'Close Long',closedPnl:'1.25',fee:'0.02',feeToken:'USDC'})
 try{
  for(const [mobile,primaryDown] of [[false,false],[true,true]]){
   const p=await b.newPage({locale:'en-US',viewport:mobile?{width:390,height:844}:{width:1440,height:900},isMobile:mobile,hasTouch:mobile}),errors=[],calls=[],orders=[];let reduced=false,primaryCalls=0,backupWS=0,primaryWS=0,stream
   p.setDefaultTimeout(15000);p.on('pageerror',e=>{errors.push(e.message);console.log('PAGE ERROR',e.stack)})
   await p.exposeFunction('signFixture',message=>signer.signMessage({message}))
   await p.addInitScript(({master,agentKey})=>{sessionStorage.setItem('charts.exchange.agent.v1',JSON.stringify({master,key:agentKey,expiresAt:Date.now()+3600000}));window.ethereum={request:async({method,params})=>{if(method==='personal_sign')return window.signFixture(params[0]);if(['eth_accounts','eth_requestAccounts'].includes(method))return [master];throw Error('unexpected wallet method '+method)}}},{master,agentKey:generatePrivateKey()})
   const respond=async r=>{
    const q=r.request().postDataJSON();calls.push(q)
    if(q.type==='activeAssetData'){const max=reduced?['0','0']:q.user===sub?['2','2']:['1','0.4'];return r.fulfill({json:{user:q.user,coin:q.coin,markPx:'100',leverage:{type:'cross',value:5},maxTradeSzs:max,availableToTrade:reduced?['0','0']:['100','100']}})}
    if(q.type==='allMids')return r.fulfill({json:{BTC:'100',ETH:'100'}})
    if(q.type==='maxBuilderFee')return r.fulfill({json:0})
    if(q.type==='clearinghouseState'){
     const pos=(coin,szi,pnl)=>({position:{coin,szi,entryPx:'100',unrealizedPnl:pnl}})
     return r.fulfill({json:{assetPositions:q.user===master?(q.dex?[]:[pos('BTC','-72','-0.1159')]):q.user===sub?(q.dex?[pos('xyz:NVDA','0.109','3.1355')]:[pos('ETH','6.4','32.6528'),pos('BTC','1','2.5')]):[]}})
    }
    if(q.type==='spotClearinghouseState')return r.fulfill({json:{balances:[]}})
    if(q.type==='subAccounts')return r.fulfill({body:'null',contentType:'application/json'})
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
   await p.routeWebSocket('wss://api.hyperliquid.xyz/ws',ws=>{primaryWS++;ws.close({code:1011,reason:'fixture upstream failure'})})
   await p.routeWebSocket('wss://api-ui.hyperliquid.xyz/ws',ws=>{backupWS++;stream=ws;ws.onMessage(raw=>{const q=JSON.parse(raw);if(q.method==='subscribe'&&q.subscription.type==='allMids')ws.send(JSON.stringify({channel:'allMids',data:{mids:{BTC:'102',ETH:'101','xyz:NVDA':'149'}}}))})})
   const tap=loc=>loc[mobile?'tap':'click']()
   await p.route('**/vendor/klinecharts.min.js*',async r=>{const res=await r.fetch();const body=await res.text();await r.fulfill({response:res,body:body+';window.__charts=new WeakMap();{const k=window.klinecharts;window.klinecharts={...k,init:(el,...args)=>{const c=k.init(el,...args);window.__charts.set(el,c);return c}}}'})})
   await p.goto(origin)
   await tap(p.locator('#connect'));await tap((await walletChoice(p)));
   await p.waitForFunction(()=>document.querySelectorAll('#position-watch-list .position-watch-row').length===1);
   await p.waitForFunction(()=>!document.querySelector('.pane.selected .quick-buy').disabled);
   if(mobile){
    await p.locator('#mobile-layout-entry').tap();await p.locator('.mobile-layout-options [data-count="4"]').tap();await p.locator('.mobile-layout-picker select').selectOption('tabs');await p.locator('.mobile-layout-picker .primary').tap();
    await p.waitForFunction(()=>document.querySelectorAll('#charts .pane').length===4);
    await p.locator('#mobile-more').tap();await p.locator('#mobile-indicator-picker').tap();
    await p.locator('#indicator-center-search').fill('RSI');await p.locator('[data-indicator-add=RSI]').tap();
    for(const [width,height] of [[320,568],[390,844],[430,932],[844,390]]){
     await p.setViewportSize({width,height});
     await p.waitForTimeout(150);
     const dimensions=await p.evaluate(()=>({doc:document.documentElement.scrollWidth,screen:innerWidth,chart:document.querySelector('#charts').getBoundingClientRect().height,canvas:document.querySelector('.pane.selected .canvas').getBoundingClientRect().height,dock:[...document.querySelectorAll('#mobile-dock>button')].filter(e=>getComputedStyle(e).display!=='none').map(e=>e.textContent.trim()),entry:document.querySelector('.pane.selected .quick-open-trade')?.getBoundingClientRect().height}));
     assert.ok(dimensions.doc<=dimensions.screen+1,JSON.stringify(dimensions));assert.ok(dimensions.chart>100&&dimensions.canvas>50,JSON.stringify(dimensions));assert.equal(dimensions.dock.length,5);assert.ok(dimensions.entry>0);
     await p.locator('.pane.selected .quick-open-trade').tap();assert.equal(orders.length,0);assert.ok(await p.locator('.pane.selected .quick-trade.mobile-trade-open').isVisible());await p.locator('.pane.selected .quick-mobile-close').tap();
     assert.equal(orders.length,0);
    }
    await p.setViewportSize({width:390,height:844});await p.locator('#mobile-alerts').tap();assert.ok(await p.locator('.mobile-alert-hub').isVisible());await p.locator('.mobile-alert-hub a').first().tap();await p.waitForURL('**/v3/**');
    await p.locator('#ruleTemplate').selectOption('rsi');assert.equal(await p.locator('#customEnabled').isChecked(),false);await p.locator('#applyRuleTemplate').tap();assert.equal(await p.locator('#customEnabled').isChecked(),true);const expression=JSON.parse(await p.locator('#customRule').inputValue());assert.equal(expression.left.kind,'indicator');assert.equal(expression.left.name,'RSI');assert.equal(expression.op,'lte');assert.equal(expression.right.value,30);
    for(const [template,left,op] of [['price','close','gte'],['volume','volume','gte'],['funding','funding','lte']]){await p.locator('#ruleTemplate').selectOption(template);await p.locator('#applyRuleTemplate').tap();const rule=JSON.parse(await p.locator('#customRule').inputValue());assert.equal(rule.left.kind,left);assert.equal(rule.op,op);assert.equal(await p.locator('#customEnabled').isChecked(),true)}
    assert.deepEqual(errors,[]);console.log('PASS mobile 320/390/430/landscape, 4 panes, position, five destinations, safe trade opening, RSI template');
   }else{assert.ok(await p.locator('.pane.selected .quick-buy').isVisible());assert.equal(orders.length,0);assert.deepEqual(errors,[]);console.log('PASS desktop trade controls unchanged')}
   await p.close()
  }
 }finally{await b.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
