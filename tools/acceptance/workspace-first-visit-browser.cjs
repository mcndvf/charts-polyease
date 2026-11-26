const {chromium,webkit,devices}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const {startAccounts}=await import('file://'+path.resolve('services/accounts/server.mjs'))
 const {server,origin}=await startAccounts({port:0,database:':memory:',production:false})
 try{
  for(const [engine,options,cases] of [[webkit,{},[['iPhone',devices['iPhone 13']],['short viewport',{...devices['iPhone 13'],viewport:{width:390,height:300}}],['small phone',{...devices['iPhone 13'],viewport:{width:320,height:568}}],['landscape',{...devices['iPhone 13'],viewport:{width:844,height:390}}]]],[chromium,{executablePath:process.env.CHROME_EXECUTABLE||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'},[['Android',devices['Pixel 7']],['desktop',{viewport:{width:1440,height:900}}]]]]){
   const browser=await engine.launch(options)
   try{for(const [name,opts] of cases){
    const page=await browser.newPage({...opts,locale:'zh-CN'}),errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(10000)
    let release;const gate=new Promise(r=>{release=r});await page.route('**/workspace.bundle.js?*',async r=>{await gate;await r.continue()})
    await page.route('https://api.hyperliquid.xyz/info',async r=>{const q=r.request().postDataJSON();if(q.type==='meta')return r.fulfill({json:{universe:[{name:'BTC'}]}});if(q.type==='metaAndAssetCtxs')return r.fulfill({json:[{universe:[{name:'BTC'}]},[{dayNtlVlm:'100'}]]});if(q.type==='candleSnapshot'){const {coin,interval,endTime}=q.req,ms=3600000;return r.fulfill({json:Array.from({length:10},(_,i)=>({s:coin,i:interval,t:Math.floor(endTime/ms)*ms-(10-i)*ms,T:Math.floor(endTime/ms)*ms-(9-i)*ms-1,o:'100',h:'104',l:'98',c:'102',v:'10'}))})}return r.fulfill({json:[]})})
    await page.routeWebSocket('wss://api.hyperliquid.xyz/ws',ws=>ws.onMessage(()=>{}))
    await page.goto(origin,{waitUntil:'commit'});const card=page.locator('#chart-welcome>div'),live=page.locator('#welcome-connect'),tools=page.locator('#welcome-tools');await card.waitFor({state:'visible'});assert.equal(await live.isDisabled(),true);assert.equal(await tools.isDisabled(),true)
    const within=()=>card.evaluate(e=>{const r=e.getBoundingClientRect();return r.left>=0&&r.top>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1})
    if(opts.isMobile)assert.ok(await within(),name+' before initialization')
    release();await page.waitForFunction(()=>!document.querySelector('#welcome-connect').disabled);await page.waitForFunction(()=>document.querySelector('#charts').dataset.count==='1');assert.ok(await within(),name+' after initialization');assert.ok(await live.isVisible());assert.ok(await tools.isVisible());await tools.click();await page.locator('#ux-picker').waitFor({state:'visible'});await page.locator('#ux-close').click();await live.click();await page.waitForFunction(()=>document.querySelector('#chart-welcome').hidden);assert.deepEqual(errors,[]);console.log('PASS',engine.name(),name,'initial card, bounds, tools, live and hide');await page.close()
   }}finally{await browser.close()}
  }
 }finally{await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
