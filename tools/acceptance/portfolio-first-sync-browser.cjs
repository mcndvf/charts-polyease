const walletChoice=require('./login-wallet-choice.cjs')
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const {privateKeyToAccount,generatePrivateKey}=await import('viem/accounts'),signer=privateKeyToAccount(generatePrivateKey()),master=signer.address.toLowerCase(),sub='0x'+'2'.repeat(40)
 const {startAccounts}=await import('file://'+path.resolve('services/accounts/server.mjs')),{server,origin}=await startAccounts({port:0,database:':memory:',production:false})
 const browser=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
 const day=86400000,end=Math.floor(Date.now()/3600000)*3600000
 const real=process.env.PORTFOLIO_REAL_FIXTURE?JSON.parse(require('node:fs').readFileSync(process.env.PORTFOLIO_REAL_FIXTURE)):null
 const rawFor=q=>real[q.user===sub?1:0],remap=x=>JSON.parse(JSON.stringify(x).replaceAll(real[0].address,master).replaceAll(real[1].address,sub))
 try{
 for(const mobile of [false,true]){
 const started=Date.now()
 const p=await browser.newPage({viewport:mobile?{width:393,height:852}:{width:1440,height:900},isMobile:mobile,hasTouch:mobile,locale:'zh-CN'}),errors=[],calls=[]
 p.setDefaultTimeout(15000);p.on('pageerror',e=>{errors.push(e.message);console.log('PAGE ERROR',e.stack)});p.on('console',m=>{if(m.type()==='error')console.log('CONSOLE ERROR',m.text())});p.on('response',r=>{if(r.status()>=400)console.log('HTTP',r.status(),r.url())})
 await p.exposeFunction('fixtureSign',message=>signer.signMessage({message}))
 await p.addInitScript(({master})=>{localStorage.setItem('charts.locale.v1','zh-Hans');localStorage.setItem('charts.follow.onboarding.v1',JSON.stringify({dismissed:true}));window.ethereum={request:async({method,params})=>{if(method==='personal_sign')return window.fixtureSign(params[0]);if(['eth_accounts','eth_requestAccounts'].includes(method))return [master];throw Error('unexpected '+method)}}},{master})
 await p.route(origin+'/**',r=>{const u=new URL(r.request().url()),relative=u.pathname==='/'?'index.html':u.pathname.slice(1),file=path.resolve('public',relative);const fs=require('node:fs');if(r.request().method()==='GET'&&file.startsWith(path.resolve('public')+'/')&&fs.existsSync(file)&&fs.statSync(file).isFile())return r.fulfill({path:file,...(/\.(mjs|js)$/.test(file)?{contentType:'text/javascript'}:{})});return r.continue()})
 await p.route(/^https:\/\/api(?:-ui)?\.hyperliquid\.xyz\/info$/,r=>{
 const q=r.request().postDataJSON();calls.push(q);if(['portfolio','userNonFundingLedgerUpdates'].includes(q.type))console.log('READ',Date.now()-started,q.type,q.user===sub?'sub':'main')
 if(q.type==='subAccounts')return r.fulfill({json:[{master,subAccountUser:sub,name:'Desk'}]})
 if(q.type==='perpDexs')return r.fulfill({json:[null,...['xyz','flx','vntl','hyna','km','abcd','cash','para','mkts','io'].map(name=>({name}))]})
 if(q.type==='userAbstraction')return r.fulfill({json:'unifiedAccount'})
 if(q.type==='clearinghouseState')return r.fulfill({json:{marginSummary:{accountValue:'120'},assetPositions:!q.dex&&q.user===sub?[{position:{coin:'BTC',szi:'0.5',entryPx:'100',positionValue:'50.5',unrealizedPnl:'0.5',leverage:{type:'cross',value:5},marginUsed:'10',returnOnEquity:'0.05'}}]:[]}})
 if(q.type==='spotClearinghouseState')return r.fulfill({json:{balances:[{coin:'USDC',token:0,total:'120',hold:'0'}],tokenToAvailableAfterMaintenance:[[0,'120']]}})
 if(q.type==='portfolio'&&real)return r.fulfill({json:rawFor(q).raw})
 if(q.type==='portfolio'){const offset=q.user===sub?1200000:0,live=q.user===sub?12:0;return r.fulfill({json:[['day',1],['week',7],['month',30],['allTime',60]].map(([period,d])=>[period,{accountValueHistory:[[end-d*day+offset,'50'],[end+live,'60']],pnlHistory:[[end-d*day+offset,'0'],[end+live,'10']]}])})}
 if(q.type==='userNonFundingLedgerUpdates')return r.fulfill({json:real?remap(rawFor(q).ledger.filter(x=>x.time>=q.startTime&&x.time<=q.endTime)):[]})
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
 const opened=Date.now()
 await p.locator(mobile?'#mobile-hub':'#account-hub-open').click()
 await p.locator('#account-hub [data-tab=assets]').click()
 const panel=p.locator('.portfolio-panel')
 await panel.waitFor({state:'visible'})
 await p.waitForFunction(()=>/%/.test(document.querySelector('.portfolio-roi dd')?.textContent||''),{},{timeout:180000})
 const roi=await panel.locator('.portfolio-roi dd').innerText()
 assert.ok(calls.some(q=>q.type==='userNonFundingLedgerUpdates'&&q.user===master))
 assert.ok(calls.some(q=>q.type==='userNonFundingLedgerUpdates'&&q.user===sub))
 console.log('PASS FIRST SYNC',mobile?'mobile':'desktop',Date.now()-opened,'ms',roi)
 await panel.locator('.portfolio-head button').click()
 await p.locator('[data-portfolio-share=metric-roi]').check()
 assert.ok(await p.locator('#chart-share-confirm').isEnabled())
 assert.deepEqual(errors,[])
 await p.close()
 }
 }finally{await browser.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
