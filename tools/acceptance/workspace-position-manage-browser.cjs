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
   await p.route(origin+'/**',r=>{const u=new URL(r.request().url()),relative=u.pathname==='/'?'index.html':u.pathname.slice(1),file=path.resolve('public',relative);const fs=require('node:fs');if(r.request().method()==='GET'&&file.startsWith(path.resolve('public')+'/')&&fs.existsSync(file)&&fs.statSync(file).isFile())return r.fulfill({path:file,...(/\.(mjs|js)$/.test(file)?{contentType:'text/javascript'}:{})});return r.continue()})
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
     return r.fulfill({json:{marginSummary:{accountValue:'1000'},assetPositions:q.user===master&&q.dex==='xyz'?[pos('xyz:SKHX','1','1')]:q.user===sub?(q.dex==='xyz'?[...(remaining?[pos('xyz:SKHX',String(remaining),'3.13')]:[]),pos('xyz:SOXS','-2','5')]:q.dex==='flx'?[pos('flx:TEST','1','2')]:[]):[]}})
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
   await p.goto(origin+'/?app-lang=en')
   await tap(p.locator('#connect'));await p.locator('#connection-dialog').waitFor({state:'visible'});await tap((await walletChoice(p)))
   await p.waitForFunction(()=>document.querySelectorAll('#position-watch-list .position-watch-row').length===4)
   const pane=p.locator('.pane.selected'),manage=pane.locator('.pt-manage'),hub=p.locator('#account-hub')
   await manage.waitFor()
   await tap(manage)
   await hub.waitFor()
   assert.match(await hub.locator('.hub-body > h3').innerText(),/Manage position · xyz:SKHX/)
   const rows=hub.locator('[data-position-account]')
   assert.equal(await rows.count(),2)
   assert.match(await rows.first().innerText(),/Main account/)
   assert.match(await rows.nth(1).innerText(),/Swing desk/)
   assert.equal(await rows.locator('.hub-managed-position').count(),2);assert.equal(await hub.getAttribute('data-mode'),'position');assert.ok(await hub.evaluate(e=>e.matches(':modal')))
   assert.ok(!(await hub.innerText()).includes('xyz:SOXS'))
   await tap(hub.locator('[data-position-account="'+sub+'"]').locator('.hub-managed-actions button').nth(1))
   await p.locator('.hub-ask').waitFor()
   await tap(p.locator('.hub-ask .hub-actions button[type=button]'))
   await p.waitForFunction(()=>!document.querySelector('.hub-ask'))
   await tap(hub.locator('[data-position-account="'+master+'"]').locator('.hub-managed-heading button'))
   await p.locator('.hub-ask').waitFor()
   await tap(p.locator('.hub-ask .hub-actions button[type=button]'))
   await p.waitForFunction(()=>!document.querySelector('.hub-ask'))
   await tap(hub.locator('.hub-close'))
   await p.waitForFunction(()=>!document.querySelector('#account-hub').open)
   await tap(manage);await hub.waitFor()
   assert.equal(await hub.locator('[data-position-account]').count(),2)
   await tap(hub.locator('.hub-all-positions'));assert.equal(await hub.getAttribute('data-mode'),'full')
   assert.ok((await hub.innerText()).includes('xyz:SOXS'))
   assert.equal(orders.length,0);assert.deepEqual(errors,[])
   console.log('PASS',mobile?'mobile':'desktop','actual manage click, current market, separate main/sub accounts, close and TP/SL actions, normal overview, no order sent')
   await p.close()
  }
 }finally{await b.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
