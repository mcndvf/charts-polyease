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
   // Exercise the deployed bundle rather than the local server's source-mode rewrite.
   if(local)await p.route(origin+'/',async r=>{const response=await r.fetch();await r.fulfill({response,body:(await response.text()).replace('src="/app.js?v=workspace-source"','src="/workspace.bundle.js"')})})
   await p.goto(origin+'/')
   await p.waitForFunction(mobile=>typeof document.querySelector('#tv-migration-nav')?.onclick==='function'&&(!mobile||document.body.classList.contains('mobile-workspace')),mobile,{timeout:30000})
   const nav=p.locator('#tv-migration-nav')
   assert.equal(await nav.count(),1)
   assert.equal(await p.locator('#tv-migration,#tv-migration-watch,#tv-migration-welcome,#tv-migration-mobile,[data-migration-entry]').count(),0)
   const before=await p.evaluate(()=>JSON.parse(localStorage.getItem('charts-v1')||'null'))
   if(mobile)await p.locator('#mobile-workspace-nav summary').click()
   await nav.waitFor();assert.equal(await nav.innerText(),"TradingView 迁移助手")
   const b=await nav.boundingBox();assert.ok(b&&b.x>=-1&&b.x+b.width<=viewport.width+1,JSON.stringify(b))
   await nav.click()
   const guest=p.locator('#dialog .tv-migration[data-guest=true]')
   await guest.waitFor()
   await guest.getByText('无需登录即可预检，登录后才能保存并恢复工作区。',{exact:true}).waitFor()
   await guest.getByRole('button',{name:'自选列表与指标导入',exact:true}).click()
   await guest.getByRole('textbox',{name:'自选列表',exact:true}).fill('HYPERLIQUID:BTCUSD.P')
   await guest.getByRole('button',{name:'检查自选品种',exact:true}).click()
   await guest.getByText('已匹配 · 1',{exact:true}).waitFor()
   assert.equal(await guest.getByRole('button',{name:'完成迁移',exact:true}).count(),0)
   await p.locator('#dialog button[value=cancel]').click()
   const after=await p.evaluate(()=>JSON.parse(localStorage.getItem('charts-v1')||'null'));assert.deepEqual(after,before)
   assert.deepEqual(errors,[])
   console.log('PASS',viewport.width,'single homepage migration entry, anonymous preview, unchanged workspace')
   await ctx.close()
  }
 }finally{if(browser)await browser.close();if(local)await new Promise(r=>local.server.close(r))}
})().catch(e=>{console.error(e);process.exitCode=1})
