const walletChoice=require('./login-wallet-choice.cjs')
// Real relay, exact authorized browser origin, local build and isolated in-memory accounts.
// No production writes, mobile wallet approval, signature, or referral action.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict'),http=require('node:http'),path=require('node:path');
(async()=>{
 const {startAccounts}=await import('file://'+path.resolve('services/accounts/server.mjs'));
 const origin='https://chats.polyease.app';const {server}=await startAccounts({port:0,database:':memory:',production:true,publicOrigin:origin});
 const browser=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
 try{
 for(const [entry,mobile] of [['/',true],['/account/',false]]){
  const context=await browser.newContext({viewport:mobile?{width:390,height:844}:{width:1440,height:900},isMobile:mobile,hasTouch:mobile});const p=await context.newPage();const errors=[],relayErrors=[];let acknowledged=false;
  p.on('pageerror',e=>errors.push(e.message));p.on('websocket',ws=>{if(!/relay\.(walletconnect|reown)/.test(ws.url()))return;ws.on('framereceived',f=>{try{const d=JSON.parse(f.payload);if(d.error)relayErrors.push(d.error.code);if('result'in d)acknowledged=true}catch{}})});
  await p.route(origin+'/**',async r=>{const u=new URL(r.request().url());const result=await new Promise((resolve,reject)=>{const headers={...r.request().headers(),host:u.host,'x-charts-client-ip':'127.0.0.1'};delete headers['accept-encoding'];const q=http.request({hostname:'127.0.0.1',port:server.address().port,path:u.pathname+u.search,method:r.request().method(),headers},res=>{const chunks=[];res.on('data',c=>chunks.push(c));res.on('end',()=>resolve({status:res.statusCode,headers:Object.fromEntries(Object.entries(res.headers).filter(([k])=>!['transfer-encoding','connection'].includes(k))),body:Buffer.concat(chunks)}))});q.on('error',reject);q.end(r.request().postDataBuffer()||undefined)});await r.fulfill(result)});
  await p.route('https://api.hyperliquid.xyz/info',r=>{const q=r.request().postDataJSON();return r.fulfill({json:q.type==='meta'?{universe:[{name:'BTC'}]}:q.type==='spotMetaAndAssetCtxs'?[{tokens:[],universe:[]},[]]:[]})});await p.routeWebSocket('wss://api.hyperliquid.xyz/ws',ws=>ws.onMessage(()=>{}));
  await p.goto(origin+entry,{waitUntil:'domcontentloaded'});assert.equal(await p.evaluate(async()=>!!(await(await fetch('/account/api/wallet-config')).json()).walletConnectProjectId),true);
  if(entry==='/'){await p.locator('#connect').click();await (await walletChoice(p)).click({timeout:15000})}else{await p.locator('#wallet-choice').selectOption('walletconnect');await p.locator('#wallet-sign-in').click()}
  const dialog=p.locator('#walletconnect-dialog');await dialog.waitFor({timeout:20000});await dialog.locator('a[href^="wc:"]').waitFor({timeout:20000});await dialog.locator('img:not([hidden])').waitFor({timeout:10000});assert.equal(await dialog.locator('img').evaluate(img=>img.complete&&img.naturalWidth>0),true);assert.ok(acknowledged);assert.deepEqual(relayErrors,[]);assert.deepEqual(errors,[]);
  await dialog.locator('button').last().click();await dialog.waitFor({state:'detached'});assert.equal(await p.evaluate(async()=> (await fetch('/account/api/session')).status),401);console.log('PASS',entry,mobile?'mobile':'desktop','real relay acknowledged, real QR rendered, cancelled without login');await context.close();
 }
 }finally{await browser.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e.stack);process.exitCode=1});
