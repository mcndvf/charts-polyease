async function revealMenu(p,id){const d=p.locator('#'+id);if(!(await d.getAttribute('open')!==null))await d.locator('summary').click()}
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict'),path=require('node:path');
(async()=>{const {startAccounts}=await import('file://'+path.resolve('services/accounts/server.mjs'));const {server,origin}=await startAccounts({port:0,database:':memory:',production:false});const b=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});try{
 const p=await b.newPage({viewport:{width:1440,height:900}}),errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(12000);
 const ms=3600000,t=Math.floor(Date.now()/ms)*ms-499*ms;let stream;const bar=(i,c=100+i)=>({s:'BTC',i:'1h',t:t+i*ms,T:t+(i+1)*ms-1,o:String(c),h:String(c+4),l:String(c-2),c:String(c+2),v:'10'});
 await p.route('https://api.hyperliquid.xyz/info',async r=>{const q=r.request().postDataJSON();if(q.type==='spotMetaAndAssetCtxs')return r.fulfill({json:[{tokens:[{index:0,name:'USDC'},{index:1,name:'BTC'}],universe:[{name:'@10',tokens:[1,0]}]},[{coin:'@10',dayNtlVlm:'100'}]]});if(q.type==='metaAndAssetCtxs'){const universe=q.dex?[]:[{name:'BTC'},{name:'ETH'},{name:'SOL'}];return r.fulfill({json:[{universe},universe.map(()=>({dayNtlVlm:'100'}))]})};if(q.type==='meta')return r.fulfill({json:{universe:[{name:'BTC'},{name:'ETH'},{name:'SOL'}]}});const req=q.req;const periodMs={'1h':3600000,'5m':300000,'15m':900000,'1m':60000,'4h':14400000,'1d':86400000,'1w':604800000}[req.interval];const start=Math.floor(req.endTime/periodMs)*periodMs-499*periodMs;return r.fulfill({json:Array.from({length:500},(_,i)=>({...bar(i),s:req.coin,i:req.interval,t:start+i*periodMs,T:start+(i+1)*periodMs-1}))})});
 await p.routeWebSocket('wss://api.hyperliquid.xyz/ws',ws=>{stream=ws;ws.onMessage(()=>{})});
 await p.route('**/vendor/klinecharts.min.js*',async r=>{const response=await r.fetch();await r.fulfill({response,body:(await response.text())+';window.__charts=new WeakMap();window.__painted={};{const k=window.klinecharts;window.klinecharts={...k,registerIndicator:(s)=>k.registerIndicator(s.name==="PE_TIME_PRESENTATION"?{...s,draw:(a)=>{window.__painted[a.indicator.extendData.type]=(window.__painted[a.indicator.extendData.type]||0)+1;return s.draw(a)}}:s),init:(el,...args)=>{const c=k.init(el,...args);window.__charts.set(el,c);return c}}}'})});
 await p.goto(origin);await p.waitForFunction(()=>document.querySelectorAll('#charts .pane').length===1);await p.locator('#welcome-connect').click();await p.waitForFunction(()=>document.querySelector('#detail').textContent.includes('500 根')&&window.__charts.get(document.querySelector('#charts .pane.selected .canvas'))?.getDataList().length===500);
 const inspect=()=>p.evaluate(()=>{const ch=window.__charts.get(document.querySelector('#charts .pane.selected .canvas'));return {type:ch.getStyles().candle.type,points:ch.getStyles().candle.area.point.show,background:ch.getStyles().candle.area.backgroundColor,axis:ch.getStyles().yAxis,first:ch.getDataList()[0],last:ch.getDataList().at(-1),count:ch.getDataList().length}});
 const values={candles:'candle_solid',hollow:'candle_up_stroke',bars:'ohlc',line:'area',markers:'candle_solid',step:'candle_solid',hlcarea:'candle_solid',baseline:'candle_solid',highlow:'candle_solid',volumecandles:'candle_solid',columns:'candle_solid',area:'area',heikin:'candle_solid'};
 for(const [type,expected] of Object.entries(values)){await p.locator('#chart-type').selectOption(type);await p.waitForFunction(()=>document.querySelector('#detail').textContent.includes('500 根')&&window.__charts.get(document.querySelector('#charts .pane.selected .canvas'))?.getDataList().length===500);const actual=await inspect();console.log(type,JSON.stringify({native:actual.type,points:actual.points,first:actual.first?.close,count:actual.count,indicatorDisabled:await p.locator('#indicator').isDisabled()}));assert.equal(actual.type,expected);assert.equal(actual.points,false);if(['markers','step','hlcarea','baseline','highlow','volumecandles','columns'].includes(type))await p.waitForFunction(type=>window.__painted[type]>0,type);assert.equal(actual.count,500);assert.equal(actual.first.close,type==='heikin'?101:102);assert.equal(await p.locator('#indicator').isDisabled(),type==='heikin');}
 const before=await inspect();stream.send(JSON.stringify({channel:'candle',data:bar(499,650)}));await p.waitForFunction(()=>document.querySelector('#detail').textContent.includes('最近推送接收'));const after=await inspect();assert.equal(after.last.close,651);assert.equal(after.last.timestamp,before.last.timestamp);
 await p.locator('#chart-settings').click();const selects=p.locator('#dialogBody select');await selects.nth(0).selectOption('log');await selects.nth(1).selectOption('left');await p.locator('#dialogBody input[type=checkbox]').check();await p.locator('#confirm').click();await p.waitForFunction(()=>JSON.parse(localStorage.getItem('charts-v1')).panes[0].chart.scale==='log');const cfg=await inspect();assert.equal(cfg.axis.type,'log');assert.equal(cfg.axis.position,'left');assert.equal(cfg.axis.reverse,true);
 await p.locator('#layout').selectOption('2');await p.waitForFunction(()=>document.querySelectorAll('#charts .pane').length===2);await p.locator('#charts .pane').nth(1).locator('.paneHeader').click({position:{x:15,y:10}});await p.locator('#chart-type').selectOption('bars');await p.locator('#save').click();const saved=await p.evaluate(()=>JSON.parse(localStorage.getItem('charts-v1')));assert.equal(saved.panes[0].chart.type,'heikin');assert.equal(saved.panes[0].chart.scale,'log');assert.equal(saved.panes[1].chart.type,'bars');
 await p.reload();await p.waitForFunction(()=>document.querySelectorAll('#charts .pane').length===2);assert.equal(await p.locator('#chart-type').inputValue(),'heikin');await p.locator('#welcome-connect').click();await p.waitForFunction(()=>document.querySelector('#detail').textContent.includes('500 根')&&window.__charts.get(document.querySelector('#charts .pane.selected .canvas'))?.getDataList().length===500);assert.equal((await inspect()).axis.type,'log');
 await p.locator('#theme').click();assert.equal((await inspect()).axis.type,'log');await p.locator('#charts .pane').nth(1).locator('.paneHeader').click({position:{x:15,y:10}});assert.equal(await p.locator('#chart-type').inputValue(),'bars');assert.equal((await inspect()).type,'ohlc');
 await p.locator('#charts .pane').nth(0).locator('.paneHeader').click({position:{x:15,y:10}});
 await p.locator('#chart-type').selectOption('candles');
 await p.waitForFunction(()=>window.__charts.get(document.querySelector('#charts .pane.selected .canvas'))?.getDataList().length===500);
 const prior=await inspect();
 await revealMenu(p,'history-menu');await p.locator('#older-history').click();
 await p.waitForFunction(()=>window.__charts.get(document.querySelector('#charts .pane.selected .canvas'))?.getDataList().length===1000);
 const older=await inspect();assert.ok(older.first.timestamp<prior.first.timestamp);assert.equal(older.last.timestamp,prior.last.timestamp);assert.equal(older.last.close,prior.last.close);
 const tools=await p.locator('#draw-tool option').evaluateAll(opts=>opts.slice(1).map(x=>x.value))
 assert.equal(tools.length,89)
 assert.equal(await p.evaluate(names=>names.every(n=>klinecharts.getSupportedOverlays().includes(n)),tools),true)
 await p.locator('#draw-tool').selectOption('horizontalStraightLine')
 const plot=await p.evaluate(()=>{const ch=window.__charts.get(document.querySelector('#charts .pane.selected .canvas'));const el=ch.getDom('candle_pane','main');const b=el.getBoundingClientRect();return {x:b.x+b.width/2,y:b.y+b.height/2}})
 await p.mouse.move(plot.x,plot.y);await p.mouse.click(plot.x,plot.y)
 await p.waitForFunction(()=>Object.values(JSON.parse(localStorage.getItem('charts-v1')).panes[0].drawingsByMarket).flat().length===1)
 await p.locator('#draw-manager').click()
 await p.locator('#dialogBody input[type=checkbox]').nth(0).check()
 await p.locator('#dialogBody input[type=checkbox]').nth(1).uncheck()
 await p.locator('#dialogBody select').nth(0).selectOption('strong_magnet')
 await p.locator('#dialogBody input[type=color]').fill('#123456')
 await p.locator('#confirm').click()
 const savedDraw=()=>p.evaluate(()=>Object.values(JSON.parse(localStorage.getItem('charts-v1')).panes[0].drawingsByMarket).flat())
 await p.waitForFunction(()=>Object.values(JSON.parse(localStorage.getItem('charts-v1')).panes[0].drawingsByMarket).flat()[0]?.lock===true)
 let d=(await savedDraw())[0];assert.equal(d.visible,false);assert.equal(d.mode,'strong_magnet');assert.equal(d.color,'#123456')
 await p.locator('#undo-draw').click();d=(await savedDraw())[0];assert.notEqual(d.lock,true)
 await p.locator('#redo-draw').click();d=(await savedDraw())[0];assert.equal(d.lock,true)
 await p.locator('#undo-draw').click();await p.locator('#undo-draw').click();assert.equal((await savedDraw()).length,0)
 await p.locator('#redo-draw').click();assert.equal((await savedDraw()).length,1)
 await p.locator('#clearDraw').click();assert.equal((await savedDraw()).length,0)
 await p.locator('#undo-draw').click();assert.equal((await savedDraw()).length,1)
 await p.locator('#draw-tool').selectOption('PE_Rectangle')
 await p.mouse.move(plot.x-45,plot.y-25);await p.mouse.click(plot.x-45,plot.y-25);await p.waitForTimeout(400);await p.mouse.move(plot.x+45,plot.y+25,{steps:5});await p.mouse.click(plot.x+45,plot.y+25);await p.waitForTimeout(100)
 await p.waitForFunction(()=>Object.values(JSON.parse(localStorage.getItem('charts-v1')).panes[0].drawingsByMarket).flat().some(x=>x.name==='PE_Rectangle'&&x.points.length===2))
 p.once('dialog',d=>d.accept());await revealMenu(p,'sync-menu');await p.locator('#syncDrawings').check()
 await p.waitForFunction(()=>Object.values(JSON.parse(localStorage.getItem('charts-v1')).panes[1].drawingsByMarket).flat().some(x=>x.name==='PE_Rectangle'))
 await revealMenu(p,'sync-menu');await p.locator('#syncDrawings').uncheck()
 console.log('rectangle created and same-market drawing sync verified')
 console.log('89 native and custom drawing types exposed; actual horizontal line, lock/hide/magnet/color, undo/redo/clear verified')
 const target=new Date(older.first.timestamp+100*ms).toISOString().slice(0,16);
 await revealMenu(p,'history-menu');await p.locator('#jump-time').click();await p.locator('#dialogBody input').fill(target);await p.locator('#confirm').click();
 await p.waitForFunction(()=>document.querySelector('#status').textContent.includes('已定位'));
 const visible=await p.evaluate(()=>{const c=window.__charts.get(document.querySelector('#charts .pane.selected .canvas'));return c.getVisibleRange()});assert.ok(visible.from<=100&&visible.to>100);
 await p.locator('#layout').selectOption('4');await p.waitForFunction(()=>document.querySelectorAll('#charts .pane').length===4);
 for(const i of [2,3]){await p.locator('#charts .pane').nth(i).locator('.paneHeader').click({position:{x:15,y:10}});await revealMenu(p,'sync-menu');await p.locator('#sync-group').selectOption(i===2?'B':'none')}
 await p.locator('#charts .pane').nth(0).locator('.paneHeader').click({position:{x:15,y:10}});await revealMenu(p,'sync-menu');await p.locator('#syncSymbol').check();await revealMenu(p,'sync-menu');await p.locator('#syncPeriod').uncheck();
 const beforeGroup=await p.evaluate(()=>JSON.parse(localStorage.getItem('charts-v1')));
 await p.locator('#symbol').selectOption('ETH');
 const afterGroup=await p.evaluate(()=>JSON.parse(localStorage.getItem('charts-v1')));
 assert.deepEqual(afterGroup.panes.slice(0,4).map(x=>x.coin),['ETH','ETH',beforeGroup.panes[2].coin,beforeGroup.panes[3].coin]);
 assert.deepEqual(afterGroup.panes.map(x=>x.period),beforeGroup.panes.map(x=>x.period));
 await p.reload();await p.waitForFunction(()=>document.querySelectorAll('#charts .pane').length===4);
 await p.locator('#charts .pane').nth(2).locator('.paneHeader').click({position:{x:15,y:10}});assert.equal(await p.locator('#sync-group').inputValue(),'B');
 await p.locator('#charts .pane').nth(3).locator('.paneHeader').click({position:{x:15,y:10}});assert.equal(await p.locator('#sync-group').inputValue(),'none');
 console.log('history: 500→1000 bars, prior tail preserved, UTC jump visible; grouped symbol sync + independent periods + reload verified');
 assert.equal(errors.length,0);console.log('browser verified 13 types; raw vs HA, live update, independent panes, persisted settings and theme; 0 JS errors')
}finally{await b.close();await new Promise(r=>server.close(r))}})().catch(e=>{console.error(e.stack);process.exitCode=1})
