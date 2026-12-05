// Regression for the existing migration UI and telemetry; no live trades or production writes.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const {startAccounts}=await import('../../services/accounts/server.mjs')
 const {server,origin}=await startAccounts({port:0,database:':memory:',production:false})
 const browser=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
 try {
  for(const width of [1440,390]){
   const p=await browser.newPage({viewport:{width,height:844},hasTouch:width<760,isMobile:width<760})
   p.setDefaultTimeout(20000)
   const events=[],errors=[];p.on('pageerror',e=>errors.push(e.message))
   await p.route('**/account/api/indicator-usage',r=>{events.push(...(r.request().postDataJSON()?.events??[]));return r.fulfill({status:204})})
   await p.route('https://api.hyperliquid.xyz/info',r=>{
    const q=r.request().postDataJSON()
    if(q.type==='perpDexs')return r.fulfill({json:[null]})
    if(q.type==='metaAndAssetCtxs')return r.fulfill({json:[{universe:[{name:'BTC',szDecimals:5}]},[{dayNtlVlm:'100',markPx:'60000'}]]})
    if(q.type==='spotMetaAndAssetCtxs')return r.fulfill({json:[{tokens:[{index:0,name:'USDC'},{index:1,name:'ETH'}],universe:[{name:'@10',tokens:[1,0],index:10}]},[{coin:'@10',dayNtlVlm:'100',markPx:'2000'}]]})
    if(q.type==='meta')return r.fulfill({json:{universe:[{name:'BTC',szDecimals:5}]}})
    return r.fulfill({json:[]})
   })
   // Both Binance catalogues intentionally fail. Verified Hyperliquid entries must remain usable.
   await p.route('https://data-api.binance.vision/**',r=>r.fulfill({status:503,json:{}}))
   await p.route('https://fapi.binance.com/**',r=>r.fulfill({status:503,json:{}}))
   await p.routeWebSocket('wss://api.hyperliquid.xyz/ws',ws=>ws.onMessage(()=>{}))
   await p.addInitScript(()=>{localStorage.setItem('charts.locale.v1','zh-Hans');localStorage.setItem('charts.market.explicitDisconnect','1');localStorage.setItem('charts.indicator-usage.test','1')})
   await p.goto(origin+'/#tradingview-migration',{waitUntil:'domcontentloaded'})
   const d=p.locator('#dialog .tv-migration');await d.waitFor()
   await d.getByRole('button',{name:'自选列表与指标导入',exact:true}).click()
   await d.getByRole('textbox',{name:'自选列表',exact:true}).fill('HYPERLIQUID:BTCUSD.P,BINANCE:UNLISTEDUSDT,BINANCE:OTHERUSDT,COINBASE:BTCUSD,invalid ? symbol')
   await d.getByRole('button',{name:'检查自选品种',exact:true}).click()
   await d.getByText('已匹配 · 1',{exact:true}).waitFor()
   await d.getByText('不支持 · 4',{exact:true}).waitFor()
   await d.getByRole('button',{name:'重新加载市场目录',exact:true}).waitFor()
   // The stage event must be distinct from per-symbol counts; successful input remains usable.
   const save=d.locator('.tv-migration-actions button.primary')
   assert.equal(await save.isEnabled(),true)
   for(let i=0;i<80&&!events.some(e=>e.id==='catalog_load');i++)await p.waitForTimeout(100)
   const sum=(id,error)=>events.filter(e=>e.id===id&&e.error===error).reduce((n,e)=>n+(e.count??1),0)
   assert.equal(sum('catalog_load','catalog_unavailable'),1)
   assert.equal(sum('market_check','catalog_unavailable'),2)
   assert.equal(sum('market_check','ambiguous_market'),1)
   assert.equal(sum('market_check','invalid_symbol'),1)
   assert.deepEqual(errors,[])
   console.log('PASS',width,'one catalogue failure per preview; two affected symbols; unrelated errors distinct; BTC usable')
   await p.close()
  }
 } finally {await browser.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e);process.exitCode=1})
