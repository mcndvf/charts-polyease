const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs/promises')
;(async()=>{
 const {startAccounts}=await import('file://'+path.resolve('services/accounts/server.mjs'))
 const {server,origin}=await startAccounts({port:0,database:':memory:',production:false})
 const browser=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
 const master='0x'+'1'.repeat(40),T=Date.now()-18*3600000
 const input=[
  [1,'BTC','60707.0','.00018','B','Open Long','0','0','.00472',1,0],
  [2,'BTC','60708.0','.00001','B','Open Long','.00018','0','.000262',1,0],
  [3,'BTC','60697.0','.00019','A','Close Long','.00019','-.0019','.004982',2,74010],
  [4,'BTC','60720.0','.00018','B','Open Long','0','0','.005813',3,660000],
  [5,'BTC','60720.0','.00018','A','Close Long','.00018','0','.005813',4,689000],
  [6,'BTC','60703.0','.00082','B','Open Long','0','0','.02648',5,1070000],
  [7,'BTC','60699.0','.00082','A','Close Long','.00082','-.00328','.026479',6,1084000],
  [8,'xyz:SKHX','775.85','.013','A','Open Short','0','0','.001879',7,14249000],
  [9,'xyz:SKHX','775.61','.013','B','Close Short','-.013','.00312','.001879',8,14288000],
  [10,'BTC','60629.0','.00041','A','Open Short','0','0','.013223',9,15917000],
  [11,'BTC','59957.0','.00041','B','Close Short','-.00041','.27552','.013077',10,64600000]
 ]
 const raw=input.map(([tid,coin,px,sz,side,dir,startPosition,closedPnl,fee,oid,dt])=>({tid,coin,px,sz,side,dir,startPosition,closedPnl,fee,oid,time:T+Math.min(dt,17*3600000),feeToken:'USDC'}))
 const funding=[{time:T+18000000,delta:{type:'funding',coin:'BTC',usdc:'.004061',fundingRate:'.00001'}}]
 try{
  for(const [width,height,mobile] of [[1440,900,false],[390,844,true]]){
   const page=await browser.newPage({locale:'en-US',viewport:{width,height},isMobile:mobile,hasTouch:mobile,acceptDownloads:true}),errors=[]
   page.on('pageerror',e=>{errors.push(e.message);console.error('PAGEERROR',e.message)});page.setDefaultTimeout(25000)
   await page.addInitScript(()=>{window.SharedWorker=undefined})
   await page.route(/^https:\/\/api(?:-ui)?\.hyperliquid\.xyz\/info$/,async r=>{
    const q=r.request().postDataJSON()
    if(q.type==='subAccounts')return r.fulfill({json:null})
    if(q.type==='perpDexs')return r.fulfill({json:[null,{name:'xyz'}]})
    if(q.type==='userFills'||q.type==='userFillsByTime')return r.fulfill({json:raw.filter(x=>x.time>=(q.startTime??0)&&x.time<=(q.endTime??Infinity))})
    if(q.type==='userFunding')return r.fulfill({json:funding.filter(x=>x.time>=q.startTime&&x.time<=q.endTime)})
    if(q.type==='userAbstraction')return r.fulfill({json:'disabled'})
    if(q.type==='spotClearinghouseState')return r.fulfill({json:{balances:[]}})
    if(q.type==='clearinghouseState')return r.fulfill({json:{marginSummary:{accountValue:'0',totalMarginUsed:'0'},withdrawable:'0',assetPositions:[]}})
    if(q.type==='meta')return r.fulfill({json:{universe:[{name:'BTC',szDecimals:5}]}})
    if(q.type==='metaAndAssetCtxs')return r.fulfill({json:[{universe:[{name:q.dex?'xyz:SKHX':'BTC'}]},[{dayNtlVlm:'100'}]]})
    if(q.type==='spotMetaAndAssetCtxs')return r.fulfill({json:[{tokens:[],universe:[]},[]]})
    if(q.type==='candleSnapshot'){const {coin,interval,endTime}=q.req,iv=({'1m':60000,'3m':180000,'5m':300000,'15m':900000,'1h':3600000,'4h':14400000,'1d':86400000})[interval]??3600000,t=Math.floor(endTime/iv)*iv;return r.fulfill({json:Array.from({length:300},(_,i)=>({s:coin,i:interval,t:t-(299-i)*iv,T:t-(298-i)*iv-1,o:'100',h:'102',l:'98',c:'101',v:'10'}))})}
    return r.fulfill({json:[]})
   })
   await page.routeWebSocket(/^wss:\/\/api(?:-ui)?\.hyperliquid\.xyz\/ws$/,ws=>ws.onMessage(()=>{}))
   await page.goto(origin+'/?app-lang=en');console.log('loaded',width,await page.title());await page.locator('#account-hub').waitFor({state:'attached'});console.log('hub mounted',width)
   const tap=loc=>loc[mobile?'tap':'click']()
   await tap(page.locator(await page.locator('#mobile-hub').isVisible()?'#mobile-hub':'#account-hub-open'))
   await tap(page.locator('#account-hub [data-tab=overview]'));console.log('overview',width)
   await page.locator('.hub-preview input').fill(master)
   await tap(page.locator('.hub-preview button').first())
   await tap(page.locator('#account-hub [data-tab=trades]'));console.log('trades',width)
   await page.waitForFunction(()=>document.querySelectorAll('.hub-fill-row').length===10&&document.querySelector('.hub-summary')?.textContent.includes('+0.1729'))
   const summary=await page.locator('.hub-summary').innerText()
   assert.match(summary,/Trades 5/);assert.match(summary,/Wins 1/);assert.match(summary,/Losses 4/);assert.match(summary,/Funding \+0.0041/);assert.doesNotMatch(summary,/incomplete data/)
   const merged=page.locator('.hub-fill-row[data-fill-count="2"]')
   assert.equal(await merged.count(),1);assert.match(await merged.innerText(),/0\.00019/);assert.match(await merged.innerText(),/0\.004982/);assert.match(await merged.innerText(),/Open long/)
   assert.match(await page.locator('.hub-fill-row').first().innerText(),/0\.262443/)
   assert.match(await page.locator('.hub-fill-row[data-coin="xyz:SKHX"]').first().innerText(),/SKHYNIX/)
   const geom=await page.locator('.hub-fills-wrap').evaluate(e=>({scroll:e.scrollWidth,client:e.clientWidth,row:getComputedStyle(e.querySelector('tr.hub-fill-row')).display}))
   assert.equal(geom.row,mobile?'grid':'table-row');assert.ok(geom.scroll<=geom.client+1,JSON.stringify(geom))
   const pending=page.waitForEvent('download');await tap(page.getByRole('button',{name:'Export CSV',exact:true}));const download=await pending
   const csv=await fs.readFile(await download.path(),'utf8');assert.match(csv,/"0.00019"/);assert.match(csv,/"-0.004982"/);assert.equal(csv.trim().split(/\r?\n/).length,11)
   assert.deepEqual(errors,[])
   await page.screenshot({path:'/tmp/chats-trade-history-'+width+'.png'})
   console.log('PASS',width,height,'10 grouped fills, precise net, funding coverage, responsive layout, CSV')
   await page.close()
  }
 }finally{await browser.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
