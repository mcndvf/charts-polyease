// Real Chrome UI, authenticated account and actual cloud API. Market fixtures only.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const {startAccounts}=await import('../../services/accounts/server.mjs')
 const {server,origin}=await startAccounts({port:0,database:':memory:',production:false})
 const markets=['BTC','ETH','SOL','HYPE']
 const chart=(type='candles',extra={})=>({type,scale:'normal',side:'right',reverse:false,...extra})
 const pack={format:'charts-tradingview-migration.v1',watchlist:markets.map(x=>'HYPERLIQUID:'+x+'USD.P'),theme:'light',shape:'main-left',geometry:{shape:'main-left',columns:[.6,.4],rows:[.34,.33,.33],order:[0,2,1,3]},sync:{syncCursor:true},syncGroups:{A:{syncCursor:true,syncPeriod:false}},panes:markets.map((x,i)=>({symbol:'HYPERLIQUID:'+x+'USD.P',period:['1h','5m','15m','4h'][i],chart:chart(['candles','line','bars','hollow'][i],{up:'#008877',down:'#cc2255'}),syncGroup:i<2?'A':'none',indicators:[{name:'EMA',calcParams:[10+i],placement:'main',color:'#8833cc'}],scripts:[{name:'Imported '+x,source:'//@version=6\nindicator("Imported '+x+'", overlay=true)\nlength = input.int(20, "Length", minval=1)\nplot(ta.sma(close,length))',placement:'main',depth:500,inputValues:{length:5+i}}],drawings:[{id:'migration-'+i,name:'horizontalStraightLine',points:[{timestamp:Date.now()-3600000,value:100+i*100}],color:'#2244ee'}]})),alerts:[{symbol:'HYPERLIQUID:BTCUSD.P',period:'1h',kind:'price',op:'gt',value:9999999}],indicatorFavorites:['EMA'],chartTemplates:[{name:'Imported style',value:chart('line')}],indicatorTemplates:[{name:'Imported EMA',value:[{name:'EMA',calcParams:[10]}]}]}
 const price={op:'gt',left:{kind:'close',period:'1h'},right:{kind:'constant',value:100}}
 const macd={op:'crossUp',left:{kind:'indicator',period:'1h',name:'MACD',params:[6,13,5],field:'macd'},right:{kind:'indicator',period:'1h',name:'MACD',params:[6,13,5],field:'signal'}}
 const compound={op:'and',children:[price,macd]}
 pack.alerts.push({symbol:'HYPERLIQUID:BTCUSD.P',kind:'macd',period:'1h',op:'crossUp',params:[6,13,5]},{kind:'condition',symbols:['HYPERLIQUID:BTCUSD.P','HYPERLIQUID:ETHUSD.P'],period:'1h',expression:compound},{symbol:'HYPERLIQUID:BTCUSD.P',kind:'drawing',drawingId:'migration-0',period:'1h',op:'crossUp'},{kind:'scanner',name:'Migrated momentum',scope:'watchlist',expression:compound})
 pack.panes[0].drawings.push({id:'m6-trend',name:'straightLine',points:[{timestamp:Date.now()-7200000,value:120},{timestamp:Date.now()-3600000,value:125}],color:'#ff0088'})
 const original={layout:1,theme:'dark',watch:['BTC'],panes:[{coin:'BTC',period:'1d',chart:chart(),indicators:[{name:'MA',calcParams:[20]}],drawingsByMarket:{}}],syncSymbol:false,syncPeriod:false,syncCursor:false,syncRange:false,savedLayouts:[{name:'Old layout',value:{layout:1,theme:'dark',watch:['BTC'],panes:[{coin:'BTC',period:'1d',indicators:[],drawingsByMarket:{}}],syncSymbol:false,syncPeriod:false}}],indicatorFavorites:['MA']}
 const pw='migration-test-password'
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
 const read=async p=>await p.evaluate(()=>JSON.parse(localStorage.getItem('charts-v1')))
 const importPack=async(p,data,paste=false)=>{const d=p.locator('#dialog .tv-migration');await d.waitFor();if(await d.getByRole('button',{name:'返回选择迁移方式',exact:true}).isVisible())await d.getByRole('button',{name:'返回选择迁移方式',exact:true}).click();await d.getByRole('button',{name:'完整工作区导入',exact:true}).click();if(paste){await d.getByText('粘贴组合设置（无需文件）',{exact:true}).click();await d.getByRole('textbox',{name:'组合设置 JSON'}).fill(JSON.stringify(data));await d.getByRole('button',{name:'检查组合设置',exact:true}).click()}else await d.locator('input[type=file]').first().setInputFiles({name:'complete-workspace.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))});await d.getByRole('button',{name:'完成迁移',exact:true}).waitFor();await p.waitForFunction(()=>{const d=document.querySelector('#dialog .tv-migration');return d&&[...d.querySelectorAll('button')].some(b=>b.textContent==='完成迁移'&&!b.disabled)&&[...d.querySelectorAll('fieldset')].length===4});return d}
 async function assertRendered(p){
  await p.waitForFunction(()=>document.querySelectorAll('#charts .pane').length===4)
  await p.waitForFunction(()=>['BTC','ETH','SOL','HYPE'].every((c,i)=>JSON.parse(document.querySelectorAll('#charts .pane')[i]?.dataset.pineRendered||'[]').includes('Imported '+c)),null,{timeout:60000})
  const w=await read(p);assert.equal(w.layout,4);assert.equal(w.theme,'light');assert.deepEqual(w.watch,markets);assert.deepEqual(w.layoutGeometry,pack.geometry);assert.deepEqual(w.panes.map(x=>x.period),pack.panes.map(x=>x.period));assert.deepEqual(w.panes.map(x=>x.chart.type),pack.panes.map(x=>x.chart.type));assert.deepEqual(w.panes.map(x=>x.indicators[0].calcParams),[[10],[11],[12],[13]]);assert.equal(w.panes.reduce((n,x)=>n+Object.values(x.drawingsByMarket).flat().length,0),5);assert.equal(w.panes.reduce((n,x)=>n+x.pine.length,0),4);assert.deepEqual(w.savedLayouts,[]);assert.deepEqual(w.indicatorFavorites,['EMA']);assert.equal(w.chartTemplates[0].name,'Imported style');assert.equal(w.indicatorTemplates[0].name,'Imported EMA')
  const chartState=await p.evaluate(()=>[...document.querySelectorAll('#charts .pane')].map((el,i)=>{
   const ch=window.__actualCharts.get(el.querySelector('.canvas')),ind=[...ch.getIndicatorByPaneId().values()].flatMap(x=>[...x.values()])
   return {count:ch.getDataList().length,drawing:!!ch.getOverlayById('migration-'+i),trend:i===0?!!ch.getOverlayById('m6-trend'):true,params:ind.map(x=>x.calcParams),groups:el.querySelector('.pane-group')?.value}
  }))
  for(const [i,c] of chartState.entries()){assert.ok(c.count>0,JSON.stringify(c));assert.ok(c.drawing&&c.trend,JSON.stringify(c));assert.ok(c.params.some(x=>JSON.stringify(x)===JSON.stringify([10+i])),JSON.stringify(c));assert.equal(c.groups,i<2?'A':'none');assert.match(w.panes[i].pine[0].source,new RegExp('input.int\\('+(5+i)+','))}
  return w
 }
 try{
  browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
  for(const viewport of [{width:1440,height:900},{width:390,height:844}].filter(v=>!process.env.MIGRATION_VIEWPORT||v.width===Number(process.env.MIGRATION_VIEWPORT))){
   const ctx=await browser.newContext({viewport,isMobile:viewport.width<760,hasTouch:viewport.width<760}),p=await ctx.newPage(),errors=[]
   const telemetry=[];p.on('response',r=>{if(r.url().endsWith('/account/api/indicator-usage')&&r.request().method()==='POST'){const b=r.request().postDataJSON();telemetry.push({status:r.status(),events:b.events.filter(e=>e.kind==='migration')})}});p.on('pageerror',e=>{errors.push(e.message);console.log('pageerror',e.message)});await configure(p)
   await p.goto(origin+'/',{waitUntil:'domcontentloaded'});if(!await p.locator('#tv-migration-nav').isVisible())await p.locator('#mobile-workspace-nav summary').click();await p.waitForFunction(()=>typeof document.querySelector('#tv-migration-nav')?.onclick==='function',{},{timeout:60000});await p.locator('#tv-migration-nav').click()
   const guest=p.locator('#dialog .tv-migration[data-guest=true]');await guest.waitFor()
   await guest.getByRole('button',{name:'自选列表与指标导入',exact:true}).click()
   await guest.getByRole('textbox',{name:'自选列表',exact:true}).fill('HYPERLIQUID:BTCUSD.P')
   await guest.getByRole('button',{name:'检查自选品种',exact:true}).click()
   await guest.getByText('已匹配 · 1',{exact:true}).waitFor()
   await guest.locator('.tv-migration-actions').getByRole('button',{name:'登录账户',exact:true}).click()
   await p.waitForTimeout(3500);assert.ok(telemetry.some(r=>r.status===200&&r.events.some(e=>e.id==='login_gate'&&e.event==='open')),'login gate telemetry accepted before login')
   const user='migrate'+viewport.width,owner=await login(ctx,user,true)
   await ctx.request.put(origin+'/account/api/workspace',{headers:{origin,'X-Charts-Session':owner.binding},data:{revision:0,workspace:original}})
   await p.addInitScript(w=>{if(!localStorage.getItem('charts.workspace.migration.v1'))localStorage.setItem('charts-v1',JSON.stringify(w))},original)
   await p.reload({waitUntil:'domcontentloaded'});await p.locator('#dialog .tv-migration:not([data-guest=true])').waitFor({timeout:30000})
   const entry=p.locator('#dialog .tv-migration');await entry.waitFor();
   assert.equal(await entry.getAttribute('data-mode'),'manual');{
    assert.equal(await entry.getByRole('textbox',{name:'自选列表',exact:true}).inputValue(),'HYPERLIQUID:BTCUSD.P')
    await entry.getByRole('button',{name:'返回选择迁移方式',exact:true}).click()
   }
   const manual=entry.getByRole('button',{name:'自选列表与指标导入',exact:true}),packChoice=entry.getByRole('button',{name:'完整工作区导入',exact:true});
   await manual.waitFor();await packChoice.waitFor();assert.ok(await manual.isVisible()&&await packChoice.isVisible());
   assert.ok(await entry.getByText('登录 TradingView 后全自动获取设置的一键迁移尚未开放。',{exact:true}).isVisible());
   assert.equal(await entry.locator('input[type=file]').first().isVisible(),false);
   const visibleChoices=await entry.evaluate(el=>{const b=el.closest('#dialogBody').getBoundingClientRect();return [...el.querySelectorAll('.tv-migration-choice')].every(x=>{const r=x.getBoundingClientRect();return r.top>=b.top-1&&r.bottom<=b.bottom+1&&r.height>=44&&r.width<=b.width+1})});assert.ok(visibleChoices,'both choices visible without scrolling');
   if(viewport.width<760)await manual.tap();else await manual.click();await entry.getByText('选择自选列表文件',{exact:true}).waitFor();await entry.getByRole('textbox',{name:'自选列表',exact:true}).fill('HYPERLIQUID:BTCUSD.P');await entry.getByRole('button',{name:'检查自选品种',exact:true}).click();await entry.getByText('已匹配 · 1',{exact:true}).waitFor();console.log('PASS',viewport.width,'both choices visible, touch/click, manual input retained');

   const d=await importPack(p,{...pack,watchlist:[...pack.watchlist,'COINBASE:BTCUSD']})
   await d.getByRole('button',{name:'完成迁移',exact:true}).click();const dialog=p.locator('.tv-migration-confirm');await dialog.getByText('部分内容无法迁移',{exact:true}).waitFor()
   await dialog.getByRole('button',{name:'暂不迁移，保留进度'}).click();await dialog.waitFor({state:'hidden'})
   assert.equal((await cloud(ctx,owner)).revision,1);assert.equal((await read(p)).layout,1)
   await importPack(p,pack,true)
   await d.getByRole('button',{name:'完成迁移',exact:true}).click()
   if(viewport.width===1440)await p.route('**/account/api/migration-report',r=>r.fulfill({status:503,contentType:'application/json',body:'{"error":"unavailable"}'}),{times:1})
   await dialog.getByText('确认迁移 TradingView 工作区',{exact:true}).waitFor()
   await dialog.getByRole('button',{name:'确认并开始迁移'}).click()
   await d.waitFor({state:'hidden',timeout:60000})
   const w=await assertRendered(p);await p.locator('#migration-completion').waitFor({timeout:60000});assert.match(await p.locator('#migration-completion').innerText(),/您的工作区已恢复/)
   const c=await cloud(ctx,owner);assert.equal(c.revision,2);assert.equal(c.workspace.layout,4);assert.deepEqual(c.workspace.watch,w.watch);assert.equal(c.workspace.panes[2].pine[0].runOnOpen,true)
   if(viewport.width===1440){
    await p.waitForFunction(()=>Object.keys(localStorage).filter(k=>k.startsWith('charts.tradingview.migration.v1:')).some(k=>JSON.parse(localStorage.getItem(k))?.pendingRender))
    assert.equal((await cloud(ctx,owner)).migration.report.restoreStatus,'pending')
    await p.locator('#migration-completion button').first().click()
    const report=p.locator('.tv-migration-account-report')
    await report.getByRole('button',{name:'重试同步报告'}).waitFor()
    const synced=p.waitForResponse(r=>r.url().endsWith('/account/api/migration-report')&&r.status()===200)
    await report.getByRole('button',{name:'重试同步报告'}).click();await synced
    await report.getByText('页面恢复检查通过',{exact:true}).waitFor()
    await p.locator('#dialog button[value=cancel]').click()
   }
   await p.waitForFunction(()=>Object.keys(localStorage).filter(k=>k.startsWith('charts.tradingview.migration.v1:')).some(k=>{const d=JSON.parse(localStorage.getItem(k));return d?.report?.restoreStatus==='full'&&!d.pendingRender}))
   const m8=(await cloud(ctx,owner)).migration.report;assert.equal(m8.checkOutcome,'full');assert.equal(m8.restoreStatus,'full');assert.equal(m8.savedPine,4);assert.equal(m8.alertRules[0].enabled,false);assert.equal(m8.scripts.length,4)
   console.log('PASS',viewport.width,'M8 account report and restoration status')
   const rules=await cloud(ctx,owner,'v3-rules');assert.equal(rules.rules.length,4);assert.ok(rules.rules.every(r=>r.enabled===0));assert.ok(rules.rules.some(r=>r.spec.expression.op==='and'&&r.coins.length===2));assert.ok(rules.rules.some(r=>r.spec.expression.right?.kind==='drawing'));const lists=await cloud(ctx,owner,'v3-lists');assert.equal(lists.lists.length,1);assert.deepEqual(lists.lists[0].universe.coins,markets);assert.equal(m8.scanners,1)
   await p.waitForTimeout(3500);const es=telemetry.flatMap(r=>r.events);assert.ok(telemetry.every(r=>r.status===200),JSON.stringify(telemetry));for(const [id,event] of [['entry','open'],['login_gate','open'],['login_ready','success'],['input_package','import'],['preview','success'],['market_check','failure'],['confirm_partial','open'],['outcome_cancelled','save'],['confirm_full','open'],['submit','attempt'],['cloud_ack','success'],['apply','success'],['restore_full','success']])assert.ok(es.some(e=>e.id===id&&e.event===event),id+':'+event);assert.equal(es.filter(e=>e.id==='pine'&&e.event==='success').reduce((n,e)=>n+e.count,0),8);console.log('PASS',viewport.width,'actual migration telemetry accepted');await p.goto(origin+'/',{waitUntil:'domcontentloaded'});await assertRendered(p)
   assert.deepEqual(errors,[]);console.log('PASS',viewport.width,'login gate, cancel, 4 panes, watchlist, colors, drawings, Pine, templates, alert, cloud, reload')
   // Fresh browser context with no local workspace or migration marker, same cloud account.
   const fresh=await browser.newContext({viewport,isMobile:viewport.width<760,hasTouch:viewport.width<760}),owner2=await login(fresh,user),q=await fresh.newPage();await configure(q);await q.goto(origin+'/',{waitUntil:'domcontentloaded'});try{await assertRendered(q)}catch(e){console.log('fresh recovery diagnostics',await q.evaluate(()=>({width:innerWidth,body:document.body.className,workspace:JSON.parse(localStorage.getItem('charts-v1')||'null')?.layout,geometry:JSON.parse(localStorage.getItem('charts-v1')||'null')?.layoutGeometry,marker:localStorage.getItem('charts.workspace.migration.v1'),panes:[...document.querySelectorAll('#charts .pane')].map(el=>({hidden:el.hidden,pine:el.dataset.pineRendered,text:el.innerText.slice(0,180)})),notices:document.body.innerText.slice(-1000)})));throw e}assert.equal((await cloud(fresh,owner2)).revision,2);console.log('PASS',viewport.width,'fresh device automatic recovery');if(!await q.locator('#tv-migration-nav').isVisible())await q.locator('#mobile-workspace-nav summary').click();await q.waitForFunction(()=>typeof document.querySelector('#tv-migration-nav')?.onclick==='function');await q.locator('#tv-migration-nav').click();const report=q.locator('.tv-migration-account-report');await report.waitFor();await report.locator('summary').first().click();await report.getByText('页面恢复检查通过',{exact:true}).waitFor();assert.match(await report.innerText(),/Pine 4/);assert.match(await report.innerText(),/提醒保存或启用不代表已触发或已送达 Telegram/);console.log('PASS',viewport.width,'M8 fresh device report without local draft');await fresh.close();
   if(viewport.width===1440){
    for(const count of [1,2,16]){
     if(!await p.locator('#tv-migration-nav').isVisible())await p.locator('#mobile-workspace-nav summary').click()
     await p.waitForFunction(()=>typeof document.querySelector('#tv-migration-nav')?.onclick==='function',{},{timeout:60000});await p.locator('#tv-migration-nav').click()
     const {geometry,...base}=pack
     const data={...base,shape:'grid',panes:Array.from({length:count},(_,i)=>({...pack.panes[i%4],scripts:[],drawings:[],syncGroup:i%2?'A':'B'})),alerts:[],syncGroups:{A:{syncPeriod:true},B:{syncPeriod:false}}}
     const d=p.locator('#dialog .tv-migration')
     await d.getByRole('button',{name:'完整工作区导入',exact:true}).click();await d.locator('input[type=file]').first().setInputFiles({name:'m6-'+count+'.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))})
     await p.waitForFunction(n=>document.querySelector('#dialog .tv-migration')?.querySelectorAll('fieldset').length===n&&[...document.querySelectorAll('#dialog button')].some(b=>b.textContent==='完成迁移'&&!b.disabled),count)
     await d.getByRole('button',{name:'完成迁移',exact:true}).click()
     const confirm=p.locator('.tv-migration-confirm');await confirm.getByRole('button',{name:'确认并开始迁移'}).click();await d.waitFor({state:'hidden',timeout:60000})
     await p.waitForFunction(n=>document.querySelectorAll('#charts .pane').length===n&&[...document.querySelectorAll('#charts .pane')].every(el=>window.__actualCharts.get(el.querySelector('.canvas')).getDataList().length>0),count,{timeout:90000})
     await p.locator('#migration-completion').waitFor({timeout:90000});const w=await read(p);assert.equal(w.layout,count);assert.deepEqual(w.panes.map(x=>x.period),data.panes.map(x=>x.period));assert.equal((await cloud(ctx,owner)).workspace.layout,count)
     await p.waitForFunction(()=>Object.keys(localStorage).filter(k=>k.startsWith('charts.tradingview.migration.v1:')).some(k=>{const d=JSON.parse(localStorage.getItem(k));return d?.report?.restoreStatus==='full'&&!d.pendingRender}))
     await p.reload({waitUntil:'domcontentloaded'});await p.waitForFunction(n=>document.querySelectorAll('#charts .pane').length===n&&[...document.querySelectorAll('#charts .pane')].every(el=>window.__actualCharts.get(el.querySelector('.canvas')).getDataList().length>0),count,{timeout:90000})
     console.log('PASS M6',count,'windows with actual candles and reload')
    }
   }
   await ctx.close()
  }
 }finally{if(browser)await browser.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e);process.exitCode=1})
