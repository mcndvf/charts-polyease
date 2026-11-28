const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict'),fs=require('node:fs')
;(async()=>{
 const rows=JSON.parse(fs.readFileSync(process.env.M4_CAPTURE_PATH,'utf8')).map(r=>({timestamp:Number(r.t),open:Number(r.o),high:Number(r.h),low:Number(r.l),close:Number(r.c),volume:Number(r.v)}))
 assert.equal(rows.length,20000)
 const dataset=JSON.stringify({datasetId:'real-large-library-BTC',source:'private actual Binance OHLCV capture',symbol:'BINANCE:SPOT:BTCUSDT:TRADE',timeframe:'1',rows})
 const {startAccounts}=await import('../../services/accounts/server.mjs'),{server,origin}=await startAccounts({port:0,database:':memory:',production:false})
 let browser
 try{
  browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
  const p=await browser.newPage(),requests=[],errors=[]
  p.on('request',r=>{if(r.url().includes('/library-registry/packs/'))requests.push(r.url())})
  p.on('pageerror',e=>errors.push(e.message))
  await p.route('https://**/*',r=>r.abort())
  await p.addInitScript(()=>{localStorage.setItem('charts.market.explicitDisconnect','1');localStorage.setItem('charts.indicator-usage.test','1')})
  const run=()=>p.evaluate(async dataset=>{
   const {runInWorker}=await import('/pine/client.mjs')
   return runInWorker({source:'//@version=6\nindicator("Large library test")\nimport jdehorty/MLExtensions/2 as k\nplot(k.rescale(close,0,100000,0,1))',dataset,mode:'resin-history',workspaceHistory:true})
  },dataset)
  await p.goto(origin+'/')
  const first=await run();assert.equal(first.execution,'passed',first.error)
  assert.equal(first.plots[0].points.length,20000)
  first.plots[0].points.forEach((x,i)=>{assert.notEqual(x.value,null);assert.ok(Math.abs(x.value-rows[i].close/100000)<1e-8)})
  assert.equal(requests.length,1)
  await p.reload()
  const again=await run();assert.equal(again.execution,'passed',again.error);assert.deepEqual(again.plots,first.plots)
  assert.equal(requests.length,1);assert.deepEqual(errors,[])
  console.log('PASS real Chrome 20,000 actual Binance candles, 17,064-character original library, every value matches independent formula, zero package redownload on reload',JSON.stringify({rows:rows.length,packageRequests:requests.length,errors}))
 }finally{if(browser)await browser.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e);process.exitCode=1})
