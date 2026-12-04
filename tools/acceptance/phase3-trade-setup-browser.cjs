const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs')
;(async()=>{
 const {generatePrivateKey,privateKeyToAccount}=await import('viem/accounts')
 const {startAccounts}=await import('file://'+path.resolve('services/accounts/server.mjs')),{server,origin}=await startAccounts({port:0,database:':memory:',production:false})
 const browser=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
 try{for(const mobile of [false,true]){
  const fixtureSigner=privateKeyToAccount(generatePrivateKey()),master=fixtureSigner.address.toLowerCase(),builder='0x'+'b'.repeat(40),referrer='0x'+'c'.repeat(40),identity={username:master,binding:'fixture',authType:'wallet',address:master}
  const p=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1440,height:900},isMobile:mobile,hasTouch:mobile,locale:'en-US'})
  p.setDefaultTimeout(15000)
  let agents=[],max=0,referred=false,actions=[],writes=0;const errors=[]
  p.on('pageerror',e=>{errors.push(e.message);console.log('PAGE ERROR',e.stack)})
  await p.exposeFunction('fixtureTypedSign',data=>fixtureSigner.signTypedData(data))
  await p.addInitScript(({master})=>{
   localStorage.setItem('charts.locale.v1','en');window.SharedWorker=undefined
   window.ethereum={request:async({method,params})=>{
    if(['eth_accounts','eth_requestAccounts'].includes(method))return [master]
    if(method==='eth_chainId')return '0x89'
    if(method==='eth_signTypedData_v4'){
     const data=JSON.parse(params[1]);delete data.types.EIP712Domain
     // Only the referral path verifies the fixture signature locally.
     if(data.primaryType==='Agent')return window.fixtureTypedSign(data)
     return '0x'+'1'.repeat(64)+'2'.repeat(64)+'1b'
    }
    throw Error('Unexpected wallet method '+method)
   },on(){},removeListener(){}}
  },{master})
  await p.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort())
  await p.route(u=>u.origin===origin&&u.pathname==='/',r=>r.fulfill({contentType:'text/html',body:fs.readFileSync('public/index.html','utf8').replace(/(<meta name="hl-builder" content=")[^"]+/, '$1'+builder+':10')}))
  await p.route('**/account/api/**',async r=>{
   const q=new URL(r.request().url()).pathname.split('/').at(-1)
   if(q==='session')return r.fulfill({json:identity})
   if(q==='wallet-config')return r.fulfill({json:{chainIds:[137],googleEnabled:true}})
   if(q==='migration'||q==='workspace')return r.fulfill({json:{revision:0,workspace:null}})
   if(q==='v3-rules'||q==='v3-enable'||q==='v3-external'){
    if(r.request().method()==='POST')writes++
    return r.fulfill({json:{rules:[],events:[],lists:[],monitoringAvailable:true,realtimeAvailable:false,telegram:{locale:'en'}}})
   }
   return r.fulfill({json:{ok:true}})
  })
  await p.route(/https:\/\/api(?:-ui)?\.hyperliquid\.xyz\/exchange$/,async r=>{
   const action=r.request().postDataJSON().action;actions.push(action)
   if(action.type==='approveAgent'){const match=/^charts\.polyease valid_until (\d+)$/.exec(action.agentName);assert.ok(match);agents=[{name:'charts.polyease',address:action.agentAddress,validUntil:Number(match[1])}]}
   else if(action.type==='approveBuilderFee'){assert.equal(action.builder,builder);assert.equal(action.maxFeeRate,'0.01%');max=10}
   else if(action.type==='setReferrer'){assert.equal(action.code,'CHATS');referred=true}
   else{await r.abort();throw Error('Unexpected exchange action '+action.type)}
   return r.fulfill({json:{status:'ok',response:{type:'default'}}})
  })
  await p.route(/https:\/\/api(?:-ui)?\.hyperliquid\.xyz\/info$/,async r=>{
   const q=r.request().postDataJSON(),universe=[{name:'BTC',szDecimals:2,maxLeverage:20}],json=x=>r.fulfill({json:x})
   if(q.type==='extraAgents')return json(agents)
   if(q.type==='maxBuilderFee')return json(max)
   if(q.type==='referral')return json({referredBy:referred?{code:'CHATS',referrer}:null,cumVlm:'0'})
   if(q.type==='userRole')return json({role:'user'})
   if(q.type==='clearinghouseState')return json({marginSummary:{accountValue:'1000',totalMarginUsed:'50',totalNtlPos:'100',totalRawUsd:'1000'},withdrawable:'950',assetPositions:q.user===master?[{type:'oneWay',position:{coin:'BTC',szi:'1',entryPx:'100',positionValue:'101',unrealizedPnl:'1',returnOnEquity:'0.02',liquidationPx:'55',marginUsed:'50',leverage:{type:'cross',value:2}}}]:[]})
   if(q.type==='userAbstraction')return json('unifiedAccount')
   if(q.type==='spotClearinghouseState')return json({balances:[{coin:'USDC',total:'1000',hold:'0'}]})
   if(q.type==='meta')return json({universe})
   if(q.type==='metaAndAssetCtxs')return json([{universe},[{dayNtlVlm:'100'}]])
   if(q.type==='allPerpMetas')return json([{universe}])
   if(q.type==='perpDexs')return json([null])
   if(q.type==='spotMeta')return json({tokens:[{index:0,name:'USDC'}],universe:[]})
   if(q.type==='spotMetaAndAssetCtxs')return json([{tokens:[],universe:[]},[]])
   if(q.type==='allMids')return json({BTC:'101'})
   if(q.type==='activeAssetData')return json({user:q.user,coin:q.coin,markPx:'101',leverage:{type:'cross',value:2},maxTradeSzs:['10','10'],availableToTrade:['1000','1000']})
   if(q.type==='candleSnapshot'){const {coin,interval,endTime}=q.req,iv=300000,t=Math.floor(endTime/iv)*iv;return json(Array.from({length:80},(_,i)=>({s:coin,i:interval,t:t-(80-i)*iv,T:t-(79-i)*iv-1,o:'100',h:'104',l:'98',c:'101',v:'10'})))}
   return json([])
  })
  await p.routeWebSocket(/wss:\/\/api(?:-ui)?\.hyperliquid\.xyz\/ws/,ws=>ws.onMessage(()=>{}))
  await p.goto(origin)
  await p.waitForFunction(()=>document.querySelector('#connect')?.dataset.wallet==='true')
  await p.locator('#connect').click()
  await p.locator('#connection-trade-setup').click()
  const setup=p.locator('#trade-setup');await setup.waitFor()
  await p.waitForFunction(()=>document.querySelector('#trade-setup input[type=checkbox]')?.disabled===false)
  assert.equal(actions.length,0)
  assert.equal(await setup.getByLabel('Authorization duration').inputValue(),String(8*3600000))
  const checks=setup.locator('input[type=checkbox]');assert.equal(await checks.nth(0).isChecked(),false);assert.equal(await checks.nth(1).isChecked(),false)
  await setup.getByLabel('Authorization duration').selectOption(String(24*3600000))
  await setup.getByRole('button',{name:'Agent approval',exact:true}).click()
  await p.waitForFunction(()=>document.querySelector('#trade-setup')?.innerText.includes('Valid until'))
  assert.equal(actions.length,1)
  assert.equal(await p.evaluate(()=>Object.keys(localStorage).some(k=>k.includes('exchange.agent'))),false)
  assert.ok(await p.evaluate(()=>!!sessionStorage.getItem('charts.exchange.agent.v1')))
  await checks.nth(0).check();await checks.nth(1).check()
  await setup.getByRole('button',{name:'Confirm selected permissions'}).click()
  await p.waitForFunction(()=>document.querySelector('#trade-setup')?.innerText.includes('CHATS referral confirmed'))
  assert.deepEqual(actions.map(a=>a.type),['approveAgent','approveBuilderFee','setReferrer'])
  await setup.getByRole('button',{name:'Stop trading permission in this tab',exact:true}).click()
  await p.locator('.modal-question').getByRole('button',{name:'Confirm',exact:true}).click()
  await p.waitForFunction(()=>!sessionStorage.getItem('charts.exchange.agent.v1'))
  assert.equal(actions.length,3)
  assert.equal(await setup.getByRole('link',{name:'Revoke trading permission on Hyperliquid'}).getAttribute('href'),'https://app.hyperliquid.xyz/API')
  await setup.locator('.modal-close').click();await setup.waitFor({state:'detached'})
  const hub=p.locator('#account-hub')
  await p.locator(await p.locator('#mobile-hub').isVisible()?'#mobile-hub':'#account-hub-open').click()
  await hub.waitFor()
  const row=hub.locator('.hub-position-row[data-coin="BTC"]');await row.waitFor()
  await row.getByRole('button',{name:'Position alert',exact:true}).click()
  const alert=p.locator('.position-price-alert');await alert.waitFor()
  assert.equal(await alert.getByLabel('Trigger price',{exact:true}).inputValue(),'')
  assert.equal(await alert.getByLabel('Direction',{exact:true}).inputValue(),'below')
  assert.equal(await alert.getByRole('button',{name:'Preview alert rule'}).isDisabled(),true)
  await alert.getByLabel('Trigger price',{exact:true}).fill('90')
  await alert.getByRole('button',{name:'Preview alert rule'}).click()
  await p.waitForFunction(()=>location.pathname==='/v3/'&&document.querySelector('#customEnabled')?.checked===true)
  const expression=JSON.parse(await p.locator('#customRule').inputValue())
  assert.deepEqual(expression,{op:'lte',left:{kind:'close',period:'1m'},right:{kind:'constant',value:90}})
  assert.equal(await p.locator('#coins').inputValue(),'BTC')
  assert.equal(await p.locator('#provisionalMode').isChecked(),false)
  assert.equal(writes,0);assert.equal(actions.length,3);assert.deepEqual(errors,[])
  console.log('PASS',mobile?'mobile':'desktop','24h confirmed expiry, local stop, independent fee/referral consent, position price draft, no order or automatic alert activation')
  await p.close()
 }}finally{await browser.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
