const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const {startAccounts}=await import('file://'+path.resolve('services/accounts/server.mjs')), {server,origin:local}=await startAccounts({port:0,database:':memory:',production:false})
 const origin=process.env.CHARTS_ACCEPTANCE_ORIGIN||local
 const b=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
 try{
 const p=await b.newPage({viewport:{width:1440,height:900}}),errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log('PAGE ERROR',e.message)});p.setDefaultTimeout(15000)
 await p.addInitScript(()=>{if(!localStorage.getItem('charts.locale.v1'))localStorage.setItem('charts.locale.v1','zh-Hans')});
 const ms=3600000,start=Math.floor(Date.now()/ms)*ms-499*ms
 await p.route('https://api.hyperliquid.xyz/info',r=>{const q=r.request().postDataJSON();if(q.type==='spotMetaAndAssetCtxs')return r.fulfill({json:[{tokens:[{index:0,name:'USDC'},{index:1,name:'BTC'}],universe:[{name:'@10',tokens:[1,0]}]},[{coin:'@10',dayNtlVlm:'100'}]]});if(q.type==='metaAndAssetCtxs'){const universe=q.dex?[]:[{name:'BTC'},{name:'ETH'},{name:'SOL'}];return r.fulfill({json:[{universe},universe.map(()=>({dayNtlVlm:'100'}))]})};if(q.type==='meta')return r.fulfill({json:{universe:[{name:'BTC'},{name:'ETH'}]}});if(q.type==='recentTrades')return r.fulfill({json:[{coin:'BTC',tid:1,time:start+499*ms+1000,px:'100',sz:'2',side:'B'}]});const req=q.req;return r.fulfill({json:Array.from({length:500},(_,i)=>({s:req.coin,i:req.interval,t:start+i*ms,T:start+(i+1)*ms-1,o:String(100+i),h:String(110+i),l:String(90+i),c:String(102+i),v:'10'}))})})
 await p.routeWebSocket('wss://api.hyperliquid.xyz/ws',ws=>ws.onMessage(()=>{}))
 await p.route('**/vendor/klinecharts.min.js*',async r=>{const res=await r.fetch();await r.fulfill({response:res,body:(await res.text())+';window.__charts=new WeakMap();{const k=window.klinecharts;window.klinecharts={...k,init:(el,...args)=>{const c=k.init(el,...args);window.__charts.set(el,c);return c}}}'})})
 const stored=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('charts-v1')))
 const ready=()=>p.waitForFunction(()=>window.__charts?.get(document.querySelector('#charts .pane.selected .canvas'))?.getDataList().length===500)
 await p.goto(origin);await p.locator('#welcome-connect').click();await ready();await p.waitForTimeout(600)
 await p.locator('#draw-tool').selectOption('PE_FibExtension');await p.waitForTimeout(150)
 const box=await p.evaluate(()=>{const c=window.__charts.get(document.querySelector('#charts .pane.selected .canvas'));const r=c.getDom('candle_pane','main').getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}})
 for(let i=0;i<3;i++){const x=box.x+box.w*(.22+i*.07),y=box.y+box.h*(i%2?.6:.32);await p.mouse.move(x,y,{steps:5});await p.waitForTimeout(80);await p.mouse.click(x,y);await p.waitForTimeout(350)}
 await p.waitForFunction(()=>Object.values(JSON.parse(localStorage.getItem('charts-v1')).panes[0].drawingsByMarket).flat().some(d=>d.name==='PE_FibExtension'))
 const draw=()=>stored().then(v=>Object.values(v.panes[0].drawingsByMarket).flat()[0])
 const before=await draw()
 await p.locator('#draw-manager').click();await p.locator('#dialogBody summary').click();await p.locator('#dialogBody input[aria-label="锚点 1 价格"]').fill('512.5');await p.locator('#dialogBody input[type=text]').fill('0,0.5,1,2');await p.locator('#confirm').click()
 await p.waitForFunction(()=>Object.values(JSON.parse(localStorage.getItem('charts-v1')).panes[0].drawingsByMarket).flat()[0]?.points[0].value===512.5);assert.equal((await draw()).points[0].value,512.5);assert.deepEqual((await draw()).parameters,{ratios:[0,.5,1,2]})
 await p.locator('#undo-draw').click();assert.deepEqual(await draw(),before)
 await p.locator('#redo-draw').click();assert.equal((await draw()).points[0].value,512.5)
 await p.locator('#save').click();const saved=await stored()
 for(const [lang,label,type,drawLabel,account,market] of [['en','Chart settings','Candlesticks','Fibonacci extension','Account and workspace sync','Multi-market history'],['zh-Hant','圖表設置','普通K線','斐波那契擴展','帳戶與工作區同步','多市場歷史行情'],['zh-Hans','图表设置','普通K线','斐波那契扩展','账户与工作区同步','多市场历史行情']]){
  p.once('dialog',d=>d.accept());await p.locator('#site-language').click();await p.locator('#language-menu [data-locale='+lang+']').click()
  await p.waitForFunction(lang=>document.documentElement.lang===lang&&document.querySelector('#site-language')?.value===lang,lang)
  assert.equal(await p.locator('#chart-settings').textContent(),label)
  assert.equal(await p.locator('#chart-type option[value=candles]').textContent(),type)
  assert.equal(await p.locator('#draw-tool option[value=PE_FibExtension]').textContent(),drawLabel)
  assert.deepEqual(await stored(),saved)
  await p.locator('#welcome-connect').click();await ready()
  await p.locator('#chart-settings').click();assert.ok((await p.locator('#dialogTitle').textContent()).length>0);await p.locator('#dialog button[value=cancel]').click()
  await p.locator('#draw-manager').click();assert.equal(await p.locator('#dialogBody input[type=text]').inputValue(),'0,0.5,1,2');await p.locator('#dialog button[value=cancel]').click()
  await p.goto(origin+'/account/');await p.waitForFunction(()=>document.querySelector('#site-language'));assert.equal(await p.locator('h1').textContent(),account)
  await p.goto(origin+'/markets/');await p.waitForFunction(()=>document.querySelector('#site-language'));assert.equal(await p.locator('header strong').textContent(),market)
  await p.goto(origin+'/source/');await p.waitForFunction(()=>document.querySelector('#site-language'))
  await p.goto(origin);await p.waitForFunction(()=>document.querySelector('#site-language'));assert.equal(await p.locator('#site-language').getAttribute('value'),lang)
  console.log('locale PASS',lang,'workspace/parameters unchanged, chart settings, account, market and source')
 }
 assert.deepEqual(errors,[]);console.log('PASS: precise anchor edit, fib parameters, undo/redo, 3 locales, persisted workspace, zero JS errors')
 }finally{await b.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
