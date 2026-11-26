const {chromium,webkit}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const {startAccounts}=await import('file://'+path.resolve('services/accounts/server.mjs')),{server,origin}=await startAccounts({port:0,database:':memory:',production:false})
 const safari=process.env.BROWSER==='webkit',b=await (safari?webkit:chromium).launch(safari?{headless:true}:{executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
 try{
 for(const viewport of [{width:1440,height:900},{width:390,height:844},{width:320,height:568},{width:844,height:390}]){
  const mobile=viewport.width<900,p=await b.newPage({viewport,isMobile:mobile,hasTouch:mobile}),errors=[],tap=loc=>loc[mobile?'tap':'click']()
  p.setDefaultTimeout(12000);p.on('pageerror',e=>errors.push(e.message))
  await p.route('https://api.hyperliquid.xyz/info',async r=>{const q=r.request().postDataJSON(),universe=q.dex?[]:[{name:'BTC'},{name:'ETH'},{name:'SOL'}];if(q.type==='meta')return r.fulfill({json:{universe}});if(q.type==='spotMetaAndAssetCtxs')return r.fulfill({json:[{tokens:[{index:0,name:'USDC'},{index:1,name:'BTC'}],universe:[{name:'@10',tokens:[1,0]}]},[{coin:'@10',dayNtlVlm:'100'}]]});if(q.type==='metaAndAssetCtxs')return r.fulfill({json:[{universe},universe.map(()=>({dayNtlVlm:'100'}))]});return r.fulfill({json:[]})})
  await p.routeWebSocket('wss://api.hyperliquid.xyz/ws',ws=>ws.onMessage(()=>{}))
  await p.goto(origin)
  if(!mobile)await p.locator('#welcome-connect').click()
  await p.waitForFunction(()=>document.querySelector('#chart-welcome').hidden)
  const order=['pane-reorder','pane-group','symbol','pane-compare-add','pane-period','pane-more','pane-share-x','pane-focus']
  const snapshot=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('charts-v1')))
  const open=async loc=>{await tap(loc);await p.locator('#dialog.comparison-sheet').waitFor();await tap(p.locator('#dialog button[value=cancel]'))}
  const inspect=async n=>{
   const report=await p.evaluate(()=>[...document.querySelectorAll('#charts .paneHeader')].map(h=>[...h.children].filter(x=>x.matches('button,select,b')).map(x=>({name:x.tagName==='B'?'symbol':x.className,hidden:x.hidden,disabled:x.disabled??false}))))
   assert.equal(report.length,n)
   for(const row of report){assert.deepEqual(row.map(x=>x.name),order);assert.ok(row.every(x=>!x.hidden));assert.equal(row.find(x=>x.name==='pane-focus').disabled,n===1);assert.equal(row.find(x=>x.name==='pane-compare-add').disabled,false)}
   const plus=p.locator('#compare-market'),r=await plus.boundingBox();assert.ok(r&&r.width>=28&&r.x>=0&&r.x+r.width<=viewport.width+1,JSON.stringify({n,r,viewport}))
   await open(plus)
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  }
  for(let n=1;n<=16;n++){await p.locator('#layout').selectOption(String(n));await inspect(n)}
  // All supported layout shapes and modes at representative count; pane-local
  // plus and global plus target the active pane, never change a peer config.
  await p.locator('#layout').selectOption('4')
  for(const shape of ['grid','horizontal','vertical','main-left','main-top']){
   await tap(p.locator('#layout-designer'));const sel=p.locator('#dialogBody select');await sel.nth(2).selectOption(shape);await tap(p.locator('#confirm'));await p.waitForFunction(s=>document.querySelector('#charts').dataset.shape===s,shape)
   await inspect(4)
  }
  // On landscape, the display selector moves into the mobile tools sheet.
  const mode=async v=>{if(mobile&&viewport.height<=500&&!await p.locator('#mobile-tools-sheet').isVisible())await tap(p.locator('#mobile-more'));else if(mobile&&viewport.width===320&&viewport.height>500){};await p.locator('#layout-view').selectOption(v);if(await p.locator('#mobile-tools-sheet').isVisible())await tap(p.locator('#mobile-tools-close'))}
  for(const view of ['fit','scroll','tabs']){
   await mode(view);await p.waitForFunction(v=>document.querySelector('#charts').dataset.view===v,view);await inspect(4)
   if(view==='tabs')await tap(p.locator('#chart-tabs button[data-pane-index="2"]'))
   const pane=p.locator('#charts .pane.selected');await open(pane.locator('.pane-compare-add'))
  }
  const before=await snapshot(),i=2
  await tap(p.locator('#compare-market'));await p.locator('[data-compare-coin="ETH"]').check();await tap(p.locator('#confirm'))
  await p.waitForFunction(()=>JSON.parse(localStorage.getItem('charts-v1')).panes[2].compares?.some(c=>c.coin==='ETH'))
  const after=await snapshot();for(const j of [0,1,3])assert.deepEqual(after.panes[j],before.panes[j])
  await p.locator('#layout').selectOption('1');await inspect(1);await open(p.locator('#charts .pane.selected .pane-compare-add'))
  await p.locator('#layout').selectOption('4');await inspect(4);assert.ok((await snapshot()).panes[2].compares.some(c=>c.coin==='ETH'))
  assert.deepEqual(errors,[]);console.log('PASS',JSON.stringify(viewport),'1–16 counts, five shapes, three view modes, global/pane plus, consistent controls, peer isolation, retained comparison, zero overflow/JS errors')
  await p.close()
 }
 }finally{await b.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
