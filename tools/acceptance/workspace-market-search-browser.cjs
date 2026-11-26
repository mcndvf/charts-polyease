const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const {startAccounts}=await import('file://'+path.resolve('services/accounts/server.mjs')),{server,origin}=await startAccounts({port:0,database:':memory:',production:false})
 const b=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
 try{
  for(const mobile of [false,true]){
   const p=await b.newPage({viewport:mobile?{width:390,height:844}:{width:1440,height:900},isMobile:mobile,hasTouch:mobile}),errors=[],requests=[],subs=[]
   p.on('pageerror',e=>errors.push(e.message));const native=['BTC','ETH','SOL','NVDA'],xyz=['xyz:NVDA','xyz:TSLA','xyz:SP500','xyz:XYZ100','xyz:GOLD','xyz:SOXL','xyz:DELISTED'],ms=3600000
   await p.route('https://api.hyperliquid.xyz/info',async r=>{const q=r.request().postDataJSON();requests.push(q);if(q.type==='spotMetaAndAssetCtxs')return r.fulfill({json:[{tokens:[{index:846,name:'SPYX',fullName:'Wrapped SP500 xStock'},{index:312,name:'USPYX',fullName:'Unit SP500 xStock'},{index:0,name:'USDC'}],universe:[{name:'@703',tokens:[846,0]},{name:'@189',tokens:[312,0]}]},[{coin:'@703',dayNtlVlm:'500'},{coin:'@189',dayNtlVlm:'0'}]]});const universe=(q.dex?xyz:native).map(name=>({name,isDelisted:name.endsWith('DELISTED')}));if(q.type==='meta')return r.fulfill({json:{universe}});if(q.type==='metaAndAssetCtxs')return r.fulfill({json:[{universe},universe.map((_,i)=>({dayNtlVlm:String(10000*(i+1))}))]});if(q.type==='recentTrades')return r.fulfill({json:[]});const {coin,interval,startTime,endTime}=q.req,iv={'1m':60000,'1h':ms}[interval]??ms,t0=Math.floor(endTime/iv)*iv-499*iv,px=coin==='@703'?725:coin==='xyz:NVDA'?147:100;return r.fulfill({json:Array.from({length:500},(_,i)=>({s:coin,i:interval,t:t0+i*iv,T:t0+(i+1)*iv-1,o:String(px),h:String(px+2),l:String(px-2),c:String(px),v:'10'}))})})
   let stream;await p.routeWebSocket('wss://api.hyperliquid.xyz/ws',ws=>{stream=ws;ws.onMessage(raw=>{const q=JSON.parse(raw);if(q.method==='subscribe'){subs.push(q.subscription);ws.send(JSON.stringify({channel:'subscriptionResponse',data:q}))}})})
   await p.route('**/vendor/klinecharts.min.js*',async r=>{const res=await r.fetch();await r.fulfill({response:res,body:(await res.text())+';window.__charts=new WeakMap();{const k=window.klinecharts;window.klinecharts={...k,init:(el,...args)=>{const c=k.init(el,...args);window.__charts.set(el,c);return c}}}'})})
   const tap=loc=>loc[mobile?'tap':'click'](),search=p.getByRole('searchbox',{name:'搜索市场',exact:true}),row=coin=>p.locator('[data-market-coin="'+coin+'"]'),saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('charts-v1')))
   await p.goto(origin);if(!mobile)await tap(p.locator('#welcome-connect'))
   await p.waitForFunction(()=>document.querySelector('#symbol option[value="xyz:NVDA"]'))
   await tap(p.locator('#symbol-search'));await p.locator('#dialog.market-picker-dialog').waitFor()
   if(mobile){const r=await p.locator('#dialog').boundingBox();assert.ok(r.width>=388&&r.y+r.height>=842,JSON.stringify(r))}
   await search.fill('NVDA');assert.equal(await p.locator('.market-result').count(),2)
   await tap(p.locator('.market-filters [data-category=stock]'));assert.equal(await p.locator('.market-result').count(),1)
   await search.fill('英伟达');assert.ok(await row('xyz:NVDA').isVisible())
   await tap(p.getByRole('button',{name:'加入自选 xyz:NVDA',exact:true}));assert.ok((await saved()).watch.includes('xyz:NVDA'))
   await tap(row('xyz:NVDA'));await p.waitForFunction(()=>JSON.parse(localStorage.getItem('charts-v1')).panes[0].coin==='xyz:NVDA')
   await p.waitForFunction(()=>window.__charts.get(document.querySelector('.pane.selected .canvas'))?.getDataList().at(-1)?.close===147)
   assert.ok(requests.some(q=>q.req?.coin==='xyz:NVDA'));assert.ok(subs.some(q=>q.type==='candle'&&q.coin==='xyz:NVDA'))
   assert.ok(subs.some(q=>q.type==='allMids'&&q.dex==='xyz'))
   const t=Math.floor(Date.now()/ms)*ms;stream.send(JSON.stringify({channel:'candle',data:{s:'xyz:NVDA',i:'1h',t,T:t+ms-1,o:'147',h:'150',l:'146',c:'149',v:'12'}}));stream.send(JSON.stringify({channel:'allMids',data:{dex:'xyz',mids:{'xyz:NVDA':'149.1'}}}))
   await p.waitForFunction(()=>window.__charts.get(document.querySelector('.pane.selected .canvas'))?.getDataList().at(-1)?.close===149)
   await p.waitForFunction(()=>document.querySelector('.watchRow[data-coin="xyz:NVDA"]')?.textContent.includes('149.1'))
   await tap(p.locator('.pane.selected .pane-compare-add'));await p.getByRole('searchbox',{name:'搜索币种'}).fill('标普500');await p.locator('[data-compare-coin="xyz:SP500"]').check();await tap(p.locator('#confirm'));await p.waitForFunction(()=>JSON.parse(localStorage.getItem('charts-v1')).panes[0].compares?.some(c=>c.coin==='xyz:SP500'))
   await p.waitForFunction(()=>{const c=window.__charts.get(document.querySelector('.pane.selected .canvas'));return [...c.getIndicatorByPaneId('candle_pane').values()].some(x=>x.name.startsWith('PE_COMPARE_')&&x.result?.some(r=>Number.isFinite(r.value)))})
   await tap(p.locator('#symbol-search'));await search.fill('DELISTED');assert.equal(await p.locator('.market-result').count(),0);await search.fill('黄金');assert.ok(await row('xyz:GOLD').isVisible());await search.fill('BTC');await tap(row('BTC'))
   await p.waitForFunction(()=>JSON.parse(localStorage.getItem('charts-v1')).panes[0].coin==='BTC')
   await tap(p.locator('#symbol-search'));await search.fill('SPYX');await row('@703').waitFor();assert.match(await row('@703').innerText(),/SPYX\/USDC/)
   await tap(p.getByRole('button',{name:'加入自选 @703',exact:true}));await tap(row('@703'))
   await p.waitForFunction(()=>window.__charts.get(document.querySelector('.pane.selected .canvas'))?.getDataList().at(-1)?.close===725)
   assert.ok(requests.some(q=>q.req?.coin==='@703'));assert.ok(subs.some(q=>q.type==='candle'&&q.coin==='@703'))
   const st=await saved();assert.equal(st.panes[0].coin,'@703');assert.ok(st.watch.includes('@703'))
   const {validWorkspace}=await import('file://'+path.resolve('public/workspace.mjs'));assert.ok(validWorkspace(st))
   assert.match(await p.locator('#symbol-search').innerText(),/SPYX\/USDC/);assert.match(await p.locator('.watchRow[data-coin="@703"]').innerText(),/SPYX\/USDC/)
   await p.reload();assert.equal((await saved()).panes[0].coin,'@703');if(!mobile)await tap(p.locator('#welcome-connect'));await p.waitForFunction(()=>document.querySelector('#symbol-search')?.textContent.includes('SPYX/USDC'));await p.waitForFunction(()=>window.__charts.get(document.querySelector('.pane.selected .canvas'))?.getDataList().at(-1)?.close===725)

   assert.deepEqual(errors,[]);assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
   console.log('PASS',mobile?'mobile':'desktop','catalog, namespaced duplicate ticker, Chinese search, category, watch, native XYZ candle & quote, cross-asset compare, delisted exclusion, no overflow/errors')
   await p.close()
  }
 }finally{await b.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
