const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),{pathToFileURL}=require('node:url')
;(async()=>{
 const root=require('node:path').resolve(__dirname,'../..')
 const {startAccounts}=await import(pathToFileURL(root+'/services/accounts/server.mjs'))
 const {server,origin}=await startAccounts({port:0,database:':memory:',production:false})
 const browser=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
 try{
  const page=await browser.newPage(),errors=[],requests=[]
  page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>requests.push(r.url()))
  await page.goto(origin+'/pine/')
  const csp=await page.evaluate(async()=>({mit:(await fetch('/account/pine-mit-runner.js')).headers.get('content-security-policy'),resin:(await fetch('/account/pine-resin-runner.js')).headers.get('content-security-policy')}))
  assert.equal(csp.mit,"default-src 'none'; script-src 'none'; connect-src 'none'; worker-src 'none'")
  assert.equal(csp.resin,"default-src 'none'; script-src 'wasm-unsafe-eval'; connect-src 'none'; worker-src 'none'")
  const result=await page.evaluate(async()=>{
   const dataset=await(await fetch('/pine/fixture.json')).text()
   const run=(url,source,mode)=>new Promise((resolve,reject)=>{
    const w=new Worker(url,{type:'module'}),ch=new MessageChannel(),timer=setTimeout(()=>{w.terminate();reject(Error('timeout'))},5000)
    w.onerror=e=>{clearTimeout(timer);w.terminate();reject(Error(e.message||'worker error'))}
    ch.port1.onmessage=({data})=>{if(data.type==='result'){clearTimeout(timer);w.terminate();ch.port1.close();resolve(data.result)}}
    w.postMessage({source,dataset,mode},[ch.port2])
   })
   const source='//@version=6\nindicator("Browser")\nplot(ta.sma(close,3))'
   return {mit:await run('/account/pine-mit-runner.js',source,'indicator'),resin:await run('/account/pine-resin-runner.js',source,'resin-history'),rejected:await run('/account/pine-resin-runner.js','//@version=6\nindicator("Blocked")\nplot(fetch("https://example.com"))','resin-history')}
  })
  assert.equal(result.mit.execution,'passed',result.mit.error);assert.equal(result.resin.execution,'passed',result.resin.error)
  assert.deepEqual(result.resin.plots[0].points,result.mit.plots[0].points)
  assert.equal(result.rejected.execution,'not run')
  await page.locator('#mode').selectOption('resin-history')
  await page.locator('#source').fill('//@version=6\nindicator("Native")\nplot(close)')
  await page.locator('#dataset').setInputFiles(root+'/public/pine/fixture.json')
  await page.locator('#submit').click()
  await page.waitForFunction(()=>document.querySelector('#output').hidden===false)
  assert.match(await page.locator('#output').textContent(),/Resin 0.4.0/)
  const fs=require('node:fs')
  const ict=fs.readFileSync(root+'/node_modules/@opus-aether-ai/pine-transpiler/fixtures/ict-killzones.pine','utf8')
  const start=Date.UTC(2024,2,9),rows=Array.from({length:1500},(_,i)=>{const o=100+i*.02+Math.sin(i/14)*3,c=o+.3*Math.sin(i);return {timestamp:start+i*300000,open:o,high:Math.max(o,c)+.5,low:Math.min(o,c)-.5,close:c,volume:100}})
  await page.locator('#source').fill(ict)
  await page.locator('#dataset').setInputFiles({name:'ict-fixture.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({datasetId:'ICT-test',source:'synthetic',symbol:'BTC',timeframe:'5',rows}))})
  await page.locator('#submit').click()
  await page.waitForFunction(()=>!document.querySelector('#output').hidden&&document.querySelector('#output').textContent.includes('Broke London Low'))
  const out=await page.locator('#output').textContent()
  assert.match(out,/"delivered": false/)
  assert.match(out,/"kind": "box"/)
  console.log('CHROMIUM_ICT_HISTORICAL_PASS',JSON.stringify({sourceChars:ict.length,rows:rows.length,alertDelivered:false}))
  assert.deepEqual(errors,[])
  assert.ok(requests.every(x=>x.startsWith(origin)||x.startsWith('data:')),JSON.stringify(requests))
  console.log('CHROMIUM_RESIN_GUEST_PASS',JSON.stringify({csp,points:result.resin.plots[0].points.length,externalRequests:0}))
 }finally{await browser.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e);process.exitCode=1})
