// Panes must keep a usable width when the grid is laid out behind a full-screen account panel.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),http=require('node:http')
;(async()=>{
 // Serve public/ statically like production, so the built bundle is what gets tested.
 const root=path.resolve('public'),types={'.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.html':'text/html','.json':'application/json','.svg':'image/svg+xml'}
 const server=http.createServer((q,r)=>{let file=path.join(root,decodeURIComponent(new URL(q.url,'http://x').pathname));if(file.endsWith(path.sep))file+='index.html'
  if(!file.startsWith(root)||!fs.existsSync(file)||!fs.statSync(file).isFile()){r.writeHead(404);return r.end()}
  r.writeHead(200,{'content-type':types[path.extname(file)]??'application/octet-stream'});fs.createReadStream(file).pipe(r)})
 await new Promise(done=>server.listen(0,'127.0.0.1',done));const origin='http://127.0.0.1:'+server.address().port+'/'
 const browser=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
 try{
  for(const view of ['auto','scroll']){
   const page=await browser.newPage({locale:'en-US',viewport:{width:1500,height:1000}}),errors=[]
   page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(15000)
   await page.route(/hyperliquid\.xyz\/info/,r=>{
    const q=r.request().postDataJSON(),universe=q.dex?[]:[{name:'BTC'},{name:'ETH'},{name:'SOL'}]
    if(q.type==='meta')return r.fulfill({json:{universe}})
    if(q.type==='spotMetaAndAssetCtxs')return r.fulfill({json:[{tokens:[],universe:[]},[]]})
    if(q.type==='metaAndAssetCtxs')return r.fulfill({json:[{universe},universe.map(()=>({dayNtlVlm:'100'}))]})
    if(q.type!=='candleSnapshot')return r.fulfill({json:[]})
    const ms=3600000,start=Math.floor(q.req.endTime/ms)*ms-499*ms
    return r.fulfill({json:Array.from({length:500},(_,i)=>({s:q.req.coin,i:q.req.interval,t:start+i*ms,T:start+(i+1)*ms-1,o:'100',h:'104',l:'98',c:'102',v:'10'}))})
   })
   await page.routeWebSocket(/hyperliquid\.xyz/,()=>{})
   await page.addInitScript(()=>localStorage.setItem('charts-v1',JSON.stringify({layout:1,watch:['BTC','ETH','SOL'],panes:[{coin:'BTC',period:'1h',indicators:[],drawingsByMarket:{}}],theme:'dark'})))
   await page.goto(origin);const connect=page.locator('#welcome-connect');if(await connect.isVisible())await connect.click()
   await page.waitForSelector('#charts .pane')
   await page.evaluate(view=>{for(const [id,value] of [['layout','3'],['layout-view',view]]){const el=document.getElementById(id);el.value=value;el.dispatchEvent(new Event('change'))}},view)
   const widths=()=>page.evaluate(()=>[...document.querySelectorAll('#charts .pane')].map(p=>p.offsetWidth))
   const full=()=>page.evaluate(()=>{const hub=document.getElementById('account-hub');document.getElementById('account-hub-open').click();if(hub.dataset.mode!=='full')[...hub.querySelectorAll('button')].find(b=>b.title==='Maximize'||b.title==='Maximise').click();return document.getElementById('charts').clientWidth})
   const close=async()=>{await page.evaluate(()=>document.getElementById('account-hub').close());await page.waitForTimeout(400)}
   const before=await widths();assert.equal(before.length,3);assert.ok(before.every(w=>w>300),'before '+before)
   assert.equal(await full(),0);await page.setViewportSize({width:1400,height:950});await page.waitForTimeout(400);await close()
   const resized=await widths();assert.ok(resized.every(w=>w>300),view+' resize while hidden '+resized)
   await page.setViewportSize({width:1500,height:1000});await page.waitForTimeout(400)
   await full();await page.evaluate(()=>{const b=document.getElementById('watch-toggle');b.click();b.click()});await close()
   assert.deepEqual(await widths(),before,view+' sidebar toggle while hidden')
   assert.deepEqual(errors,[]);console.log(view,'ok',before,resized);await page.close()
  }
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)})
