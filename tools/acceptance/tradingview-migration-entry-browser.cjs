// Actual Chrome desktop/mobile UI. Controlled metadata, no wallet or trade actions.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const {startAccounts}=await import('../../services/accounts/server.mjs')
 const local=process.env.CHARTS_TEST_ORIGIN?null:await startAccounts({port:0,database:':memory:',production:false}),origin=process.env.CHARTS_TEST_ORIGIN||local.origin
 let browser
 try{
  browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
  for(const viewport of [{width:1440,height:900},{width:1024,height:768},{width:390,height:844},{width:320,height:680}]){
   const mobile=viewport.width<=760,ctx=await browser.newContext({viewport,hasTouch:mobile,isMobile:mobile}),p=await ctx.newPage()
   p.setDefaultTimeout(10000);const errors=[];p.on('pageerror',e=>errors.push(e.message))
   await p.route('https://api.hyperliquid.xyz/info',r=>{const q=r.request().postDataJSON();if(q.type==='perpDexs')return r.fulfill({json:[null]});if(q.type==='metaAndAssetCtxs')return r.fulfill({json:[{universe:[{name:'BTC',szDecimals:5}]},[{dayNtlVlm:'100',markPx:'60000'}]]});if(q.type==='spotMetaAndAssetCtxs')return r.fulfill({json:[{tokens:[],universe:[]},[]]});if(q.type==='meta')return r.fulfill({json:{universe:[{name:'BTC',szDecimals:5}]}});return r.fulfill({json:[]})})
   await p.route('https://data-api.binance.vision/**',r=>r.fulfill({json:{symbols:[]}}));await p.route('https://fapi.binance.com/**',r=>r.fulfill({json:{symbols:[]}}))
   await p.routeWebSocket('wss://api.hyperliquid.xyz/ws',ws=>ws.onMessage(()=>{}))
   await p.addInitScript(()=>{localStorage.setItem('charts.locale.v1','zh-Hans');localStorage.setItem('charts.indicator-usage.test','1');localStorage.removeItem('charts.market.explicitDisconnect')})
   await p.goto(origin+'/')
   await p.waitForFunction(()=>document.body.classList.contains('mobile-workspace')||document.body.classList.contains('desktop-compact'))
   const d=p.locator('#dialog .tv-migration'),entry=async(kind)=>{await d.waitFor();assert.equal(await d.getAttribute('data-entry'),kind);await p.locator('#dialog button[value=cancel]').click();await d.waitFor({state:'hidden'})}
   const assertOnscreen=async(sel)=>{const el=p.locator(sel);await el.waitFor();const b=await el.boundingBox();assert.ok(b&&b.x>=-1&&b.x+b.width<=viewport.width+1,sel+' outside viewport '+JSON.stringify(b))}
   if(mobile){
    await p.locator('#mobile-workspace-nav summary').click();await assertOnscreen('#tv-migration-nav');await p.locator('#tv-migration-nav').click();await entry('overview')
    await p.locator('#mobile-more').click();await assertOnscreen('#tv-migration-mobile');await p.locator('#tv-migration-mobile').click();await entry('overview')
    await p.locator('#mobile-watch').click()
   }else{
    await assertOnscreen('#tv-migration-nav');await p.locator('#tv-migration-nav').click();await entry('overview')
   }
   await assertOnscreen('#tv-migration-watch');await p.locator('#tv-migration-watch').click();await entry('watchlist')
   if(mobile&&await p.locator('.watch').evaluate(x=>x.classList.contains('mobile-open')))await p.locator('#mobile-watch').click()
   await p.locator('#quick-search').click();await p.locator('#ux-search').fill('TradingView')
   await p.locator('[data-ux-key="action:tv-migration-nav"]').click();await entry('overview')
   if(mobile){await p.locator('#mobile-more').click();await p.locator('#mobile-indicator-picker').click()}
   else await p.locator('#indicator-catalog').click()
   await p.locator('#dialog [data-migration-entry="pine"]').click()
   await d.waitFor();assert.equal(await d.getAttribute('data-entry'),'pine')
   assert.ok((await d.locator('textarea').first().inputValue()).includes('BTC'))
   await d.getByRole('button',{name:'预览映射',exact:true}).click()
   await d.getByText('已匹配 · 1',{exact:true}).waitFor()
   const pine=d.locator('details').filter({has:p.locator('summary').filter({hasText:'Pine 指标迁移'})})
   assert.equal(await pine.getAttribute('open'),'')
   await p.locator('#dialog button[value=cancel]').click();await d.waitFor({state:'hidden'})
   if(mobile)await p.locator('#mobile-more').click()
   else if(!await p.locator('#pine-workspace').isVisible())await p.locator('#desktop-more-tools > summary').click()
   await p.locator('#pine-workspace').click()
   const source=p.locator('#dialog .pine-source-editor');await source.waitFor()
   await source.fill('//@version=6\nindicator("unsaved")\nplot(close)')
   p.once('dialog',d=>d.dismiss())
   await p.locator('#dialog [data-migration-entry="pine"]').click()
   assert.equal(await source.inputValue(),'//@version=6\nindicator("unsaved")\nplot(close)')
   assert.equal(await d.isVisible(),false)
   p.once('dialog',d=>d.accept())
   await p.locator('#dialog [data-migration-entry="pine"]').click();await entry('pine')
   // The original workspace stays unchanged by opening/previewing migration.
   const before=await p.evaluate(()=>JSON.parse(localStorage.getItem('charts-v1')||'null'))
   if(mobile)await p.locator('#mobile-more').click()
   else await p.locator('#desktop-more-tools > summary').click()
   await p.locator('#template-menu summary').click()
   await p.locator('#named-layouts').click()
   await p.locator('#dialog [data-migration-entry="layout"]').click();await entry('layout')
   const after=await p.evaluate(()=>JSON.parse(localStorage.getItem('charts-v1')||'null'));assert.deepEqual(after,before)
   assert.deepEqual(errors,[])
   console.log('PASS',viewport.width,'navigation / watchlist / search / indicators / layout, no workspace modification')
   await ctx.close()
  }
 }finally{if(browser)await browser.close();if(local)await new Promise(r=>local.server.close(r))}
})().catch(e=>{console.error(e);process.exitCode=1})
