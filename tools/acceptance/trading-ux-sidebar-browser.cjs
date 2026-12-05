const walletChoice=require('./login-wallet-choice.cjs')
const {chromium,webkit,devices}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const {privateKeyToAccount,generatePrivateKey}=await import('viem/accounts'),signer=privateKeyToAccount(generatePrivateKey()),master=signer.address.toLowerCase(),sub='0x'+'2'.repeat(40)
 const {startAccounts}=await import('file://'+path.resolve('services/accounts/server.mjs')),{server,origin}=await startAccounts({port:0,database:':memory:',production:false})
 const engine=process.env.UX_ENGINE==='webkit'?webkit:chromium,browser=await engine.launch(engine===webkit?{headless:true}:{executablePath:process.env.CHROME_EXECUTABLE||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
 try{
  for(const mobile of engine===webkit?[true]:[false,true]){
   const p=await browser.newPage({...((engine===webkit)?devices['iPhone 13']:{}),locale:'zh-CN',viewport:mobile?{width:390,height:844}:{width:1440,height:900},isMobile:mobile,hasTouch:mobile}),errors=[],calls=[]
   p.on('pageerror',e=>{errors.push(e.message);console.log('PAGE ERROR',e.message)});p.setDefaultTimeout(30000)
   await p.exposeFunction('fixtureSign',message=>signer.signMessage({message}))
   await p.addInitScript(({master})=>{localStorage.setItem('charts.locale.v1','zh-Hans');window.ethereum={request:async({method,params})=>{if(method==='personal_sign')return window.fixtureSign(params[0]);if(['eth_accounts','eth_requestAccounts'].includes(method))return [master];throw Error('unexpected '+method)}}},{master})
   // The local service serves source modules by default; production ships the compiled bundle.
   await p.route(origin+'/**',r=>new URL(r.request().url()).pathname==='/app.js'&&r.request().url().includes('workspace-source')?r.fulfill({path:path.resolve('public/workspace.bundle.js'),contentType:'text/javascript'}):r.continue())
   const pos=(coin,szi,pnl)=>({position:{coin,szi,entryPx:'100',positionValue:'150',unrealizedPnl:pnl,returnOnEquity:'0.15',leverage:{type:'cross',value:1},liquidationPx:'250',marginUsed:'30'}})
   await p.route(/^https:\/\/api(?:-ui)?\.hyperliquid\.xyz\/info$/,r=>{
    const q=r.request().postDataJSON();calls.push(q)
    if(q.type==='subAccounts')return r.fulfill({json:[{master,subAccountUser:sub,name:'Swing'}]})
    if(q.type==='perpDexs')return r.fulfill({json:[null,{name:'xyz'}]})
    if(q.type==='userAbstraction')return r.fulfill({json:'unifiedAccount'})
    if(q.type==='clearinghouseState')return r.fulfill({json:{marginSummary:{accountValue:'10'},assetPositions:q.dex?(q.user===sub?[pos('xyz:NVDA','-1','15')]:[]):q.user===master?[pos('BTC','1','-5')]:[]}})
    if(q.type==='spotClearinghouseState')return r.fulfill({json:{balances:[{coin:'USDC',token:0,total:q.user===master?'100':'50',hold:'0'}],tokenToAvailableAfterMaintenance:[[0,q.user===master?'70':'40']]}})
    if(q.type==='portfolio')return r.fulfill({json:[['day',{accountValueHistory:[[Date.now()-1000,q.user===master?'120':'60']]}],['perpDay',{accountValueHistory:[[Date.now(),'1000']]}]]})
    if(q.type==='referral')return r.fulfill({json:{referredBy:null,cumVlm:'0'}})
    if(q.type==='userRole')return r.fulfill({json:{role:'user'}})
    if(q.type==='meta')return r.fulfill({json:{universe:(q.dex?['xyz:NVDA']:['BTC','ETH','SOL','HYPE']).map(name=>({name,szDecimals:4}))}})
    if(q.type==='spotMetaAndAssetCtxs')return r.fulfill({json:[{tokens:[],universe:[]},[]]})
    if(q.type==='metaAndAssetCtxs'){const names=q.dex?['xyz:NVDA']:['BTC','ETH','SOL','HYPE'];return r.fulfill({json:[{universe:names.map(name=>({name,szDecimals:4}))},names.map(()=>({dayNtlVlm:'100',prevDayPx:'100',markPx:'101'}))]})}
    if(q.type==='candleSnapshot'){const {coin,interval,endTime}=q.req,iv=({'1m':60000,'5m':300000,'15m':900000,'1h':3600000,'4h':14400000,'1d':86400000})[interval]??3600000,t=Math.floor(endTime/iv)*iv;return r.fulfill({json:Array.from({length:30},(_,i)=>({s:coin,i:interval,t:t-(30-i)*iv,T:t-(29-i)*iv-1,o:'100',h:'102',l:'99',c:'101',v:'1',n:1}))})}
    return r.fulfill({json:[]})
   })
   await p.routeWebSocket(/^wss:\/\/api(?:-ui)?\.hyperliquid\.xyz\/ws$/,ws=>ws.onMessage(()=>{}))
   await p.goto(origin+'/?app-lang=zh-Hans');await p.locator('#account-hub').waitFor({state:'attached'})
   assert.equal((await p.locator('#connect').innerText()).trim(),'登录')
   const tap=loc=>loc[mobile?'tap':'click']()
   const entry=p.locator(mobile?'#mobile-hub':'#account-hub-open')
   await tap(entry);assert.equal(await p.locator('#account-hub').getAttribute('open'),'');assert.ok(await p.locator('.hub-preview input').isVisible())
   await tap(p.locator('.hub-close'));await tap(p.locator('#connect'));await tap((await walletChoice(p)))
   await p.waitForFunction(()=>document.querySelector('#connect')?.dataset.wallet==='true'&&document.querySelectorAll('#position-watch-list .position-watch-row').length===2,{},{timeout:60000})
   assert.ok((await p.locator('#connect').innerText()).includes('…'))
   if(!mobile){
    await p.waitForFunction(()=>document.querySelector('#wallet-watch-equity')?.textContent==='$180.00',{},{timeout:90000})
    assert.equal(await p.locator('#wallet-watch-total').innerText(),'$150.00');assert.equal(await p.locator('#wallet-watch-pnl').innerText(),'+$10.00')
    assert.equal(await p.locator('#wallet-watch-available').innerText(),'$110.00')
    await tap(p.locator('#wallet-watch-privacy'));assert.equal(await p.locator('#wallet-watch-equity').innerText(),'••••');assert.equal(await p.locator('.position-watch-pnl').first().innerText(),'••••');await tap(p.locator('#wallet-watch-privacy'))
    await tap(p.locator('#position-watch-toggle'));assert.equal(await p.locator('#position-watch-body').isVisible(),false);await tap(p.locator('#position-watch-toggle'))
    await tap(p.locator('#watch-search-toggle'));await p.locator('#watch-filter').fill('BTC');assert.equal(await p.locator('#watchlist .watchRow:visible').count(),1);await tap(p.locator('#watch-search-toggle'))
    await tap(p.locator('#watch-list-menu > summary'));assert.ok(await p.locator('#import').isVisible());await tap(p.locator('#watch-list-menu > summary'))
    assert.equal(await p.locator('#watch-asset-details').getAttribute('open'),null)
    const headings=await p.evaluate(()=>['#wallet-watch-assets','#position-watch-title','.watch-list-head>b','#v3-panel-title','#watch-asset-details>summary'].map(sel=>{const c=getComputedStyle(document.querySelector(sel));return [c.fontSize,c.fontWeight,c.lineHeight,c.color]}));assert.ok(headings.every(x=>JSON.stringify(x)===JSON.stringify(headings[0])),JSON.stringify(headings))
    const actions=await p.evaluate(()=>['#watch-search-toggle','#add','#watch-list-menu>summary'].map(sel=>{const r=document.querySelector(sel).getBoundingClientRect();return [r.width,r.height]}));assert.ok(actions.every(x=>JSON.stringify(x)===JSON.stringify(actions[0])),JSON.stringify(actions))
    const sticky=await p.locator('#watch-sidebar').evaluate(e=>{const sum=e.querySelector('#wallet-watch-summary');const before=sum.getBoundingClientRect().top;e.scrollTop=500;return {before,after:sum.getBoundingClientRect().top,scroll:e.scrollTop}});assert.ok(Math.abs(sticky.before-sticky.after)<2,JSON.stringify(sticky))
    await p.locator('#watch-sidebar').evaluate(e=>e.scrollTop=0)
   }
   await tap(entry);assert.equal(await p.locator('#account-hub').getAttribute('open'),'')
   for(const tab of ['overview','orders','trades','review','assets','order']){const b=p.locator('#account-hub [data-tab="'+tab+'"]');await tap(b);assert.equal(await b.getAttribute('aria-selected'),'true')}
   await tap(p.locator('#account-hub [data-tab=overview]'))
   if(!mobile){
    for(const [side,hub] of [['#wallet-watch-total','.hub-cash-balance strong'],['#wallet-watch-available','.hub-main-summary .hub-available-balance strong'],['#wallet-watch-pnl','.hub-unrealized strong'],['#wallet-watch-equity','.hub-equity-snapshot strong']]){assert.equal(await p.locator(side).innerText(),await p.locator(hub).innerText());assert.equal(await p.locator(side).getAttribute('title'),await p.locator(hub).getAttribute('title'))}
    assert.equal(await p.locator('#wallet-watch-balance-time').innerText(),await p.locator('.hub-body > .hub-balance-time').innerText())
    const controls=await p.evaluate(()=>['.hub-collapse','.hub-maximize','.hub-close'].map(sel=>{const r=document.querySelector(sel).getBoundingClientRect();return {w:r.width,h:r.height,x:r.x}}));assert.ok(controls.every(x=>x.w===44&&x.h===44),JSON.stringify(controls));assert.ok(controls[0].x<controls[1].x&&controls[1].x<controls[2].x)
    // Scroll all the way to the final account and position table; no vertically clipped cards.
    const panel=p.locator('#account-hub'),scroll=p.locator('.hub-body')
    const layout=await scroll.evaluate(e=>({height:e.clientHeight,scroll:e.scrollHeight,cards:[...e.querySelectorAll('.hub-account')].map(c=>({height:c.clientHeight,scroll:c.scrollHeight}))}))
    console.log('SCROLL GEOMETRY',JSON.stringify(layout))
    assert.ok(layout.scroll>layout.height,JSON.stringify(layout))
    assert.ok(layout.cards.every(c=>c.scroll<=c.height+1),JSON.stringify(layout))
    await scroll.hover();await p.mouse.wheel(0,1800)
    await p.waitForFunction(()=>{const e=document.querySelector('.hub-body');return e.scrollTop>0&&e.scrollHeight-e.clientHeight-e.scrollTop<3})
    const bottom=await scroll.evaluate(e=>({last:e.lastElementChild.getBoundingClientRect().bottom,view:e.getBoundingClientRect().bottom,top:e.scrollTop}))
    assert.ok(bottom.last<=bottom.view+1,JSON.stringify(bottom))
    const handle=p.locator('.hub-resize'),initial=await panel.evaluate(e=>e.clientHeight),rect=await handle.boundingBox()
    await p.mouse.move(rect.x+rect.width/2,rect.y+rect.height/2);await p.mouse.down();await p.mouse.move(rect.x+rect.width/2,rect.y+rect.height/2-200,{steps:10});await p.mouse.up()
    const larger=await panel.evaluate(e=>e.clientHeight);assert.ok(larger>=initial+120,JSON.stringify({initial,larger}))
    const r2=await handle.boundingBox();await p.mouse.move(r2.x+r2.width/2,r2.y+r2.height/2);await p.mouse.down();await p.mouse.move(r2.x+r2.width/2,r2.y+r2.height/2+200,{steps:10});await p.mouse.up()
    const smaller=await panel.evaluate(e=>e.clientHeight);assert.ok(smaller<larger-100,JSON.stringify({larger,smaller}))
    const geom=await p.locator('#account-hub').evaluate(e=>({top:e.getBoundingClientRect().top,main:document.querySelector('#view-chart main').getBoundingClientRect().bottom}));assert.ok(geom.top>=geom.main-1,JSON.stringify(geom))
    await tap(p.locator('.hub-collapse'));assert.equal(await p.locator('.hub-body').isVisible(),false);await tap(p.locator('.hub-collapse'))
    await tap(p.locator('.hub-maximize'));assert.equal(await p.locator('#view-chart main').isVisible(),false);await tap(p.locator('.hub-maximize'))
   }else{
    for(const [width,height] of [[320,568],[390,844],[430,932],[844,390]]){
     await p.setViewportSize({width,height});await p.waitForTimeout(200)
     const geom=await p.locator('.hub-body').evaluate(e=>({height:e.clientHeight,scroll:e.scrollHeight,wide:e.scrollWidth>e.clientWidth+1,cards:[...e.querySelectorAll('.hub-account')].map(c=>({height:c.clientHeight,scroll:c.scrollHeight})),tabs:[...document.querySelectorAll('.hub-tab-list button')].map(x=>{const r=x.getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1&&r.height>0}),close:document.querySelector('.hub-close').getBoundingClientRect().right<=innerWidth+1}))
     assert.ok(geom.height>60&&!geom.wide&&geom.cards.every(c=>c.scroll<=c.height+1)&&geom.tabs.every(Boolean)&&geom.close,JSON.stringify({width,height,geom}))
     await p.locator('.hub-body').evaluate(e=>e.scrollTop=e.scrollHeight)
     const bottom=await p.locator('.hub-body').evaluate(e=>({last:e.lastElementChild.getBoundingClientRect().bottom,view:e.getBoundingClientRect().bottom}))
     assert.ok(bottom.last<=bottom.view+1,JSON.stringify({width,height,bottom}))
     console.log('PASS viewport',engine.name(),width,height)
    }
    await p.setViewportSize({width:390,height:844});await p.waitForTimeout(200)
    assert.ok(await p.locator('#mobile-chart-nav').isVisible());await tap(p.locator('#mobile-chart-nav'));assert.equal(await p.locator('#account-hub').getAttribute('open'),null)
    await tap(p.locator('#mobile-watch'));assert.ok(await p.locator('#watch-sidebar').isVisible())
    await tap(p.locator('#mobile-sidebar-close'));await tap(entry)
   }
   // A public-address preview must never appear as the signed-in wallet.
   await p.locator('.hub-preview-details summary').click();await p.locator('.hub-preview input').fill('0x'+'3'.repeat(40));await tap(p.locator('.hub-preview').getByRole('button',{name:'只读预览',exact:true}));await p.locator('.hub-preview-banner').waitFor({state:'visible'});assert.equal(await p.locator('#wallet-watch-summary').isVisible(),false)
   await tap(p.locator('.hub-preview-banner button'));await tap(p.locator('.hub-close'))
   assert.deepEqual(errors,[])
   console.log('PASS',engine.name(),mobile?'mobile':'desktop','trade tabs, identity, preview, layout',mobile?'':'wallet equity, PnL, privacy, search, collapse, sticky')
   await p.close()
  }
 }finally{await browser.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
