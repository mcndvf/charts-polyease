const walletChoice=require('./login-wallet-choice.cjs')
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const {privateKeyToAccount,generatePrivateKey}=await import('viem/accounts'),signer=privateKeyToAccount(generatePrivateKey()),master=signer.address.toLowerCase(),sub='0x'+'2'.repeat(40),other='0x'+'3'.repeat(40)
 const {startAccounts}=await import('file://'+path.resolve('services/accounts/server.mjs')),{server,origin}=await startAccounts({port:0,database:':memory:',production:false})
 const b=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
 const hour=3600000,end=Math.floor(Date.now()/hour)*hour
 const fill=(coin,side,time,tid,px='101')=>({coin,side,time,tid,px,sz:'0.25',dir:side==='B'?'Open Long':'Close Long',closedPnl:'1.25',fee:'0.02',feeToken:'USDC'})
 try{
  for(const authenticated of [false,true]){
   const mobile=true
   const p=await b.newPage({locale:'en-US',viewport:mobile?{width:390,height:844}:{width:1440,height:900},isMobile:mobile,hasTouch:mobile}),errors=[],calls=[],orders=[];let reduced=false,remaining=2,afterFill=false,staleRead=false,limitAllMids=false
   p.setDefaultTimeout(15000);p.on('pageerror',e=>{errors.push(e.message);console.log('PAGE ERROR',e.stack)})
   await p.exposeFunction('signFixture',message=>signer.signMessage({message}))
   await p.addInitScript(({master,agentKey,authenticated})=>{localStorage.setItem('charts-v1',JSON.stringify({layout:2,watch:['xyz:SKHX','xyz:SOXS','flx:TEST','BTC'],panes:Array.from({length:2},(_,i)=>({coin:i%2?'xyz:SOXS':'xyz:SKHX',period:'1h',syncGroup:'none',indicators:[],drawingsByMarket:{}})),theme:'dark'}));if(!authenticated)return;window.ethereum={request:async({method,params})=>{if(method==='personal_sign')return window.signFixture(params[0]);if(['eth_accounts','eth_requestAccounts'].includes(method))return [master];throw Error('unexpected wallet method '+method)}}},{master,agentKey:generatePrivateKey(),authenticated})
   await p.route(/https:\/\/api(?:-ui)?\.hyperliquid\.xyz\/info$/,async r=>{
    const q=r.request().postDataJSON();calls.push(q)
    if(q.type==='perpDexs')return r.fulfill({json:[null,{name:'xyz'},null,{name:'flx'}]})
    if(q.type==='spotMeta')return r.fulfill({json:{tokens:[{index:360,name:'USDH'}]}})
    if(q.type==='activeAssetData'){const max=reduced?['0','0']:q.user===sub?['2','2']:['1','0.4'];return r.fulfill({json:{user:q.user,coin:q.coin,markPx:'100',leverage:{type:'cross',value:5},maxTradeSzs:max,availableToTrade:reduced?['0','0']:['100','100']}})}
    if(q.type==='allMids'&&limitAllMids){await new Promise(resolve=>setTimeout(resolve,500));return r.fulfill({status:429,headers:{'Retry-After':'60'},body:'rate limited'})}
    if(q.type==='allMids')return r.fulfill({json:q.dex==='xyz'?{'xyz:SKHX':'100','xyz:SOXS':'100'}:q.dex==='flx'?{'flx:TEST':'100'}:{BTC:'100',ETH:'100'}})
    if(q.type==='maxBuilderFee')return r.fulfill({json:100})
    if(q.type==='frontendOpenOrders')return r.fulfill({json:q.user===sub?[{coin:'xyz:SKHX',side:'A',limitPx:'110',sz:'1',oid:123,isTrigger:true,isPositionTpsl:true,triggerPx:'110'}]:[]})
    if(q.type==='clearinghouseState'){
     if(afterFill&&q.user===sub&&q.dex==='xyz'&&!staleRead){staleRead=true;return r.fulfill({json:{marginSummary:{accountValue:'1000'},assetPositions:[{position:{coin:'xyz:SKHX',szi:String(remaining+.5),entryPx:'100'}},{position:{coin:'xyz:SOXS',szi:'-2',entryPx:'100'}}]}})}
     const pos=(coin,szi,pnl)=>({position:{coin,szi,entryPx:'100',unrealizedPnl:pnl}})
     return r.fulfill({json:{marginSummary:{accountValue:'1000'},assetPositions:q.user===master&&q.dex==='xyz'?[pos('xyz:SKHX','1','1')]:q.user===sub?(q.dex==='xyz'?[...(remaining?[pos('xyz:SKHX',String(remaining),'3.13')]:[]),pos('xyz:SOXS','-2','5')]:q.dex==='flx'?[pos('flx:TEST','1','2')]:[]):[]}})
    }
    if(q.type==='spotClearinghouseState')return r.fulfill({json:{balances:[]}})
    if(q.type==='subAccounts')return r.fulfill({json:[{master,subAccountUser:sub,name:'Swing desk'},{master:other,subAccountUser:other,name:'Not owned'}]})
    if(q.type==='userFills'||q.type==='userFillsByTime')return r.fulfill({json:q.user===master?[fill('BTC','B',end-3*hour+20,1)]:q.user===sub?[fill('BTC','A',end-2*hour+40,1,'102'),fill('BTC','A',end-2*hour+100,2,'103'),fill('xyz:NVDA','B',end-hour+100,3,'149')]:[]})
    const universe=(q.dex==='xyz'?['xyz:DEAD','xyz:SKHX','xyz:SOXS']:q.dex==='flx'?['flx:TEST']:['BTC','ETH',...Array.from({length:1200},(_,i)=>'TEST'+String(i).padStart(4,'0'))]).map(name=>({name,szDecimals:2,maxLeverage:20,...(name.endsWith(':DEAD')?{isDelisted:true}:{})}))
    if(q.type==='meta')return r.fulfill({json:{universe,collateralToken:q.dex==='flx'?360:0}})
    if(q.type==='spotMetaAndAssetCtxs')return r.fulfill({json:[{tokens:[{index:0,name:'USDC'},{index:1,name:'BTC'}],universe:[{name:'@10',tokens:[1,0]}]},[{coin:'@10',dayNtlVlm:'100'}]]});if(q.type==='metaAndAssetCtxs')return r.fulfill({json:[{universe},universe.map(()=>({dayNtlVlm:'100'}))]})
    if(q.type==='candleSnapshot'){const {coin,interval,endTime}=q.req,iv=({'1m':60000,'3m':180000,'5m':300000,'15m':900000,'30m':1800000,'1h':hour,'2h':2*hour,'4h':4*hour,'1d':24*hour})[interval]??hour,t0=Math.floor(endTime/iv)*iv-499*iv,px=coin==='xyz:NVDA'?149:101;return r.fulfill({json:Array.from({length:500},(_,i)=>({s:coin,i:interval,t:t0+i*iv,T:t0+(i+1)*iv-1,o:String(px+Math.sin(i/9)),h:String(px+3+Math.sin(i/9)),l:String(px-3+Math.sin(i/9)),c:String(px+Math.sin(i/9)+Math.cos(i/7)),v:String(10+i%70)}))})}
    return r.fulfill({json:[]})
   })
   // Fail closed: an accidental exchange action is never transmitted.
   await p.route(/https:\/\/api(?:-ui)?\.hyperliquid\.xyz\/exchange$/,async r=>{orders.push(r.request().postDataJSON());await r.abort()})
   await p.routeWebSocket('wss://api.hyperliquid.xyz/ws',ws=>ws.onMessage(()=>{}))
   const tap=loc=>loc[mobile?'tap':'click']()
   await p.route('**/vendor/klinecharts.min.js*',async r=>{const res=await r.fetch();const body=await res.text();await r.fulfill({response:res,body:body+';window.__charts=new WeakMap();window.__chartCounts={init:0,dispose:0};{const k=window.klinecharts;window.klinecharts={...k,init:(el,...args)=>{window.__chartCounts.init++;const c=k.init(el,...args);window.__charts.set(el,c);return c},dispose:(...args)=>{window.__chartCounts.dispose++;return k.dispose(...args)}}}'})})
   // The local source-mode server predates some imports in the workspace.
   // Exercise the exact released bundle, not the source-mode entry.
   const fs=require('node:fs')
   await p.route(origin+'/',async r=>{const html=fs.readFileSync(process.env.BENCH_HTML||'public/index.html','utf8');await r.fulfill({contentType:'text/html',body:html})})
   await p.route(origin+'/workspace.bundle.js?*',async r=>r.fulfill({contentType:'text/javascript',path:path.resolve(process.env.BENCH_BUNDLE||'public/workspace.bundle.js')}))
   await p.addInitScript(()=>{
    window.__previewPaints=new WeakMap()
    const clear=CanvasRenderingContext2D.prototype.clearRect,fill=CanvasRenderingContext2D.prototype.fillText
    CanvasRenderingContext2D.prototype.clearRect=function(...args){if(this.canvas.classList.contains('mobile-preview-canvas')){const old=window.__previewPaints.get(this.canvas);window.__previewPaints.set(this.canvas,{count:(old?.count??0)+1,labels:[]})}return clear.apply(this,args)}
    CanvasRenderingContext2D.prototype.fillText=function(text,...args){if(this.canvas.classList.contains('mobile-preview-canvas'))window.__previewPaints.get(this.canvas)?.labels.push(String(text));return fill.call(this,text,...args)}
   })
   await p.goto(origin)
   await p.waitForFunction(()=>document.querySelectorAll('.pane').length===2)
   await p.waitForFunction(()=>window.__charts?.get(document.querySelector('.pane.selected .canvas'))?.getDataList().length>=100,{},{timeout:25000})
   const previews=p.locator('.mobile-pane-preview:visible'),canvases=p.locator('.mobile-preview-canvas:visible')
   await p.waitForFunction(()=>[...document.querySelectorAll('.mobile-preview-canvas')].every(c=>window.__previewPaints.get(c)?.labels.includes('UTC')))
   const rendered=()=>p.evaluate(()=>[...document.querySelectorAll('.mobile-preview-canvas')].map(c=>({rect:c.getBoundingClientRect().toJSON(),...window.__previewPaints.get(c)})))
   let first=await rendered();assert.equal(first.length,2)
   assert.ok(first.every(x=>x.rect.width>300&&x.rect.height>100&&x.labels.includes('VOL')&&x.labels.includes('UTC')),JSON.stringify(first))
   assert.ok(first.every(x=>x.labels.some(t=>/^\d+(\.\d+)?$/.test(t))))
   assert.ok((await previews.first().innerText()).includes('24h'))
   if(authenticated){
    await tap(p.locator('#connect'));await tap((await walletChoice(p)))
    await p.waitForFunction(()=>[...document.querySelectorAll('.mobile-preview-canvas')].some(c=>window.__previewPaints.get(c)?.labels.some(t=>t.startsWith('L ')||t.startsWith('S '))),{},{timeout:20000})
    const owned=await rendered();assert.ok(owned[0].labels.some(t=>/^L .*100/.test(t)),JSON.stringify(owned[0]))
    assert.ok(owned[1].labels.some(t=>/^S .*100/.test(t)),JSON.stringify(owned[1]))
   }else assert.ok(first.every(x=>!x.labels.some(t=>/^[LS] /.test(t))))
   const historyBefore=calls.filter(q=>q.type==='candleSnapshot').length
   const client=await p.context().newCDPSession(p),rect=await canvases.first().boundingBox(),x=Math.round(rect.x+rect.width*.4),y=Math.round(rect.y+rect.height*.4)
   await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]})
   await p.locator('.mobile-preview-readout:visible').waitFor({timeout:3000})
   assert.match(await p.locator('.mobile-preview-readout:visible').textContent(),/UTC · O .* H .* L .* C .* VOL /)
   await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
   await p.waitForTimeout(100);assert.equal(await previews.count(),2)
   assert.equal(calls.filter(q=>q.type==='candleSnapshot').length,historyBefore)
   // A normal subsequent tap still opens the original full chart.
   await tap(previews.first());await p.waitForFunction(()=>document.querySelectorAll('.pane:not([hidden])').length===1)
   if(authenticated){
    await p.locator('.pane.selected .position-tag').waitFor({state:'visible'})
    for(const size of [{width:320,height:568},{width:390,height:844},{width:667,height:320}]){
     await p.setViewportSize(size);await p.waitForTimeout(180)
     const visual=await p.evaluate(()=>{const tag=document.querySelector('.pane.selected .position-tag'),r=tag.getBoundingClientRect(),manage=tag.querySelector('.pt-manage').getBoundingClientRect(),pnl=tag.querySelector('.pt-pnl').getBoundingClientRect();return {width:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth,tag:r.width,inside:[manage,pnl].every(x=>x.left>=r.left-1&&x.right<=r.right+1&&x.bottom<=r.bottom+1),outline:parseFloat(getComputedStyle(document.querySelector('.pane.selected')).outlineWidth),headerOverflow:tag.scrollWidth>tag.clientWidth+1}})
     assert.ok(visual.scroll<=size.width+1&&visual.tag<=112&&visual.inside&&!visual.headerOverflow&&visual.outline<=1.5,JSON.stringify({size,visual}))
    }
    await p.setViewportSize({width:390,height:844});await p.waitForTimeout(180)
    await tap(p.locator('.pane.selected .pt-manage'));await p.locator('#account-hub[open]').waitFor({state:'visible'});await tap(p.locator('.hub-close'))
    console.log('PASS compact position containment, narrow viewport and management')
   }
   await tap(p.locator('#mobile-multi-back'));await p.waitForFunction(()=>document.querySelectorAll('.mobile-pane-preview:not([hidden])').length===2)
   await p.waitForFunction(()=>[...document.querySelectorAll('.mobile-preview-canvas')].every(c=>window.__previewPaints.get(c)?.labels.includes('UTC')))
   // Same wallet fixture rotated to landscape: retain full native chart interaction.
   await p.setViewportSize({width:844,height:390})
   await p.waitForFunction(()=>document.querySelector('#charts').classList.contains('mobile-landscape-dual'))
   await p.waitForFunction(()=>[...document.querySelectorAll('#charts .pane')].every(e=>!e.querySelector('.landscape-candle-clock')?.hidden&&!!e.querySelector('.landscape-candle-clock')?.textContent))
   if(authenticated){
    await p.waitForFunction(()=>[...document.querySelectorAll('#charts .pane')].every(e=>e.querySelector('.position-entry-line')))
    assert.equal(await p.locator('.position-entry-line:visible').count(),2)
   }else assert.equal(await p.locator('.position-entry-line:visible').count(),0)
   const nativePlot=await p.evaluate(()=>window.__charts.get(document.querySelector('.pane.selected .canvas')).getDom('candle_pane','main').getBoundingClientRect().toJSON())
   assert.ok(nativePlot.height>100&&nativePlot.width>260,JSON.stringify(nativePlot))
   const nativeHistory=calls.filter(q=>q.type==='candleSnapshot').length
   const nx=Math.round(nativePlot.x+nativePlot.width*.25),ny=Math.round(nativePlot.y+nativePlot.height*.5)
   await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:nx,y:ny}]})
   await p.locator('.mobile-chart-readout:visible').waitFor({timeout:3000})
   assert.match(await p.locator('.mobile-chart-readout:visible').innerText(),/O\/H\/L\/C/)
   await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
   assert.equal(calls.filter(q=>q.type==='candleSnapshot').length,nativeHistory)
   await p.setViewportSize({width:390,height:844})
   await p.waitForFunction(()=>document.querySelectorAll('.mobile-pane-preview:not([hidden])').length===2)
   console.log('PASS landscape native chart, candle countdown, long press and position line',authenticated?'wallet fixture':'anonymous')
   const choose=async n=>{await tap(p.locator('#mobile-layout-entry'));await tap(p.locator('.mobile-layout-options [data-count="'+n+'"]'));await tap(p.locator('.mobile-layout-picker .primary'));await p.waitForFunction(n=>document.querySelectorAll('#charts .pane').length===n,n)}
   await choose(4);await p.waitForFunction(()=>[...document.querySelectorAll('.mobile-preview-canvas')].every(c=>window.__previewPaints.get(c)?.labels.includes('UTC')))
   const four=await rendered();assert.ok(four.every(x=>!x.labels.includes('VOL')&&x.rect.width<220))
   await choose(16);await p.waitForFunction(()=>document.querySelectorAll('.mobile-preview-canvas').length===16)
   await p.waitForTimeout(500)
   const offscreen=await p.evaluate(()=>[...document.querySelectorAll('.mobile-preview-canvas')].filter(c=>c.getBoundingClientRect().top>document.querySelector('#charts').getBoundingClientRect().bottom).map(c=>({paint:window.__previewPaints.get(c)?.count??0,index:[...document.querySelectorAll('.mobile-preview-canvas')].indexOf(c)})))
   assert.ok(offscreen.length>0);assert.ok(offscreen.some(c=>c.paint===0),JSON.stringify(offscreen))
   await p.locator('#charts').evaluate(e=>{e.scrollTop=e.scrollHeight})
   await p.waitForFunction(()=>window.__previewPaints.get([...document.querySelectorAll('.mobile-preview-canvas')].at(-1))?.labels.includes('UTC'))
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)
   assert.deepEqual(errors,[]);assert.equal(orders.length,0)
   console.log('PASS',authenticated?'wallet fixture':'anonymous','real candle axes, price, volume, long press, focus/restore, 4 and 16 windows, offscreen drawing, no new candle request on long press')
   await p.close()
  }
 }finally{await b.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
