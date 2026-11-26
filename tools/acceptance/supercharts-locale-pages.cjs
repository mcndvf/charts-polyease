const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs/promises'),http=require('node:http')
;(async()=>{
 const root=path.resolve('public'),catalog=(await import('file://'+path.resolve('public/i18n/catalog.mjs'))).default;
 const server=http.createServer(async(req,res)=>{try{let file=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname);if(!file.startsWith(root+path.sep)&&file!==root)throw Error();if((await fs.stat(file)).isDirectory())file=path.join(file,'index.html');const data=await fs.readFile(file);res.writeHead(200,{'Content-Type':({'.mjs':'application/javascript','.js':'application/javascript','.html':'text/html; charset=utf-8','.css':'text/css','.json':'application/json'})[path.extname(file)]||'application/octet-stream'});res.end(data)}catch{res.writeHead(404);res.end('Not found')}})
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const origin=process.env.CHARTS_ACCEPTANCE_ORIGIN||'http://127.0.0.1:'+server.address().port
 const browser=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
 const {LOCALES}=await import('file://'+path.resolve('public/i18n/locales.mjs'));
 const routes=['/','/ai/','/alerts/','/alerts/trigger.html','/data/','/fundamentals/','/macro/','/markets/','/pine/','/portfolio/','/pro/','/reference-history/','/source/','/v3/'];
 try{
 let total=0;
 for(const locale of LOCALES){
  const ctx=await browser.newContext()
  await ctx.addInitScript(l=>localStorage.setItem('charts.locale.v1',l),locale)
  await ctx.route('**/*',r=>{const url=new URL(r.request().url());return url.origin===origin&&!url.pathname.startsWith('/gateway/')&&!url.pathname.startsWith('/api/')?r.continue():r.fulfill({status:503,body:'{}'})})
  const p=await ctx.newPage();let errors=[];p.on('pageerror',e=>errors.push(e.message));
  for(const route of routes){
   errors=[];await p.goto(origin+route,{waitUntil:'load'});await p.waitForFunction(l=>document.documentElement.lang===l&&(document.querySelector('#site-language')??document.querySelector('#language'))?.value===l,locale,{timeout:10000});
   const title=await p.title(),head=await p.evaluate(()=>document.querySelector('h1')?.textContent??null)
   await p.waitForTimeout(100);assert.deepEqual(errors,[],route+' '+locale);assert.ok(title,route);
   if(locale==='en'&&head)assert.ok(!/[\u3400-\u9fff]/.test(head),route+' '+head);
   console.log('PASS',locale,route,title);total++;
  }await ctx.close();
 }console.log('PASS page/locale combinations',total)
 }finally{await browser.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
