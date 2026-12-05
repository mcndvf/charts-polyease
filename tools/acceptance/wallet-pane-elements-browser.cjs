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
  await p.route('**/vendor/klinecharts.min.js*',async r=>{const response=await r.fetch();await r.fulfill({response,body:(await response.text())+';window.__charts=new WeakMap();{const k=window.klinecharts;window.klinecharts={...k,init:(el,...args)=>{const c=k.init(el,...args);window.__charts.set(el,c);return c}}}'})})
  await p.route(origin+'/',async r=>{const response=await r.fetch();await r.fulfill({response,body:(await response.text()).replace('src="/app.js?v=workspace-source"','src="/workspace.bundle.js"')})})
  await p.route('https://api.hyperliquid.xyz/info',async r=>{const q=r.request().postDataJSON();if(q.type==='subAccounts')return r.fulfill({body:'null',contentType:'application/json'});if(q.type==='clearinghouseState')return r.fulfill({json:{marginSummary:{accountValue:'100'},assetPositions:[{position:{coin:'BTC',szi:q.user===A.address.toLowerCase()?'-11':'3',entryPx:'100',positionValue:'1100',unrealizedPnl:'5',returnOnEquity:'0.01',leverage:{type:'cross',value:2}}}]}});if(q.type==='spotClearinghouseState')return r.fulfill({json:{balances:[{coin:'USDC',total:'100',hold:'0'}]}});if(q.type==='userAbstraction')return r.fulfill({json:'disabled'});if(q.type==='candleSnapshot'){const end=q.req.endTime,start=q.req.startTime,step=3600000;return r.fulfill({json:Array.from({length:100},(_,i)=>({t:Math.floor(end/step)*step-(99-i)*step,T:Math.floor(end/step)*step-(98-i)*step-1,s:'BTC',i:'1h',o:'100',h:'102',l:'98',c:'101',v:'10',n:5})).filter(x=>x.t>=start)})}if(q.type==='perpDexs')return r.fulfill({json:[null]});if(q.type==='meta')return r.fulfill({json:{universe:[{name:'BTC',szDecimals:5}]}});if(q.type==='metaAndAssetCtxs')return r.fulfill({json:[{universe:[{name:'BTC',szDecimals:5}]},[{dayNtlVlm:'100',markPx:'100'}]]});if(q.type==='spotMetaAndAssetCtxs')return r.fulfill({json:[{tokens:[],universe:[]},[]]});return r.fulfill({json:[]})})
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
  const ctx=await browser.newContext({viewport:{width:1440,height:900}}),p=await page(ctx,A);await login(p,A)
  const tag=p.locator('.pane .position-tag').first()
  async function position(){await tag.waitFor({state:'visible'});return tag.evaluate(el=>{const canvas=el.parentElement,c=window.__charts.get(canvas),plot=c.getDom('candle_pane','main').getBoundingClientRect(),outer=canvas.getBoundingClientRect(),w=Math.max(0,plot.width-el.offsetWidth-4),h=Math.max(0,plot.height-el.offsetHeight-4);return {x:parseFloat(el.style.left),y:parseFloat(el.style.top),nx:w?(parseFloat(el.style.left)-plot.left+outer.left-2)/w:0,ny:h?(parseFloat(el.style.top)-plot.top+outer.top-2)/h:0,manual:el.classList.contains('pt-manual'),w,h}})}
  async function drag(x,y){await tag.waitFor({state:'visible'});const box=await tag.boundingBox(),canvas=await tag.locator('..').boundingBox();await p.mouse.move(box.x+15,box.y+10);await p.mouse.down();await p.mouse.move(canvas.x+canvas.width*x,canvas.y+canvas.height*y,{steps:12});await p.mouse.up();await p.waitForFunction(()=>document.querySelector('.position-tag')?.classList.contains('pt-manual'));return await position()}
  const saved=async wallet=>p.evaluate(address=>JSON.parse(localStorage.getItem('charts.wallet-layout.v1:'+address.toLowerCase()))?.panes[0]?.positionTagLocations?.find(v=>v.coin==='BTC'),wallet.address)
  const coords=async()=>p.evaluate(()=>JSON.parse(localStorage.getItem('charts-v1')).panes[0].positionTagLocations?.find(v=>v.coin==='BTC'))
  const close=(a,b)=>{assert.equal(a.manual,true);assert.ok(Math.abs(a.nx-b.x)<.012&&Math.abs(a.ny-b.y)<.012,JSON.stringify({actual:a,saved:b}))}
  await tag.waitFor({state:'visible'});await p.waitForTimeout(500);
  const first=await drag(.18,.25);await p.locator('#save').click();const a=await saved(A);assert.ok(a&&Number.isFinite(a.x));close(first,a);console.log('PASS saved A',a,first)
  await p.reload();await p.waitForFunction(address=>document.querySelector('#connect').title.toLowerCase().includes(address),A.address.toLowerCase());await p.waitForFunction(()=>document.querySelector('.position-tag')?.classList.contains('pt-manual'));close(await position(),a);assert.deepEqual(await coords(),a);console.log('PASS refresh restores A card position')
  async function switchTo(wallet){const switched=waitMigration(p);await p.evaluate(address=>window.fixtureSwitch(address),wallet.address);await p.waitForFunction(address=>document.querySelector('#connect').title.toLowerCase().includes(address),wallet.address.toLowerCase());await switched;await p.waitForTimeout(400);await tag.waitFor({state:'visible'})}
  await switchTo(B);const second=await drag(.55,.55);await p.locator('#save').click();const b=await saved(B);assert.ok(b&&Math.abs(b.x-a.x)>.1);assert.deepEqual(await saved(A),a);close(second,b);console.log('PASS independent B card',b,second)
  await switchTo(A);await p.waitForFunction(()=>document.querySelector('.position-tag')?.classList.contains('pt-manual'));assert.deepEqual(await coords(),a);close(await position(),a);console.log('PASS switch back to A restores coordinates')
  await switchTo(B);assert.deepEqual(await coords(),b);close(await position(),b);console.log('PASS switch back to B restores coordinates')
  // Native indicator separator: exercise the actual chart's rendered splitter.
  const sep=await p.evaluate(()=>{const c=window.__charts.get(document.querySelector('.pane .canvas'));return {panes:c.getAllDrawPanes().map(x=>({id:x.getId(),height:c.getSize(x.getId())?.height})),separators:[...c._separatorPanes.values()].map(x=>{const r=x.getContainer().getBoundingClientRect();return {x:r.left+r.width*.5,y:r.top+r.height*.5,w:r.width,h:r.height}})}})
  console.log('separator geometry',sep);assert.ok(sep.separators.length)
  const r=sep.separators.find(x=>x.w>50&&x.h>0);assert.ok(r);await p.mouse.move(r.x,r.y);await p.mouse.down();await p.mouse.move(r.x,r.y-35,{steps:10});await p.mouse.up();await p.waitForTimeout(250)
  const heights=await p.evaluate(()=>JSON.parse(localStorage.getItem('charts-v1')).panes[0].subplotHeights);assert.ok(heights?.some(x=>x.key==='indicator:VOL:0'));console.log('PASS native separator stored',heights);await p.locator('#save').click();await p.reload();await p.waitForFunction(address=>document.querySelector('#connect').title.toLowerCase().includes(address),B.address.toLowerCase());await tag.waitFor({state:'visible'});await p.waitForTimeout(400)
  const restored=await p.evaluate(()=>{const c=window.__charts.get(document.querySelector('.pane .canvas'));return c.getAllDrawPanes().filter(x=>!['candle_pane','x_axis_pane'].includes(x.getId())).map(x=>c.getSize(x.getId()).height)});assert.ok(restored.some(h=>Math.abs(h-heights.find(x=>x.key==='indicator:VOL:0').height)<=2),JSON.stringify({heights,restored}));console.log('PASS native subplot height restored',restored)
  await ctx.close()
 }finally{if(browser)await browser.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
