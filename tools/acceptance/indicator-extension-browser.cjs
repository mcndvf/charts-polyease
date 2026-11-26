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
 const {indicatorDefinitions}=await import('file://'+path.resolve('public/indicators.mjs'))
 assert.deepEqual([...names].sort(),Object.keys(indicatorDefinitions).filter(n=>n!=='SMA').sort()); console.log('CATALOG COUNT',names.length)
 const {thirdBatchDefinitions,fourthBatchDefinitions}=await import('file://'+path.resolve('public/indicator-math.mjs')); const batch=[...thirdBatchDefinitions,...fourthBatchDefinitions].map(d=>d.name);const part=Number(process.env.PART??0),parts=Number(process.env.PARTS??1);const cases=process.env.NAMES?process.env.NAMES.split(","):desktop?batch.filter((_,i)=>i%parts===part):['JMA','KALMAN','REGCHANNEL','FRACTAL_CONFIRMED','FVG_CONFIRMED','RETURN_VAR','FORECAST_RMSE','CORWIN_SCHULTZ','ALLIGATOR','PIVOT_CLASSIC','VFI','SAMPLE_ENTROPY'];
 for(const name of cases){
  await picker('indicator',name);
  // The existing mobile header deliberately scrolls horizontally. Verify
  // the layer control after scrolling it into view, as a mobile user can.
  if(!desktop){const header=p.locator('#charts .pane.selected .chart-layer-header-group .chart-layer-menu-toggle');if(await header.count())await header.scrollIntoViewIfNeeded()}
  await positioned()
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

 assert.deepEqual(errors,[]); console.log('PASS '+cases.length+' browser lifecycles, JS errors=0');
 }finally{await b.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
