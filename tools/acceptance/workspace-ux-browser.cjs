const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict'),path=require('node:path');
(async()=>{const {startAccounts}=await import('file://'+path.resolve('services/accounts/server.mjs'));const {server,origin}=await startAccounts({port:0,database:':memory:',production:false});const b=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});try{
 const p=await b.newPage({viewport:{width:1440,height:900}}),errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(8000);
 await p.route('https://api.hyperliquid.xyz/info',async r=>{const q=r.request().postDataJSON();if(q.type==='spotMetaAndAssetCtxs')return r.fulfill({json:[{tokens:[{index:0,name:'USDC'},{index:1,name:'BTC'}],universe:[{name:'@10',tokens:[1,0]}]},[{coin:'@10',dayNtlVlm:'100'}]]});if(q.type==='metaAndAssetCtxs'){const universe=q.dex?[]:[{name:'BTC'},{name:'ETH'},{name:'SOL'}];return r.fulfill({json:[{universe},universe.map(()=>({dayNtlVlm:'100'}))]})};if(q.type==='meta')return r.fulfill({json:{universe:[{name:'BTC'},{name:'ETH'},{name:'SOL'}]}});const req=q.req,ms={'1h':3600000,'1m':60000,'5m':300000,'15m':900000,'4h':14400000,'1d':86400000,'1w':604800000}[req.interval],start=Math.floor(req.endTime/ms)*ms-499*ms;return r.fulfill({json:Array.from({length:500},(_,i)=>({s:req.coin,i:req.interval,t:start+i*ms,T:start+(i+1)*ms-1,o:String(100+i),h:String(104+i),l:String(98+i),c:String(102+i),v:'10'}))})});
 await p.routeWebSocket('wss://api.hyperliquid.xyz/ws',ws=>ws.onMessage(()=>{}));
 await p.route('**/vendor/klinecharts.min.js*',async r=>{const response=await r.fetch();await r.fulfill({response,body:(await response.text())+';window.__charts=new WeakMap();{const k=window.klinecharts;window.klinecharts={...k,init:(el,...args)=>{const c=k.init(el,...args);window.__charts.set(el,c);return c}}}'})});
 await p.addInitScript(()=>{
  const draw=CanvasRenderingContext2D.prototype.fillText
  CanvasRenderingContext2D.prototype.fillText=function(label,x,y,...rest){
   if(label==='UX anchor')window.__textPaint={x,y,font:this.font,color:this.fillStyle,angle:Math.atan2(this.getTransform().b,this.getTransform().a)*180/Math.PI}
   return draw.call(this,label,x,y,...rest)
  }
 })
 await p.goto(origin);await p.locator('#chart-welcome').waitFor({state:'visible'});await p.screenshot({path:'/tmp/charts-ux-desktop-welcome.png'});
 await p.locator('#welcome-connect').click();await p.waitForFunction(()=>window.__charts.get(document.querySelector('#charts .pane.selected .canvas'))?.getDataList().length===500);
 assert.equal(await p.locator('#chart-welcome').isVisible(),false);
 await p.keyboard.press('Control+k');await p.locator('#ux-search').fill('支撑');await p.locator('[data-ux-key="drawing:horizontalStraightLine"]').waitFor();await p.locator('[data-star="drawing:horizontalStraightLine"]').click();await p.locator('[data-ux-key="drawing:horizontalStraightLine"]').click();
 const center=await p.evaluate(()=>{const ch=window.__charts.get(document.querySelector('#charts .pane.selected .canvas')),r=ch.getDom('candle_pane','main').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}});
 await p.mouse.move(center.x,center.y);await p.mouse.click(center.x,center.y);
 const drawings=()=>p.evaluate(()=>Object.values(JSON.parse(localStorage.getItem('charts-v1')).panes[0].drawingsByMarket).flat());
 await p.waitForFunction(()=>Object.values(JSON.parse(localStorage.getItem('charts-v1')).panes[0].drawingsByMarket).flat().length===1);
 const before=await drawings()
 const rightDrawing=async()=>{const a=await p.evaluate(id=>{const c=window.__charts.get(document.querySelector('#charts .pane.selected .canvas')),o=c.getOverlayById(id),r=c.getDom('candle_pane','main').getBoundingClientRect(),pt=c.convertToPixel([o.points[0]],{paneId:'candle_pane'})[0];return {x:r.x+pt.x,y:r.y+pt.y}},before[0].id);await p.mouse.move(a.x,a.y);await p.mouse.click(a.x,a.y,{button:'right'})}
 await rightDrawing();await p.locator('#chart-context').waitFor({state:'visible'});await p.screenshot({path:'/tmp/charts-ux-context.png'});assert.deepEqual(await drawings(),before,'right click must not delete drawing');
 await p.locator('#chart-context').getByRole('menuitem',{name:'锁定',exact:true}).click();assert.equal((await drawings())[0].lock,true);
 await rightDrawing();await p.locator('#chart-context').getByRole('menuitem',{name:'编辑绘图',exact:true}).click();assert.equal(await p.locator('#dialogBody fieldset').count(),1);await p.locator('#dialog button[value=cancel]').click();
 await rightDrawing();await p.locator('#chart-context').getByRole('menuitem',{name:'删除绘图',exact:true}).click();assert.equal((await drawings()).length,0);await p.locator('#undo-draw').click();assert.equal((await drawings()).length,1);
 await p.locator('.pane-more').click();await p.locator('#chart-context').getByRole('menuitem',{name:'图表类型',exact:true}).click();await p.locator('[data-ux-tab=chart]').waitFor();await p.locator('#ux-search').fill('line');await p.locator('[data-ux-key="chart:line"]').click();assert.equal(await p.locator('#chart-type').inputValue(),'line');
 await p.locator('#quick-search').click();await p.locator('#ux-search').fill('RSI');await p.locator('[data-ux-key="indicator:RSI"]').click();assert.ok(await p.evaluate(()=>JSON.parse(localStorage.getItem('charts-v1')).panes[0].indicators.some(i=>i.name==='RSI')));
 await p.locator('#quick-search').click();await p.locator('[data-ux-key="drawing:horizontalStraightLine"]').waitFor();assert.equal(await p.locator('[data-star="drawing:horizontalStraightLine"]').getAttribute('aria-pressed'),'true');await p.screenshot({path:'/tmp/charts-ux-search.png'});await p.keyboard.press('Escape');await p.locator('#ux-picker').waitFor({state:'hidden'});
 await p.locator('#history-menu summary').click();assert.equal(await p.locator('#jump-time').isVisible(),true);await p.locator('#sync-menu summary').click();assert.equal(await p.locator('#syncDrawings').isVisible(),true);await p.locator('#sync-menu summary').click();
 // Use an off-center pixel between bars to detect a snapped/offset annotation.
 await p.locator('[data-draw=simpleAnnotation]').click()
 await p.locator('#dialogBody input[type=text]').fill('UX anchor')
 await p.locator('#dialogBody input[type=color]').fill('#de357a')
 await p.locator('#confirm').click()
 const plot=await p.evaluate(()=>{const c=window.__charts.get(document.querySelector('.pane.selected .canvas')),r=c.getDom('candle_pane','main').getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}})
 const x=Math.round(plot.x+plot.w*.41)+2,y=Math.round(plot.y+plot.h*.38)
 await p.waitForFunction(()=>!document.querySelector('#dialog').open)
 await p.mouse.move(x-8,y-8);await p.mouse.move(x,y);await p.mouse.click(x,y)
 await p.waitForFunction(()=>window.__textPaint?.color==='#de357a')
 const paint=await p.evaluate(()=>window.__textPaint)
 assert.ok(Math.abs(plot.x+paint.x-x)<=1&&Math.abs(plot.y+paint.y-y)<=1,JSON.stringify({plot,paint,x,y}))
 const width=await p.evaluate(()=>{const c=document.createElement('canvas').getContext('2d');c.font='16px sans-serif';return Math.ceil(c.measureText('UX anchor').width)})
 const drag=async(x,y,dx,dy)=>{await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+dx,y+dy,{steps:8});await p.mouse.up()}
 await drag(x+width+6,y+22,width,16)
 const note=async()=>(await drawings()).find(d=>d.name==='simpleAnnotation')
 const large=await note();assert.ok(large.fontSize>16,JSON.stringify(large))
 await drag(x+Math.ceil(width*large.fontSize/16)+6,y+large.fontSize+6,-width,-16)
 const small=await note();assert.ok(small.fontSize<large.fontSize);assert.deepEqual(small.points,large.points)
 // Rotation around the exact original text pivot, with a separate circular handle.
 const textGeometry=async()=>p.evaluate(async()=>{
  const c=window.__charts.get(document.querySelector('.pane.selected .canvas')),r=c.getDom('candle_pane','main').getBoundingClientRect(),record=Object.values(JSON.parse(localStorage.getItem('charts-v1')).panes[0].drawingsByMarket).flat().find(d=>d.name==='simpleAnnotation'),o=c.getOverlayById(record.id),a=c.convertToPixel(o.points,{paneId:'candle_pane'})[0];
  const {textBox}=await import('/text-annotation.mjs'),b=textBox(a,o.extendData);return {...b,left:r.left,top:r.top}
 });
 const geom=await textGeometry(),turn=45*Math.PI/180,dx=geom.rx-geom.x,dy=geom.ry-geom.y;
 await drag(geom.left+geom.rx,geom.top+geom.ry,dx*Math.cos(turn)-dy*Math.sin(turn)-dx,dx*Math.sin(turn)+dy*Math.cos(turn)-dy);
 const rotated=await note();assert.ok(Math.abs(rotated.rotation-45)<=3,JSON.stringify(rotated));assert.deepEqual(rotated.points,small.points);assert.equal(rotated.offsetX,small.offsetX);assert.equal(rotated.fontSize,small.fontSize);
 await p.waitForFunction(()=>Math.abs(window.__textPaint.angle-45)<=3);
 const g2=await textGeometry(),theta=g2.rotation*Math.PI/180;
 await drag(g2.left+g2.hx,g2.top+g2.hy,24*Math.cos(theta)-18*Math.sin(theta),24*Math.sin(theta)+18*Math.cos(theta));
 const enlarged=await note();assert.ok(enlarged.fontSize>rotated.fontSize);assert.equal(enlarged.rotation,rotated.rotation);assert.deepEqual(enlarged.points,rotated.points);
 await p.locator('#undo-draw').click();assert.equal((await note()).fontSize,rotated.fontSize);await p.locator('#undo-draw').click();assert.equal((await note()).rotation??0,0);
 await p.locator('#redo-draw').click();assert.equal((await note()).rotation,rotated.rotation);await p.locator('#redo-draw').click();assert.equal((await note()).fontSize,enlarged.fontSize);
 console.log('PASS text rotation around exact pivot, rotated resize, undo/redo',JSON.stringify({rotation:rotated.rotation,fontSize:enlarged.fontSize}));

 await p.locator('[data-draw=segment]').click()
 for(const [px,py] of [[x+30,y+80],[x+120,y+60]]){
  await p.mouse.move(px,py,{steps:5});await p.mouse.click(px,py);await p.waitForTimeout(350)
 }
 await p.waitForFunction(()=>Object.values(JSON.parse(localStorage.getItem('charts-v1')).panes[0].drawingsByMarket).flat().some(d=>d.name==='segment'))
 const segment=async()=>(await drawings()).find(d=>d.name==='segment')
 const line=await segment()
 await p.mouse.click(x+120,y+60);await drag(x+120,y+60,45,-30)
 const edited=await segment();assert.deepEqual(edited.points[0],line.points[0]);assert.notDeepEqual(edited.points[1],line.points[1])
 await p.locator('#layout').selectOption('2')
 const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('charts-v1')))
 const first=(await state()).panes[0]
 const menu=async(label,right=false)=>{
  if(right)await p.locator('.pane .canvas').nth(1).click({button:'right',position:{x:40,y:60}})
  else await p.locator('.pane-more').nth(1).click()
  await p.locator('#chart-context').getByRole('menuitem',{name:label,exact:true}).click()
 }
 await menu('当前图独立设置',true);await menu('选择市场')
 await p.locator('#dialogBody select').selectOption('ETH');await p.locator('#confirm').click()
 await menu('周期',true);await p.locator('#dialogBody select').selectOption('4h');await p.locator('#confirm').click()
 await menu('图表类型');await p.locator('[data-ux-key="chart:area"]').click()
 await menu('添加指标',true);await p.locator('#indicator-center-search').fill('RSI');await p.locator('[data-indicator-add=RSI]').click()
 await menu('图表设置');await p.locator('#dialogBody select').nth(1).selectOption('left');await p.locator('#confirm').click()
 await menu('比较市场',true);await p.locator('#compare-advanced').click();await p.locator('#dialogBody select').nth(1).selectOption('SOL');await p.locator('#confirm').click()
 await menu('水平线',true)
 const otherPlot=await p.evaluate(()=>{const c=window.__charts.get(document.querySelectorAll('.pane .canvas')[1]),r=c.getDom('candle_pane','main').getBoundingClientRect();return {x:r.x+r.width*.6,y:r.y+r.height*.5}})
 await p.mouse.move(otherPlot.x,otherPlot.y,{steps:5});await p.mouse.click(otherPlot.x,otherPlot.y)
 await p.waitForFunction(()=>Object.values(JSON.parse(localStorage.getItem('charts-v1')).panes[1].drawingsByMarket).flat().some(d=>d.name==='horizontalStraightLine'))
 const second=(await state()).panes[1]
 assert.equal(second.chart.side,'left');assert.equal(second.compares[0].coin,'SOL');
 assert.equal(second.coin,'ETH');assert.equal(second.period,'4h');assert.equal(second.chart.type,'area');assert.ok(second.indicators.some(v=>v.name==='RSI'));assert.deepEqual((await state()).panes[0],first)
 await p.reload();assert.deepEqual((await state()).panes.slice(0,2),[first,second])
 console.log('PASS exact text pixel/color, two-way font drag, independent line endpoint, pane menu and right-click isolation, reload')
 await p.locator('#layout').selectOption('1')
 await p.screenshot({path:'/tmp/charts-ux-desktop.png'});const desktop=await p.locator('#charts').boundingBox();assert.ok(desktop.height>550);
 await p.setViewportSize({width:390,height:844});await p.waitForTimeout(250);await p.screenshot({path:'/tmp/charts-ux-mobile.png'});const mobile=await p.locator('#charts').boundingBox();assert.ok(mobile.height>360,JSON.stringify(mobile));assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await p.locator('.pane-more').click();await p.locator('#chart-context').waitFor({state:'visible'});assert.ok(await p.locator('#chart-context').evaluate(e=>{const r=e.getBoundingClientRect();return r.right<=innerWidth&&r.bottom<=innerHeight}));await p.keyboard.press('Escape');
 assert.deepEqual(errors,[]);console.log('PASS welcome, live fixture, search by intent, favorites, right-click preserves object, lock/edit/delete/undo, chart switch, indicator, responsive layout',JSON.stringify({desktop,mobile,errors}));
 }finally{await b.close();await new Promise(r=>server.close(r))}})().catch(e=>{console.error(e.stack);process.exitCode=1})
