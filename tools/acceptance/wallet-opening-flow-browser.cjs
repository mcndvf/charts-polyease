const walletChoice=require('./login-wallet-choice.cjs')
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core')
const assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const {startAccounts}=await import('file://'+path.resolve('services/accounts/server.mjs'))
 const {buildWalletOpeningLink,WALLET_OPENING_RESUME_KEY}=await import('file://'+path.resolve('public/deeplink.mjs'))
 const {server,origin}=await startAccounts({port:0,database:':memory:',production:false})
 const browser=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
 const master='0x'+'a'.repeat(40),leader='0x'+'b'.repeat(40),time=Date.now()-60000
 const google={username:'fixture@example.test',binding:'google-fixture',authType:'google',address:null}
 const wallet={username:master,binding:'wallet-fixture',authType:'wallet',address:master}
 const linked={...google,address:master,binding:'linked-fixture'}
 const json=(r,data,status=200)=>r.fulfill({status,json:data})
 const order=buildWalletOpeningLink({wallet:leader,coin:'BTC',side:'short',time,base:origin+'/'})
 try{
  for(const mobile of [false,true])for(const scenario of (process.env.SCENARIO?[process.env.SCENARIO]:['wallet','guest','google','google-return'])){
   const p=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1440,height:900},isMobile:mobile,hasTouch:mobile,locale:'zh-CN'})
   p.setDefaultTimeout(12000)
   let identity=scenario==='wallet'?wallet:scenario==='google'?google:null,orders=0,signs=0
   const errors=[],authCalls=[]
   p.on('pageerror',e=>{errors.push(e.message);console.error('PAGE ERROR',e.stack)})
   await p.addInitScript(({master})=>{
    localStorage.setItem('charts.locale.v1','zh-Hans')
    window.ethereum={request:async({method})=>{if(['eth_requestAccounts','eth_accounts'].includes(method))return [master];if(method==='personal_sign'){window.fixtureSignCount=(window.fixtureSignCount??0)+1;return '0xfixture'};throw Error('Unexpected wallet method '+method)},on(){},removeListener(){}}
   },{master})
   await p.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort())
   await p.route(u=>u.origin===origin&&u.pathname==='/',r=>r.fulfill({path:path.resolve('public/index.html'),contentType:'text/html'}))
   await p.route('**/account/api/**',async r=>{
    const name=new URL(r.request().url()).pathname.split('/').at(-1)
    if(name==='session')return json(r,identity??{error:'sign_in_required'},identity?200:401)
    if(name==='wallet-config')return json(r,{chainIds:[137],googleEnabled:true,walletConnectProjectId:null})
    if(name==='wallet-challenge'||name==='wallet-link-challenge'){authCalls.push(name);return json(r,{message:'Fixture identity only'})}
    if(name==='wallet-verify'||name==='wallet-link-verify'){authCalls.push(name);identity=name==='wallet-link-verify'?linked:wallet;return json(r,identity)}
    if(name==='google-start'){authCalls.push(name);identity=google;return r.fulfill({contentType:'text/html',body:'<!doctype html><meta http-equiv="refresh" content="0;url=/">Google callback fixture'})}
    if(name==='migration'||name==='workspace')return json(r,{revision:0,workspace:null})
    return json(r,{ok:true})
   })
   await p.route(/https:\/\/api(?:-ui)?\.hyperliquid\.xyz\/exchange$/,async r=>{orders++;await r.abort()})
   await p.route(/https:\/\/api(?:-ui)?\.hyperliquid\.xyz\/info$/,async r=>{
    const q=r.request().postDataJSON(),universe=[{name:'BTC',szDecimals:2,maxLeverage:20},{name:'ETH',szDecimals:2,maxLeverage:20}]
    if(q.type==='meta')return json(r,{universe})
    if(q.type==='metaAndAssetCtxs')return json(r,[{universe},universe.map(()=>({dayNtlVlm:'100'}))])
    if(q.type==='perpDexs')return json(r,[null])
    if(q.type==='allPerpMetas')return json(r,[{universe}])
    if(q.type==='spotMeta')return json(r,{tokens:[{index:0,name:'USDC'}],universe:[]})
    if(q.type==='spotMetaAndAssetCtxs')return json(r,[{tokens:[],universe:[]},[]])
    if(q.type==='allMids')return json(r,{BTC:'101',ETH:'200'})
    if(q.type==='userFillsByTime'&&q.user===leader)return json(r,[{coin:'BTC',side:'A',dir:'Open Short',time,startPosition:'0',px:'100',sz:'1',tid:1}])
    if(q.type==='activeAssetData')return json(r,{user:q.user,coin:q.coin,markPx:'101',leverage:{type:'cross',value:2},maxTradeSzs:['10','10'],availableToTrade:['1000','1000']})
    if(q.type==='clearinghouseState')return json(r,{marginSummary:{accountValue:'1000',totalMarginUsed:'0',totalNtlPos:'0',totalRawUsd:'1000'},withdrawable:'1000',assetPositions:[]})
    if(q.type==='spotClearinghouseState')return json(r,{balances:[{coin:'USDC',total:'1000',hold:'0'}]})
    if(q.type==='userRole')return json(r,{role:'user'})
    if(q.type==='userAbstraction')return json(r,'unifiedAccount')
    if(q.type==='maxBuilderFee')return json(r,0)
    if(q.type==='candleSnapshot'){
     const {coin,interval,endTime}=q.req,iv=300000,t=Math.floor(endTime/iv)*iv
     return json(r,Array.from({length:80},(_,i)=>({s:coin,i:interval,t:t-(80-i)*iv,T:t-(79-i)*iv-1,o:'100',h:'104',l:'98',c:'101',v:'10'})))
    }
    return json(r,[])
   })
   await p.routeWebSocket(/wss:\/\/api(?:-ui)?\.hyperliquid\.xyz\/ws/,ws=>ws.onMessage(()=>{}))
   const click=async loc=>mobile?loc.tap():loc.click()
   await p.goto(order)
   const ticket=p.locator('#account-hub.hub-opening[open]')
   await ticket.waitFor()
   assert.match(await ticket.innerText(),/BTC.*卖出 \/ 做空/s)
   await p.waitForFunction(()=>document.querySelector('.hub-opening-quotes')?.textContent.includes('100'))
   if(scenario==='guest'||scenario==='google'||scenario==='google-return'){
    const label=scenario==='google'?'关联钱包并继续':'连接钱包并继续'
    await click(ticket.getByRole('button',{name:label,exact:true}))
    const auth=p.locator('#connection-dialog[open]');await auth.waitFor()
    assert.match(await auth.innerText(),/BTC.*卖出 \/ 做空/s)
    if(scenario==='google-return'){
     await click(auth.getByRole('button',{name:'使用 Google 账号登录',exact:true}))
     try{await ticket.waitFor()}catch(e){console.log('GOOGLE RETURN DIAG',p.url(),authCalls,errors,await p.evaluate(k=>({saved:sessionStorage.getItem(k),status:document.querySelector('#status')?.textContent,connect:document.querySelector('#connect')?.dataset.authenticated,bar:document.querySelector('#deeplink-bar')?.innerText,hub:document.querySelector('#account-hub')?.innerText}),WALLET_OPENING_RESUME_KEY));throw e}
     assert.match(await ticket.innerText(),/Google 账户已登录/)
     await click(ticket.getByRole('button',{name:'关联钱包并继续',exact:true}))
     await auth.waitFor()
    }
    await (await walletChoice(auth)).waitFor()
    await click((await walletChoice(auth)))
    await ticket.waitFor()
    assert.ok(authCalls.includes(scenario==='guest'?'wallet-verify':'wallet-link-verify'))
   }
   const amount=ticket.locator('.hub-order-amount input')
   await amount.waitFor();await p.waitForFunction(()=>!document.querySelector('.hub-order-amount input')?.disabled)
   assert.equal(await amount.inputValue(),'')
   assert.equal(await ticket.locator('button.buy').count(),0)
   assert.equal(await ticket.locator('.hub-opening-advanced').evaluate(e=>e.open),false)
   assert.match(await ticket.locator('.hub-opening-account').innerText(),/0xaaaa…aaaa/)
   assert.equal(await ticket.locator('.hub-opening-action button').isDisabled(),true)
   assert.equal(await p.locator('#deeplink-bar').isVisible(),false)
   const rect=await ticket.boundingBox()
   if(mobile){assert.ok(rect.height>=p.viewportSize().height-2);assert.equal(await p.locator('#mobile-dock').isVisible(),false)}
   else{assert.ok(rect.height<p.viewportSize().height-100);assert.ok(await p.locator('#charts').isVisible())}
   await amount.fill('25')
   await click(ticket.getByRole('button',{name:'预览做空订单',exact:true}))
   await p.locator('.hub-confirm').waitFor()
   assert.match(await p.locator('.hub-confirm').innerText(),/BTC.*卖出 \/ 做空/s)
   assert.equal(orders,0)
   await click(p.locator('.hub-confirm [data-modal-cancel]'))
   await p.waitForFunction(()=>!document.querySelector('.hub-confirm'))
   assert.equal(orders,0)
   assert.equal(await p.evaluate(k=>sessionStorage.getItem(k),WALLET_OPENING_RESUME_KEY),null)
   await click(ticket.locator('.hub-close'))
   await p.waitForFunction(()=>!document.querySelector('#account-hub').open&&!location.search.includes('wallet_open'))
   assert.deepEqual(errors,[])
   console.log('PASS',mobile?'mobile':'desktop',scenario,'direction, quote, identity continuation, blank amount, confirmation and cancellation')
   await p.close()
  }
 }finally{await browser.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
