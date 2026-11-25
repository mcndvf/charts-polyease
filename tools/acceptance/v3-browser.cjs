const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
(async()=>{
 const {startAccounts}=await import('../../services/accounts/server.mjs');
 const {server,origin}=await startAccounts({port:0,database:':memory:',production:false});
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,args:['--no-sandbox']});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(origin+'/v3/');
  await page.evaluate(async()=>{const r=await fetch('/account/api/register',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({username:'v3fixture',password:'test-password-123456'})});if(!r.ok)throw Error(await r.text())});
  await page.reload();
  await page.route('https://api.hyperliquid.xyz/info',async r=>{
   await r.fulfill({status:200,contentType:'application/json',headers:{'Access-Control-Allow-Origin':'*'},body:JSON.stringify([{universe:[{name:'BTC'},{name:'SOL'}]},[{funding:'-0.001'},{funding:'0.001'}]])});
  });
  await page.locator('#language').selectOption('en');
  await page.locator('#customTitle').click();
  await page.locator('#customEnabled').check();
  await page.locator('#customRule').fill(JSON.stringify({op:'lt',left:{kind:'funding',maxAge:300000},right:{kind:'constant',value:0}}));
  await page.locator('#coins').fill('BTC,SOL');
  await page.locator('#run').click();
  await page.waitForFunction(()=>document.querySelectorAll('#results article').length===2);
  assert.match(await page.locator('#results').innerText(),/BTC[\s\S]*Matched[\s\S]*SOL[\s\S]*Not matched/);
  await page.locator('#results article').last().locator('button').click();
  assert.match(await page.locator('#evidence').innerText(),/0.001/);
  await page.locator('#matchedOnly').check();
  assert.equal(await page.locator('#results article').count(),1);
  await page.locator('#saveRule').click();
  await page.waitForFunction(()=>document.querySelectorAll('#savedRules article').length===1);
  assert.equal(await page.locator('#savedRules button').first().isDisabled(),true);
  const draft={coin:'BTC',period:'1h',drawing:{id:'d',name:'horizontalStraightLine',points:[{timestamp:0,value:100}]}};
  await page.goto(origin+'/v3/#drawing='+encodeURIComponent(JSON.stringify(draft)));
  await page.reload();
  assert.equal(await page.locator('#customEnabled').isChecked(),true);
  assert.equal(JSON.parse(await page.locator('#customRule').inputValue()).right.geometry.points[0].value,100);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  assert.deepEqual(errors,[]);
  console.log('PASS: mobile-sized Chromium scan, evidence, matched filter, authenticated draft persistence, disabled public monitoring, drawing draft, no overflow or uncaught exceptions');
 }finally{await browser.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e);process.exitCode=1});
