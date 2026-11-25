const assert=require('node:assert/strict'),path=require('node:path')
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core')
;(async()=>{
 const {startAccounts}=await import('file://'+path.resolve('services/accounts/server.mjs'))
 const {server,origin}=await startAccounts({port:0,database:':memory:',production:false})
 const browser=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
 try{
  for(const [locale,light,dark,hide,show] of [
    ['zh-Hans','切换至浅色模式','切换至深色模式','收起自选栏','展开自选栏'],
    ['zh-Hant','切換至淺色模式','切換至深色模式','收起自選欄','展開自選欄'],
    ['en','Switch to light mode','Switch to dark mode','Hide watchlist','Show watchlist']
  ]){
   const p=await browser.newPage({viewport:{width:1440,height:900}}),errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   await p.addInitScript(l=>localStorage.setItem('charts.locale.v1',l),locale)
   await p.route('https://api.hyperliquid.xyz/info',r=>r.fulfill({json:{universe:[{name:'BTC'},{name:'ETH'},{name:'SOL'}]}}))
   await p.goto(origin)
   await p.locator('.pane-more').first().waitFor()
   const check=async(selector)=>{
     const controls=await p.locator(selector).evaluateAll(els=>els.map(el=>({title:el.getAttribute('title'),label:el.getAttribute('aria-label')})))
     assert.ok(controls.length,locale+' missing controls: '+selector)
     for(const {title,label} of controls){
       assert.ok(title?.trim(),locale+' missing title: '+selector)
       assert.ok(label?.trim(),locale+' missing label: '+selector)
     }
   }
   await check('#draw button, #add, #theme, #watch-toggle, #site-language, .pane-more, .pane-focus, .pane-reorder, .pane-share-x, .pane-compare-add')
   assert.equal(await p.locator('#theme').getAttribute('title'),light)
   await p.locator('#theme').click()
   assert.equal(await p.locator('#theme').getAttribute('title'),dark)
   await p.locator('#theme').click()
   assert.equal(await p.locator('#watch-toggle').getAttribute('title'),hide)
   await p.locator('#watch-toggle').click()
   assert.equal(await p.locator('#watch-toggle').getAttribute('title'),show)
   await p.locator('#watch-toggle').click()
   await p.locator('#layout').selectOption('4')
   await p.waitForFunction(()=>document.querySelectorAll('.pane-more').length===4)
   await check('.pane-more,.pane-focus,.pane-reorder,.pane-share-x,.pane-compare-add,.pane-period,.pane-group')
   await p.locator('.pane-more').first().hover()
   assert.ok(await p.locator('.pane-more').first().evaluate(el=>getComputedStyle(el).backgroundColor!=='rgba(0, 0, 0, 0)'))
   await p.locator('#quick-search').click()
   await p.locator('.ux-star').first().waitFor()
   await check('.ux-star,#ux-close')
   const star=p.locator('.ux-star').first(),before=await star.getAttribute('title')
   await star.click()
   assert.notEqual(await star.getAttribute('title'),before)
   await p.keyboard.press('Escape')
   await p.locator('#symbol-search').click()
   await p.locator('.market-star').first().waitFor()
   await check('.market-star')
   await p.keyboard.press('Escape')
   await p.locator('#connect').click()
   await p.locator('#connection-close').waitFor()
   await check('#connection-close')
   await p.locator('#connection-close').click()
   assert.deepEqual(errors,[])
   console.log(locale+' desktop: four panes, state labels, stars, dialogs and hover passed')
   await p.close()
  }
  const mobile=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
  await mobile.goto(origin)
  await mobile.locator('#mobile-more').click()
  await mobile.locator('#mobile-tools-close').waitFor()
  assert.ok(await mobile.locator('#mobile-tools-close').getAttribute('title'))
  await mobile.locator('#mobile-tools-close').click()
  console.log('mobile: tool sheet opens and closes with labelled close control')
 }finally{await browser.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e);process.exitCode=1})
