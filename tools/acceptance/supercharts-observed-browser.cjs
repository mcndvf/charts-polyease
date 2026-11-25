const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs/promises');
(async()=>{
 const {startAccounts}=await import('file://'+path.resolve('services/accounts/server.mjs'));const {server,origin}=await startAccounts({port:0,database:':memory:',production:false})
 const b=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
 try{
  const p=await b.newPage({viewport:{width:1440,height:900},acceptDownloads:true}),errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(12000)
  const now=Date.now(),base=Math.floor(now/3600000)*3600000,prices=[100,106,103,100,110,108,99,105,102,111]
  const trade=(i,price=prices[i],side=i===3?'?':i%2?'A':'B')=>({coin:'BTC',tid:i+1,time:base+1000+Math.floor(i/5)*1000,px:String(price),sz:String(i+1),side})
  let ws,subscriptions=[]
  await p.routeWebSocket('wss://api.hyperliquid.xyz/ws',stream=>{ws=stream;stream.onMessage(message=>subscriptions.push(JSON.parse(message)))})
  await p.route('https://api.hyperliquid.xyz/info',async route=>{
   const q=route.request().postDataJSON()
   if(q.type==='recentTrades')return route.fulfill({json:prices.map((_,i)=>trade(i))})
   if(q.type==='meta')return route.fulfill({json:{universe:[{name:'BTC'},{name:'ETH'}]}})
   const r=q.req,ms={'1h':3600000,'5m':300000,'15m':900000,'1m':60000,'4h':14400000,'1d':86400000,'1w':604800000}[r.interval],start=Math.floor(r.endTime/ms)*ms-499*ms
   return route.fulfill({json:Array.from({length:500},(_,i)=>({s:r.coin,i:r.interval,t:start+i*ms,T:start+(i+1)*ms-1,o:'100',h:'110',l:'90',c:'102',v:'10'}))})
  })
  await p.goto(origin)
  await p.locator('#connect').click()
  await p.locator('#chart-type').selectOption('tick')
  await p.waitForFunction(()=>document.querySelector('#charts .pane.selected .paneHeader span')?.textContent.includes('10 笔'))
  await p.locator('#chart-settings').click();await p.locator('#dialogBody input[type=number]').fill('2');await p.locator('#confirm').click()
  await p.waitForFunction(()=>document.querySelector('#charts .pane.selected .paneHeader span')?.textContent.includes('10 笔 / 5 图形'))
  assert.ok(subscriptions.some(x=>x.method==='subscribe'&&x.subscription?.type==='trades'))
  for(const type of ['renko','range','kagi','pnf','linebreak','footprint','tpo','svp','tick']){
   await p.locator('#chart-type').selectOption(type)
   await p.waitForFunction(()=>{const s=document.querySelector('#charts .pane.selected .paneHeader span')?.textContent;return s?.includes('10 笔')&&!s.includes(' / 0 图形')})
   const status=await p.locator('#charts .pane.selected .paneHeader span').textContent()
   assert.ok(!status.includes('错误'));assert.equal(await p.locator('#charts .pane.selected .observed-canvas').count(),1)
   console.log(type,status)
  }
  await p.locator('#chart-type').selectOption('renko')
  await p.waitForFunction(()=>document.querySelector('#charts .pane.selected .paneHeader span')?.textContent.includes('10 笔'))
  const canvas=p.locator('.pane.selected .observed-canvas'),r=await canvas.boundingBox()
  await p.locator('[data-draw=segment]').click()
  await p.mouse.click(r.x+20,r.y+r.height*.35);await p.mouse.click(r.x+50,r.y+r.height*.55)
  await p.waitForFunction(()=>Object.values(JSON.parse(localStorage.getItem('charts-v1')).panes[0].eventDrawings??{}).flat().length===1)
  const saved=await p.evaluate(()=>Object.values(JSON.parse(localStorage.getItem('charts-v1')).panes[0].eventDrawings).flat()[0])
  assert.ok(saved.points.every(x=>typeof x.eventId==='string'&&Number.isFinite(x.timestamp)));assert.notEqual(saved.points[0].eventId,saved.points[1].eventId)
  // Select a structure, then leave the canvas to inspect evidence.
  await p.mouse.move(r.x+40,r.y+r.height*.5)
  await p.locator('#observed-evidence').click()
  assert.ok((await p.locator('#dialogBody pre').textContent()).includes('referenceCount'))
  await p.locator('#confirm').click()
  const downloadPromise=p.waitForEvent('download');await p.locator('#observed-export').click();const download=await downloadPromise
  const file='/tmp/charts-v2-observed-fixture-export.json';await download.saveAs(file)
  const payload=JSON.parse(await fs.readFile(file,'utf8'));assert.equal(payload.trades.length,10);assert.ok(payload.sha256);assert.ok(payload.selected)
  await p.locator('#observed-replay').click()
  await p.waitForFunction(()=>document.querySelector('#detail').textContent.includes('回放 1/10'))
  await p.locator('#observed-step').click();await p.waitForFunction(()=>document.querySelector('#detail').textContent.includes('回放 2/10'))
  await p.locator('#observed-replay').click();await p.waitForFunction(()=>document.querySelector('#charts .pane.selected .paneHeader span')?.textContent.includes('10 笔'))
  ws.send(JSON.stringify({channel:'trades',data:[{...trade(10,115),time:base+3000,tid:11}]}))
  await p.waitForFunction(()=>document.querySelector('#charts .pane.selected .paneHeader span')?.textContent.includes('11 笔'))
  await p.locator('#observed-file').setInputFiles(file)
  await p.waitForFunction(()=>document.querySelector('#charts .pane.selected .paneHeader span')?.textContent.includes('冻结快照')&&document.querySelector('#charts .pane.selected .paneHeader span')?.textContent.includes('10 笔'))
  const after=await p.evaluate(()=>Object.values(JSON.parse(localStorage.getItem('charts-v1')).panes[0].eventDrawings).flat()[0]);assert.deepEqual(after,saved)
  await p.locator('#observed-import').click();await p.waitForFunction(()=>document.querySelector('#charts .pane.selected .paneHeader span')?.textContent.includes('11 笔'))
  await p.locator('#layout').selectOption('4');await p.waitForFunction(()=>document.querySelectorAll('#charts .pane').length===4)
  await p.locator('#charts .pane').nth(1).locator('.paneHeader').click();await p.locator('#chart-type').selectOption('footprint')
  await p.waitForFunction(()=>document.querySelectorAll('.observed-canvas').length===2)
  assert.equal(await p.locator('#charts .pane canvas').count()>2,true)
  assert.deepEqual(errors,[]);console.log('observed browser: 9 types, true event IDs, draw, evidence/export/import, step replay, streaming, mixed chart layout; 0 JS errors')
 }finally{await b.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
