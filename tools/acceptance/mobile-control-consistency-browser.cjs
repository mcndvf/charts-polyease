const assert=require('node:assert/strict'),path=require('node:path')
const {chromium,webkit,devices}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core')
;(async()=>{
 const {startAccounts}=await import('file://'+path.resolve('services/accounts/server.mjs'))
 const {server,origin}=await startAccounts({port:0,database:':memory:',production:false})
 try{
  for(const [engine,opts] of [[chromium,{executablePath:process.env.CHROME_EXECUTABLE||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'}],[webkit,{}]]){
   const browser=await engine.launch(opts)
   try{for(const [width,height,theme] of [[320,568,'dark'],[390,844,'dark'],[430,932,'light'],[844,390,'dark'],[667,320,'light']]){
    const p=await browser.newPage({...devices['iPhone 13'],viewport:{width,height},locale:'zh-CN',colorScheme:theme,hasTouch:true,isMobile:true}),errors=[]
    p.on('pageerror',e=>errors.push(e.message))
    await p.addInitScript(theme=>{localStorage.setItem('charts.locale.v1','zh-Hans');localStorage.setItem('charts-v1',JSON.stringify({theme,layout:1,watch:['BTC','ETH']}))},theme)
    await p.route(/https:\/\/api(?:-ui)?\.hyperliquid\.xyz\/info$/,async r=>{
     const q=r.request().postDataJSON(),universe=q.dex?[]:[{name:'BTC',szDecimals:3,maxLeverage:40},{name:'ETH',szDecimals:3,maxLeverage:25}]
     if(q.type==='meta')return r.fulfill({json:{universe}})
     if(q.type==='metaAndAssetCtxs')return r.fulfill({json:[{universe},universe.map(()=>({markPx:'100',prevDayPx:'98',dayNtlVlm:'100000'}))]})
     if(q.type==='spotMetaAndAssetCtxs')return r.fulfill({json:[{tokens:[],universe:[]},[]]})
     if(q.type==='allMids')return r.fulfill({json:{BTC:'100',ETH:'100'}})
     if(q.type==='candleSnapshot'){const {coin,interval,endTime}=q.req,iv=3600000,t=Math.floor(endTime/iv)*iv;return r.fulfill({json:Array.from({length:200},(_,i)=>({s:coin,i:interval,t:t-(199-i)*iv,T:t-(198-i)*iv-1,o:'99',h:'105',l:'95',c:'100',v:'10',n:1}))})}
     return r.fulfill({json:[]})
    })
    await p.route('**/exchange',r=>r.abort())
    await p.routeWebSocket(/wss:\/\/api(?:-ui)?\.hyperliquid\.xyz\/ws/,ws=>ws.onMessage(()=>{}))
    await p.route('**/app.js?v=workspace-source',r=>r.fulfill({path:path.resolve('public/workspace.bundle.js'),contentType:'text/javascript'}))
    await p.goto(origin);await p.waitForSelector('body.mobile-workspace')
    const tap=s=>p.locator(s).first().tap({timeout:7000})
    const read=async s=>p.locator(s).evaluateAll(es=>es.filter(e=>e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden').map(e=>{const c=getComputedStyle(e),r=e.getBoundingClientRect(),icon=e.querySelector('.ui-action-icon'),label=e.querySelector('.ui-action-label');return {id:e.id||e.className||e.textContent, h:r.height,w:r.width,font:c.fontSize,radius:c.borderRadius,weight:c.fontWeight,icon:icon?getComputedStyle(icon).width:null,label:label?getComputedStyle(label).fontSize:null,focus:e.matches(':focus-visible'),outline:c.outlineOffset}}))
    const same=(rows,field,expected)=>{assert.ok(rows.length,field+' missing controls');for(const row of rows)assert.equal(row[field],expected,JSON.stringify(row))}
    const close=async s=>{const [r]=await read(s);assert.ok(r&&r.w===44&&r.h===44&&r.radius==='8px',JSON.stringify(r));await tap(s)}
    await tap('#mobile-hub')
    const order=(await read('.hub-order-entry'))[0];assert.equal(order.h,44);assert.equal(order.font,'13px');assert.equal(order.radius,'8px');assert.equal(order.focus,false)
    const dock=await read('#mobile-dock>button');assert.equal(dock.length,5);same(dock,'font','11px');same(dock,'radius','8px');same(dock,'icon','18px');assert.equal(dock.find(r=>r.id==='mobile-hub').label,'11px')
    const tabs=await read('.hub-tab-list button');same(tabs,'h',44);same(tabs,'font','13px');same(tabs,'radius','8px')
    for(const id of ['orders','trades','review','assets','overview'])await tap('.hub-tab-list button[data-tab='+id+']')
    await tap('.hub-order-entry');assert.equal(await p.locator('.hub-order-entry').getAttribute('aria-selected'),'true')
    await close('.hub-close')
    const toolbar=await read('.chart-toolbar :is(#symbol-search,#compare-market,#mobile-draw,#mobile-asset-research,#mobile-layout-entry,#mobile-landscape-expand,#mobile-landscape-more,#periods button,#custom-period)');same(toolbar,'h',38);same(toolbar,'radius','8px')
    const pane=await read('.pane.selected .paneHeader :is(.pane-more,.pane-focus,.pane-share-x,.pane-compare-add,.chart-layer-menu-toggle)');same(pane,'h',34);same(pane,'radius','8px')
    await tap('#mobile-more');const tools=await read('#mobile-tools-body :is(#chart-settings,#settings,#layout-designer,#save,#chart-fullscreen,#mobile-chart-picker,#mobile-drawing-picker,#mobile-indicator-picker)');same(tools,'font','13px');same(tools,'radius','8px');assert.ok(tools.every(r=>r.h>=44))
    await tap('#mobile-chart-picker');await close('#ux-close');if(await p.locator('#mobile-tools-close').isVisible())await close('#mobile-tools-close')
    await tap('#mobile-watch');await close('#mobile-sidebar-close')
    await tap('#mobile-asset-research');const asset=await read('.asset-sidebar-tabs button');same(asset,'font','13px');same(asset,'h',44);same(asset,'radius','8px');await close('#mobile-sidebar-close')
    await tap('#mobile-alerts');const alert=await read('.mobile-alert-hub a,.mobile-alert-hub>button:not(.modal-close)');same(alert,'radius','8px');same(alert,'font','13px');assert.ok(alert.every(r=>r.h>=44));await close('.mobile-alert-hub .modal-close')
    await tap('#symbol-search');await close('#dialog-close')
    await tap('#connect');await close('#connection-close')
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1),true)
    assert.deepEqual(errors,[])
    console.log('PASS',engine.name(),width,height,theme,'hub focus, tabs, dock, toolbar, pane, tools, sidebar, alerts, dialogs')
    await p.close()
   }}finally{await browser.close()}
  }
 }finally{await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
