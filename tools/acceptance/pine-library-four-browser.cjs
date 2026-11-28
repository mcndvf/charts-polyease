// Browser validation of the four recovered historical dependencies.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict'),fs=require('node:fs')
;(async()=>{
 const rows=JSON.parse(fs.readFileSync(process.env.M4_CAPTURE_PATH,'utf8')).slice(-120).map(r=>({timestamp:Number(r.t),open:Number(r.o),high:Number(r.h),low:Number(r.l),close:Number(r.c),volume:Number(r.v)}))
 const dataset=JSON.stringify({datasetId:'recovered-library-BTC',source:'private actual Binance OHLCV capture',symbol:'BINANCE:SPOT:BTCUSDT:TRADE',timeframe:'1',rows})
 const {startAccounts}=await import('../../services/accounts/server.mjs'),{server,origin}=await startAccounts({port:0,database:':memory:',production:false})
 let browser
 try{
  browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
  const p=await browser.newPage(),requests=[],errors=[]
  p.on('request',r=>{if(r.url().includes('/library-registry/packs/'))requests.push(r.url())})
  p.on('pageerror',e=>errors.push(e.message))
  await p.route('https://**/*',r=>r.abort())
  await p.addInitScript(()=>{localStorage.setItem('charts.market.explicitDisconnect','1');localStorage.setItem('charts.indicator-usage.test','1')})
  await p.goto(origin+'/')
  const cases=[
   ['jmosullivan/Utils/1','plot(k.getPositionFromString("Top Left")==position.top_left?1:0)\nplot(k.timeframeToString("60")=="1m"?1:0)',[1,1]],
   ['robbatt/lib_set/1','var l=line.new(0,1,1,2)\nvar b=box.new(0,5,1,1)\nvar lb=label.new(0,1,"old")\nif barstate.islast\n    l.set_xy1_xy2(na,3,bar_index,4)\n    b.set_left_top_right_bottom(na,10,bar_index,2)\n    lb.set_xy_text(bar_index,5,"new","tip")\nplot(line.get_x1(l))\nplot(line.get_y1(l))\nplot(line.get_x2(l))\nplot(line.get_y2(l))\nplot(box.get_left(b))\nplot(box.get_top(b))\nplot(box.get_right(b))\nplot(box.get_bottom(b))\nplot(label.get_x(lb))\nplot(label.get_y(lb))\nplot(label.get_text(lb)=="new"?1:0)',[0,3,119,4,0,10,119,2,119,5,1]],
   ['toodegrees/forex_factory_events_id_A/11','plot(k.ff_titleA("1")=="1-y Loan Prime Rate"?1:0)\nplot(k.ff_titleA("498")=="RBA Gov Lowe Speaks"?1:0)',[1,1]],
   ['toodegrees/forex_factory_events_id_B/27','plot(k.ff_titleB("597")=="Summary of Monetary Policy Discussions"?1:0)\nplot(k.ff_titleB("598")=="Check forexfactory.com for more information!"?1:0)',[1,1]]
  ]
  const run=async()=>{
   for(const [id,body,expected] of cases){
    const source='//@version=5\nindicator("Recovered dependency test")\nimport '+id+' as k\n'+body
    const r=await p.evaluate(async input=>{const {runInWorker}=await import('/pine/client.mjs');return runInWorker(input)},{source,dataset,mode:'resin-history',workspaceHistory:true})
    assert.equal(r.execution,'passed',id+': '+r.error);assert.deepEqual(r.plots.map(x=>x.points.at(-1).value),expected)
   }
  }
  await run();assert.equal(requests.length,4);await p.reload();await run();assert.equal(requests.length,4);assert.deepEqual(errors,[])
  console.log('PASS actual Chrome: four recovered exact-version libraries, 120 actual Binance bars, all expected outputs, zero repeated package downloads')
 }finally{if(browser)await browser.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e);process.exitCode=1})
