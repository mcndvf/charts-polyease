const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const {startAccounts}=await import('file://'+path.resolve('services/accounts/server.mjs')), {server,origin}=await startAccounts({port:0,database:':memory:',production:false})
 const b=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
 try{
 const p=await b.newPage({viewport:{width:1440,height:900},locale:'zh-CN'}),errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(10000)
 const hlReads=[];const prices=[100,106,103,100,110,108,99,105,102,111],base=Math.floor(Date.now()/3600000)*3600000
 await p.route(/https:\/\/api(?:-ui)?\.hyperliquid\.xyz\/info$/,async r=>{const q=r.request().postDataJSON();hlReads.push(q.type);if(q.type==='meta')return r.fulfill({json:{universe:[{name:'BTC'},{name:'ETH'},{name:'SOL'}]}});if(q.type==='spotMetaAndAssetCtxs')return r.fulfill({json:[{tokens:[{index:0,name:'USDC'},{index:1,name:'BTC'}],universe:[{name:'@10',tokens:[1,0]}]},[{coin:'@10',dayNtlVlm:'100'}]]});if(q.type==='metaAndAssetCtxs'){const universe=q.dex?[]:[{name:'BTC'},{name:'ETH'},{name:'SOL'}];return r.fulfill({json:[{universe},universe.map(()=>({dayNtlVlm:'100'}))]})};if(q.type==='allMids')return r.fulfill({json:{BTC:'600',ETH:'600',SOL:'600'}});if(q.type==='recentTrades')return r.fulfill({json:prices.map((px,i)=>({coin:q.coin??'BTC',tid:i+1,time:base+i*1000+1000,px:String(px),sz:String(i+1),side:i%2?'A':'B'}))});if(q.type==='perpDexs')return r.fulfill({json:[null]});if(q.type!=='candleSnapshot')return r.fulfill({json:[]});const req=q.req,ms={'1h':3600000,'1m':60000,'5m':300000,'15m':900000,'4h':14400000,'1d':86400000,'1w':604800000}[req.interval],start=Math.floor(req.endTime/ms)*ms-499*ms;return r.fulfill({json:Array.from({length:500},(_,i)=>({s:req.coin,i:req.interval,t:start+i*ms,T:start+(i+1)*ms-1,o:String(100+i),h:String(104+i),l:String(98+i),c:String(102+i),v:'10'}))})})
 await p.routeWebSocket(/wss:\/\/api(?:-ui)?\.hyperliquid\.xyz\/ws/,ws=>ws.onMessage(()=>{}))
 await p.route('**/vendor/klinecharts.min.js*',async r=>{const res=await r.fetch();await r.fulfill({response:res,body:(await res.text())+';window.__charts=new WeakMap();{const k=window.klinecharts;window.klinecharts={...k,init:(el,...args)=>{const c=k.init(el,...args);window.__charts.set(el,c);return c}}}'})})
 await p.route('**/observed-view.mjs',async r=>{const res=await r.fetch();await r.fulfill({response:res,body:(await res.text())+'\nconst originalResize=ObservedView.prototype.resize;ObservedView.prototype.resize=function(){window.__observed??=new WeakMap();window.__observed.set(this.root,this);return originalResize.call(this)};'})})


 const context=p.context(),url='https://x.com/intent/tweet?*',click=()=>p.locator('.pane.selected .pane-share-x').click(),dialog=p.locator('#chart-share-dialog');
 await context.grantPermissions(['clipboard-read','clipboard-write'],{origin});
 await context.route(url,r=>r.fulfill({contentType:'text/html',body:'<html><body><textarea></textarea></body></html>'}));
 await p.addInitScript(()=>{window.__nativeCalls=0;Object.defineProperty(navigator,'canShare',{configurable:true,value:()=>true});Object.defineProperty(navigator,'share',{configurable:true,value:async()=>{window.__nativeCalls++}})});
 await p.route(origin+'/',r=>r.fulfill({path:path.resolve('public/index.html'),contentType:'text/html'}))
 await p.route(origin+'/workspace.bundle.js?*',r=>r.fulfill({path:path.resolve('public/workspace.bundle.js'),contentType:'text/javascript'}))
 await p.goto(origin);if(await p.locator('#welcome-connect').isVisible()&&await p.locator('#welcome-connect').isEnabled())await p.locator('#welcome-connect').click();
 await p.waitForFunction(()=>window.__charts?.get(document.querySelector('#charts .pane.selected .canvas'))?.getDataList().length===500);
 await p.locator('#symbol').selectOption('ETH');
 await p.waitForFunction(()=>window.__charts?.get(document.querySelector('#charts .pane.selected .canvas'))?.getDataList().length===500);
 const cancel=p.locator('#chart-share-cancel'),linkButton=p.locator('#chart-share-link'),copyImage=p.locator('#chart-share-copy'),openX=p.locator('#chart-share-open'),status=p.locator('#chart-share-status');
 const upstream=()=>p.evaluate(()=>performance.getEntriesByType('resource').filter(e=>/hyperliquid\.xyz/.test(e.name)).length);
 const initial=await p.evaluate(async()=>{await navigator.clipboard.writeText('unchanged');return navigator.clipboard.readText()});
 const before=await upstream(),readsBefore=hlReads.length;
 await click();await dialog.waitFor({state:'visible'});await p.waitForFunction(()=>document.querySelector('#chart-share-preview').naturalWidth>0);
 // Opening the dialog performs no action: every share action is an explicit, separate control.
 assert.match(await p.locator('#chart-share-instructions').innerText(),/⌘V.*Ctrl\+V/);
 for(const control of [linkButton,copyImage,p.locator('#chart-share-save'),openX,p.locator('#chart-share-native'),cancel])assert.ok(await control.isVisible());
 assert.equal(await p.locator('#chart-share-title').innerText(),'分享');
 assert.equal(await p.locator('#chart-share-markers').isChecked(),false);assert.equal(await p.locator('#chart-share-amounts').isChecked(),false);
 assert.equal(context.pages().length,1);assert.equal(await p.evaluate(()=>navigator.clipboard.readText()),initial);assert.equal(await p.evaluate(()=>window.__nativeCalls),0);
 await cancel.click();assert.equal(await dialog.isVisible(),false);assert.equal(context.pages().length,1);
 assert.equal(await p.evaluate(()=>navigator.clipboard.readText()),initial);
 await click();await dialog.waitFor({state:'visible'});await p.waitForFunction(()=>document.querySelector('#chart-share-preview').naturalWidth>0);
 await linkButton.click();await p.waitForFunction(()=>document.querySelector('#chart-share-status').textContent==='已复制');
 const shared=new URL(await p.evaluate(()=>navigator.clipboard.readText()));
 assert.equal(shared.origin,'https://chats.polyease.app');assert.equal(shared.searchParams.get('share'),'chart');assert.equal(shared.searchParams.get('coin'),'ETH');assert.equal(shared.searchParams.get('app-lang'),'zh-Hans');
 assert.ok(shared.searchParams.get('period'));assert.ok((await p.locator('#chart-share-text').inputValue()).includes(shared.href));
 await copyImage.click();await p.waitForFunction(()=>document.querySelector('#chart-share-status').textContent==='已复制');assert.equal(context.pages().length,1);
 const image=await p.evaluate(async()=>{const items=await navigator.clipboard.read();const item=items.find(i=>i.types.includes('image/png'));if(!item)return null;const blob=await item.getType('image/png'),bitmap=await createImageBitmap(blob);return {size:blob.size,width:bitmap.width,height:bitmap.height,type:blob.type}});
 assert.ok(image?.size>1000&&image.width>400&&image.height>100&&image.type==='image/png',JSON.stringify(image));
 await p.locator('#chart-share-text').fill('ETH / USD analysis\nhttps://chats.polyease.app');
 const [popup]=await Promise.all([p.waitForEvent('popup'),openX.click()]);
 await popup.waitForURL(url);const intent=new URL(popup.url());
 assert.equal(intent.origin,'https://x.com');assert.equal(intent.searchParams.get('text'),'ETH / USD analysis\nhttps://chats.polyease.app');
 assert.equal(await popup.evaluate(()=>window.opener===null),true);assert.equal(await p.evaluate(()=>window.__nativeCalls),0);
 await popup.close();await p.bringToFront();
 await p.locator('#chart-share-native').click();await dialog.waitFor({state:'hidden'});assert.equal(await p.evaluate(()=>window.__nativeCalls),1);
 console.log('PASS explicit separate actions: copy link (typed share URL, locale), copy PNG, X intent with edited text and no opener, system share only on request',JSON.stringify(image));
 // Clipboard unavailable: failures are reported, the link is offered for manual copy and the file remains downloadable.
 await p.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:undefined,configurable:true}));
 await click();await dialog.waitFor({state:'visible'});await p.waitForFunction(()=>document.querySelector('#chart-share-preview').naturalWidth>0);
 await copyImage.click();await p.waitForFunction(()=>/复制失败/.test(document.querySelector('#chart-share-status').textContent));
 await linkButton.click();await p.locator('#chart-share-link-value').waitFor({state:'visible'});
 assert.equal(new URL(await p.locator('#chart-share-link-value').inputValue()).searchParams.get('share'),'chart');assert.match(await status.innerText(),/手动复制/);
 assert.ok(new URL(await openX.getAttribute('href')).searchParams.get('text').includes('ETH'));
 const [download]=await Promise.all([p.waitForEvent('download'),p.locator('#chart-share-save').click()]);assert.equal(await download.failure(),null);
 await p.locator('#chart-share-dialog button[value=cancel]').click();
 const extra=hlReads.slice(readsBefore);console.log('Background HL request types during sharing',JSON.stringify(extra));assert.ok(!extra.some(x=>['candleSnapshot','userFills','userFillsByTime'].includes(x)),'sharing must not request additional chart history or fills');
 assert.deepEqual(errors,[]);console.log('PASS clipboard unavailable fallbacks, no extra upstream requests; no JS errors');
 }finally{await b.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
