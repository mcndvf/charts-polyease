const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const {privateKeyToAccount,generatePrivateKey}=await import('viem/accounts'),signer=privateKeyToAccount(generatePrivateKey()),master=signer.address.toLowerCase(),sub='0x'+'2'.repeat(40),other='0x'+'3'.repeat(40)
 const {startAccounts}=await import('file://'+path.resolve('services/accounts/server.mjs')),{server,origin}=await startAccounts({port:0,database:':memory:',production:false})
 const b=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
 const hour=3600000,end=Math.floor(Date.now()/hour)*hour
 const fill=(coin,side,time,tid,px='101')=>({coin,side,time,tid,px,sz:'0.25',dir:side==='B'?'Open Long':'Close Long',closedPnl:'1.25',fee:'0.02',feeToken:'USDC'})
 try{
  for(const mobile of [false,true]){
   const p=await b.newPage({locale:'en-US',viewport:mobile?{width:390,height:844}:{width:1440,height:900},isMobile:mobile,hasTouch:mobile}),errors=[],calls=[],orders=[];let reduced=false,capacityDown=false,holdCapacity=false,skhxMark='777.91';const leverageState=new Map();let rejectChange=false
   p.setDefaultTimeout(15000);p.on('pageerror',e=>{errors.push(e.message);console.log('PAGE ERROR',e.stack)})
   await p.exposeFunction('signFixture',message=>signer.signMessage({message}))
   await p.addInitScript(({master,agentKey,mobile})=>{localStorage.setItem('charts-v1',JSON.stringify({layout:mobile?1:4,watch:['xyz:SKHX','xyz:SOXS','flx:TEST','BTC'],panes:(mobile?['xyz:SKHX']:['BTC','xyz:SKHX','xyz:SOXS','flx:TEST']).map(coin=>({coin,period:'1h',indicators:[],drawingsByMarket:{}})),theme:'dark'}));sessionStorage.setItem('charts.exchange.agent.v1',JSON.stringify({master,key:agentKey,expiresAt:Date.now()+3600000}));window.ethereum={request:async({method,params})=>{if(method==='personal_sign')return window.signFixture(params[0]);if(['eth_accounts','eth_requestAccounts'].includes(method))return [master];throw Error('unexpected wallet method '+method)}}},{master,agentKey:generatePrivateKey(),mobile})
   await p.route('https://api.hyperliquid.xyz/info',async r=>{
    const q=r.request().postDataJSON();calls.push(q)
    if(q.type==='perpDexs')return r.fulfill({json:[null,{name:'xyz'},null,{name:'flx'}]})
    if(q.type==='spotMeta')return r.fulfill({json:{tokens:[{index:360,name:'USDH'}]}})
    if(q.type==='activeAssetData'){
     const mark=q.coin==='xyz:SKHX'?'777.47':'100',saved=leverageState.get(q.user+'|'+q.coin),lev=saved?.value??(q.coin==='BTC'?20:q.coin==='flx:TEST'?3:10)
     const funds=q.user===master?'21.549623':'100'
     return r.fulfill({json:{user:q.user,coin:q.coin,markPx:mark,leverage:{type:saved?.type??(q.coin==='xyz:SOXS'?'isolated':'cross'),value:lev},maxTradeSzs:[String(Number(funds)*lev/Number(mark)),String(Number(funds)*lev/Number(mark))],availableToTrade:[funds,funds]}})
    }
    if(q.type==='allMids')return r.fulfill({json:q.dex==='xyz'?{'xyz:SKHX':'100','xyz:SOXS':'100'}:q.dex==='flx'?{'flx:TEST':'100'}:{BTC:'100',ETH:'100'}})
    if(q.type==='maxBuilderFee')return r.fulfill({json:100})
    if(q.type==='frontendOpenOrders')return r.fulfill({json:q.user===sub?[{coin:'xyz:SKHX',side:'A',limitPx:'110',sz:'1',oid:123,isTrigger:true,isPositionTpsl:true,triggerPx:'110'}]:[]})
    if(q.type==='clearinghouseState'){
     const pos=(coin,szi,pnl)=>({position:{coin,szi,entryPx:'100',unrealizedPnl:pnl}})
     return r.fulfill({json:{marginSummary:{accountValue:'1000'},assetPositions:[]}})
    }
    if(q.type==='spotClearinghouseState')return r.fulfill({json:{balances:[{coin:'USDC',total:q.user===master?'21.549623':'100',hold:'0'}]}})
    if(q.type==='subAccounts')return r.fulfill({json:[{master,subAccountUser:sub,name:'Swing desk'}]})
    if(q.type==='userFills'||q.type==='userFillsByTime')return r.fulfill({json:q.user===master?[fill('BTC','B',end-3*hour+20,1)]:q.user===sub?[fill('BTC','A',end-2*hour+40,1,'102'),fill('BTC','A',end-2*hour+100,2,'103'),fill('xyz:NVDA','B',end-hour+100,3,'149')]:[]})
    const universe=(q.dex==='xyz'?['xyz:DEAD','xyz:SKHX','xyz:SOXS']:q.dex==='flx'?['flx:TEST']:['BTC','ETH']).map(name=>({name,szDecimals:name==='xyz:SKHX'?3:2,maxLeverage:20,...(name==='xyz:SOXS'?{marginMode:'noCross'}:{}),...(name.endsWith(':DEAD')?{isDelisted:true}:{})}))
    if(q.type==='meta')return r.fulfill({json:{universe,collateralToken:q.dex==='flx'?360:0}})
    if(q.type==='spotMetaAndAssetCtxs')return r.fulfill({json:[{tokens:[{index:0,name:'USDC'},{index:1,name:'BTC'}],universe:[{name:'@10',tokens:[1,0]}]},[{coin:'@10',dayNtlVlm:'100'}]]});if(q.type==='metaAndAssetCtxs')return r.fulfill({json:[{universe},universe.map(()=>({dayNtlVlm:'100'}))]})
    if(q.type==='candleSnapshot'){const {coin,interval,endTime}=q.req,iv=({'1m':60000,'3m':180000,'5m':300000,'15m':900000,'30m':1800000,'1h':hour,'2h':2*hour,'4h':4*hour,'1d':24*hour})[interval]??hour,t0=Math.floor(endTime/iv)*iv-499*iv,px=coin==='xyz:NVDA'?149:101;return r.fulfill({json:Array.from({length:500},(_,i)=>({s:coin,i:interval,t:t0+i*iv,T:t0+(i+1)*iv-1,o:String(px+Math.sin(i/9)),h:String(px+3+Math.sin(i/9)),l:String(px-3+Math.sin(i/9)),c:String(px+Math.sin(i/9)+Math.cos(i/7)),v:String(10+i%70)}))})}
    return r.fulfill({json:[]})
   })
   // All order requests are intercepted, never sent to a real exchange.
   await p.route('https://api.hyperliquid.xyz/exchange',async r=>{
    const req=r.request().postDataJSON();orders.push(req);const a=req.action
    assert.equal(a.type,'updateLeverage')
    if(rejectChange)return r.fulfill({json:{status:'err',response:'fixture leverage rejected'}})
    const coin=({0:'BTC',110001:'xyz:SKHX',110002:'xyz:SOXS',130000:'flx:TEST'})[a.asset];assert.ok(coin)
    leverageState.set((req.vaultAddress??master)+'|'+coin,{type:a.isCross?'cross':'isolated',value:a.leverage})
    return r.fulfill({json:{status:'ok',response:{type:'default'}}})
   })
   await p.routeWebSocket('wss://api.hyperliquid.xyz/ws',ws=>ws.onMessage(()=>{}))
   const tap=loc=>loc[mobile?'tap':'click']()
   await p.route('**/vendor/klinecharts.min.js*',async r=>{const res=await r.fetch();const body=await res.text();await r.fulfill({response:res,body:body+';window.__charts=new WeakMap();{const k=window.klinecharts;window.klinecharts={...k,init:(el,...args)=>{const c=k.init(el,...args);window.__charts.set(el,c);return c}}}'})})
   await p.goto(origin)
   await tap(p.locator('#connect'));await tap(p.locator('#connection-wallet-0'))
   const bars=p.locator('.quick-trade:visible')
   await p.waitForFunction(count=>Array.from(document.querySelectorAll('.quick-trade')).filter(x=>!x.hidden&&x.querySelector('.quick-amount')?.dataset.notional==='21.54').length===count,mobile?1:4)
   const bar=p.locator('.pane').nth(mobile?0:1).locator('.quick-trade'),lev=bar.locator('.quick-leverage')
   assert.match(await lev.innerText(),/Cross 10x/)
   assert.match(await bar.locator('.quick-margin').innerText(),/2.15/)
   const dlg=p.locator('.hub-leverage-dialog'),number=dlg.locator('input[type=number]'),range=dlg.locator('input[type=range]'),mode=dlg.locator('select'),go=dlg.locator('.hub-actions button').first(),cancel=dlg.locator('.hub-actions button').last()
   await tap(lev);await dlg.waitFor()
   assert.match(await dlg.innerText(),/xyz:SKHX/);assert.equal(await number.getAttribute('max'),'20');assert.equal(await number.inputValue(),'10')
   await number.fill('21');assert.equal(await go.isDisabled(),true)
   await number.fill('5');assert.equal(await range.inputValue(),'5');await mode.selectOption('isolated')
   assert.match(await dlg.innerText(),/4.31/)
   assert.equal(orders.length,0);await tap(cancel);await dlg.waitFor({state:'detached'});assert.equal(orders.length,0)
   await tap(lev);await dlg.waitFor();await number.fill('5');await mode.selectOption('isolated');await tap(go);await dlg.waitFor({state:'detached'})
   await p.waitForFunction(i=>document.querySelectorAll('.quick-leverage')[i]?.textContent.includes('Isolated 5x'),mobile?0:1)
   assert.match(await bar.locator('.quick-margin').innerText(),/4.31/)
   assert.match(await bar.locator('.quick-capacity').innerText(),/106.15/)
   assert.equal(orders.length,1);assert.equal(orders[0].vaultAddress,undefined);assert.equal(orders[0].action.asset,110001)
   if(!mobile){
    assert.match(await bars.nth(0).locator('.quick-leverage').innerText(),/Cross 20x/)
    const iso=bars.nth(2).locator('.quick-leverage');await tap(iso);await dlg.waitFor();assert.equal(await mode.locator('option[value=cross]').isDisabled(),true);assert.equal(await mode.inputValue(),'isolated');await tap(cancel);await dlg.waitFor({state:'detached'})
   }
   await bar.locator('.quick-account').selectOption(sub)
   await p.waitForFunction(i=>document.querySelectorAll('.quick-leverage')[i]?.textContent.includes('Cross 10x'),mobile?0:1)
   await tap(lev);await dlg.waitFor();await number.fill('7');await tap(go);await dlg.waitFor({state:'detached'})
   await p.waitForFunction(i=>document.querySelectorAll('.quick-leverage')[i]?.textContent.includes('Cross 7x'),mobile?0:1)
   assert.equal(orders.length,2);assert.equal(orders[1].vaultAddress,sub);assert.equal(orders[1].action.leverage,7)
   await bar.locator('.quick-account').selectOption(master)
   await p.waitForFunction(i=>document.querySelectorAll('.quick-leverage')[i]?.textContent.includes('Isolated 5x'),mobile?0:1)
   // Advanced ticket: active chart is explicitly selected, then same editor.
   if(!mobile)await tap(p.locator('.pane').nth(1).locator('.paneHeader > span'))
   await tap(p.locator(mobile?'#mobile-hub':'#account-hub-open'));await tap(p.locator('#account-hub [data-tab=order]'))
   const ticket=p.locator('#account-hub'),ticketLev=ticket.locator('.hub-leverage-button')
   await p.waitForFunction(()=>document.querySelector('.hub-leverage-button')?.textContent.includes('Isolated 5x'))
   assert.match(await ticket.locator('.hub-order-margin').innerText(),/4.31/)
   await tap(ticketLev);await dlg.waitFor();await number.fill('4');await mode.selectOption('cross');await tap(go);await dlg.waitFor({state:'detached'})
   await p.waitForFunction(()=>document.querySelector('.hub-leverage-button')?.textContent.includes('Cross 4x'))
   assert.match(await ticket.locator('.hub-order-margin').innerText(),/5.38/)
   assert.equal(orders.length,3)
   rejectChange=true;await tap(ticketLev);await dlg.waitFor();await number.fill('3');await tap(go)
   await p.waitForFunction(()=>document.querySelector('.hub-leverage-dialog [role=status]')?.textContent.includes('fixture leverage rejected'))
   assert.equal(await go.isDisabled(),true);await tap(cancel);await dlg.waitFor({state:'detached'})
   await p.waitForFunction(()=>document.querySelector('.hub-leverage-button')?.textContent.includes('Cross 4x'))
   assert.equal(orders.length,4);assert.ok(orders.every(x=>x.action.type==='updateLeverage'));assert.deepEqual(errors,[])
   console.log('PASS',mobile?'mobile':'four-pane desktop','main/sub leverage, cross/isolated, limits, margin estimate, capacity refresh, rejection, cancel, no orders')
   await p.close()
  }
 }finally{await b.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
