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
   const p=await b.newPage({locale:'en-US',viewport:mobile?{width:390,height:844}:{width:1440,height:900},isMobile:mobile,hasTouch:mobile}),errors=[],calls=[],orders=[];let reduced=false,capacityDown=false,holdCapacity=false,skhxMark='777.91'
   p.setDefaultTimeout(15000);p.on('pageerror',e=>{errors.push(e.message);console.log('PAGE ERROR',e.stack)})
   await p.exposeFunction('signFixture',message=>signer.signMessage({message}))
   await p.addInitScript(({master,agentKey,mobile})=>{localStorage.setItem('charts-v1',JSON.stringify({layout:mobile?1:4,watch:['xyz:SKHX','xyz:SOXS','flx:TEST','BTC'],panes:(mobile?['xyz:SKHX']:['BTC','xyz:SKHX','xyz:SOXS','flx:TEST']).map(coin=>({coin,period:'1h',indicators:[],drawingsByMarket:{}})),theme:'dark'}));if(mobile)localStorage.setItem('charts.quick-trade.v1',JSON.stringify({[master]:{'xyz:SKHX':{amount:10}}}));sessionStorage.setItem('charts.exchange.agent.v1',JSON.stringify({master,key:agentKey,expiresAt:Date.now()+3600000}));window.ethereum={request:async({method,params})=>{if(method==='personal_sign')return window.signFixture(params[0]);if(['eth_accounts','eth_requestAccounts'].includes(method))return [master];throw Error('unexpected wallet method '+method)}}},{master,agentKey:generatePrivateKey(),mobile})
   await p.route('https://api.hyperliquid.xyz/info',async r=>{
    const q=r.request().postDataJSON();calls.push(q)
    if(q.type==='perpDexs')return r.fulfill({json:[null,{name:'xyz'},null,{name:'flx'}]})
    if(q.type==='spotMeta')return r.fulfill({json:{tokens:[{index:360,name:'USDH'}]}})
    if(q.type==='activeAssetData'){if(holdCapacity)await new Promise(r=>setTimeout(r,500));const low=q.coin==='xyz:SKHX',max=reduced?['0','0']:low?(q.user===sub?['0.1','0.1']:['0.028','0.028']):['2','2'];return r.fulfill({json:{user:q.user,coin:q.coin,markPx:low?skhxMark:'100',leverage:{type:'cross',value:1},maxTradeSzs:max,availableToTrade:reduced?['0','0']:low&&q.user===master?['21.550261','21.550261']:['100','100']}})}
    if(q.type==='allMids')return r.fulfill({json:q.dex==='xyz'?{'xyz:SKHX':'100','xyz:SOXS':'100'}:q.dex==='flx'?{'flx:TEST':'100'}:{BTC:'100',ETH:'100'}})
    if(q.type==='maxBuilderFee')return r.fulfill({json:100})
    if(q.type==='frontendOpenOrders')return r.fulfill({json:q.user===sub?[{coin:'xyz:SKHX',side:'A',limitPx:'110',sz:'1',oid:123,isTrigger:true,isPositionTpsl:true,triggerPx:'110'}]:[]})
    if(q.type==='clearinghouseState'){
     const pos=(coin,szi,pnl)=>({position:{coin,szi,entryPx:'100',unrealizedPnl:pnl}})
     return r.fulfill({json:{marginSummary:{accountValue:'1000'},assetPositions:[]}})
    }
    if(q.type==='spotClearinghouseState')return r.fulfill({json:{balances:[]}})
    if(q.type==='subAccounts')return r.fulfill({json:[{master,subAccountUser:sub,name:'Swing desk'}]})
    if(q.type==='userFills'||q.type==='userFillsByTime')return r.fulfill({json:q.user===master?[fill('BTC','B',end-3*hour+20,1)]:q.user===sub?[fill('BTC','A',end-2*hour+40,1,'102'),fill('BTC','A',end-2*hour+100,2,'103'),fill('xyz:NVDA','B',end-hour+100,3,'149')]:[]})
    const universe=(q.dex==='xyz'?['xyz:DEAD','xyz:SKHX','xyz:SOXS']:q.dex==='flx'?['flx:TEST']:['BTC','ETH']).map(name=>({name,szDecimals:name==='xyz:SKHX'?3:2,maxLeverage:20,...(name.endsWith(':DEAD')?{isDelisted:true}:{})}))
    if(q.type==='meta')return r.fulfill({json:{universe,collateralToken:q.dex==='flx'?360:0}})
    if(q.type==='spotMetaAndAssetCtxs')return r.fulfill({json:[{tokens:[{index:0,name:'USDC'},{index:1,name:'BTC'}],universe:[{name:'@10',tokens:[1,0]}]},[{coin:'@10',dayNtlVlm:'100'}]]});if(q.type==='metaAndAssetCtxs')return r.fulfill({json:[{universe},universe.map(()=>({dayNtlVlm:'100'}))]})
    if(q.type==='candleSnapshot'){const {coin,interval,endTime}=q.req,iv=({'1m':60000,'3m':180000,'5m':300000,'15m':900000,'30m':1800000,'1h':hour,'2h':2*hour,'4h':4*hour,'1d':24*hour})[interval]??hour,t0=Math.floor(endTime/iv)*iv-499*iv,px=coin==='xyz:NVDA'?149:101;return r.fulfill({json:Array.from({length:500},(_,i)=>({s:coin,i:interval,t:t0+i*iv,T:t0+(i+1)*iv-1,o:String(px+Math.sin(i/9)),h:String(px+3+Math.sin(i/9)),l:String(px-3+Math.sin(i/9)),c:String(px+Math.sin(i/9)+Math.cos(i/7)),v:String(10+i%70)}))})}
    return r.fulfill({json:[]})
   })
   // All order requests are intercepted, never sent to a real exchange.
   await p.route('https://api.hyperliquid.xyz/exchange',async r=>{const req=r.request().postDataJSON();orders.push(req);return r.fulfill({json:{status:'ok',response:req.action.type==='cancel'?{type:'cancel',data:{statuses:['success']}}:{type:'order',data:{statuses:[{filled:{totalSz:'0.5',avgPx:'100',oid:123}}]}}}})})
   await p.routeWebSocket('wss://api.hyperliquid.xyz/ws',ws=>ws.onMessage(()=>{}))
   const tap=loc=>loc[mobile?'tap':'click']()
   await p.route('**/vendor/klinecharts.min.js*',async r=>{const res=await r.fetch();const body=await res.text();await r.fulfill({response:res,body:body+';window.__charts=new WeakMap();{const k=window.klinecharts;window.klinecharts={...k,init:(el,...args)=>{const c=k.init(el,...args);window.__charts.set(el,c);return c}}}'})})
   await p.goto(origin)
   await tap(p.locator('#connect'));await tap((await walletChoice(p)))
   const bar=p.locator('.pane').nth(mobile?0:1).locator('.quick-trade'),buy=bar.locator('.quick-buy'),sell=bar.locator('.quick-sell'),amt=bar.locator('.quick-amount')
   await p.waitForFunction(()=>Array.from(document.querySelectorAll('.quick-trade')).some(x=>x.querySelector('.quick-capacity').textContent.includes('$10.12')&&!x.querySelector('.quick-buy').disabled))
   assert.equal(await bar.locator('.quick-account').inputValue(),master)
   assert.equal(await amt.inputValue(),mobile?'min':'21.23')
   assert.equal(await amt.locator('option[value="50"]').isDisabled(),true)
   assert.equal(await amt.locator('option[value="10"]').count(),0)
   assert.match(await amt.locator('option[value="min"]').innerText(),/10.12/)
   await amt.selectOption('min')
   assert.equal(await amt.getAttribute('data-notional'),'10.12')
   if(mobile){
    await tap(bar.locator('.quick-settings-button'))
    await p.locator('.quick-settings input[type=checkbox]').check()
    await tap(p.locator('.quick-settings button[type=submit]'));await tap(p.locator('.modal-question .primary'))
    await p.waitForFunction(()=>!document.querySelector('.quick-settings'))
    assert.equal(await amt.inputValue(),'min')
   }
   // The price crosses a cent boundary between displaying the minimum and
   // preparing the order. Even armed one-click must request confirmation.
   skhxMark='778.5'
   await tap(buy);await p.locator('.hub-confirm').waitFor()
   assert.match(await p.locator('.hub-confirm').innerText(),/xyz:SKHX/)
   assert.match(await p.locator('.hub-confirm').innerText(),/0.013/)
   assert.equal(orders.length,0)
   await tap(p.locator('.hub-confirm [data-modal-cancel]'))
   await p.waitForFunction(()=>!document.querySelector('.hub-confirm'))
   await p.waitForFunction(()=>Array.from(document.querySelectorAll('.quick-amount')).some(x=>x.value==='min'&&x.dataset.notional==='10.13'))
   assert.equal(await amt.getAttribute('data-notional'),'10.13')
   assert.match(await amt.locator('option[value="min"]').innerText(),/10.13/)
   assert.equal(await bar.locator('.quick-preset[data-mode="min"]').getAttribute('data-amount'),'10.13')
   // Restore prior price for the separate advanced-ticket assertions.
   skhxMark='777.91'
   // The advanced ticket uses the same account/market ceiling, before any click.
   holdCapacity=true
   await tap(p.locator(mobile?'#mobile-hub':'#account-hub-open'))
   await tap(p.locator('#account-hub [data-tab=order]'))
   const ticket=p.locator('#account-hub'),input=ticket.locator('.hub-ticket input').first(),long=ticket.locator('button.buy'),short=ticket.locator('button.sell')
   await p.waitForFunction(()=>document.querySelector('.hub-order-capacity')?.textContent.includes('$21.23'))
   assert.equal(await input.inputValue(),'21.23')
   assert.equal(await input.getAttribute('max'),'21.23')
   await input.fill('50');assert.equal(await long.isDisabled(),true);assert.equal(await short.isDisabled(),true)
   assert.match(await ticket.locator('.hub-order-feedback').innerText(),/Amount exceeds/)
   await input.fill('10');assert.equal(await long.isDisabled(),true);assert.match(await ticket.locator('.hub-order-feedback').innerText(),/10.12/)
   await input.fill('11');assert.equal(await long.isDisabled(),false)
   await tap(long);await p.locator('.hub-confirm').waitFor();assert.match(await p.locator('.hub-confirm').innerText(),/xyz:SKHX/)
   assert.equal(orders.length,0)
   await tap(p.locator('.hub-confirm [data-modal-cancel]'))
   await p.waitForFunction(()=>!document.querySelector('.hub-confirm'))
   await p.waitForFunction(()=>document.querySelector('.hub-order-capacity')?.textContent.includes('$21.23'))
   assert.equal(await input.inputValue(),'11')
   await ticket.locator('.hub-ticket select').selectOption(sub)
   await p.waitForFunction(()=>document.querySelector('.hub-order-capacity')?.textContent.includes('$76.64'))
   assert.equal(await input.inputValue(),'50')
   assert.equal(orders.length,0)
   assert.deepEqual(errors,[])
   console.log('PASS',mobile?'mobile':'four-pane desktop','dynamic minimum, legacy $10 migration, price changes before submit, one-click confirmation, advanced input ceiling, no real orders')
   await p.close()
  }
 }finally{await b.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
