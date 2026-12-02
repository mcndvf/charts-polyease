const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const assert=require('node:assert/strict'),path=require('node:path');
(async()=>{
 const {startAccounts}=await import('file://'+path.resolve('services/accounts/server.mjs'));
 const {server,origin}=await startAccounts({port:0,database:':memory:',production:false});
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
 try{
  const context=await browser.newContext({viewport:{width:1500,height:1000}});
  const page=await context.newPage();const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error('PAGE ERROR',e.message)});page.on('console',m=>{if(m.type()==='error')console.error('CONSOLE ERROR',m.text().slice(0,300))});page.on('response',r=>{if(r.status()>=400&&r.url().startsWith(origin))console.error('HTTP',r.status(),new URL(r.url()).pathname)});page.setDefaultTimeout(15000);
  // Fresh guest profile, never the owner's logged-in browser or wallet.
  const fs=require('node:fs'),root=path.resolve('public');
  // Mirror production static hosting, with the real account service for APIs.
  await page.route(url=>url.origin===origin&&!url.pathname.startsWith('/account/')&&!url.pathname.startsWith('/gateway/'),async r=>{
   const pathname=new URL(r.request().url()).pathname;
   const file=path.resolve(root,'.'+pathname+(pathname.endsWith('/')?'index.html':''));
   if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile())return r.continue();
   const type=({'.mjs':'text/javascript','.js':'text/javascript','.html':'text/html','.css':'text/css','.svg':'image/svg+xml','.json':'application/json'})[path.extname(file)];
   let body=fs.readFileSync(file);
   if(pathname==='/vendor/klinecharts.min.js')body=Buffer.concat([body,Buffer.from(';window.__charts=new WeakMap();{const k=window.klinecharts;const init=k.init;k.init=function(el,...args){const c=init.call(this,el,...args);window.__charts.set(el,c);return c}}')]);
   await r.fulfill({status:200,body,...(type?{contentType:type}:{})});
  });
  await page.goto(origin+'/?preset=compare&app-lang=en');
  await page.waitForFunction(()=>document.querySelectorAll('#charts .pane').length===4);
  const saved=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('charts-v1')));
  assert.deepEqual((await saved()).panes.slice(0,4).map(x=>x.coin),['BTC','ETH','SOL','HYPE']);
  const ready=()=>page.waitForFunction(()=>[...document.querySelectorAll('#charts .pane .canvas')].every(el=>window.__charts?.get(el)?.getDataList().length>0),{},{timeout:18000});
  let live4=false;try{await ready();live4=true}catch{}
  console.log('four chart direct link, live data populated:',live4);
  await page.goto(origin+'/?preset=16-charts&app-lang=en');
  await page.locator('dialog.hub-ask[open] .modal-actions button.primary').click();
  await page.waitForFunction(()=>document.querySelectorAll('#charts .pane').length===16);
  const s=await saved();assert.equal(new Set(s.panes.slice(0,16).map(x=>x.coin+':'+x.period)).size,16);
  let live16=false;try{await ready();live16=true}catch{}
  console.log('16 chart direct link, all live data populated:',live16);
  if(live16)await page.locator('#view-chart').screenshot({path:process.env.CHARTS_EVIDENCE_SCREENSHOT||'/tmp/chats-ai-16-live.png'});
  await page.goto(origin+'/?preset=compare&app-lang=en');
  await page.locator('dialog.hub-ask[open] .modal-actions button:not(.primary)').click();
  await page.waitForFunction(()=>document.querySelectorAll('#charts .pane').length===16);
  assert.equal((await saved()).layout,16);console.log('existing workspace declined preset: preserved');
  await page.goto(origin+'/?app-lang=en#strategy-backtest');await page.locator('#view-research').waitFor({state:'visible'});console.log('strategy direct link: visible');
  await page.goto(origin+'/?app-lang=en#wallet-analysis');
  await page.locator('#account-hub[open][data-tab="overview"] .hub-preview input').waitFor({state:'visible'});
  assert.ok(await page.locator('#account-hub .hub-preview input').evaluate(el=>el===document.activeElement));
  const previewDetails=page.locator('#account-hub .hub-preview-details');if(await previewDetails.count())assert.ok(await previewDetails.evaluate(el=>el.open));
  await page.locator('#account-hub [role=tab][data-tab="trades"]').click();
  await page.locator('#account-hub[open][data-tab="trades"]').waitFor({state:'visible'});console.log('wallet direct link: focused read-only preview and reachable trades tab');
  assert.deepEqual(errors,[]);console.log('PASS browser entry and preserved workspace');
 }finally{await browser.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e.stack);process.exitCode=1});
