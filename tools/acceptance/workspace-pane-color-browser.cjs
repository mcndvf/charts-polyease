const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const {startAccounts}=await import('file://'+path.resolve('services/accounts/server.mjs')),{server,origin}=await startAccounts({port:0,database:':memory:',production:false})
 const {chartPalette,DIRECTION_PALETTES}=await import('file://'+path.resolve('public/chart-palette.mjs'))
 const b=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
 try{
 for(const mobile of [false,true]){
  const p=await b.newPage({viewport:mobile?{width:390,height:844}:{width:1440,height:900},isMobile:mobile,hasTouch:mobile}),errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.route('https://api.hyperliquid.xyz/info',r=>{const q=r.request().postDataJSON(),universe=q.dex?[]:['BTC','ETH','SOL','HYPE'].map(name=>({name}));if(q.type==='meta')return r.fulfill({json:{universe}});if(q.type==='spotMetaAndAssetCtxs')return r.fulfill({json:[{tokens:[{index:0,name:'USDC'},{index:1,name:'BTC'}],universe:[{name:'@10',tokens:[1,0]}]},[{coin:'@10',dayNtlVlm:'100'}]]});if(q.type==='metaAndAssetCtxs')return r.fulfill({json:[{universe},universe.map(()=>({dayNtlVlm:'100'}))]});if(q.type!=='candleSnapshot')return r.fulfill({json:[]});const ms={'1m':60000,'5m':300000,'15m':900000,'1h':3600000,'4h':14400000,'1d':86400000,'1w':604800000}[q.req.interval],end=Math.floor(q.req.endTime/ms)*ms;return r.fulfill({json:Array.from({length:500},(_,i)=>{const o=100+i*.12+4*Math.sin(i/5),c=o+2*Math.cos(i*1.7);return {s:q.req.coin,i:q.req.interval,t:end-(499-i)*ms,T:end-(498-i)*ms-1,o:String(o),h:String(Math.max(o,c)+.9),l:String(Math.min(o,c)-.9),c:String(c),v:String(20+i%17)}})})})
  await p.routeWebSocket('wss://api.hyperliquid.xyz/ws',ws=>ws.onMessage(()=>{}))
  await p.route('**/vendor/klinecharts.min.js*',async r=>{const res=await r.fetch();await r.fulfill({response:res,body:(await res.text())+';window.__charts=new WeakMap();{const k=window.klinecharts;window.klinecharts={...k,init:(el,...args)=>{const c=k.init(el,...args);window.__charts.set(el,c);return c}}}'})})
  await p.addInitScript(()=>{if(!sessionStorage.getItem('seeded')){localStorage.setItem('charts.direction.v1','reversed');sessionStorage.setItem('seeded','1')}})
  await p.goto(origin);if(!mobile)await p.locator('#welcome-connect').click();await p.locator('#layout').selectOption('4');await p.waitForFunction(()=>[...document.querySelectorAll('#charts .canvas')].every(el=>window.__charts.get(el)?.getDataList().length===500))
  await p.locator('#layout-view').selectOption(mobile?'tabs':'fit')
  const tap=loc=>loc[mobile?'tap':'click'](),saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('charts-v1')))
  const colors=()=>p.evaluate(()=>[...document.querySelectorAll('#charts .canvas')].map(el=>{const c=window.__charts.get(el),s=c.getStyles();return [s.candle.bar.upColor,s.candle.bar.downColor,s.candle.area.lineColor]}))
  const select=async i=>{if(mobile)await tap(p.locator('#chart-tabs button[data-pane-index="'+i+'"]'));else await tap(p.locator('#charts .pane').nth(i).locator('.canvas'));await p.waitForFunction(i=>document.querySelector('#charts .pane.selected')?.dataset.paneIndex===String(i),i)}
  const control=p.locator('#color-palette')
  assert.equal(await control.locator('option[value=reversed]').textContent(),'A股习惯 · 红涨绿跌')
  const more=async()=>{if(mobile&&!await p.locator('#mobile-tools-sheet').isVisible())await tap(p.locator('#mobile-more'))}
  const close=async()=>{if(mobile&&await p.locator('#mobile-tools-sheet').isVisible())await tap(p.locator('#mobile-tools-close'))}
  const change=async v=>{await more();await control.selectOption(v);await close()}
  const read=async v=>{await more();assert.equal(await control.inputValue(),v);await close()}
  const legacy=await colors(),before=await saved()
  const initial=chartPalette('dark','reversed');assert.ok(legacy.every(c=>c[0]===initial.up&&c[1]===initial.down))
  await p.evaluate(()=>window.__instances=[...document.querySelectorAll('#charts .canvas')].map(el=>window.__charts.get(el)))
  await select(2);await read('reversed');await change('blue-orange')
  let after=await saved(),actual=await colors()
  assert.equal(after.panes[2].chart.direction,'blue-orange')
  const blueOrange=chartPalette('dark','blue-orange');assert.deepEqual(actual[2],[blueOrange.up,blueOrange.down,legacy[2][2]])
  for(const i of [0,1,3]){assert.deepEqual(after.panes[i],before.panes[i]);assert.deepEqual(actual[i],legacy[i])}
  await select(1);await read('reversed');await change('standard');await select(2);await read('blue-orange')
  await select(0);await change('violet-gold');await select(3);await change('cyan-magenta');await select(2);await read('blue-orange')
  await select(1);await change('reversed');await select(2);await read('blue-orange')
  const order=['violet-gold','reversed','blue-orange','cyan-magenta']
  const expected=theme=>order.map(d=>{const p=chartPalette(theme,d);return [p.up,p.down]})
  assert.deepEqual((await colors()).map(c=>c.slice(0,2)),expected('dark'))
  for(const v of DIRECTION_PALETTES){await change(v);await read(v);const p=chartPalette('dark',v);assert.deepEqual((await colors())[2].slice(0,2),[p.up,p.down])}
  await change('blue-orange')
  if(!mobile)await p.screenshot({path:'/tmp/charts-palette-four-dark.png',animations:'disabled'})

  assert.ok(await p.evaluate(()=>[...document.querySelectorAll('#charts .canvas')].every((el,i)=>window.__charts.get(el)===window.__instances[i])))
  await tap(p.locator('#theme'));actual=await colors()
  assert.deepEqual(actual.map(c=>c.slice(0,2)),expected('light'))
  if(!mobile)await p.screenshot({path:'/tmp/charts-palette-four-light.png',animations:'disabled'})
  await read('blue-orange');const stored=await saved();await p.reload();await select(2);await read('blue-orange');assert.deepEqual(await saved(),stored)
  assert.deepEqual(await colors(),actual)
  await p.locator('#layout').selectOption('1');await read('violet-gold');await p.locator('#layout').selectOption('4');await select(2);await read('blue-orange')
  assert.deepEqual(errors,[]);console.log('PASS',mobile?'mobile':'desktop','legacy fallback, focus selection, actual renderer colors, peer config and chart instances unchanged, theme, reload, layout restore')
  await p.close()
 }
 }finally{await b.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
