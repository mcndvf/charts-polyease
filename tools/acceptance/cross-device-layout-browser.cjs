const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core')
const assert=require('node:assert/strict')
const path=require('node:path')
;(async()=>{
 const {startAccounts}=await import('file://'+path.resolve('services/accounts/server.mjs'))
 const {privateKeyToAccount,generatePrivateKey}=await import('viem/accounts')
 const {defaultGeometry}=await import('file://'+path.resolve('public/multilayout.mjs'))
 const {coreWorkspace,workspaceJSON}=await import('file://'+path.resolve('public/workspace.mjs'))
 const {server,origin}=await startAccounts({port:0,database:':memory:',production:false})
 const browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
 const signer=privateKeyToAccount(generatePrivateKey()),otherSigner=privateKeyToAccount(generatePrivateKey())
 const owner=signer.address.toLowerCase()
 const makeLayout=n=>({layout:n,layoutGeometry:defaultGeometry(n),watch:['BTC','ETH','SOL'],panes:Array.from({length:n},(_,i)=>({coin:['BTC','ETH','SOL','BTC'][i%4],period:['1h','4h','15m','1d'][i%4],indicators:i===0?[{name:'VOL'}]:[],drawingsByMarket:{}})),theme:'dark',syncSymbol:false,syncPeriod:false,syncCursor:false,syncRange:false,syncDrawings:false})
 const desired=makeLayout(4);desired.layoutGeometry.order=[2,0,3,1]
 desired.panes[0].positionTagLocations=[{coin:'BTC',x:.2,y:.7}]
 desired.panes[0].subplotHeights=[{key:'indicator:VOL:0',height:125}]
 desired.panes[0].pine=[{name:'My Pine',source:'//@version=6\nindicator("P")\nplot(close)',mode:'indicator',placement:'separate',input:'raw',runOnOpen:false}]
 desired.panes[0].drawingsByMarket={'HYPERLIQUID:PERP:BTC:USD:TRADE':[{id:'drawing-1',name:'horizontalStraightLine',points:[{timestamp:123,value:456}]}]}
 desired.savedLayouts=[{name:'Desktop layout',value:coreWorkspace(desired)}]
 workspaceJSON(desired)
 async function login(ctx,wallet){
  const c=await ctx.request.post(origin+'/account/api/wallet-challenge',{headers:{origin},data:{address:wallet.address,chainId:137}})
  assert.equal(c.status(),200);const ch=await c.json()
  const r=await ctx.request.post(origin+'/account/api/wallet-verify',{headers:{origin},data:{message:ch.message,signature:await wallet.signMessage({message:ch.message})}})
  assert.equal(r.status(),200);return r.json()
 }
 async function openDevice({mobile=false,initial,wallet,existingWallet=false,legacySave=false}){
  const ctx=await browser.newContext({viewport:mobile?{width:390,height:844}:{width:1440,height:900},isMobile:mobile,hasTouch:mobile,locale:'zh-CN'})
  await ctx.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort())
  // Serve the production entry with the generated bundle, not the account
  // service's development-only rewrite to individual source modules.
  await ctx.route(origin+'/',r=>r.fulfill({path:path.resolve('public/index.html'),contentType:'text/html'}))
  const identity=await login(ctx,wallet)
  const p=await ctx.newPage();p.setDefaultTimeout(20000)
  const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error('pageerror',e.message)})
  p.on('response',r=>{if(r.url().includes('/account/api/')||r.status()>=400&&r.url().startsWith(origin))console.log('response',r.status(),r.url())})
  await p.addInitScript(({initial,existingWallet,address,legacySave})=>{
   if(!localStorage.getItem('charts-v1')){
    localStorage.setItem('charts-v1',JSON.stringify(initial));localStorage.setItem('charts.symbol-sync-opt-in.v1','1')
    if(legacySave)localStorage.setItem('charts.workspace.explicit-save.v1','1')
    if(existingWallet){const {layout,layoutGeometry,panes,syncSymbol,syncPeriod,syncCursor,syncRange,syncDrawings}=initial;localStorage.setItem('charts.wallet-layout.v1:'+address,JSON.stringify({layout,layoutGeometry,panes,syncSymbol,syncPeriod,syncCursor,syncRange,syncDrawings}))}
   }
  },{initial,existingWallet,address:wallet.address.toLowerCase(),legacySave})
  const loaded=p.waitForResponse(r=>r.url()===origin+'/account/api/migration'&&r.status()===200)
  await p.goto(origin)
  try{await loaded}catch(e){console.error('restore diagnostic',errors,await p.evaluate(()=>({status:document.querySelector('#status')?.textContent,connect:document.querySelector('#connect')?.dataset.authenticated,layout:document.querySelector('#charts')?.dataset.count,scripts:[...document.scripts].map(s=>s.src),url:location.href})));throw e}
  return {ctx,p,identity,errors}
 }
 const state=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('charts-v1')))
 const api=(d)=>d.ctx.request.get(origin+'/account/api/workspace',{headers:{'X-Charts-Session':d.identity.binding}})
 try{
  const desktop=await openDevice({initial:desired,wallet:signer})
  await desktop.p.waitForFunction(address=>JSON.parse(localStorage.getItem('charts.wallet-layout.v1:'+address)||'null')?.layout===4,owner)
  await desktop.p.waitForFunction(()=>document.querySelector('#charts')?.dataset.count==='4')
  const save=desktop.p.waitForResponse(r=>r.url()===origin+'/account/api/workspace'&&r.request().method()==='PUT')
  await desktop.p.locator('#save').evaluate(b=>b.click())
  const saved=await save;assert.equal(saved.status(),200)
  await desktop.p.waitForFunction(()=>JSON.parse(localStorage.getItem('charts.workspace.cloud.v1')||'null')?.revision===1)
  const cloud=(await (await api(desktop)).json()).workspace;assert.equal(cloud.layout,4)
  assert.deepEqual(cloud.layoutGeometry.order,[2,0,3,1]);assert.equal(cloud.savedLayouts[0].name,'Desktop layout')
  assert.equal(cloud.panes[0].pine[0].name,'My Pine');assert.equal(cloud.panes[0].positionTagLocations[0].x,.2)
  const phone=await openDevice({mobile:true,initial:makeLayout(1),wallet:signer,existingWallet:true})
  await phone.p.waitForFunction(()=>document.querySelector('#charts')?.dataset.count==='4')
  const restored=await state(phone.p)
  assert.equal(restored.layout,4);assert.deepEqual(restored.layoutGeometry.order,cloud.layoutGeometry.order)
  assert.deepEqual(restored.panes.map(p=>[p.coin,p.period]),cloud.panes.map(p=>[p.coin,p.period]))
  assert.deepEqual(restored.panes[0].pine,cloud.panes[0].pine);assert.deepEqual(restored.savedLayouts,cloud.savedLayouts)
  assert.deepEqual(restored.panes[0].positionTagLocations,cloud.panes[0].positionTagLocations)
  assert.deepEqual(restored.panes[0].subplotHeights,cloud.panes[0].subplotHeights)
  assert.deepEqual(restored.panes[0].drawingsByMarket,cloud.panes[0].drawingsByMarket)
  await phone.p.reload();await phone.p.waitForFunction(()=>document.querySelector('#charts')?.dataset.count==='4')
  assert.equal((await state(phone.p)).layout,4)
  const legacy=await openDevice({initial:makeLayout(8),wallet:signer,existingWallet:true,legacySave:true})
  await legacy.p.waitForFunction(()=>document.querySelector('#status')?.textContent.includes('未同步'))
  assert.equal((await state(legacy.p)).layout,8)
  assert.equal((await (await api(legacy)).json()).workspace.layout,4)
  const other=await openDevice({mobile:true,initial:makeLayout(1),wallet:otherSigner})
  await other.p.waitForFunction(()=>document.querySelector('#charts')?.dataset.count==='1')
  assert.deepEqual(await (await api(other)).json(),{revision:0,workspace:null})
  assert.equal((await state(other.p)).layout,1)
  for(const d of [desktop,phone,legacy,other])assert.deepEqual(d.errors,[])
  console.log('PASS: real account API + independent desktop/mobile Chrome contexts: 4 panes, order, markets/periods, named layout, Pine, drawing, position card and subplot height; reload; preservation of legacy desktop local save; separate wallet isolation.')
 }finally{await browser.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e);process.exitCode=1})
