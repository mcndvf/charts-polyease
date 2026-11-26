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
  const observedSource='//@version=6\nindicator("Observed rollback")\nvar int a=0\nvarip int b=0\na+=1\nb+=1\nplot(a)\nplot(b)\nalert(str.tostring(b),alert.freq_all)'
  const t=1704067200000,observedRows=[{timestamp:t,open:10,high:10,low:10,close:10,volume:1},{timestamp:t+60000,open:11,high:13,low:11,close:13,volume:3}]
  const updates=[1,2,3].map((v,i)=>({timestamp:t+60000,observedAt:t+60000+(i===2?60000:i*1000),confirmed:i===2,open:11,high:10+v,low:11,close:10+v,volume:v}))
  await page.locator('#mode').selectOption('resin-observed')
  await page.locator('#source').fill(observedSource)
  await page.locator('#dataset').setInputFiles({name:'observations.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({datasetId:'recorded-fixture',source:'synthetic test updates',symbol:'BTC',timeframe:'1',rows:observedRows,updates}))})
  await page.locator('#submit').click()
  await page.waitForFunction(()=>!document.querySelector('#output').hidden&&document.querySelector('#output').textContent.includes('Recorded update trace'))
  const observedOutput=await page.locator('#output').textContent()
  const trace=JSON.parse(observedOutput.split('Recorded update trace (not live delivery):\n')[1].split('\nEngine:')[0])
  assert.deepEqual(trace.trace.map(x=>x.values),[[2,2],[2,3],[2,4]])
  assert.equal(trace.delivered,false)
  console.log('CHROMIUM_RESIN_OBSERVED_REPLAY_PASS',JSON.stringify({trace:trace.trace.map(x=>x.values),delivered:false}))
  const nested=await page.evaluate(async t=>{
   const make=(symbol,step,values)=>({datasetId:symbol+step,source:'synthetic',symbol,timeframe:String(step/60000),rows:values.map((c,i)=>({timestamp:t+i*step,open:c,high:c,low:c,close:c,volume:1}))})
   const d={...make('BTC',60000,Array(30).fill(100)),contexts:[make('ETH',300000,[10,11,12,13,14,15]),make('BTC',900000,[100,200])]}
   const source='//@version=6\nindicator("Nested")\nplot(request.security("ETH","5",request.security("BTC","15",close)+close))'
   return await new Promise((resolve,reject)=>{const w=new Worker('/account/pine-resin-runner.js',{type:'module'}),ch=new MessageChannel(),timer=setTimeout(()=>{w.terminate();reject(Error('timeout'))},5000);w.onerror=e=>{clearTimeout(timer);w.terminate();reject(Error(e.message))};ch.port1.onmessage=({data})=>{if(data.type==='result'){clearTimeout(timer);w.terminate();ch.port1.close();resolve(data.result)}};w.postMessage({source,dataset:JSON.stringify(d),mode:'resin-history'},[ch.port2])})
  },t)
  assert.equal(nested.execution,'passed',nested.error)
  assert.deepEqual(nested.plots[0].points.map(p=>p.value),[...Array(14).fill(null),...Array(5).fill(112),...Array(5).fill(113),...Array(5).fill(114),215])
  console.log('CHROMIUM_RESIN_NESTED_CONTEXT_PASS',JSON.stringify({points:30,last:215}))
  const inherited=await page.evaluate(async t=>{
   const make=(symbol,step,values)=>({datasetId:symbol+step,source:'synthetic',symbol,timeframe:String(step/60000),rows:values.map((c,i)=>({timestamp:t+i*step,open:c,high:c,low:c,close:c,volume:1}))})
   const d={...make('BTC',60000,Array(30).fill(999)),contexts:[make('ETH',300000,[10,11,12,13,14,15]),make('ETH',900000,[100,200])]}
   const source='//@version=6\nindicator("Nested inherited")\nplot(request.security("ETH","5",request.security(syminfo.tickerid,"15",close)+close))'
   return await new Promise((resolve,reject)=>{const w=new Worker('/account/pine-resin-runner.js',{type:'module'}),ch=new MessageChannel(),timer=setTimeout(()=>{w.terminate();reject(Error('timeout'))},5000);w.onerror=e=>{clearTimeout(timer);w.terminate();reject(Error(e.message))};ch.port1.onmessage=({data})=>{if(data.type==='result'){clearTimeout(timer);w.terminate();ch.port1.close();resolve(data.result)}};w.postMessage({source,dataset:JSON.stringify(d),mode:'resin-history'},[ch.port2])})
  },t)
  assert.equal(inherited.execution,'passed',inherited.error)
  assert.deepEqual(inherited.plots[0].points,nested.plots[0].points)
  console.log('CHROMIUM_RESIN_INHERITED_CONTEXT_PASS',JSON.stringify({points:30,last:215}))
  const descending=await page.evaluate(async t=>{
   const make=(symbol,step,values)=>({datasetId:symbol+step,source:'synthetic',symbol,timeframe:String(step/60000),rows:values.map(c=>c).map((c,i)=>({timestamp:t+i*step,open:c,high:c,low:c,close:c,volume:1}))})
   const d={...make('BTC',60000,Array(30).fill(999)),contexts:[make('ETH',900000,[10,20]),make('ETH',300000,[1,2,3,4,5,6])]}
   const source='//@version=6\nindicator("Nested descending")\nplot(request.security("ETH","15",request.security("ETH","5",close)+close))'
   return await new Promise((resolve,reject)=>{const w=new Worker('/account/pine-resin-runner.js',{type:'module'}),ch=new MessageChannel(),timer=setTimeout(()=>{w.terminate();reject(Error('timeout'))},5000);w.onerror=e=>{clearTimeout(timer);w.terminate();reject(Error(e.message))};ch.port1.onmessage=({data})=>{if(data.type==='result'){clearTimeout(timer);w.terminate();ch.port1.close();resolve(data.result)}};w.postMessage({source,dataset:JSON.stringify(d),mode:'resin-history'},[ch.port2])})
  },t)
  assert.equal(descending.execution,'passed',descending.error)
  assert.deepEqual(descending.plots[0].points.map(p=>p.value),[...Array(14).fill(null),...Array(15).fill(13),26])
  console.log('CHROMIUM_RESIN_DESCENDING_CONTEXT_PASS',JSON.stringify({points:30,last:26}))
  const dynamic=await page.evaluate(async t=>{
   const make=(symbol,step,values)=>({datasetId:symbol+step,source:'synthetic',symbol,timeframe:String(step/60000),rows:values.map((c,i)=>({timestamp:t+i*step,open:c,high:c,low:c,close:c,volume:1}))})
   const d={...make('BTC',60000,Array(30).fill(999)),contexts:[make('ETH',300000,[10,11,12,13,14,15]),make('SOL',300000,[20,21,22,23,24,25]),make('ETH',900000,[100,200]),make('SOL',900000,[1000,2000])]}
   const source='//@version=6\nindicator("Dynamic inherited")\nplot(request.security(bar_index%2==0?"ETH":"SOL","5",request.security(syminfo.tickerid,"15",close)+close))'
   return await new Promise((resolve,reject)=>{const w=new Worker('/account/pine-resin-runner.js',{type:'module'}),ch=new MessageChannel(),timer=setTimeout(()=>{w.terminate();reject(Error('timeout'))},5000);w.onerror=e=>{clearTimeout(timer);w.terminate();reject(Error(e.message))};ch.port1.onmessage=({data})=>{if(data.type==='result'){clearTimeout(timer);w.terminate();ch.port1.close();resolve(data.result)}};w.postMessage({source,dataset:JSON.stringify(d),mode:'resin-history'},[ch.port2])})
  },t)
  assert.equal(dynamic.execution,'passed',dynamic.error)
  assert.deepEqual(dynamic.plots[0].points.map(p=>p.value),Array.from({length:30},(_,i)=>{const j=Math.floor((i+1)/5)-1,k=Math.floor((i+1)/15)-1;return k<0?null:(i%2===0?[10,11,12,13,14,15]:[20,21,22,23,24,25])[j]+(i%2===0?[100,200]:[1000,2000])[k]}))
  console.log('CHROMIUM_RESIN_DYNAMIC_INHERITED_PASS',JSON.stringify({points:30,last:2025}))
  const namedNested=await page.evaluate(async t=>{
   const make=(symbol,step,values)=>({datasetId:symbol+step,source:'synthetic',symbol,timeframe:String(step/60000),rows:values.map((c,i)=>({timestamp:t+i*step,open:c,high:c,low:c,close:c,volume:1}))})
   const d={...make('BTC',60000,Array(30).fill(999)),contexts:[make('ETH',300000,[10,11,12,13,14,15]),make('SOL',300000,[20,21,22,23,24,25]),make('ETH',900000,[100,200]),make('SOL',900000,[1000,2000])]}
   const source='//@version=6\nindicator("Named inherited")\nstring sym=bar_index%2==0?"ETH":"SOL"\nplot(request.security(sym,"5",request.security(syminfo.tickerid,"15",close)+close))'
   return await new Promise((resolve,reject)=>{const w=new Worker('/account/pine-resin-runner.js',{type:'module'}),ch=new MessageChannel(),timer=setTimeout(()=>{w.terminate();reject(Error('timeout'))},5000);w.onerror=e=>{clearTimeout(timer);w.terminate();reject(Error(e.message))};ch.port1.onmessage=({data})=>{if(data.type==='result'){clearTimeout(timer);w.terminate();ch.port1.close();resolve(data.result)}};w.postMessage({source,dataset:JSON.stringify(d),mode:'resin-history'},[ch.port2])})
  },t)
  assert.equal(namedNested.execution,'passed',namedNested.error)
  assert.deepEqual(namedNested.plots[0].points.map(p=>p.value),Array.from({length:30},(_,i)=>{const j=Math.floor((i+1)/5)-1,k=Math.floor((i+1)/15)-1;return k<0?null:(i%2===0?[10,11,12,13,14,15]:[20,21,22,23,24,25])[j]+(i%2===0?[100,200]:[1000,2000])[k]}))
  console.log('CHROMIUM_RESIN_NAMED_NESTED_PASS',JSON.stringify({points:30,last:2025}))



  assert.deepEqual(errors,[])
  assert.ok(requests.every(x=>x.startsWith(origin)||x.startsWith('data:')),JSON.stringify(requests))
  console.log('CHROMIUM_RESIN_GUEST_PASS',JSON.stringify({csp,points:result.resin.plots[0].points.length,externalRequests:0}))
 }finally{await browser.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e);process.exitCode=1})
