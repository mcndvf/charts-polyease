async function revealMenu(p,id){const d=p.locator('#'+id);if(!(await d.getAttribute('open')!==null))await d.locator('summary').click()}
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict'),path=require('node:path');
(async()=>{const {startAccounts}=await import('file://'+path.resolve('services/accounts/server.mjs'));const {server,origin}=await startAccounts({port:0,database:':memory:',production:false});const b=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});try{
 const p=await b.newPage({viewport:{width:1440,height:900}}),errors=[];p.on('pageerror',e=>errors.push(e.stack));p.setDefaultTimeout(12000)
 const ms=3600000,start=Math.floor(Date.now()/ms)*ms-499*ms
 await p.route('https://api.hyperliquid.xyz/info',async r=>{const q=r.request().postDataJSON();if(q.type==='spotMetaAndAssetCtxs')return r.fulfill({json:[{tokens:[{index:0,name:'USDC'},{index:1,name:'BTC'}],universe:[{name:'@10',tokens:[1,0]}]},[{coin:'@10',dayNtlVlm:'100'}]]});if(q.type==='metaAndAssetCtxs'){const universe=q.dex?[]:[{name:'BTC'},{name:'ETH'},{name:'SOL'}];return r.fulfill({json:[{universe},universe.map(()=>({dayNtlVlm:'100'}))]})};if(q.type==='meta')return r.fulfill({json:{universe:[{name:'BTC'},{name:'ETH'}]}});if(q.type==='recentTrades')return r.fulfill({json:[{coin:'BTC',side:'B',px:'1098',sz:'2',time:Math.floor(Date.now()/3600000)*3600000-2*3600000+1000,tid:1},{coin:'BTC',side:'A',px:'1099',sz:'3',time:Math.floor(Date.now()/3600000)*3600000-3600000+1000,tid:2}]});const req=q.req;if(!req)return r.fulfill({json:[]});const factor=req.coin==='ETH'?2:1,ms=req.interval==='1m'?60000:3600000,start=Math.floor(Date.now()/ms)*ms-499*ms;return r.fulfill({json:Array.from({length:500},(_,i)=>({s:req.coin,i:req.interval,t:start+i*ms,T:start+(i+1)*ms-1,o:String((100+i)*factor),h:String((110+i)*factor),l:String((90+i)*factor),c:String((104+i*2)*factor),v:'10'})).map(x=>({...x,h:String(Math.max(+x.h,+x.c+1))}))})})
 let stream;await p.routeWebSocket('wss://api.hyperliquid.xyz/ws',ws=>{stream=ws;ws.onMessage(()=>{})})
 await p.route('**/vendor/klinecharts.min.js*',async r=>{const response=await r.fetch();await r.fulfill({response,body:(await response.text())+';window.__charts=new WeakMap();window.__axisTicks=[];window.__profileFigures=[];{const k=window.klinecharts;window.klinecharts={...k,registerOverlay:(s)=>k.registerOverlay(s.name==="PE_VolumeProfile"?{...s,createPointFigures:(a)=>{const f=s.createPointFigures(a);window.__profileFigures=f;return f}}:s),registerYAxis:(s)=>k.registerYAxis({...s,createTicks:(a)=>{const v=s.createTicks(a);window.__axisTicks=v;return v}}),init:(el,...args)=>{const c=k.init(el,...args);window.__charts.set(el,c);return c}}}'})})
 await p.goto(origin);await p.locator('#welcome-connect').click();await p.waitForFunction(()=>document.querySelector('#detail').textContent.includes('500 根'))
 const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('charts-v1')))

 if(!process.env.DRAW_FAST){
 const liveResult=()=>p.evaluate(()=>{const ch=window.__charts.get(document.querySelector('#charts .pane.selected .canvas'));return [...ch.getIndicatorByPaneId('candle_pane').values()].find(x=>x.name.startsWith('PE_PINE_'))?.result?.at(-1)?.p0})
 await p.locator('#pine-workspace').click();await p.locator('#dialogBody textarea').fill('//@version=6\nindicator("Live fixture")\nplot(close)');await p.locator('#dialogBody input[type=checkbox]').check();await p.locator('#confirm').click()
 await p.waitForFunction(()=>{const ch=window.__charts.get(document.querySelector('#charts .pane.selected .canvas'));return [...ch.getIndicatorByPaneId('candle_pane').values()].some(x=>x.name.startsWith('PE_PINE_')&&x.result?.at(-1)?.p0===1102)},null,{timeout:20000})
 stream.send(JSON.stringify({channel:'candle',data:{s:'BTC',i:'1h',t:start+499*ms,T:start+500*ms-1,o:'599',h:'1251',l:'589',c:'1250',v:'12'}}))
 await p.waitForFunction(()=>{const ch=window.__charts.get(document.querySelector('#charts .pane.selected .canvas'));return [...ch.getIndicatorByPaneId('candle_pane').values()].some(x=>x.name.startsWith('PE_PINE_')&&x.result?.at(-1)?.p0===1250)},null,{timeout:20000})
 assert.equal(await liveResult(),1250)
 await p.reload();await p.locator('#welcome-connect').click()
 await p.waitForFunction(()=>{const ch=window.__charts.get(document.querySelector('#charts .pane.selected .canvas'));return [...(ch?.getIndicatorByPaneId('candle_pane')?.values()??[])].some(x=>x.name.startsWith('PE_PINE_')&&x.result?.at(-1)?.p0===1102)},null,{timeout:20000})
 console.log('Pine auto: forming bar, WS revision and reload restored, actual numeric result')
 const fixture={schema:'charts.market_history.v1',market:{symbol:'FIXTURE',venue:'NYSE',source:'browser test fixture',currency:'USD',session:'NYSE CORE',adjustment:'none',type:'EQUITY',priceType:'TRADE'},period:'1h',retrievedAt:Date.now(),rows:[495,497].map(i=>({timestamp:start+i*ms+1800000,closeTime:start+(i+1)*ms-1,open:50+i,high:52+i,low:49+i,close:51+i,volume:12}))}
 await p.locator('#compare-market').click();await p.locator('#compare-advanced').click();await p.locator('#dialogBody input[type=file]').setInputFiles({name:'fixture.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(fixture))})
 await p.waitForFunction(()=>document.querySelector('#dialogBody').textContent.includes('已保存在本浏览器'))
 await p.locator('#dialogBody select').nth(2).selectOption('axis');await p.locator('#confirm').click()
 await p.waitForFunction(()=>document.querySelector('#detail').textContent.includes('区间内实际收盘'))
 assert.equal((await state()).panes[0].compares[0].alignment,'within')
 await p.reload();await p.locator('#welcome-connect').click();await p.waitForFunction(()=>document.querySelector('#detail').textContent.includes('FIXTURE · NYSE'))
 console.log('Private cross-session comparison persisted and restored from IndexedDB')
 await p.locator('#compare-market').click();await p.locator('#compare-advanced').click();await p.locator('#dialogBody select').nth(0).selectOption({index:1});await p.locator('#confirm').click()
 }
 await p.waitForFunction(()=>window.__charts.get(document.querySelector('#charts .pane.selected .canvas'))?.getDataList().length===500);await p.waitForTimeout(600);
 const catalog=await import('file://'+path.resolve('public/drawing-catalog.mjs')),shapes=await import('file://'+path.resolve('public/drawing-shapes.mjs'))
 if(process.env.DRAW_DRAG){
  await p.locator('#layout').selectOption('2');await p.locator('#charts .pane').nth(1).locator('.paneHeader').click();await p.locator('#periods [data-period="1h"]').click();await p.locator('#charts .pane').nth(0).locator('.paneHeader').click()
  await p.waitForFunction(()=>[...document.querySelectorAll('#charts .pane .canvas')].every(el=>window.__charts.get(el)?.getDataList().length===500))
  p.once('dialog',d=>d.accept());await revealMenu(p,'sync-menu');await p.locator('#syncDrawings').check()
 }
 const names=await p.locator('#draw-tool option').evaluateAll(os=>os.slice(1).map(o=>o.value))
 const native=await p.evaluate(()=>Object.fromEntries(klinecharts.getSupportedOverlays().map(n=>[n,typeof klinecharts.getOverlayClass==='function'?new (klinecharts.getOverlayClass(n))().totalStep-1:null])))
 console.log('NATIVE COUNTS',JSON.stringify(native)); const plot=await p.evaluate(()=>{const ch=window.__charts.get(document.querySelector('#charts .pane.selected .canvas')),b=ch.getDom('candle_pane','main').getBoundingClientRect();return {x:b.x,y:b.y,w:b.width,h:b.height}})
 const saved=()=>p.evaluate(()=>Object.values(JSON.parse(localStorage.getItem('charts-v1')).panes[0].drawingsByMarket).flat())
 const passed=[],failed=[]
 for(const name of names.filter((x,i)=>(!process.env.DRAW_ONLY||process.env.DRAW_ONLY.split(',').includes(x))&&(!process.env.DRAW_SHARD||i%3===Number(process.env.DRAW_SHARD)))){
  const count=Object.hasOwn(shapes.EXTRA_DRAWINGS,name)?shapes.extraSteps(name):native[name]??({horizontalStraightLine:1,verticalStraightLine:1,priceLine:1,simpleAnnotation:1,simpleTag:1,parallelStraightLine:3,priceChannelLine:3}[name]??2)
  try{
   await p.locator('#clearDraw').click()
   await p.locator('#draw-tool').selectOption(name);await p.waitForTimeout(100)
   if(['PE_VolumeProfile','PE_AnchoredProfile'].includes(name)){await p.locator('#dialogBody input[type=number]').fill('10');await p.locator('#confirm').click()}
   if(['simpleAnnotation','simpleTag'].includes(name)||catalog.textDrawing(name)){await p.locator('#dialogBody input[type=text]').fill('fixture');await p.locator('#confirm').click()}
   const pts=Array.from({length:Math.max(8,count)},(_,i)=>({x:plot.x+plot.w*(.22+.07*i),y:plot.y+plot.h*(i%2?.6:.32)}))
   if(['PE_Brush','PE_Highlighter'].includes(name)){await p.mouse.move(pts[0].x,pts[0].y);await p.mouse.down();await p.mouse.move(pts[2].x,pts[2].y,{steps:16});await p.mouse.up()}
   else if(catalog.freeDrawing(name)){for(const pt of pts.slice(0,4)){await p.mouse.click(pt.x,pt.y);await p.waitForTimeout(420)}await p.keyboard.press('Enter')}
   else {for(const pt of pts.slice(0,count)){await p.mouse.move(pt.x,pt.y,{steps:5});await p.waitForTimeout(80);await p.mouse.click(pt.x,pt.y);await p.waitForTimeout(350)}}
   await p.waitForFunction(n=>Object.values(JSON.parse(localStorage.getItem('charts-v1')).panes[0].drawingsByMarket).flat().some(x=>x.name===n),name,{timeout:2000})
   const d=(await saved()).find(x=>x.name===name)
   assert.ok(d.points.length>=1);assert.ok(d.points.every(x=>Number.isFinite(x.value)&&Number.isFinite(x.timestamp)))
   if(process.env.DRAW_DRAG){
    const anchor=await p.evaluate(id=>{const c=window.__charts.get(document.querySelector('#charts .pane.selected .canvas')),o=c.getOverlayById(id),b=c.getDom('candle_pane','main').getBoundingClientRect(),pt=c.convertToPixel([o.points[0]],{paneId:'candle_pane'})[0];return {x:b.x+pt.x,y:b.y+pt.y}},d.id)
    await p.mouse.move(anchor.x,anchor.y,{steps:4});await p.mouse.click(anchor.x,anchor.y);await p.waitForTimeout(100)
    await p.mouse.move(anchor.x,anchor.y);await p.mouse.down();await p.mouse.move(anchor.x+18,anchor.y+24,{steps:8});await p.mouse.up()
    await p.waitForFunction(({id,points})=>Object.values(JSON.parse(localStorage.getItem('charts-v1')).panes[0].drawingsByMarket).flat().some(x=>x.id===id&&JSON.stringify(x.points)!==JSON.stringify(points)),d,{timeout:1500})
    const dragged=(await saved()).find(x=>x.id===d.id)
    const peer=await p.evaluate(id=>Object.values(JSON.parse(localStorage.getItem('charts-v1')).panes[1].drawingsByMarket).flat().find(x=>x.id===id),d.id)
    assert.deepEqual(peer,dragged)
    await p.locator('#undo-draw').click();assert.deepEqual((await saved()).find(x=>x.id===d.id),d)
    await p.locator('#redo-draw').click();assert.deepEqual((await saved()).find(x=>x.id===d.id),dragged)
    // Strong magnet must snap to a real candle OHLC, not just save a flag.
    await p.locator('#draw-manager').click();await p.locator('#dialogBody fieldset').first().locator('select').nth(0).selectOption('strong_magnet');await p.locator('#confirm').click()
    const a=await p.evaluate(id=>{const c=window.__charts.get(document.querySelector('#charts .pane.selected .canvas')),o=c.getOverlayById(id),b=c.getDom('candle_pane','main').getBoundingClientRect(),pt=c.convertToPixel([o.points[0]],{paneId:'candle_pane'})[0];return {x:b.x+pt.x,y:b.y+pt.y}},d.id)
    await p.mouse.move(a.x,a.y);await p.mouse.down();await p.mouse.move(a.x+16,a.y-17,{steps:8});await p.mouse.up()
    await p.waitForFunction(id=>{const c=window.__charts.get(document.querySelector('#charts .pane.selected .canvas')),o=c.getOverlayById(id),pt=o.points[0],r=c.getDataList().find(x=>x.timestamp===pt.timestamp);return r&&[r.open,r.high,r.low,r.close].includes(pt.value)},d.id,{timeout:1500})
   }
   if(process.env.DRAW_EDIT){
    await p.locator('#draw-manager').click();const section=p.locator('#dialogBody fieldset').first()
    await section.locator('summary').click()
    await section.locator('input[aria-label="锚点 1 价格"]').fill('525.25')
    await section.locator('input[type=checkbox]').nth(0).check()
    await section.locator('input[type=checkbox]').nth(1).uncheck()
    await section.locator('select').nth(0).selectOption('strong_magnet')
    await section.locator('select').nth(1).selectOption('3')
    await section.locator('select').nth(2).selectOption('dashed')
    await section.locator('input[type=color]').fill('#ff9900')
    await p.locator('#confirm').click()
    await p.waitForFunction(n=>Object.values(JSON.parse(localStorage.getItem('charts-v1')).panes[0].drawingsByMarket).flat().some(x=>x.name===n&&x.points[0].value===525.25&&x.lock&&x.visible===false),name,{timeout:3000})
    const edited=(await saved()).find(x=>x.name===name)
    assert.equal(edited.mode,'strong_magnet');assert.equal(edited.width,3);assert.equal(edited.lineType,'dashed');assert.equal(edited.color,'#ff9900')
    await p.locator('#undo-draw').click();assert.deepEqual((await saved()).find(x=>x.name===name),d)
    await p.locator('#redo-draw').click();assert.deepEqual((await saved()).find(x=>x.name===name),edited)
    await p.locator('#draw-manager').click();await p.locator('#dialogBody fieldset').first().locator('input[type=checkbox]').nth(2).check();await p.locator('#confirm').click()
    await p.waitForFunction(n=>!Object.values(JSON.parse(localStorage.getItem('charts-v1')).panes[0].drawingsByMarket).flat().some(x=>x.name===n),name,{timeout:3000})
   }
   passed.push(name);console.log('drawing UI PASS',name,d.points.length,process.env.DRAW_EDIT?'edit/style/lock/hide/undo/redo/delete':'create')
  }catch(e){failed.push({name,error:e.message.split('\n')[0]});console.log('drawing UI FAIL',name,'steps',count,e.message.split('\n')[0],JSON.stringify(await saved()));await p.keyboard.press('Escape')}
 }
 console.log('DRAWING SUMMARY',JSON.stringify({passed,failed,errors}))
 if(process.env.DRAW_DRAG){assert.deepEqual(errors,[]);assert.equal(failed.length,0);return}
 await p.locator('#clearDraw').click()
 await p.locator('#chart-type').selectOption('footprint');await p.waitForFunction(()=>document.querySelector('#detail').textContent.includes('观察'))
 const {tradeSnapshot}=await import('file://'+path.resolve('public/supercharts-trades.mjs'))
 const trades=[{coin:'BTC',time:start+ms,price:100,size:2,side:'B',tid:101,receivedAt:start+ms+10},{coin:'BTC',time:start+ms+100,price:101,size:3,side:'A',tid:102,receivedAt:start+ms+110}]
 const snapshots=await Promise.all([tradeSnapshot(trades,{start:start+ms,end:start+ms+150}),tradeSnapshot([trades[1],{...trades[1],time:start+ms+500,tid:103,receivedAt:start+ms+510}],{start:start+ms+100,end:start+ms+600})])
 await p.locator('#observed-history-files').setInputFiles(snapshots.map((x,i)=>({name:'snapshot-'+i+'.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(x))})))
 await p.waitForFunction(()=>document.querySelector('#status').textContent.includes('已验证 2 段'))
 await p.reload();await p.locator('#observed-history').click();await p.locator('#dialogBody select').selectOption({index:0});await p.locator('#dialogBody select').selectOption(await p.locator('#dialogBody option').evaluateAll(os=>os.map(o=>o.value)));await p.locator('#confirm').click()
 await p.waitForFunction(()=>document.querySelector('#status').textContent.includes('已载入 2 个已验证观察段'))
 console.log('Historical multi-segment archive: reload, two verified segments, deduplicated profile')
 assert.deepEqual(errors,[]);assert.equal(failed.length,0)
}finally{await b.close();await new Promise(r=>server.close(r))}})().catch(e=>{console.error(e.stack);process.exitCode=1})
