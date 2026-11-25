const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const {startAccounts}=await import('file://'+path.resolve('services/accounts/server.mjs')),{server,origin}=await startAccounts({port:0,database:':memory:',production:false}),b=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
 try{
  const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2}),coins=['BTC','ETH','SOL','HYPE','DOGE','XRP','ADA','AVAX','LINK','SUI'],errors=[],responses=[],counts={},acks=[],failures=[]
  p.on('pageerror',e=>errors.push(e.message));p.on('requestfailed',r=>{if(r.url().includes('hyperliquid'))failures.push(r.failure()?.errorText)})
  p.on('response',r=>{if(r.url().includes('hyperliquid.xyz/info')){try{const q=r.request().postDataJSON();responses.push({type:q.type,coin:q.req?.coin,status:r.status()})}catch{}}})
  p.on('websocket',ws=>{if(ws.url().includes('hyperliquid.xyz'))ws.on('framereceived',f=>{try{const q=JSON.parse(f.payload);if(q.channel==='candle')counts[q.data.s]=(counts[q.data.s]??0)+1;if(q.channel==='subscriptionResponse')acks.push(q.data)}catch{}})})
  await p.route('**/vendor/klinecharts.min.js*',async r=>{const res=await r.fetch();await r.fulfill({response:res,body:(await res.text())+';window.__charts=new WeakMap();{const k=window.klinecharts;window.klinecharts={...k,init:(el,...args)=>{const c=k.init(el,...args);window.__charts.set(el,c);return c}}}'})})
  const measure=ms=>p.evaluate(ms=>new Promise(resolve=>{let first,prev,a=[];function tick(t){if(first===undefined)first=prev=t;else{a.push(t-prev);prev=t}if(t-first<ms)requestAnimationFrame(tick);else{a.sort((a,b)=>a-b);resolve({fps:a.length*1000/(t-first),p95:a[Math.ceil(a.length*.95)-1],visibility:document.visibilityState})}}requestAnimationFrame(tick)}),ms)
  const blank=await measure(5000)
  await p.goto(origin);await p.locator('#welcome-connect').tap()
  await p.waitForFunction(coins=>coins.every(c=>Array.from(document.querySelectorAll('#symbol option')).some(o=>o.value===c)),coins,{timeout:20000})
  await p.waitForFunction(()=>window.__charts.get(document.querySelector('.pane.selected .canvas'))?.getDataList().length>0);const single=await measure(8000);console.log('BASELINES',JSON.stringify({blank,single}))
  await p.locator('.pane.selected .pane-compare-add').tap()
  for(const coin of coins.slice(1)){await p.getByRole('searchbox',{name:'搜索币种'}).fill(coin);await p.locator('[data-compare-coin="'+coin+'"]').check()}
  await p.locator('#confirm').tap()
  await p.waitForFunction(()=>{const c=window.__charts.get(document.querySelector('.pane.selected .canvas')),xs=[...c.getIndicatorByPaneId('candle_pane').values()].filter(x=>x.name.startsWith('PE_COMPARE_'));return xs.length===9&&xs.every(x=>x.extendData?.anchorPrices&&x.result.some(y=>Number.isFinite(y.value)))},null,{timeout:30000})
  const stats=await p.evaluate(()=>{const c=window.__charts.get(document.querySelector('.pane.selected .canvas')),xs=[...c.getIndicatorByPaneId('candle_pane').values()].filter(x=>x.name.startsWith('PE_COMPARE_'));return {primaryRows:c.getDataList().length,comparisonRows:xs.map(x=>x.result.filter(y=>Number.isFinite(y.value)).length),anchors:xs.map(x=>x.extendData.anchorPrices.timestamp),range:c.getVisibleRange()}})
  console.log('LIVE HISTORY',JSON.stringify(stats))
  const frames=await measure(20000)
  const report={coins,stats,blank,single,frames,responses,counts,acks,failures,errors};console.log('LIVE REPORT',JSON.stringify(report))
  assert.ok(stats.primaryRows>0&&stats.comparisonRows.every(n=>n>0));assert.equal(new Set(stats.anchors).size,1);assert.ok(coins.every(c=>responses.some(r=>r.type==='candleSnapshot'&&r.coin===c&&r.status===200)));assert.equal(errors.length,0);const confirmed=acks.map(a=>a?.subscription).filter(a=>a?.type==='candle').map(a=>a.coin);assert.ok(coins.every(c=>confirmed.includes(c)),'missing candle ACK '+coins.filter(c=>!confirmed.includes(c)).join(','));assert.ok(Object.keys(counts).length>0,'no live candle frames');console.log('PASS actual 10-market history and all candle subscription ACKs; live updates observed for '+coins.filter(c=>counts[c]>0).length+'/10 markets in observation window')
 }finally{await b.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
