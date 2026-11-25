const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const {startAccounts}=await import('file://'+path.resolve('services/accounts/server.mjs')), {server,origin}=await startAccounts({port:0,database:':memory:',production:false})
 const b=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
 try{
 const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2}),errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(10000)
 const prices=[100,106,103,100,110,108,99,105,102,111],base=Math.floor(Date.now()/3600000)*3600000
 await p.route('https://api.hyperliquid.xyz/info',async r=>{const q=r.request().postDataJSON();if(q.type==='meta')return r.fulfill({json:{universe:[{name:'BTC'},{name:'ETH'},{name:'SOL'}]}});if(q.type==='recentTrades')return r.fulfill({json:prices.map((px,i)=>({coin:q.coin??'BTC',tid:i+1,time:base+i*1000+1000,px:String(px),sz:String(i+1),side:i%2?'A':'B'}))});const req=q.req,ms={'1h':3600000,'1m':60000,'5m':300000,'15m':900000,'4h':14400000,'1d':86400000,'1w':604800000}[req.interval],start=Math.floor(req.endTime/ms)*ms-499*ms;return r.fulfill({json:Array.from({length:500},(_,i)=>({s:req.coin,i:req.interval,t:start+i*ms,T:start+(i+1)*ms-1,o:String(100+i),h:String(104+i),l:String(98+i),c:String(102+i),v:'10'}))})})
 await p.routeWebSocket('wss://api.hyperliquid.xyz/ws',ws=>ws.onMessage(()=>{}))
 await p.route('**/vendor/klinecharts.min.js*',async r=>{const res=await r.fetch();await r.fulfill({response:res,body:(await res.text())+';window.__charts=new WeakMap();{const k=window.klinecharts;window.klinecharts={...k,init:(el,...args)=>{const c=k.init(el,...args);window.__charts.set(el,c);return c}}}'})})
 await p.route('**/observed-view.mjs',async r=>{const res=await r.fetch();await r.fulfill({response:res,body:(await res.text())+'\nconst originalResize=ObservedView.prototype.resize;ObservedView.prototype.resize=function(){window.__observed??=new WeakMap();window.__observed.set(this.root,this);return originalResize.call(this)};'})})

 const catalog=await import('file://'+path.resolve('public/drawing-catalog.mjs')),shapes=await import('file://'+path.resolve('public/drawing-shapes.mjs'))
 const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('charts-v1')))
 const drawings=()=>p.evaluate(()=>Object.values(JSON.parse(localStorage.getItem('charts-v1')).panes[0].drawingsByMarket).flat())
 const ready=()=>p.waitForFunction(()=>window.__charts?.get(document.querySelector('#charts .pane.selected .canvas'))?.getDataList().length===500)
 const cdp=await p.context().newCDPSession(p)
 await p.goto(origin);await p.locator('#welcome-connect').tap();await ready()
 const names=await p.locator('#draw-tool option').evaluateAll(os=>os.slice(1).map(o=>o.value))
 const counts=await p.evaluate(()=>Object.fromEntries(klinecharts.getSupportedOverlays().map(n=>[n,new (klinecharts.getOverlayClass(n))().totalStep-1])))
 const results=[]
 for(const name of names.filter((x,i)=>i%6===Number(process.env.SHARD||0))){
  let stage='entry'
  try{
   await p.locator('#clearDraw').tap();await p.locator('#mobile-drawing-picker').tap()
   await p.locator('#ux-search').fill(name);await p.locator('[data-ux-key="drawing:'+name+'"]').tap({timeout:3000})
   stage='configuration'
   if(['PE_VolumeProfile','PE_AnchoredProfile'].includes(name)){await p.locator('#dialogBody input[type=number]').fill('10');await p.locator('#confirm').tap()}
   if(['simpleAnnotation','simpleTag'].includes(name)||catalog.textDrawing(name)){await p.locator('#dialogBody input[type=text]').fill('测试');await p.locator('#confirm').tap()}
   await p.waitForTimeout(200)
   stage='touch anchors'
   const count=Object.hasOwn(shapes.EXTRA_DRAWINGS,name)?shapes.extraSteps(name):counts[name]??2
   const r=await p.evaluate(()=>{const c=window.__charts.get(document.querySelector('#charts .pane.selected .canvas')),b=c.getDom('candle_pane','main').getBoundingClientRect();return {x:b.x,y:b.y,w:b.width,h:b.height}})
   const pts=Array.from({length:Math.max(8,count)},(_,i)=>({x:Math.round(r.x+r.w*(.14+.085*i)),y:Math.round(r.y+r.h*(i%2?.65:.3)),id:1}))
   if(['PE_Brush','PE_Highlighter'].includes(name)){await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[pts[0]]});for(let i=1;i<=12;i++){await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:Math.round(pts[0].x+(pts[2].x-pts[0].x)*i/12),y:Math.round(pts[0].y+(pts[2].y-pts[0].y)*i/12+Math.sin(i/3)*10),id:1}]});await p.waitForTimeout(16)}await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})}
   else if(catalog.freeDrawing(name)){for(const pt of pts.slice(0,4)){await p.touchscreen.tap(pt.x,pt.y);await p.waitForTimeout(220)}await p.locator('#mobile-draw-finish').tap()}
   else for(const pt of pts.slice(0,count)){await p.touchscreen.tap(pt.x,pt.y);await p.waitForTimeout(220)}
   await p.waitForFunction(n=>Object.values(JSON.parse(localStorage.getItem('charts-v1')).panes[0].drawingsByMarket).flat().some(x=>x.name===n),name,{timeout:2000})
   const d=(await drawings()).find(x=>x.name===name);assert.ok(d.points.every(x=>Number.isFinite(x.value)&&Number.isFinite(x.timestamp)))
   stage='undo redo';await p.locator('#undo-draw').tap();assert.ok(!(await drawings()).some(x=>x.id===d.id));await p.locator('#redo-draw').tap();assert.deepEqual((await drawings()).find(x=>x.id===d.id),d)
   results.push({name,pass:true});console.log('PASS',name,d.points.length)
  }catch(e){results.push({name,pass:false,stage,error:e.message.split('\n')[0]});console.log('FAIL',name,stage,e.message.split('\n')[0]);if(await p.locator('#dialog').isVisible())await p.locator('#dialog button[value=cancel]').tap().catch(()=>{});if(await p.locator('#ux-picker').isVisible())await p.locator('#ux-close').tap().catch(()=>{});if(await p.locator('#mobile-draw-cancel').isVisible())await p.locator('#mobile-draw-cancel').tap().catch(()=>{})}
 }
 console.log('SUMMARY',JSON.stringify({results,errors}));assert.deepEqual(errors,[]);assert.ok(results.every(x=>x.pass))
 }finally{await b.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
