const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const {startAccounts}=await import('file://'+path.resolve('services/accounts/server.mjs')),{server,origin}=await startAccounts({port:0,database:':memory:',production:false})
 const b=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
 try{
  for(const mobile of [false,true]){
   const p=await b.newPage({locale:'en-US',viewport:mobile?{width:390,height:844}:{width:1440,height:900},isMobile:mobile,hasTouch:mobile}),errors=[],subs=[]
   p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(10000)
   // Save a mixed watchlist without creating an account or changing the active chart.
   await p.addInitScript(()=>{localStorage.setItem('charts-v1',JSON.stringify({watch:['BTC','ETH','xyz:NVDA','@703']}))})
   const native=['BTC','ETH'],xyz=['xyz:NVDA'],hour=3600000
   await p.route('https://api.hyperliquid.xyz/info',async r=>{
    const q=r.request().postDataJSON(),universe=(q.dex?xyz:native).map(name=>({name}))
    if(q.type==='meta')return r.fulfill({json:{universe}})
    if(q.type==='metaAndAssetCtxs')return r.fulfill({json:[{universe},universe.map(()=>({dayNtlVlm:'100'}))]})
    if(q.type==='spotMetaAndAssetCtxs')return r.fulfill({json:[{tokens:[{index:0,name:'USDC'},{index:1,name:'SPYX'}],universe:[{name:'@703',tokens:[1,0]}]},[{coin:'@703',dayNtlVlm:'100'}]]})
    if(q.type==='candleSnapshot'){const {coin,interval,endTime}=q.req,t=Math.floor(endTime/hour)*hour;return r.fulfill({json:Array.from({length:20},(_,i)=>({s:coin,i:interval,t:t-(20-i)*hour,T:t-(19-i)*hour-1,o:'100',h:'104',l:'98',c:'102',v:'10'}))})}
    return r.fulfill({json:[]})
   })
   let stream;await p.routeWebSocket('wss://api.hyperliquid.xyz/ws',ws=>{stream=ws;ws.onMessage(raw=>{const q=JSON.parse(raw);if(q.method==='subscribe')subs.push(q.subscription)})})
   await p.goto(origin);if(!mobile)await p.locator('#welcome-connect').click()
   await p.waitForFunction(()=>document.querySelector('#quoteKind')?.textContent.match(/最新接收|Latest received/i))
   if(mobile)await p.locator('#mobile-watch').click()
   const quote=coin=>p.locator('.watchRow[data-coin="'+coin+'"] .watch-quote')
   const send=(mids,dex)=>stream.send(JSON.stringify({channel:'allMids',data:{mids,...(dex?{dex}:{})}}))
   const expect=async(coin,value,direction)=>{await p.waitForFunction(({coin,value,direction})=>{const q=document.querySelector('.watchRow[data-coin="'+coin+'"] .watch-quote');return q?.textContent===value&&q.dataset.direction===direction},{coin,value,direction})
    const q=quote(coin);const colors=await q.evaluate(e=>{const s=getComputedStyle(e),p=document.createElement('span');p.style.color='var(--market-'+e.dataset.direction+')';document.body.append(p);const expected=getComputedStyle(p).color;p.remove();return [s.color,expected]})
    if(direction!=='flat')assert.equal(colors[0],colors[1])
   }
   assert.ok(subs.some(s=>s.type==='allMids'&&!s.dex));assert.ok(subs.some(s=>s.type==='allMids'&&s.dex==='xyz'))
   send({BTC:'100',ETH:'200','@703':'700'});send({'xyz:NVDA':'150'},'xyz')
   await expect('BTC','100','flat');await expect('ETH','200','flat');await expect('@703','700','flat');await expect('xyz:NVDA','150','flat')
   const el=await quote('BTC').elementHandle()
   send({BTC:'101',ETH:'199','@703':'701'});send({'xyz:NVDA':'149'},'xyz')
   await expect('BTC','101','up');await expect('ETH','199','down');await expect('@703','701','up');await expect('xyz:NVDA','149','down')
   assert.ok(await el.evaluate(e=>e.isConnected),'quote update must not rebuild row')
   assert.ok(await quote('BTC').evaluate(e=>e.getAnimations().length>0),'price tick flashes')
   const flash=await quote('BTC').evaluate(e=>e.getAnimations()[0]?.startTime)
   send({BTC:'101',ETH:'invalid','@703':'0'});await p.waitForTimeout(60)
   const nextFlash=await quote('BTC').evaluate(e=>e.getAnimations()[0]?.startTime)
   assert.ok(nextFlash===undefined||nextFlash===flash,'unchanged quote must not restart flash')
   await p.waitForFunction(()=>!document.querySelector('.watchRow[data-coin="BTC"] .watch-quote').getAnimations().some(a=>a.playState==='running'||a.pending))
   await expect('BTC','101','up');await expect('ETH','199','down');await expect('@703','701','up')
   assert.equal(await quote('BTC').evaluate(e=>e.getAnimations().filter(a=>a.playState==='running'||a.pending).length),0)
   await p.emulateMedia({reducedMotion:'reduce'})
   send({BTC:'99',ETH:'201','@703':'699'});send({'xyz:NVDA':'151'},'xyz')
   await expect('BTC','99','down');await expect('ETH','201','up');await expect('@703','699','down');await expect('xyz:NVDA','151','up')
   assert.equal(await quote('BTC').evaluate(e=>e.getAnimations().filter(a=>a.playState==='running'||a.pending).length),0)
   assert.deepEqual(errors,[])
   console.log('PASS',mobile?'mobile':'desktop','native, XYZ, spot, independent price ticks, direction colors, flash, repeated and invalid quotes, reduced motion')
   await p.close()
  }
 }finally{await b.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
