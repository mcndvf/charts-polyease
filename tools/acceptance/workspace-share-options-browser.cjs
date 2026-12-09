const walletChoice=require('./login-wallet-choice.cjs')
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const {privateKeyToAccount,generatePrivateKey}=await import('viem/accounts'),signer=privateKeyToAccount(generatePrivateKey()),master=signer.address.toLowerCase(),sub='0x'+'2'.repeat(40),other='0x'+'3'.repeat(40)
 const {startAccounts}=await import('file://'+path.resolve('services/accounts/server.mjs')),{server,origin}=await startAccounts({port:0,database:':memory:',production:false})
 const b=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
 const hour=3600000,end=Math.floor(Date.now()/hour)*hour
 const fill=(coin,side,time,tid,px='101')=>({coin,side,time,tid,px,sz:'0.25',dir:side==='B'?'Open Long':'Close Long',closedPnl:'1.25',fee:'0.02',feeToken:'USDC'})
 try{
  for(const mobile of [false,true]){
   const p=await b.newPage({viewport:mobile?{width:390,height:844}:{width:1440,height:900},isMobile:mobile,hasTouch:mobile,locale:'zh-CN'}),errors=[],calls=[]
   p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.message))
   await p.exposeFunction('signFixture',message=>signer.signMessage({message}))
   await p.addInitScript(({master})=>{window.ethereum={request:async({method,params})=>{if(method==='personal_sign')return window.signFixture(params[0]);if(['eth_accounts','eth_requestAccounts'].includes(method))return [master];throw Error('unexpected wallet method '+method)}}},{master})
   await p.route(/https:\/\/api(?:-ui)?\.hyperliquid\.xyz\/info$/,async r=>{
    const q=r.request().postDataJSON();calls.push(q)
    if(q.type==='clearinghouseState')return r.fulfill({json:{marginSummary:{accountValue:'1000'},assetPositions:!q.dex&&q.user===master?[{position:{coin:'BTC',szi:'2',entryPx:'100'}}]:[]}})
    if(q.type==='spotClearinghouseState')return r.fulfill({json:{balances:[]}})
    if(q.type==='allMids')return r.fulfill({json:{BTC:'101',ETH:'101'}})
    if(q.type==='subAccounts')return r.fulfill({json:[{master,subAccountUser:sub,name:'Swing desk'},{master:other,subAccountUser:other,name:'Not owned'}]})
    if(q.type==='userFills'||q.type==='userFillsByTime')return r.fulfill({json:q.user===master?[fill('BTC','B',end-3*hour+20,1)]:q.user===sub?[fill('BTC','A',end-2*hour+40,1,'102'),fill('BTC','A',end-2*hour+100,2,'103'),fill('xyz:NVDA','B',end-hour+100,3,'149')]:[]})
    const universe=(q.dex?['xyz:NVDA']:['BTC','ETH']).map(name=>({name}))
    if(q.type==='meta')return r.fulfill({json:{universe}})
    if(q.type==='spotMetaAndAssetCtxs')return r.fulfill({json:[{tokens:[{index:0,name:'USDC'},{index:1,name:'BTC'}],universe:[{name:'@10',tokens:[1,0]}]},[{coin:'@10',dayNtlVlm:'100'}]]});if(q.type==='metaAndAssetCtxs')return r.fulfill({json:[{universe},universe.map(()=>({dayNtlVlm:'100'}))]})
    if(q.type==='candleSnapshot'){const {coin,interval,endTime}=q.req,t0=Math.floor(endTime/hour)*hour-499*hour,px=coin==='xyz:NVDA'?149:101;return r.fulfill({json:Array.from({length:500},(_,i)=>({s:coin,i:interval,t:t0+i*hour,T:t0+(i+1)*hour-1,o:String(px),h:String(px+3),l:String(px-3),c:String(px),v:'10'}))})}
    return r.fulfill({json:[]})
   })
   await p.routeWebSocket(/wss:\/\/api(?:-ui)?\.hyperliquid\.xyz\/ws/,ws=>ws.onMessage(()=>{}))
   const tap=loc=>loc[mobile?'tap':'click']()
   await p.route(/https:\/\/api(?:-ui)?\.hyperliquid\.xyz\/exchange$/,r=>r.abort())
   await p.route(origin+'/',r=>r.fulfill({path:path.resolve('public/index.html'),contentType:'text/html'}))
   await p.route(origin+'/workspace.bundle.js?*',r=>r.fulfill({path:path.resolve('public/workspace.bundle.js'),contentType:'text/javascript'}))
   await p.goto(origin);assert.equal(calls.filter(q=>q.type==='userFills'||q.type==='subAccounts').length,0)
   await tap(p.locator('#connect'));await tap((await walletChoice(p)))
   await p.waitForFunction(()=>document.querySelectorAll('.wallet-fill-marker').length===2,{},{timeout:75000}).catch(async e=>{console.error('marker diagnostic',JSON.stringify({calls:calls.map(q=>({type:q.type,coin:q.req?.coin,interval:q.req?.interval,dex:q.dex})),errors,ui:await p.evaluate(()=>({markers:[...document.querySelectorAll('.wallet-fill-marker')].map(e=>e.textContent),text:document.body.innerText.slice(0,2500),period:document.querySelector('.pane.selected .pane-period')?.innerText,selected:document.querySelector('#symbol')?.value}))}));throw e})

   await p.waitForFunction(()=>document.querySelector('.pane.selected .position-tag .pt-value')?.textContent)
   if(mobile&&await p.locator('#watch-sidebar.mobile-open #mobile-sidebar-close').isVisible())await tap(p.locator('#mobile-sidebar-close'))
   await p.evaluate(()=>{
    window.__shareText=[];window.__shareCalls=[];window.__clipboard=[]
    const fill=CanvasRenderingContext2D.prototype.fillText
    CanvasRenderingContext2D.prototype.fillText=function(text,...args){if(!this.canvas.isConnected)window.__shareText.push(String(text));return fill.call(this,text,...args)}
    Object.defineProperty(navigator,'canShare',{configurable:true,value:()=>true})
    Object.defineProperty(navigator,'share',{configurable:true,value:async payload=>{window.__shareCalls.push(payload)}})
    Object.defineProperty(navigator,'clipboard',{configurable:true,value:{write:async items=>{window.__clipboard.push(await items[0].getType('image/png'))}}})
    window.open=()=>null
    document.addEventListener('click',e=>{if(e.target.closest('.pane-share-x'))window.__positionAtShare={position:document.querySelector('.pane.selected .position-tag .pt-value')?.textContent,pnl:document.querySelector('.pane.selected .position-tag .pt-pnl b')?.textContent}},true)
   })
   const dialog=p.locator('#chart-share-dialog'),markers=p.locator('#chart-share-markers'),amounts=p.locator('#chart-share-amounts')
   const share=async()=>{await p.evaluate(()=>window.__shareText=[]);await tap(p.locator('.pane.selected .pane-share-x'));await dialog.waitFor({state:'visible'});await p.waitForFunction(()=>document.querySelector('#chart-share-preview').naturalWidth>0)}
   const bytes=()=>p.evaluate(async()=>{const b=await (await fetch(document.querySelector('#chart-share-preview').src)).arrayBuffer();return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b))).join(',')})
   const labels=()=>p.evaluate(()=>window.__shareText)
   const before=await p.evaluate(()=>localStorage.getItem('charts-v1'))
   await share();const {position,pnl}=await p.evaluate(()=>window.__positionAtShare);assert.equal(await markers.isChecked(),false);assert.equal(await amounts.isChecked(),false);assert.ok(await markers.isEnabled());assert.ok(await amounts.isEnabled())
   const base=await bytes();assert.ok(!(await labels()).includes('S2'));assert.equal(await p.evaluate(()=>window.__shareCalls.length+window.__clipboard.length),0)
   await p.evaluate(()=>window.__shareText=[]);await markers.check();let texts=await labels();assert.ok(texts.includes('B')&&texts.includes('S2'),JSON.stringify(texts));assert.ok(!texts.some(x=>x.includes('$25.25')||x.includes('$51.25')))
   const markerOnly=await bytes();assert.notEqual(base,markerOnly)
   await p.evaluate(()=>window.__shareText=[]);await amounts.check();texts=await labels();assert.ok(texts.includes('B')&&texts.includes('S2'));assert.ok(texts.some(x=>x.includes('$25.25'))&&texts.some(x=>x.includes('$51.25')),JSON.stringify(texts));assert.ok(texts.some(x=>x.includes(position)),JSON.stringify(texts));assert.ok(texts.some(x=>x.includes(pnl)),JSON.stringify(texts));assert.ok(texts.every(x=>!x.includes(master)&&!x.includes(sub)&&!x.includes('Swing desk')))
   const both=await bytes();assert.notEqual(both,markerOnly)
   await p.evaluate(()=>window.__shareText=[]);await markers.uncheck();texts=await labels();assert.ok(!texts.includes('B')&&!texts.includes('S2')&&texts.some(x=>x.includes('$25.25'))&&texts.some(x=>x.includes(position)),JSON.stringify(texts))
   const amountOnly=await bytes();assert.notEqual(amountOnly,both);assert.notEqual(amountOnly,base)
   await amounts.uncheck();assert.equal(await bytes(),base)
   await markers.check();await amounts.check();assert.equal(await bytes(),both)
   if(mobile){
    await tap(p.locator('#chart-share-native'));await dialog.waitFor({state:'hidden'})
    const actual=await p.evaluate(async()=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await window.__shareCalls[0].files[0].arrayBuffer()))).join(','))
    assert.equal(actual,both)
   }else{
    await tap(p.locator('#chart-share-copy'));await p.waitForFunction(()=>window.__clipboard.length>0)
    const actual=await p.evaluate(async()=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await window.__clipboard[0].arrayBuffer()))).join(','))
    assert.equal(actual,both);await tap(p.locator('#chart-share-cancel'))
   }
   await share();assert.equal(await markers.isChecked(),false);assert.equal(await amounts.isChecked(),false);await tap(p.locator('#chart-share-cancel'))
   await tap(p.locator('.pane.selected .pane-more'));await tap(p.locator('#chart-context').getByRole('menuitem',{name:'分享',exact:true}));await dialog.waitFor({state:'visible'});assert.equal(await markers.isChecked(),false);await tap(p.locator('#chart-share-cancel'))
   assert.equal(await p.evaluate(()=>localStorage.getItem('charts-v1')),before)
   if(mobile){
    const onboardingClose=p.locator('.follow-onboarding-head button');if(await onboardingClose.isVisible())await tap(onboardingClose)
    await p.setViewportSize({width:844,height:390})
    await p.waitForTimeout(180)
    await tap(p.locator('#mobile-layout-entry'))
    await tap(p.locator('.mobile-layout-options [data-count="2"]'))
    await tap(p.locator('.mobile-layout-picker .primary'))
    await p.waitForFunction(()=>document.querySelector('#charts').classList.contains('mobile-landscape-dual'))
    assert.equal(await p.locator('.pane.selected .pane-share-x').isVisible(),false)
    await tap(p.locator('.pane.selected .pane-more'))
    await tap(p.locator('#chart-context').getByRole('menuitem',{name:'分享',exact:true}))
    await dialog.waitFor({state:'visible'})
    assert.equal(await markers.isChecked(),false);assert.equal(await amounts.isChecked(),false)
    await tap(p.locator('#chart-share-cancel'))
    console.log('PASS mobile landscape dual menu enters the same preview')
   }
   assert.deepEqual(errors,[])
   console.log('PASS',mobile?'mobile':'desktop','all four share combinations, actual B/S and amounts, exact exported PNG, shared menu path, reset choices, no workspace mutation')
   await p.close()
  }
 }finally{await b.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
