const {chromium,webkit,devices}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const {startAccounts}=await import('file://'+path.resolve('services/accounts/server.mjs'))
 const {server,origin}=await startAccounts({port:0,database:':memory:',production:false})
 try{
  for(const [engine,options,cases] of [[chromium,{executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'},[['desktop',{viewport:{width:1440,height:900}}]]],[webkit,{},[[390,844]].map(([width,height])=>[width+'x'+height,{...devices['iPhone 13'],viewport:{width,height}}])]]){
   const browser=await engine.launch(options)
   try{for(const [name,opts] of cases){
    const p=await browser.newPage({...opts,locale:'en-US'}),errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(12000)
    let requests=0
    const ctx={BTC:{markPx:'105',midPx:'104',prevDayPx:'100',dayNtlVlm:'1200000',funding:'0.000123',openInterest:'3200'},ETH:{markPx:'90',midPx:'90',prevDayPx:'100',dayNtlVlm:'1000',funding:'-0.0001',openInterest:'22'},'xyz:NVDA':{markPx:'160',midPx:'160',prevDayPx:'200',dayNtlVlm:'10000',funding:'0.00005',openInterest:'5'}}
    await p.addInitScript(()=>localStorage.setItem('charts-v1',JSON.stringify({watch:['BTC','ETH','xyz:NVDA','@10']})))
    await p.route('https://api.hyperliquid.xyz/info',async r=>{
     const q=r.request().postDataJSON(),universe=(q.dex?['xyz:NVDA']:['BTC','ETH']).map(name=>({name}))
     if(q.type==='perpDexs')return r.fulfill({json:[null,{name:'xyz'}]})
     if(q.type==='meta')return r.fulfill({json:{universe}})
     if(q.type==='metaAndAssetCtxs'){requests++;return r.fulfill({json:[{universe},universe.map(x=>ctx[x.name])]})}
     if(q.type==='spotMetaAndAssetCtxs')return r.fulfill({json:[{tokens:[{index:0,name:'USDC'},{index:1,name:'BTC'}],universe:[{name:'@10',tokens:[1,0]}]},[{coin:'@10',dayNtlVlm:'500',midPx:'210',prevDayPx:'200'}]]})
     if(q.type==='candleSnapshot'){const {coin,interval,endTime}=q.req,ms={'1m':60000,'5m':300000,'15m':900000,'1h':3600000,'4h':14400000,'1d':86400000,'1w':604800000}[interval]??3600000,base=Math.floor(endTime/ms)*ms;return r.fulfill({json:Array.from({length:60},(_,i)=>({s:coin,i:interval,t:base-(60-i)*ms,T:base-(59-i)*ms-1,o:String(100+i),h:String(104+i),l:String(98+i),c:String(102+i),v:'10'}))})}
     return r.fulfill({json:[]})
    })
    await p.routeWebSocket('wss://api.hyperliquid.xyz/ws',ws=>ws.onMessage(raw=>{if(!opts.isMobile&&JSON.parse(raw).subscription?.type==='allMids')ws.send(JSON.stringify({channel:'allMids',data:{mids:{BTC:'104',ETH:'90','xyz:NVDA':'160','@10':'210'}}}))}))
    await p.route('**/vendor/klinecharts.min.js*',async r=>{const res=await r.fetch();await r.fulfill({response:res,body:(await res.text())+';window.__p0Charts=new WeakMap();{const k=window.klinecharts;window.klinecharts={...k,init:(el,...args)=>{const c=k.init(el,...args);window.__p0Charts.set(el,c);return c}}}'})})
    await p.goto(origin);const pane=p.locator('#charts .pane.selected'),stat=key=>pane.locator('[data-stat="'+key+'"] b')
    await p.waitForFunction(()=>document.querySelector('#chart-welcome').hidden&&window.__p0Charts?.get(document.querySelector('#charts .pane.selected .canvas'))?.getDataList().length>0)
    const tap=selector=>p.locator(selector)[opts.isMobile?'tap':'click']()
    const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('charts-v1')))
    if(opts.isMobile){
     await tap('#mobile-more')
     assert.equal(await p.locator('#mobile-tools-body a[href*="/help/"]:visible').count(),1)
     assert.equal(await p.locator('#mobile-tools-body #draw-tool').isVisible(),false)
     await tap('#mobile-indicator-picker')
     await p.locator('#indicator-center-search').waitFor()
     assert.notEqual(await p.evaluate(()=>document.activeElement.id),'indicator-center-search')
     await p.locator('#indicator-center-search').fill('RSI');await p.locator('[data-indicator-add=RSI]').tap()
     await p.waitForFunction(()=>JSON.parse(localStorage.getItem('charts-v1')).panes[0].indicators.some(x=>x.name==='RSI'));await tap('#mobile-alerts');const priceLink=p.locator('.mobile-alert-hub a[href*="template=price"]');assert.match(await priceLink.getAttribute('href'),/[&]price=161(?:&|$)/);await priceLink.tap();await p.waitForURL('**/v3/**');await p.waitForFunction(()=>document.querySelector('#customEnabled')?.checked);assert.equal(JSON.parse(await p.locator('#customRule').inputValue()).right.value,161);assert.equal(await p.locator('#coins').inputValue(),'BTC');await p.goto(new URL('/v3/#market=BTC&period=1h&template=price',origin).href);await p.reload();await p.waitForFunction(()=>document.querySelector('#ruleTemplate')?.value==='price');assert.equal(await p.locator('#customEnabled').isChecked(),false);await p.goto(origin);await p.waitForFunction(()=>document.querySelector('#chart-welcome').hidden)
    }else{
     const pt=await p.evaluate(()=>{const c=window.__p0Charts.get(document.querySelector('.pane.selected .canvas')),r=c.getDom('candle_pane','main').getBoundingClientRect();return {x:r.x+r.width*.5,y:r.y+r.height*.4}})
     await p.mouse.click(pt.x,pt.y);await p.keyboard.type('eth');await p.locator('.market-picker input').waitFor();assert.equal(await p.locator('.market-picker input').inputValue(),'eth')
     await p.keyboard.press('Escape');await p.locator('#dialog').waitFor({state:'hidden'})
     await tap('#indicator-catalog');await p.locator('#indicator-center-search').fill('RSI');await p.keyboard.press('Enter')
     await p.waitForFunction(()=>JSON.parse(localStorage.getItem('charts-v1')).panes[0].indicators.some(x=>x.name==='RSI'))
     await tap('#indicator-catalog');await p.locator('#indicator-center-search').fill('EMA');await p.keyboard.press('Escape');await p.locator('#dialog').waitFor({state:'hidden'})
     const geometry=()=>p.evaluate(()=>Object.fromEntries(['.canvas','#workspace-hint','.chart-toolbar','.chart-secondary','#charts','.paneHeader','.pane-market-stats','#view-chart','#personal-trades-status'].map(s=>{const e=document.querySelector(s),r=e.getBoundingClientRect(),c=getComputedStyle(e);return [s,[r.y,r.height,c.position,c.display,e.parentElement.id]]})));await p.waitForFunction(()=>!document.querySelector('#personal-trades-status').hidden);await p.waitForTimeout(150);const before=await geometry();await tap('[data-draw=segment]');const after=await geometry();assert.equal(before['.canvas'][0],after['.canvas'][0]);await p.keyboard.press('Escape')
     await p.mouse.click(pt.x,pt.y,{button:'right'});const alert=p.locator('#chart-context [role=menuitem]').filter({hasText:'Create price alert'});assert.match(await alert.innerText(),/Create price alert · [0-9]/);await alert.click()
     await p.waitForURL('**/v3/**');await p.waitForFunction(()=>document.querySelector('#customEnabled')?.checked&&document.querySelector('#customRule')?.value.includes('gte'));const rule=JSON.parse(await p.locator('#customRule').inputValue());assert.equal(rule.left.kind,'close');assert.equal(rule.left.period,'1h');assert.ok(rule.right.value>0);assert.equal(await p.locator('#coins').inputValue(),'BTC');await p.goto(origin);await p.waitForFunction(()=>document.querySelector('#chart-welcome').hidden);await tap('#desktop-alerts');await p.waitForURL('**/v3/**');await p.waitForFunction(()=>document.querySelector('#customEnabled')?.checked);assert.equal(await p.locator('#coins').inputValue(),'BTC');await p.goto(origin);await p.waitForFunction(()=>document.querySelector('#chart-welcome').hidden)
    }
    await tap('#connect');await p.locator('#connection-readonly').waitFor();await tap('#connection-readonly')
    await p.locator('#account-hub').waitFor();assert.ok(await p.locator('.hub-preview input').isVisible());assert.match(await p.locator('.hub-status').innerText(),/Connect a wallet or enter a public address/)
    await p.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{readText:async()=> '0x1111111111111111111111111111111111111111'}}));await p.locator('.hub-preview button').first().click();await p.waitForFunction(()=>document.querySelector('.hub-message')?.textContent.includes('preview'))
    assert.equal(await p.locator('#connect').getAttribute('data-authenticated'),'false')
    assert.deepEqual(errors,[]);console.log('PASS',engine.name(),name,'selected P1/P2 UI, alert draft/keyboard or mobile indicator, read-only entry')
    await p.close()
   }}finally{await browser.close()}
  }
 }finally{await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
