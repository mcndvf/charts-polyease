// Real Chrome UI, controlled market catalogue and closed candle fixture. No trade or alert activation.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const {startAccounts}=await import('../../services/accounts/server.mjs')
 const local=process.env.CHARTS_TEST_ORIGIN?null:await startAccounts({port:0,database:':memory:',production:false}),origin=process.env.CHARTS_TEST_ORIGIN||local.origin
 let browser
 try{
  browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
  for(const viewport of [{width:1440,height:900},{width:390,height:844}]){
   const p=await browser.newPage({viewport,hasTouch:viewport.width<760,isMobile:viewport.width<760}),errors=[],usage=[]
   p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(20000)

   await p.route('**/account/api/indicator-usage',async r=>{usage.push(...(r.request().postDataJSON()?.events??[]));return r.fulfill({status:204})})
   await p.route('https://api.hyperliquid.xyz/info',r=>{const q=r.request().postDataJSON();if(q.type==='perpDexs')return r.fulfill({json:[null]});if(q.type==='metaAndAssetCtxs')return r.fulfill({json:[{universe:[{name:'BTC',szDecimals:5}]},[{dayNtlVlm:'100',markPx:'60000'}]]});if(q.type==='spotMetaAndAssetCtxs')return r.fulfill({json:[{tokens:[],universe:[]},[]]});if(q.type==='meta')return r.fulfill({json:{universe:[{name:'BTC',szDecimals:5}]}});if(q.type==='candleSnapshot'){const {startTime,endTime,interval,coin}=q.req,step=interval==='1h'?3600000:60000;return r.fulfill({json:Array.from({length:Math.min(1000,Math.floor((endTime-startTime+1)/step))},(_,i)=>({s:coin,i:interval,t:startTime+i*step,T:startTime+(i+1)*step-1,o:'60000',h:'60100',l:'59900',c:'60050',v:'10',n:1}))})}return r.fulfill({json:[]})})
   await p.route('https://data-api.binance.vision/**',r=>r.fulfill({json:{symbols:[]}}));await p.route('https://fapi.binance.com/**',r=>r.fulfill({json:{symbols:[]}}))
   await p.routeWebSocket('wss://api.hyperliquid.xyz/ws',ws=>ws.onMessage(()=>{}))
   if(local)await p.route('**/pine/runner.js',async r=>r.fulfill({response:await r.fetch({url:origin+'/account/pine-mit-runner.js'})}))
   await p.addInitScript(()=>{localStorage.setItem('charts.locale.v1','zh-Hans');localStorage.setItem('charts.market.explicitDisconnect','1');localStorage.setItem('charts.indicator-usage.test','1')})
   await p.goto(origin+'/#tradingview-migration',{waitUntil:'domcontentloaded',timeout:60000})
   const d=p.locator('#dialog .tv-migration'),confirm=p.locator('.tv-migration-confirm'),draft=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('charts.tradingview.migration.v1')||'null')),work=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('charts-v1')||'null'))
   await d.waitFor()
   const original=await work()
   const preview=async raw=>{await d.locator('textarea').first().fill(raw);await d.getByRole('button',{name:'预览映射',exact:true}).click()}
   await preview('COINBASE:BTCUSD');await d.getByText('没有已验证的可导入市场',{exact:true}).waitFor();assert.ok(await d.getByRole('button',{name:'保存为独立布局'}).isDisabled());assert.deepEqual(await work(),original)
   await preview('HYPERLIQUID:BTCUSD.P,COINBASE:BTCUSD');await d.getByText('已匹配 · 1',{exact:true}).waitFor()
   const section=async text=>{const el=d.locator('details').filter({has:p.locator('summary').filter({hasText:text})});if(!await el.evaluate(x=>x.open))await el.locator('summary').first().click();return el}
   let ind=await section('恢复指标与参数')
   await ind.locator('select').nth(1).selectOption('MACD');await ind.locator('input:not([type])').fill('26,12,9');await ind.getByRole('button',{name:'添加指标'}).click()
   assert.equal((await draft()).failedItems.filter(x=>x.kind==='indicator').length,1)
   let alert=await section('恢复交易提醒');await alert.locator('input').first().fill('-5');await alert.getByRole('button',{name:'保存提醒草稿'}).click()
   assert.equal((await draft()).failedItems.filter(x=>x.kind==='alert').length,1)
   let pine=await section('Pine 指标迁移');await pine.locator('input').first().fill('Failed Pine');await pine.locator('textarea').first().fill('//@version=6\nindicator("bad")\nplot(nonexistent_function(close))')
   await pine.getByRole('button',{name:'检查并运行'}).click();await p.waitForFunction(()=>JSON.parse(localStorage.getItem('charts.tradingview.migration.v1')).scripts.some(s=>s.name==='Failed Pine'&&s.status==='failed'))
   await pine.locator('input').first().fill('Working Pine');await pine.locator('textarea').first().fill('//@version=6\nindicator("good")\nplot(close)');await pine.locator('select').nth(2).selectOption('500')
   await pine.getByRole('button',{name:'检查并运行'}).click();await p.waitForFunction(()=>JSON.parse(localStorage.getItem('charts.tradingview.migration.v1')).scripts.some(s=>s.name==='Working Pine'&&s.status==='verified'))
   await d.getByRole('button',{name:'保存为独立布局'}).click();await confirm.waitFor()
   await confirm.getByText('查看失败详情',{exact:false}).click();assert.match(await confirm.innerText(),/COINBASE:BTCUSD/);assert.match(await confirm.innerText(),/Failed Pine/);assert.match(await confirm.innerText(),/MACD/)
   await confirm.getByRole('button',{name:'暂不迁移，保留进度'}).click();await confirm.waitFor({state:'hidden'});await d.getByText('已保留迁移草稿，尚未保存布局。',{exact:true}).waitFor()
   assert.deepEqual(await work(),original)
   assert.equal((await draft()).failedItems.length,2)
   // Allow the normal 3s telemetry batching to complete before test reload.
   for(let i=0;i<50&&!['outcome_failed','outcome_cancelled'].every(id=>usage.some(x=>x.id===id));i++)await p.waitForTimeout(100)
   assert.ok(usage.some(x=>x.id==='outcome_failed'));assert.ok(usage.some(x=>x.id==='outcome_cancelled'));
   await p.reload({waitUntil:'domcontentloaded',timeout:60000});await d.waitFor();assert.match(await d.locator('textarea').first().inputValue(),/COINBASE/)
   await d.getByRole('button',{name:'预览映射',exact:true}).click();await d.getByText('已匹配 · 1',{exact:true}).waitFor()
   await d.getByRole('button',{name:'保存为独立布局'}).click();await confirm.getByRole('button',{name:'继续部分迁移'}).click()
   await d.getByText('部分迁移成功，未完成项目已保留。',{exact:true}).waitFor()
   let saved=await work(),r=(await draft()).report
   assert.equal(r.outcome,'partial');assert.equal(r.omissions.length,4);assert.equal(saved.savedLayouts.length,1);assert.equal(saved.savedLayouts[0].value.panes[0].pine.length,1);assert.equal(saved.savedLayouts[0].value.panes[0].pine[0].name,'Working Pine');assert.equal((await draft()).failedItems.length,2)
   const originalPartial=structuredClone(saved.savedLayouts[0])
   // Resume saved draft, repair only failed entries; use a new independent layout name.
   await preview('HYPERLIQUID:BTCUSD.P,HYPERLIQUID:BTCUSD.P');await d.getByText('已匹配 · 1',{exact:true}).waitFor()
   ind=await section('恢复指标与参数');await ind.getByRole('button',{name:'重试此项目'}).click();assert.equal(await ind.locator('input:not([type])').inputValue(),'26,12,9');await ind.locator('input:not([type])').fill('12,26,9');await ind.getByRole('button',{name:'添加指标'}).click()
   alert=await section('恢复交易提醒');await alert.getByRole('button',{name:'重试此项目'}).click();assert.equal(await alert.locator('input').first().inputValue(),'-5');await alert.locator('input').first().fill('70000');await alert.getByRole('button',{name:'保存提醒草稿'}).click()
   pine=await section('Pine 指标迁移');const row=pine.locator('div').filter({has:p.locator('p').filter({hasText:'Failed Pine'})}).filter({has:p.getByRole('button',{name:'编辑',exact:true})}).last()
   await row.getByRole('button',{name:'编辑',exact:true}).first().click();await pine.locator('textarea').first().fill('//@version=6\nindicator("repaired")\nplot(close)');await pine.locator('select').nth(2).selectOption('500');await pine.getByRole('button',{name:'检查并运行'}).click()
   await p.waitForFunction(()=>JSON.parse(localStorage.getItem('charts.tradingview.migration.v1')).scripts.some(s=>s.name==='Failed Pine'&&s.status==='verified'))
   assert.equal((await draft()).failedItems.length,0)
   await d.locator('input').nth(1).fill('TradingView completed retry')
   await d.getByRole('button',{name:'保存为独立布局'}).click();await d.getByText('已提交项目完整迁移',{exact:true}).waitFor()
   saved=await work();r=(await draft()).report;assert.equal(r.outcome,'full');assert.equal(r.omissions.length,0);assert.equal(saved.savedLayouts.length,2);assert.deepEqual(saved.savedLayouts[0],originalPartial);assert.equal(saved.savedLayouts[1].value.panes[0].pine.length,2);assert.equal(saved.savedLayouts[1].value.panes[0].indicators.length,1);assert.equal(r.alerts,1)
   await p.waitForTimeout(3500)
   for(const id of ['outcome_full','outcome_partial','outcome_failed','outcome_cancelled'])assert.ok(usage.some(x=>x.id===id),id)
   assert.ok(!usage.some(x=>x.id==='completed'&&x.event==='success'));assert.deepEqual(errors,[])
   console.log('PASS',viewport.width,'no-match failure, cancel, persisted draft, partial save, repair failed items, full save, all telemetry, original layout intact')
   await p.close()
  }
 }finally{if(browser)await browser.close();if(local)await new Promise(r=>local.server.close(r))}
})().catch(e=>{console.error(e);process.exitCode=1})
