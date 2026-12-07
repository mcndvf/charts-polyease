// Local application, real closed Hyperliquid data; no production/account changes.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const fetchHL=async q=>{const r=await fetch('https://api.hyperliquid.xyz/info',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(q),signal:AbortSignal.timeout(12000)});if(!r.ok)throw Error('HL HTTP '+r.status);return r.json()}
 const native=await fetchHL({type:'metaAndAssetCtxs'}),spot=await fetchHL({type:'spotMetaAndAssetCtxs'})
 const now=Date.now(),historyByKey=new Map()
 for(const [coin,interval,ms] of [['BTC','1h',3600000],['ETH','1h',3600000],['BTC','4h',14400000]]){
  const end=Math.floor(now/ms)*ms-1;historyByKey.set(coin+'|'+interval,await fetchHL({type:'candleSnapshot',req:{coin,interval,startTime:end+1-2000*ms,endTime:end}}))
 }
 const history=historyByKey.get('BTC|1h')
 console.log('LIVE HL BTC 1h candles',history.length);assert.ok(history.length>=100)
 const {startAccounts}=await import('../../services/accounts/server.mjs'),{server,origin}=await startAccounts({port:0,database:':memory:',production:false})
 let b
 try{
  b=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
  const p=await b.newPage({viewport:{width:1440,height:900}}),errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(20000)
  await p.route('https://api.hyperliquid.xyz/info',async r=>{const q=r.request().postDataJSON();if(q.type==='perpDexs')return r.fulfill({json:[null]});if(q.type==='metaAndAssetCtxs')return r.fulfill({json:native});if(q.type==='spotMetaAndAssetCtxs')return r.fulfill({json:spot});if(q.type==='candleSnapshot')return r.fulfill({json:(historyByKey.get(q.req.coin+'|'+q.req.interval)??[]).filter(x=>x.t>=q.req.startTime&&x.T<=q.req.endTime)});if(q.type==='meta')return r.fulfill({json:native[0]});return r.fulfill({json:[]})})
  await p.route('https://data-api.binance.vision/**',r=>r.fulfill({json:{symbols:[]}}));await p.route('https://fapi.binance.com/**',r=>r.fulfill({json:{symbols:[]}}))
  await p.routeWebSocket('wss://api.hyperliquid.xyz/ws',ws=>ws.onMessage(()=>{}));await p.route('**/pine/runner.js',async r=>r.fulfill({response:await r.fetch({url:origin+'/account/pine-mit-runner.js'})}))
  await p.addInitScript(()=>{localStorage.setItem('charts.locale.v1','zh-Hans');localStorage.setItem('charts.market.explicitDisconnect','1');localStorage.setItem('charts.indicator-usage.test','1')})
  await p.goto(origin+'/#tradingview-migration')
  const d=p.locator('#dialog .tv-migration');await d.waitFor();await d.locator('textarea').first().fill('HYPERLIQUID:BTCUSD.P')
  await d.getByRole('button',{name:'预览映射',exact:true}).click();await d.getByText('已匹配 · 1',{exact:true}).waitFor()
  const pine=d.locator('details').filter({has:p.locator('summary').filter({hasText:'Pine 指标迁移'})});await pine.locator('summary').click()
  const verify=async(name,source,depth='1000')=>{
   await pine.locator('input').first().fill(name);await pine.locator('textarea').first().fill(source);await pine.locator('select').nth(2).selectOption(depth)
   await pine.getByRole('button',{name:'检查并运行'}).click()
   await p.waitForFunction(n=>{const d=JSON.parse(localStorage.getItem('charts.tradingview.migration.v1'));return ['verified','failed'].includes(d?.scripts?.find(x=>x.name===n)?.status)},name)
   const result=await p.evaluate(n=>{const d=JSON.parse(localStorage.getItem('charts.tradingview.migration.v1')).scripts.find(x=>x.name===n);return {status:d.status,category:d.category,error:d.error,summary:d.summary,convertedFrom:d.convertedFrom}},name)
   console.log('PINE REAL HISTORY',name,JSON.stringify(result));assert.equal(result.status,'verified');return result
  }
  await verify('Migration SMA','//@version=5\nindicator("Migration SMA", overlay=true)\nplot(ta.sma(close,20))','2000')
  const legacy=process.env.LAZYBEAR_CASE_LOG?JSON.parse(require('node:fs').readFileSync(process.env.LAZYBEAR_CASE_LOG,'utf8').match(/await src\.fill\(("(?:\\.|[^"\\])*")\);/)[1]):'//@version=4\nstudy("Squeeze style")\nplot(sma(close,20))'
  const v4=await verify('Legacy v4',legacy);assert.equal(v4.convertedFrom,4)
  const large='//@version=6\nindicator("Large")\n'+('// '+ 'x'.repeat(98)+'\n').repeat(170)+'plot(close)'
  const long=await verify('Large v6',large,'500');assert.equal(long.summary.mode,'resin-history')
  const cross=await verify('Cross ETH','//@version=6\nindicator("Cross ETH")\nplot(request.security("HYPERLIQUID:ETHUSD.P","60",close))','500');assert.equal(cross.summary.contexts,1)
  const htf=await verify('Higher BTC','//@version=6\nindicator("HTF")\nplot(request.security(syminfo.tickerid,"240",close[1],lookahead=barmerge.lookahead_on))','500');assert.equal(htf.summary.contexts,1)
  const strategy='//@version=5\nstrategy("Migration test",initial_capital=10000)\nif ta.crossover(close,ta.sma(close,10))\n    strategy.entry("L",strategy.long,qty=0.01)\nif ta.crossunder(close,ta.sma(close,10))\n    strategy.close("L")'
  await verify('Strategy v5',strategy,'500')
  const ind=d.locator('details').filter({has:p.locator('summary').filter({hasText:'恢复指标与参数'})});await ind.locator('summary').click();await ind.locator('select').nth(1).selectOption('EMA');await ind.locator('input:not([type])').fill('20,50');await ind.getByRole('button',{name:'添加指标'}).click()
  const alert=d.locator('details').filter({has:p.locator('summary').filter({hasText:'恢复交易提醒'})});await alert.locator('summary').click();await alert.locator('input').first().fill('70000');await alert.getByRole('button',{name:'保存提醒草稿'}).click()
  await d.getByRole('button',{name:'保存为独立布局'}).click()
  if(await p.locator('.tv-migration-confirm').isVisible())await p.locator('.tv-migration-confirm').getByRole('button',{name:'继续部分迁移'}).click()
  const saved=await p.evaluate(()=>JSON.parse(localStorage.getItem('charts-v1')).savedLayouts[0].value)
  assert.equal(saved.panes[0].pine[0].name,'Migration SMA');assert.equal(saved.panes[0].pine.length,6);assert.deepEqual(saved.panes[0].indicators[0].calcParams,[20,50])
  const popup=await Promise.all([p.waitForEvent('popup'),alert.getByRole('link',{name:'打开提醒编辑器'}).click()]).then(x=>x[0]);await popup.waitForLoadState()
  assert.equal(await popup.locator('#coins').inputValue(),'BTC');assert.equal(JSON.parse(await popup.locator('#customRule').inputValue()).right.value,70000)
  assert.equal(await popup.locator('#telegramOnSave').isChecked(),false);assert.equal(await popup.locator('#provisionalMode').isChecked(),false)
  await popup.close();await p.bringToFront();p.on('dialog',x=>x.accept())
  await d.getByRole('button',{name:'打开迁移布局'}).click()
  await p.waitForFunction(()=>{const w=JSON.parse(localStorage.getItem('charts-v1'));return w.panes[0]?.pine?.length===6&&w.savedLayouts.some(x=>x.name.startsWith('Before migration '))})
  await p.waitForFunction(()=>document.body.textContent.includes('Pine Migration SMA ·')&&document.body.textContent.includes('Pine Strategy v5 ·'),null,{timeout:45000})
  const report=await p.evaluate(()=>document.body.textContent.split('\n').filter(x=>x.includes('Pine Migration SMA ·')||x.includes('Pine Strategy v5 ·')).join('\n').slice(0,1800))
  assert.match(report,/Pine Migration SMA ·[^\n]*2000/);assert.match(report,/Pine Strategy v5 ·[^\n]*passed/)
  assert.deepEqual(errors,[]);console.log('PASS Pine real-history execution, saved indicator parameters, disabled alert editor draft, reopened layout actual execution',report)
 }finally{if(b)await b.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e);process.exitCode=1})
