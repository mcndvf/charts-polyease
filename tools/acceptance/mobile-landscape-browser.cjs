const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const {startAccounts}=await import('file://'+path.resolve('services/accounts/server.mjs'))
 const {server,origin}=await startAccounts({port:0,database:':memory:',production:false})
 const b=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
 try{
  const p=await b.newPage({viewport:{width:852,height:393},deviceScaleFactor:3,isMobile:true,hasTouch:true,locale:'en-US'}),errors=[],subscriptions=new Set(),sockets=[]
  p.on('pageerror',e=>{errors.push(e.message);console.log('PAGE ERROR',e.stack)})
  p.setDefaultTimeout(15000);await p.addInitScript(()=>{window.SharedWorker=undefined})
  const periods={'1m':60000,'3m':180000,'5m':300000,'15m':900000,'30m':1800000,'1h':3600000,'2h':7200000,'4h':14400000,'1d':86400000,'1w':604800000}
  const row=(coin,period,t,price)=>({s:coin,i:period,t,T:t+(periods[period]??3600000)-1,o:'100',h:String(Math.max(105,price)),l:'95',c:String(price),v:'10',n:2})
  const respond=async r=>{const q=r.request().postDataJSON(),universe=q.dex?[]:[{name:'BTC',szDecimals:3,maxLeverage:40},{name:'ETH',szDecimals:3,maxLeverage:25}];if(q.type==='meta')return r.fulfill({json:{universe}});if(q.type==='metaAndAssetCtxs')return r.fulfill({json:[{universe},universe.map(()=>({markPx:'100',dayNtlVlm:'100000',prevDayPx:'98'}))]});if(q.type==='spotMetaAndAssetCtxs')return r.fulfill({json:[{tokens:[],universe:[]},[]]});if(q.type==='allMids')return r.fulfill({json:{BTC:'100',ETH:'100'}});if(q.type==='candleSnapshot'){const {coin,interval,endTime}=q.req,iv=periods[interval]??3600000,t=Math.floor(endTime/iv)*iv;return r.fulfill({json:Array.from({length:500},(_,i)=>row(coin,interval,t-(499-i)*iv,100))})}return r.fulfill({json:[]})}
  await p.route('https://api.hyperliquid.xyz/info',respond);await p.route('https://api-ui.hyperliquid.xyz/info',respond)
  await p.route('**/exchange',r=>{throw Error('Exchange call forbidden in this test')})
  await p.routeWebSocket(/wss:\/\/api(?:-ui)?\.hyperliquid\.xyz\/ws/,ws=>{sockets.push(ws);ws.onMessage(raw=>{const q=JSON.parse(raw);if(q.method==='subscribe'&&q.subscription.type==='candle')subscriptions.add(q.subscription.coin+':'+q.subscription.interval);if(q.method==='subscribe'&&q.subscription.type==='allMids')ws.send(JSON.stringify({channel:'allMids',data:{mids:{BTC:'100',ETH:'100'}}}))})})
  await p.route('**/vendor/klinecharts.min.js*',async r=>{const response=await r.fetch();await r.fulfill({response,body:(await response.text())+';window.__charts=new WeakMap();{const k=window.klinecharts;window.klinecharts={...k,init:(el,...args)=>{const c=k.init(el,...args);window.__charts.set(el,c);return c}}}'})})
  await p.route('**/app.js?v=workspace-source',r=>r.fulfill({path:path.resolve('public/workspace.bundle.js'),contentType:'text/javascript'}));await p.goto(origin);await p.waitForSelector('body.mobile-workspace')
  const choose=async n=>{await p.locator('#mobile-layout-entry').tap();await p.locator('.mobile-layout-options [data-count="'+n+'"]').tap();await p.locator('.mobile-layout-picker .primary').tap();await p.waitForFunction(n=>document.querySelectorAll('#charts .pane').length===n,n)}
  const ready=()=>p.waitForFunction(()=>[...document.querySelectorAll('#charts .canvas')].every(e=>window.__charts.get(e)?.getDataList().length>0))
  const metrics=()=>p.evaluate(()=>{const rect=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}};return {root:rect(document.querySelector('#charts')),panes:[...document.querySelectorAll('#charts .pane:not([hidden])')].map(e=>({rect:rect(e),main:rect(window.__charts.get(e.querySelector('.canvas')).getDom('candle_pane','main'))})),overflow:document.documentElement.scrollWidth>innerWidth}})
  await choose(2);await ready()
  let m=await metrics();assert.equal(m.panes.length,2);assert.equal(m.panes[0].rect.y,m.panes[1].rect.y);assert.ok(Math.abs(m.panes[0].rect.w-m.panes[1].rect.w)<2);assert.ok(m.panes.every(x=>x.main.h>85&&x.main.w>260));assert.equal(m.overflow,false);console.log('PASS live dual',JSON.stringify(m))
  await p.evaluate(()=>window.__retained=[...document.querySelectorAll('#charts .canvas')].map(e=>window.__charts.get(e)))
  await p.locator('#mobile-landscape-expand').tap();await p.waitForTimeout(200);const expanded=await metrics();assert.ok(expanded.root.h>m.root.h+25&&expanded.root.w>m.root.w+30);await p.locator('#mobile-landscape-expand').tap()
  await p.locator('#mobile-multi-next').tap();assert.ok(await p.locator('#charts .pane').nth(1).evaluate(e=>e.classList.contains('selected')));assert.equal(await p.locator('#charts .pane:visible').count(),2)
  await p.locator('#charts .pane').nth(1).locator('.pane-focus').tap();assert.equal(await p.locator('#charts .pane:visible').count(),1);await p.locator('#mobile-multi-back').tap();assert.equal(await p.locator('#charts .pane:visible').count(),2)
  await p.locator('#charts .pane').nth(1).locator('.pane-period').selectOption('15m');await ready();assert.ok((await p.locator('#charts .paneHeader b').nth(1).innerText()).includes('15m'))
  // Count-only changes retain actual native chart instances.
  await p.evaluate(()=>window.__retained=[...document.querySelectorAll('#charts .canvas')].map(e=>window.__charts.get(e)))
  await choose(8);await ready()
  assert.equal(await p.evaluate(()=>[...document.querySelectorAll('#charts .canvas')].slice(0,2).every((e,i)=>window.__charts.get(e)===window.__retained[i])),true)
  await p.waitForFunction(()=>document.querySelectorAll('.mobile-pane-preview:not([hidden])').length===8)
  const state=await p.evaluate(()=>JSON.parse(localStorage.getItem('charts-v1')))
  const i=0,spec=state.panes[i],iv=periods[spec.period]??3600000
  const before=await p.evaluate(i=>{const c=window.__charts.get(document.querySelectorAll('#charts .canvas')[i]);const r=c.getDataList().at(-1);return {timestamp:r.timestamp,close:r.close}},i)
  // Fixture-only update sent to the browser, not to a real exchange.
  await p.waitForTimeout(200);assert.ok(sockets.length);assert.ok(subscriptions.has(spec.coin+':'+spec.period))
  const price=before.close+17
  sockets.at(-1).send(JSON.stringify({channel:'candle',data:row(spec.coin,spec.period,before.timestamp,price)}))
  await p.waitForFunction(({i,price})=>Number(document.querySelectorAll('.pane-market-stats')[i].dataset.price)===price,{i,price})
  const deferred=await p.evaluate(i=>window.__charts.get(document.querySelectorAll('#charts .canvas')[i]).getDataList().at(-1).close,i)
  assert.equal(deferred,before.close)
  assert.ok((await p.locator('.mobile-pane-preview').nth(i).innerText()).includes(String(price)))
  await p.locator('.mobile-pane-preview').nth(i).tap();await p.waitForFunction(({i,price})=>window.__charts.get(document.querySelectorAll('#charts .canvas')[i]).getDataList().at(-1).close===price,{i,price})
  await p.locator('#mobile-multi-back').tap()
  console.log('PASS hidden native chart deferred paint; overview and reopened full chart match latest fixture',price)
  await choose(16);await ready();assert.equal(await p.locator('.mobile-pane-preview:visible').count(),16)
  await p.setViewportSize({width:393,height:852});await p.waitForTimeout(250)
  assert.equal(await p.locator('.mobile-pane-preview:visible').count(),16)
  await choose(2);await ready();assert.equal(await p.locator('.mobile-pane-preview:visible').count(),2)
  const portrait=await p.locator('.mobile-pane-preview').evaluateAll(els=>els.map(e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]}));assert.equal(portrait[0][0],portrait[1][0]);assert.ok(portrait[0][1]<portrait[1][1])
  await p.setViewportSize({width:852,height:393});await p.waitForTimeout(250);assert.equal(await p.locator('.mobile-pane-preview:visible').count(),0);assert.equal(await p.locator('#charts .pane:visible').count(),2)
  await p.setViewportSize({width:1440,height:900});await p.waitForTimeout(250);assert.equal(await p.locator('body.mobile-workspace').count(),0);assert.equal(await p.locator('#charts .pane:visible').count(),2)
  assert.deepEqual(errors,[])
  console.log('PASS rotation, portrait, desktop, expand, navigation and preserved chart instances')
 }finally{await b.close();await new Promise(resolve=>server.close(resolve))}
})().catch(e=>{console.error(e);process.exitCode=1})
