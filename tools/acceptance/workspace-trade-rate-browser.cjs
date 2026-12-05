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
   const p=await b.newPage({locale:'en-US',viewport:mobile?{width:390,height:844}:{width:1440,height:900},isMobile:mobile,hasTouch:mobile}),errors=[],calls=[],orders=[];let reduced=false,limited=false,orderLimited=false
   p.setDefaultTimeout(15000);p.on('pageerror',e=>{errors.push(e.message);console.log('PAGE ERROR',e.stack)})
   await p.exposeFunction('signFixture',message=>signer.signMessage({message}))
   await p.addInitScript(({master,agentKey})=>{const originalNow=Date.now;window.fixtureOffset=0;Date.now=()=>originalNow()+window.fixtureOffset;window.ethereum={request:async({method,params})=>{if(method==='personal_sign')return window.signFixture(params[0]);if(method==='eth_chainId')return '0x89';if(method==='eth_signTypedData_v4'){window.fixtureSignCount=(window.fixtureSignCount||0)+1;return '0x'+'1'.repeat(64)+'2'.repeat(64)+'1b'};if(['eth_accounts','eth_requestAccounts'].includes(method))return [master];throw Error('unexpected wallet method '+method)}}},{master,agentKey:generatePrivateKey()})
   await p.route(/https:\/\/api(?:-ui)?\.hyperliquid\.xyz\/info$/,async r=>{
    const q=r.request().postDataJSON();calls.push(q)
    if(q.type==='activeAssetData'){if(limited)return r.fulfill({status:429,headers:{'Retry-After':'60'},body:'rate limit'});const max=reduced?['0','0']:q.user===sub?['2','2']:['1','0.4'];return r.fulfill({json:{user:q.user,coin:q.coin,markPx:'100',leverage:{type:'cross',value:5},maxTradeSzs:max,availableToTrade:reduced?['0','0']:['100','100']}})}
    if(q.type==='allMids')return r.fulfill({json:{BTC:'100',ETH:'100'}})
    if(q.type==='maxBuilderFee')return r.fulfill({json:0})
    if(q.type==='clearinghouseState'){
     const pos=(coin,szi,pnl)=>({position:{coin,szi,entryPx:'100',unrealizedPnl:pnl}})
     return r.fulfill({json:{assetPositions:q.user===master?(q.dex?[]:[pos('BTC','-72','-0.1159')]):q.user===sub?(q.dex?[pos('xyz:NVDA','0.109','3.1355')]:[pos('ETH','6.4','32.6528'),pos('BTC','1','2.5')]):[]}})
    }
    if(q.type==='spotClearinghouseState')return r.fulfill({json:{balances:[]}})
    if(q.type==='subAccounts')return r.fulfill({json:[{master,subAccountUser:sub,name:'Swing desk'},{master:other,subAccountUser:other,name:'Not owned'}]})
    if(q.type==='userFills'||q.type==='userFillsByTime')return r.fulfill({json:q.user===master?[fill('BTC','B',end-3*hour+20,1)]:q.user===sub?[fill('BTC','A',end-2*hour+40,1,'102'),fill('BTC','A',end-2*hour+100,2,'103'),fill('xyz:NVDA','B',end-hour+100,3,'149')]:[]})
    const universe=(q.dex?['xyz:NVDA']:['BTC','ETH']).map(name=>({name,szDecimals:2,maxLeverage:20}))
    if(q.type==='meta')return r.fulfill({json:{universe}})
    if(q.type==='spotMetaAndAssetCtxs')return r.fulfill({json:[{tokens:[{index:0,name:'USDC'},{index:1,name:'BTC'}],universe:[{name:'@10',tokens:[1,0]}]},[{coin:'@10',dayNtlVlm:'100'}]]});if(q.type==='metaAndAssetCtxs')return r.fulfill({json:[{universe},universe.map(()=>({dayNtlVlm:'100'}))]})
    if(q.type==='candleSnapshot'){const {coin,interval,endTime}=q.req,iv=({'1m':60000,'3m':180000,'5m':300000,'15m':900000,'30m':1800000,'1h':hour,'2h':2*hour,'4h':4*hour,'1d':24*hour})[interval]??hour,t0=Math.floor(endTime/iv)*iv-499*iv,px=coin==='xyz:NVDA'?149:101;return r.fulfill({json:Array.from({length:500},(_,i)=>({s:coin,i:interval,t:t0+i*iv,T:t0+(i+1)*iv-1,o:String(px+Math.sin(i/9)),h:String(px+3+Math.sin(i/9)),l:String(px-3+Math.sin(i/9)),c:String(px+Math.sin(i/9)+Math.cos(i/7)),v:String(10+i%70)}))})}
    return r.fulfill({json:[]})
   })
   // All order requests are intercepted, never sent to a real exchange.
   await p.route('https://api.hyperliquid.xyz/exchange',async r=>{const req=r.request().postDataJSON();orders.push(req);if(req.action.type==='approveAgent'){limited=true;return r.fulfill({json:{status:'ok',response:{type:'default'}}})}if(orderLimited)return r.fulfill({status:429,headers:{'Retry-After':'1'},body:'rate limit'});return r.fulfill({json:{status:'ok',response:{type:'order',data:{statuses:[{filled:{totalSz:'0.5',avgPx:'100',oid:123}}]}}}})})
   await p.routeWebSocket('wss://api.hyperliquid.xyz/ws',ws=>ws.onMessage(()=>{}))
   const tap=loc=>loc[mobile?'tap':'click']()
   await p.route('**/vendor/klinecharts.min.js*',async r=>{const res=await r.fetch();const body=await res.text();await r.fulfill({response:res,body:body+';window.__charts=new WeakMap();{const k=window.klinecharts;window.klinecharts={...k,init:(el,...args)=>{const c=k.init(el,...args);window.__charts.set(el,c);return c}}}'})})
   await p.goto(origin)
   assert.equal(await p.locator('.quick-trade').first().getAttribute('hidden'),'')
   await tap(p.locator('#connect'));await tap((await walletChoice(p)))
   await p.waitForFunction(()=>document.querySelectorAll('#position-watch-list .position-watch-row').length===4)
   const bar=()=>p.locator('.pane.selected .quick-trade'),buy=()=>bar().locator('.quick-buy'),sell=()=>bar().locator('.quick-sell')
   await p.waitForFunction(()=>!document.querySelector('.pane.selected .quick-buy').disabled)
   await tap(buy());await p.locator('.hub-confirm').waitFor()
   const d=p.locator('.hub-confirm'),go=d.locator('[data-modal-confirm]'),status=d.locator('[role=status]')
   await tap(go)
   await p.waitForFunction(()=>document.querySelector('.hub-confirm [role=status]')?.textContent.includes('Balance recheck'))
   assert.match(await status.innerText(),/Order has not been sent/)
   assert.match(await status.innerText(),/429/)
   assert.equal(await go.isDisabled(),true)
   assert.equal(await d.locator('[data-modal-cancel]').isDisabled(),false)
   assert.deepEqual(orders.map(x=>x.action.type),['approveAgent'])
   assert.equal(await p.evaluate(()=>window.fixtureSignCount),1)
   limited=false
   await p.evaluate(()=>window.fixtureOffset+=61000)
   await p.waitForFunction(()=>!document.querySelector('.hub-confirm [data-modal-confirm]').disabled)
   assert.deepEqual(orders.map(x=>x.action.type),['approveAgent'])
   await tap(go);await p.waitForFunction(()=>!document.querySelector('.hub-confirm'))
   assert.deepEqual(orders.map(x=>x.action.type),['approveAgent','order'])
   assert.equal(await p.evaluate(()=>window.fixtureSignCount),1)
   await p.waitForFunction(()=>!document.querySelector('.pane.selected .quick-buy').disabled)
   orderLimited=true
   await tap(buy());await p.locator('.hub-confirm').waitFor();await tap(go)
   await p.waitForFunction(()=>document.querySelector('.hub-confirm [role=status]')?.textContent.includes('Order submission'))
   assert.match(await status.innerText(),/Check fills before submitting another order/)
   await p.waitForTimeout(1200)
   assert.equal(await go.isDisabled(),true)
   assert.deepEqual(orders.map(x=>x.action.type),['approveAgent','order','order'])
   await tap(d.locator('[data-modal-cancel]'))
   assert.deepEqual(errors,[])
   console.log('PASS',mobile?'mobile':'desktop','wallet approval succeeds, balance recheck 429, cooldown, explicit retry without repeat signature, order 429 no replay')
   await p.close()
  }
 }finally{await b.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
