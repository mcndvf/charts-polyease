const {chromium,webkit,devices}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const {startAccounts}=await import('file://'+path.resolve('services/accounts/server.mjs'))
 const {server,origin}=await startAccounts({port:0,database:':memory:',production:false})
 try{
  for(const [engine,options,cases] of [[webkit,{},[['iPhone',devices['iPhone 13']],['360px',{...devices['iPhone 13'],viewport:{width:360,height:640}}],['375px',{...devices['iPhone 13'],viewport:{width:375,height:812}}],['390px',{...devices['iPhone 13'],viewport:{width:390,height:844}}],['short viewport',{...devices['iPhone 13'],viewport:{width:390,height:300}}],['small phone',{...devices['iPhone 13'],viewport:{width:320,height:568}}],['landscape',{...devices['iPhone 13'],viewport:{width:844,height:390}}]]],[chromium,{executablePath:process.env.CHROME_EXECUTABLE||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'},[['Android',devices['Pixel 7']],['desktop',{viewport:{width:1440,height:900}}]]]]){
   const browser=await engine.launch(options)
   try{for(const [name,opts] of cases){
    const page=await browser.newPage({...opts,locale:'zh-CN'}),errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(10000)
    let release;const gate=new Promise(r=>{release=r});await page.route('**/workspace.bundle.js?*',async r=>{await gate;await r.continue()})
    await page.route('https://api.hyperliquid.xyz/info',async r=>{const q=r.request().postDataJSON();if(q.type==='meta')return r.fulfill({json:{universe:[{name:'BTC'}]}});if(q.type==='spotMetaAndAssetCtxs')return r.fulfill({json:[{tokens:[{index:0,name:'USDC'},{index:1,name:'BTC'}],universe:[{name:'@10',tokens:[1,0]}]},[{coin:'@10',dayNtlVlm:'100'}]]});if(q.type==='metaAndAssetCtxs')return r.fulfill({json:[{universe:[{name:'BTC'}]},[{dayNtlVlm:'100'}]]});if(q.type==='candleSnapshot'){const {coin,interval,endTime}=q.req,ms=3600000;return r.fulfill({json:Array.from({length:10},(_,i)=>({s:coin,i:interval,t:Math.floor(endTime/ms)*ms-(10-i)*ms,T:Math.floor(endTime/ms)*ms-(9-i)*ms-1,o:'100',h:'104',l:'98',c:'102',v:'10'}))})}return r.fulfill({json:[]})})
    await page.routeWebSocket('wss://api.hyperliquid.xyz/ws',ws=>ws.onMessage(()=>{}))
    await page.route('**/vendor/klinecharts.min.js*',async r=>{const res=await r.fetch();await r.fulfill({response:res,body:(await res.text())+';{const k=window.klinecharts;window.klinecharts={...k,init:(el,...args)=>{const c=k.init(el,...args);window.__firstVisitChart=c;return c}}}'})})

    await page.goto(origin,{waitUntil:'commit'});const card=page.locator('#chart-welcome>div'),live=page.locator('#welcome-connect'),tools=page.locator('#welcome-tools');await card.waitFor({state:'visible'});assert.equal(await live.isDisabled(),true);assert.equal(await tools.isDisabled(),true)
    const within=()=>card.evaluate(e=>{const r=e.getBoundingClientRect();return r.left>=0&&r.top>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1})
    if(opts.isMobile)assert.ok(await within(),name+' before initialization')
    release();await page.waitForFunction(()=>!document.querySelector('#welcome-connect').disabled);await page.waitForFunction(()=>document.querySelector('#charts').dataset.count==='1');
    if(!opts.isMobile)assert.ok(await page.locator('#charts').isVisible(),name+' after initialization')
    await page.waitForFunction(()=>document.querySelector('#chart-welcome').hidden);
    await page.waitForFunction(()=>window.__firstVisitChart?.getDataList().length>0);
    assert.equal(await page.locator('#connect').getAttribute('data-authenticated'),'false');
    await page.locator('#connect').click();assert.equal(await page.locator('#connection-market').textContent(),'断开行情');await page.locator('#connection-market').click();
    assert.equal(await page.evaluate(()=>localStorage.getItem('charts.market.explicitDisconnect')),'1');await page.reload({waitUntil:'domcontentloaded'});await page.waitForTimeout(500);assert.equal(await page.evaluate(()=>localStorage.getItem('charts.market.explicitDisconnect')),'1');assert.ok(await page.locator('#chart-welcome').isVisible());
    await page.locator('#welcome-connect').click();await page.waitForFunction(()=>document.querySelector('#chart-welcome').hidden);
    assert.deepEqual(errors,[]);console.log('PASS',engine.name(),name,'automatic public chart, wallet remains optional');await page.close()
   }}finally{await browser.close()}
  }
 }finally{await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
