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
   const p=await b.newPage({locale:'en-US',viewport:mobile?{width:390,height:844}:{width:1440,height:900},isMobile:mobile,hasTouch:mobile}),errors=[],calls=[]
   p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.message))
   await p.exposeFunction('signFixture',message=>signer.signMessage({message}))
   await p.addInitScript(({master})=>{window.ethereum={request:async({method,params})=>{if(method==='personal_sign')return window.signFixture(params[0]);if(['eth_accounts','eth_requestAccounts'].includes(method))return [master];throw Error('unexpected wallet method '+method)}}},{master})
   await p.route('https://api.hyperliquid.xyz/info',async r=>{
    const q=r.request().postDataJSON();calls.push(q)
    if(q.type==='clearinghouseState'){
     const pos=(coin,szi,pnl)=>({position:{coin,szi,entryPx:'100',unrealizedPnl:pnl}})
     return r.fulfill({json:{assetPositions:q.user===master?(q.dex?[]:[pos('BTC','-72','-0.1159')]):q.user===sub?(q.dex?[pos('xyz:NVDA','0.109','3.1355')]:[pos('ETH','6.4','32.6528'),pos('BTC','1','2.5')]):[]}})
    }
    if(q.type==='spotClearinghouseState')return r.fulfill({json:{balances:[]}})
    if(q.type==='subAccounts')return r.fulfill({json:[{master,subAccountUser:sub,name:'Swing desk'},{master:other,subAccountUser:other,name:'Not owned'}]})
    if(q.type==='userFills'||q.type==='userFillsByTime')return r.fulfill({json:q.user===master?[fill('BTC','B',end-3*hour+20,1)]:q.user===sub?[fill('BTC','A',end-2*hour+40,1,'102'),fill('BTC','A',end-2*hour+100,2,'103'),fill('xyz:NVDA','B',end-hour+100,3,'149')]:[]})
    const universe=(q.dex?['xyz:NVDA']:['BTC','ETH']).map(name=>({name}))
    if(q.type==='meta')return r.fulfill({json:{universe}})
    if(q.type==='spotMetaAndAssetCtxs')return r.fulfill({json:[{tokens:[{index:0,name:'USDC'},{index:1,name:'BTC'}],universe:[{name:'@10',tokens:[1,0]}]},[{coin:'@10',dayNtlVlm:'100'}]]});if(q.type==='metaAndAssetCtxs')return r.fulfill({json:[{universe},universe.map(()=>({dayNtlVlm:'100'}))]})
    if(q.type==='candleSnapshot'){const {coin,interval,endTime}=q.req,iv=({'1m':60000,'3m':180000,'5m':300000,'15m':900000,'30m':1800000,'1h':hour,'2h':2*hour,'4h':4*hour,'1d':24*hour})[interval]??hour,t0=Math.floor(endTime/iv)*iv-499*iv,px=coin==='xyz:NVDA'?149:101;return r.fulfill({json:Array.from({length:500},(_,i)=>({s:coin,i:interval,t:t0+i*iv,T:t0+(i+1)*iv-1,o:String(px+Math.sin(i/9)),h:String(px+3+Math.sin(i/9)),l:String(px-3+Math.sin(i/9)),c:String(px+Math.sin(i/9)+Math.cos(i/7)),v:String(10+i%70)}))})}
    return r.fulfill({json:[]})
   })
   await p.routeWebSocket('wss://api.hyperliquid.xyz/ws',ws=>ws.onMessage(()=>{}))
   const tap=loc=>loc[mobile?'tap':'click']()
   await p.route('**/vendor/klinecharts.min.js*',async r=>{const res=await r.fetch();const body=await res.text();await r.fulfill({response:res,body:body+';window.__charts=new WeakMap();{const k=window.klinecharts;window.klinecharts={...k,init:(el,...args)=>{const c=k.init(el,...args);window.__charts.set(el,c);return c}}}'})})
   await p.goto(origin)
   assert.equal(await p.locator('#position-watch').getAttribute('hidden'),'')
   assert.equal(calls.filter(q=>q.type==='userFills'||q.type==='subAccounts').length,0)
   await tap(p.locator('#connect'));await tap((await walletChoice(p)))
   await p.waitForFunction(()=>document.querySelectorAll('#position-watch-list .position-watch-row').length===4)
   if(!mobile){
    await p.locator('#layout').selectOption('4')
    await p.locator('#layout-view').selectOption('fit')
    await p.locator('#charts .paneHeader').nth(2).click({position:{x:2,y:15}})
    await p.locator('#sync-menu summary').click();await p.locator('#syncSymbol').check();await p.locator('#sync-menu summary').click()
   }else await tap(p.locator('#mobile-watch'))
   const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('charts-v1')))
   const rows=p.locator('#position-watch-list .position-watch-row')
   assert.equal(await rows.count(),4)
   assert.equal(await rows.filter({hasText:'BTC'}).count(),2)
   assert.equal(await p.locator('#position-watch-count').textContent(),'4')
   assert.ok(await p.evaluate(()=>document.querySelector('#position-watch').nextElementSibling.classList.contains('watchHead')))
   assert.ok(await rows.filter({hasText:'xyz:NVDA'}).innerText().then(x=>x.includes('Swing desk')&&x.includes('+$3.14')))
   assert.equal(await rows.filter({hasText:'xyz:NVDA'}).locator('.position-watch-detail').getAttribute('data-side'),'long')
   assert.equal(await rows.filter({hasText:'−$0.12'}).locator('.position-watch-pnl').getAttribute('data-direction'),'loss')
   const before=(await saved()).panes
   const target=mobile?0:2
   await tap(rows.filter({hasText:'xyz:NVDA'}).locator('button'))
   await p.waitForFunction(target=>JSON.parse(localStorage.getItem('charts-v1')).panes[target].coin==='xyz:NVDA',target)
   const after=(await saved()).panes
   assert.deepEqual(after.map((x,i)=>i===target?before[i]:x),before)
   assert.equal(after[target].period,before[target].period)
   await p.waitForFunction(()=>window.__charts.get(document.querySelector('.pane.selected .canvas'))?.getDataList().at(-1)?.close>140)
   assert.ok(await rows.filter({hasText:'xyz:NVDA'}).evaluate(e=>e.classList.contains('selected-watch')))
   if(mobile)assert.equal(await p.locator('#mobile-watch').getAttribute('aria-expanded'),'false')
   // Switching to a read-only address must not mislabel it as the signed-in wallet.
   await tap(p.locator(mobile?'#mobile-hub':'#account-hub-open'))
   await tap(p.locator('#account-hub [data-tab=overview]'))
   await p.locator('#account-hub .hub-preview input').fill(other)
   await tap(p.locator('#account-hub .hub-preview button').first())
   await p.waitForFunction(()=>document.querySelector('#position-watch').hidden&&!document.querySelector('#position-watch-list').children.length)
   await tap(p.locator('#account-hub .hub-preview button').nth(1))
   await p.waitForFunction(()=>document.querySelectorAll('#position-watch-list .position-watch-row').length===4)
   await tap(p.locator('#account-hub .hub-close'))
   await tap(p.locator('#connect'));await tap(p.locator('#connection-logout'))
   await p.waitForFunction(()=>document.querySelector('#position-watch').hidden&&!document.querySelector('#position-watch-list').children.length)
   assert.deepEqual(errors,[])
   console.log('PASS',mobile?'mobile':'desktop','own master/subaccount positions, duplicate-market rows, PnL/side, active pane only, preview isolation and logout')
   await p.close()
  }
 }finally{await b.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
