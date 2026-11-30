const {chromium,webkit}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict'),path=require('node:path');
(async()=>{const {startAccounts}=await import('file://'+path.resolve('services/accounts/server.mjs'));const {server,origin}=await startAccounts({port:0,database:':memory:',production:false});const b=process.env.BROWSER==='webkit'?await webkit.launch({headless:true}):await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});try{
 const p=await b.newPage({viewport:{width:1440,height:900}}),errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(8000);
 await p.route('https://api.hyperliquid.xyz/info',async r=>{const q=r.request().postDataJSON();if(q.type==='meta')return r.fulfill({json:{universe:[{name:'BTC'},{name:'ETH'},{name:'SOL'}]}});if(q.type==='spotMetaAndAssetCtxs')return r.fulfill({json:[{tokens:[{index:0,name:'USDC'},{index:1,name:'BTC'}],universe:[{name:'@10',tokens:[1,0]}]},[{coin:'@10',dayNtlVlm:'100'}]]});if(q.type==='metaAndAssetCtxs'){const universe=q.dex?[]:[{name:'BTC'},{name:'ETH'},{name:'SOL'}];return r.fulfill({json:[{universe},universe.map(()=>({dayNtlVlm:'100'}))]})};const req=q.req,ms={'1h':3600000,'1m':60000,'5m':300000,'15m':900000,'4h':14400000,'1d':86400000,'1w':604800000}[req.interval],start=Math.floor(req.endTime/ms)*ms-499*ms;return r.fulfill({json:Array.from({length:500},(_,i)=>({s:req.coin,i:req.interval,t:start+i*ms,T:start+(i+1)*ms-1,o:String(100+i),h:String(104+i),l:String(98+i),c:String(102+i),v:'10'}))})});
 await p.routeWebSocket('wss://api.hyperliquid.xyz/ws',ws=>ws.onMessage(()=>{}));
 await p.route('**/vendor/klinecharts.min.js*',async r=>{const response=await r.fetch();await r.fulfill({response,body:(await response.text())+';window.__charts=new WeakMap();{const k=window.klinecharts;window.klinecharts={...k,init:(el,...args)=>{const c=k.init(el,...args);window.__charts.set(el,c);return c}}}'})});

 await p.addInitScript(()=>{if(!sessionStorage.getItem('legacy-symbol-fixture')){sessionStorage.setItem('legacy-symbol-fixture','1');localStorage.setItem('charts-v1',JSON.stringify({layout:1,watch:['BTC','ETH','SOL'],panes:[{coin:'BTC',period:'1h',indicators:[],drawingsByMarket:{}}],theme:'dark',syncSymbol:true,syncPeriod:false,syncGroups:{A:{syncSymbol:true,syncCursor:true},B:{syncSymbol:true,syncPeriod:true}}}))}});
 await p.goto(origin);await p.locator('#welcome-connect').click();

 const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('charts-v1')));
 const ready=()=>p.waitForFunction(()=>[...document.querySelectorAll('#charts .pane .canvas')].every(el=>window.__charts.get(el)?.getDataList().length===500));
 async function layout(task,shape,count){await p.locator('#layout-designer').click();const sel=p.locator('#dialogBody select');await sel.nth(0).selectOption(task);if(task==='current'&&count)await sel.nth(1).selectOption(String(count));await sel.nth(2).selectOption(shape);await p.locator('#confirm').click();await p.waitForTimeout(250)}
 await ready();const legacy=await state();assert.equal(legacy.syncSymbol,false);assert.deepEqual(legacy.syncGroups,{A:{syncSymbol:false,syncCursor:true},B:{syncSymbol:false,syncPeriod:true}});
 await layout('timeframes','grid');await ready();
 assert.deepEqual((await state()).panes.slice(0,4).map(x=>[x.coin,x.period]),[['BTC','1d'],['BTC','4h'],['BTC','1h'],['BTC','15m']]);
 const header=p.locator('#charts .paneHeader');
 await header.nth(1).locator('.pane-period').selectOption('5m');await ready();assert.deepEqual((await state()).panes.slice(0,4).map(x=>x.period),['1d','5m','1h','15m']);
 // Presets initialize a common symbol but must not silently link later changes.
 await header.nth(1).locator('b').click();await p.getByRole('searchbox',{name:'搜索市场',exact:true}).fill('SOL');await p.locator('[data-market-coin="SOL"]').click();await ready();
 assert.deepEqual((await state()).panes.slice(0,4).map(x=>x.coin),['BTC','SOL','BTC','BTC']);
 await header.nth(1).locator('.pane-focus').click();await p.locator('#symbol').selectOption('BTC');await ready();
 assert.deepEqual((await state()).panes.slice(0,4).map(x=>x.coin),['BTC','BTC','BTC','BTC']);await p.locator('#focus-restore').click();
 // All four A members must follow the source period. A right-hand B member
 // intentionally does not follow, then resumes after joining A.
 const sync=p.locator('#sync-menu');
 const groups=()=>header.locator('.pane-group').evaluateAll(els=>els.map(e=>[e.value,e.dataset.syncGroup]));
 await header.nth(0).click({position:{x:2,y:2}});
 await sync.locator('summary').click();await p.locator('#syncPeriod').check();await sync.locator('summary').click();
 await header.nth(0).locator('.pane-period').selectOption('1h');await ready();
 assert.deepEqual((await state()).panes.slice(0,4).map(x=>x.period),['1h','1h','1h','1h']);
 assert.deepEqual(await groups(),Array(4).fill(['A','A']));
 await header.nth(1).locator('.pane-group').selectOption('B');
 assert.deepEqual(await groups(),[['A','A'],['B','B'],['A','A'],['A','A']]);
 await header.nth(0).locator('.pane-period').selectOption('4h');await ready();
 assert.deepEqual((await state()).panes.slice(0,4).map(x=>x.period),['4h','1h','4h','4h']);
 await header.nth(1).locator('.pane-group').selectOption('A');
 await header.nth(0).locator('.pane-period').selectOption('15m');await ready();
 assert.deepEqual((await state()).panes.slice(0,4).map(x=>x.period),['15m','15m','15m','15m']);
 assert.deepEqual(await groups(),Array(4).fill(['A','A']));
 console.log('PASS all four A period sync; right-hand B excluded; rejoining A follows; visible labels match group');
 await header.nth(2).locator('.pane-group').selectOption('B');await header.nth(3).locator('.pane-group').selectOption('B');
 await sync.locator('summary').click();await p.locator('#syncSymbol').uncheck();await p.locator('#syncPeriod').check();await sync.locator('summary').click();
 await header.nth(2).locator('.pane-period').selectOption('4h');await ready();assert.deepEqual((await state()).panes.slice(0,4).map(x=>x.period),['15m','15m','4h','4h']);
 await header.nth(0).click({position:{x:2,y:2}});await sync.locator('summary').click();await p.locator('#syncSymbol').check();await sync.locator('summary').click();await p.locator('#symbol').selectOption('ETH');await ready();assert.deepEqual((await state()).panes.slice(0,4).map(x=>x.coin),['ETH','ETH','BTC','BTC']);
 await layout('current','main-left',4);await p.locator('#layout-view').selectOption('fit');await ready();
 const before=await state();await p.evaluate(()=>window.__beforeCharts=[...document.querySelectorAll('#charts .canvas')].map(el=>window.__charts.get(el)));
 const sep=p.locator('.split-column').first(),r=await sep.boundingBox();await p.mouse.move(r.x+r.width/2,r.y+r.height/2);await p.mouse.down();await p.mouse.move(r.x+r.width/2+70,r.y+r.height/2,{steps:8});await p.mouse.up();
 assert.ok((await state()).layoutGeometry.columns[0]>.64);const resized=(await state()).layoutGeometry.columns;
 await header.nth(2).locator('.pane-more').click();await p.locator('#chart-context').getByRole('menuitem',{name:'设为主图',exact:true}).click();
 assert.equal((await state()).layoutGeometry.order[0],2);
 const boxes=await p.locator('#charts .pane').evaluateAll(els=>els.map(el=>{const r=el.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}}));assert.ok(boxes[2].w>boxes[0].w&&boxes[2].h>boxes[0].h);
 // Use real mouse input to drop into the chart body, not just the tiny header.
 const source=header.nth(1).locator('.pane-reorder'),target=p.locator('#charts .pane').nth(3).locator('.canvas')
 const sr=await source.boundingBox(),tr=await target.boundingBox()
 await p.mouse.move(sr.x+sr.width/2,sr.y+sr.height/2);await p.mouse.down()
 await p.mouse.move(tr.x+tr.width/2,tr.y+tr.height/2,{steps:16});await p.mouse.up()
 assert.deepEqual((await state()).layoutGeometry.order,[2,3,0,1],'handle drag must accept the entire target chart')
 // Verify feedback and cancellation: pressing Esc over another chart must
 // leave the order unchanged. A subsequent drag to a header still works.
 const orderAfter=[...(await state()).layoutGeometry.order]
 const from=header.nth(1).locator('.pane-reorder'),dest=p.locator('#charts .pane').nth(3)
 const f=await from.boundingBox(),d=await dest.boundingBox()
 await p.mouse.move(f.x+f.width/2,f.y+f.height/2);await p.mouse.down();await p.mouse.move(d.x+d.width/2,d.y+d.height/2,{steps:8})
 assert.equal(await dest.locator('..').locator('.pane-drop-target').count(),1)
 await p.keyboard.press('Escape');await p.mouse.up()
 assert.deepEqual((await state()).layoutGeometry.order,orderAfter)
 assert.equal(await p.locator('.pane-drop-target,.pane-drag-source').count(),0)
 await from.dragTo(header.nth(3));assert.deepEqual((await state()).layoutGeometry.order,[2,1,0,3])
 await from.dragTo(header.nth(3));assert.deepEqual((await state()).layoutGeometry.order,orderAfter)


 await header.nth(2).locator('.pane-focus').click();assert.equal(await p.locator('#charts .pane:visible').count(),1);await p.locator('#focus-restore').click();assert.equal(await p.locator('#charts .pane:visible').count(),4);
 assert.ok(await p.evaluate(()=>[...document.querySelectorAll('#charts .canvas')].every((el,i)=>window.__charts.get(el)===window.__beforeCharts[i])));
 assert.deepEqual((await state()).panes,before.panes);assert.deepEqual((await state()).layoutGeometry.columns,resized);
 await p.locator('#latest-all').click();
 await p.screenshot({path:'/tmp/charts-multilayout-main.png'});
 await p.locator('#layout-view').selectOption('scroll');
 const measure=()=>p.locator('#charts .pane').evaluateAll(els=>els.map(el=>({width:el.getBoundingClientRect().width,height:el.getBoundingClientRect().height})));
 const sizesBefore=await measure(),handle=p.locator('#charts .pane').nth(2).locator('.pane-resize');await handle.scrollIntoViewIfNeeded();
 const h=await handle.boundingBox();await p.mouse.move(h.x+h.width/2,h.y+h.height/2);await p.mouse.down();await p.mouse.move(h.x+h.width/2+80,h.y+h.height/2+55,{steps:8});await p.mouse.up();
 const sizesAfter=await measure();assert.ok(sizesAfter[2].width>sizesBefore[2].width&&sizesAfter[2].height>sizesBefore[2].height);for(const i of [0,1,3])assert.deepEqual(sizesAfter[i],sizesBefore[i]);
 assert.ok(await p.evaluate(()=>[...document.querySelectorAll('#charts .canvas')].every((el,i)=>window.__charts.get(el)===window.__beforeCharts[i])));
 await p.locator('#layout-view').selectOption('fit');await p.locator('#layout-view').selectOption('scroll');assert.deepEqual(await measure(),sizesAfter);console.log('independent desktop size',JSON.stringify({before:sizesBefore[2],after:sizesAfter[2],otherSizesUnchanged:true}));
 await p.locator('#watch-toggle').click();assert.equal(await p.locator('.watch').isVisible(),false);await p.locator('#watch-toggle').click();assert.equal(await p.locator('.watch').isVisible(),true);
 await p.locator('#layout-view').selectOption('fit');
 const saved=await state();await p.reload();await p.locator('#layout-designer').waitFor();assert.deepEqual((await state()).layoutGeometry,saved.layoutGeometry);assert.deepEqual((await state()).syncGroups,saved.syncGroups);
 await p.setViewportSize({width:390,height:844});await p.locator('#layout-view').selectOption('auto');await p.waitForTimeout(250);assert.equal(await p.locator('#charts .mobile-pane-preview:visible').count(),4);await p.locator('#charts .mobile-pane-preview').nth(1).click();assert.equal(await p.locator('#charts .pane:visible').count(),1);await p.locator('#mobile-multi-back').click();assert.equal(await p.locator('#charts .mobile-pane-preview:visible').count(),4);await p.locator('#layout-view').selectOption('tabs');assert.equal(await p.locator('#chart-tabs button').count(),4);await p.locator('#chart-tabs button').nth(1).click();assert.equal(await p.locator('#charts .pane:visible').count(),1);await p.locator('#layout-view').selectOption('scroll');await p.waitForTimeout(250);assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));const mobile=await p.locator('#charts .pane').evaluateAll(els=>els.map(el=>el.getBoundingClientRect().height));assert.ok(mobile.every(x=>x>=380));
 const resize=p.locator('#charts .pane:visible .pane-resize').first();await resize.scrollIntoViewIfNeeded();const rb=await resize.boundingBox(),beforeHeight=await resize.locator('..').evaluate(e=>e.getBoundingClientRect().height);await p.mouse.move(rb.x+rb.width/2,rb.y+rb.height/2);await p.mouse.down();await p.mouse.move(rb.x+rb.width/2,rb.y+rb.height/2+65,{steps:8});await p.mouse.up();assert.ok(await resize.locator('..').evaluate(e=>e.getBoundingClientRect().height)>beforeHeight);assert.ok(Object.values((await state()).layoutGeometry.sizes).some(s=>s.height>beforeHeight));
 await p.screenshot({path:'/tmp/charts-multilayout-scroll.png'});
 for(const n of [3,6,16]){await p.locator('#mobile-layout-entry').click();await p.locator('.mobile-layout-options [data-count="'+n+'"]').click();await p.locator('.mobile-layout-picker .primary').click();assert.equal(await p.locator('#charts .pane').count(),n)}
 assert.deepEqual(errors,[]);console.log('PASS multi-timeframe preset, independent per-group sync, resized main layout, drag swap, primary action, focus/restore without recreating instances, persistence, mobile, arbitrary 1–16 count',JSON.stringify({boxes,resized,mobile,errors}));
 }finally{await b.close();await new Promise(r=>server.close(r))}})().catch(e=>{console.error(e.stack);process.exitCode=1})
