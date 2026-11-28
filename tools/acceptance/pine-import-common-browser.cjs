const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),{pathToFileURL}=require('node:url')
;(async()=>{
 const root=require('node:path').resolve(__dirname,'../..')
 const {startAccounts}=await import(pathToFileURL(root+'/services/accounts/server.mjs'))
 const {server,origin}=await startAccounts({port:0,database:':memory:',production:false})
 const b=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
 try{
  const p=await b.newPage({viewport:{width:1440,height:900}}),errors=[],snapshotCoins=[],subscriptions=[];let stream,latestEth,lowerRows,latestBtc;const tickSnapshots=new Map()
  p.on('pageerror',e=>{errors.push(e.message);console.error('PAGEERROR',e.stack)});p.on('console',m=>{if(m.type()==='error')console.error('CONSOLE',m.text())});p.on('requestfailed',r=>console.error('FAILED',r.url(),r.failure()))
  await p.addInitScript(()=>{
   const NativeWorker=window.Worker
   window.Worker=class extends NativeWorker {
    constructor(url,options){super(url,options);if(String(url).includes('pine-resin-runner.js'))window.__lastResinWorker=this}
   }
   localStorage.setItem("charts.locale.v1","zh-Hans");window.__paint={label:0,table:0,line:0,box:0,fill:0}
   for(const method of ['fillText','stroke','strokeRect','fill']){
    const old=CanvasRenderingContext2D.prototype[method]
    CanvasRenderingContext2D.prototype[method]=function(...args){
     if(method==='fillText'&&args[0]==='PINE_LABEL_TEST')window.__paint.label++
     if(method==='fillText'&&args[0]==='PINE_TABLE_TEST')window.__paint.table++
     if(method==='stroke'&&this.strokeStyle.toLowerCase()==='#ff9800')window.__paint.line++
     if(method==='strokeRect'&&this.strokeStyle.toLowerCase()==='#9c27b0')window.__paint.box++
     if(method==='fill'&&this.fillStyle.includes('33, 150, 243'))window.__paint.fill++
     return old.apply(this,args)
    }
   }
  })
  await p.route('https://api.hyperliquid.xyz/info',async r=>{const q=r.request().postDataJSON();if(q.type==='spotMetaAndAssetCtxs')return r.fulfill({json:[{tokens:[{index:0,name:'USDC'},{index:1,name:'BTC'}],universe:[{name:'@10',tokens:[1,0]}]},[{coin:'@10',dayNtlVlm:'100'}]]});if(q.type==='metaAndAssetCtxs'){const universe=q.dex?[]:[{name:'BTC'},{name:'ETH'},{name:'SOL'}];return r.fulfill({json:[{universe},universe.map(()=>({dayNtlVlm:'100'}))]})};if(q.type==='meta')return r.fulfill({json:{universe:[{name:'BTC'},{name:'ETH'}]}});if(!q.req)return r.fulfill({json:[]});if(tickSnapshots.has(q.req.startTime)&&q.req.endTime===q.req.startTime+3600000-1)return r.fulfill({json:[tickSnapshots.get(q.req.startTime)]});snapshotCoins.push(q.req.coin);const ms=q.req.interval==='1m'?60000:3600000,start=Math.floor(Date.now()/ms)*ms-499*ms;const k=q.req.coin==='ETH'?2:1,rows=Array.from({length:500},(_,i)=>({s:q.req.coin,i:q.req.interval,t:start+i*ms,T:start+(i+1)*ms-1,o:String((100+i)*k),h:String((104+i)*k),l:String((98+i)*k),c:String((102+i)*k),v:'10'}));if(q.req.coin==='BTC'&&q.req.interval==='1m')lowerRows=rows;if(q.req.coin==='BTC'&&q.req.interval==='1h')latestBtc=rows.at(-1);if(q.req.coin==='ETH'){latestEth=rows.at(-2);return r.fulfill({json:rows.filter(c=>c.t>=q.req.startTime&&c.t<=q.req.endTime)})}return r.fulfill({json:rows.filter(c=>c.t>=q.req.startTime&&c.t<=q.req.endTime)})})
  await p.routeWebSocket('wss://api.hyperliquid.xyz/ws',ws=>{stream=ws;ws.onMessage(m=>{const q=JSON.parse(m);if(q.method==='subscribe')subscriptions.push(q.subscription)})})
  // Force the public isolated MIT worker even on loopback.
  await p.route('**/pine/runner.js',async r=>{const response=await r.fetch({url:origin+'/account/pine-mit-runner.js'});await r.fulfill({response})})
  await p.route('**/vendor/klinecharts.min.js*',async r=>{const response=await r.fetch();await r.fulfill({response,body:(await response.text())+';window.__charts=new WeakMap();{const k=window.klinecharts;window.klinecharts={...k,init:(el,...args)=>{const c=k.init(el,...args);window.__charts.set(el,c);return c}}}'})})
  await p.route(origin+'/**',async r=>{const u=new URL(r.request().url()),path=require('node:path'),fs=require('node:fs'),f=path.join(root,'public',u.pathname);if(u.pathname.startsWith('/traditional/')||u.pathname.startsWith('/seo/')||u.pathname==='/migrate/name-map.mjs'){if(fs.existsSync(f)&&fs.statSync(f).isFile())return r.fulfill({path:f,contentType:f.endsWith('.css')?'text/css':'application/javascript'})}return r.fallback()})
  await p.goto(origin);await p.waitForFunction(()=>document.querySelector('#pine-workspace')&&!document.querySelector('#pine-workspace').disabled);if(await p.locator('#welcome-connect').isVisible())await p.locator('#welcome-connect').click();await p.waitForTimeout(2000);console.log('READY',await p.locator('#detail').textContent(),snapshotCoins);await p.waitForFunction(()=>document.querySelector('#detail').textContent.includes('500'),{},{timeout:10000})
  const raw='//@version=6\nindicator("Mapped",overlay=true)\nplot(request.security("COINBASE:ETHUSD","1h",close),title="Mapped")'
  await p.locator('#pine-workspace').evaluate(e=>e.click())
  await p.locator('.pine-source-editor').fill(raw);await p.locator('#dialogBody details summary').click();await p.locator('#dialogBody select').filter({has:p.locator('option[value="500"]')}).selectOption('500')
  await p.locator('#confirm').click()
  await p.locator('.pine-mapping-dialog').waitFor({timeout:30000})
  const select=p.locator('.pine-mapping-dialog select').first()
  assert.equal(await select.inputValue(),'')
  await select.selectOption('ETH')
  await p.locator('.pine-mapping-dialog button[value=confirm]').click()
  await p.waitForFunction(()=>Object.values(localStorage).some(s=>s.includes('HYPERLIQUID:PERP:ETH:USD:TRADE')&&s.includes('Mapped')),{},{timeout:30000})
  const snapshot=await p.evaluate(()=>Object.entries(localStorage).find(([k,v])=>v.includes('HYPERLIQUID:PERP:ETH:USD:TRADE')&&v.includes('Mapped'))?.[1])
  assert.ok(snapshot)
  await p.locator('#pine-workspace').evaluate(e=>e.click())
  await p.locator('.pine-source-editor').fill('//@version=6\nindicator("Broken")\nplot(unknown_invalid_function(close))')
  await p.locator('#confirm').click()
  await p.locator('#dialog[open] .pine-source-editor').waitFor({timeout:30000})
  assert.match(await p.locator('.pine-source-editor').inputValue(),/unknown_invalid_function/)
  assert.equal(await p.evaluate(()=>Object.values(localStorage).some(s=>s.includes('unknown_invalid_function'))),false)
  assert.deepEqual(errors,[])
  console.log('PINE_MAIN_MAPPING_PERSIST_AND_FAILED_DRAFT_PASS')
 }finally{await b.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e);process.exitCode=1})
