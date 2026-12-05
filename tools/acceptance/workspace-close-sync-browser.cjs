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
   const p=await b.newPage({locale:'en-US',viewport:mobile?{width:390,height:844}:{width:1440,height:900},isMobile:mobile,hasTouch:mobile}),errors=[],calls=[],orders=[];let reduced=false,remaining=2,afterFill=false,staleRead=false
   p.setDefaultTimeout(15000);p.on('pageerror',e=>{errors.push(e.message);console.log('PAGE ERROR',e.stack)})
   await p.exposeFunction('signFixture',message=>signer.signMessage({message}))
   await p.addInitScript(({master,agentKey})=>{localStorage.setItem('charts-v1',JSON.stringify({layout:1,watch:['xyz:SKHX','xyz:SOXS','flx:TEST','BTC'],panes:[{coin:'xyz:SKHX',period:'1h',indicators:[],drawingsByMarket:{}}],theme:'dark'}));sessionStorage.setItem('charts.exchange.agent.v1',JSON.stringify({master,key:agentKey,expiresAt:Date.now()+3600000}));window.ethereum={request:async({method,params})=>{if(method==='personal_sign')return window.signFixture(params[0]);if(['eth_accounts','eth_requestAccounts'].includes(method))return [master];throw Error('unexpected wallet method '+method)}}},{master,agentKey:generatePrivateKey()})
   await p.route('https://api.hyperliquid.xyz/info',async r=>{
    const q=r.request().postDataJSON();calls.push(q)
    if(q.type==='perpDexs')return r.fulfill({json:[null,{name:'xyz'},null,{name:'flx'}]})
    if(q.type==='spotMeta')return r.fulfill({json:{tokens:[{index:360,name:'USDH'}]}})
    if(q.type==='activeAssetData'){const max=reduced?['0','0']:q.user===sub?['2','2']:['1','0.4'];return r.fulfill({json:{user:q.user,coin:q.coin,markPx:'100',leverage:{type:'cross',value:5},maxTradeSzs:max,availableToTrade:reduced?['0','0']:['100','100']}})}
    if(q.type==='allMids')return r.fulfill({json:q.dex==='xyz'?{'xyz:SKHX':'100','xyz:SOXS':'100'}:q.dex==='flx'?{'flx:TEST':'100'}:{BTC:'100',ETH:'100'}})
    if(q.type==='maxBuilderFee')return r.fulfill({json:100})
    if(q.type==='frontendOpenOrders')return r.fulfill({json:q.user===sub?[{coin:'xyz:SKHX',side:'A',limitPx:'110',sz:'1',oid:123,isTrigger:true,isPositionTpsl:true,triggerPx:'110'}]:[]})
    if(q.type==='clearinghouseState'){
     if(afterFill&&q.user===sub&&q.dex==='xyz'&&!staleRead){staleRead=true;return r.fulfill({json:{marginSummary:{accountValue:'1000'},assetPositions:[{position:{coin:'xyz:SKHX',szi:String(remaining+.5),entryPx:'100'}},{position:{coin:'xyz:SOXS',szi:'-2',entryPx:'100'}}]}})}
     const pos=(coin,szi,pnl)=>({position:{coin,szi,entryPx:'100',unrealizedPnl:pnl}})
     return r.fulfill({json:{marginSummary:{accountValue:'1000'},assetPositions:q.user===sub?(q.dex==='xyz'?[...(remaining?[pos('xyz:SKHX',String(remaining),'3.13')]:[]),pos('xyz:SOXS','-2','5')]:q.dex==='flx'?[pos('flx:TEST','1','2')]:[]):[]}})
    }
    if(q.type==='spotClearinghouseState')return r.fulfill({json:{balances:[]}})
    if(q.type==='subAccounts')return r.fulfill({json:[{master,subAccountUser:sub,name:'Swing desk'},{master:other,subAccountUser:other,name:'Not owned'}]})
    if(q.type==='userFills'||q.type==='userFillsByTime')return r.fulfill({json:q.user===master?[fill('BTC','B',end-3*hour+20,1)]:q.user===sub?[fill('BTC','A',end-2*hour+40,1,'102'),fill('BTC','A',end-2*hour+100,2,'103'),fill('xyz:NVDA','B',end-hour+100,3,'149')]:[]})
    const universe=(q.dex==='xyz'?['xyz:DEAD','xyz:SKHX','xyz:SOXS']:q.dex==='flx'?['flx:TEST']:['BTC','ETH']).map(name=>({name,szDecimals:2,maxLeverage:20,...(name.endsWith(':DEAD')?{isDelisted:true}:{})}))
    if(q.type==='meta')return r.fulfill({json:{universe,collateralToken:q.dex==='flx'?360:0}})
    if(q.type==='spotMetaAndAssetCtxs')return r.fulfill({json:[{tokens:[{index:0,name:'USDC'},{index:1,name:'BTC'}],universe:[{name:'@10',tokens:[1,0]}]},[{coin:'@10',dayNtlVlm:'100'}]]});if(q.type==='metaAndAssetCtxs')return r.fulfill({json:[{universe},universe.map(()=>({dayNtlVlm:'100'}))]})
    if(q.type==='candleSnapshot'){const {coin,interval,endTime}=q.req,iv=({'1m':60000,'3m':180000,'5m':300000,'15m':900000,'30m':1800000,'1h':hour,'2h':2*hour,'4h':4*hour,'1d':24*hour})[interval]??hour,t0=Math.floor(endTime/iv)*iv-499*iv,px=coin==='xyz:NVDA'?149:101;return r.fulfill({json:Array.from({length:500},(_,i)=>({s:coin,i:interval,t:t0+i*iv,T:t0+(i+1)*iv-1,o:String(px+Math.sin(i/9)),h:String(px+3+Math.sin(i/9)),l:String(px-3+Math.sin(i/9)),c:String(px+Math.sin(i/9)+Math.cos(i/7)),v:String(10+i%70)}))})}
    return r.fulfill({json:[]})
   })
   // All order requests are intercepted, never sent to a real exchange.
   await p.route('https://api.hyperliquid.xyz/exchange',async r=>{
    const req=r.request().postDataJSON();orders.push(req)
    const order=req.action.orders[0];assert.equal(order.r,true);assert.equal(req.vaultAddress,sub);assert.equal(order.a,110001)
    const size=orders.length===1?.5:remaining
    remaining-=size;afterFill=true;staleRead=orders.length!==1
    return r.fulfill({json:{status:'ok',response:{type:'order',data:{statuses:[{filled:{totalSz:String(size),avgPx:'100',oid:123+orders.length}}]}}}})
   })
   await p.routeWebSocket('wss://api.hyperliquid.xyz/ws',ws=>ws.onMessage(()=>{}))
   const tap=loc=>loc[mobile?'tap':'click']()
   await p.route('**/vendor/klinecharts.min.js*',async r=>{const res=await r.fetch();const body=await res.text();await r.fulfill({response:res,body:body+';window.__charts=new WeakMap();{const k=window.klinecharts;window.klinecharts={...k,init:(el,...args)=>{const c=k.init(el,...args);window.__charts.set(el,c);return c}}}'})})
   await p.goto(origin)
   await tap(p.locator('#connect'));await tap((await walletChoice(p)))
   await p.waitForFunction(()=>document.querySelectorAll('#position-watch-list .position-watch-row').length===3)
   const bar=()=>p.locator('.pane.selected .quick-trade'),buy=()=>bar().locator('.quick-buy'),sell=()=>bar().locator('.quick-sell')
   const confirm=async()=>{await p.locator('.hub-confirm').waitFor();await tap(p.locator('.hub-confirm [data-modal-confirm]'));await p.waitForFunction(()=>!document.querySelector('.hub-confirm'))}
   const row=p.locator('#position-watch-list .position-watch-row[data-coin="xyz:SKHX"]'),pane=p.locator('.pane.selected')
   await p.waitForFunction(()=>document.querySelector('.pane.selected .position-tag .pt-size')?.textContent.includes('2 SKHX'))
   await p.waitForFunction(()=>!document.querySelector('.pane.selected .quick-reduce').disabled)
   await tap(bar().locator('.quick-reduce'));await confirm()
   await p.waitForFunction(()=>document.querySelector('.pane.selected .position-tag .pt-size')?.textContent.includes('1.5 SKHX'),{},{timeout:4000})
   assert.match(await row.locator('.position-watch-detail').innerText(),/1.5/)
   assert.match(await pane.locator('.position-price-badge').innerText(),/1.5 SKHX/)
   assert.match(await bar().locator('.quick-position-text').innerText(),/1.5/)
   await tap(bar().locator('.quick-close'));await confirm()
   await p.waitForFunction(()=>!document.querySelector('#position-watch-list .position-watch-row[data-coin="xyz:SKHX"]')&&!document.querySelector('.pane.selected .position-tag')&&!document.querySelector('.pane.selected .position-entry-line')&&!document.querySelector('.pane.selected .position-price-badge')&&document.querySelector('.pane.selected .quick-position').hidden,{},{timeout:4000})
   assert.equal(await p.locator('#position-watch-list .position-watch-row').count(),2)
   assert.equal(orders.length,2);assert.deepEqual(errors,[])
   console.log('PASS',mobile?'mobile':'desktop','partial IOC fill updates right list and chart, full close removes all position markers, other positions preserved')
   await p.close()
  }
 }finally{await b.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
