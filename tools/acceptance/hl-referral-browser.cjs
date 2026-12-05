const walletChoice=require('./login-wallet-choice.cjs')
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const {privateKeyToAccount,generatePrivateKey}=await import('viem/accounts')
 const {signL1Action}=await import('@nktkas/hyperliquid/signing')
 const {startAccounts}=await import('file://'+path.resolve('services/accounts/server.mjs')),{server,origin}=await startAccounts({port:0,database:':memory:',production:false})
 const browser=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
 const errors=[]
 try{
 for(const [entry,mobile,mode] of [['/',false,'bind'],['/account/',true,'skip'],['/account/',false,'reject'],['/',true,'existing'],['/',true,'inactive'],['/account/',true,'inactive']]){
  const signer=privateKeyToAccount(generatePrivateKey()),referrer=privateKeyToAccount(generatePrivateKey()).address,context=await browser.newContext({viewport:mobile?{width:390,height:844}:{width:1440,height:900},isMobile:mobile,hasTouch:mobile}),p=await context.newPage();let submitted=0,checked=0,attributed=false
  p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(15000)
  await p.route('https://api.hyperliquid.xyz/info',r=>{const q=r.request().postDataJSON();if(q.type==='referral'){checked++;return r.fulfill({json:{referredBy:attributed?{code:'CHATS',referrer}:mode==='existing'?{code:'OTHER',referrer}:null,cumVlm:'0.0'}})}if(q.type==='userRole')return r.fulfill({json:{role:mode==='inactive'?'missing':'user'}});if(q.type==='meta')return r.fulfill({json:{universe:[{name:'BTC'}]}});if(q.type==='spotMetaAndAssetCtxs')return r.fulfill({json:[{tokens:[],universe:[]},[]]});return r.fulfill({json:[]})})
  await p.route('https://api.hyperliquid.xyz/exchange',async r=>{const data=r.request().postDataJSON();assert.deepEqual(data.action,{type:'setReferrer',code:'CHATS'});assert.deepEqual(data.signature,await signL1Action({wallet:signer,action:data.action,nonce:data.nonce}));submitted++;attributed=true;return r.fulfill({json:{status:'ok'}})})
  await p.routeWebSocket('wss://api.hyperliquid.xyz/ws',ws=>ws.onMessage(()=>{}))
  await p.exposeFunction('fixtureSign',message=>signer.signMessage({message}));await p.exposeFunction('fixtureTypedSign',data=>signer.signTypedData(data))
  await p.addInitScript(({address,mode})=>{window.fixtureMethods=[];window.ethereum={request:async({method,params})=>{window.fixtureMethods.push(method);if(['eth_requestAccounts','eth_accounts'].includes(method))return [address];if(method==='personal_sign')return window.fixtureSign(params[0]);if(method==='eth_signTypedData_v4'){if(mode==='reject')throw Object.assign(Error('rejected'),{code:4001});return window.fixtureTypedSign(JSON.parse(params[1]))}throw Error(method)}};localStorage.setItem('charts.locale.v1','en')},{address:signer.address,mode})
  await p.goto(origin+entry);if(entry==='/'){await p.locator('#connect').click();await (await walletChoice(p)).click();await p.waitForFunction(()=>document.querySelector('#connect').dataset.authenticated==='true')}else{await p.locator('#wallet-sign-in').click();await p.waitForFunction(address=>document.querySelector('#identity').textContent.includes(address),signer.address.toLowerCase())}
  assert.equal(await p.locator('#hl-referral-dialog').count(),0);if(entry==='/')await p.locator('#connect').click();await p.locator('[data-referral-state]:not([data-referral-state=loading])').waitFor();
  if(mode==='inactive'){
   assert.equal(await p.locator('[data-referral-state]').getAttribute('data-referral-state'),'inactive');assert.equal(await p.locator('#claim-hl-referral').count(),0);const link=p.locator('#hl-referral-onboarding');assert.equal(await link.getAttribute('href'),'https://app.hyperliquid.xyz/join/CHATS');assert.equal(await link.isVisible(),true);await context.route('https://app.hyperliquid.xyz/join/CHATS',r=>r.fulfill({body:'official onboarding fixture'}));const popupPromise=p.waitForEvent('popup');await link.click();const popup=await popupPromise;await popup.waitForURL('https://app.hyperliquid.xyz/join/CHATS');assert.equal(await p.locator('#hl-referral-dialog').count(),0);assert.equal((await p.evaluate(()=>window.fixtureMethods)).includes('eth_signTypedData_v4'),false);await popup.close()
  }else if(mode==='existing'){assert.ok(checked>0);assert.equal(await p.locator('#hl-referral-dialog').count(),0);assert.equal(await p.locator('#claim-hl-referral').count(),0);assert.equal(await p.locator('[data-referral-state]').getAttribute('data-referral-state'),'existing')}else{
   await p.locator('#claim-hl-referral').click();
   const d=p.locator('#hl-referral-dialog');await d.waitFor();assert.match(await d.innerText(),/Claim Hyperliquid trading discount/);assert.equal(await d.locator('a').getAttribute('href'),'https://app.hyperliquid.xyz/join/CHATS');assert.equal((await p.evaluate(()=>window.fixtureMethods)).includes('eth_signTypedData_v4'),false)
   if(mode==='skip'){await d.getByRole('button',{name:'Not now, continue'}).click();await d.waitFor({state:'detached'})}else{await d.getByRole('button',{name:'Confirm and claim discount'}).click();await d.getByRole('status').getByText(mode==='bind'?'Hyperliquid confirmed CHATS attribution.':'Referral not completed. Retry or use the official referral page. Your sign-in is unaffected.').waitFor();await d.getByRole('button',{name:mode==='bind'?'Done':'Not now, continue'}).click()}
  }
  if(mode==='skip'){await p.locator('#claim-hl-referral').waitFor();assert.equal(await p.locator('#hl-referral-dialog').count(),0)}if(mode==='bind'){await p.waitForFunction(()=>!document.querySelector('[data-referral-state]'));assert.equal(await p.locator('#claim-hl-referral').count(),0);assert.equal(await p.locator('.wallet-benefit-card').getByText('CHATS referral confirmed',{exact:true}).count(),0)}
  assert.equal(submitted,mode==='bind'?1:0);assert.equal(await p.evaluate(async()=> (await fetch('/account/api/session')).status),200);await context.close();console.log('PASS',entry,mobile?'mobile':'desktop',mode)
 }
 assert.deepEqual(errors,[])
 }finally{await browser.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
