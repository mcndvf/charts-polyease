const walletChoice=require('./login-wallet-choice.cjs')
// Local Chrome + actual account API and SIWE signatures; no real wallet or orders.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const {privateKeyToAccount,generatePrivateKey}=await import('viem/accounts')
 const {startAccounts}=await import('../../services/accounts/server.mjs')
 const {server,origin}=await startAccounts({port:0,database:':memory:',production:false})
 const A=privateKeyToAccount(generatePrivateKey()),B=privateKeyToAccount(generatePrivateKey())
 let browser
 const layout=n=>({layout:n,watch:['BTC'],panes:Array.from({length:n},()=>({coin:'BTC',period:'1h',indicators:[],drawingsByMarket:{}})),theme:'dark',syncSymbol:false,syncPeriod:false})
 async function page(context,signer){
  const p=await context.newPage();p.setDefaultTimeout(25000)
  p.on('pageerror',e=>console.log('page error',e.message));p.on('console',m=>{if(m.type()==='error'&&/module|script|MIME/.test(m.text()))console.log('console',m.text())})
  await p.route(origin+'/',async r=>{const response=await r.fetch();await r.fulfill({response,body:(await response.text()).replace('src="/app.js?v=workspace-source"','src="/workspace.bundle.js"')})})
  await p.route('https://api.hyperliquid.xyz/info',async r=>{const q=r.request().postDataJSON();if(q.type==='perpDexs')return r.fulfill({json:[null]});if(q.type==='meta')return r.fulfill({json:{universe:[{name:'BTC',szDecimals:5}]}});if(q.type==='metaAndAssetCtxs')return r.fulfill({json:[{universe:[{name:'BTC',szDecimals:5}]},[{dayNtlVlm:'100',markPx:'100'}]]});if(q.type==='spotMetaAndAssetCtxs')return r.fulfill({json:[{tokens:[],universe:[]},[]]});return r.fulfill({json:[]})})
  await p.route('https://data-api.binance.vision/**',r=>r.fulfill({json:{symbols:[]}}));await p.route('https://fapi.binance.com/**',r=>r.fulfill({json:{symbols:[]}}))
  await p.routeWebSocket('wss://api.hyperliquid.xyz/ws',ws=>ws.onMessage(()=>{}))
  await p.exposeFunction('fixtureSign',(message,address)=>(address.toLowerCase()===A.address.toLowerCase()?A:B).signMessage({message}))
  await p.addInitScript(address=>{
   localStorage.setItem('charts.locale.v1','zh-Hans');localStorage.setItem('charts.symbol-sync-opt-in.v1','1')
   let current=sessionStorage.getItem('test.wallet')??address;const listeners=new Map()
   const provider={request:async({method,params})=>{if(method==='eth_requestAccounts'||method==='eth_accounts')return [current];if(method==='personal_sign')return window.fixtureSign(params[0],params[1]);throw Error('unexpected '+method)},on:(e,f)=>{const s=listeners.get(e)??new Set();s.add(f);listeners.set(e,s)},removeListener:(e,f)=>listeners.get(e)?.delete(f)}
   window.fixtureSwitch=address=>{current=address;sessionStorage.setItem('test.wallet',address);for(const f of [...(listeners.get('accountsChanged')??[])])f([address])};window.ethereum=provider
   window.addEventListener('eip6963:requestProvider',()=>window.dispatchEvent(new CustomEvent('eip6963:announceProvider',{detail:{info:{uuid:'fixture',name:'Fixture Wallet',rdns:'test.fixture'},provider}})))
  },signer.address)
  return p
 }
 async function login(p,signer){await p.goto(origin);await p.waitForFunction(()=>typeof document.querySelector('#connect')?.onclick==='function');await p.locator('#connect').click();await (await walletChoice(p)).click().catch(async e=>{console.log(await p.evaluate(()=>({dialog:document.querySelector('#connection-dialog')?.open,body:document.querySelector('#connection-body')?.innerText,status:document.querySelector('#status')?.innerText,lang:document.documentElement.lang})));throw e});await p.waitForFunction(address=>document.querySelector('#connect').title.toLowerCase().includes(address),signer.address.toLowerCase());return p.evaluate(async()=>await (await fetch('/account/api/session')).json())}
 const assertLayout=async(p,n)=>{await p.waitForFunction(n=>Number(document.querySelector('#layout').value)===n&&document.querySelectorAll('#charts .pane').length===n&&JSON.parse(localStorage.getItem('charts-v1')).layout===n,n);assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('charts-v1')).layout),n)}
 const waitMigration=p=>p.waitForResponse(r=>r.url().endsWith('/account/api/migration')&&r.request().method()==='GET'&&r.status()===200)
 try{
  browser=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
  const bctx=await browser.newContext({viewport:{width:1440,height:900}}),b=await page(bctx,B),identity=await login(b,B)
  const migration=await bctx.request.post(origin+'/account/api/migration',{headers:{origin,'X-Charts-Session':identity.binding},data:{id:'aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee',revision:0,workspace:layout(1),alerts:[],enableAlerts:false}});assert.equal(migration.status(),200,await migration.text());await bctx.close()
  const ctx=await browser.newContext({viewport:{width:1440,height:900}}),p=await page(ctx,A);await login(p,A)
  await p.locator('#layout').selectOption('5');await p.locator('#save').click();await assertLayout(p,5)
  const walletSaved=async(address,n)=>{const v=await p.evaluate(address=>JSON.parse(localStorage.getItem('charts.wallet-layout.v1:'+address.toLowerCase())),address);assert.equal(v.layout,n)}
  await walletSaved(A.address,5)
  async function switchTo(wallet,n){const switched=waitMigration(p);await p.evaluate(address=>window.fixtureSwitch(address),wallet.address);await p.waitForFunction(address=>document.querySelector('#connect').title.toLowerCase().includes(address),wallet.address.toLowerCase());await switched;await p.waitForTimeout(400);await assertLayout(p,n)}
  await switchTo(B,5);await p.locator('#layout').selectOption('2');await p.locator('#save').click();await assertLayout(p,2);await walletSaved(A.address,5);await walletSaved(B.address,2)
  await switchTo(A,5);const refreshed=waitMigration(p);await p.reload();await refreshed;await p.waitForTimeout(400);await assertLayout(p,5)
  await walletSaved(A.address,5);await walletSaved(B.address,2);console.log('PASS real Chrome: A saved 5, B saved 2, back to A restores 5, refresh still 5')
  await switchTo(B,2);const refreshedB=waitMigration(p);await p.reload();await refreshedB;await p.waitForTimeout(400);await assertLayout(p,2);await walletSaved(A.address,5);await walletSaved(B.address,2);console.log('PASS reverse: B restores 2 on switch and refresh, A remains 5')
  // The saved wallet's four public series were observed by this browser
  // before the current workspace was loaded. A 429 must not blank them.
  const coins=['BTC','ZETA','STRK','xyz:MINIMAX']
  await p.evaluate(async({address,coins})=>{
   const b=JSON.parse(localStorage.getItem('charts.wallet-layout.v1:'+address.toLowerCase()))
   b.layout=4;delete b.layoutGeometry
   b.panes=coins.map(coin=>({coin,period:'1h',indicators:[],drawingsByMarket:{}}))
   localStorage.setItem('charts.wallet-layout.v1:'+address.toLowerCase(),JSON.stringify(b))
   const cache=await caches.open('charts-private-public-snapshots-v1'),observedAt=Date.now()-40000,ms=3600000,end=Math.floor(observedAt/ms)*ms
   for(const coin of coins){
    const rows=Array.from({length:501},(_,i)=>{const t=end-(500-i)*ms;return {s:coin,i:'1h',t,T:t+ms-1,o:'100',h:'105',l:'95',c:'101',v:'1'}})
    await cache.put(location.origin+'/__private_market_cache__/'+encodeURIComponent(JSON.stringify(['chart-series',coin,'1h'])),new Response(JSON.stringify(rows),{headers:{'Content-Type':'application/json','X-Market-Observed-At':String(observedAt),'X-Market-Expires-At':String(observedAt+3600000)}}))
   }
  },{address:A.address,coins})
  await p.route('https://api.hyperliquid.xyz/info',async r=>{
   const q=r.request().postDataJSON()
   if(q.type==='subAccounts'||q.type==='candleSnapshot')return r.fulfill({status:429,headers:{'Retry-After':'32','Access-Control-Allow-Origin':'*'},body:'rate limited'})
   return r.fallback()
  })
  await switchTo(A,4)
  await p.waitForFunction(()=>[...document.querySelectorAll('#charts .pane-history-status')].length===4&&[...document.querySelectorAll('#charts .pane-history-status')].every(x=>x.hidden))
  console.log('PASS real Chrome: all four cached public charts stay visible through wallet switch during simulated 429')
  await ctx.close()
 }finally{if(browser)await browser.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
