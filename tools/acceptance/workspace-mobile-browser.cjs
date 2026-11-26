const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const {startAccounts}=await import('file://'+path.resolve('services/accounts/server.mjs')), {server,origin}=await startAccounts({port:0,database:':memory:',production:false})
 const b=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
 try{
 const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2}),errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(10000)
 const prices=[100,106,103,100,110,108,99,105,102,111],base=Math.floor(Date.now()/3600000)*3600000
 await p.route('https://api.hyperliquid.xyz/info',async r=>{const q=r.request().postDataJSON();if(q.type==='meta')return r.fulfill({json:{universe:[{name:'BTC'},{name:'ETH'},{name:'SOL'}]}});if(q.type==='spotMetaAndAssetCtxs')return r.fulfill({json:[{tokens:[{index:0,name:'USDC'},{index:1,name:'BTC'}],universe:[{name:'@10',tokens:[1,0]}]},[{coin:'@10',dayNtlVlm:'100'}]]});if(q.type==='metaAndAssetCtxs'){const universe=q.dex?[]:[{name:'BTC'},{name:'ETH'},{name:'SOL'}];return r.fulfill({json:[{universe},universe.map(()=>({dayNtlVlm:'100'}))]})};if(q.type==='recentTrades')return r.fulfill({json:prices.map((px,i)=>({coin:q.coin??'BTC',tid:i+1,time:base+i*1000+1000,px:String(px),sz:String(i+1),side:i%2?'A':'B'}))});const req=q.req,ms={'1h':3600000,'1m':60000,'5m':300000,'15m':900000,'4h':14400000,'1d':86400000,'1w':604800000}[req.interval],start=Math.floor(req.endTime/ms)*ms-499*ms;return r.fulfill({json:Array.from({length:500},(_,i)=>({s:req.coin,i:req.interval,t:start+i*ms,T:start+(i+1)*ms-1,o:String(100+i),h:String(104+i),l:String(98+i),c:String(102+i),v:'10'}))})})
 await p.routeWebSocket('wss://api.hyperliquid.xyz/ws',ws=>ws.onMessage(()=>{}))
 await p.route('**/vendor/klinecharts.min.js*',async r=>{const res=await r.fetch();await r.fulfill({response:res,body:(await res.text())+';window.__charts=new WeakMap();{const k=window.klinecharts;window.klinecharts={...k,init:(el,...args)=>{const c=k.init(el,...args);window.__charts.set(el,c);return c}}}'})})
 await p.route('**/observed-view.mjs',async r=>{const res=await r.fetch();await r.fulfill({response:res,body:(await res.text())+'\nconst originalResize=ObservedView.prototype.resize;ObservedView.prototype.resize=function(){window.__observed??=new WeakMap();window.__observed.set(this.root,this);return originalResize.call(this)};'})})
 const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('charts-v1')))
 const nativeReady=()=>p.waitForFunction(()=>window.__charts?.get(document.querySelector('#charts .pane.selected .canvas'))?.getDataList().length===500)
 const more=async()=>{if(!await p.locator('#mobile-tools-sheet').isVisible())await p.locator('#mobile-more').tap()}
 const closeMore=async()=>{if(await p.locator('#mobile-tools-sheet').isVisible())await p.locator('#mobile-tools-close').tap()}
 const noOverflow=()=>p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)
 await p.goto(origin);await nativeReady()
 await p.locator('#mobile-indicator-picker').tap();await p.locator('#indicator-center-search').fill('RSI');await p.locator('[data-indicator-add=RSI]').tap();await nativeReady()
 assert.ok((await saved()).panes[0].indicators.some(i=>i.name==='RSI'))
 await p.locator('#mobile-drawing-picker').tap();await p.locator('#ux-search').fill('支撑');await p.locator('[data-ux-key="drawing:horizontalStraightLine"]').tap()
 const center=await p.evaluate(()=>{const ch=window.__charts.get(document.querySelector('#charts .pane.selected .canvas')),r=ch.getDom('candle_pane','main').getBoundingClientRect();return {x:r.x+r.width*.5,y:r.y+r.height*.5}})
 await p.touchscreen.tap(center.x,center.y)
 await p.waitForFunction(()=>Object.values(JSON.parse(localStorage.getItem('charts-v1')).panes[0].drawingsByMarket).flat().length===1)
 const drawing=Object.values((await saved()).panes[0].drawingsByMarket).flat()[0]
 const touchContext=await p.context().newCDPSession(p),menu=p.locator('#chart-context');
 const touchAt=(type,x,y,id=11)=>touchContext.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'||type==='touchCancel'?[]:[{x,y,id}]});
 const hold=async(x,y)=>{await touchAt('touchStart',x,y);await menu.waitFor({state:'visible'});await touchAt('touchEnd',x,y);await p.waitForTimeout(120)};
 const linePoint=await p.evaluate(()=>{const c=window.__charts.get(document.querySelector('#charts .pane.selected .canvas')),r=c.getDom('candle_pane','main').getBoundingClientRect(),d=Object.values(JSON.parse(localStorage.getItem('charts-v1')).panes[0].drawingsByMarket).flat()[0],o=c.getOverlayById(d.id),a=c.convertToPixel(o.points,{paneId:'candle_pane'})[0];return {x:r.x+r.width*.62,y:r.y+a.y,blankY:r.y+r.height*.3}});
 await hold(linePoint.x,linePoint.y);assert.ok(await menu.getByRole('menuitem',{name:'编辑绘图',exact:true}).isVisible());assert.deepEqual(Object.values((await saved()).panes[0].drawingsByMarket).flat()[0],drawing);
 await menu.getByRole('menuitem',{name:'锁定',exact:true}).tap();assert.equal(Object.values((await saved()).panes[0].drawingsByMarket).flat()[0].lock,true);
 await hold(linePoint.x,linePoint.y);await menu.getByRole('menuitem',{name:'解除锁定',exact:true}).tap();
 const unlocked=Object.values((await saved()).panes[0].drawingsByMarket).flat()[0];assert.deepEqual(unlocked.points,drawing.points);
 // Restore the pre-existing fixture without changing the later assertions.
 await p.locator('#undo-draw').tap();await p.locator('#undo-draw').tap();
 assert.deepEqual(Object.values((await saved()).panes[0].drawingsByMarket).flat()[0],drawing);
 const readout=p.locator('.pane.selected .mobile-chart-readout'),quick=p.locator('.pane.selected .mobile-drawing-quick');
 await touchAt('touchStart',linePoint.x,linePoint.blankY);await readout.waitFor({state:'visible'});assert.equal(await menu.isVisible(),false);assert.match(await readout.innerText(),/O\/H\/L\/C/);assert.match(await readout.innerText(),/成交量/);assert.match(await readout.innerText(),/RSI [0-9]/);
 const rangeBefore=await p.evaluate(()=>window.__charts.get(document.querySelector('#charts .pane.selected .canvas')).getVisibleRange());const beforeRead=await readout.innerText();await touchAt('touchMove',linePoint.x-55,linePoint.blankY);await p.waitForFunction(before=>document.querySelector('.pane.selected .mobile-chart-readout').innerText!==before,beforeRead);await touchAt('touchEnd',linePoint.x-55,linePoint.blankY);assert.deepEqual(await p.evaluate(()=>window.__charts.get(document.querySelector('#charts .pane.selected .canvas')).getVisibleRange()),rangeBefore);
 await readout.getByRole('button',{name:'关闭',exact:true}).tap();assert.equal(await readout.isVisible(),false);
 await p.touchscreen.tap(linePoint.x,linePoint.y);await quick.waitFor({state:'visible'});await quick.getByLabel('线宽',{exact:true}).selectOption('3');await p.waitForFunction(()=>Object.values(JSON.parse(localStorage.getItem('charts-v1')).panes[0].drawingsByMarket).flat()[0].width===3);
 await quick.getByRole('button',{name:'关闭',exact:true}).tap();await p.locator('#undo-draw').tap();assert.deepEqual(Object.values((await saved()).panes[0].drawingsByMarket).flat()[0],drawing);
 console.log('PASS native long-press OHLC/volume/RSI readout moves with finger; tap drawing quick edit and undo');

 await p.touchscreen.tap(linePoint.x,linePoint.blankY);await p.waitForTimeout(700);assert.equal(await menu.isVisible(),false);
 await touchAt('touchStart',linePoint.x,linePoint.blankY);await touchAt('touchMove',linePoint.x+45,linePoint.blankY);await p.waitForTimeout(700);await touchAt('touchEnd',linePoint.x+45,linePoint.blankY);assert.equal(await menu.isVisible(),false);
 await touchAt('touchStart',linePoint.x,linePoint.blankY);await touchAt('touchCancel',linePoint.x,linePoint.blankY);await p.waitForTimeout(700);assert.equal(await menu.isVisible(),false);
 await p.locator('#mobile-drawing-picker').tap();await p.locator('[data-ux-key="drawing:segment"]').tap();
 await touchAt('touchStart',linePoint.x,linePoint.blankY);await p.waitForTimeout(750);await touchAt('touchEnd',linePoint.x,linePoint.blankY);
 assert.equal(await menu.isVisible(),false);await p.locator('#mobile-draw-cancel').tap();assert.deepEqual(Object.values((await saved()).panes[0].drawingsByMarket).flat(),[drawing]);
 console.log('PASS native long press drawing/locked drawing object menus, tap/drag/cancel/draft do not open, unchanged drawing');

 await p.locator('.pane-more:visible').tap();await p.locator('#chart-context').getByRole('menuitem',{name:'绘图管理',exact:true}).tap();assert.equal(await p.locator('#dialogBody fieldset').count(),1);await p.locator('#dialog button[value=cancel]').tap()
 await more();await p.locator('#chart-settings').tap();assert.ok(await p.locator('#dialog.mobile-settings-sheet').isVisible());assert.equal(await p.locator('#dialogBody fieldset').count(),3)
 await p.locator('#dialogBody input[type=color]').first().fill('#123456');await p.locator('#confirm').tap();await nativeReady()
 await p.locator('#theme').tap()
 assert.equal((await saved()).panes[0].chart.up,'#123456')
 assert.equal(await p.evaluate(()=>window.__charts.get(document.querySelector('#charts .pane.selected .canvas')).getStyles().candle.bar.upColor),'#123456')
 await more();assert.equal(await p.locator('#color-palette').inputValue(),'custom');await p.locator('#color-palette').selectOption('blue-orange');await closeMore()
 assert.equal((await saved()).panes[0].chart.direction,'blue-orange')
 assert.equal((await saved()).panes[0].chart.up,undefined)
 assert.equal(await p.evaluate(()=>window.__charts.get(document.querySelector('#charts .pane.selected .canvas')).getStyles().candle.bar.upColor),'#1766a5')

 await p.locator('#layout-designer').tap();const sels=p.locator('#dialogBody select');await sels.nth(0).selectOption('current');await sels.nth(1).selectOption('4');await sels.nth(2).selectOption('main-left');await p.locator('#confirm').tap();await p.waitForFunction(()=>document.querySelectorAll('#charts .pane').length===4&&document.querySelectorAll('#chart-tabs button').length===4);await nativeReady()
 assert.equal(await p.locator('#chart-tabs button').count(),4);assert.equal(await p.locator('#charts .pane:visible').count(),1)
 const tab0=p.locator('#chart-tabs button[data-pane-index="0"]'),tab2=p.locator('#chart-tabs button[data-pane-index="2"]'),tr0=await tab0.boundingBox(),tr2=await tab2.boundingBox();
 await touchAt('touchStart',tr0.x+tr0.width/2,tr0.y+tr0.height/2);await p.waitForTimeout(450);await touchAt('touchMove',tr2.x+tr2.width/2,tr2.y+tr2.height/2);await touchAt('touchEnd',tr2.x+tr2.width/2,tr2.y+tr2.height/2);
 await p.waitForFunction(()=>JSON.parse(localStorage.getItem('charts-v1')).layoutGeometry.order?.join(',')==='2,1,0,3');
 const tabFirst=p.locator('#chart-tabs button[data-pane-index="2"]');await tabFirst.tap();await p.locator('.pane-more:visible').tap();await menu.getByRole('menuitem',{name:'交换图表位置',exact:true}).tap();await p.locator('#dialogBody select').selectOption('0');await p.locator('#confirm').tap();
 await p.waitForFunction(()=>JSON.parse(localStorage.getItem('charts-v1')).layoutGeometry.order?.join(',')==='0,1,2,3');
 await p.locator('#layout-view').selectOption('fit');await p.waitForTimeout(250);
 const split=p.locator('#charts .split-column').first(),sr=await split.boundingBox(),initial=(await saved()).layoutGeometry.columns[0];assert.ok(sr&&initial===.64);
 const widths=await p.locator('#charts .pane').evaluateAll(es=>es.map(e=>e.getBoundingClientRect().width));assert.ok(widths[0]>widths[1]*1.5);
 await touchAt('touchStart',sr.x+sr.width/2,sr.y+sr.height*.4);await touchAt('touchMove',sr.x+sr.width/2-25,sr.y+sr.height*.4);await touchAt('touchEnd',sr.x+sr.width/2-25,sr.y+sr.height*.4);
 assert.ok((await saved()).layoutGeometry.columns[0]<initial);await p.locator('#layout-view').selectOption('tabs');
 console.log('PASS touch reorder, arbitrary swap fallback, preserved main-left proportions and finger splitter');

 await p.locator('#chart-tabs button').nth(1).tap();await nativeReady();await p.locator('#mobile-chart-picker').tap();await p.locator('[data-ux-key="chart:footprint"]').tap()
 await p.waitForFunction(()=>window.__observed?.get(document.querySelector('#charts .pane.selected .canvas'))?.getDataList().length>0)
 const c=p.locator('.observed-canvas:visible'),r=await c.boundingBox(),cx=Math.round(r.x+r.width*.5),cy=Math.round(r.y+r.height*.5)
 const barSpace=()=>p.evaluate(()=>window.__observed.get(document.querySelector('#charts .pane.selected .canvas')).getBarSpace())
 const readPoint=await p.evaluate(()=>{const v=window.__observed.get(document.querySelector('#charts .pane.selected .canvas')),r=v.canvas.getBoundingClientRect(),i=v.getVisibleRange().from,pt=v.convertToPixel({dataIndex:i});return {x:r.x+pt.x,y:r.y+v.plotHeight*.5}});
 await touchAt('touchStart',readPoint.x,readPoint.y);await readout.waitFor({state:'visible'});await touchAt('touchEnd',readPoint.x,readPoint.y);assert.equal(await menu.isVisible(),false);await readout.getByRole('button',{name:'关闭',exact:true}).tap();
 console.log('PASS observed long-press readout without chart menu');
 const before=await barSpace(),cdp=await p.context().newCDPSession(p)
 const point=(x,id)=>({x,y:cy,id})
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point(cx-30,1),point(cx+30,2)]})
 await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[point(cx-64,1),point(cx+64,2)]})
 await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
 await p.waitForFunction(before=>window.__observed.get(document.querySelector('#charts .pane.selected .canvas')).getBarSpace()>before,before)
 const after=await barSpace();assert.ok(after>before);await p.waitForTimeout(700);assert.equal(await menu.isVisible(),false)
 await p.locator('#chart-tabs button').first().tap();await nativeReady()
 assert.deepEqual(Object.values((await saved()).panes[0].drawingsByMarket).flat()[0],drawing)
 await p.locator('#layout-view').selectOption('scroll');const h=p.locator('#charts .pane').first().locator('.pane-resize');await h.scrollIntoViewIfNeeded();const hr=await h.boundingBox(),height=await h.locator('..').evaluate(e=>e.getBoundingClientRect().height)
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:hr.x+hr.width/2,y:hr.y+hr.height/2,id:3}]})
 await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:hr.x+hr.width/2-30,y:hr.y+hr.height/2+52,id:3}]})
 await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
 assert.ok((await saved()).layoutGeometry.sizes[0].height>height);assert.ok((await saved()).layoutGeometry.sizes[0].width<350)
 await p.locator('#layout-view').selectOption('tabs');await p.locator('#chart-tabs button').first().tap()
 const ws=await saved(),dimensions=[]
 for(const [width,h] of [[320,568],[390,844],[768,1024],[844,390]]){
  await p.setViewportSize({width,height:h});await p.waitForTimeout(150);assert.ok(await noOverflow(),width+' overflow');const rect=await p.locator('#charts .pane:visible .canvas').boundingBox();if(rect.height<=130)console.log('layout measurements',await p.evaluate(()=>[...document.querySelectorAll('body>header,body>nav,#view-chart,.chart-toolbar,.chart-secondary,#mobile-layout-controls,#chart-tabs,#view-chart>main,#mobile-dock,#mobile-drawing-actions,#observed-controls,footer')].map(e=>({id:e.id||e.className||e.tagName,h:e.getBoundingClientRect().height,y:e.getBoundingClientRect().y,display:getComputedStyle(e).display}))));assert.ok(rect.height>130&&rect.width>200,JSON.stringify({width,h,rect}));assert.ok(await p.locator('#mobile-more').isVisible());const globe=p.locator('#site-language');assert.ok(await globe.isVisible());const gb=await globe.boundingBox();assert.ok(gb.width<=36&&gb.x+gb.width<=width);await globe.tap();const pop=p.locator('#language-menu');await pop.waitFor({state:'visible'});assert.equal(await pop.getByRole('menuitemradio').count(),3);assert.equal(await pop.locator('[aria-checked=true]').count(),1);const pb=await pop.boundingBox();assert.ok(pb.x>=0&&pb.x+pb.width<=width&&pb.y>=0&&pb.y+pb.height<=h);await globe.tap();assert.equal(await pop.isVisible(),false);dimensions.push({width,height:h,chartWidth:rect.width,chartHeight:rect.height})
 }
 assert.deepEqual(await saved(),ws)
 await p.setViewportSize({width:390,height:844});p.once('dialog',d=>d.accept());await p.locator('#site-language').click();await p.locator('#language-menu [data-locale='+'en'+']').click();await p.waitForFunction(()=>document.documentElement.lang==='en'&&document.querySelector('#mobile-more')?.textContent.includes('More'))
 await more();assert.equal(await p.locator('#color-palette').inputValue(),'blue-orange');assert.equal(await p.locator('#site-language').getAttribute('value'),'en');await closeMore();assert.deepEqual(await saved(),ws)
 p.once('dialog',d=>d.accept());await p.locator('#site-language').click();await p.locator('#language-menu [data-locale='+'zh-Hant'+']').click();await p.waitForFunction(()=>document.documentElement.lang==='zh-Hant');assert.deepEqual(await saved(),ws)
 assert.deepEqual(errors,[]);console.log('PASS integrated touch workspace: drawing/indicator, context, custom colors, touch pinch, touch resize, four viewports, 3 locales, unchanged workspace',JSON.stringify({pinch:[before,after],dimensions,errors}))
 }finally{await b.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
