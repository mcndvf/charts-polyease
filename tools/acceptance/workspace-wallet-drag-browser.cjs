const walletChoice=require('./login-wallet-choice.cjs')
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const {privateKeyToAccount,generatePrivateKey}=await import('viem/accounts'),signer=privateKeyToAccount(generatePrivateKey()),master=signer.address.toLowerCase(),sub='0x'+'2'.repeat(40),other='0x'+'3'.repeat(40)
 const {startAccounts}=await import('file://'+path.resolve('services/accounts/server.mjs')),{server,origin}=await startAccounts({port:0,database:':memory:',production:false})
 const b=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
 const hour=3600000,end=Math.floor(Date.now()/hour)*hour
 const fill=(coin,side,time,tid,px='101')=>({coin,side,time,tid,px,sz:'0.25',dir:side==='B'?'Open Long':'Close Long',closedPnl:'1.25',fee:'0.02',feeToken:'USDC'})
 try{
  for(const mobile of [false]){
   const p=await b.newPage({viewport:mobile?{width:390,height:844}:{width:1440,height:900},isMobile:mobile,hasTouch:mobile}),errors=[],calls=[]
   p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.message))
   await p.exposeFunction('signFixture',message=>signer.signMessage({message}))
   await p.addInitScript(({master})=>{window.ethereum={request:async({method,params})=>{if(method==='personal_sign')return window.signFixture(params[0]);if(['eth_accounts','eth_requestAccounts'].includes(method))return [master];throw Error('unexpected wallet method '+method)}}},{master})
   await p.route('https://api.hyperliquid.xyz/info',async r=>{
    const q=r.request().postDataJSON();calls.push(q)
    if(q.type==='clearinghouseState')return r.fulfill({json:{assetPositions:q.dex?[]:[{position:{coin:'BTC',szi:'-72',entryPx:'100'}}]}})
    if(q.type==='spotClearinghouseState')return r.fulfill({json:{balances:[]}})
    if(q.type==='subAccounts')return r.fulfill({json:[{master,subAccountUser:sub,name:'Swing desk'},{master:other,subAccountUser:other,name:'Not owned'}]})
    if(q.type==='userFills'||q.type==='userFillsByTime')return r.fulfill({json:q.user===master?[fill('BTC','B',end-3*hour+20,1)]:q.user===sub?[fill('BTC','A',end-2*hour+40,1,'102'),fill('BTC','A',end-2*hour+100,2,'103'),fill('xyz:NVDA','B',end-hour+100,3,'149')]:[]})
    const universe=(q.dex?['xyz:NVDA']:['BTC','ETH']).map(name=>({name}))
    if(q.type==='meta')return r.fulfill({json:{universe}})
    if(q.type==='spotMetaAndAssetCtxs')return r.fulfill({json:[{tokens:[{index:0,name:'USDC'},{index:1,name:'BTC'}],universe:[{name:'@10',tokens:[1,0]}]},[{coin:'@10',dayNtlVlm:'100'}]]});if(q.type==='metaAndAssetCtxs')return r.fulfill({json:[{universe},universe.map(()=>({dayNtlVlm:'100'}))]})
    if(q.type==='candleSnapshot'){const {coin,interval,endTime}=q.req,t0=Math.floor(endTime/hour)*hour-499*hour,px=coin==='xyz:NVDA'?149:101;return r.fulfill({json:Array.from({length:500},(_,i)=>({s:coin,i:interval,t:t0+i*hour,T:t0+(i+1)*hour-1,o:String(px+Math.sin(i/9)),h:String(px+3+Math.sin(i/9)),l:String(px-3+Math.sin(i/9)),c:String(px+Math.sin(i/9)+Math.cos(i/7)),v:String(10+i%70)}))})}
    return r.fulfill({json:[]})
   })
   await p.routeWebSocket('wss://api.hyperliquid.xyz/ws',ws=>ws.onMessage(()=>{}))
   const tap=loc=>loc[mobile?'tap':'click']()
   await p.route('**/vendor/klinecharts.min.js*',async r=>{const res=await r.fetch();const body=await res.text();await r.fulfill({response:res,body:body+';window.__charts=new WeakMap();{const k=window.klinecharts;window.klinecharts={...k,init:(el,...args)=>{const c=k.init(el,...args);window.__charts.set(el,c);return c}}}'})})
   await p.goto(origin);assert.equal(calls.filter(q=>q.type==='userFills'||q.type==='subAccounts').length,0)
   await tap(p.locator('#connect'));await tap((await walletChoice(p)))
   await p.waitForFunction(()=>document.querySelectorAll('.wallet-fill-marker').length===2)
   await p.locator('.position-tag').waitFor()
   await p.locator('.pane.selected .pane-compare-add').click()
   await p.locator('.comparison-picker input[type=search]').fill('ETH');await p.locator('[data-compare-coin="ETH"]').check();await p.locator('#confirm').click()
   await p.waitForFunction(()=>window.__charts.get(document.querySelector('.pane .canvas'))?.getIndicatorByPaneId('candle_pane','PE_COMPARE_0_0')?.result?.some(x=>Number.isFinite(x.value)))
   await p.locator('#layout').selectOption('4');await p.locator('#layout-view').selectOption('fit');await p.waitForFunction(()=>document.querySelectorAll('.pane').length===4&&document.querySelector('.position-tag'))
   
   // Deterministically reproduce the lost resize: a normal redraw is queued
   // immediately before the resize notification on the same Canvas.
   const raced=await p.evaluate(async()=>{
    const c=window.__charts.get(document.querySelector('.pane .canvas'))
    const cv=c.getDrawPaneById('candle_pane')._mainWidget._mainCanvas
    const frames=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
    await frames()
    const old=cv._height,el=cv.getElement()
    cv._executeListener()
    el.style.height=(old+7)+'px'
    cv._nextPixelHeight=Math.round((old+7)*devicePixelRatio)
    cv._resetPixelRatio()
    await frames()
    const result={expected:old+7,actual:cv._height}
    el.style.height=old+'px'
    cv._nextPixelHeight=Math.round(old*devicePixelRatio)
    cv._resetPixelRatio()
    await frames()
    c.resize()
    await frames()
    return result
   })
   assert.equal(raced.actual,raced.expected,'resize queued behind redraw must execute')
   const sample=()=>p.evaluate(()=>{
    const c=window.__charts.get(document.querySelector('.pane .canvas')),plot=c.getDom('candle_pane','main'),r=plot.getBoundingClientRect(),m=document.querySelector('.wallet-fill-marker')
    const volume=c.getAllDrawPanes().find(x=>!['candle_pane','x_axis_pane'].includes(x.getId()))
    return {x:r.x,y:r.y,w:r.width,h:r.height,px:c.convertToPixel({dataIndex:497,value:101},{paneId:'candle_pane'}).x,
     image:plot.querySelector('canvas').toDataURL(),volume:volume&&c.getDom(volume.getId(),'main').querySelector('canvas').toDataURL(),
     sizes:[...plot.querySelectorAll('canvas')].map(x=>[x.width,x.height,Math.round(x.clientWidth*devicePixelRatio),Math.round(x.clientHeight*devicePixelRatio)]),
     marker:m?.getBoundingClientRect().x}
   })
   await p.waitForFunction(()=>{const c=window.__charts.get(document.querySelector('.pane .canvas'));return c?.getAllDrawPanes().some(x=>!['candle_pane','x_axis_pane'].includes(x.getId()))})
   for(let i=0;i<12;i++){
    const a=await sample();await p.mouse.move(a.x+a.w*.45,a.y+a.h*.55);await p.mouse.down()
    await p.mouse.move(a.x+a.w*.45+(i%2?-80:80),a.y+a.h*.55,{steps:12});await p.mouse.up();await p.waitForTimeout(150)
    const z=await sample()
    assert.ok(a.image!==z.image,'main candle canvas must repaint on drag '+i)
    assert.ok(a.volume&&a.volume!==z.volume,'volume canvas must repaint on drag '+i)
    assert.notEqual(a.px,z.px)
    assert.ok(Number.isFinite(a.marker)&&Number.isFinite(z.marker)&&Math.abs((a.marker-z.marker)-(a.px-z.px))<2,'fill follows candle time coordinate')
    assert.ok(z.sizes.every(([w,h,cw,ch])=>w===cw&&h===ch),'backing store size mismatch')
   }
   assert.deepEqual(errors,[])
   console.log('PASS queued resize, 12 drags, candle/volume redraw, fill alignment, backing dimensions and no page errors')
   await p.close()
  }
 }finally{await b.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
