const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const {startAccounts}=await import('file://'+path.resolve('services/accounts/server.mjs')),{server,origin}=await startAccounts({port:0,database:':memory:',production:false})
 const b=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
 try{
  const p=await b.newPage({locale:'en-US',viewport:{width:1440,height:900}}),errors=[],calls=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.route('https://api.hyperliquid.xyz/info',r=>r.fulfill({status:503,body:'primary unavailable'}))
  await p.route('https://api-ui.hyperliquid.xyz/info',async r=>{
   const q=r.request().postDataJSON();calls.push(q)
   const universe=[{name:'BTC',szDecimals:5},{name:'ETH',szDecimals:4}]
   if(q.type==='meta')return r.fulfill({json:{universe}})
   if(q.type==='metaAndAssetCtxs')return r.fulfill({json:[{universe},universe.map(()=>({dayNtlVlm:'100'}))]})
   if(q.type==='spotMetaAndAssetCtxs')return r.fulfill({json:[{tokens:[],universe:[]},[]]})
   if(q.type==='candleSnapshot'){const {coin,interval,endTime}=q.req,iv=3600000,t=Math.floor(endTime/iv)*iv;return r.fulfill({json:Array.from({length:40},(_,i)=>({s:coin,i:interval,t:t-(40-i)*iv,T:t-(39-i)*iv-1,o:'100',h:'104',l:'98',c:'102',v:'10'}))})}
   if(q.type==='allMids')return r.fulfill({json:{BTC:'103',ETH:'200'}})
   return r.fulfill({json:[]})
  })
  for(const url of ['wss://api.hyperliquid.xyz/ws','wss://api-ui.hyperliquid.xyz/ws'])await p.routeWebSocket(url,ws=>ws.close({code:1011,reason:'both streams unavailable'}))
  await p.goto(origin);await p.locator('#welcome-connect').click()
  await p.waitForFunction(()=>document.querySelector('.watchRow[data-coin="BTC"] .watch-quote')?.textContent==='103',{},{timeout:25000})
  assert.ok(calls.some(q=>q.type==='allMids'));assert.ok(calls.filter(q=>q.type==='candleSnapshot').length>=2)
  assert.equal(await p.locator('#chart-welcome').isVisible(),false)
  assert.match(await p.locator('#quoteKind').innerText(),/offline/i)
  assert.deepEqual(errors,[])
  console.log('PASS both WebSockets unavailable: HTTP backup polling supplies candles and watchlist quotes, offline status, zero JS errors')
 }finally{await b.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
