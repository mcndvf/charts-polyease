const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core')
const {createServer,request}=require('node:http'),{EventEmitter}=require('node:events'),assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const {startAccounts}=await import('file://'+path.resolve('services/accounts/server.mjs'))
 const {createMarketHub,attachMarketGateway}=await import('file://'+path.resolve('services/data/market-hub.mjs'))
 const {server:accounts,origin:accountOrigin}=await startAccounts({port:0,database:':memory:',production:false})
 const coins=['BTC','ETH','SOL','HYPE'],calls=[],upstreams=[],interval=3600000,clock=Date.now()
 const bar=(coin,t,i,price=100)=>({s:coin,i,t,T:t+interval-1,o:'100',h:'115',l:'90',c:String(price),v:'10',n:2})
 const hub=createMarketHub({flushMs:10,idleMs:10,fetcher:async(_url,opts)=>{
  const q=JSON.parse(opts.body);calls.push(q)
  if(q.type==='meta')return Response.json({universe:coins.map(name=>({name}))})
  if(q.type==='metaAndAssetCtxs')return Response.json([{universe:coins.map(name=>({name}))},coins.map(()=>({funding:'0.0001',openInterest:'1000',markPx:'100',oraclePx:'100'}))])
  if(q.type==='candleSnapshot'){const rows=[];for(let t=q.req.startTime;t<=q.req.endTime;t+=interval)rows.push(bar(q.req.coin,t,q.req.interval));return Response.json(rows)}
  throw Error('unexpected request '+q.type)
 },openUpstream:()=>{const ws=new EventEmitter();ws.readyState=0;ws.bufferedAmount=0;ws.commands=[];ws.send=raw=>{const x=JSON.parse(raw);ws.commands.push(x);if(x.method==='subscribe')queueMicrotask(()=>ws.emit('message',JSON.stringify({channel:'subscriptionResponse',data:x})))};ws.close=()=>{ws.readyState=3;ws.emit('close')};upstreams.push(ws);queueMicrotask(()=>{ws.readyState=1;ws.emit('open')});return ws}})
 let gateway
 const proxy=createServer(async(req,res)=>{if(await gateway.handle(req,res))return;const u=new URL(req.url,accountOrigin),r=request(u,{method:req.method,headers:{...req.headers,host:u.host}},up=>{res.writeHead(up.statusCode,up.headers);up.pipe(res)});r.on('error',()=>{res.writeHead(502);res.end()});req.pipe(r)})
 await new Promise(r=>proxy.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+proxy.address().port;gateway=attachMarketGateway(proxy,{enabled:true,hub,publicOrigin:origin})
 const b=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
 const pages=[],errors=[],external=[]
 try{
  for(const mobile of [false,true]){
   const p=await b.newPage({viewport:mobile?{width:390,height:844}:{width:1440,height:900},hasTouch:mobile,isMobile:mobile});pages.push(p);p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(r.url().includes('hyperliquid.xyz'))external.push(r.url())})
   await p.route('https://api.hyperliquid.xyz/**',r=>r.abort());await p.routeWebSocket('wss://api.hyperliquid.xyz/ws',ws=>{external.push('direct socket');ws.close()})
   await p.route('**/vendor/klinecharts.min.js*',async r=>{const res=await r.fetch();await r.fulfill({response:res,body:(await res.text())+';window.__charts=new WeakMap();{const k=window.klinecharts;window.klinecharts={...k,init:(el,...args)=>{const c=k.init(el,...args);window.__charts.set(el,c);return c}}}'})})
   await p.goto(origin)
  }
  await Promise.all(pages.map((p,i)=>p.locator('#welcome-connect')[i?'tap':'click']()))
  const ready=p=>p.waitForFunction(()=>window.__charts.get(document.querySelector('.pane.selected .canvas'))?.getDataList().length>0)
  await Promise.all(pages.map(ready));await Promise.all(pages.map(p=>p.waitForFunction(()=>document.querySelector('#symbol option[value=SOL]'))))
  for(let i=0;i<pages.length;i++){const p=pages[i],tap=loc=>loc[i?'tap':'click']();await tap(p.locator('.pane.selected .pane-compare-add'));for(const coin of ['ETH','SOL']){await p.getByRole('searchbox',{name:'搜索币种'}).fill(coin);await p.locator('[data-compare-coin="'+coin+'"]').check()}await tap(p.locator('#confirm'))}
  await Promise.all(pages.map(p=>p.waitForFunction(()=>{const c=window.__charts.get(document.querySelector('.pane.selected .canvas'));return [...c.getIndicatorByPaneId('candle_pane').values()].filter(x=>x.name.startsWith('PE_COMPARE_')&&x.result?.some(r=>Number.isFinite(r.value))).length===2})))
  const snapshotCalls=calls.filter(q=>q.type==='candleSnapshot');assert.equal(snapshotCalls.length,3,JSON.stringify(calls));assert.equal(calls.filter(q=>q.type==='meta').length,1)
  const s=hub.stats();assert.equal(s.logical,8);assert.equal(s.topics,4);assert.equal(s.upstreamSubscribe,4)
  const stamp=Math.floor(clock/interval)*interval
  for(const ws of upstreams)for(const cmd of ws.commands.filter(x=>x.method==='subscribe'&&x.subscription.type==='candle'))ws.emit('message',JSON.stringify({channel:'candle',data:bar(cmd.subscription.coin,stamp,cmd.subscription.interval,109)}))
  await Promise.all(pages.map(p=>p.waitForFunction(()=>window.__charts.get(document.querySelector('.pane.selected .canvas')).getDataList().at(-1).close===109)))
  assert.deepEqual(errors,[]);assert.deepEqual(external,[])
  console.log('PASS desktop + mobile, shared HTTP/WS, identical live prices, 3 snapshots / 6 logical loads, 4 topics / 8 logical subscriptions; no direct upstream or JS errors',JSON.stringify(hub.stats()))
 }finally{await b.close();await new Promise(r=>proxy.close(r));await new Promise(r=>accounts.close(r))}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
