// Browser acceptance for /market-map/ with live public prices. Read-only: no wallet,
// no sign-in, and any exchange action request fails the run.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs')
const shots=process.env.SHOTS_DIR
;(async()=>{
 let origin=process.env.TEST_ORIGIN,server
 const local=!origin
 // Plain static hosting, as nginx does in production; account APIs are absent and answer 404.
 if(local){
  const root=path.resolve('public'),types={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp'}
  server=require('node:http').createServer((q,r)=>{let f=path.join(root,decodeURIComponent(new URL(q.url,'http://x').pathname));if(f.endsWith(path.sep))f+='index.html';if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':(types[path.extname(f)]??'application/octet-stream')+'; charset=utf-8'});fs.createReadStream(f).pipe(r)})
  await new Promise(r=>server.listen(0,'127.0.0.1',r));origin='http://127.0.0.1:'+server.address().port
 }
 const browser=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
 const report={}
 const open=async(name,{w,h,locale='zh-Hans',storage={},url='/market-map/',offline=false})=>{
  const phone=w<760,ctx=await browser.newContext({viewport:{width:w,height:h},isMobile:phone,hasTouch:phone,deviceScaleFactor:phone?2:1}),p=await ctx.newPage(),errors=[],exchange=[]
  p.setDefaultTimeout(25000);p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(/\/exchange(\?|$)/.test(r.url()))exchange.push(r.url())})
  await ctx.addInitScript(([locale,storage])=>{if(sessionStorage.getItem('mm.seeded'))return;sessionStorage.setItem('mm.seeded','1');localStorage.setItem('charts.locale.v1',locale);localStorage.setItem('charts.indicator-usage.test','1');for(const [k,v] of Object.entries(storage))localStorage.setItem(k,v)},[locale,storage])
  if(local){
   const digest='a'.repeat(64),now=Date.now()
   await ctx.route('**/wallet-research/live/compact/manifest.json',r=>r.fulfill({json:{schema:'charts.wallet-slices.v1',summary:{'wallet-markets':digest},wallets:{}}}))
   await ctx.route('**/blobs/'+digest+'.json',r=>r.fulfill({json:{schema:'charts.wallet-markets.v1',generated_ms:now,position_median_ms:now-480000,universe:129,markets:{BTC:[12,13,11702369,20171533],HYPE:[7,17,150000,6970000]}}}))
  }
  if(offline){await ctx.route('https://api*.hyperliquid.xyz/**',r=>r.abort());await ctx.routeWebSocket(/hyperliquid/,ws=>ws.close())}
  await p.goto(origin+url,{waitUntil:'domcontentloaded'})
  return {ctx,p,shot:async s=>{if(shots){fs.mkdirSync(shots,{recursive:true});await p.screenshot({path:path.join(shots,name+(s?'-'+s:'')+'.png')})}},done:async()=>{assert.deepEqual(errors,[],name);assert.deepEqual(exchange,[],name);await ctx.close()}}
 }
 const ready=p=>p.waitForFunction(()=>document.querySelectorAll('.mm-tile').length>20&&document.querySelector('#mm-status').dataset.state==='live')
 const overflow=p=>p.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)
 try{
  {// Desktop: density, details, links, keyboard and visibility.
   const x=await open('desktop',{w:1440,h:900}),{p}=x;await ready(p);await x.shot('overview')
   const m=await p.evaluate(()=>{const t=[...document.querySelectorAll('.mm-tile')];return {tiles:t.length,full:t.filter(n=>n.children[1].textContent).length,clipped:t.filter(n=>n.children[0].textContent&&n.children[0].getBoundingClientRect().width>n.clientWidth+.5).map(n=>n.title.split(' ')[0]+n.style.width),page:document.documentElement.scrollHeight-innerHeight}});report.desktop=m
   assert.ok(m.full>=90,JSON.stringify(m));assert.deepEqual(m.clipped,[]);assert.ok(await overflow(p)<=0)
   await p.locator('.mm-tile[title^="HYPE "]').click();const panel=p.locator('#mm-panel');await panel.getByText('研究钱包持仓').waitFor()
   const hrefs=await panel.locator('.mm-action').evaluateAll(a=>a.map(n=>n.getAttribute('href')));report.links=hrefs
   assert.ok(hrefs.includes('/?symbol=HYPE')&&hrefs.includes('/?symbol=HYPE&nav=trade'));await x.shot('detail')
   await p.keyboard.press('Escape');assert.equal(await panel.locator('.mm-actions').count(),0)
   assert.equal(await p.evaluate(()=>document.activeElement.className),'mm-tile')
   await p.locator('#mm-mode [data-value=list]').click();assert.ok(await p.locator('.mm-row').count()>90);await p.locator('#mm-sort').selectOption('gainers')
   const v=await p.locator('.mm-row strong').evaluateAll(n=>n.map(x=>parseFloat(x.textContent)));assert.deepEqual(v,[...v].sort((a,b)=>b-a));await x.shot('list')
   await p.locator('#mm-mode [data-value=map]').click();await p.locator('#mm-category [data-value=stock]').click();await p.waitForTimeout(200);assert.equal(await p.locator('.mm-heading').count(),1);await x.shot('stocks')
   await x.done()
  }
  {// Tiles must stay put while prices refresh.
   const x=await open('stable',{w:1280,h:800}),{p}=x;await ready(p)
   const read=()=>p.evaluate(()=>[document.querySelector('#mm-status').textContent,Object.fromEntries([...document.querySelectorAll('.mm-tile')].map(n=>[n.title.split(' · ')[0]+n.style.width,n.style.left+n.style.top]))])
   const a=await read();await p.waitForFunction(old=>document.querySelector('#mm-status').textContent!==old,a[0]);const b=await read();const moved=Object.entries(a[1]).filter(([k,v])=>b[1][k]!==undefined&&b[1][k]!==v).length;report.moved=moved;assert.equal(moved,0);await x.done()
  }
  for(const [w,h] of [[375,812],[320,568]]){
   const x=await open('phone-'+w,{w,h}),{p}=x;await ready(p);await x.shot('overview');assert.equal(await p.locator('.mm-tile').count(),40);assert.ok(await overflow(p)<=0,'overflow '+w)
   await p.locator('.mm-tile').first().tap();await p.locator('#mm-panel[data-open=true] .mm-actions').waitFor();await x.shot('detail')
   const box=await p.locator('.mm-actions').boundingBox();assert.ok(box.y+box.height<=h,'actions visible '+w)
   await p.locator('.mm-close').tap();await p.locator('#mm-mode [data-value=list]').tap();await x.shot('list');await x.done()
  }
  for(const [name,o] of Object.entries({light:{storage:{'charts-v1':JSON.stringify({theme:'light'}),'charts.direction.v1':'reversed'}},en:{locale:'en'},ar:{locale:'ar'},de:{locale:'de',w:1100}})){
   const x=await open(name,{w:1366,h:800,...o}),{p}=x;await ready(p);assert.ok(await overflow(p)<=0,'overflow '+name)
   const low=await p.evaluate(()=>{const l=c=>{const v=c.match(/\d+/g).slice(0,3).map(x=>x/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return .2126*v[0]+.7152*v[1]+.0722*v[2]};return Math.min(...[...document.querySelectorAll('.mm-tile')].map(n=>{const s=getComputedStyle(n),a=l(s.color),b=l(s.backgroundColor);return (Math.max(a,b)+.05)/(Math.min(a,b)+.05)}))});report['contrast '+name]=Math.round(low*100)/100;assert.ok(low>=4.5,name+' '+low)
   if(name!=='light')assert.doesNotMatch(await p.locator('main').innerText(),/[\u4e00-\u9fff]/,name);await x.shot('');await x.done()
  }
  {const x=await open('offline',{w:1280,h:800,offline:true}),{p}=x;await p.waitForFunction(()=>document.querySelector('#mm-status').dataset.state==='error');assert.equal(await p.locator('#mm-retry').isVisible(),true);assert.equal(await p.locator('.mm-tile').count(),0);await x.shot('');await x.done()}
  {// Workspace entry points: navigation, chart link, trading panel and new watchlist.
   const x=await open('workspace',{w:1440,h:900,url:'/?symbol=xyz:NVDA&nav=trade'}),{p}=x
   await p.locator('#account-hub[open]').waitFor();await p.waitForFunction(()=>/NVDA/.test(document.querySelector('#symbol-search').textContent))
   const form=await p.locator('#account-hub').innerText();assert.match(form,/NVDA/);assert.doesNotMatch(form,/BTC/)
   assert.equal(await p.locator('#market-map-nav').isVisible(),true);await p.waitForFunction(()=>JSON.parse(localStorage.getItem('charts-v1')??'{}').watch?.length===15)
   report.watch=await p.evaluate(()=>JSON.parse(localStorage.getItem('charts-v1')).watch);assert.deepEqual(report.watch.slice(10),['xyz:XYZ100','xyz:SP500','xyz:NVDA','xyz:GOLD','xyz:CL'])
   await p.waitForTimeout(5000);await x.shot('trade')
   const ticket=await p.evaluate(()=>[...document.querySelectorAll('#account-hub input')].filter(i=>/amount|size|notional/i.test(i.id+i.name)).map(i=>i.value));report.ticket=ticket;assert.ok(ticket.every(v=>!Number(v)))
   await x.done()
  }
  {const x=await open('workspace-chart',{w:1440,h:900,url:'/?symbol=HYPE'}),{p}=x;await p.waitForFunction(()=>/HYPE/.test(document.querySelector('#symbol-search').textContent)&&/symbol=HYPE/.test(location.search));await p.waitForTimeout(6000);await x.shot('');await p.keyboard.press('ControlOrMeta+k');await p.locator('#ux-search').fill('heatmap');await p.getByText('市场地图').last().waitFor();await p.keyboard.press('Enter');await p.waitForURL('**/market-map/');await x.done()}
  {const x=await open('workspace-phone',{w:375,h:812,url:'/?nav=markets'}),{p}=x;const b=p.locator('#ia-market-map');await b.waitFor();await p.waitForTimeout(1500);await x.shot('');assert.ok(await overflow(p)<=0);await b.tap();await p.waitForURL('**/market-map/');await ready(p);await x.done()}
  console.log('PASS',JSON.stringify(report))
 }finally{await browser.close();server?.close()}
})().catch(e=>{console.error('FAIL',e.message.slice(0,1500));process.exitCode=1})
