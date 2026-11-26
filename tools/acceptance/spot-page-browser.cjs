const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const path=require('node:path');
const fs=require('node:fs');
(async()=>{
 const {startAccounts}=await import('file://'+path.resolve('services/accounts/server.mjs'));
 const {server,origin}=await startAccounts({port:0,database:':memory:',production:false});
 const browser=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
 const metadata=[{tokens:[{index:0,name:'USDC'},{index:846,name:'SPYX',fullName:'Wrapped SP500 xStock'},{index:1,name:'BTC',fullName:'Bitcoin'}],universe:[{name:'@703',tokens:[846,0]},{name:'@10',tokens:[1,0]}]},[{coin:'@703',dayNtlVlm:'500'},{coin:'@10',dayNtlVlm:'100'}]];
 const native=[{universe:[{name:'BTC'},{name:'ETH'},{name:'SOL'},{name:'HYPE'}]},[{funding:'-0.001'},{},{},{}]];
 const setup=async(p,requests,subs)=>{
  await p.route('https://api.hyperliquid.xyz/info',async r=>{
   const q=r.request().postDataJSON();requests.push(q);let data;
   if(q.type==='spotMetaAndAssetCtxs')data=metadata;
   else if(q.type==='metaAndAssetCtxs')data=q.dex?[{universe:[{name:'xyz:SP500'}]},[{}]]:native;
   else if(q.type==='meta')data=native[0];
   else if(q.type==='candleSnapshot'){const iv={'1h':3600000,'4h':14400000,'1d':86400000,'1m':60000}[q.req.interval]||3600000;const t=Math.floor(q.req.endTime/iv)*iv;data=Array.from({length:30},(_,i)=>{const stamp=t-(29-i)*iv;return {s:q.req.coin,i:q.req.interval,t:stamp,T:stamp+iv-1,o:'720',h:'730',l:'710',c:'725',v:'1'}})}
   else if(q.type==='recentTrades')data=[];
   else throw Error('Unexpected '+JSON.stringify(q));
   await r.fulfill({json:data,headers:{'Access-Control-Allow-Origin':'*'}});
  });
  await p.routeWebSocket('wss://api.hyperliquid.xyz/ws',ws=>ws.onMessage(raw=>{const q=JSON.parse(raw);if(q.method==='subscribe'){subs.push(q.subscription);ws.send(JSON.stringify({channel:'subscriptionResponse',data:q}));if(q.subscription.type==='l2Book')ws.send(JSON.stringify({channel:'l2Book',data:{coin:q.subscription.coin,time:Date.now(),levels:[[{px:'724',sz:'2',n:1}],[{px:'726',sz:'2',n:1}]]}}));if(q.subscription.type==='trades')ws.send(JSON.stringify({channel:'trades',data:[{coin:q.subscription.coin,side:'B',px:'725',sz:'1',time:Date.now(),tid:1,hash:'0x123'}]}))}}));
 };
 try{
  for(const mobile of [false,true]){
   const p=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1440,height:900},isMobile:mobile,hasTouch:mobile}),requests=[],subs=[],errors=[];
   p.on('pageerror',e=>errors.push(e.message));await setup(p,requests,subs);
   await p.goto(origin+'/pro/');
   const pro=p.locator('.shared-market-picker');
   await pro.locator('input[type=search]').fill('SPYX');await p.waitForFunction(()=>document.querySelector('#market option[value="@703"]'));
   await p.locator('#market').selectOption('@703');
   assert.match(await p.locator('#market option:checked').innerText(),/SPYX\/USDC.*现货/);
   assert.equal(await p.locator('section[aria-labelledby=context-title]').isVisible(),false);
   await p.locator('#connect').click();await p.waitForFunction(()=>document.querySelector('#connection-status')?.dataset.state==='live');
   assert.ok(subs.some(s=>s.coin==='@703'&&s.type==='l2Book'));assert.ok(subs.some(s=>s.coin==='@703'&&s.type==='trades'));assert.ok(!subs.some(s=>s.coin==='@703'&&s.type==='activeAssetCtx'));
   await p.locator('#connect').click();await p.waitForFunction(()=>!document.querySelector('#market').disabled);
   await pro.locator('input[type=search]').fill('BTC');await pro.locator('select[aria-label="市场类型"]').selectOption('perp');await p.locator('#market').selectOption('BTC');assert.ok(await p.locator('section[aria-labelledby=context-title]').isVisible());
   console.log('PASS',mobile?'mobile':'desktop','professional spot market / derivative panels / perp restore');
   await p.route(origin+'/ai/**',async r=>{const u=new URL(r.request().url()),f=path.join('public',u.pathname==='\/ai\/'?'ai/index.html':u.pathname.slice(1));if(!fs.existsSync(f))return r.continue();await r.fulfill({body:fs.readFileSync(f),contentType:f.endsWith('.html')?'text/html; charset=utf-8':'application/javascript; charset=utf-8'})});await p.goto(origin+'/ai/');await p.locator('#source').selectOption('crypto');const ai=p.locator('.shared-market-picker');await ai.locator('input[type=search]').fill('SPYX');await p.waitForFunction(()=>document.querySelector('#coin option[value="@703"]'));await p.locator('#coin').selectOption('@703');await p.locator('#op').selectOption('range');await p.locator('#window').fill('10');await p.locator('#execute').click();await p.waitForFunction(()=>document.querySelector('#meta')?.textContent.includes('HYPERLIQUID:SPOT:@703:TRADE'));assert.ok(requests.some(q=>q.req?.coin==='@703'));console.log('PASS',mobile?'mobile':'desktop','AI research spot identity');
   await p.route(origin+'/alerts/?coin=%40703&period=1h',r=>r.fulfill({body:fs.readFileSync('public/alerts/index.html'),contentType:'text/html; charset=utf-8'}));await p.goto(origin+'/alerts/?coin=%40703&period=1h');const alerts=p.locator('.shared-market-picker');assert.equal(await p.locator('#coin').inputValue(),'@703');await alerts.locator('input[type=search]').fill('SPYX');await p.waitForFunction(()=>document.querySelector('.shared-market-picker select option[value="@703"]'));await alerts.locator('button').click();assert.equal(await p.locator('#coin').inputValue(),'@703');assert.ok(await p.locator('#create').isDisabled());console.log('PASS',mobile?'mobile':'desktop','alert selection / authorization unchanged');
   await p.goto(origin+'/v3/');await p.locator('#customTitle').click();await p.locator('#customEnabled').check();await p.locator('#customRule').fill(JSON.stringify({op:'gt',left:{kind:'close',period:'1h'},right:{kind:'constant',value:700}}));await p.locator('#coins').fill('@703');await p.locator('#run').click();await p.waitForFunction(()=>document.querySelector('#results article')?.textContent.includes('SPYX/USDC'));assert.match(await p.locator('#results article').innerText(),/符合/);assert.equal(await p.locator('#results article a').getAttribute('href'),'/#v3Market=%40703');
   await p.locator('#customRule').fill(JSON.stringify({op:'or',children:[{op:'gt',left:{kind:'close',period:'1h'},right:{kind:'constant',value:1}},{op:'lt',left:{kind:'funding',maxAge:300000},right:{kind:'constant',value:0}}]}));await p.locator('#run').click();await p.waitForFunction(()=>document.querySelector('#results article')?.textContent.includes('未知'));await p.locator('#results article button').click();assert.match(await p.locator('#evidence').innerText(),/not applicable to spot/);console.log('PASS',mobile?'mobile':'desktop','V3 spot scan / derivatives exclusion / link');
   assert.deepEqual(errors,[]);await p.close();
  }
 }finally{await browser.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e);process.exitCode=1})
