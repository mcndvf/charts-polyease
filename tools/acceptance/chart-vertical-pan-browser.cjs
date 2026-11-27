const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const {startAccounts}=await import('file://'+path.resolve('services/accounts/server.mjs')),{server,origin}=await startAccounts({port:0,database:':memory:',production:false})
 const b=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
 const hour=3600000
 try{
  for(const mobile of [false,true]){
   const p=await b.newPage({locale:'en-US',viewport:mobile?{width:390,height:844}:{width:1440,height:900},isMobile:mobile,hasTouch:mobile}),errors=[],orders=[]
   p.setDefaultTimeout(15000);p.on('pageerror',e=>{errors.push(e.message);console.log('PAGE ERROR',e.stack)})
   // Keep this fixture fully local. The shared worker's sockets are outside page route interception.
   await p.addInitScript(()=>{Object.defineProperty(window,'SharedWorker',{value:undefined,configurable:true})})
   const respond=async r=>{
    const q=r.request().postDataJSON()
    if(q.type==='allMids')return r.fulfill({json:{BTC:'101',ETH:'101'}})
    if(q.type==='perpDexs')return r.fulfill({json:[null]})
    const universe=(q.dex?['xyz:NVDA']:['BTC','ETH']).map(name=>({name,szDecimals:2,maxLeverage:20}))
    if(q.type==='meta')return r.fulfill({json:{universe}})
    if(q.type==='spotMetaAndAssetCtxs')return r.fulfill({json:[{tokens:[{index:0,name:'USDC'},{index:1,name:'BTC'}],universe:[{name:'@10',tokens:[1,0]}]},[{coin:'@10',dayNtlVlm:'100'}]]});if(q.type==='metaAndAssetCtxs')return r.fulfill({json:[{universe},universe.map(()=>({dayNtlVlm:'100'}))]})
    if(q.type==='candleSnapshot'){const {coin,interval,endTime}=q.req,iv=({'1m':60000,'3m':180000,'5m':300000,'15m':900000,'30m':1800000,'1h':hour,'2h':2*hour,'4h':4*hour,'1d':24*hour})[interval]??hour,t0=Math.floor(endTime/iv)*iv-499*iv,px=coin==='xyz:NVDA'?149:101;return r.fulfill({json:Array.from({length:500},(_,i)=>({s:coin,i:interval,t:t0+i*iv,T:t0+(i+1)*iv-1,o:String(px+Math.sin(i/9)),h:String(px+3+Math.sin(i/9)),l:String(px-3+Math.sin(i/9)),c:String(px+Math.sin(i/9)+Math.cos(i/7)),v:String(10+i%70)}))})}
    return r.fulfill({json:[]})
   }
   for(const host of ['api.hyperliquid.xyz','api-ui.hyperliquid.xyz']){
    await p.route('https://'+host+'/info',respond)
    await p.route('https://'+host+'/exchange',r=>{orders.push(r.request().postDataJSON());return r.abort()})
    await p.routeWebSocket('wss://'+host+'/ws',ws=>ws.onMessage(()=>{}))
   }
   const tap=loc=>loc[mobile?'tap':'click']()
   await p.route('**/vendor/klinecharts.min.js*',async r=>{const res=await r.fetch();const body=await res.text();await r.fulfill({response:res,body:body+';window.__charts=new WeakMap();{const k=window.klinecharts;window.klinecharts={...k,init:(el,...args)=>{const c=k.init(el,...args);window.__charts.set(el,c);return c}}}'})})
   await p.goto(origin)
   if(!mobile){await p.waitForFunction(()=>!document.querySelector('#welcome-connect').disabled);if(await p.locator('#chart-welcome').isVisible())await tap(p.locator('#welcome-connect'))}
   await p.waitForFunction(()=>{const canvas=document.querySelector('.pane.selected .canvas');return window.__charts?.get(canvas)?.getDataList().length>100});
   const drag=async(x,y,tx,ty)=>{
    if(mobile){const cdp=await p.context().newCDPSession(p);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});for(let i=1;i<=8;i++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+(tx-x)*i/8,y:y+(ty-y)*i/8}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach()}
    else{await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(tx,ty,{steps:8});await p.mouse.up()}
   }
   const axisSample=()=>p.evaluate(()=>{const canvas=document.querySelector('.pane.selected .canvas'),chart=window.__charts.get(canvas),axis=chart.getDrawPaneById('candle_pane').getAxisComponent(),r=chart.getDom('candle_pane','main').getBoundingClientRect(),range=axis.getRange(),vr=chart.getVisibleRange(),last=chart.getDataList().at(-1);return {x:r.x,y:r.y,w:r.width,h:r.height,from:range.from,to:range.to,span:range.range,auto:axis.getAutoCalcTickFlag(),time:vr.to,timeFrom:vr.from,offset:chart.getOffsetRightDistance(),priceY:axis.convertToPixel(101),last:last.close,axisType:axis.getType(),candle:chart.getStyles().candle.tooltip.showRule,indicator:chart.getStyles().indicator.tooltip.showRule}})
   await p.waitForTimeout(900);
   const initial=await axisSample();assert.equal(initial.auto,true);assert.ok(initial.last>98&&initial.last<104,JSON.stringify(initial));
   assert.equal(initial.candle,mobile?'none':'always');assert.equal(initial.indicator,mobile?'none':'always');
   const x=initial.x+initial.w*.55,y=initial.y+initial.h*.32;
   await drag(x,y,x,y+65);const down=await axisSample();
   assert.equal(down.auto,false);assert.ok(down.from>initial.from&&down.priceY>initial.priceY+35,JSON.stringify({initial,down}));assert.equal(down.time,initial.time);assert.ok(Math.abs(down.span-initial.span)<1e-8);
   await drag(x,y+65,x,y);const up=await axisSample();assert.ok(up.from<down.from&&Math.abs(up.priceY-initial.priceY)<10,JSON.stringify({initial,up}));
   await drag(x,y,x+75,y);await p.waitForTimeout(350);const horizontal=await axisSample();assert.ok(horizontal.time!==up.time||horizontal.timeFrom!==up.timeFrom||Math.abs(horizontal.offset-up.offset)>5,JSON.stringify({up,horizontal}));assert.ok(Math.abs(horizontal.from-up.from)<1e-8);
   // Reset via the existing "return to latest" action; its price-axis reset is new.
   await p.evaluate(()=>document.querySelector('#resetView').click());const reset=await axisSample();assert.equal(reset.auto,true);
   if(mobile){
    const r=await axisSample();const xx=r.x+r.w*.45,yy=r.y+r.h*.28;
    const getBar=()=>p.evaluate(()=>window.__charts.get(document.querySelector('.pane.selected .canvas')).getBarSpace())
    const before=await getBar(),pinch=await p.context().newCDPSession(p);
    await pinch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:xx-24,y:yy,id:1},{x:xx+24,y:yy,id:2}]})
    await pinch.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:xx-56,y:yy,id:1},{x:xx+56,y:yy,id:2}]})
    await pinch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await pinch.detach();assert.ok(await getBar()>before);

    const cdp=await p.context().newCDPSession(p);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:xx,y:yy}]});await p.waitForTimeout(800);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach()
    await p.locator('.mobile-chart-readout').waitFor({state:'visible'});assert.match(await p.locator('.mobile-readout-values').innerText(),/O\/H\/L\/C/);await tap(p.locator('.mobile-readout-head button'));
    await p.locator('.pane.selected .pane-more').tap();await p.locator('#chart-context').getByRole('menuitem',{name:/data window/i}).click();await p.locator('.mobile-chart-readout').waitFor({state:'visible'});await tap(p.locator('.mobile-readout-head button'));await p.setViewportSize({width:1440,height:900});await p.waitForFunction(()=>document.body.classList.contains('desktop-compact'));assert.equal((await axisSample()).candle,'always')
   }
   assert.equal(orders.length,0);assert.deepEqual(errors,[]);
   console.log('PASS',mobile?'touch':'mouse','vertical both directions, time axis unchanged, horizontal navigation, reset, legend and data readout',JSON.stringify({initial,down,up,reset}));
   await p.close()
  }
 }finally{await b.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
