const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const {privateKeyToAccount,generatePrivateKey}=await import('viem/accounts'),signer=privateKeyToAccount(generatePrivateKey()),master=signer.address.toLowerCase(),sub='0x'+'2'.repeat(40),other='0x'+'3'.repeat(40)
 const {startAccounts}=await import('file://'+path.resolve('services/accounts/server.mjs')),{server,origin}=await startAccounts({port:0,database:':memory:',production:false})
 const b=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
 const hour=3600000,end=Math.floor(Date.now()/hour)*hour
 const fill=(coin,side,time,tid,px='101')=>({coin,side,time,tid,px,sz:'0.25',dir:side==='B'?'Open Long':'Close Long',closedPnl:'1.25',fee:'0.02',feeToken:'USDC'})
 try{
  for(const mobile of [true]){
   const p=await b.newPage({locale:'en-US',viewport:mobile?{width:390,height:844}:{width:1440,height:900},isMobile:mobile,hasTouch:mobile}),errors=[],calls=[],orders=[];let reduced=false,remaining=2,afterFill=false,staleRead=false,limitAllMids=false
   p.setDefaultTimeout(15000);p.on('pageerror',e=>{errors.push(e.message);console.log('PAGE ERROR',e.stack)})
   await p.exposeFunction('signFixture',message=>signer.signMessage({message}))
   await p.addInitScript(({master,agentKey})=>{localStorage.setItem('charts-v1',JSON.stringify({layout:4,watch:['xyz:SKHX','xyz:SOXS','flx:TEST','BTC'],panes:Array.from({length:4},(_,i)=>({coin:i%2?'xyz:SOXS':'xyz:SKHX',period:'1h',syncGroup:'none',indicators:[],drawingsByMarket:{}})),theme:'dark'}));sessionStorage.setItem('charts.exchange.agent.v1',JSON.stringify({master,key:agentKey,expiresAt:Date.now()+3600000}));window.ethereum={request:async({method,params})=>{if(method==='personal_sign')return window.signFixture(params[0]);if(['eth_accounts','eth_requestAccounts'].includes(method))return [master];throw Error('unexpected wallet method '+method)}}},{master,agentKey:generatePrivateKey()})
   await p.route(/https:\/\/api(?:-ui)?\.hyperliquid\.xyz\/info$/,async r=>{
    const q=r.request().postDataJSON();calls.push(q)
    if(q.type==='perpDexs')return r.fulfill({json:[null,{name:'xyz'},null,{name:'flx'}]})
    if(q.type==='spotMeta')return r.fulfill({json:{tokens:[{index:360,name:'USDH'}]}})
    if(q.type==='activeAssetData'){const max=reduced?['0','0']:q.user===sub?['2','2']:['1','0.4'];return r.fulfill({json:{user:q.user,coin:q.coin,markPx:'100',leverage:{type:'cross',value:5},maxTradeSzs:max,availableToTrade:reduced?['0','0']:['100','100']}})}
    if(q.type==='allMids'&&limitAllMids){await new Promise(resolve=>setTimeout(resolve,500));return r.fulfill({status:429,headers:{'Retry-After':'60'},body:'rate limited'})}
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
    const universe=(q.dex==='xyz'?['xyz:DEAD','xyz:SKHX','xyz:SOXS']:q.dex==='flx'?['flx:TEST']:['BTC','ETH',...Array.from({length:1200},(_,i)=>'TEST'+String(i).padStart(4,'0'))]).map(name=>({name,szDecimals:2,maxLeverage:20,...(name.endsWith(':DEAD')?{isDelisted:true}:{})}))
    if(q.type==='meta')return r.fulfill({json:{universe,collateralToken:q.dex==='flx'?360:0}})
    if(q.type==='spotMetaAndAssetCtxs')return r.fulfill({json:[{tokens:[{index:0,name:'USDC'},{index:1,name:'BTC'}],universe:[{name:'@10',tokens:[1,0]}]},[{coin:'@10',dayNtlVlm:'100'}]]});if(q.type==='metaAndAssetCtxs')return r.fulfill({json:[{universe},universe.map(()=>({dayNtlVlm:'100'}))]})
    if(q.type==='candleSnapshot'){const {coin,interval,endTime}=q.req,iv=({'1m':60000,'3m':180000,'5m':300000,'15m':900000,'30m':1800000,'1h':hour,'2h':2*hour,'4h':4*hour,'1d':24*hour})[interval]??hour,t0=Math.floor(endTime/iv)*iv-499*iv,px=coin==='xyz:NVDA'?149:101;return r.fulfill({json:Array.from({length:500},(_,i)=>({s:coin,i:interval,t:t0+i*iv,T:t0+(i+1)*iv-1,o:String(px+Math.sin(i/9)),h:String(px+3+Math.sin(i/9)),l:String(px-3+Math.sin(i/9)),c:String(px+Math.sin(i/9)+Math.cos(i/7)),v:String(10+i%70)}))})}
    return r.fulfill({json:[]})
   })
   // Fail closed: an accidental exchange action is never transmitted.
   await p.route(/https:\/\/api(?:-ui)?\.hyperliquid\.xyz\/exchange$/,async r=>{orders.push(r.request().postDataJSON());await r.abort()})
   await p.routeWebSocket('wss://api.hyperliquid.xyz/ws',ws=>ws.onMessage(()=>{}))
   const tap=loc=>loc[mobile?'tap':'click']()
   await p.route('**/vendor/klinecharts.min.js*',async r=>{const res=await r.fetch();const body=await res.text();await r.fulfill({response:res,body:body+';window.__charts=new WeakMap();window.__chartCounts={init:0,dispose:0};{const k=window.klinecharts;window.klinecharts={...k,init:(el,...args)=>{window.__chartCounts.init++;const c=k.init(el,...args);window.__charts.set(el,c);return c},dispose:(...args)=>{window.__chartCounts.dispose++;return k.dispose(...args)}}}'})})
   // The local source-mode server predates some imports in the workspace.
   // Exercise the exact released bundle, not the source-mode entry.
   const fs=require('node:fs')
   await p.route(origin+'/',async r=>{const html=fs.readFileSync(process.env.BENCH_HTML||'public/index.html','utf8');await r.fulfill({contentType:'text/html',body:html})})
   await p.route(origin+'/workspace.bundle.js?*',async r=>r.fulfill({contentType:'text/javascript',path:path.resolve(process.env.BENCH_BUNDLE||'public/workspace.bundle.js')}))
   await p.goto(origin)
   await p.waitForFunction(()=>document.querySelectorAll('.pane').length===4)
   await p.waitForFunction(()=>window.__charts?.get(document.querySelector('.pane.selected .canvas'))?.getDataList().length>=100,{},{timeout:25000})
   const client=await p.context().newCDPSession(p);await client.send('Emulation.setCPUThrottlingRate',{rate:4})
   // Measure handler start to first paint opportunity; sample actual chart readiness separately.
   await p.evaluate(()=>{window.__benchStart=0;window.__benchPaint=0;for(const type of ['click','change','input'])document.addEventListener(type,e=>{if(e.target.closest('#periods button,.mobile-pane-preview,.pane-focus,#mobile-multi-next,#mobile-multi-prev,#mobile-multi-back,#chart-tabs button,.market-choose,#confirm,#symbol-search,.market-picker input')){window.__benchStart=performance.now();window.__benchPaint=0;requestAnimationFrame(()=>requestAnimationFrame(()=>window.__benchPaint=performance.now()))}},true)})
   const counts=()=>p.evaluate(()=>({...window.__chartCounts}))
   const ready=()=>p.waitForFunction(()=>window.__charts?.get(document.querySelector('.pane.selected .canvas'))?.getDataList().length>=100,{},{timeout:25000})
   const measure=async(label,action,check)=>{await p.waitForTimeout(250);const before=await counts(),historyBefore=calls.filter(q=>q.type==='candleSnapshot').length;await p.evaluate(()=>{window.__benchStart=0;window.__benchPaint=0});await action();await p.waitForFunction(()=>window.__benchPaint>0);if(check)await check();const result=await p.evaluate(()=>({ms:window.__benchPaint-window.__benchStart,readyMs:performance.now()-window.__benchStart,counts:{...window.__chartCounts},panes:[...document.querySelectorAll('.pane')].map(e=>e.querySelector('.pane-period')?.value),active:document.querySelector('.pane.selected')?.dataset.paneIndex}));console.log(JSON.stringify({label,ms:Math.round(result.ms),readyMs:Math.round(result.readyMs),init:result.counts.init-before.init,dispose:result.counts.dispose-before.dispose,history:calls.filter(q=>q.type==='candleSnapshot').length-historyBefore,panes:result.panes,active:result.active}));return result}
   // Wait for the populated synthetic market catalogue, then use the actual touch entry.
   await p.waitForFunction(()=>document.querySelector('#symbol').options.length>=1200,{}, {timeout:30000})
   await measure('search-open',()=>tap(p.locator('#symbol-search')),()=>p.locator('.market-choose').first().waitFor())
   const initialRows=await p.locator('.market-choose').count();console.log('SEARCH_INITIAL_DOM_ROWS',initialRows)
   if(process.env.EXPECT_OPTIMIZED){assert.equal(initialRows,40);await p.locator('.market-results').evaluate(e=>{e.scrollTop=e.scrollHeight});await p.waitForFunction(()=>document.querySelectorAll('.market-choose').length>40);console.log('SEARCH_SCROLL_NEXT_BATCH',await p.locator('.market-choose').count())}
   await measure('search-exact',()=>p.locator('.market-picker input').fill('TEST1199'),()=>p.locator('.market-choose[data-market-coin="TEST1199"]').waitFor())
   console.log('SEARCH_EXACT_MATCH',await p.locator('.market-choose[data-market-coin="TEST1199"]').count())
   await p.evaluate(()=>{window.__searchUnchanged=[...document.querySelectorAll('.pane')].map(e=>window.__charts.get(e.querySelector('.canvas')))})
   await measure('search-select',()=>tap(p.locator('.market-choose[data-market-coin="TEST1199"]')),async()=>{await p.waitForFunction(()=>JSON.parse(localStorage.getItem('charts-v1')).panes[0].coin==='TEST1199');await ready()})
   if(process.env.EXPECT_OPTIMIZED)assert.ok(await p.evaluate(()=>[...document.querySelectorAll('.pane')].slice(1).every((e,i)=>window.__charts.get(e.querySelector('.canvas'))===window.__searchUnchanged[i+1])))
   // Default mobile overview uses preview cards. A tab layout is also supported.
   if(await p.locator('.mobile-pane-preview:visible').count()){await measure('focus',()=>tap(p.locator('.mobile-pane-preview:visible').first()),ready)}
   else if(await p.locator('.pane.selected .pane-focus').isVisible()){await measure('focus',()=>tap(p.locator('.pane.selected .pane-focus')),ready)}
   await p.evaluate(()=>{window.__unchanged=[...document.querySelectorAll('.pane')].map(e=>window.__charts.get(e.querySelector('.canvas')))})
   for(const period of ['4h','1h','4h'])await measure('period-'+period,()=>tap(p.locator('#periods [data-period="'+period+'"]')),ready)
   const preserved=await p.evaluate(()=>[...document.querySelectorAll('.pane')].slice(1).every((e,i)=>window.__charts.get(e.querySelector('.canvas'))===window.__unchanged[i+1]))
   console.log('UNCHANGED_PANES_PRESERVED',preserved)
   if(process.env.EXPECT_OPTIMIZED)assert.ok(preserved)
   if(await p.locator('#mobile-multi-next').isVisible())await measure('next',()=>tap(p.locator('#mobile-multi-next')),ready)
   if(await p.locator('#mobile-multi-prev').isVisible())await measure('prev',()=>tap(p.locator('#mobile-multi-prev')),ready)
   if(await p.locator('#mobile-multi-back').isVisible())await measure('overview',()=>tap(p.locator('#mobile-multi-back')),()=>p.locator('.mobile-pane-preview:visible').first().waitFor())
   assert.deepEqual(errors,[]);assert.equal(orders.length,0)
   await p.close()
  }
 }finally{await b.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
