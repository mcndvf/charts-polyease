const {chromium,webkit,devices}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict'),{createServer}=require('node:http'),{readFile}=require('node:fs/promises'),path=require('node:path')
;(async()=>{
 const root=path.resolve('public')
 // A static-only fixture matches the production hosting of these two pages.
 const server=createServer(async(req,res)=>{
  const pathname=new URL(req.url,'http://localhost').pathname,filename=path.resolve(root,'.'+pathname+(pathname.endsWith('/')?'index.html':''))
  if(!filename.startsWith(root+path.sep)){res.writeHead(404).end();return}
  try{const body=await readFile(filename);res.writeHead(200,{'Content-Type':{'.html':'text/html; charset=utf-8','.css':'text/css','.mjs':'text/javascript','.js':'text/javascript','.svg':'image/svg+xml','.json':'application/json'}[path.extname(filename)]||'application/octet-stream'}).end(body)}catch{res.writeHead(404).end()}
 })
 const base=process.env.PUBLIC_ORIGIN||(await new Promise(r=>server.listen(0,'127.0.0.1',()=>r('http://127.0.0.1:'+server.address().port))))
 const engine=process.env.ENGINE||'chromium',b=await (engine==='webkit'?webkit:chromium).launch(engine==='webkit'?{headless:true}:{headless:true,executablePath:process.env.CHROME_EXECUTABLE||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'})
 try{
  for(const [width,height] of [[320,568],[390,844],[844,390],[667,320]]){
   const ctx=await b.newContext({...devices[engine==='webkit'?'iPhone 13':'Pixel 7'],viewport:{width,height},hasTouch:true,isMobile:true})
   const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(10000)
   p.on('dialog',d=>d.accept())

   for(const route of ['/ai/','/alerts/','/data/','/fundamentals/','/macro/','/markets/','/pine/','/portfolio/','/pro/','/reference-history/','/source/','/v3/','/traditional/']){
    const response=await p.goto(base+route,{waitUntil:'domcontentloaded',timeout:20000});assert.equal(response.status(),200)
    await p.waitForTimeout(120)
    const report=await p.evaluate(()=>{const controls=[...document.querySelectorAll('main button,main select,body>section button,body>section select,a.research-primary')].filter(e=>e.getClientRects().length&&!e.closest('[hidden]')&&getComputedStyle(e).visibility!=='hidden');return {theme:document.body.dataset.research??'traditional',count:controls.length,small:controls.filter(e=>parseFloat(getComputedStyle(e).minHeight)<44).map(e=>[e.id||e.className||e.textContent.trim().slice(0,25),getComputedStyle(e).minHeight]).slice(0,12),overflow:document.documentElement.scrollWidth>document.documentElement.clientWidth+1}})
    assert.deepEqual(report.small,[],JSON.stringify({route,width,height,report}));assert.equal(report.overflow,false,JSON.stringify({route,width,height,report}));console.log('PASS',engine,width,height,route,report.count,'controls')
   }
   await ctx.close()
  }
 }finally{await b.close();if(server.listening)await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
