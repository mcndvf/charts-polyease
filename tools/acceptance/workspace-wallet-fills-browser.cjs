const walletChoice=require('./login-wallet-choice.cjs')
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const {privateKeyToAccount,generatePrivateKey}=await import('viem/accounts'),signer=privateKeyToAccount(generatePrivateKey()),master=signer.address.toLowerCase(),sub='0x'+'2'.repeat(40),other='0x'+'3'.repeat(40)
 const {startAccounts}=await import('file://'+path.resolve('services/accounts/server.mjs')),{server,origin}=await startAccounts({port:0,database:':memory:',production:false})
 const b=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
 const hour=3600000,end=Math.floor(Date.now()/hour)*hour
 const fill=(coin,side,time,tid,px='101')=>({coin,side,time,tid,px,sz:'0.25',dir:side==='B'?'Open Long':'Close Long',closedPnl:'1.25',fee:'0.02',feeToken:'USDC'})
 try{
  for(const mobile of [false,true]){
   const p=await b.newPage({viewport:mobile?{width:390,height:844}:{width:1440,height:900},isMobile:mobile,hasTouch:mobile}),errors=[],calls=[]
   p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.message))
   await p.exposeFunction('signFixture',message=>signer.signMessage({message}))
   await p.addInitScript(({master})=>{window.ethereum={request:async({method,params})=>{if(method==='personal_sign')return window.signFixture(params[0]);if(['eth_accounts','eth_requestAccounts'].includes(method))return [master];throw Error('unexpected wallet method '+method)}}},{master})
   await p.route('https://api.hyperliquid.xyz/info',async r=>{
    const q=r.request().postDataJSON();calls.push(q)
    if(q.type==='subAccounts')return r.fulfill({json:[{master,subAccountUser:sub,name:'Swing desk'},{master:other,subAccountUser:other,name:'Not owned'}]})
    if(q.type==='userFills'||q.type==='userFillsByTime')return r.fulfill({json:q.user===master?[fill('BTC','B',end-3*hour+20,1)]:q.user===sub?[fill('BTC','A',end-2*hour+40,1,'102'),fill('BTC','A',end-2*hour+100,2,'103'),fill('xyz:NVDA','B',end-hour+100,3,'149')]:[]})
    const universe=(q.dex?['xyz:NVDA']:['BTC','ETH']).map(name=>({name}))
    if(q.type==='meta')return r.fulfill({json:{universe}})
    if(q.type==='spotMetaAndAssetCtxs')return r.fulfill({json:[{tokens:[{index:0,name:'USDC'},{index:1,name:'BTC'}],universe:[{name:'@10',tokens:[1,0]}]},[{coin:'@10',dayNtlVlm:'100'}]]});if(q.type==='metaAndAssetCtxs')return r.fulfill({json:[{universe},universe.map(()=>({dayNtlVlm:'100'}))]})
    if(q.type==='candleSnapshot'){const {coin,interval,endTime}=q.req,t0=Math.floor(endTime/hour)*hour-499*hour,px=coin==='xyz:NVDA'?149:101;return r.fulfill({json:Array.from({length:500},(_,i)=>({s:coin,i:interval,t:t0+i*hour,T:t0+(i+1)*hour-1,o:String(px),h:String(px+3),l:String(px-3),c:String(px),v:'10'}))})}
    return r.fulfill({json:[]})
   })
   await p.routeWebSocket('wss://api.hyperliquid.xyz/ws',ws=>ws.onMessage(()=>{}))
   const tap=loc=>loc[mobile?'tap':'click']()
   await p.goto(origin);assert.equal(calls.filter(q=>q.type==='userFills'||q.type==='subAccounts').length,0)
   await tap(p.locator('#connect'));await tap((await walletChoice(p)))
   await p.waitForFunction(()=>document.querySelectorAll('.wallet-fill-marker').length===2)
   const buy=p.locator('.wallet-fill-marker[data-side=B]'),sell=p.locator('.wallet-fill-marker[data-side=A]')
   assert.equal(await buy.textContent(),'B');assert.equal(await sell.textContent(),'S2')
   assert.ok((await sell.getAttribute('title')).includes('Swing desk'))
   await tap(sell);assert.ok((await p.locator('.wallet-fill-details').innerText()).includes('Swing desk'));assert.ok((await p.locator('.wallet-fill-details').innerText()).includes('103'))
   await tap(p.locator('#confirm'))
   await p.waitForFunction(()=>document.querySelector('#symbol option[value="xyz:NVDA"]'))
   await tap(p.locator('#connect'));await p.locator('#connection-trade-markets').waitFor();
   assert.equal(await p.locator('.connection-trade-market').count(),2);assert.equal(await p.locator('.connection-trade-market[data-coin="BTC"] span').last().innerText(),'3');assert.equal(await p.locator('.connection-trade-market[data-coin="xyz:NVDA"] span').last().innerText(),'1');
   await tap(p.locator('.connection-trade-market[data-coin="xyz:NVDA"]'));await p.locator('#connection-dialog').waitFor({state:'hidden'})
   await p.waitForFunction(()=>document.querySelectorAll('.wallet-fill-marker').length===1&&document.querySelector('.wallet-fill-marker').dataset.side==='B')
   assert.ok((await p.locator('.wallet-fill-marker').getAttribute('title')).includes('Swing desk'))
   assert.equal(calls.filter(q=>q.type==='userFills').length,2);assert.equal(calls.filter(q=>q.type==='subAccounts').length,1);assert.ok(!calls.some(q=>q.user===other))
   assert.ok(!(await p.evaluate(()=>localStorage.getItem('charts-v1'))).includes(sub))
   await tap(p.locator('#connect'));await tap(p.locator('#connection-logout'))
   await p.waitForFunction(()=>document.querySelector('#connect').dataset.authenticated==='false'&&!document.querySelector('.wallet-fill-marker'))
   assert.deepEqual(errors,[]);console.log('PASS',mobile?'mobile':'desktop','actual test SIWE, master buy, subaccount sell cluster, named source & real price, traded-market list counts and click to XYZ subaccount buy, no duplicate account requests, no private workspace data, logout clears')
   await p.close()
  }
 }finally{await b.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
