// Actual workspace and sharing UI; deterministic public research fixtures.
// No live Hyperliquid, account registrations, private wallets or trade orders.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict'),path=require('node:path');
(async()=>{
 const {startAccounts}=await import('file://'+path.resolve('services/accounts/server.mjs'));
 const {server,origin}=await startAccounts({port:0,database:':memory:',production:false});
 const b=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
 const addr='0x'+'a'.repeat(40),hour=3600000,end=Math.floor(Date.now()/hour)*hour;
 try{for(const mobile of [false,true]){
  const p=await b.newPage({viewport:mobile?{width:375,height:812}:{width:1440,height:900},isMobile:mobile,hasTouch:mobile,locale:'en-US'});p.setDefaultTimeout(25000);
  await p.route('**/vendor/klinecharts.min.js*',async r=>{const response=await r.fetch();await r.fulfill({response,body:(await response.text())+';window.__charts=new WeakMap();{const k=window.klinecharts;window.klinecharts={...k,init:(el,...args)=>{const c=k.init(el,...args);window.__charts.set(el,c);return c}}}'})});
  await p.route(/https:\/\/api(?:-ui)?\.hyperliquid\.xyz\/info$/,async r=>{
   const q=r.request().postDataJSON();
   if(q.type==='userFills'||q.type==='userFillsByTime')return r.fulfill({json:q.user===addr?[{coin:'BTC',side:'B',time:end-hour+2000,tid:123,px:'101',sz:'0.25',dir:'Open Long',startPosition:'0',closedPnl:'0',fee:'0.01',feeToken:'USDC',oid:123}]:[]});
   if(q.type==='subAccounts')return r.fulfill({json:[]});
   if(q.type==='clearinghouseState')return r.fulfill({json:{marginSummary:{accountValue:'1000',totalMarginUsed:'50'},withdrawable:'950',assetPositions:q.user===addr&&!q.dex?[{position:{coin:'BTC',szi:'1',entryPx:'100',positionValue:'110',unrealizedPnl:'10',returnOnEquity:'0.2',marginUsed:'50',leverage:{type:'cross',value:2}}}]:[]}});
   if(q.type==='spotClearinghouseState')return r.fulfill({json:{balances:[]}});
   if(q.type==='userAbstraction')return r.fulfill({json:'disabled'});
   if(q.type==='allMids')return r.fulfill({json:{BTC:'101'}});
   if(q.type==='perpDexs')return r.fulfill({json:[null]});
   if(q.type==='meta')return r.fulfill({json:{universe:[{name:'BTC',szDecimals:5}]}});
   if(q.type==='metaAndAssetCtxs')return r.fulfill({json:[{universe:q.dex?[]:[{name:'BTC',szDecimals:5}]},q.dex?[]:[{dayNtlVlm:'100',markPx:'101'}]]});
   if(q.type==='spotMetaAndAssetCtxs')return r.fulfill({json:[{tokens:[],universe:[]},[]]});
   if(q.type==='candleSnapshot'){const {coin,interval,endTime}=q.req,ms=({ '1h':hour,'1m':60000,'5m':300000,'15m':900000,'4h':4*hour,'1d':24*hour,'1w':168*hour})[interval]??hour,t0=Math.floor(endTime/ms)*ms-499*ms;return r.fulfill({json:Array.from({length:500},(_,i)=>({s:coin,i:interval,t:t0+i*ms,T:t0+(i+1)*ms-1,o:'100',h:'103',l:'98',c:'101',v:'10',n:5}))})}
   return r.fulfill({json:[]});
  });
  await p.routeWebSocket(/wss:\/\/api(?:-ui)?\.hyperliquid\.xyz\/ws/,ws=>ws.onMessage(()=>{}));
  await p.route(/https:\/\/api(?:-ui)?\.hyperliquid\.xyz\/exchange$/,r=>r.abort());
  await p.route('**/account/api/acquisition',r=>r.fulfill({json:{ok:true}}));
  await p.route(origin+'/?*',r=>r.fulfill({path:path.resolve('public/index.html'),contentType:'text/html'}));
  await p.route(origin+'/workspace.bundle.js?*',r=>r.fulfill({path:path.resolve('public/workspace.bundle.js'),contentType:'text/javascript'}));
  await p.goto(origin+'/?research_wallet='+addr+'&research_positions=BTC');
  await p.waitForFunction(()=>window.__charts?.get(document.querySelector('.pane.selected .canvas'))?.getDataList().length>0);
  await p.waitForFunction(()=>document.querySelector('.leader-fill-marker[data-share-value]'));
  const marker=await p.locator('.leader-fill-marker').first().evaluate(e=>({text:e.textContent,value:Number(e.dataset.shareValue)}));
  assert.equal(marker.value,25.25);
  await p.evaluate(()=>{window.__exported=[];const orig=CanvasRenderingContext2D.prototype.fillText;CanvasRenderingContext2D.prototype.fillText=function(s,...args){if(!this.canvas.isConnected)window.__exported.push(String(s));return orig.call(this,s,...args)}});
  if(mobile)await p.locator('#leader-account-mobile').tap();
  const positionShare=p.locator('.leader-account-row-top .share-trigger');
  await positionShare.waitFor({state:'visible'});
  if(mobile){const rect=await positionShare.boundingBox();assert.ok(rect.width>=44&&rect.height>=44,JSON.stringify(rect))}
  await positionShare[mobile?'tap':'click']();
  await p.locator('#chart-share-dialog').waitFor({state:'visible'});
  await p.waitForFunction(()=>document.querySelector('#chart-share-preview').naturalWidth>0);
  const caption=p.locator('#chart-share-text');
  assert.match(await caption.inputValue(),/Wallet research/);
  assert.match(await caption.inputValue(),/ROE \+20\.0%/);
  assert.ok(!(await caption.inputValue()).includes(addr));
  await p.locator('[data-trade-pnl-share=amount]').check();
  assert.match(await caption.inputValue(),/\+10 USDC/);
  await p.locator('#chart-share-cancel').click();
  if(mobile)await p.locator('#mobile-sidebar-close').tap();
  console.log('PASS leader position PNL share',mobile?'mobile':'desktop');
  const shareEntry=p.locator('.pane.selected .pane-share-x');
  const shareStyle=await shareEntry.evaluate(e=>{const r=e.getBoundingClientRect(),svg=e.querySelector('svg');return {width:r.width,height:r.height,path:svg.querySelector('path').getAttribute('d'),label:e.getAttribute('aria-label'),fill:getComputedStyle(svg).fill,compact:e.classList.contains('share-trigger-compact')}});
  assert.ok(shareStyle.compact&&shareStyle.label&&shareStyle.fill==='none');
  assert.equal(shareStyle.path,'M12 15V3m-5 5 5-5 5 5 M5 12v9h14v-9');
  if(mobile)assert.ok(shareStyle.width>=44&&shareStyle.height>=44,JSON.stringify(shareStyle));
  await shareEntry.click();
  await p.locator('#chart-share-dialog').waitFor({state:'visible'});
  assert.ok(await p.locator('#chart-share-markers').isEnabled());
  const before=await p.locator('#chart-share-preview').getAttribute('src');
  await p.locator('#chart-share-markers').check();
  await p.locator('#chart-share-amounts').check();
  const after=await p.locator('#chart-share-preview').getAttribute('src');
  assert.notEqual(before,after);
  const labels=await p.evaluate(()=>window.__exported);
  assert.ok(labels.includes(marker.text),JSON.stringify(labels));assert.ok(labels.some(x=>x.includes('$25.25')),JSON.stringify(labels));
  const link=new URL((await p.locator('#chart-share-text').inputValue()).split('\n').at(-1));assert.equal(link.searchParams.get('research_wallet'),addr);assert.equal(link.searchParams.get('share'),'leader');assert.equal(link.searchParams.get('coin'),'BTC');
  console.log('PASS public leader marker image, actual fixture amount and wallet link',mobile?'mobile':'desktop',marker);
  await p.goto(origin+'/?research_wallet='+addr+'&coin=BTC&period=1h&fill_time='+(end-hour+2000)+'&fill_tid=123#share-fill');
  await p.locator('#chart-share-dialog').waitFor({state:'visible',timeout:25000});
  assert.equal(await p.locator('#chart-share-markers').isChecked(),true);assert.equal(await p.locator('#chart-share-amounts').isChecked(),false);
  const fillLink=new URL((await p.locator('#chart-share-text').inputValue()).split('\n').at(-1));assert.equal(fillLink.searchParams.get('share'),'fill');assert.equal(fillLink.searchParams.get('fill_tid'),'123');assert.equal(fillLink.hash,'');
  console.log('PASS exact public fill opens share dialog with marker on, amount off',mobile?'mobile':'desktop');await p.close();
 }}finally{await b.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e.stack);process.exitCode=1});
