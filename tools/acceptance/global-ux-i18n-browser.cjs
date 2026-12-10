const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs')
const locales=['en','zh-Hans','zh-Hant','es','ko','pt-BR','tr','de','ja','fr','vi','id','ru','th','hi','ar','uk']
const guides=['features','hyperliquid-charts','pine-script','tradingview-alternative','tradingview-migration','mcp-guide','mcp-privacy','compare/tradingview']
;(async()=>{
 const {startAccounts}=await import('file://'+path.resolve('services/accounts/server.mjs')),{server,origin}=await startAccounts({port:0,database:':memory:',production:false})
 const browser=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
 const publicRoot=path.resolve('public'),jobs=locales.flatMap(l=>[false,true].map(m=>({l,m})))
 let cursor=0,passed=0,guidePassed=0
 const failures=[]
 try{await Promise.all(Array.from({length:4},async()=>{while(cursor<jobs.length){
  const {l,m}=jobs[cursor++],ctx=await browser.newContext({locale:l,viewport:m?{width:390,height:844}:{width:1440,height:900},isMobile:m,hasTouch:m})
  const p=await ctx.newPage();p.setDefaultTimeout(12000);const errors=[];p.on('pageerror',e=>errors.push(e.message))
  try{
   await p.addInitScript(l=>{localStorage.setItem('charts.locale.v1',l);localStorage.setItem('charts.intro.v1','dismissed')},l)
   await p.route(origin+'/**',async r=>{
    const pathname=new URL(r.request().url()).pathname;let file=path.resolve(publicRoot,'.'+pathname)
    if(r.request().method()==='GET'&&!pathname.startsWith('/account/')&&(file===publicRoot||file.startsWith(publicRoot+path.sep))&&fs.existsSync(file)){
     if(fs.statSync(file).isDirectory())file=path.join(file,'index.html')
     const types={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp'}
     if(fs.existsSync(file)&&types[path.extname(file)])return r.fulfill({path:file,contentType:types[path.extname(file)]})
    }
    return r.fallback()
   })
   await p.route('https://api.hyperliquid.xyz/info',r=>{const q=r.request().postDataJSON();return r.fulfill({json:q.type==='meta'?{universe:[{name:'BTC'}]}:q.type==='clearinghouseState'?{assetPositions:[]}:[]})})
   await p.routeWebSocket(/wss:\/\/api(?:-ui)?\.hyperliquid\.xyz\/ws/,ws=>ws.onMessage(()=>{}))
   await p.goto(origin);await p.waitForFunction(()=>typeof document.querySelector('#connect')?.onclick==='function')
   assert.equal(await p.locator('html').getAttribute('lang'),l)
   assert.equal(await p.locator('html').getAttribute('dir'),l==='ar'?'rtl':'ltr')
   await p.locator('#connect').click();assert.equal(await p.locator('#connection-wallet-options').isVisible(),false)
   const w=await p.locator('.wallet-lookup input').boundingBox();assert.ok(w.width>180,JSON.stringify(w));await p.locator('#connection-close').click()
   if(m&&await p.locator('#watch-sidebar.mobile-open').isVisible())await p.locator('#mobile-sidebar-close').click();await p.locator(m?'#charts .pane.selected .paneHeader b[role=button]':'#symbol-search').click();assert.equal(await p.locator('.market-advanced-filters').getAttribute('open'),null)
   await p.locator('.market-advanced-filters summary').click();assert.equal(await p.locator('.market-advanced-filters').getAttribute('open'),'');assert.ok(await p.locator('.market-choice-filters').first().isVisible())
   await p.locator('#dialog-close').click()
   if(m){const draw=p.locator('#mobile-draw');if(await draw.isVisible())await draw.click();else{await p.locator('#mobile-more').click();await p.locator('#mobile-drawing-picker').click();}assert.equal(await p.locator('.picker-keyboard-hint').isVisible(),false);assert.equal(await p.locator('.picker-touch-hint').isVisible(),true);await p.locator('#ux-close').click()}
   const result=await p.evaluate(async()=>{
    const {openLeaderFollow}=await import('/leader-follow-ui.mjs')
    const {translate,locale}=await import('/i18n/runtime.mjs')
    openLeaderFollow({draft:{coin:'BTC',wallet:'0x'+'b'.repeat(40)},ownFeed:{active:false},connect:()=>{},lang:locale})
    const d=document.querySelector('.leader-follow-dialog'),title=d.querySelector('h3').textContent,expected=translate('领头钱包跟单',locale)+' · BTC'
    const text=d.innerText;d.close()
    return {title,expected,text,locale}
   })
   assert.equal(result.title,result.expected);if(l!=='zh-Hans'&&l!=='zh-Hant'&&l!=='en')assert.ok(!/[\u3400-\u9fff]/.test(result.title)||l==='ja',result.title)
   if(l==='de')assert.equal(result.title,'Lead-Wallet kopieren · BTC')
   if(l==='en')assert.equal(result.title,'Follow wallet · BTC')
   const overflow=await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth+1)
   assert.equal(overflow,false)
   await p.goto(origin+'/account/');await p.waitForFunction(()=>!!document.querySelector('#site-language'));assert.equal(await p.locator('html').getAttribute('lang'),l)
   await p.goto(origin+'/wallet-research/');await p.waitForFunction(l=>document.documentElement.lang===l&&!!document.querySelector('.wallet-lookup'),l)
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false)
   for(const g of guides){
    await p.goto(origin+'/'+g+'/');await p.waitForFunction(l=>document.documentElement.lang===l,l)
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false,g)
    if(l!=='en')assert.equal(await p.locator('a[href*="app-lang=en"]').count(),0,g+' forced English link')
    guidePassed++
   }
   assert.deepEqual(errors,[]);passed++;console.log('PASS',l,m?'phone':'desktop','workspace, login, filters, follow, account, ranking, 8 guides')
  }catch(e){failures.push({l,m,error:e.message});console.error('FAIL',l,m,e.stack)}
  finally{await ctx.close()}
 }}));console.log('RESULT',passed+'/'+jobs.length,'guide pages',guidePassed+'/'+(jobs.length*guides.length),'failures',JSON.stringify(failures));assert.equal(failures.length,0)
 }finally{await browser.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
