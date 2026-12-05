const walletChoice=require('./login-wallet-choice.cjs')
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const {privateKeyToAccount,generatePrivateKey}=await import('viem/accounts')
 const {startAccounts}=await import('file://'+path.resolve('services/accounts/server.mjs')), {server,origin}=await startAccounts({port:0,database:':memory:',production:false})
 const browser=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
 const signer=privateKeyToAccount(generatePrivateKey()),other=privateKeyToAccount(generatePrivateKey()),errors=[]
 try{
 const desktop=await browser.newContext({locale:'zh-CN',viewport:{width:1440,height:900}}),mobile=await browser.newContext({locale:'zh-CN',viewport:{width:390,height:844},isMobile:true,hasTouch:true}),third=await browser.newContext({locale:'zh-CN'})
 async function page(context,account,announced=true){
  const p=await context.newPage();p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(12000)
  await p.route('https://api.hyperliquid.xyz/info',async r=>{const q=r.request().postDataJSON();if(q.type==='meta')return r.fulfill({json:{universe:[{name:'BTC'},{name:'ETH'},{name:'SOL'}]}});if(q.type==='spotMetaAndAssetCtxs')return r.fulfill({json:[{tokens:[{index:0,name:'USDC'},{index:1,name:'BTC'}],universe:[{name:'@10',tokens:[1,0]}]},[{coin:'@10',dayNtlVlm:'100'}]]});if(q.type==='metaAndAssetCtxs')return r.fulfill({json:[{universe:[]},[]]});return r.fulfill({json:[]})})
  await p.routeWebSocket('wss://api.hyperliquid.xyz/ws',ws=>ws.onMessage(()=>{}))
  await p.exposeFunction('fixtureSign', (message,address)=>(address.toLowerCase()===signer.address.toLowerCase()?signer:other).signMessage({message}))
  await p.addInitScript(({address,announced})=>{
   const listeners=new Map();let current=address;let pending=null,reject=false,permission=false
   window.fixtureMethods=[]
   const provider={request:async({method,params})=>{window.fixtureMethods.push(method);if(method==='eth_requestAccounts'){permission=false;return current?[current]:[]}if(method==='eth_accounts')return current&&!permission?[current]:[];if(method==='personal_sign'){if(reject){reject=false;throw Object.assign(Error('rejected'),{code:4001})}if(window.fixtureHold){await new Promise(r=>pending=r);pending=null}return window.fixtureSign(params[0],params[1])}throw Error('unexpected wallet method '+method)},on:(event,fn)=>{const list=listeners.get(event)??new Set();list.add(fn);listeners.set(event,list)},removeListener:(event,fn)=>listeners.get(event)?.delete(fn)}
   window.fixtureSwitch=(address,opts={})=>{current=address;reject=!!opts.reject;permission=!!opts.permission;for(const f of [...(listeners.get('accountsChanged')??[])])f(permission||!address?[]:[address])};window.fixtureApprove=()=>{window.fixtureHold=false;pending?.()};window.fixtureDisconnect=()=>{current=null;for(const f of [...(listeners.get('disconnect')??[])])f()}
   window.ethereum=provider
   if(announced)window.addEventListener('eip6963:requestProvider',()=>window.dispatchEvent(new CustomEvent('eip6963:announceProvider',{detail:{info:{uuid:'fixture',name:'Fixture Wallet',rdns:'test.fixture'},provider}})))
  },{address:account.address,announced})
  return p
 }
 const a=await page(desktop,signer),b=await page(mobile,signer,false),c=await page(third,other)
 const stored=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('charts-v1')))
 await a.goto(origin);await a.locator('#layout').selectOption('3');await a.locator('#chart-type').selectOption('heikin');await a.locator('#save').click()
 const original=await stored(a)
 async function homeLogin(p,touch=false){
  const tap=loc=>loc[touch?'tap':'click']()
  await tap(p.locator('#connect'));await (await walletChoice(p)).waitFor()
  await tap((await walletChoice(p)));await p.waitForFunction(()=>document.querySelector('#connect').dataset.authenticated==='true')
  await p.waitForFunction(()=>document.querySelector('#chart-welcome').hidden)
  assert.equal(await p.locator('#account-link').count(),0)
  assert.deepEqual(await p.evaluate(()=>window.fixtureMethods),['eth_requestAccounts','personal_sign','eth_accounts'])
  await tap(p.locator('#connect'));await tap(p.locator('#connection-sync'));await p.waitForURL('**/account/')
  await p.waitForFunction(address=>document.querySelector('#identity').textContent.includes(address),signer.address.toLowerCase())
 }
 await homeLogin(a)
 await a.locator('#save').click();await a.waitForFunction(()=>document.querySelector('#status').textContent.includes('已保存版本 1')).catch(async e=>{console.log('save status',await a.locator('#status').innerText(),errors);throw e})
 await b.goto(origin);await homeLogin(b,true)
 b.once('dialog',d=>d.accept());await b.locator('#load').tap();await b.waitForFunction(()=>document.querySelector('#status').textContent.includes('已加载版本 1'))
 assert.deepEqual(await stored(b),original)
 assert.ok((await b.evaluate(()=>window.fixtureMethods)).every(x=>x==='eth_accounts'))
 await c.goto(origin+'/account/');await c.locator('#wallet-sign-in').click();await c.waitForFunction(address=>document.querySelector('#identity').textContent.includes(address),other.address.toLowerCase())
 c.once('dialog',d=>d.accept());await c.locator('#load').click();await c.waitForFunction(()=>document.querySelector('#status').textContent.includes('还没有保存工作区'))
 assert.equal(await c.evaluate(()=>localStorage.getItem('charts-v1')),null)
 // Account page: no manual click, old session revoked before new signature.
 await b.evaluate(address=>{window.fixtureHold=true;window.fixtureSwitch(address)},other.address)
 await b.waitForFunction(()=>window.fixtureMethods.includes('personal_sign'))
 assert.equal(await b.evaluate(async()=>(await fetch('/account/api/session')).status),401)
 assert.equal(await b.locator('#workspace').isVisible(),false)
 await b.evaluate(()=>window.fixtureApprove())
 await b.waitForFunction(address=>document.querySelector('#identity').textContent.includes(address),other.address.toLowerCase())
 assert.deepEqual(await stored(b),original)
 b.once('dialog',d=>d.accept());await b.locator('#load').tap();await b.waitForFunction(()=>document.querySelector('#status').textContent.includes('还没有保存工作区'))
 // Chart home: same direct signature path, plus permission recovery on [].
 await a.goto(origin);await a.waitForFunction(()=>document.querySelector('#connect').dataset.authenticated==='true')
 await a.waitForFunction(()=>window.fixtureMethods.includes('eth_accounts'))
 await a.evaluate(address=>{window.fixtureHold=true;window.fixtureSwitch(address)},other.address)
 await a.waitForFunction(()=>window.fixtureMethods.includes('personal_sign'))
 assert.equal(await a.locator('#connect').getAttribute('data-authenticated'),'false')
 assert.equal(await a.evaluate(async()=>(await fetch('/account/api/session')).status),401)
 await a.evaluate(()=>window.fixtureApprove())
 await a.waitForFunction(address=>document.querySelector('#connect').title.toLowerCase().includes(address),other.address.toLowerCase())
 await a.evaluate(address=>window.fixtureSwitch(address,{permission:true}),signer.address)
 await a.waitForFunction(address=>document.querySelector('#connect').title.toLowerCase().includes(address),signer.address.toLowerCase())
 assert.ok((await a.evaluate(()=>window.fixtureMethods)).includes('eth_requestAccounts'))
 // Rejection must not leave the old session or silently sign in the new one.
 await a.evaluate(address=>window.fixtureSwitch(address,{reject:true}),other.address)
 await a.waitForFunction(()=>document.querySelector('#connect').dataset.authenticated==='false'&&document.querySelector('#connection-dialog').open)
 await a.waitForFunction(async()=> (await fetch('/account/api/session')).status===401)
 await (await walletChoice(a)).click()
 await a.waitForFunction(address=>document.querySelector('#connect').title.toLowerCase().includes(address),other.address.toLowerCase())
 const beforeDisconnect=await a.evaluate(()=>window.fixtureMethods.filter(x=>x==='personal_sign').length)
 await a.evaluate(()=>window.fixtureDisconnect());await a.waitForFunction(async()=> (await fetch('/account/api/session')).status===401)
 assert.equal(await a.evaluate(()=>window.fixtureMethods.filter(x=>x==='personal_sign').length),beforeDisconnect)
 const guest=await desktop.newPage();await guest.route('https://api.hyperliquid.xyz/info',r=>r.fulfill({json:r.request().postDataJSON().type==='meta'?{universe:[{name:'BTC'}]}:[]}));await guest.routeWebSocket('wss://api.hyperliquid.xyz/ws',ws=>ws.onMessage(()=>{}));await guest.goto(origin);await guest.locator('#connect').click();await guest.locator('#connection-market').click();await guest.waitForFunction(()=>document.querySelector('#chart-welcome').hidden);assert.equal(await guest.locator('#connect').getAttribute('data-authenticated'),'false');assert.deepEqual(errors,[])
 console.log('PASS: same real SIWE signer desktop EIP6963 and mobile injected, exact workspace restore, different wallet isolation, automatic account-switch sign-in, signature rejection, permission recovery, disconnect, session reload, only login methods, JS errors=0')
 }finally{await browser.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
