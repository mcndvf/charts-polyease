const walletChoice=require('./login-wallet-choice.cjs')
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const {privateKeyToAccount,generatePrivateKey}=await import('viem/accounts')
 const signer=privateKeyToAccount(generatePrivateKey()),master=signer.address.toLowerCase(),sub='0x'+'2'.repeat(40)
 const {startAccounts}=await import('file://'+path.resolve('services/accounts/server.mjs'))
 const {server,origin}=await startAccounts({port:0,database:':memory:',production:false})
 const browser=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
 try{
  for(const [width,height,mobile] of [[1440,900,false],[320,568,true],[390,844,true],[844,390,true],[1024,768,true]]){
   const page=await browser.newPage({locale:'en-US',viewport:{width,height},isMobile:mobile,hasTouch:mobile}),errors=[]
   let spotSocket
   page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(15000)
   await page.exposeFunction('signFixture',message=>signer.signMessage({message}))
   await page.addInitScript(({master})=>{window.SharedWorker=undefined;window.ethereum={request:async({method,params})=>method==='personal_sign'?window.signFixture(params[0]):['eth_accounts','eth_requestAccounts'].includes(method)?[master]:Promise.reject(Error(method))};window.addEventListener('eip6963:requestProvider',()=>window.dispatchEvent(new CustomEvent('eip6963:announceProvider',{detail:{info:{uuid:'fixture',name:'Fixture Wallet',rdns:'test.fixture'},provider:window.ethereum}})))},{master})
   const spot=(total='1751.56807184',hold='510.632089',available='1247.03736984')=>({balances:[{coin:'USDC',token:0,total,hold}],tokenToAvailableAfterMaintenance:[[0,available]]})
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
    if(q.type==='spotMetaAndAssetCtxs')return r.fulfill({json:[{tokens:[],universe:[]},[]]})
    if(q.type==='candleSnapshot'){const {coin,interval,endTime}=q.req,iv=({'1m':60000,'3m':180000,'5m':300000,'15m':900000,'30m':1800000,'1h':3600000,'4h':14400000,'1d':86400000})[interval]??3600000,t=Math.floor(endTime/iv)*iv;return r.fulfill({json:Array.from({length:500},(_,i)=>({s:coin,i:interval,t:t-(499-i)*iv,T:t-(498-i)*iv-1,o:'100',h:'102',l:'98',c:'101',v:'10'}))})}
    return r.fulfill({json:[]})
   })
   await page.routeWebSocket(/^wss:\/\/api(?:-ui)?\.hyperliquid\.xyz\/ws$/,ws=>ws.onMessage(raw=>{try{const q=JSON.parse(raw);if(q.method==='subscribe'&&q.subscription.type==='spotState'&&q.subscription.user===sub)spotSocket=ws}catch{}}))
   await page.route(origin+'/',async r=>{const response=await r.fetch();await r.fulfill({response,body:(await response.text()).replace('src="/app.js?v=workspace-source"','src="/workspace.bundle.js"')})})
   await page.goto(origin)
   await page.waitForFunction(()=>typeof document.querySelector('#connect')?.onclick==='function')
   const tap=loc=>loc[mobile?'tap':'click']()
   await tap(page.locator('#connect'));await tap((await walletChoice(page)))
   await tap(page.locator(await page.locator('#mobile-hub').isVisible()?'#mobile-hub':'#account-hub-open'))
   await tap(page.locator('#account-hub [data-tab=overview]'))
   await page.waitForFunction(()=>[...document.querySelectorAll('.hub-account')].some(e=>e.textContent.includes('Unified account')&&e.textContent.includes('$1,247.04'))).catch(async e=>{console.log('fixture diagnostic',await page.locator('#account-hub').innerText(),await page.locator('#connect').getAttribute('title'),errors);throw e})
   const card=page.locator('.hub-account').filter({hasText:'Unified account'})
   const summary=page.locator('.hub-main-summary')
   assert.match(await card.innerText(),/USDC total balance[\s$]+1,751\.57/)
   assert.match(await card.innerText(),/USDC available balance[\s$]+1,247\.04/)
   assert.match(await card.innerText(),/USDC held balance[\s$]+510\.63/)
   assert.doesNotMatch(await card.innerText(),/Main-market perpetual equity|Margin used|Withdrawable/)
   assert.match(await page.locator('.hub-overview-summary').first().innerText(),/Separate accounts: main-market perpetual equity 119.8/)
   assert.match(await summary.innerText(),/USDC total balance[\s$]+1,751\.57/)
   await page.waitForFunction(()=>document.querySelectorAll('.hub-position-row').length===4)
   const row=coin=>page.locator('.hub-position-row').filter({has:page.locator('.hub-position-market button').filter({hasText:coin})})
   const soxs=row('xyz:SOXS'),skhx=row('xyz:SKHX'),init=row('INIT'),eth=row('ETH')
   const val=(r,key)=>r.locator('[data-field="'+key+'"] .hub-position-number').innerText()
   assert.match(await soxs.innerText(),/Short · 1x/)
   assert.equal(await val(soxs,'size'),'6.4 SOXS')
   assert.equal(await val(soxs,'cost'),'407.14 USDC')
   assert.equal(await val(soxs,'entry'),'63.615')
   assert.equal(await val(skhx,'size'),'0.109 SKHX')
   assert.equal(await val(skhx,'cost'),'81.77 USDC')
   assert.equal(await val(soxs,'value'),'337.216 USDC')
   assert.equal(await val(soxs,'mark'),'52.69')
   assert.match(await soxs.locator('[data-field=pnl]').innerText(),/17.2%/)
   assert.equal(await val(soxs,'margin'),'504.34 USDC')
   assert.match(await soxs.locator('[data-field=margin]').innerText(),/Isolated/)
   assert.equal(await val(soxs,'funding'),'+0.05 USDC')
   assert.equal(await val(skhx,'funding'),'+0.42 USDC')
   assert.equal(await val(init,'funding'),'-0.06 USDC')
   assert.equal(await val(eth,'funding'),'–')
   assert.equal(await val(skhx,'liq'),'–')
   assert.equal(await val(soxs,'liq'),'125.23')
   assert.ok(await soxs.locator('[data-field=funding] .pos').isVisible())
   assert.ok(await init.locator('[data-field=funding] .neg').isVisible())
   assert.match(await page.locator('.hub-overview-summary').last().innerText(),/Open-position funding –/)
   assert.match(await page.locator('.hub-overview-summary').last().innerText(),/Total position margin/)
   assert.ok(await soxs.getByRole('button',{name:'Close',exact:true}).isVisible())
   assert.ok(await soxs.getByRole('button',{name:'TP/SL',exact:true}).isVisible())
   assert.ok(await soxs.locator('.hub-protection').isVisible())
   if(mobile){assert.equal(await soxs.evaluate(e=>getComputedStyle(e).display),'grid');assert.ok(await soxs.locator('[data-field=funding] .hub-mobile-field-label').isVisible())}
   else{assert.equal(await soxs.evaluate(e=>getComputedStyle(e).display),'table-row');assert.equal(await soxs.locator('[data-field=funding] .hub-mobile-field-label').isVisible(),false)}
   const cells=await page.evaluate(()=>{
    const row=document.querySelector('.hub-position-row[data-coin="xyz:SOXS"]');
    const rect=e=>{const b=e.getBoundingClientRect();return {x:b.x,y:b.y,w:b.width,h:b.height,display:getComputedStyle(e).display}}
    return {fields:[...row.querySelectorAll('td[data-field]')].map(rect),headers:[...row.closest('table').querySelectorAll('th')].slice(1,10).map(rect),row:rect(row)}
   })
   if(mobile){
    for(let i=0;i<9;i++){const f=cells.fields[i];assert.equal(f.display,'block');assert.ok(f.w>0&&f.h>0);if(i%3)assert.ok(f.x>cells.fields[i-1].x&&Math.abs(f.y-cells.fields[i-1].y)<1)}
    assert.ok(cells.fields[3].y>cells.fields[0].y)
   }else{
    for(let i=0;i<9;i++){const f=cells.fields[i],h=cells.headers[i];assert.equal(f.display,'table-cell');assert.ok(Math.abs(f.x-h.x)<1&&Math.abs(f.w-h.w)<1&&Math.abs(f.y-cells.row.y)<1,JSON.stringify({i,f,h,row:cells.row}));if(i)assert.ok(f.x>cells.fields[i-1].x)}
   }
   const geom=await card.evaluate(e=>({scroll:e.scrollWidth,client:e.clientWidth}));assert.ok(geom.scroll<=geom.client+1,JSON.stringify(geom))
   await page.screenshot({path:'/tmp/chats-position-overview-'+(mobile?'mobile':'desktop')+'-'+width+'.png'})
   assert.ok(spotSocket)
   spotSocket.send(JSON.stringify({channel:'spotState',data:{user:sub,spotState:spot('1751.65636184','510.640918','1247.12124484')}}))
   await page.waitForFunction(()=>document.querySelector('.hub-main-summary')?.textContent.includes('$1,247.12'))
   assert.match(await card.innerText(),/1,751\.66/)
   assert.match(await card.innerText(),/510\.64/)
   assert.match(await card.locator('.hub-balance-time').innerText(),/Balance updated at/)
   assert.deepEqual(errors,[])
   console.log('PASS',width,height,mobile?'mobile':'desktop','position funding, mark, ROE, margin, liquidation, responsive layout, balances and live spot update')
   await page.close()
  }
 }finally{await browser.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
