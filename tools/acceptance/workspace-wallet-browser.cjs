const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const {privateKeyToAccount,generatePrivateKey}=await import('viem/accounts')
 const {startAccounts}=await import('file://'+path.resolve('services/accounts/server.mjs')), {server,origin}=await startAccounts({port:0,database:':memory:',production:false})
 const browser=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
 const signer=privateKeyToAccount(generatePrivateKey()),other=privateKeyToAccount(generatePrivateKey()),errors=[]
 try{
 const desktop=await browser.newContext({viewport:{width:1440,height:900}}),mobile=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true}),third=await browser.newContext()
 async function page(context,account,announced=true){
  const p=await context.newPage();p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(12000)
  await p.route('https://api.hyperliquid.xyz/info',async r=>{const q=r.request().postDataJSON();if(q.type==='meta')return r.fulfill({json:{universe:[{name:'BTC'},{name:'ETH'},{name:'SOL'}]}});if(q.type==='spotMetaAndAssetCtxs')return r.fulfill({json:[{tokens:[{index:0,name:'USDC'},{index:1,name:'BTC'}],universe:[{name:'@10',tokens:[1,0]}]},[{coin:'@10',dayNtlVlm:'100'}]]});if(q.type==='metaAndAssetCtxs')return r.fulfill({json:[{universe:[]},[]]});return r.fulfill({json:[]})})
  await p.routeWebSocket('wss://api.hyperliquid.xyz/ws',ws=>ws.onMessage(()=>{}))
  await p.exposeFunction('fixtureSign',message=>account.signMessage({message}))
  await p.addInitScript(({address,announced})=>{
   const listeners=new Map();let current=address
   window.fixtureMethods=[]
   const provider={request:async({method,params})=>{window.fixtureMethods.push(method);if(['eth_requestAccounts','eth_accounts'].includes(method))return [current];if(method==='personal_sign')return window.fixtureSign(params[0]);throw Error('unexpected wallet method '+method)},on:(event,fn)=>{const list=listeners.get(event)??new Set();list.add(fn);listeners.set(event,list)},removeListener:(event,fn)=>listeners.get(event)?.delete(fn)}
   window.fixtureSwitch=address=>{current=address;for(const f of listeners.get('accountsChanged')??[])f([address])}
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
  await tap(p.locator('#connect'));await p.locator('#connection-wallet-0').waitFor()
  await tap(p.locator('#connection-wallet-0'));await p.waitForFunction(()=>document.querySelector('#connect').dataset.authenticated==='true')
  await p.waitForFunction(()=>document.querySelector('#chart-welcome').hidden)
  assert.equal(await p.locator('#account-link').count(),0)
  assert.deepEqual(await p.evaluate(()=>window.fixtureMethods),['eth_requestAccounts','personal_sign','eth_accounts'])
  await tap(p.locator('#connect'));await tap(p.locator('#connection-sync'));await p.waitForURL('**/account/')
  await p.waitForFunction(address=>document.querySelector('#identity').textContent.includes(address),signer.address.toLowerCase())
 }
 await homeLogin(a)
 await a.locator('#save').click();await a.waitForFunction(()=>document.querySelector('#status').textContent.includes('已保存版本 1'))
 await b.goto(origin);await homeLogin(b,true)
 b.once('dialog',d=>d.accept());await b.locator('#load').tap();await b.waitForFunction(()=>document.querySelector('#status').textContent.includes('已加载版本 1'))
 assert.deepEqual(await stored(b),original)
 assert.ok((await b.evaluate(()=>window.fixtureMethods)).every(x=>x==='eth_accounts'))
 await c.goto(origin+'/account/');await c.locator('#wallet-sign-in').click();await c.waitForFunction(address=>document.querySelector('#identity').textContent.includes(address),other.address.toLowerCase())
 c.once('dialog',d=>d.accept());await c.locator('#load').click();await c.waitForFunction(()=>document.querySelector('#status').textContent.includes('还没有保存工作区'))
 assert.equal(await c.evaluate(()=>localStorage.getItem('charts-v1')),null)
 await b.evaluate(address=>window.fixtureSwitch(address),other.address);await b.waitForFunction(()=>document.querySelector('#status').textContent.includes('钱包账户已切换'))
 assert.equal(await b.evaluate(async()=>(await fetch('/account/api/session')).status),401)
 assert.deepEqual(await stored(b),original)
 await a.goto(origin);await a.waitForFunction(()=>document.querySelector('#connect').dataset.authenticated==='true');await a.waitForFunction(()=>window.fixtureMethods.includes('eth_accounts'));await a.evaluate(address=>window.fixtureSwitch(address),other.address);await a.waitForFunction(()=>document.querySelector('#connect').dataset.authenticated==='false');await a.waitForFunction(async()=> (await fetch('/account/api/session')).status===401);const guest=await desktop.newPage();await guest.route('https://api.hyperliquid.xyz/info',r=>r.fulfill({json:r.request().postDataJSON().type==='meta'?{universe:[{name:'BTC'}]}:[]}));await guest.routeWebSocket('wss://api.hyperliquid.xyz/ws',ws=>ws.onMessage(()=>{}));await guest.goto(origin);await guest.locator('#connect').click();await guest.locator('#connection-market').click();await guest.waitForFunction(()=>document.querySelector('#chart-welcome').hidden);assert.equal(await guest.locator('#connect').getAttribute('data-authenticated'),'false');assert.deepEqual(errors,[])
 console.log('PASS: same real SIWE signer desktop EIP6963 and mobile injected, exact workspace restore, different wallet isolation, account-switch logout, session reload, only login methods, JS errors=0')
 }finally{await browser.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
