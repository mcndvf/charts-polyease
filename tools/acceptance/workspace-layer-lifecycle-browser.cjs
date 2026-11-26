const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const {startAccounts}=await import('file://'+path.resolve('services/accounts/server.mjs')), {server,origin}=await startAccounts({port:0,database:':memory:',production:false})
 const b=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
 try{
 const desktop=process.env.DESKTOP==='1',p=await b.newPage({viewport:desktop?{width:1440,height:900}:{width:390,height:844},isMobile:!desktop,hasTouch:!desktop,deviceScaleFactor:desktop?1:2}),errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(10000)
 await p.addInitScript(()=>{
  const original=CanvasRenderingContext2D.prototype.fillText
  window.__legendText=[]
  CanvasRenderingContext2D.prototype.fillText=function(text,x,y,...rest){
   const c=this.canvas
   if(c instanceof HTMLCanvasElement&&c.closest('#charts .canvas')&&window.__recordLegend){
    const a=this.getTransform(),m=this.measureText(String(text)),r=c.getBoundingClientRect(),sx=r.width/c.width,sy=r.height/c.height
    const left=r.left+(a.a*(x-m.actualBoundingBoxLeft)+a.e)*sx,right=r.left+(a.a*(x+m.actualBoundingBoxRight)+a.e)*sx
    const top=r.top+(a.d*(y-m.actualBoundingBoxAscent)+a.f)*sy,bottom=r.top+(a.d*(y+m.actualBoundingBoxDescent)+a.f)*sy
    if([left,right,top,bottom].every(Number.isFinite)&&right>left&&bottom>top)window.__legendText.push({text:String(text),left,right,top,bottom})
   }
   return original.call(this,text,x,y,...rest)
  }
 })
 const prices=[100,106,103,100,110,108,99,105,102,111],base=Math.floor(Date.now()/3600000)*3600000
 await p.route('https://api.hyperliquid.xyz/info',async r=>{const q=r.request().postDataJSON();if(q.type==='spotMetaAndAssetCtxs')return r.fulfill({json:[{tokens:[{index:0,name:'USDC'},{index:1,name:'BTC'}],universe:[{name:'@10',tokens:[1,0]}]},[{coin:'@10',dayNtlVlm:'100'}]]});if(q.type==='metaAndAssetCtxs'){const universe=q.dex?[]:[{name:'BTC'},{name:'ETH'},{name:'SOL'}];return r.fulfill({json:[{universe},universe.map(()=>({dayNtlVlm:'100'}))]})};if(q.type==='meta')return r.fulfill({json:{universe:[{name:'BTC'},{name:'ETH'},{name:'SOL'}]}});if(q.type==='recentTrades')return r.fulfill({json:prices.map((px,i)=>({coin:q.coin??'BTC',tid:i+1,time:base+i*1000+1000,px:String(px),sz:String(i+1),side:i%2?'A':'B'}))});if(!q.req)return r.fulfill({json:q.type==='allMids'?{BTC:'500',ETH:'100',SOL:'50'}:[]});const req=q.req,ms={'1h':3600000,'1m':60000,'5m':300000,'15m':900000,'4h':14400000,'1d':86400000,'1w':604800000}[req.interval],start=Math.floor(req.endTime/ms)*ms-499*ms;return r.fulfill({json:Array.from({length:500},(_,i)=>({s:req.coin,i:req.interval,t:start+i*ms,T:start+(i+1)*ms-1,o:String(100+i),h:String(104+i),l:String(98+i),c:String(102+i),v:'10'}))})})
 await p.routeWebSocket('wss://api.hyperliquid.xyz/ws',ws=>ws.onMessage(()=>{}))
 await p.route('**/vendor/klinecharts.min.js*',async r=>{const res=await r.fetch();await r.fulfill({response:res,body:(await res.text())+';window.__charts=new WeakMap();{const k=window.klinecharts;window.klinecharts={...k,init:(el,...args)=>{const c=k.init(el,...args);window.__charts.set(el,c);return c}}}'})})
 await p.route('**/observed-view.mjs',async r=>{const res=await r.fetch();await r.fulfill({response:res,body:(await res.text())+'\nconst originalResize=ObservedView.prototype.resize;ObservedView.prototype.resize=function(){window.__observed??=new WeakMap();window.__observed.set(this.root,this);return originalResize.call(this)};'})})

 const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('charts-v1')))
 const current=()=>p.evaluate(()=>window.__charts.get(document.querySelector('#charts .pane.selected .canvas')).getDataList().length)
 const ready=()=>p.waitForFunction(()=>window.__charts?.get(document.querySelector('#charts .pane.selected .canvas'))?.getDataList().length===500)
 const picker=async(kind,key)=>{if(desktop){await p.locator(kind==='chart'?'#chart-type':'#indicator').selectOption(key);return}await p.locator('#mobile-'+kind+'-picker')[desktop?'click':'tap']();if(kind==='indicator'){await p.locator('#indicator-center-search').fill(key);await p.locator('[data-indicator-add="'+key+'"]')[desktop?'click':'tap']()}else{await p.locator('#ux-search').fill(key);await p.locator('[data-ux-key="'+kind+':'+key+'"]')[desktop?'click':'tap']()}}
 const layers=()=>p.locator('#charts .pane.selected .chart-layer')
 const activate=async(row,selector)=>{
  const group=row.locator('xpath=ancestor::div[contains(concat(" ",normalize-space(@class)," ")," chart-layer-group ")]')
  const toggle=await group.count()?group.locator('.chart-layer-menu-toggle'):p.locator('#charts .pane.selected .chart-layer-header-group .chart-layer-menu-toggle')
  if(await toggle.count()&&await toggle.getAttribute('aria-expanded')==='false')await toggle[desktop?'click':'tap']()
  if(await row.locator('xpath=ancestor::div[contains(concat(" ",normalize-space(@class)," ")," chart-layer-panel ")]').count()){
   await p.waitForFunction(()=>{
    const pane=document.querySelector('#charts .pane.selected'),panel=pane.querySelector('.chart-layer-panel'),body=pane.querySelector('.chart-body'),menu=panel.querySelector('.chart-layer-menu')
    return !panel.hidden&&menu.getBoundingClientRect().top>=pane.querySelector('.paneHeader').getBoundingClientRect().bottom-1&&panel.getBoundingClientRect().bottom<=body.getBoundingClientRect().top+1
   })
  }
  await row.locator(selector)[desktop?'click':'tap']()
 }
 const positioned=()=>p.waitForFunction(()=>{
  const canvas=document.querySelector('#charts .pane.selected .canvas'),chart=window.__charts?.get(canvas),bar=canvas?.querySelector('.chart-layers')
  if(!bar||!chart)return false
  const rect=canvas.getBoundingClientRect(),header=canvas.closest('.pane').querySelector('.paneHeader').getBoundingClientRect(),body=canvas.parentElement.getBoundingClientRect()
  const panel=canvas.closest('.pane').querySelector('.chart-layer-panel'),entry=canvas.closest('.pane').querySelector('.chart-layer-header-group .chart-layer-menu-toggle')
  if(getComputedStyle(bar).position!=='absolute'||Math.abs(body.top-(panel.hidden?header.bottom:panel.getBoundingClientRect().bottom))>1||(!bar.hidden&&Math.abs(bar.getBoundingClientRect().height-rect.height)>1))return false
  if(entry){const r=entry.getBoundingClientRect();if(r.width<1||r.right>header.right+1||r.top<header.top-1||r.bottom>header.bottom+1||r.bottom>body.top)return false}
  for(const group of bar.querySelectorAll('.chart-layer-group')){
   const plot=chart.getDom(group.dataset.plotId,'main')?.getBoundingClientRect(),control=group.querySelector('.chart-layer-menu-toggle')??group.querySelector('.chart-layer'),r=control.getBoundingClientRect()
   if(!plot||r.width<=0||r.height<=0||Math.abs(r.top-plot.top-3)>1.5||Math.abs(r.right-plot.right+3)>1.5||r.left<plot.left-1||r.bottom>plot.bottom+2)return false
  }
  return true
 },null,{timeout:5000})
 const native=()=>p.evaluate(()=>{const ch=window.__charts.get(document.querySelector('#charts .pane.selected .canvas'));return [...ch.getIndicatorByPaneId().values()].flatMap(m=>[...m.values()].map(i=>({name:i.name,visible:i.visible,params:i.calcParams})))})
 await p.goto(origin);if(desktop)await p.locator('#welcome-connect').click();await ready()
 while(await layers().count())await activate(layers().first(),'.chart-layer-remove')
 const names=await p.locator('#indicator option').evaluateAll(os=>os.filter(o=>o.value).map(o=>o.value))
 // Every supported indicator must actually appear, hide, show, disappear and stay deleted.
 await p.evaluate(()=>window.__originalChart=window.__charts.get(document.querySelector('#charts .pane.selected .canvas')))
 for(const name of names){
  await picker('indicator',name);await positioned()
  assert.equal(await layers().count(),1);assert.equal((await saved()).panes[0].indicators[0].name,name)
  assert.equal((await native()).filter(i=>i.name.startsWith('PE_INST')).length,1)
  await activate(layers(),'.chart-layer-visibility')
  assert.equal((await saved()).panes[0].indicators[0].visible,false);assert.equal((await native()).find(i=>i.name.startsWith('PE_INST')).visible,false)
  await activate(layers(),'.chart-layer-visibility')
  assert.equal((await native()).find(i=>i.name.startsWith('PE_INST')).visible,true)
  await activate(layers(),'.chart-layer-remove')
  assert.equal((await saved()).panes[0].indicators.length,0);assert.equal((await native()).filter(i=>i.name.startsWith('PE_INST')).length,0);assert.equal(await layers().count(),0)
  assert.ok(await p.evaluate(()=>window.__originalChart===window.__charts.get(document.querySelector('#charts .pane.selected .canvas'))))
  console.log('LIFECYCLE PASS',name)
 }

 // Exact reported configuration: one EMA on the main chart and MACD below.
 await picker('indicator','EMA');await picker('indicator','MACD');await positioned()
 const verifyGlyphs=async()=>{
  await p.evaluate(()=>{window.__legendText=[];window.__recordLegend=true;window.__charts.get(document.querySelector('#charts .pane.selected .canvas')).resize()})
  await p.waitForTimeout(220)
  const proof=await p.evaluate(()=>{
   window.__recordLegend=false
   const pane=document.querySelector('#charts .pane.selected'),header=pane.querySelector('.chart-layer-header-group .chart-layer-menu-toggle'),sub=pane.querySelector('.chart-layer-subplot .chart-layer')
   const controls=[header,sub].map(el=>{const r=el.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom}})
   const glyphs=window.__legendText
   const overlap=glyphs.filter(t=>controls.some(r=>t.left<r.right&&t.right>r.left&&t.top<r.bottom&&t.bottom>r.top))
   return {glyphs:glyphs.length,ema:glyphs.some(t=>t.text.includes('EMA')),macd:glyphs.some(t=>t.text.includes('MACD')),overlap}
  })
  assert.ok(proof.ema&&proof.macd,JSON.stringify(proof))
  assert.deepEqual(proof.overlap,[],JSON.stringify(proof))
  console.log('GLYPHS PASS EMA + MACD',JSON.stringify(proof))
 }
 for(const [width,height] of desktop?[[1440,900],[1024,768]]:[[320,568],[390,844],[414,736],[768,1024],[844,390]]){
  await p.setViewportSize({width,height});await positioned();await verifyGlyphs();console.log('SCREENSHOT CASE PASS',width,height)
 }
 await p.setViewportSize(desktop?{width:1440,height:900}:{width:390,height:844});await positioned()
 await activate(layers().filter({has:p.locator('[aria-label^="移除指标 EMA"]')}),'.chart-layer-remove')
 await activate(layers().filter({has:p.locator('[aria-label^="移除指标 MACD"]')}),'.chart-layer-remove')
 await picker('indicator','MA');await picker('indicator','MA');await picker('indicator','RSI');await positioned()
 const groups=p.locator('#charts .pane.selected .chart-layer-group')
 assert.equal(await groups.count(),2)
 assert.equal(await groups.filter({has:p.locator('.chart-layer-menu-toggle')}).count(),1)
 assert.equal(await p.locator('#charts .pane.selected .chart-layer-menu').isVisible(),false)
 const checkTextSafe=async()=>{
  const toggle=p.locator('#charts .pane.selected .chart-layer-header-group .chart-layer-menu-toggle')
  const canvas=p.locator('#charts .pane.selected .canvas'),before=await canvas.boundingBox()
  await toggle[desktop?'click':'tap']();await positioned()
  const panel=await p.locator('#charts .pane.selected .chart-layer-panel').boundingBox(),expanded=await canvas.boundingBox()
  assert.ok(panel&&panel.y+panel.height<=expanded.y+1)
  await toggle[desktop?'click':'tap']();await positioned()
  const after=await canvas.boundingBox();assert.ok(Math.abs(after.height-before.height)<2)
 }
 const sizes=desktop?[[1440,900],[1024,768]]:[[320,568],[390,844],[768,1024],[844,390]]
 for(const [width,height] of sizes){await p.setViewportSize({width,height});await positioned();await checkTextSafe();console.log('POSITION AND NO TEXT OVERLAP PASS',width,height)}
 await p.setViewportSize(desktop?{width:1440,height:900}:{width:390,height:844});await positioned()

 await activate(layers().nth(1),'.chart-layer-title');await p.locator('#dialogBody [data-param-index="0"]').fill('7');await p.locator('#confirm')[desktop?'click':'tap']()
 await p.waitForFunction(()=>JSON.parse(localStorage.getItem('charts-v1')).panes[0].indicators[1].calcParams?.[0]===7);await ready()
 await activate(layers().nth(0),'.chart-layer-remove')
 assert.deepEqual((await saved()).panes[0].indicators.map(x=>x.name),['MA','RSI']);assert.equal((await saved()).panes[0].indicators[0].calcParams[0],7)
 await picker('indicator','EMA');assert.equal(new Set((await native()).filter(i=>i.name.startsWith('PE_INST')).map(i=>i.name)).size,3)
 await picker('chart','footprint');await p.waitForFunction(()=>document.querySelector('.observed-canvas'))
 assert.equal(await layers().count(),3);await activate(layers().filter({has:p.locator('[aria-label^="移除指标 RSI"]')}),'.chart-layer-remove')
 assert.deepEqual((await saved()).panes[0].indicators.map(x=>x.name),['MA','EMA'])
 await picker('chart','candles');await ready();await positioned();assert.equal((await native()).filter(i=>i.name.startsWith('PE_INST')).length,2)
 await p.locator('#layout').selectOption('2');if(desktop)await p.locator('#charts .pane').nth(1).locator('.paneHeader').click({position:{x:14,y:12}});else await p.locator('#chart-tabs button').nth(1).tap();await ready();while(await layers().count())await activate(layers().first(),'.chart-layer-remove');await picker('indicator','RSI')
 if(desktop)await p.locator('#charts .pane').first().locator('.paneHeader').click({position:{x:14,y:12}});else await p.locator('#chart-tabs button').first().tap();await ready()
 await activate(layers().first(),'.chart-layer-remove');assert.equal((await saved()).panes[1].indicators[0].name,'RSI')
 // A comparison is a removable layer as well; remove it without altering indicators.
 if(!desktop&&await p.locator('#mobile-tools-sheet').isVisible())await p.locator('#mobile-tools-close').tap();await p.locator('#compare-market')[desktop?'click':'tap']();await p.locator('#compare-advanced')[desktop?'click':'tap']();await p.locator('#dialogBody select').nth(1).selectOption('ETH');await p.locator('#confirm')[desktop?'click':'tap']()
 await p.waitForFunction(()=>JSON.parse(localStorage.getItem('charts-v1')).panes[0].compares?.length===1);await ready()
 await activate(layers().filter({has:p.locator('.chart-layer-remove[aria-label^="移除比较市场"]')}),'.chart-layer-remove')
 assert.equal((await saved()).panes[0].compares.length,0);assert.equal((await saved()).panes[0].indicators.length,1)
 const before=await saved();await p.reload();if(desktop)await p.locator('#welcome-connect').click();await ready();await positioned();assert.deepEqual(await saved(),before)
 assert.deepEqual(errors,[]);console.log('PASS all '+names.length+' indicator lifecycle operations, duplicate-specific removal, restricted chart cleanup, independent panes, comparison removal, reload; JS errors=0')
 }finally{await b.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
