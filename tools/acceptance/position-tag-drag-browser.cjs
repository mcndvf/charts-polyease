const walletChoice=require('./login-wallet-choice.cjs')
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const {privateKeyToAccount,generatePrivateKey}=await import('viem/accounts'),signer=privateKeyToAccount(generatePrivateKey()),master=signer.address.toLowerCase(),sub='0x'+'2'.repeat(40),other='0x'+'3'.repeat(40)
 const {startAccounts}=await import('file://'+path.resolve('services/accounts/server.mjs')),{server,origin}=await startAccounts({port:0,database:':memory:',production:false})
 const b=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
 const hour=3600000,end=Math.floor(Date.now()/hour)*hour
 const fill=(coin,side,time,tid,px='101')=>({coin,side,time,tid,px,sz:'0.25',dir:side==='B'?'Open Long':'Close Long',closedPnl:'1.25',fee:'0.02',feeToken:'USDC'})
 try{
  for(const [mobile,primaryDown] of [[false,false],[true,false]]){
   const p=await b.newPage({locale:'en-US',viewport:mobile?{width:390,height:844}:{width:1440,height:900},isMobile:mobile,hasTouch:mobile}),errors=[],calls=[],orders=[];let reduced=false,primaryCalls=0,backupWS=0,primaryWS=0,stream
   p.setDefaultTimeout(15000);p.on('pageerror',e=>{errors.push(e.message);console.log('PAGE ERROR',e.stack)})
   await p.exposeFunction('signFixture',message=>signer.signMessage({message}))
   await p.addInitScript(({master,agentKey})=>{sessionStorage.setItem('charts.exchange.agent.v1',JSON.stringify({master,key:agentKey,expiresAt:Date.now()+3600000}));window.ethereum={request:async({method,params})=>{if(method==='personal_sign')return window.signFixture(params[0]);if(['eth_accounts','eth_requestAccounts'].includes(method))return [master];throw Error('unexpected wallet method '+method)}}},{master,agentKey:generatePrivateKey()})
   const respond=async r=>{
    const q=r.request().postDataJSON();calls.push(q)
    if(q.type==='activeAssetData'){const max=reduced?['0','0']:q.user===sub?['2','2']:['1','0.4'];return r.fulfill({json:{user:q.user,coin:q.coin,markPx:'100',leverage:{type:'cross',value:5},maxTradeSzs:max,availableToTrade:reduced?['0','0']:['100','100']}})}
    if(q.type==='allMids')return r.fulfill({json:{BTC:'100',ETH:'100'}})
    if(q.type==='maxBuilderFee')return r.fulfill({json:0})
    if(q.type==='clearinghouseState'){
     const pos=(coin,szi,pnl)=>({position:{coin,szi,entryPx:'100',unrealizedPnl:pnl}})
     return r.fulfill({json:{assetPositions:q.user===master?(q.dex?[]:[pos('BTC','-72','-0.1159')]):q.user===sub?(q.dex?[pos('xyz:NVDA','0.109','3.1355')]:[pos('ETH','6.4','32.6528'),pos('BTC','1','2.5')]):[]}})
    }
    if(q.type==='spotClearinghouseState')return r.fulfill({json:{balances:[]}})
    if(q.type==='subAccounts')return r.fulfill({body:'null',contentType:'application/json'})
    if(q.type==='userFills'||q.type==='userFillsByTime')return r.fulfill({json:q.user===master?[fill('BTC','B',end-3*hour+20,1)]:q.user===sub?[fill('BTC','A',end-2*hour+40,1,'102'),fill('BTC','A',end-2*hour+100,2,'103'),fill('xyz:NVDA','B',end-hour+100,3,'149')]:[]})
    const universe=(q.dex?['xyz:NVDA']:['BTC','ETH']).map(name=>({name,szDecimals:2,maxLeverage:20}))
    if(q.type==='meta')return r.fulfill({json:{universe}})
    if(q.type==='spotMetaAndAssetCtxs')return r.fulfill({json:[{tokens:[{index:0,name:'USDC'},{index:1,name:'BTC'}],universe:[{name:'@10',tokens:[1,0]}]},[{coin:'@10',dayNtlVlm:'100'}]]});if(q.type==='metaAndAssetCtxs')return r.fulfill({json:[{universe},universe.map(()=>({dayNtlVlm:'100'}))]})
    if(q.type==='candleSnapshot'){const {coin,interval,endTime}=q.req,iv=({'1m':60000,'3m':180000,'5m':300000,'15m':900000,'30m':1800000,'1h':hour,'2h':2*hour,'4h':4*hour,'1d':24*hour})[interval]??hour,t0=Math.floor(endTime/iv)*iv-499*iv,px=coin==='xyz:NVDA'?149:101;return r.fulfill({json:Array.from({length:500},(_,i)=>({s:coin,i:interval,t:t0+i*iv,T:t0+(i+1)*iv-1,o:String(px+Math.sin(i/9)),h:String(px+3+Math.sin(i/9)),l:String(px-3+Math.sin(i/9)),c:String(px+Math.sin(i/9)+Math.cos(i/7)),v:String(10+i%70)}))})}
    return r.fulfill({json:[]})
   }
   await p.route('https://api.hyperliquid.xyz/info',r=>{primaryCalls++;return primaryDown?r.fulfill({status:503,body:'unavailable'}):respond(r)})
   await p.route('https://api-ui.hyperliquid.xyz/info',respond)
   // All order requests are intercepted, never sent to a real exchange.
   await p.route('https://api.hyperliquid.xyz/exchange',async r=>{orders.push(r.request().postDataJSON());return r.fulfill({json:{status:'ok',response:{type:'order',data:{statuses:[{filled:{totalSz:'0.5',avgPx:'100',oid:123}}]}}}})})
   await p.routeWebSocket('wss://api.hyperliquid.xyz/ws',ws=>{primaryWS++;stream=ws;ws.onMessage(raw=>{const q=JSON.parse(raw);if(q.method==='subscribe'&&q.subscription.type==='allMids')ws.send(JSON.stringify({channel:'allMids',data:{mids:{BTC:'102',ETH:'101'}}}))})})
   await p.routeWebSocket('wss://api-ui.hyperliquid.xyz/ws',ws=>{backupWS++;stream=ws;ws.onMessage(raw=>{const q=JSON.parse(raw);if(q.method==='subscribe'&&q.subscription.type==='allMids')ws.send(JSON.stringify({channel:'allMids',data:{mids:{BTC:'102',ETH:'101','xyz:NVDA':'149'}}}))})})
   const tap=loc=>loc[mobile?'tap':'click']()
   await p.route('**/vendor/klinecharts.min.js*',async r=>{const res=await r.fetch();const body=await res.text();await r.fulfill({response:res,body:body+';window.__charts=new WeakMap();{const k=window.klinecharts;window.klinecharts={...k,init:(el,...args)=>{const c=k.init(el,...args);window.__charts.set(el,c);return c}}}'})})
   await p.goto(origin)
   await tap(p.locator('#connect'));await tap((await walletChoice(p)));
   await p.waitForFunction(()=>document.querySelectorAll('#position-watch-list .position-watch-row').length===1);
   await p.waitForFunction(()=>!document.querySelector('.pane.selected .quick-buy').disabled);
   const tag=p.locator('.pane.selected .position-tag'),grip=tag.locator('.pt-grip');
   await tag.waitFor({state:'visible'});
   const sample=()=>p.evaluate(()=>{const canvas=document.querySelector('.pane.selected .canvas'),chart=window.__charts.get(canvas),b=canvas.querySelector('.position-tag'),r=b.getBoundingClientRect(),plot=chart.getDom('candle_pane','main').getBoundingClientRect(),m=chart.getVisibleRange();return {x:r.x,y:r.y,w:r.width,h:r.height,px:plot.x,py:plot.y,pw:plot.width,ph:plot.height,from:m.from,to:m.to,offset:chart.getOffsetRightDistance(),manual:b.classList.contains('pt-manual')}})
   const drag=async(x,y,tx,ty)=>{
    if(mobile){const cdp=await p.context().newCDPSession(p);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});for(let i=1;i<=8;i++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+(tx-x)*i/8,y:y+(ty-y)*i/8}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach()}
    else{await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(tx,ty,{steps:8});await p.mouse.up()}
   }
   await p.waitForTimeout(900);const first=await sample(),g=await grip.boundingBox();assert.ok(first.pw>first.w&&first.ph>first.h,JSON.stringify(first))
   await drag(g.x+g.width/2,g.y+g.height/2,first.px+20,first.py+first.ph*.8);
   await p.waitForFunction(()=>document.querySelector('.pane.selected .position-tag').classList.contains('pt-manual'));
   const moved=await sample();assert.ok(Math.abs(moved.x-first.x)>20||Math.abs(moved.y-first.y)>20,JSON.stringify({first,moved}));assert.deepEqual([moved.to,moved.offset],[first.to,first.offset]);assert.equal(await p.locator('#account-hub').isVisible(),false);
   assert.ok(moved.x>=moved.px&&moved.y>=moved.py&&moved.x+moved.w<=moved.px+moved.pw+1&&moved.y+moved.h<=moved.py+moved.ph+1,JSON.stringify(moved))
   const beforePnl=await tag.locator('.pt-pnl b').innerText();
   const latest=await p.evaluate(()=>window.__charts.get(document.querySelector('.pane.selected .canvas')).getDataList().at(-1));
   stream.send(JSON.stringify({channel:'candle',data:{s:'BTC',i:'1h',t:latest.timestamp,T:latest.timestamp+hour-1,o:String(latest.open),h:'110',l:'90',c:'104',v:'100'}}));
   await p.waitForFunction(before=>document.querySelector('.pane.selected .position-tag .pt-pnl b')?.textContent!==before,beforePnl);
   const later=await sample();assert.ok(Math.abs(later.x-moved.x)<5&&Math.abs(later.y-moved.y)<5,JSON.stringify({moved,later}));
   const g2=await grip.boundingBox();await drag(g2.x+g2.width/2,g2.y+g2.height/2,Math.max(1,moved.px-30),Math.max(1,moved.py-30));const clamped=await sample();assert.ok(clamped.x>=clamped.px&&clamped.y>=clamped.py&&clamped.x+clamped.w<=clamped.px+clamped.pw+1&&clamped.y+clamped.h<=clamped.py+clamped.ph+1,JSON.stringify(clamped));
   if(mobile){await p.setViewportSize({width:430,height:932});await p.waitForTimeout(300);const resized=await sample();assert.ok(resized.manual&&resized.x>=resized.px&&resized.y>=resized.py&&resized.x+resized.w<=resized.px+resized.pw+1&&resized.y+resized.h<=resized.py+resized.ph+1,JSON.stringify(resized))}
   await tap(tag.locator('.pt-manage'));await p.locator('#account-hub').waitFor({state:'visible'});assert.equal(orders.length,0);assert.deepEqual(errors,[]);
   console.log('PASS',mobile?'touch':'mouse','move, chart range unchanged, placement retained, clamped, manage opens, no order');
   await p.close()
  }
 }finally{await b.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
