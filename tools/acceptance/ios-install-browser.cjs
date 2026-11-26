const {chromium,webkit,devices}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const {startAccounts}=await import('file://'+path.resolve('services/accounts/server.mjs'))
 const {server,origin}=await startAccounts({port:0,database:':memory:',production:false})
 const b=await webkit.launch()
 try{
  const cases=[
   ['zh-Hans','Charts 图表',devices['iPhone 13'],false,false],
   ['en','Charts',devices['iPhone 13'],false,false],
   ['zh-Hant','Charts 圖表',{...devices['iPhone 13'],viewport:{width:320,height:568}},false,false],
   ['en','Charts',devices['iPhone 13'],true,false],
   ['zh-Hans','Charts 图表',devices['iPhone 13'],false,true],
  ]
  for(const [locale,name,device,standalone,embedded] of cases){
   const p=await b.newPage({...device,...(embedded?{userAgent:device.userAgent+' MicroMessenger'}:{})}),errors=[]
   p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(10000)
   await p.addInitScript(({locale,standalone})=>{if(!standalone)localStorage.setItem('charts.locale.v1',locale);if(standalone)Object.defineProperty(navigator,'standalone',{get:()=>true})},{locale,standalone})
   await p.route('https://api.hyperliquid.xyz/info',r=>r.fulfill({json:[]}))
   await p.routeWebSocket('wss://api.hyperliquid.xyz/ws',ws=>ws.onMessage(()=>{}))
   await p.goto(origin+(standalone?'/?app-lang='+locale:'/'))
   await p.waitForFunction(()=>!document.querySelector('#welcome-connect').disabled)
   assert.equal(await p.locator('html').getAttribute('lang'),locale)
   assert.equal(await p.locator('meta[name=apple-mobile-web-app-title]').getAttribute('content'),name)
   const href=await p.locator('link[rel=manifest]').getAttribute('href')
   const m=await (await p.request.get(origin+href)).json()
   assert.equal(m.short_name,name);assert.equal(m.display,'standalone')
   assert.equal((await p.request.get(origin+m.icons[0].src)).status(),200)
   await p.waitForFunction(()=>document.querySelector('#chart-welcome').hidden)
   const entry=p.locator('#ios-install-menu'),dialog=p.locator('#ios-install-dialog')
   await p.locator('#mobile-more').tap()
   assert.equal(await entry.isVisible(),!standalone)
   assert.equal(await dialog.isVisible(),false)
   if(!standalone){
    await entry.tap();assert.ok(await dialog.isVisible())
    assert.equal(await p.locator('#ios-install-name').innerText(),name)
    assert.equal(await p.locator('#ios-install-browser-tip').isVisible(),embedded)
    assert.equal(await p.locator('#ios-install-copy').isVisible(),embedded)
    assert.ok(await dialog.evaluate(e=>{const r=e.getBoundingClientRect();return r.left>=0&&r.top>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1&&e.scrollWidth<=e.clientWidth+1}))
    await p.locator('#ios-install-done').tap();assert.equal(await dialog.isVisible(),false)
    await p.waitForFunction(()=>document.querySelector('#chart-welcome').hidden)
    await p.locator('#mobile-more').tap();await p.locator('#ios-install-menu').tap();assert.ok(await dialog.isVisible());await p.locator('#ios-install-close').tap();assert.equal(await dialog.isVisible(),false)
   }else{assert.equal(await p.locator('#ios-install-menu').getAttribute('hidden'),'')}
   assert.deepEqual(errors,[]);console.log('PASS',locale,standalone?'standalone':embedded?'embedded':'Safari',name);await p.close()
  }
 }finally{await b.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
