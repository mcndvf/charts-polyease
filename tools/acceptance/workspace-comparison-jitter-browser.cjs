const {chromium,webkit}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const {startAccounts}=await import('file://'+path.resolve('services/accounts/server.mjs')),{server,origin}=await startAccounts({port:0,database:':memory:',production:false})
 const safari=process.env.BROWSER==='webkit',desktop=process.env.DESKTOP==='1',b=await (safari?webkit:chromium).launch(safari?{headless:true}:{executablePath:process.env.CHROME_EXECUTABLE||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
 try{
 const p=await b.newPage({viewport:desktop?{width:1440,height:900}:{width:390,height:844},isMobile:!desktop,hasTouch:!desktop,deviceScaleFactor:desktop?1:2}),errors=[]
 p.setDefaultTimeout(12000);p.on('pageerror',e=>{errors.push(e.message);console.log('PAGE ERROR',e.message)})
 const coins=['BTC','ETH','SOL','HYPE','BNB','DOGE','XRP','ADA','AVAX','LINK','SUI'],ms=3600000,start=Math.floor(Date.now()/ms)*ms-499*ms
 const price=(coin,i)=>{const n=coins.indexOf(coin);return (n===0?56000:n===1?1900:100)*(1+.1*Math.sin(i/17+n)+.04*Math.cos(i/4+n)+i*.0003)}
 await p.route('https://api.hyperliquid.xyz/info',async r=>{const q=r.request().postDataJSON();if(q.type==='meta')return r.fulfill({json:{universe:coins.map(name=>({name}))}});if(q.type==='spotMetaAndAssetCtxs')return r.fulfill({json:[{tokens:[{index:0,name:'USDC'},{index:1,name:'BTC'}],universe:[{name:'@10',tokens:[1,0]}]},[{coin:'@10',dayNtlVlm:'100'}]]});if(q.type==='metaAndAssetCtxs')return r.fulfill({json:[{universe:q.dex?[]:coins.map(name=>({name}))},q.dex?[]:coins.map(()=>({dayNtlVlm:'10'}))]});if(q.type==='recentTrades')return r.fulfill({json:[]});const req=q.req,iv={'1h':ms,'4h':4*ms,'1m':60000}[req.interval]??ms,t0=Math.floor(req.endTime/iv)*iv-499*iv;return r.fulfill({json:Array.from({length:500},(_,i)=>({s:req.coin,i:req.interval,t:t0+i*iv,T:t0+(i+1)*iv-1,o:String(price(req.coin,i)*.999),h:String(price(req.coin,i)*1.002),l:String(price(req.coin,i)*.998),c:String(price(req.coin,i)),v:'10'})).filter((_,i)=>!(req.coin==='ETH'&&i===470))})})
 await p.routeWebSocket('wss://api.hyperliquid.xyz/ws',ws=>ws.onMessage(()=>{}))
 await p.route('**/vendor/klinecharts.min.js*',async r=>{const res=await r.fetch();await r.fulfill({response:res,body:(await res.text())+';window.__charts=new WeakMap();{const k=window.klinecharts;window.klinecharts={...k,init:(el,...args)=>{const c=k.init(el,...args);window.__charts.set(el,c);return c}}}'})})
 const tap=async l=>l[desktop?'click':'tap'](),saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('charts-v1'))),chart=()=>p.evaluate(()=>{const c=window.__charts.get(document.querySelector('#charts .pane.selected .canvas')),ind=[...c.getIndicatorByPaneId('candle_pane').values()].filter(x=>x.name.startsWith('PE_COMPARE_'));return {range:c.getVisibleRange(),rows:c.getDataList(),ind:ind.map(x=>({name:x.name,result:x.result,visible:x.visible,extendData:x.extendData,styles:x.styles})),ticks:c.getDrawPaneById('candle_pane').getAxisComponent().getTicks()}})
 const ready=()=>p.waitForFunction(()=>window.__charts.get(document.querySelector('#charts .pane.selected .canvas'))?.getDataList().length===500)
 const add=()=>tap(p.locator('.pane.selected .pane-compare-add')),apply=()=>tap(p.locator('#confirm')),chip=coin=>p.locator('.pane.selected .compare-chip[data-coin="'+coin+'"]')
 const waitGroup=async n=>p.waitForFunction(n=>{const c=window.__charts.get(document.querySelector('#charts .pane.selected .canvas')),xs=[...(c?.getIndicatorByPaneId('candle_pane')?.values()??[])].filter(x=>x.name.startsWith('PE_COMPARE_'));return xs.length===n&&xs.every(x=>x.extendData?.anchorPrices&&x.result?.length===500&&x.result.some(y=>Number.isFinite(y.value)))},n)
 await p.goto(origin);if(desktop)await tap(p.locator('#welcome-connect'));await ready();await p.waitForFunction(()=>document.querySelector('#symbol option[value=SUI]'))

 await add();await p.getByRole('searchbox',{name:'搜索币种'}).fill('ETH');await p.locator('[data-compare-coin="ETH"]').check();await apply();await waitGroup(1);
 await p.locator('#layout').selectOption('4');await p.locator('#layout-view').selectOption('fit');await waitGroup(1);
 await p.mouse.move(10,10);console.log('4 panes loaded');
 const measurements=await p.evaluate(async()=>{
 const el=document.querySelector('#charts .pane .canvas'),c=window.__charts.get(el);
 const result=[];
 for(const width of [495,525,555,585,615,630,633,636,660]){
 // Directly simulate a range of narrow chart sizes, as in resized layouts.
 el.style.flex='none';el.style.width=width+'px';c.resize();
 const samples=[];
 await new Promise(resolve=>{let count=0;function sample(){const range=c.getVisibleRange(),a=c.getIndicatorByPaneId('candle_pane','PE_COMPARE_0_0')?.extendData?.anchorPrices?.timestamp,plot=c.getDom('candle_pane','main').clientWidth; samples.push([range.from,range.to,a,plot]);if(++count<8)requestAnimationFrame(sample);else resolve()}requestAnimationFrame(sample)});
 const tail=samples.slice(-4),unique=new Set(tail.map(JSON.stringify));if(unique.size>1)result.push({width,tail});
 }
 return result;
 });
 console.log(JSON.stringify(measurements));assert.deepEqual(measurements,[]);
 const axes=await p.evaluate(()=>[...document.querySelectorAll('#charts .pane .canvas')].map(el=>window.__charts.get(el).getStyles().yAxis.size));assert.deepEqual(axes,[96,'auto','auto','auto']);
 await p.evaluate(()=>{const el=document.querySelector('#charts .pane .canvas');el.style.flex='';el.style.width='';window.__charts.get(el).resize()});
 await p.locator('#layout').selectOption('1');await waitGroup(1);
 assert.equal(await p.evaluate(()=>window.__charts.get(document.querySelector('#charts .pane .canvas')).getStyles().yAxis.size),96);
 await tap(chip('ETH'));await tap(p.getByRole('button',{name:'移除比较市场',exact:true}));
 assert.equal(await p.evaluate(()=>window.__charts.get(document.querySelector('#charts .pane .canvas')).getStyles().yAxis.size),'auto');
 assert.deepEqual(errors,[]);
 console.log('PASS stable comparison base, visible range and plot width in 4 panes, including 633px reproducer; peer and ordinary axes unchanged');
 }finally{await b.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
