const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const {startAccounts}=await import('file://'+path.resolve('services/accounts/server.mjs')), {server,origin}=await startAccounts({port:0,database:':memory:',production:false})
 const b=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
 try{
 const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2,locale:'zh-CN'}),errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(10000)
 const prices=[100,106,103,100,110,108,99,105,102,111],base=Math.floor(Date.now()/3600000)*3600000
 await p.route(/https:\/\/api(?:-ui)?\.hyperliquid\.xyz\/info$/,async r=>{const q=r.request().postDataJSON();if(q.type==='spotMetaAndAssetCtxs')return r.fulfill({json:[{tokens:[{index:0,name:'USDC'},{index:1,name:'BTC'}],universe:[{name:'@10',tokens:[1,0]}]},[{coin:'@10',dayNtlVlm:'100'}]]});if(q.type==='metaAndAssetCtxs'){const universe=q.dex?[]:[{name:'BTC'},{name:'ETH'},{name:'SOL'}];return r.fulfill({json:[{universe},universe.map(()=>({dayNtlVlm:'100'}))]})};if(q.type==='meta')return r.fulfill({json:{universe:[{name:'BTC'},{name:'ETH'},{name:'SOL'}]}});if(q.type==='recentTrades')return r.fulfill({json:prices.map((px,i)=>({coin:q.coin??'BTC',tid:i+1,time:base+i*1000+1000,px:String(px),sz:String(i+1),side:i%2?'A':'B'}))});if(q.type==='perpDexs')return r.fulfill({json:[null]});if(q.type!=='candleSnapshot')return r.fulfill({json:[]});const req=q.req,ms={'1h':3600000,'1m':60000,'5m':300000,'15m':900000,'4h':14400000,'1d':86400000,'1w':604800000}[req.interval],start=Math.floor(req.endTime/ms)*ms-499*ms;return r.fulfill({json:Array.from({length:500},(_,i)=>({s:req.coin,i:req.interval,t:start+i*ms,T:start+(i+1)*ms-1,o:String(100+i),h:String(104+i),l:String(98+i),c:String(102+i),v:'10'}))})})
 await p.routeWebSocket(/wss:\/\/api(?:-ui)?\.hyperliquid\.xyz\/ws/,ws=>ws.onMessage(()=>{}))
 await p.route('**/vendor/klinecharts.min.js*',async r=>{const res=await r.fetch();await r.fulfill({response:res,body:(await res.text())+';window.__charts=new WeakMap();{const k=window.klinecharts;window.klinecharts={...k,init:(el,...args)=>{const c=k.init(el,...args);window.__charts.set(el,c);return c}}}'})})
 await p.route('**/observed-view.mjs',async r=>{const res=await r.fetch();await r.fulfill({response:res,body:(await res.text())+'\nconst originalResize=ObservedView.prototype.resize;ObservedView.prototype.resize=function(){window.__observed??=new WeakMap();window.__observed.set(this.root,this);return originalResize.call(this)};'})})

 // Native OS handoff cannot run in headless Chrome. Exercise its exact contract
 // with a File-receiving share target and assert the click is still activated.
 await p.evaluate(()=>{})
 await p.addInitScript(()=>{
  window.__shares=[];window.__shareMode='native'
  Object.defineProperty(navigator,'canShare',{configurable:true,value:({files})=>window.__shareMode!=='fallback'&&files?.length===1&&files[0].type==='image/png'})
  Object.defineProperty(navigator,'share',{configurable:true,value:async data=>{
   window.__shares.push({file:data.files[0],text:data.text,active:navigator.userActivation.isActive})
   if(window.__shareMode==='cancel')throw new DOMException('User cancelled','AbortError')
   if(window.__shareMode==='failure')throw new DOMException('Unavailable','NotAllowedError')
  }})
  window.__exports=[];window.__drawnText=[]
  const fill=CanvasRenderingContext2D.prototype.fillText,draw=CanvasRenderingContext2D.prototype.drawImage
  CanvasRenderingContext2D.prototype.fillText=function(t,...args){
   if(this.canvas.closest('#charts')&&String(t).includes('我的'))window.__drawnText.push(String(t))
   if(!this.canvas.isConnected)window.__exports.push({text:String(t),x:args[0],y:args[1],w:this.canvas.width,h:this.canvas.height})
   return fill.call(this,t,...args)
  }
  CanvasRenderingContext2D.prototype.drawImage=function(img,...args){
   if(!this.canvas.isConnected&&img instanceof HTMLCanvasElement&&img.closest('#charts'))window.__exports.push({layer:true,overlay:img.parentElement?.querySelectorAll('canvas').length>1,args,w:img.width,h:img.height})
   return draw.call(this,img,...args)
  }
 })
 const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('charts-v1')))
 const nativeReady=()=>p.waitForFunction(()=>window.__charts?.get(document.querySelector('#charts .pane.selected .canvas'))?.getDataList().length===500)
 const capture=()=>p.evaluate(async()=>{
  const s=window.__shares.at(-1),bm=await createImageBitmap(s.file),c=document.createElement('canvas');c.width=bm.width;c.height=bm.height;const ctx=c.getContext('2d');ctx.drawImage(bm,0,0)
  const d=ctx.getImageData(0,0,c.width,c.height).data
  // Real encoded image, not a placeholder. Pixel content and drawn footer are checked.
  let colors=new Set();for(let i=0;i<d.length;i+=97*4)colors.add((d[i]<<16)|(d[i+1]<<8)|d[i+2])
  let sum=0;for(let i=0;i<d.length;i+=4)sum=(sum+d[i]*3+d[i+1]*5+d[i+2]*7)>>>0
  const bytes=new Uint8Array(await s.file.arrayBuffer());return {active:s.active,text:s.text,name:s.file.name,type:s.file.type,width:c.width,height:c.height,bytes:bytes.length,colors:colors.size,sum,signature:[...bytes.slice(0,8)],watermark:window.__exports.filter(x=>x.text==='chats.polyease.app').at(-1),layers:window.__exports.filter(x=>x.layer).length}
 })
 const tapShare=async()=>{const count=await p.evaluate(()=>{window.__exports=[];return window.__shares.length});await p.locator('#charts .pane.selected .pane-share-x').tap();await p.locator('#chart-share-dialog[open]').waitFor();assert.equal(await p.evaluate(()=>window.__shares.length),count);await p.locator('#chart-share-native').tap();await p.waitForFunction(n=>window.__shares.length===n+1,count);if(await p.evaluate(()=>window.__shareMode==='native'))await p.locator('#chart-share-dialog').waitFor({state:'hidden'})}
 await p.route(origin+'/',r=>r.fulfill({path:path.resolve('public/index.html'),contentType:'text/html'}))
 await p.route(origin+'/workspace.bundle.js?*',r=>r.fulfill({path:path.resolve('public/workspace.bundle.js'),contentType:'text/javascript'}))
 await p.goto(origin);await nativeReady()
 await p.locator('#symbol').selectOption('ETH');await p.locator('#periods button[data-period="1w"]').tap();await p.waitForFunction(()=>{const rows=window.__charts?.get(document.querySelector('#charts .pane.selected .canvas'))?.getDataList()??[];return rows.length>=50&&rows.at(-1).timestamp-rows.at(-2).timestamp===604800000})
 await p.locator('#mobile-indicator-picker').tap();await p.locator('#indicator-center-search').fill('MACD');await p.locator('[data-indicator-add=MACD]').tap()
 await p.waitForTimeout(250)
 await tapShare()
 const before=await capture();assert.ok(before.active&&before.type==='image/png'&&before.colors>20&&before.bytes>1000&&before.layers>=4)
 assert.equal(before.watermark.text,'chats.polyease.app');assert.ok(before.text.includes('ETH')&&before.text.includes('1w'));assert.deepEqual(before.signature,[137,80,78,71,13,10,26,10])
 await p.locator('[data-draw="horizontalStraightLine"]').tap()
 const plot=await p.evaluate(()=>window.__charts.get(document.querySelector('#charts .pane.selected .canvas')).getDom('candle_pane','main').getBoundingClientRect().toJSON())
 await p.touchscreen.tap(plot.x+plot.width*.45,plot.y+plot.height*.65)
 await p.waitForFunction(()=>Object.values(JSON.parse(localStorage.getItem('charts-v1')).panes[0].drawingsByMarket).flat().length===1)
 await p.locator('#mobile-drawing-picker').tap();await p.locator('#ux-search').fill('文字工具');await p.locator('[data-ux-key="drawing:simpleAnnotation"]').waitFor({state:'visible'});await p.locator('#ux-close').tap();await p.locator('[data-draw="simpleAnnotation"]').tap();await p.locator('#dialogBody input[type=text]').fill('我的支撑位 ETH 2026');await p.locator('#confirm').tap()
 await p.waitForTimeout(350);
 const textPlot=await p.evaluate(()=>window.__charts.get(document.querySelector('#charts .pane.selected .canvas')).getDom('candle_pane','main').getBoundingClientRect().toJSON());
 await p.touchscreen.tap(textPlot.x+textPlot.width*.3,textPlot.y+textPlot.height*.5)
 await p.waitForFunction(()=>Object.values(JSON.parse(localStorage.getItem('charts-v1')).panes[0].drawingsByMarket).flat().length===2)
 await p.waitForFunction(()=>window.__drawnText.includes('我的支撑位 ETH 2026'))

 await p.locator('.pane-more:visible').tap();await p.locator('#chart-context').getByRole('menuitem',{name:'绘图管理',exact:true}).tap()
 await p.locator('#dialogBody fieldset').filter({hasText:'文字标注'}).locator('input[type=text]').fill('我的阻力位 ETH 2026')
 await p.locator('#confirm').tap()
 await p.waitForFunction(()=>window.__drawnText.includes('我的阻力位 ETH 2026'))
 assert.equal(Object.values((await saved()).panes[0].drawingsByMarket).flat().find(d=>d.name==='simpleAnnotation').label,'我的阻力位 ETH 2026')
 console.log('TEXT TOOL CREATE AND EDIT PASS')
 const touch=await p.context().newCDPSession(p);
 const dragTouch=async(x,y,tx,ty)=>{
  for(const [type,px,py] of [['touchStart',x,y],['touchMove',x+(tx-x)/3,y+(ty-y)/3],['touchMove',x+2*(tx-x)/3,y+2*(ty-y)/3],['touchMove',tx,ty],['touchEnd',tx,ty]]){
   await touch.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:px,y:py}]});await p.waitForTimeout(40)
  }
 };
 const nativeGeometry=()=>p.evaluate(async()=>{
  const c=window.__charts.get(document.querySelector('#charts .pane.selected .canvas')),r=c.getDom('candle_pane','main').getBoundingClientRect(),d=Object.values(JSON.parse(localStorage.getItem('charts-v1')).panes[0].drawingsByMarket).flat().find(d=>d.name==='simpleAnnotation'),o=c.getOverlayById(d.id),a=c.convertToPixel(o.points,{paneId:'candle_pane'})[0],{textBox}=await import('/text-annotation.mjs');
  const b=textBox(a,o.extendData);return {...b,left:r.left,top:r.top,points:d.points,offsetX:d.offsetX}
 });
 const g=await nativeGeometry();assert.equal(g.touch,true);assert.ok(Math.abs(g.left+g.x-(textPlot.x+textPlot.width*.3))<=2);
 assert.ok(Math.abs(g.top+g.y-(textPlot.y+textPlot.height*.5))<=2);
 // Tap deliberately outside the visible circular grip but inside its 36px target.
 const sx=g.rx+12,sy=g.ry,dx0=sx-g.x,dy0=sy-g.y,angle=-Math.PI/6;
 await dragTouch(g.left+sx,g.top+sy,g.left+g.x+dx0*Math.cos(angle)-dy0*Math.sin(angle),g.top+g.y+dx0*Math.sin(angle)+dy0*Math.cos(angle));
 const g1=await nativeGeometry();assert.ok(Math.abs(g1.rotation+30)<=3,JSON.stringify(g1));assert.deepEqual(g1.points,g.points);assert.equal(g1.offsetX,g.offsetX);assert.equal(g1.size,g.size);
 const th=g1.rotation*Math.PI/180;
 await dragTouch(g1.left+g1.hx,g1.top+g1.hy,g1.left+g1.hx+20*Math.cos(th)-16*Math.sin(th),g1.top+g1.hy+20*Math.sin(th)+16*Math.cos(th));
 const g2=await nativeGeometry();assert.ok(g2.size>g1.size,JSON.stringify(g2));assert.equal(g2.rotation,g1.rotation);assert.deepEqual(g2.points,g1.points);
 await p.locator('.pane-more:visible').tap();await p.locator('#chart-context').getByRole('menuitem',{name:'绘图管理',exact:true}).tap();
 const editor=p.locator('#dialogBody fieldset').filter({hasText:'文字标注'});
 await editor.getByLabel('字号（像素）',{exact:true}).fill('24');await editor.getByLabel('文字角度（°）',{exact:true}).fill('65');await p.locator('#confirm').tap();
 await p.waitForFunction(()=>{const d=Object.values(JSON.parse(localStorage.getItem('charts-v1')).panes[0].drawingsByMarket).flat().find(d=>d.name==='simpleAnnotation');return d?.fontSize===24&&d?.rotation===65});
 const g3=await nativeGeometry();assert.equal(g3.size,24);assert.equal(g3.rotation,65);assert.deepEqual(g3.points,g.points);
 console.log('NATIVE TOUCH EXACT ANCHOR, OFF-CENTER ROTATION HIT, ROTATED RESIZE, NUMERIC EDIT PASS',JSON.stringify({angle:g1.rotation,size:g2.size,editedAngle:g3.rotation}));

 await p.waitForTimeout(250)
 const ws=await saved();await tapShare();const after=await capture()
 assert.notEqual(after.sum,before.sum);assert.deepEqual(await saved(),ws)
 console.log('NATIVE PNG + DRAWING AND TEXT PASS',JSON.stringify(after))
 // Compare PNG bytes against a second snapshot after hiding actual overlays.
 await p.locator('#clearDraw').tap();await p.waitForTimeout(200);await tapShare();assert.notEqual((await capture()).sum,after.sum)
 console.log('OVERLAY PIXEL DIFFERENCE PASS')
 // Compact title button remains accessible at narrow and landscape sizes.
 for(const [width,height] of [[320,568],[390,844],[414,736],[768,1024],[844,390],[1440,900]]){
  await p.setViewportSize({width,height});await p.waitForTimeout(150)
  const r=await p.locator('#charts .pane.selected .pane-share-x').boundingBox(),h=await p.locator('#charts .pane.selected .paneHeader').boundingBox()
  assert.ok(r&&r.x>=h.x&&r.x+r.width<=h.x+h.width+1&&r.y+r.height<=h.y+h.height+1,JSON.stringify({width,height,r,h}))
  console.log('BUTTON PASS',width,height)
 }
 await p.setViewportSize({width:390,height:844});await p.waitForTimeout(150)
 await p.evaluate(()=>window.__shareMode='cancel');await tapShare();assert.equal(await p.locator('#chart-share-dialog').isVisible(),true);await p.locator('#chart-share-cancel').tap()
 await p.evaluate(()=>window.__shareMode='failure');await tapShare();await p.locator('#chart-share-dialog').waitFor({state:'visible'});await p.locator('#chart-share-dialog button[value=cancel]').tap()
 await p.evaluate(()=>window.__shareMode='fallback');await p.locator('#charts .pane.selected .pane-share-x').tap();await p.locator('#chart-share-dialog').waitFor({state:'visible'})
 await p.waitForFunction(()=>document.querySelector('#chart-share-preview').naturalWidth>0)
 await p.locator('#chart-share-text').fill('ETH analysis\nhttps://chats.polyease.app')
 assert.equal(new URL(await p.locator('#chart-share-open').getAttribute('href')).searchParams.get('text'),'ETH analysis\nhttps://chats.polyease.app')
 const [d]=await Promise.all([p.waitForEvent('download'),p.locator('#chart-share-save').tap()]);assert.equal(await d.failure(),null);assert.match(d.suggestedFilename(),/\.png$/)
 console.log('FALLBACK PREVIEW DOWNLOAD AND X COMPOSER PASS')
 await p.locator('#chart-share-dialog button[value=cancel]').tap()
 await p.evaluate(()=>window.__shareMode='native')
 await p.locator('#mobile-chart-picker').tap();await p.locator('[data-ux-key="chart:footprint"]').tap()
 await p.waitForFunction(()=>window.__observed?.get(document.querySelector('#charts .pane.selected .canvas'))?.getDataList().length>0)
 await p.locator('#mobile-drawing-picker').tap();await p.locator('#ux-search').fill('文字工具');await p.locator('[data-ux-key="drawing:simpleAnnotation"]').tap()
 await p.locator('#dialogBody input[type=text]').fill('我的订单流说明');await p.locator('#confirm').tap()
 const point2=await p.evaluate(()=>{const view=window.__observed.get(document.querySelector('#charts .pane.selected .canvas')),r=view.canvas.getBoundingClientRect(),range=view.getVisibleRange(),point=view.convertToPixel({dataIndex:range.from});return {x:r.left+point.x,y:r.top+view.plotHeight*.5}})
 await p.touchscreen.tap(point2.x,point2.y)
 await p.waitForFunction(()=>window.__drawnText.includes('我的订单流说明'))
 const handle=await p.evaluate(async()=>{
  const view=window.__observed.get(document.querySelector('#charts .pane.selected .canvas'))
  const o=[...view.overlays.values()].find(o=>o.name==='simpleAnnotation'),a=view.overlayPoint(o.points[0]),r=view.canvas.getBoundingClientRect()
  const {textBox}=await import('/text-annotation.mjs'),b=textBox(a,o.extendData);return {x:r.x+b.hx,y:r.y+b.hy}
 })
 for(const [type,dy] of [['touchStart',0],['touchMove',8],['touchMove',16],['touchEnd',16]]){
  await touch.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:handle.x,y:handle.y+dy}]})
 }
 await p.waitForFunction(()=>JSON.parse(localStorage.getItem('charts-v1')).panes.some(p=>Object.values(p.eventDrawings??{}).flat().some(d=>d.name==='simpleAnnotation'&&d.fontSize>16)))
 console.log('OBSERVED TEXT PLACEMENT AND TOUCH RESIZE PASS')
 const beforeRotation=await p.evaluate(async()=>{
  const view=window.__observed.get(document.querySelector('#charts .pane.selected .canvas')),o=[...view.overlays.values()].find(o=>o.name==='simpleAnnotation'),a=view.overlayPoint(o.points[0]),r=view.canvas.getBoundingClientRect(),{textBox}=await import('/text-annotation.mjs'),b=textBox(a,o.extendData);
  return {x:r.left+b.x,y:r.top+b.y,rx:r.left+b.rx,ry:r.top+b.ry,points:o.points,fontSize:o.extendData.fontSize}
 });
 const dx=beforeRotation.rx-beforeRotation.x,dy=beforeRotation.ry-beforeRotation.y,ang=-Math.PI/4,tx=beforeRotation.x+dx*Math.cos(ang)-dy*Math.sin(ang),ty=beforeRotation.y+dx*Math.sin(ang)+dy*Math.cos(ang);
 for(const [type,x,y] of [['touchStart',beforeRotation.rx,beforeRotation.ry],['touchMove',(beforeRotation.rx+tx)/2,(beforeRotation.ry+ty)/2],['touchMove',tx,ty],['touchEnd',tx,ty]])await touch.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
 const rotated=await p.evaluate(()=>{const v=window.__observed.get(document.querySelector('#charts .pane.selected .canvas')),o=[...v.overlays.values()].find(o=>o.name==='simpleAnnotation');return {rotation:o.extendData.rotation,points:o.points,fontSize:o.extendData.fontSize}});
 assert.ok(Math.abs(rotated.rotation+45)<=3,JSON.stringify(rotated));assert.deepEqual(rotated.points,beforeRotation.points);assert.equal(rotated.fontSize,beforeRotation.fontSize);
 assert.ok(await p.evaluate(()=>JSON.parse(localStorage.getItem('charts-v1')).panes.some(p=>Object.values(p.eventDrawings??{}).flat().some(d=>d.name==='simpleAnnotation'&&d.rotation< -40))));
 console.log('OBSERVED TEXT TOUCH ROTATION PASS',rotated.rotation);
 const obj=await p.evaluate(()=>{const v=window.__observed.get(document.querySelector('#charts .pane.selected .canvas')),o=[...v.overlays.values()].find(o=>o.name==='simpleAnnotation'),a=v.overlayPoint(o.points[0]),r=v.canvas.getBoundingClientRect();return {x:r.left+a.x+o.extendData.offsetX,y:r.top+a.y}});
 const stateBeforeHold=await saved(),context=p.locator('#chart-context');
 await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:obj.x,y:obj.y}]});
 await context.waitFor({state:'visible'});await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 assert.ok(await context.getByRole('menuitem',{name:'编辑绘图',exact:true}).isVisible());await context.getByRole('button',{name:'关闭',exact:true}).tap();assert.deepEqual(await saved(),stateBeforeHold);
 console.log('OBSERVED ROTATED TEXT LONG PRESS OBJECT MENU PASS');


 await tapShare();const observed=await capture();assert.ok(observed.layers>=1&&observed.bytes>1000&&observed.watermark)
 console.log('OBSERVED CHART PNG PASS',JSON.stringify(observed))
 assert.deepEqual(errors,[]);console.log('SHARE ALL PASS')
 }finally{await b.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
