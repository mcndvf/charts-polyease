const walletChoice=require('./login-wallet-choice.cjs')
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const {privateKeyToAccount,generatePrivateKey}=await import('viem/accounts'),signer=privateKeyToAccount(generatePrivateKey()),master=signer.address.toLowerCase(),sub='0x'+'2'.repeat(40)
 const {startAccounts}=await import('file://'+path.resolve('services/accounts/server.mjs')),{server,origin}=await startAccounts({port:0,database:':memory:',production:false})
 const browser=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
 const day=86400000,end=Math.floor(Date.now()/3600000)*3600000
 try{
 for(const mobile of [false,true]){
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
 if(q.type==='clearinghouseState')return r.fulfill({json:{marginSummary:{accountValue:'120'},assetPositions:[]}})
 if(q.type==='spotClearinghouseState')return r.fulfill({json:{balances:[{coin:'USDC',token:0,total:'120',hold:'0'}],tokenToAvailableAfterMaintenance:[[0,'120']]}})
 if(q.type==='portfolio'){const offset=q.user===sub?1200000:0,live=q.user===sub?12:0;return r.fulfill({json:[['day',1],['week',7],['month',30],['allTime',60]].map(([period,d])=>[period,{accountValueHistory:[[end-d*day+offset,'50'],[end+live,'60']],pnlHistory:[[end-d*day+offset,'0'],[end+live,'10']]}])})}
 if(q.type==='userNonFundingLedgerUpdates')return r.fulfill({json:[]})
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
 await p.locator(mobile?'#mobile-hub':'#wallet-watch-assets').click()
 if(mobile)await p.locator('#account-hub [data-tab=assets]').click()
 const panel=p.locator('.portfolio-panel')
 await panel.waitFor({state:'visible'})
 await p.waitForFunction(()=>document.querySelector('.portfolio-panel')?.dataset.status==='ready'&&document.querySelectorAll('.portfolio-metrics dd')[2]?.textContent.includes('20'),{},{timeout:90000})
 assert.equal(await panel.locator('.portfolio-periods button[aria-pressed=true]').innerText(),'30d')
 assert.ok((await panel.locator('.portfolio-metrics dd').allTextContents()).join(' ').includes('120'));assert.ok((await panel.locator('.portfolio-coverage').innerText()).includes('近似值'))
 const count=calls.filter(q=>q.type==='portfolio'||q.type==='userNonFundingLedgerUpdates').length
 for(const label of ['24h','7d','30d','全部'])await panel.locator('.portfolio-periods').getByRole('button',{name:label,exact:true}).click()
 assert.equal(calls.filter(q=>q.type==='portfolio'||q.type==='userNonFundingLedgerUpdates').length,count)
 const sizes=mobile?[[320,568],[360,640],[390,844],[393,852],[430,932],[844,390],[852,393]]:[[1280,720],[1440,900],[1920,1080],[768,1024],[820,1180],[1180,820],[500,1024],[3440,1440],[3840,2160]]
 for(const [width,height] of sizes){
 await p.setViewportSize({width,height});await p.waitForTimeout(120)
 const geom=await panel.evaluate(e=>({width:e.clientWidth,scroll:e.scrollWidth,bodyWidth:e.closest('.hub-body').clientWidth,bodyScroll:e.closest('.hub-body').scrollWidth}))
 assert.ok(geom.scroll<=geom.width+2&&geom.bodyScroll<=geom.bodyWidth+2,JSON.stringify({width,height,geom}))
 assert.ok(await panel.locator('.portfolio-head button').isVisible())
 console.log('PASS viewport',width,height)
 }
 await panel.locator('.portfolio-head button').click()
 const share=p.locator('#chart-share-dialog');await share.waitFor({state:'visible'})
 const canvas=await p.locator('#chart-share-preview').evaluate(async e=>{await e.decode();return [e.naturalWidth,e.naturalHeight]})
 assert.deepEqual(canvas,[1600,900]);assert.ok(!(await p.locator('#chart-share-text').inputValue()).includes(master));assert.ok((await p.locator('#chart-share-text').inputValue()).includes('近似汇总'))
 await p.locator('[data-portfolio-share=amount]').check()
 assert.ok((await p.locator('#chart-share-text').inputValue()).includes('20'))
 await p.locator('[data-portfolio-share=amount]').uncheck()
 assert.ok(!(await p.locator('#chart-share-text').inputValue()).includes('USD'))
 await p.locator('#chart-share-cancel').click()
 assert.deepEqual(errors,[])
 await p.close()
 }
 }finally{await browser.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
