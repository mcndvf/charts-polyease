const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const {startAccounts}=await import('file://'+path.resolve('services/accounts/server.mjs')),{server,origin}=await startAccounts({port:0,database:':memory:',production:false})
 const b=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
 try{for(const mobile of [false,true]){
  const p=await b.newPage({viewport:mobile?{width:390,height:844}:{width:1440,height:900},isMobile:mobile,hasTouch:mobile})
  let releaseGold,releaseOther;const goldGate=new Promise(r=>releaseGold=r),otherGate=new Promise(r=>releaseOther=r)
  let goldRequested=false,otherRequested=false;const requests=[],errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error('PAGE',e.message)});p.on('response',r=>{if(r.status()>=400&&r.url().startsWith(origin))console.error('HTTP',r.status(),r.url())})
  try{
   await p.route('https://api.hyperliquid.xyz/info',async r=>{const q=r.request().postDataJSON();requests.push(q)
    if(q.type==='perpDexs')return r.fulfill({json:[null,{name:'xyz'},{name:'flx'}]})
    if(q.type==='spotMetaAndAssetCtxs')return r.fulfill({json:[{universe:[],tokens:[]},[]]})
    if(q.type==='meta'||q.type==='metaAndAssetCtxs'){
     if(q.type==='metaAndAssetCtxs'&&q.dex==='xyz'){goldRequested=true;await goldGate}
     if(q.type==='metaAndAssetCtxs'&&q.dex==='flx'){otherRequested=true;await otherGate}
     const universe=(q.dex==='xyz'?['xyz:GOLD','xyz:DELISTED']:q.dex==='flx'?['flx:TEST']:['BTC','ETH']).map(name=>({name,szDecimals:4,maxLeverage:25,isDelisted:name.endsWith('DELISTED')}))
     return r.fulfill({json:q.type==='meta'?{universe}:[{universe},universe.map(()=>({dayNtlVlm:'100000',markPx:'3658.2'}))]})
    }
    if(q.type==='candleSnapshot'){const {coin,interval,endTime}=q.req,iv=3600000,t0=Math.floor(endTime/iv)*iv-499*iv,px=coin==='xyz:GOLD'?3658.2:100;return r.fulfill({json:Array.from({length:500},(_,i)=>({s:coin,i:interval,t:t0+i*iv,T:t0+(i+1)*iv-1,o:String(px),h:String(px+2),l:String(px-2),c:String(px),v:'10'}))})}
    return r.fulfill({json:q.type==='allMids'?{'BTC':'100','xyz:GOLD':'3658.2'}:[]})
   })
   await p.routeWebSocket('wss://api.hyperliquid.xyz/ws',ws=>ws.onMessage(raw=>{const q=JSON.parse(raw);if(q.method==='subscribe')ws.send(JSON.stringify({channel:'subscriptionResponse',data:q}))}))
   await p.route(origin+'/**/*.mjs',r=>r.fulfill({path:path.join(process.cwd(),'public',new URL(r.request().url()).pathname),contentType:'text/javascript'}))
   await p.goto(origin);await p.waitForFunction(()=>!document.querySelector('#welcome-connect').disabled,{},{timeout:8000})
   await p.locator('#symbol-search').click();const search=p.locator('.market-picker input'),status=p.locator('.market-search-status'),gold=p.locator('[data-market-coin="xyz:GOLD"]')
   await search.fill('xyz:GOLD');for(let i=0;i<40&&!goldRequested;i++)await p.waitForTimeout(100);assert.ok(goldRequested)
   assert.equal(await gold.count(),0);assert.doesNotMatch(await status.innerText(),/No matching markets|没有匹配市场|沒有匹配市場/)
   releaseGold();await gold.waitFor({timeout:4000});assert.match(await status.innerText(),/Loading market catalog|正在加载市场目录|正在載入市場目錄|正在加載市場目錄/)
   for(const alias of ['GOLD','黄金','XAUUSD','xyz:GOLD']){await search.fill(alias);assert.ok(await gold.isVisible(),alias)}
   await p.locator('[data-category="commodity"]').click();assert.ok(await gold.isVisible());await gold.click()
   await p.waitForFunction(()=>JSON.parse(localStorage.getItem('charts-v1')).panes[0].coin==='xyz:GOLD');await p.waitForFunction(()=>document.querySelector('#symbol-search').textContent.includes('xyz:GOLD'))
   for(let i=0;i<40&&!requests.some(q=>q.req?.coin==='xyz:GOLD');i++)await p.waitForTimeout(100);assert.ok(requests.some(q=>q.req?.coin==='xyz:GOLD'))
   assert.deepEqual(errors,[]);console.log('PASS',mobile?'mobile':'desktop','gold search visible before remaining venue completes; aliases, commodity filter, canonical chart selection')
  }finally{releaseGold();releaseOther();await p.close()}
 }}finally{await b.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
