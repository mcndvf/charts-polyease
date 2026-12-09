const walletChoice=require('./login-wallet-choice.cjs')
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const {privateKeyToAccount,generatePrivateKey}=await import('viem/accounts'),signer=privateKeyToAccount(generatePrivateKey()),master=signer.address.toLowerCase(),sub='0x'+'2'.repeat(40)
 const {startAccounts}=await import('file://'+path.resolve('services/accounts/server.mjs')),{server,origin}=await startAccounts({port:0,database:':memory:',production:false})
 const browser=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
 const day=86400000,end=Math.floor(Date.now()/3600000)*3600000
 try{
 for(const mobile of [true]){
 const p=await browser.newPage({viewport:mobile?{width:393,height:852}:{width:1440,height:900},isMobile:mobile,hasTouch:mobile,locale:'zh-CN'}),errors=[],calls=[]
 p.setDefaultTimeout(15000);p.on('pageerror',e=>{errors.push(e.message);console.log('PAGE ERROR',e.stack)});p.on('console',m=>{if(m.type()==='error')console.log('CONSOLE ERROR',m.text())});p.on('response',r=>{if(r.status()>=400)console.log('HTTP',r.status(),r.url())})
 await p.exposeFunction('fixtureSign',message=>signer.signMessage({message}))
 await p.addInitScript(({master})=>{localStorage.setItem('charts.locale.v1','zh-Hans');localStorage.setItem('charts.follow.onboarding.v1',JSON.stringify({dismissed:true}));window.ethereum={request:async({method,params})=>{if(method==='personal_sign')return window.fixtureSign(params[0]);if(['eth_accounts','eth_requestAccounts'].includes(method))return [master];throw Error('unexpected '+method)}}},{master})
 await p.route(origin+'/**',r=>{const u=new URL(r.request().url()),relative=u.pathname==='/'?'index.html':u.pathname.slice(1),file=path.resolve('public',relative);const fs=require('node:fs');if(r.request().method()==='GET'&&file.startsWith(path.resolve('public')+'/')&&fs.existsSync(file)&&fs.statSync(file).isFile())return r.fulfill({path:file,...(/\.(mjs|js)$/.test(file)?{contentType:'text/javascript'}:{})});return r.continue()})
 await p.route(/^https:\/\/api(?:-ui)?\.hyperliquid\.xyz\/info$/,r=>{
 const q=r.request().postDataJSON();calls.push(q)
 if(q.type==='subAccounts')return r.fulfill({json:[{master,subAccountUser:sub,name:'Desk'}]})
 if(q.type==='perpDexs')return r.fulfill({json:[null,{name:'xyz'}]})
 if(q.type==='userAbstraction')return r.fulfill({json:'unifiedAccount'})
 if(q.type==='clearinghouseState')return r.fulfill({json:{marginSummary:{accountValue:'120'},assetPositions:!q.dex&&q.user===sub?[{position:{coin:'BTC',szi:'0.5',entryPx:'100',positionValue:'50.5',unrealizedPnl:'0.5',leverage:{type:'cross',value:5},marginUsed:'10',returnOnEquity:'0.05'}}]:[]}})
 if(q.type==='spotClearinghouseState')return r.fulfill({json:{balances:[{coin:'USDC',token:0,total:'120',hold:'0'}],tokenToAvailableAfterMaintenance:[[0,'120']]}})
 if(q.type==='portfolio'){const offset=q.user===sub?1200000:0,live=q.user===sub?12:0;return r.fulfill({json:[['day',1],['week',7],['month',30],['allTime',60]].map(([period,d])=>[period,{accountValueHistory:[[end-d*day+offset,'50'],[end+live,'60']],pnlHistory:[[end-d*day+offset,'0'],[end+live,'10']]}])})}
 if(q.type==='userNonFundingLedgerUpdates')return r.fulfill({json:[]})
 if(q.type==='allMids')return r.fulfill({json:{BTC:'101'}})
 if(q.type==='activeAssetData')return r.fulfill({json:{user:q.user,coin:q.coin,markPx:'101',leverage:{type:'cross',value:5},maxTradeSzs:['2','2'],availableToTrade:['100','100']}})
 if(q.type==='maxBuilderFee')return r.fulfill({json:100})
 if(q.type==='referral')return r.fulfill({json:{referredBy:null,cumVlm:'0'}})
 if(q.type==='userRole')return r.fulfill({json:{role:'user'}})
 if(q.type==='meta')return r.fulfill({json:{universe:(q.dex?['xyz:NVDA']:['BTC','ETH','SOL','HYPE']).map(name=>({name,szDecimals:4}))}})
 if(q.type==='spotMetaAndAssetCtxs')return r.fulfill({json:[{tokens:[],universe:[]},[]]})
 if(q.type==='metaAndAssetCtxs'){const names=q.dex?['xyz:NVDA']:['BTC','ETH','SOL','HYPE'];return r.fulfill({json:[{universe:names.map(name=>({name,szDecimals:4}))},names.map(()=>({dayNtlVlm:'100',prevDayPx:'100',markPx:'101'}))]})}
 if(q.type==='candleSnapshot'){const {coin,interval,endTime}=q.req,iv=({'1m':60000,'5m':300000,'15m':900000,'1h':3600000,'4h':14400000,'1d':86400000})[interval]??3600000,t=Math.floor(endTime/iv)*iv;return r.fulfill({json:Array.from({length:30},(_,i)=>({s:coin,i:interval,t:t-(30-i)*iv,T:t-(29-i)*iv-1,o:'100',h:'102',l:'99',c:'101',v:'1',n:1}))})}
 return r.fulfill({json:[]})
 })
 await p.routeWebSocket(/^wss:\/\/api(?:-ui)?\.hyperliquid\.xyz\/ws$/,ws=>ws.onMessage(()=>{}))
 await p.route(/^https:\/\/api(?:-ui)?\.hyperliquid\.xyz\/exchange$/,r=>r.abort())
 await p.goto(origin+'/?app-lang=zh-Hans')
 await p.locator('#account-hub').waitFor({state:'attached'}).catch(async e=>{console.log('PAGE',p.url(),(await p.content()).slice(0,1500));throw e})
 await p.locator('#connect').click();await (await walletChoice(p)).click()
 await p.waitForFunction(()=>document.querySelector('#connect')?.dataset.wallet==='true',{},{timeout:30000})
 const hub=p.locator('#account-hub'),main=p.locator('#view-chart main')
 const chartState=()=>p.locator('#charts .pane').evaluateAll(nodes=>nodes.map(e=>({id:e.id,selected:e.classList.contains('selected'),header:e.querySelector('.paneHead')?.textContent})))
 await p.waitForFunction(()=>document.querySelectorAll('#position-watch-list .position-watch-row').length===1,{},{timeout:90000})

 await p.locator('#mobile-hub').click();
 await hub.locator('.hub-position-row').waitFor({state:'visible'});
 const cdp=await p.context().newCDPSession(p)
 const body=hub.locator('.hub-body')
 await body.evaluate(e=>{e.scrollTop=0})
 if(process.env.PULL_REFRESH_ASSETS_ONLY!=='1'){
 const pos=await body.evaluate(e=>{
  const r=e.getBoundingClientRect();
  for(let y=Math.ceil(r.top+10);y<Math.min(r.bottom-100,r.top+200);y+=8)
   for(let x=Math.ceil(r.left+12);x<r.right-12;x+=12){
    const t=document.elementFromPoint(x,y)
    if(t&&e.contains(t)&&!t.closest('input,textarea,select,button,a,form:not([method="dialog" i]),label,summary,canvas,[contenteditable],.hub-preview-details,.hub-journal,.portfolio-history-chart'))return {x,y}
   }
  throw Error('no safe pull target')
 })
 console.log('PULL TARGET',pos,await p.evaluate(({x,y})=>({tag:document.elementFromPoint(x,y)?.outerHTML.slice(0,250),coarse:matchMedia('(any-pointer: coarse)').matches,body:document.querySelector('.hub-body')?.scrollTop,scroll:document.scrollingElement.scrollTop}),pos))
 await p.evaluate(()=>{window.__pullEvents=[];for(const name of ['touchstart','touchmove','touchend','touchcancel'])document.addEventListener(name,e=>{window.__pullEvents.push([name,e.cancelable,e.defaultPrevented,e.target?.className,document.querySelector('.pull-refresh-status')?.textContent])},{passive:true})})
 const beforeCalls=calls.length
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[pos]})
 for(let i=1;i<=10;i++){await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:pos.x,y:pos.y+i*10}]});await p.waitForTimeout(20)}
 await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
 await p.waitForFunction(()=>document.querySelector('.pull-refresh-status')?.textContent.includes('完成'),{},{timeout:7000}).catch(async e=>{console.log('PULL DEBUG',await p.evaluate(()=>({events:window.__pullEvents,badge:document.querySelector('.pull-refresh-status')?.textContent})),calls.slice(beforeCalls));throw e})
 assert.ok(calls.slice(beforeCalls).some(q=>['clearinghouseState','spotClearinghouseState'].includes(q.type)),JSON.stringify(calls.slice(beforeCalls)))
 assert.equal(await hub.locator('.hub-position-row').count(),1)
 assert.deepEqual(errors,[])
 console.log('PASS Chromium mobile native touch: account overview refresh, retained position, real fixture API request, no runtime error')
 }else{
 await hub.locator('button[data-tab="assets"]').click()
 const panel=hub.locator('.portfolio-panel')
 await p.waitForFunction(()=>{const e=document.querySelector('.portfolio-panel');return e?.dataset.status==='ready'&&e.querySelector('.portfolio-roi dd')?.textContent.includes('%')},{},{timeout:90000})
 await panel.locator('.portfolio-periods button').filter({hasText:'7天'}).click()
 await p.waitForFunction(()=>document.querySelector('.portfolio-pnl dt')?.textContent.includes('7天'))
 await p.waitForTimeout(1900)
 const assetsBefore=await panel.locator('.portfolio-metrics').innerText(),portfolioReads=calls.filter(q=>['portfolio','userNonFundingLedgerUpdates'].includes(q.type)).length
 const assetPos=await panel.locator('.portfolio-head h3').evaluate(e=>{const r=e.getBoundingClientRect();return {x:r.left+12,y:r.top+r.height/2}})
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[assetPos]})
 for(let i=1;i<=10;i++){await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:assetPos.x,y:assetPos.y+i*10}]});await p.waitForTimeout(20)}
 await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
 await p.waitForFunction(()=>document.querySelector('.pull-refresh-status')?.textContent.includes('完成'),{},{timeout:7000}).catch(async e=>{console.log('PORTFOLIO PULL DEBUG',await p.evaluate(()=>({events:window.__pullEvents?.slice(-20),badge:document.querySelector('.pull-refresh-status')?.textContent})));throw e})
 assert.equal(await panel.locator('.portfolio-metrics').innerText(),assetsBefore)
 assert.equal(calls.filter(q=>['portfolio','userNonFundingLedgerUpdates'].includes(q.type)).length,portfolioReads)
 assert.deepEqual(errors,[])
 console.log('PASS Chromium mobile native touch: verified asset history refresh, retained period and metrics, no redundant portfolio or ledger read')
 }
 await p.close()
 }
 }finally{await browser.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
