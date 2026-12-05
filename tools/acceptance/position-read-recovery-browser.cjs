const walletChoice=require('./login-wallet-choice.cjs')
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const {privateKeyToAccount,generatePrivateKey}=await import('viem/accounts')
 const signer=privateKeyToAccount(generatePrivateKey()),master=signer.address.toLowerCase()
 const {startAccounts}=await import('file://'+path.resolve('services/accounts/server.mjs'))
 const {server,origin}=await startAccounts({port:0,database:':memory:',production:false})
 const browser=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
 try{
  for(const scenario of ['spot-failure','background-quota','unknown']){
   const mobile=scenario==='background-quota'
   const page=await browser.newPage({locale:'en-US',viewport:mobile?{width:390,height:844}:{width:1440,height:900},isMobile:mobile,hasTouch:mobile})
   const errors=[],calls=[]
   page.setDefaultTimeout(15000);page.on('pageerror',e=>errors.push(e.message))
   await page.exposeFunction('signFixture',message=>signer.signMessage({message}))
   await page.addInitScript(({master})=>{window.SharedWorker=undefined;window.ethereum={request:async({method,params})=>method==='personal_sign'?window.signFixture(params[0]):['eth_accounts','eth_requestAccounts'].includes(method)?[master]:Promise.reject(Error(method))}},{master})
   await page.route(/^https:\/\/api(?:-ui)?\.hyperliquid\.xyz\/info$/,async r=>{
    const q=r.request().postDataJSON();calls.push(q)
    if(q.type==='subAccounts')return r.fulfill({json:null})
    if(q.type==='perpDexs')return r.fulfill({json:[null,{name:'xyz'}]})
    if(q.type==='clearinghouseState'){
     if(scenario==='unknown')return r.fulfill({status:503,body:'unavailable'})
     const pos=(coin,szi)=>({position:{coin,szi,entryPx:'100',unrealizedPnl:'2'}})
     return r.fulfill({json:{marginSummary:{accountValue:'100'},assetPositions:q.dex?[pos('xyz:NVDA','2')]:[pos('BTC','1')]}})
    }
    if(q.type==='spotClearinghouseState')return scenario==='spot-failure'?r.fulfill({status:503,body:'unavailable'}):r.fulfill({json:{balances:[]}})
    if(q.type==='meta')return r.fulfill({json:{universe:[{name:'BTC',szDecimals:2}]}})
    if(q.type==='metaAndAssetCtxs')return r.fulfill({json:[{universe:[{name:q.dex?'xyz:NVDA':'BTC'}]},[{dayNtlVlm:'100'}]]})
    if(q.type==='spotMetaAndAssetCtxs')return r.fulfill({json:[{tokens:[],universe:[]},[]]})
    if(q.type==='candleSnapshot'){const {coin,interval,endTime}=q.req,iv=({'1m':60000,'3m':180000,'5m':300000,'15m':900000,'30m':1800000,'1h':3600000,'4h':14400000,'1d':86400000})[interval]??3600000,t=Math.floor(endTime/iv)*iv;return r.fulfill({json:Array.from({length:500},(_,i)=>({s:coin,i:interval,t:t-(499-i)*iv,T:t-(498-i)*iv-1,o:'100',h:'102',l:'98',c:'101',v:'10'}))})}
    return r.fulfill({json:[]})
   })
   await page.routeWebSocket(/^wss:\/\/api(?:-ui)?\.hyperliquid\.xyz\/ws$/,ws=>ws.onMessage(()=>{}))
   await page.goto(origin)
   if(scenario==='background-quota')await page.evaluate(()=>localStorage.setItem('charts.hl.info.budget.v1',JSON.stringify({spent:[{id:'fixture:background',at:Date.now(),weight:900,priority:false}],until:0})))
   const tap=loc=>loc[mobile?'tap':'click']()
   await tap(page.locator('#connect'));await tap((await walletChoice(page)))
   const count=page.locator('#position-watch-count'),status=page.locator('#position-watch-status')
   if(scenario==='unknown'){
    await page.waitForFunction(()=>document.querySelector('#position-watch-status')?.textContent.includes('failed'))
    assert.equal(await count.textContent(),'—')
    assert.equal(await page.locator('#position-watch-list .position-watch-row').count(),0)
   }else{
    await page.waitForFunction(()=>document.querySelector('#position-watch-count')?.textContent==='2')
    if(scenario==='spot-failure')await page.waitForFunction(()=>document.querySelector('#position-watch-status')?.hidden)
    assert.equal(await page.locator('#position-watch-list .position-watch-row').count(),2)
    assert.equal((await status.textContent()).includes('Some accounts failed'),false)
    assert.ok(calls.some(q=>q.type==='clearinghouseState'&&q.user===master&&!q.dex))
    assert.ok(calls.some(q=>q.type==='clearinghouseState'&&q.dex==='xyz'))
   }
   assert.deepEqual(errors,[])
   console.log('PASS',scenario,mobile?'mobile':'desktop','count',await count.textContent(),'status',await status.textContent())
   await page.close()
  }
 }finally{await browser.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
