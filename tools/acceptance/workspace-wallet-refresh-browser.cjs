const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const {startAccounts}=await import('file://'+path.resolve('services/accounts/server.mjs')), {server,origin}=await startAccounts({port:0,database:':memory:',production:false})
 const browser=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
 try{
 for(const mode of ['wallet-read','wallet-sign']){
  const p=await browser.newPage({locale:'en-US',viewport:{width:1440,height:900}})
  let candles=0,privateCalls=0,errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  const addr='0x'+'a'.repeat(40)
  await p.addInitScript(({mode})=>{
   sessionStorage.setItem('charts.wallet.provider','injected')
   window.walletReads=0;window.walletSigns=0
   window.ethereum={request:async({method})=>{
    if(method==='eth_accounts'){window.walletReads++;return mode==='wallet-read'?new Promise(()=>{}):['0x'+'b'.repeat(40)]}
    if(method==='personal_sign'){window.walletSigns++;return new Promise(()=>{})}
    throw Error(method)
   },on(){},removeListener(){}}
  },{mode})
  await p.route('**/account/api/session',r=>r.fulfill({json:{address:addr,username:addr,binding:'fixture',authType:'wallet'}}))
  await p.route('**/account/api/logout',r=>r.fulfill({json:{ok:true}}))
  await p.route('https://api.hyperliquid.xyz/info',async r=>{
   const q=r.request().postDataJSON()
   if(q.user&&q.type!=='referral')privateCalls++
   if(q.type==='candleSnapshot'){
    candles++;const {coin,interval,endTime}=q.req,iv=3600000,t=Math.floor(endTime/iv)*iv
    return r.fulfill({json:Array.from({length:40},(_,i)=>({s:coin,i:interval,t:t-(40-i)*iv,T:t-(39-i)*iv-1,o:'100',h:'104',l:'98',c:'102',v:'10'}))})
   }
   if(q.type==='meta')return r.fulfill({json:{universe:[{name:'BTC',szDecimals:5}]}})
   if(q.type==='perpDexs')return r.fulfill({json:[null,{name:'xyz'}]})
   return r.fulfill({json:[]})
  })
  await p.routeWebSocket('wss://api.hyperliquid.xyz/ws',ws=>ws.onMessage(()=>{}))
  await p.goto(origin)
  await p.waitForFunction(mode=>mode==='wallet-read'?window.walletReads>0:window.walletSigns>0,mode,{timeout:8000})
  await p.waitForFunction(()=>/Historical snapshot.*UTC/.test(document.querySelector('.pane')?.innerText??''),{},{timeout:5000})
  assert.ok(candles>0,'public candle loading must not await wallet RPC')
  assert.equal(await p.locator('#chart-welcome').isVisible(),false)
  assert.equal(privateCalls,0,'personal account data must wait for verified wallet identity')
  assert.deepEqual(errors,[])
  console.log('PASS',mode,'historical candles rendered while wallet pending, no account-data requests, no JS errors')
  await p.close()
 }
 }finally{await browser.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
