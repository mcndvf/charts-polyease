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
 await p.goto(process.env.APP_ORIGIN||origin);if(desktop)await p.locator('#welcome-connect').click();await ready()
 while(await layers().count())await activate(layers().first(),'.chart-layer-remove')

 const {guideNames}=await import('file://'+path.resolve('public/indicator-guide.mjs'))
 const actual=await p.locator('#indicator option').evaluateAll(os=>os.filter(o=>o.value).map(o=>o.value))
 assert.equal(actual.length,504);assert.deepEqual([...actual].sort(),[...guideNames].sort())
 const open=()=>p.locator(desktop?'#indicator-catalog':'#mobile-indicator-picker')[desktop?'click':'tap']()
 const click=selector=>p.locator(selector)[desktop?'click':'tap']()
 const search=async q=>{await p.locator('#indicator-center-search').fill(q);await p.locator('.ic-list').waitFor()}
 await open();await p.locator('.ic-question').first().waitFor();assert.equal(await p.locator('.ic-question').count(),6)
 assert.equal(await p.locator('.ic-row').count(),12);await p.screenshot({path:'/tmp/charts-indicator-center-'+(desktop?'desktop':'mobile')+'.png'})
 await click('.ic-question:nth-child(2)');assert.equal(await p.locator('.ic-row-open').first().getAttribute('data-indicator-name'),'RSI')
 await search('判断趋势');assert.ok(await p.locator('.ic-row').count()>0);await search('相对强弱指数');await p.locator('[data-indicator-name=RSI]').waitFor()
 await click('[data-indicator-name=RSI]');await p.locator('.ic-preview svg').waitFor();assert.match(await p.locator('.ic-details').innerText(),/70/);assert.equal(await p.locator('.ic-preview svg path').count(),1)
 await p.screenshot({path:'/tmp/charts-indicator-detail-'+(desktop?'desktop':'mobile')+'.png'})
 if(!desktop)await click('.ic-back')
 await click('[data-indicator-star=RSI]');await click('#confirm')
 await p.waitForFunction(()=>JSON.parse(localStorage.getItem('charts-v1')).indicatorFavorites?.includes('RSI'));assert.ok((await saved()).indicatorFavorites.includes('RSI'))
 await open();await click('[data-indicator-group=favorites]');assert.equal(await p.locator('.ic-row').count(),1);await click('[data-indicator-add=RSI]')
 assert.equal((await saved()).panes[0].indicators[0].name,'RSI')
 await p.waitForFunction(()=>{const c=window.__charts.get(document.querySelector('#charts .pane.selected .canvas'));return [...c.getIndicatorByPaneId().values()].flatMap(m=>[...m.values()]).some(i=>i.result?.at(-1)?.p0===100)})
 await activate(layers(),'.chart-layer-info')
 await p.locator('.ic-live .ic-values strong').waitFor();assert.equal(await p.locator('.ic-live .ic-values strong').first().textContent(),'100')
 await click('#confirm');await open();await click('[data-indicator-group=recent]');assert.equal(await p.locator('.ic-row-open').first().getAttribute('data-indicator-name'),'RSI')
 await click('[data-indicator-group=presets]');await click('[data-indicator-set=starter]')
 assert.deepEqual((await saved()).panes[0].indicators.map(x=>x.name).sort(),['EMA','RSI','VOL'])
 await open();await search('FORECAST_RMSE');await click('[data-indicator-name=FORECAST_RMSE]');assert.equal(await p.locator('.ic-preview svg').count(),1)
 await click('#confirm')
 // Check the user can browse all 504 without rendering the entire DOM list.
 await open();await click('[data-indicator-group=all]');assert.match(await p.locator('.ic-count').innerText(),/510/);assert.equal(await p.locator('.ic-row').count(),40);await click('.ic-more');assert.equal(await p.locator('.ic-row').count(),80)
 await search('zzzz_no_such_indicator');assert.equal(await p.locator('.ic-row').count(),0);await click('#confirm')
 assert.deepEqual(errors,[]);console.log('PASS 504 catalogue; 6 intent questions; Chinese search; preview; favorites; current values; recent; set; pagination; JS errors=0',desktop?'desktop':'mobile')
 }finally{await b.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
