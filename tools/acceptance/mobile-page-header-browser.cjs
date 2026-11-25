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
  for(const [width,height] of [[320,568],[390,844],[768,1024],[844,390]]){
   const ctx=await b.newContext({...devices[engine==='webkit'?'iPhone 13':'Pixel 7'],viewport:{width,height},hasTouch:true,isMobile:true})
   const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(10000)
   p.on('dialog',d=>d.accept())
   for(const route of ['/markets/','/source/']){
    const r=await p.goto(base+route,{waitUntil:'domcontentloaded',timeout:20000});assert.equal(r.status(),200)
    const globe=p.locator('#site-language'),menu=p.locator('#language-menu')
    for(const locale of ['en','zh-Hant','zh-Hans']){
     await globe.waitFor({state:'visible'})
     const layout=await p.evaluate(()=>{const header=document.querySelector('body>header'),section=document.querySelector('body>section'),g=document.querySelector('#site-language'),h=header.getBoundingClientRect(),s=section.getBoundingClientRect(),r=g.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return {header:h.toJSON(),section:s.toJSON(),globe:r.toJSON(),hit:!!hit&&g.contains(hit),overflow:document.documentElement.scrollWidth>innerWidth+1}})
     assert.ok(layout.hit&&layout.header.bottom<=layout.section.top+1&&layout.globe.right<=width+1&&layout.globe.bottom<=layout.header.bottom+1,JSON.stringify({route,width,height,locale,layout}))
     await globe.tap();await menu.waitFor({state:'visible'})
     const m=await menu.boundingBox();assert.ok(m.x>=0&&m.y>=0&&m.x+m.width<=width+1&&m.y+m.height<=height+1)
     const previous=await globe.getAttribute('value')
     await menu.locator('[data-locale="'+locale+'"]').tap()
     if(previous!==locale)await p.waitForFunction(l=>document.documentElement.lang===l&&document.querySelector('#site-language')?.value===l,locale)
     await menu.waitFor({state:'hidden'})
     console.log('PASS',engine,width,height,route,locale);if(layout.overflow)console.log('OBSERVATION: document overflow',engine,width,height,route,locale)
    }
   }
   assert.deepEqual(errors,[]);await ctx.close()
  }
 }finally{await b.close();if(server.listening)await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
