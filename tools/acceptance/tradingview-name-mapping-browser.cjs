// Browser acceptance of aliases, explicit alternatives and isolated drawing failure.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const {startAccounts}=await import('../../services/accounts/server.mjs')
 const {server,origin}=await startAccounts({port:0,database:':memory:',production:false})
 const markets=['BTC','ETH'],pw='migration-test-password'
 let browser
 async function configure(p){
  p.setDefaultTimeout(30000)
  // Exercise the generated production entry bundle; the local account server normally rewrites it to source mode.
  await p.route(origin+'/',async r=>{const response=await r.fetch();const body=(await response.text()).replace('src="/app.js?v=workspace-source"','src="/workspace.bundle.js"');await r.fulfill({response,body})})
  await p.route('**/vendor/klinecharts.min.js*',async r=>{const response=await r.fetch();await r.fulfill({response,body:(await response.text())+'\n;(()=>{const lib=window.klinecharts;window.__actualCharts=new WeakMap();window.klinecharts={...lib,init(...args){const result=lib.init(...args);window.__actualCharts.set(args[0],result);return result}}})();'})})
  p.on('response',r=>{if(r.status()>=400&&r.request().resourceType()==='script')console.log('script HTTP',r.status(),r.url())});p.on('console',m=>{if(m.type()==='error'&&/module|script|MIME/.test(m.text()))console.log('console',m.text())})
  await p.addInitScript(()=>{localStorage.setItem('charts.locale.v1','zh-Hans');localStorage.setItem('charts.indicator-usage.test','1');localStorage.setItem('charts.symbol-sync-opt-in.v1','1')})
  await p.route('https://api.hyperliquid.xyz/info',r=>{const q=r.request().postDataJSON();if(q.type==='perpDexs')return r.fulfill({json:[null]});if(q.type==='metaAndAssetCtxs')return r.fulfill({json:[{universe:markets.map(name=>({name,szDecimals:5}))},markets.map(()=>({dayNtlVlm:'100',markPx:'100'}))]});if(q.type==='spotMetaAndAssetCtxs')return r.fulfill({json:[{tokens:[],universe:[]},[]]});if(q.type==='meta')return r.fulfill({json:{universe:markets.map(name=>({name,szDecimals:5}))}});if(q.type==='candleSnapshot'){const {startTime,endTime,interval,coin}=q.req,step=({'1m':60000,'5m':300000,'15m':900000,'1h':3600000,'4h':14400000,'1d':86400000})[interval]??3600000,n=Math.min(2000,Math.floor((endTime-startTime+1)/step));return r.fulfill({json:Array.from({length:n},(_,i)=>({s:coin,i:interval,t:startTime+i*step,T:startTime+(i+1)*step-1,o:String(100+i/10),h:String(101+i/10),l:String(99+i/10),c:String(100.5+i/10),v:'10',n:1}))})}return r.fulfill({json:[]})})
  await p.route('https://data-api.binance.vision/**',r=>r.fulfill({json:{symbols:[]}}));await p.route('https://fapi.binance.com/**',r=>r.fulfill({json:{symbols:[]}}))
  await p.routeWebSocket('wss://api.hyperliquid.xyz/ws',ws=>ws.onMessage(()=>{}))
  await p.route('**/pine/runner.js',async r=>r.fulfill({response:await r.fetch({url:origin+'/account/pine-mit-runner.js'})}))
 }
 async function login(ctx,username,register=false){
  const r=await ctx.request.post(origin+'/account/api/'+(register?'register':'login'),{headers:{origin},data:{username,password:pw}});assert.ok(r.ok(),await r.text());return await r.json()
 }
 const cloud=async(ctx,owner,path='migration')=>{const r=await ctx.request.get(origin+'/account/api/'+path,{headers:{'X-Charts-Session':owner.binding}});assert.ok(r.ok(),await r.text());return await r.json()}

 try{
  browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
  const ctx=await browser.newContext({viewport:{width:1440,height:900}}),owner=await login(ctx,'migrationnames',true),p=await ctx.newPage(),errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await configure(p);await p.goto(origin+'/',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>typeof document.querySelector('#tv-migration-nav')?.onclick==='function',{},{timeout:60000});await p.locator('#tv-migration-nav').click()
  const d=p.locator('#dialog .tv-migration');await d.waitFor()
  const points=[{timestamp:Date.now()-7200000,value:100},{timestamp:Date.now()-3600000,value:110}]
  const pack={format:'charts-tradingview-migration.v1',watchlist:['HYPERLIQUID:BTCUSD.P'],theme:'dark',shape:'grid',panes:[{symbol:'HYPERLIQUID:BTCUSD.P',period:'60',chart:{type:'Candles'},indicators:[{name:'Exponential Moving Average',calcParams:{Length:'20'}},{name:'Moving Average',calcParams:[20]}],drawings:[{id:'trend',name:'Trend Line',points,color:'#2244ee'},{id:'skipped',name:'Not a real drawing',points,color:'#2244ee'}]}],indicatorFavorites:['Exponential Moving Average'],chartTemplates:[{name:'Alias candle',value:{type:'Candles'}}],indicatorTemplates:[{name:'Alias EMA',value:[{name:'Exponential Moving Average',calcParams:{Length:'20'}}]}]}
  await d.locator('input[type=file]').first().setInputFiles({name:'aliases.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(pack))})
  const review=d.locator('.tv-migration-name-recovery');await review.waitFor()
  const apply=review.getByRole('button',{name:'确认兼容替代项目',exact:true});assert.ok(await apply.isDisabled())
  await review.locator('select').first().selectOption('MA');await apply.click();await review.waitFor({state:'hidden'})
  await d.getByRole('button',{name:'完成迁移',exact:true}).click()
  const confirm=p.locator('.tv-migration-confirm');await confirm.getByText('部分内容无法迁移',{exact:true}).waitFor();await confirm.getByRole('button',{name:'继续部分迁移',exact:true}).click()
  await d.waitFor({state:'hidden',timeout:60000})
  await p.locator('#migration-completion').waitFor({timeout:60000})
  await p.waitForFunction(()=>Object.keys(localStorage).filter(k=>k.startsWith('charts.tradingview.migration.v1:')).some(k=>{const d=JSON.parse(localStorage.getItem(k));return d?.report?.restoreStatus==='full'&&!d.pendingRender}),{},{timeout:60000})
  const c=await cloud(ctx,owner),w=c.workspace,r=c.migration.report
  assert.equal(w.panes[0].period,'1h');assert.deepEqual(w.watch,['BTC']);assert.deepEqual(w.panes[0].indicators.map(x=>x.name),['EMA','MA']);assert.deepEqual(w.panes[0].indicators[0].calcParams,[20])
  assert.deepEqual(Object.values(w.panes[0].drawingsByMarket).flat().map(x=>x.name),['segment']);assert.deepEqual(w.indicatorFavorites,['EMA']);assert.equal(w.chartTemplates[0].value.type,'candles');assert.equal(w.indicatorTemplates[0].value[0].name,'EMA')
  assert.equal(r.checkOutcome,'partial');assert.equal(r.restoreStatus,'full');assert.deepEqual(errors,[])
  console.log('PASS: real browser alias conversion, explicit confirmation, isolated invalid drawing, templates and cloud recovery',JSON.stringify({checkOutcome:r.checkOutcome,restoreStatus:r.restoreStatus,revision:c.revision}))
 }finally{if(browser)await browser.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e);process.exitCode=1})
