const {chromium,webkit,devices}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const {startAccounts}=await import('file://'+path.resolve('services/accounts/server.mjs'))
 const {server,origin}=await startAccounts({port:0,database:':memory:',production:false})
 try{
  for(const [engine,options,cases] of [[chromium,{executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'},[['desktop',{viewport:{width:1440,height:900}}]]],[webkit,{},[[360,640],[375,812],[390,844]].map(([width,height])=>[width+'x'+height,{...devices['iPhone 13'],viewport:{width,height}}])]]){
   const browser=await engine.launch(options)
   try{for(const [name,opts] of cases){
    const p=await browser.newPage({...opts,locale:'en-US'}),errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(12000)
    let requests=0
    const ctx={BTC:{markPx:'105',midPx:'104',prevDayPx:'100',dayNtlVlm:'1200000',funding:'0.000123',openInterest:'3200'},ETH:{markPx:'90',midPx:'90',prevDayPx:'100',dayNtlVlm:'1000',funding:'-0.0001',openInterest:'22'},'xyz:NVDA':{markPx:'160',midPx:'160',prevDayPx:'200',dayNtlVlm:'10000',funding:'0.00005',openInterest:'5'}}
    await p.addInitScript(()=>localStorage.setItem('charts-v1',JSON.stringify({watch:['BTC','ETH','xyz:NVDA','@10']})))
    await p.route('https://api.hyperliquid.xyz/info',async r=>{
     const q=r.request().postDataJSON(),universe=(q.dex?['xyz:NVDA']:['BTC','ETH']).map(name=>({name}))
     if(q.type==='perpDexs')return r.fulfill({json:[null,{name:'xyz'}]})
     if(q.type==='meta')return r.fulfill({json:{universe}})
     if(q.type==='metaAndAssetCtxs'){requests++;return r.fulfill({json:[{universe},universe.map(x=>ctx[x.name])]})}
     if(q.type==='spotMetaAndAssetCtxs')return r.fulfill({json:[{tokens:[{index:0,name:'USDC'},{index:1,name:'BTC'}],universe:[{name:'@10',tokens:[1,0]}]},[{coin:'@10',dayNtlVlm:'500',midPx:'210',prevDayPx:'200'}]]})
     if(q.type==='candleSnapshot'){const {coin,interval,endTime}=q.req,ms={'1m':60000,'5m':300000,'15m':900000,'1h':3600000,'4h':14400000,'1d':86400000,'1w':604800000}[interval]??3600000,base=Math.floor(endTime/ms)*ms;return r.fulfill({json:Array.from({length:60},(_,i)=>({s:coin,i:interval,t:base-(60-i)*ms,T:base-(59-i)*ms-1,o:String(100+i),h:String(104+i),l:String(98+i),c:String(102+i),v:'10'}))})}
     return r.fulfill({json:[]})
    })
    await p.routeWebSocket('wss://api.hyperliquid.xyz/ws',ws=>ws.onMessage(raw=>{if(JSON.parse(raw).subscription?.type==='allMids')ws.send(JSON.stringify({channel:'allMids',data:{mids:{BTC:'104',ETH:'90','xyz:NVDA':'160','@10':'210'}}}))}))
    await p.route('**/vendor/klinecharts.min.js*',async r=>{const res=await r.fetch();await r.fulfill({response:res,body:(await res.text())+';window.__p0Charts=new WeakMap();{const k=window.klinecharts;window.klinecharts={...k,init:(el,...args)=>{const c=k.init(el,...args);window.__p0Charts.set(el,c);return c}}}'})})
    await p.goto(origin);const pane=p.locator('#charts .pane.selected'),stat=key=>pane.locator('[data-stat="'+key+'"] b')
    await p.waitForFunction(()=>document.querySelector('#chart-welcome').hidden&&window.__p0Charts?.get(document.querySelector('#charts .pane.selected .canvas'))?.getDataList().length>0)
    await p.waitForFunction(()=>document.querySelector('.pane.selected [data-stat=change] b')?.textContent==='+5.00%')
    assert.equal(await stat('price').innerText(),'161');assert.equal(await stat('funding').innerText(),'+0.0123%')
    assert.match(await stat('countdown').innerText(),/^00:\d\d:\d\d$|^01:00:00$/);assert.equal(await stat('mark').innerText(),'105');assert.match(await stat('oi').innerText(),/3.2K/);assert.match(await stat('volume').innerText(),/1.2M/)
    assert.equal(await p.locator('.watchRow[data-coin="BTC"] .watch-change').textContent(),'+5.00%')
    assert.equal(await p.locator('.watchRow[data-coin="ETH"] .watch-change').textContent(),'-10.00%')
    assert.equal(await p.locator('.watchRow[data-coin="xyz:NVDA"] .watch-change').textContent(),'-20.00%')
    assert.equal(await p.locator('.watchRow[data-coin="@10"] .watch-change').textContent(),'+5.00%')
    assert.match(await p.locator('#data-primary').textContent(),/O 159 H 163 L 157 C 161/)
    assert.equal(await p.locator('.data-notes').getAttribute('open'),null)
    assert.equal(await pane.locator('.pane-period').isVisible(),false);assert.equal(await pane.locator('.pane-group').isVisible(),false)
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)
    assert.equal(await p.locator('#connect').getAttribute('data-authenticated'),'false')
    if(opts.isMobile){
     assert.equal(await p.locator('#draw').isVisible(),false);assert.ok(await p.locator('#mobile-draw').isVisible())
     const rect=await pane.locator('.canvas').boundingBox();assert.ok(rect.width>=opts.viewport.width-4,JSON.stringify(rect))
     await p.locator('#mobile-draw').tap();await p.locator('#ux-picker').waitFor({state:'visible'})
     await p.locator('[data-ux-key="drawing:horizontalStraightLine"]').tap();const pt=await p.evaluate(()=>{const c=window.__p0Charts.get(document.querySelector('.pane.selected .canvas')),r=c.getDom('candle_pane','main').getBoundingClientRect();return {x:r.x+r.width*.5,y:r.y+r.height*.4}});await p.touchscreen.tap(pt.x,pt.y);await p.waitForFunction(()=>Object.values(JSON.parse(localStorage.getItem('charts-v1')).panes[0].drawingsByMarket).flat().length===1);await p.locator('#mobile-more').tap();await p.locator('#undo-draw').tap();await p.waitForFunction(()=>Object.values(JSON.parse(localStorage.getItem('charts-v1')).panes[0].drawingsByMarket).flat().length===0)
     await p.locator('#mobile-watch').tap();await p.locator('.watchRow[data-coin="@10"] .watch-symbol').tap()
    }else{
     await p.locator('.data-notes summary').click();assert.ok(await p.locator('#detail').isVisible());assert.match(await p.locator('#detail').innerText(),/Coverage outside/)
     await p.locator('.data-notes summary').click()
     // Select an actual historical candle with the native chart crosshair.
     const pt=await p.evaluate(()=>{const chart=window.__p0Charts.get(document.querySelector('.pane.selected .canvas'));chart.subscribeAction('onCrosshairChange',e=>window.__p0Hover=e.realDataIndex);const r=chart.getDom('candle_pane','main').getBoundingClientRect();return {x:r.x+r.width*.58,y:r.y+r.height*.35}});await p.mouse.move(pt.x,pt.y);await p.waitForFunction(()=>Number.isInteger(window.__p0Hover));const expected=await p.evaluate(()=>{const c=window.__p0Charts.get(document.querySelector('.pane.selected .canvas')),row=c.getDataList()[window.__p0Hover];return 'O '+row.open+' H '+row.high+' L '+row.low+' C '+row.close});assert.notEqual(expected,'O 159 H 163 L 157 C 161');await p.waitForFunction(expected=>document.querySelector('#data-primary').textContent.includes(expected),expected)
     await p.locator('#layout').selectOption('4');await p.waitForFunction(()=>document.querySelectorAll('#charts .pane').length===4)
     assert.equal(await p.locator('#charts .pane.selected .pane-group-badge').innerText(),'A')
     const peer=p.locator('#charts .pane').nth(1);assert.ok(await peer.locator('.pane-group').isVisible());await peer.locator('.pane-group').selectOption('B')
     assert.equal(await p.locator('#charts .pane.selected .pane-group-badge').innerText(),'B')
     assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('charts-v1')).panes[0].syncGroup??'A'),'A')
     assert.equal(requests,2,'shared market catalog requests must not multiply with chart count')
     await p.locator('#layout').selectOption('1');await p.locator('.watchRow[data-coin="@10"] .watch-symbol').click()
    }
    await p.waitForFunction(()=>document.querySelector('.pane.selected .pane-market-stats')?.dataset.coin==='@10')
    assert.equal(await pane.locator('[data-stat=funding],[data-stat=countdown],[data-stat=mark],[data-stat=oi]').count(),0)
    assert.equal(await stat('change').innerText(),'+5.00%')
    assert.deepEqual(errors,[]);console.log('PASS',engine.name(),name,'auto market, exact stats, watch 24h, OHLC, single/multi controls, spot omission, no overflow/errors')
    await p.close()
   }}finally{await browser.close()}
  }
 }finally{await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
