const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const {startAccounts}=await import('file://'+path.resolve('services/accounts/server.mjs'))
 const {server,origin}=await startAccounts({port:0,database:':memory:',production:false})
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,args:['--no-sandbox']})
 try{
 for(const [lang,width,theme] of [['zh-Hans',1440,'dark'],['zh-Hant',390,'light'],['en',390,'dark']]){
  const p=await browser.newPage({viewport:{width,height:900}}),errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.addInitScript(({lang,theme})=>{localStorage.setItem('charts.locale.v1',lang);localStorage.setItem('charts-v1',JSON.stringify({theme}))},{lang,theme})
  if(process.env.PINE_PUBLIC_WORKER==='1')await p.route('**/pine/runner.js',async r=>{const response=await r.fetch({url:origin+'/account/pine-mit-runner.js'});await r.fulfill({response})})
  await p.goto(origin+'/pine/')
  await p.locator('#pine-examples button').first().waitFor()
  assert.equal(await p.locator('#dataset').isVisible(),false);assert.equal(await p.locator('#dataset').getAttribute('required'),null)
  assert.equal(await p.locator('#pine-technical').getAttribute('open'),null)
  assert.equal(await p.locator('html').getAttribute('lang'),lang)
  assert.equal(await p.locator('html').getAttribute('data-research-theme'),theme)
  const run=async()=>{await p.locator('#submit').click();await p.waitForFunction(()=>!document.querySelector('#submit').disabled&&document.querySelector('#pine-result-overview h3'));assert.equal(await p.locator('#pine-error').isVisible(),false,await p.locator('#status').innerText());assert.equal(await p.locator('#download').isVisible(),true)}
  await run();assert.ok(await p.locator('.pine-preview-line').count()>0)
  const before=await p.locator('#source').inputValue();await p.locator('#mode').selectOption('resin-history');assert.equal(await p.locator('#source').inputValue(),before);await run()
  await p.locator('[data-example=rsi]').click();await run()
  await p.locator('[data-example=strategy]').click();await run()
  await p.locator('#pine-technical summary').click();assert.match(await p.locator('#output').textContent(),/"trades"/)
  await p.locator('[data-example=alert]').click();await run();assert.match(await p.locator('#output').textContent(),/"events"/)
  await p.locator('input[name=pine-data][value=file]').check();assert.equal(await p.locator('#dataset').isVisible(),true)
  await p.locator('#dataset').setInputFiles(path.resolve('public/pine/fixture.json'));await run()
  await p.locator('input[name=pine-data][value=sample]').check();await p.locator('#source').fill('this is not Pine');await runFailure(p)
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)
  assert.deepEqual(errors,[])
  await p.locator('#pine-theme').click();assert.equal(await p.locator('html').getAttribute('data-research-theme'),theme==='dark'?'light':'dark')
  console.log('PINE_LAB_PASS',lang,width,theme)
  await p.close()
 }
 const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});await p.goto(origin+'/');await p.locator('#pine-workspace').evaluate(b=>b.click());await p.locator('.pine-beginner [data-example=rsi]').click()
 const controls=await p.evaluate(()=>{const e=document.querySelector('#dialogBody'),s=e.querySelectorAll('select');return {code:e.querySelector('.pine-source-editor').value,mode:s[2].value,placement:s[3].value,advanced:e.querySelector('details').open,button:document.querySelector('#confirm').textContent,overflow:document.querySelector('#dialogBody').scrollWidth>document.querySelector('#dialogBody').clientWidth}})
 assert.match(controls.code,/ta.rsi/);assert.equal(controls.mode,'indicator');assert.equal(controls.placement,'separate');assert.equal(controls.advanced,false);assert.match(controls.button,/保存并运行/);assert.equal(controls.overflow,false)
 await p.locator('#dialogBody select').nth(2).selectOption('resin-history');assert.equal(await p.locator('.pine-source-editor').inputValue(),controls.code)
 await p.locator('#dialogBody details summary').click();assert.equal(await p.locator('#dialogBody textarea').nth(1).isVisible(),true)
 console.log('PINE_WORKSPACE_BEGINNER_PASS')
 await p.close()
 }finally{await browser.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e);process.exitCode=1})
async function runFailure(p){await p.locator('#submit').click();await p.waitForFunction(()=>!document.querySelector('#submit').disabled&&document.querySelector('#pine-result-overview h3'));assert.equal(await p.locator('#pine-error').isVisible(),true);assert.equal(await p.locator('#download').isVisible(),false);assert.ok((await p.locator('#pine-error-text').textContent()).length>0)}
