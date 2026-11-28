// Replay a private, actual exchange capture into the browser for deterministic
// UI/IndexedDB/Worker acceptance without repeating upstream downloads.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict'),fs=require('node:fs')
;(async()=>{
 const rows=JSON.parse(fs.readFileSync(process.env.M4_CAPTURE_PATH,'utf8'));assert.equal(rows.length,20000)
 const time=Number(rows.at(-1).T)+1001,coin='BINANCE:SPOT:BTCUSDT',ms=60000
 const {startAccounts}=await import('../../services/accounts/server.mjs'),{server,origin}=await startAccounts({port:0,database:':memory:',production:false})
 let b
 try{
  b=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
  const p=await b.newPage({viewport:{width:1440,height:900}});p.setDefaultTimeout(65000);await p.clock.setFixedTime(new Date(time))
  const errors=[];p.on('pageerror',e=>errors.push(e.message));let kline=0
  await p.route('https://api.hyperliquid.xyz/info',r=>{const q=r.request().postDataJSON();if(q.type==='metaAndAssetCtxs')return r.fulfill({json:[{universe:[{name:'BTC',szDecimals:5}]},[{markPx:'70000'}]]});if(q.type==='meta')return r.fulfill({json:{universe:[{name:'BTC',szDecimals:5}]}});if(q.type==='perpDexs')return r.fulfill({json:[null]});if(q.type==='spotMetaAndAssetCtxs')return r.fulfill({json:[{universe:[],tokens:[]},[]]});return r.fulfill({json:[]})})
  await p.route('https://fapi.binance.com/**',r=>r.fulfill({json:{symbols:[]}}))
  await p.route('https://data-api.binance.vision/**',r=>{
   const u=new URL(r.request().url())
   if(u.pathname.endsWith('/exchangeInfo'))return r.fulfill({json:{symbols:[{symbol:'BTCUSDT',baseAsset:'BTC',quoteAsset:'USDT',status:'TRADING',isSpotTradingAllowed:true,filters:[{filterType:'PRICE_FILTER',tickSize:'0.01'}]}]}})
   if(u.pathname.endsWith('/klines')){kline++;const a=Number(u.searchParams.get('startTime')),z=Number(u.searchParams.get('endTime')),limit=Number(u.searchParams.get('limit'));return r.fulfill({json:rows.filter(x=>x.t>=a&&x.T<=z).slice(0,limit).map(x=>[x.t,x.o,x.h,x.l,x.c,x.v,x.T])})}
   return r.fulfill({json:{symbol:'BTCUSDT',priceChangePercent:'0',quoteVolume:'0'}})
  })
  await p.routeWebSocket('wss://api.hyperliquid.xyz/ws',ws=>ws.onMessage(()=>{}))
  await p.route('**/pine/runner.js',async r=>r.fulfill({response:await r.fetch({url:origin+'/account/pine-mit-runner.js'})}))
  await p.addInitScript(()=>{localStorage.setItem('charts.locale.v1','zh-Hans');localStorage.setItem('charts.market.explicitDisconnect','1');localStorage.setItem('charts.indicator-usage.test','1')})
  const open=async()=>{
   await p.goto(origin+'/#tradingview-migration')
   const d=p.locator('#dialog .tv-migration');await d.waitFor()
   await d.locator('textarea').first().fill('BINANCE:BTCUSDT')
   await d.getByRole('button',{name:'预览映射',exact:true}).click();await d.getByText('已匹配 · 1',{exact:true}).waitFor()
   // Set actual pane period to one minute.
   await d.locator('fieldset select').nth(1).selectOption('1m')
   const pine=d.locator('details').filter({has:p.locator('summary').filter({hasText:'Pine 指标迁移'})});await pine.locator('summary').click()
   return {d,pine}
  }
  const run=async(pine,name,mode)=>{
   await pine.locator('input').first().fill(name);await pine.locator('textarea').first().fill('//@version=6\nindicator("20k SMA", overlay=true)\nplot(ta.sma(close,20))')
   await pine.locator('select').nth(1).selectOption(mode);await pine.locator('select').nth(2).selectOption('20000')
   await pine.getByRole('button',{name:'检查并运行'}).click()
   await p.waitForFunction(n=>['verified','failed'].includes(JSON.parse(localStorage.getItem('charts.tradingview.migration.v1')).scripts.find(x=>x.name===n)?.status),name,{timeout:65000})
   const item=await p.evaluate(n=>JSON.parse(localStorage.getItem('charts.tradingview.migration.v1')).scripts.find(x=>x.name===n),name)
   console.log('Browser result',name,item.status,item.error??'',item.summary)
   assert.equal(item.status,'verified');assert.equal(item.summary.count,20000);assert.equal(item.setting.historyDepth,20000)
  }
  let {d,pine}=await open()
  await run(pine,'First 20k','indicator');const first=kline;assert.equal(first,40)
  ;({d,pine}=await open())
  await run(pine,'Restart 20k','resin-history');assert.equal(kline,first)
  await d.getByRole('button',{name:'保存为独立布局'}).click()
  const saved=await p.evaluate(()=>JSON.parse(localStorage.getItem('charts-v1')).savedLayouts[0].value)
  assert.equal(saved.panes[0].pine.length,2);assert.ok(saved.panes[0].pine.every(x=>x.historyDepth===20000))
  assert.deepEqual(errors,[])
  console.log('PASS real captured 20k UI, browser workers, IndexedDB reuse after reload, saved layout',JSON.stringify({firstKlineRequests:first,repeatKlineRequests:kline-first,errors}))
 }finally{if(b)await b.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e);process.exitCode=1})
