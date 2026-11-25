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
 await a.locator('#account-link').click();await a.locator('#wallet-sign-in').waitFor()
 assert.equal(await a.locator('#wallet-choice').inputValue(),'test.fixture')
 await a.locator('#wallet-sign-in').click();await a.waitForFunction(address=>document.querySelector('#identity').textContent.includes(address),signer.address.toLowerCase())
 await a.locator('#save').click();await a.waitForFunction(()=>document.querySelector('#status').textContent.includes('已保存版本 1'))
 await b.goto(origin+'/account/');await b.locator('#wallet-sign-in').waitFor();assert.equal(await b.locator('#wallet-choice').inputValue(),'injected')
 await b.locator('#wallet-sign-in').tap();await b.waitForFunction(address=>document.querySelector('#identity').textContent.includes(address),signer.address.toLowerCase())
 b.once('dialog',d=>d.accept());await b.locator('#load').tap();await b.waitForFunction(()=>document.querySelector('#status').textContent.includes('已加载版本 1'))
 assert.deepEqual(await stored(b),original)
 assert.deepEqual(await b.evaluate(()=>window.fixtureMethods),['eth_requestAccounts','personal_sign','eth_accounts'])
 await c.goto(origin+'/account/');await c.locator('#wallet-sign-in').click();await c.waitForFunction(address=>document.querySelector('#identity').textContent.includes(address),other.address.toLowerCase())
 c.once('dialog',d=>d.accept());await c.locator('#load').click();await c.waitForFunction(()=>document.querySelector('#status').textContent.includes('还没有保存工作区'))
 assert.equal(await c.evaluate(()=>localStorage.getItem('charts-v1')),null)
 await b.evaluate(address=>window.fixtureSwitch(address),other.address);await b.waitForFunction(()=>document.querySelector('#status').textContent.includes('钱包账户已切换'))
 assert.equal(await b.evaluate(async()=>(await fetch('/account/api/session')).status),401)
 assert.deepEqual(await stored(b),original)
 await a.reload();await a.waitForFunction(address=>document.querySelector('#identity').textContent.includes(address),signer.address.toLowerCase())
 assert.ok(await a.locator('#workspace').isVisible());await a.evaluate(address=>window.fixtureSwitch(address),other.address);await a.waitForFunction(()=>document.querySelector('#status').textContent.includes('钱包账户已切换'));assert.equal(await a.evaluate(async()=>(await fetch('/account/api/session')).status),401);assert.deepEqual(errors,[])
 console.log('PASS: same real SIWE signer desktop EIP6963 and mobile injected, exact workspace restore, different wallet isolation, account-switch logout, session reload, only login methods, JS errors=0')
 }finally{await browser.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
