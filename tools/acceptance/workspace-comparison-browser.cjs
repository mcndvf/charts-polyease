const {chromium,webkit}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const {startAccounts}=await import('file://'+path.resolve('services/accounts/server.mjs')),{server,origin}=await startAccounts({port:0,database:':memory:',production:false})
 const safari=process.env.BROWSER==='webkit',desktop=process.env.DESKTOP==='1',b=await (safari?webkit:chromium).launch(safari?{headless:true}:{executablePath:process.env.CHROME_EXECUTABLE||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
 try{
 const p=await b.newPage({viewport:desktop?{width:1440,height:900}:{width:390,height:844},isMobile:!desktop,hasTouch:!desktop,deviceScaleFactor:desktop?1:2}),errors=[]
 p.setDefaultTimeout(12000);p.on('pageerror',e=>{errors.push(e.message);console.log('PAGE ERROR',e.message)})
 const coins=['BTC','ETH','SOL','HYPE','BNB','DOGE','XRP','ADA','AVAX','LINK','SUI'],ms=3600000,start=Math.floor(Date.now()/ms)*ms-499*ms
 const price=(coin,i)=>{const n=coins.indexOf(coin);return (100+n*27)*(1+i*(n+1)*.001)}
 await p.route('https://api.hyperliquid.xyz/info',async r=>{const q=r.request().postDataJSON();if(q.type==='meta')return r.fulfill({json:{universe:coins.map(name=>({name}))}});if(q.type==='spotMetaAndAssetCtxs')return r.fulfill({json:[{tokens:[{index:0,name:'USDC'},{index:1,name:'BTC'}],universe:[{name:'@10',tokens:[1,0]}]},[{coin:'@10',dayNtlVlm:'100'}]]});if(q.type==='metaAndAssetCtxs')return r.fulfill({json:[{universe:q.dex?[]:coins.map(name=>({name}))},q.dex?[]:coins.map(()=>({dayNtlVlm:'10'}))]});if(q.type==='recentTrades')return r.fulfill({json:[]});const req=q.req,iv={'1h':ms,'4h':4*ms,'1m':60000}[req.interval]??ms,t0=Math.floor(req.endTime/iv)*iv-499*iv;return r.fulfill({json:Array.from({length:500},(_,i)=>({s:req.coin,i:req.interval,t:t0+i*iv,T:t0+(i+1)*iv-1,o:String(price(req.coin,i)*.999),h:String(price(req.coin,i)*1.002),l:String(price(req.coin,i)*.998),c:String(price(req.coin,i)),v:'10'})).filter((_,i)=>!(req.coin==='ETH'&&i===470))})})
 await p.routeWebSocket('wss://api.hyperliquid.xyz/ws',ws=>ws.onMessage(()=>{}))
 await p.route('**/vendor/klinecharts.min.js*',async r=>{const res=await r.fetch();await r.fulfill({response:res,body:(await res.text())+';window.__charts=new WeakMap();{const k=window.klinecharts;window.klinecharts={...k,init:(el,...args)=>{const c=k.init(el,...args);window.__charts.set(el,c);return c}}}'})})
 await p.addInitScript(()=>{window.__sharedText=[];const fill=CanvasRenderingContext2D.prototype.fillText;CanvasRenderingContext2D.prototype.fillText=function(t,...args){if(!this.canvas.isConnected)window.__sharedText.push(String(t));return fill.call(this,t,...args)}})
 const tap=async l=>l[desktop?'click':'tap'](),saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('charts-v1'))),chart=()=>p.evaluate(()=>{const c=window.__charts.get(document.querySelector('#charts .pane.selected .canvas')),ind=[...c.getIndicatorByPaneId('candle_pane').values()].filter(x=>x.name.startsWith('PE_COMPARE_'));return {range:c.getVisibleRange(),rows:c.getDataList(),ind:ind.map(x=>({name:x.name,result:x.result,visible:x.visible,extendData:x.extendData,styles:x.styles})),ticks:c.getDrawPaneById('candle_pane').getAxisComponent().getTicks()}})
 const ready=()=>p.waitForFunction(()=>window.__charts.get(document.querySelector('#charts .pane.selected .canvas'))?.getDataList().length===500)
 const add=()=>tap(p.locator('.pane.selected .pane-compare-add')),apply=()=>tap(p.locator('#confirm')),chip=coin=>p.locator('.pane.selected .compare-chip[data-coin="'+coin+'"]')
 const waitGroup=async n=>p.waitForFunction(n=>{const c=window.__charts.get(document.querySelector('#charts .pane.selected .canvas')),xs=[...(c?.getIndicatorByPaneId('candle_pane')?.values()??[])].filter(x=>x.name.startsWith('PE_COMPARE_'));return xs.length===n&&xs.every(x=>x.extendData?.anchorPrices&&x.result?.length===500&&x.result.some(y=>Number.isFinite(y.value)))},n)
 await p.goto(origin);if(desktop)await tap(p.locator('#welcome-connect'));await ready();await p.waitForFunction(()=>document.querySelector('#symbol option[value=SUI]'))
 await add();assert.ok(await p.locator('#dialog.comparison-sheet').isVisible());assert.equal(await p.locator('#compare-display').inputValue(),'percentage')
 if(!desktop){const r=await p.locator('#dialog').boundingBox();assert.ok(r.width>=388&&r.y+r.height>=842,JSON.stringify(r))}
 for(const coin of ['ETH','SOL','HYPE']){await p.getByRole('searchbox',{name:'搜索币种'}).fill(coin);await p.locator('[data-compare-coin="'+coin+'"]').check()}
 await apply();await waitGroup(3)
 let st=await saved();assert.equal(st.panes[0].comparisonView.basis,'visible');assert.equal(new Set(st.panes[0].compares.map(c=>c.color)).size,3)
 let q=await chart();const base=q.ind[0].extendData.anchorPrices,at=(base.timestamp-start)/ms
 assert.ok(q.ind.every(c=>c.extendData.anchorPrices.timestamp===base.timestamp));assert.equal(base.primary,price('BTC',at))
 for(const [i,c] of q.ind.entries()){const coin=['ETH','SOL','HYPE'][i],anchor=c.extendData.anchorPrices;assert.ok(Math.abs(anchor.secondary-price(coin,at))<1e-8);const j=499;assert.ok(Math.abs(c.result[j].value/base.primary-price(coin,j)/anchor.secondary)<1e-9);assert.equal(c.result[470].value===undefined,coin==='ETH')}
 assert.ok(q.ticks.some(t=>t.text.includes('%')),JSON.stringify(q.ticks));console.log('PASS batch add, common observed anchor, independent numeric oracle, missing bar gap, real percentage ticks')
 await p.evaluate(()=>{const c=window.__charts.get(document.querySelector('#charts .pane.selected .canvas'));c.scrollToDataIndex(250)})
 await p.waitForFunction(old=>{const c=window.__charts.get(document.querySelector('#charts .pane.selected .canvas'));return c.getIndicatorByPaneId('candle_pane','PE_COMPARE_0_0')?.extendData?.anchorPrices?.timestamp!==old},base.timestamp)
 q=await chart();const newBase=q.ind[0].extendData.anchorPrices;assert.notEqual(newBase.timestamp,base.timestamp);assert.ok(q.ind.every(c=>c.extendData.anchorPrices.timestamp===newBase.timestamp))
 await add();await p.locator('#compare-basis').selectOption('fixed');await apply();await p.waitForFunction(()=>JSON.parse(localStorage.getItem('charts-v1')).panes[0].comparisonView.basis==='fixed');await waitGroup(3)
 await p.waitForFunction(()=>JSON.parse(localStorage.getItem('charts-v1')).panes[0].comparisonView.prices?.length===4)
 const fixed=(await saved()).panes[0].comparisonView
 await p.evaluate(()=>window.__charts.get(document.querySelector('#charts .pane.selected .canvas')).scrollToDataIndex(330));await p.waitForTimeout(300)
 assert.deepEqual((await saved()).panes[0].comparisonView,fixed);assert.ok((await chart()).ind.every(c=>c.extendData.anchorPrices.timestamp===fixed.anchor))
 await add();await p.locator('#compare-display').selectOption('index');await apply();await p.waitForFunction(()=>JSON.parse(localStorage.getItem('charts-v1')).panes[0].comparisonView.format==='index');await waitGroup(3)
 assert.equal((await saved()).panes[0].comparisonView.format,'index');assert.deepEqual((await saved()).panes[0].comparisonView.prices,fixed.prices)
 q=await chart();assert.ok(q.ticks.length&&q.ticks.every(t=>!t.text.includes('%')&&Number.isFinite(Number(t.text))))
 console.log('PASS viewport rebase, frozen common prices, index 100 axis')
 // The crosshair exposes the actual secondary price and group performance.
 const plot=await p.evaluate(()=>{const c=window.__charts.get(document.querySelector('#charts .pane.selected .canvas')),r=c.getDom('candle_pane','main').getBoundingClientRect();return {x:r.x+r.width*.6,y:r.y+r.height*.35}})
 if(!desktop&&!safari){
  const cdp=await p.context().newCDPSession(p);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[plot]});const ro=p.locator('.pane.selected .mobile-chart-readout');await ro.waitFor({state:'visible'});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});const text=await ro.innerText();for(const coin of ['BTC','ETH','SOL','HYPE'])assert.ok(text.includes(coin+' '),text);await tap(ro.getByRole('button',{name:'关闭',exact:true}))
 }else if(desktop){await p.mouse.move(plot.x,plot.y);await p.waitForFunction(()=>['ETH','SOL','HYPE'].every(c=>document.querySelector('#detail').textContent.includes(c+' ')))}

 await tap(chip('ETH'));await p.getByLabel('颜色',{exact:true}).fill('#ab3366');await p.getByLabel('线宽',{exact:true}).selectOption('3');await p.getByLabel('线型',{exact:true}).selectOption('dashed');await apply()
 await p.waitForFunction(()=>JSON.parse(localStorage.getItem('charts-v1')).panes[0].compares[0].color==='#ab3366')
 await tap(chip('ETH'));await tap(p.getByRole('button',{name:'隐藏比较币种',exact:true}));await p.waitForFunction(()=>JSON.parse(localStorage.getItem('charts-v1')).panes[0].compares[0].visible===false)
 assert.ok((await chart()).ind[0].visible===false);assert.deepEqual((await saved()).panes[0].comparisonView.prices,fixed.prices)
 await tap(chip('ETH'));await tap(p.getByRole('button',{name:'显示比较币种',exact:true}));await p.waitForFunction(()=>JSON.parse(localStorage.getItem('charts-v1')).panes[0].compares[0].visible===true)
 await add();await p.locator('#compare-basis').selectOption('visible');for(const coin of coins.slice(4,10)){await p.getByRole('searchbox',{name:'搜索币种'}).fill(coin);await p.locator('[data-compare-coin="'+coin+'"]').check()}
 await apply();await waitGroup(9);assert.equal((await saved()).panes[0].compares.length,9);assert.equal(new Set((await saved()).panes[0].compares.map(c=>c.color)).size,9)
 await add();await p.getByRole('searchbox',{name:'搜索币种'}).fill('SUI');await p.locator('[data-compare-coin="SUI"]').check({force:true}).catch(()=>{});assert.equal(await p.locator('[data-compare-coin="SUI"]').isChecked(),false);await tap(p.locator('#dialog button[value=cancel]'))
 assert.equal(await p.locator('.pane.selected .compare-chip').count(),10)
 await p.evaluate(()=>{Object.defineProperty(navigator,'canShare',{value:()=>false,configurable:true});Object.defineProperty(navigator,'clipboard',{value:undefined,configurable:true})})
 await tap(p.locator('.pane.selected .pane-share-x'));await p.locator('#chart-share-preview').waitFor({state:'visible'});assert.ok((await p.locator('#chart-share-text').inputValue()).includes('ETH / SOL / HYPE'));assert.ok(await p.evaluate(()=>['ETH','SOL','HYPE','LINK','chats.polyease.app'].every(x=>window.__sharedText.includes(x))));await tap(p.locator('#chart-share-dialog button[value=cancel]'))
 const snapshot=(await saved()).panes[0];await p.reload();if(desktop)await tap(p.locator('#welcome-connect'));await ready();await waitGroup(9);assert.deepEqual((await saved()).panes[0].compares,snapshot.compares);assert.deepEqual((await saved()).panes[0].comparisonView,snapshot.comparisonView)
 await tap(chip('LINK'));await tap(p.getByRole('button',{name:'移除比较市场',exact:true}));await p.waitForFunction(()=>JSON.parse(localStorage.getItem('charts-v1')).panes[0].compares.length===8)
 await add();await p.locator('#compare-display').selectOption('axis');assert.ok(await p.getByLabel('同时应用到已有比较币种',{exact:true}).isChecked());await apply();await p.waitForFunction(()=>document.querySelectorAll('.pane.selected .independent-axis').length===8)
 assert.ok((await saved()).panes[0].compares.every(c=>c.mode==='axis'));assert.ok(await p.locator('.pane.selected .canvas').evaluate(e=>e.getBoundingClientRect().width>150))
 await tap(chip('ETH'));await p.getByLabel('模式',{exact:true}).selectOption('price');await apply();await p.waitForFunction(()=>JSON.parse(localStorage.getItem('charts-v1')).panes[0].compares[0].mode==='price')
 // Current-pane edits must not recreate or modify the peer pane.
 await p.locator('#layout').selectOption('2');await p.waitForFunction(()=>document.querySelectorAll('#charts .pane').length===2)
 if(!desktop){await p.locator('#layout-view').selectOption('tabs');await tap(p.locator('#chart-tabs button').first())}
 const prior=(await saved()).panes[1];await p.evaluate(()=>{window.__peer=document.querySelectorAll('#charts .pane .canvas')[1]})
 await tap(chip('SOL'));await tap(p.getByRole('button',{name:'隐藏比较币种',exact:true}));await p.waitForFunction(()=>JSON.parse(localStorage.getItem('charts-v1')).panes[0].compares.find(x=>x.coin==='SOL').visible===false)
 assert.deepEqual((await saved()).panes[1],prior);assert.ok(await p.evaluate(()=>document.querySelectorAll('#charts .pane .canvas')[1]===window.__peer))
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert.deepEqual(errors,[])

 console.log('PASS 10 series capacity fixture, distinct colors, independent style/visibility/delete, PNG actual labels, reload, independent axis and separate subplot, no overflow; errors=0')
 }finally{await b.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
