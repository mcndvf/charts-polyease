const walletChoice=require('./login-wallet-choice.cjs')
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const {privateKeyToAccount,generatePrivateKey}=await import('viem/accounts')
 const signer=privateKeyToAccount(generatePrivateKey()),master=signer.address.toLowerCase(),sub='0x'+'2'.repeat(40)
 const {startAccounts}=await import('file://'+path.resolve('services/accounts/server.mjs'))
 const {server,origin}=await startAccounts({port:0,database:':memory:',production:false})
 const browser=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
 try{
  for(const [width,height,mobile] of [[1440,900,false],[1024,768,false],[768,1024,true],[667,375,true],[320,568,true],[375,812,true],[390,844,true]]){
   const page=await browser.newPage({locale:width===375?'zh-CN':'en-US',viewport:{width,height},isMobile:mobile,hasTouch:mobile}),errors=[]
   let spotSocket
   page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(15000)
   await page.exposeFunction('signFixture',message=>signer.signMessage({message}))
   await page.addInitScript(({master})=>{localStorage.setItem('charts.follow.onboarding.v1',JSON.stringify({dismissed:true}));window.SharedWorker=undefined;window.ethereum={request:async({method,params})=>method==='personal_sign'?window.signFixture(params[0]):['eth_accounts','eth_requestAccounts'].includes(method)?[master]:Promise.reject(Error(method))};window.addEventListener('eip6963:requestProvider',()=>window.dispatchEvent(new CustomEvent('eip6963:announceProvider',{detail:{info:{uuid:'fixture',name:'Fixture Wallet',rdns:'test.fixture'},provider:window.ethereum}})))},{master})
   const spot=(total='1751.56807184',hold='510.632089',available='1247.03736984')=>({balances:[{coin:'USDC',token:0,total,hold},{coin:'HYPE',token:1,total:'2',hold:'0',entryNtl:'100'}],tokenToAvailableAfterMaintenance:[[0,available]]})
   await page.route(/^https:\/\/api(?:-ui)?\.hyperliquid\.xyz\/info$/,async r=>{
    const q=r.request().postDataJSON()
    if(q.type==='subAccounts')return r.fulfill({json:[{master,subAccountUser:sub,name:'Desk'}]})
    if(q.type==='perpDexs')return r.fulfill({json:[null,{name:'xyz'}]})
    if(q.type==='userAbstraction')return r.fulfill({json:q.user===sub?'unifiedAccount':'disabled'})
    if(q.type==='spotClearinghouseState')return r.fulfill({json:q.user===sub?spot():{balances:[]}})
    if(q.type==='clearinghouseState'){
     const position=(coin,size,entry,value,pnl,roe,liq,margin,lev,type,funding)=>({type:'oneWay',position:{coin,szi:size,entryPx:entry,positionValue:value,unrealizedPnl:pnl,returnOnEquity:roe,liquidationPx:liq,marginUsed:margin,leverage:{type,value:lev},...(funding===null?{}:{cumFunding:{sinceOpen:funding}})}})
     const assetPositions=q.user!==sub?[]:q.dex==='xyz'?[position('xyz:SOXS','-6.4','63.615','337.216','69.91','0.172','125.23','504.34',1,'isolated','-0.05'),position('xyz:SKHX','0.109','750.14','90.08414','8.32','1.017',null,'9.01',10,'cross','-0.42')]:[position('INIT','-72','0.14011','8.96688','1.12','0.333','14.991','2.99',3,'cross','0.06'),position('ETH','1','2000','2000','0','0',null,'100',20,'cross',null)]
     return r.fulfill({json:{marginSummary:{accountValue:q.user===master?'119.8':'3.612328',totalMarginUsed:'3.276'},withdrawable:'0.336328',assetPositions}})
    }
    if(q.type==='meta')return r.fulfill({json:{universe:[{name:'BTC',szDecimals:2}]}})
    if(q.type==='metaAndAssetCtxs')return r.fulfill({json:[{universe:[{name:q.dex?'xyz:NVDA':'BTC'}]},[{dayNtlVlm:'100'}]]})
    if(q.type==='spotMetaAndAssetCtxs')return r.fulfill({json:[{tokens:[{index:0,name:'USDC'},{index:1,name:'HYPE',szDecimals:2}],universe:[{name:'@1',tokens:[1,0]}]},[{coin:'@1',midPx:'55',prevDayPx:'50',dayNtlVlm:'100'}]]})
    if(q.type==='userFills'||q.type==='userFillsByTime')return r.fulfill({json:q.user===sub?[{coin:'BTC',side:'A',time:Date.now()-10000,tid:1,oid:1,px:'110',sz:'1',dir:'Close Long',closedPnl:'10',fee:'0.1',feeToken:'USDC'},{coin:'BTC',side:'B',time:Date.now()-20000,tid:2,oid:2,px:'100',sz:'1',dir:'Open Long',closedPnl:'0',fee:'0.1',feeToken:'USDC'}]:[]})
    if(q.type==='candleSnapshot'){const {coin,interval,endTime}=q.req,iv=({'1m':60000,'3m':180000,'5m':300000,'15m':900000,'30m':1800000,'1h':3600000,'4h':14400000,'1d':86400000})[interval]??3600000,t=Math.floor(endTime/iv)*iv;return r.fulfill({json:Array.from({length:500},(_,i)=>({s:coin,i:interval,t:t-(499-i)*iv,T:t-(498-i)*iv-1,o:'100',h:'102',l:'98',c:'101',v:'10'}))})}
    return r.fulfill({json:[]})
   })
   await page.route(/https:\/\/api(?:-ui)?\.hyperliquid\.xyz\/exchange$/,r=>r.abort())
   await page.routeWebSocket(/^wss:\/\/api(?:-ui)?\.hyperliquid\.xyz\/ws$/,ws=>ws.onMessage(raw=>{try{const q=JSON.parse(raw);if(q.method==='subscribe'&&q.subscription.type==='spotState'&&q.subscription.user===sub)spotSocket=ws}catch{}}))
   await page.route(origin+'/',async r=>{const response=await r.fetch();await r.fulfill({response,body:(await response.text()).replace('src="/app.js?v=workspace-source"','src="/workspace.bundle.js"')})})
   await page.goto(origin)
   await page.waitForFunction(()=>typeof document.querySelector('#connect')?.onclick==='function')
   const tap=loc=>loc[mobile?'tap':'click']()
   await tap(page.locator('#connect'));await tap((await walletChoice(page)))
   await tap(page.locator(await page.locator('#mobile-hub').isVisible()?'#mobile-hub':'#account-hub-open'))
   await tap(page.locator('#account-hub [data-tab=overview]'))
   await page.waitForFunction(()=>document.querySelectorAll('.hub-position-row').length===4)
   const row=coin=>page.locator('.hub-position-row').filter({has:page.locator('.hub-position-market button').filter({hasText:coin})})
   const soxs=row('xyz:SOXS'),skhx=row('xyz:SKHX'),init=row('INIT'),eth=row('ETH')
   // Current-position card: the two financial values and share action must
   // fit together without the old isolated button row.
   for(const item of [soxs,eth]){
    const g=await item.evaluate(row=>{
     const metric=row.querySelector('.hub-position-pnl-metric'),value=metric.querySelector('.hub-position-number'),roe=metric.querySelector('.hub-position-secondary'),button=metric.querySelector('.hub-pnl-share')
     const rect=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,right:r.right,bottom:r.bottom,width:r.width,height:r.height}}
     return {row:rect(row),metric:rect(metric),value:rect(value),roe:rect(roe),button:rect(button),market:rect(row.querySelector('.hub-position-market-cell')),size:rect(row.querySelector('[data-field=size]')),scroll:metric.scrollWidth,client:metric.clientWidth}
    })
    assert.ok(g.scroll<=g.client+1,JSON.stringify(g))
    assert.ok(g.button.right<=g.metric.right+1&&g.button.bottom<=g.metric.bottom+1,JSON.stringify(g))
    if(mobile||width<=1100){
     if(mobile)assert.ok(g.button.width>=44&&g.button.height>=44,JSON.stringify(g))
     assert.ok(g.value.right<=g.roe.x+1&&g.roe.right<=g.button.x+1,JSON.stringify(g))
     assert.ok(g.market.bottom<=g.metric.y+1&&g.metric.bottom<=g.size.y+1,JSON.stringify(g))
     assert.ok(g.metric.height<=Math.max(44,g.button.height,g.value.height+20,g.roe.height)+2,JSON.stringify(g))
    }else{
     assert.ok(g.value.right<=g.button.x+1&&g.roe.right<=g.button.x+1,JSON.stringify(g))
     assert.ok(g.button.y<=g.roe.bottom&&g.button.bottom>=g.value.y,JSON.stringify(g))
    }
   }
   console.log('PASS position PnL/ROE/share geometry',width,height,mobile?'touch':'desktop')
   await page.evaluate(()=>{window.__exported=[];const orig=CanvasRenderingContext2D.prototype.fillText;CanvasRenderingContext2D.prototype.fillText=function(s,...args){if(!this.canvas.isConnected)window.__exported.push(String(s));return orig.call(this,s,...args)};Object.defineProperty(navigator,'canShare',{configurable:true,value:()=>true});Object.defineProperty(navigator,'share',{configurable:true,value:async()=>{}});Object.defineProperty(navigator,'clipboard',{configurable:true,value:{write:async()=>{},writeText:async()=>{}}})})
   const dialog=page.locator('#chart-share-dialog'),caption=page.locator('#chart-share-text'),amount=page.locator('[data-trade-pnl-share=amount]'),addr=page.locator('[data-trade-pnl-share=address]'),size=page.locator('[data-trade-pnl-share=size]')
   const open=async trigger=>{
    await trigger.waitFor({state:'visible'});const g=await trigger.boundingBox();if(mobile)assert.ok(g&&g.width>=44&&g.height>=44,JSON.stringify(g))
    await page.evaluate(()=>window.__exported=[]);await tap(trigger);await dialog.waitFor({state:'visible'});await page.waitForFunction(()=>document.querySelector('#chart-share-preview').naturalWidth>0)
    assert.ok(await page.locator('#chart-share-open').isVisible());assert.ok(await page.locator('#chart-share-save').isVisible());assert.ok(await page.locator('#chart-share-copy').isEnabled());assert.ok(await page.locator('#chart-share-native').isVisible())
   }
   const close=()=>tap(page.locator('#chart-share-cancel'))
   if(![1440,320,390].includes(width)){await open(soxs.locator('[data-field=pnl] .hub-pnl-share'));assert.match(await caption.inputValue(),/ROE \+17\.2%/);await close();assert.deepEqual(errors,[]);await page.close();continue}
   await open(soxs.locator('[data-field=pnl] .hub-pnl-share'))
   assert.match(await caption.inputValue(),/ROE \+17\.2%/);assert.match(await caption.inputValue(),/Mark price 52\.69/);assert.ok(!(await caption.inputValue()).includes(sub));assert.equal(await amount.isChecked(),false);assert.equal(await size.isChecked(),false);assert.equal(await addr.isChecked(),false)
   await amount.check();assert.match(await caption.inputValue(),/69\.91 USDC/);await addr.check();assert.ok((await caption.inputValue()).includes(sub));await size.check();assert.match(await caption.inputValue(),/Position size 6\.4/);await addr.uncheck();assert.ok(!(await caption.inputValue()).includes(sub))
   const labels=await page.evaluate(()=>window.__exported);assert.ok(labels.includes('+17.2%'))
   await close()
   await open(eth.locator('[data-field=pnl] .hub-pnl-share'));assert.match(await caption.inputValue(),/ROE 0\.0%/);await close()
   await tap(soxs.getByRole('button',{name:'Manage',exact:true}));const managed=page.locator('.hub-managed-metrics .hub-pnl-share');await open(managed);assert.match(await caption.inputValue(),/ROE \+17\.2%/);await close()
   await tap(page.locator('#account-hub .hub-all-positions'))
   await tap(page.locator('#account-hub [data-tab=trades]'))
   await page.waitForFunction(()=>document.querySelectorAll('.hub-fill-row').length===2,{},{timeout:35000})
   const fills=page.locator('.hub-fill-row');assert.equal(await fills.locator('.hub-pnl-share').count(),1)
   await open(fills.locator('.hub-pnl-share'));assert.match(await caption.inputValue(),/Closed PNL \+9\.9 USDC/);assert.doesNotMatch(await caption.inputValue(),/ROE|Average entry price/);assert.equal(await amount.isChecked(),true);await close()
   await tap(page.locator('#account-hub [data-tab=assets]'))
   const spotRow=page.locator('.hub-spot-share-row').filter({hasText:'HYPE'})
   await open(spotRow.locator('.hub-pnl-share'));assert.match(await caption.inputValue(),/HYPE\/USDC/);assert.match(await caption.inputValue(),/ROI \+10\.0%/);await amount.check();assert.match(await caption.inputValue(),/10 USDC/);await close()
   assert.deepEqual(errors,[])
   console.log('PASS',width,height,mobile?'mobile':'desktop','position, zero ROE, managed position, history close only, spot, share dialog and privacy')
   await page.close()
  }
 }finally{await browser.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
