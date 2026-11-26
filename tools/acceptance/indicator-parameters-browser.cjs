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


 const click=selector=>p.locator(selector)[desktop?'click':'tap']()
 const open=()=>click(desktop?'#indicator-catalog':'#mobile-indicator-picker')
 const select=async name=>{await open();await p.locator('#indicator-center-search').fill(name);await click('[data-indicator-name="'+name+'"]')}
 const param=i=>p.locator('#dialogBody .ip-input[data-param-index="'+i+'"]')
 const waitParams=async expected=>p.waitForFunction(v=>JSON.stringify(JSON.parse(localStorage.getItem('charts-v1')).panes[0].indicators.map(x=>[x.name,x.calcParams]))===JSON.stringify(v),expected)
 const edit=async row=>{await activate(row,'.chart-layer-title');await p.locator('.indicator-instance-editor').waitFor()}
 await select('MACD')
 assert.equal(await param(0).inputValue(),'12');assert.equal(await param(1).inputValue(),'26');assert.equal(await param(2).inputValue(),'9')
 assert.match(await p.locator('.ip-field').first().innerText(),/快线周期/)
 await param(0).fill('30');assert.equal(await p.locator('.ic-use').isDisabled(),true);assert.match(await p.locator('.ip-error').innerText(),/快线周期/)
 await param(0).fill('');assert.equal(await p.locator('.ic-use').isDisabled(),true);assert.equal(await param(0).getAttribute('aria-invalid'),'true')
 await click('.ip-reset');assert.equal(await param(0).inputValue(),'12');assert.equal(await p.locator('.ic-use').isDisabled(),false)
 await p.locator('.ip-preset').first()[desktop?'click':'tap']();assert.equal(await param(0).inputValue(),'8')
 await click('button[data-indicator-use=MACD]');await waitParams([['MACD',[8,21,5]]])
 await select('BOLL')
 const path0=await p.locator('.ic-preview svg path').first().getAttribute('d')
 await param(1).fill('2.5');await p.waitForFunction(old=>document.querySelector('.ic-preview svg path')?.getAttribute('d')!==old,path0)
 await p.screenshot({path:'/tmp/charts-params-'+(desktop?'desktop':'mobile')+'.png'})
 await click('[data-indicator-use=BOLL]');await waitParams([['MACD',[8,21,5]],['BOLL',[20,2.5]]])
 // Editing a single instance, live validation, duplicate without changing original.
 await edit(layers().filter({has:p.locator('[aria-label^="编辑 BOLL"]')}))
 await param(0).fill('30');await param(1).fill('3');await click('.ip-duplicate')
 await waitParams([['MACD',[8,21,5]],['BOLL',[20,2.5]],['BOLL',[30,3]]])
 // Use existing single layer edit on MACD, reset, then cancel invalid draft.
 await edit(layers().filter({has:p.locator('[aria-label^="编辑 MACD"]')}))
 await param(0).fill('100');assert.equal(await p.locator('#confirm').isDisabled(),true);assert.equal(await p.locator('.ip-duplicate').isDisabled(),true)
 await click('#dialog button[value=cancel]');await waitParams([['MACD',[8,21,5]],['BOLL',[20,2.5]],['BOLL',[30,3]]])
 await select('EMA');await click('[data-param-action=add]');await param(2).fill('99');assert.equal(await p.locator('.ip-input').count(),3)
 await click('[data-param-action=remove]');assert.equal(await p.locator('.ip-input').count(),2)
 await click('[data-param-action=remove]');assert.equal(await p.locator('.ip-input').count(),1);assert.equal(await p.locator('[data-param-action=remove]').isDisabled(),true)
 await param(0).fill('7');await click('[data-indicator-use=EMA]');await waitParams([['MACD',[8,21,5]],['BOLL',[20,2.5]],['BOLL',[30,3]],['EMA',[7]]])
 await select('ALMA');await param(1).fill('.9');await param(2).fill('8');await click('[data-indicator-use=ALMA]')
 await waitParams([['MACD',[8,21,5]],['BOLL',[20,2.5]],['BOLL',[30,3]],['EMA',[7]],['ALMA',[9,.9,8]]])
 await select('BBW');assert.equal(await param(3).locator('option').count(),17);await param(3).selectOption('1');assert.equal(await p.locator('.ic-use').isDisabled(),false);await click('#confirm')
 await select('OBV');assert.equal(await p.locator('.ip-input').count(),0);assert.equal(await p.locator('.ic-use').isDisabled(),false);await click('#confirm')
 await select('RSI');await param(0).fill('0');await click('#confirm');assert.equal(await p.locator('#dialog').evaluate(d=>d.open),false)
 // Reopen after invalid input; no disabled state leaks to subsequent dialogs.
 await select('RSI');assert.equal(await param(0).inputValue(),'14');await click('#confirm')
 assert.deepEqual(errors,[]);console.log('PASS structured parameter editor, custom add, live preview, invalid state, reset, presets, duplicate, variable periods, decimals, enum, fixed algorithm, cancel; '+(desktop?'desktop':'mobile'))
 }finally{await b.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
