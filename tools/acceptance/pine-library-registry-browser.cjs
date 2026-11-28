// Actual Chrome worker, local server, private capture of real Binance candles.
// The external package is loaded from same-origin static registry.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict'),fs=require('node:fs')
;(async()=>{
 const capture=JSON.parse(fs.readFileSync(process.env.M4_CAPTURE_PATH,'utf8')).slice(-120)
 const rows=capture.map(r=>({timestamp:Number(r.t),open:Number(r.o),high:Number(r.h),low:Number(r.l),close:Number(r.c),volume:Number(r.v)}))
 assert.equal(rows.length,120)
 const dataset=JSON.stringify({datasetId:'real-registry-BTC',source:'private actual Binance OHLCV capture',symbol:'BINANCE:SPOT:BTCUSDT:TRADE',timeframe:'1',rows})
 const {startAccounts}=await import('../../services/accounts/server.mjs'),{server,origin}=await startAccounts({port:0,database:':memory:',production:false})
 let browser
 try{
  browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
  const p=await browser.newPage({viewport:{width:1440,height:900}});const requests=[],errors=[]
  p.on('request',r=>{if(r.url().includes('/pine/library-registry/'))requests.push(r.url())})
  p.on('pageerror',e=>errors.push(e.message))
  await p.route('https://**/*',r=>r.abort())
  await p.addInitScript(()=>{localStorage.setItem('charts.locale.v1','zh-Hans');localStorage.setItem('charts.market.explicitDisconnect','1');localStorage.setItem('charts.indicator-usage.test','1')})
  const run=async()=>p.evaluate(async dataset=>{
   const {runInWorker}=await import('/pine/client.mjs')
   return await runInWorker({source:'//@version=6\nindicator("Library registry test")\nimport RicardoSantos/MathOperator/2 as k\nplot(k.add(close,2))',dataset,mode:'resin-history'})
  },dataset)
  await p.goto(origin+'/')
  const first=await run();assert.equal(first.execution,'passed',first.error)
  assert.equal(first.plots[0].points.length,120)
  first.plots[0].points.forEach((x,i)=>assert.ok(Math.abs(x.value-(rows[i].close+2))<1e-8))
  assert.equal(requests.filter(x=>x.includes('/packs/')).length,1)
  const cache=await p.evaluate(async()=>{const c=await caches.open('charts-pine-public-packages-v1');return (await c.keys()).map(r=>r.url)})
  assert.equal(cache.length,1)
  await p.reload();const after=await run();assert.equal(after.execution,'passed',after.error);assert.deepEqual(after.plots,first.plots);assert.equal(requests.filter(x=>x.includes('/packs/')).length,1)
  console.log('PASS actual Chrome, 120 real Binance candles, exact numerical output, one public pack fetch, zero package requests on reload',JSON.stringify({requests:requests.length,cacheEntries:cache.length,errors}))
 }finally{if(browser)await browser.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e);process.exitCode=1})
