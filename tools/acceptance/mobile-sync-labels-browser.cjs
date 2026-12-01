const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const {createServer}=require('node:http'),{readFile}=require('node:fs/promises'),root=path.resolve('public')
 // Production serves the bundled workspace from a static web root.
 const server=process.env.PUBLIC_ORIGIN?null:createServer(async(req,res)=>{
  const pathname=new URL(req.url,'http://localhost').pathname
  const file=path.resolve(root,'.'+(pathname==='/'?'/index.html':pathname))
  if(!file.startsWith(root+path.sep)){res.writeHead(404).end();return}
  try{const body=await readFile(file);res.writeHead(200,{'Content-Type':{'.html':'text/html; charset=utf-8','.css':'text/css','.mjs':'text/javascript','.js':'text/javascript','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp'}[path.extname(file)]||'application/octet-stream'}).end(body)}catch{res.writeHead(404,{'Content-Type':'application/json'}).end('{}')}
 })
 const origin=server?await new Promise(r=>server.listen(0,'127.0.0.1',()=>r('http://127.0.0.1:'+server.address().port))):process.env.PUBLIC_ORIGIN
 const browser=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
 try{
  for(const [width,height] of [[320,568],[390,844],[430,932],[844,390]]){
   const page=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true,locale:'zh-CN'})
   const errors=[];page.on('pageerror',e=>errors.push(e.message))
   await page.goto((process.env.PUBLIC_ORIGIN||origin)+'/?app-lang=zh-Hans',{waitUntil:'domcontentloaded',timeout:25000})
   await page.waitForSelector('body.mobile-workspace')
   await page.locator('#mobile-layout-entry').tap()
   await page.locator('.mobile-layout-options [data-count="3"]').tap()
   await page.locator('.mobile-layout-picker .primary').tap()
   await page.waitForFunction(()=>document.querySelectorAll('#charts .pane').length===3)
   await page.locator('#mobile-more').tap()
   await page.locator('#sync-menu summary').tap()
   const labels=await page.locator('#sync-menu .menu-settings label').evaluateAll(nodes=>nodes.map(el=>{
    const t=[...el.childNodes].filter(n=>n.nodeType===3&&n.textContent.trim())
    const r=document.createRange();r.selectNodeContents(t[0]);const b=r.getBoundingClientRect(),s=getComputedStyle(el)
    return {text:t.map(n=>n.textContent.trim()).join(' '),font:parseFloat(s.fontSize),width:b.width,height:b.height,control:el.querySelector('input,select').id}
   }))
   console.log(JSON.stringify({width,height,labels,errors}))
   assert.deepEqual(labels.map(x=>x.control),['sync-group','syncSymbol','syncPeriod','syncCursor','syncRange','syncDrawings'])
   assert.deepEqual(labels.map(x=>x.text),['当前图联动组','标的联动','周期联动','光标联动','范围联动','绘图联动'])
   assert.ok(labels.every(x=>x.font>=12&&x.width>0&&x.height>0),'Every sync label must render visible text')
   const toggle=page.locator('#syncCursor'),before=await toggle.isChecked();await toggle.tap();assert.equal(await toggle.isChecked(),!before);await toggle.tap();assert.equal(await toggle.isChecked(),before)
   await page.locator('#sync-group').selectOption('B');assert.equal(await page.locator('#sync-group').inputValue(),'B')
   await page.locator('#sync-group').selectOption('A')
   assert.equal(await page.locator('#mobile-tools-sheet').isVisible(),true)
   assert.deepEqual(errors,[])
   await page.close()
  }
 }finally{await browser.close();if(server)await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
