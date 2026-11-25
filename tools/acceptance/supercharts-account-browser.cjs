const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const {startAccounts}=await import('file://'+path.resolve('services/accounts/server.mjs')), {server,origin}=await startAccounts({port:0,database:':memory:',production:false})
 const b=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
 try{
  const c1=await b.newContext(),c2=await b.newContext(),a=await c1.newPage(),z=await c2.newPage(),errors=[]
  for(const p of [a,z])p.on('pageerror',e=>errors.push(e.message))
  const signIn=async(p,mode)=>{await p.goto(origin+'/account/');await p.locator('[name=username]').fill('release-fixture');await p.locator('[name=password]').fill('temporary test password');await p.locator('button[value='+mode+']').click();await p.waitForFunction(()=>document.querySelector('#identity')?.textContent.includes('release-fixture'))}
  const waitStatus=(p,s)=>p.waitForFunction(s=>document.querySelector('#status').textContent.includes(s),s)
  await a.goto(origin);await a.waitForFunction(()=>document.querySelector('#charts .pane'))
  await a.locator('#chart-type').selectOption('heikin')
  await a.locator('#save').click()
  const v=await a.evaluate(()=>JSON.parse(localStorage.getItem('charts-v1')))
  v.panes[0].pine=[{name:'fixture live',source:'//@version=6\nindicator("fixture")\nplot(close)',mode:'indicator',placement:'main',input:'raw',auto:true}]
  v.panes[0].drawingsByMarket={'HYPERLIQUID:PERP:BTC:USD:TRADE':[{id:'fixture-wave',name:'PE_ElliottImpulse',points:Array.from({length:6},(_,i)=>({timestamp:10000+i*3600000,value:100+i}))}]}
  const {defaultGeometry}=await import('file://'+path.resolve('public/multilayout.mjs'))
  v.layout=3;v.panes=[v.panes[0],{...structuredClone(v.panes[0]),coin:'ETH',syncGroup:'B'},{...structuredClone(v.panes[0]),coin:'SOL',syncGroup:'none'}];v.panes[0].syncGroup='A'
  v.layoutGeometry={...defaultGeometry(3,'main-left'),order:[1,0,2],view:'scroll',sizes:{0:{width:550,height:650}}};v.syncGroups={A:{syncSymbol:false},B:{syncPeriod:true}}
  await a.evaluate(v=>localStorage.setItem('charts-v1',JSON.stringify(v)),v)
  await signIn(a,'register');await a.locator('#save').click();await waitStatus(a,'已保存版本 1')
  await signIn(z,'login');z.once('dialog',d=>d.accept());await z.locator('#load').click();await waitStatus(z,'已加载版本 1')
  assert.deepEqual(await z.evaluate(()=>JSON.parse(localStorage.getItem('charts-v1'))),v)
  await z.evaluate(()=>{const v=JSON.parse(localStorage.getItem('charts-v1'));v.theme='light';localStorage.setItem('charts-v1',JSON.stringify(v))})
  await z.locator('#save').click();await waitStatus(z,'已保存版本 2')
  await a.locator('#save').click();await waitStatus(a,'账户工作区已有版本 2')
  a.once('dialog',d=>d.dismiss());await a.locator('#save').click();await a.waitForTimeout(150)
  await z.reload();z.once('dialog',d=>d.accept());await z.locator('#load').click();await waitStatus(z,'已加载版本 2')
  assert.equal(await z.evaluate(()=>JSON.parse(localStorage.getItem('charts-v1')).theme),'light')
  a.once('dialog',d=>d.accept());await a.locator('#load').click();await waitStatus(a,'已加载版本 2')
  assert.equal(await a.evaluate(()=>JSON.parse(localStorage.getItem('charts-v1')).theme),'light')
  assert.deepEqual(errors,[]);console.log('PASS: actual two browser contexts, chart/Pine/multi-anchor drawings, layout geometry and sync groups, version 1→2, stale save conflict, cancel replacement and restore')
 }finally{await b.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
