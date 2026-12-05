const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs')
const routes=['/wallet-research/','/wallet-research/0x833b99b27dac651d02080f5e220e929df891db06/','/account/','/v3/','/pro/','/portfolio/','/traditional/','/pine/','/ai/','/macro/','/fundamentals/','/markets/','/alerts/','/alerts/trigger.html','/reference-history/','/source/','/data/','/features/','/compare/tradingview/','/hyperliquid-charts/','/pine-script/','/tradingview-alternative/','/tradingview-migration/','/mcp-guide/','/mcp-privacy/','/zh-Hans/help/']
;(async()=>{
 let origin=process.env.TEST_ORIGIN,server
 if(!origin){const {startAccounts}=await import('file://'+path.resolve('services/accounts/server.mjs'));({server,origin}=await startAccounts({port:0,database:':memory:',production:false}))}
 const browser=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true}),root=path.resolve('public')
 const jobs=[[1440,900],[1024,768],[390,844],[320,568]];let successes=0,checks=0
 try{await Promise.all(jobs.map(async([w,h])=>{
  const ctx=await browser.newContext({locale:'zh-CN',viewport:{width:w,height:h},isMobile:w<500,hasTouch:w<500})
  const p=await ctx.newPage();p.setDefaultTimeout(12000);const errors=[];p.on('pageerror',e=>errors.push({path:p.url(),error:e.message}))
  try{
   await p.addInitScript(()=>{localStorage.setItem('charts.locale.v1','zh-Hans');localStorage.setItem('charts.intro.v1','dismissed')})
   if(!process.env.TEST_ORIGIN){
    await p.route(origin+'/**',async r=>{const u=new URL(r.request().url());let f=path.resolve(root,'.'+u.pathname);if(r.request().method()==='GET'&&!u.pathname.startsWith('/account/')&&(f===root||f.startsWith(root+path.sep))&&fs.existsSync(f)){if(fs.statSync(f).isDirectory())f=path.join(f,'index.html');const types={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp'};if(fs.existsSync(f)&&types[path.extname(f)])return r.fulfill({path:f,contentType:types[path.extname(f)]})}return r.fallback()})
    await p.route('https://api.hyperliquid.xyz/info',r=>{const q=r.request().postDataJSON(),end=Math.floor(Date.now()/3600000)*3600000;const candles=Array.from({length:120},(_,i)=>({t:end-(120-i)*3600000,T:end-(119-i)*3600000-1,s:q.req?.coin||'BTC',i:q.req?.interval||'1h',o:String(60000+i),h:String(60010+i),l:String(59990+i),c:String(60005+i),v:'1',n:1}));return r.fulfill({json:q.type==='meta'?{universe:[{name:'BTC'},{name:'ETH'}]}:q.type==='candleSnapshot'?candles:q.type==='clearinghouseState'?{assetPositions:[]}:[]})})
    await p.routeWebSocket(/wss:\/\/api(?:-ui)?\.hyperliquid\.xyz\/ws/,ws=>ws.onMessage(()=>{}))
   }
   const go=async r=>{await p.goto(origin+r,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>document.documentElement.lang==='zh-Hans'&&document.body.classList.contains('site-workflow')&&!!document.querySelector('.site-unified-header'));await p.waitForTimeout(200)}
   const measure=()=>p.evaluate(()=>{const m=innerWidth<=760,root=document.querySelector('body>header'),primary=[...document.querySelectorAll(m?'#mobile-dock>button,.ia-site-phone>a':'header .site-primary-nav>:is(a,button),header .site-primary-nav>details>summary')].filter(e=>e.getClientRects().length);const box=e=>{const r=e.getBoundingClientRect();return [Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)]};return {header:box(root),menu:primary.map(box),labels:primary.map(e=>e.textContent.trim()),search:!!root.querySelector('#quick-search,a[href="/?nav=search"]'),width:document.documentElement.scrollWidth,actions:[...root.querySelectorAll('#connect,.site-account-link,#site-language,#mobile-alerts,.site-icon-link,#theme,#wr-theme,#research-theme,#pine-theme,.site-shell-theme')].filter(e=>e.getClientRects().length).map(e=>[e.id||e.className,box(e)]),title:document.querySelector('main .wr-heading h1,main .research-intro h2,main .intro h1,main .pine-intro h1,main h1,body>section h1')?.textContent, titleFont:(()=>{const e=document.querySelector('main .wr-heading h1,main .research-intro h2,main .intro h1,main .pine-intro h1,main h1,body>section h1');return e?getComputedStyle(e).fontSize:null})()}})
   await go('/');await p.waitForFunction(()=>typeof document.querySelector('#connect')?.onclick==='function')
   const base=await measure();assert.equal(base.search,false);assert.equal(base.menu.length,w<500?5:6);assert.equal(base.header[3],w<500?48:50)
   if(w>=500)assert.equal(await p.locator('.chart-toolbar #quick-search').isVisible(),true)
   await p.locator(w<500?'#mobile-wallet-research':'#wallet-research-nav').click();await p.waitForSelector('.site-shell-header')
   const wallet=await measure();assert.deepEqual(wallet.menu,base.menu);assert.deepEqual(wallet.actions.map(x=>x[1]),base.actions.map(x=>x[1]),'wallet public action slots');assert.equal(wallet.search,false);assert.equal(wallet.titleFont,w<500?'22px':'24px')
   if(w<500){const url=p.url();await p.locator('.ia-site-phone a[href="#site-more"]').click();await p.locator('#site-more-dialog').waitFor({state:'visible'});assert.equal(p.url(),url);await p.locator('#site-more-dialog .site-more-head button').click();assert.equal(p.url(),url)}
   await go('/v3/');assert.equal(await p.locator('#ruleTemplate').isVisible(),true);await p.locator('#ruleTemplate').selectOption('price');await p.locator('#applyRuleTemplate').click();assert.match(await p.locator('#ruleTemplateSummary').innerText(),/收盘价/);assert.equal(await p.locator('#visualRules select option[value="gte"]').first().textContent(),'大于等于')
   await go('/?nav=replay');await p.locator('#view-replay').waitFor({state:'visible'});assert.ok(await p.locator('#replay-capture-current').isVisible());assert.ok(await p.locator('#replay-import-history').isEnabled());assert.equal(await p.locator('#quick-search').isVisible(),false)
   await p.locator('#replay-capture-current').click()
   await p.waitForFunction(()=>document.querySelector('#replay-start-actions').hidden||!!document.querySelector('#replay-start-status').textContent.trim())
   if(await p.locator('#replay-start-actions').isVisible()){await p.waitForTimeout(1000);if(await p.locator('#replay-start-actions').isVisible())await p.locator('#replay-capture-current').click()}
   const replay=await p.locator('#replay-start-status').textContent();assert.equal(await p.locator('#replay-start-actions').isVisible(),false,'capture: '+replay)
   assert.ok(await p.locator('#replay-play').isEnabled())
   for(const r of routes){
    await go(r);const a=await measure();assert.equal(a.width,w,r+' overflow');assert.equal(a.search,false,r+' global chart search');assert.deepEqual(a.header,base.header,r+' header');assert.deepEqual(a.menu,base.menu,r+' navigation slots');assert.deepEqual(a.actions.map(x=>x[1]),base.actions.map(x=>x[1]),r+' public action slots')
    if(a.titleFont)assert.equal(a.titleFont,w<500?'22px':'24px',r+' title: '+a.title)
    if(r==='/features/')assert.ok(/[\u3400-\u9fff]/.test(a.title),a.title)
    if(r==='/mcp-guide/')assert.ok(/[\u3400-\u9fff]/.test(a.title),a.title)
    if(w===1440||w===390)await p.screenshot({path:'/tmp/chats-workflow-'+w+'-'+r.replace(/[^a-zA-Z0-9]/g,'_')+'.png'})
    checks++
   }
   assert.deepEqual(errors,[])
   successes++;console.log('PASS',w,h,'navigation, same-page more, title, templates, actual replay, localized guides, '+routes.length+' routes')
  }catch(e){console.error('FAIL',w,h,e.stack,JSON.stringify(errors));process.exitCode=1}finally{await ctx.close()}
 }))}finally{await browser.close();if(server)await new Promise(r=>server.close(r))}
 console.log('RESULT',successes+'/'+jobs.length,'secondary routes',checks+'/'+(routes.length*jobs.length))
})().catch(e=>{console.error(e.stack);process.exitCode=1})
