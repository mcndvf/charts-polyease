// Live website acceptance with an isolated, unfunded test signer.
// Supply the actual, unmodified TradingView-compatible file and an operator
// registration callback that excludes the new address from business metrics.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core')
const {privateKeyToAccount,generatePrivateKey}=require('viem/accounts')
const {execFileSync}=require('node:child_process')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const crypto=require('node:crypto')
;(async()=>{
 const origin=process.env.CHARTS_TEST_ORIGIN, sample=process.env.CHARTS_TEST_FILE, registrar=process.env.CHARTS_TEST_REGISTER
 assert.ok(origin&&sample&&registrar,'origin, public sample file, and test-account registrar required')
 const source=fs.readFileSync(sample),tokens=source.toString().trim().split(/[\r\n,;]+/).filter(Boolean)
 const wallet=privateKeyToAccount(generatePrivateKey())
 execFileSync(registrar,[wallet.address.toLowerCase()],{stdio:'inherit'})
 const b=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
 const ctx=await b.newContext({viewport:{width:1440,height:1000}}),p=await ctx.newPage()
 const evidence=process.env.CHARTS_TEST_EVIDENCE||'/tmp/chats-market-recovery'
 fs.mkdirSync(evidence,{recursive:true})
 const api=async(path,data,binding)=>{const h={origin,...(binding?{'X-Charts-Session':binding}:{})};const r=data?await ctx.request.post(origin+'/account/api/'+path,{headers:h,data}):await ctx.request.get(origin+'/account/api/'+path,{headers:h});assert.ok(r.ok(),path+' HTTP '+r.status()+' '+await r.text());return r.json()}
 try{
  const errors=[],telemetry=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('response',r=>{if(r.url().endsWith('/account/api/indicator-usage')&&r.request().method()==='POST')telemetry.push({status:r.status(),events:r.request().postDataJSON()?.events?.filter(e=>e.kind==='migration')??[]})})
  await p.addInitScript(()=>{localStorage.setItem('charts.locale.v1','zh-Hans');localStorage.setItem('charts.indicator-usage.test','1');localStorage.setItem('charts.symbol-sync-opt-in.v1','1')})
  const ch=await api('wallet-challenge',{address:wallet.address,chainId:137})
  const owner=await api('wallet-verify',{message:ch.message,signature:await wallet.signMessage({message:ch.message})})
  console.log('test-account authenticated; source',tokens.length,'sha256',crypto.createHash('sha256').update(source).digest('hex'))
  await p.goto(origin+'/',{waitUntil:'domcontentloaded',timeout:60000})
  await p.waitForFunction(()=>typeof document.querySelector('#tv-migration-nav')?.onclick==='function',null,{timeout:60000})
  await p.locator('#tv-migration-nav').click()
  const d=p.locator('#dialog .tv-migration')
  await d.waitFor({timeout:30000})
  await d.locator('input[type=file]').first().setInputFiles(sample)
  const recovery=d.locator('.tv-migration-market-recovery')
  await recovery.waitFor({timeout:90000})
  const rows=recovery.locator(':scope > div')
  const rowCount=await rows.count()
  const choices=[]
  assert.equal(rowCount,tokens.length,'all Coinbase entries should require replacement confirmation')
  assert.ok(await recovery.getByRole('button',{name:'确认替代市场'}).isDisabled(),'no automatic selection')
  await p.screenshot({path:evidence+'/01-unmatched.png'})
  // Select only an available same-underlying candidate. Prefer Binance spot
  // over perpetuals, and leave unavailable originals unmigrated.
  for(let i=0;i<rowCount;i++){
   const row=rows.nth(i),raw=await row.locator('p').first().innerText(),s=row.locator('select')
   const opts=await s.locator('option').evaluateAll(a=>a.map(x=>({v:x.value,l:x.textContent})).filter(x=>x.v))
   const base=raw.split(':').at(-1).replace(/USD$/,'')
   const picked=opts.find(x=>x.v==='BINANCE:SPOT:'+base+'USDT')||opts.find(x=>x.v===base)||opts.find(x=>x.v==='BINANCE:USDM:'+base+'USDT')
   if(picked){await s.selectOption(picked.v);choices.push({original:raw,replacement:picked.v})}
  }
  assert.ok(choices.length>=2,'at least two verified live candidates')
  await recovery.getByRole('button',{name:'确认替代市场'}).click()
  await d.getByText('已确认替代市场 · '+choices.length,{exact:true}).waitFor({timeout:60000})
  await p.screenshot({path:evidence+'/02-confirmed.png'})
  await d.getByRole('button',{name:'完成迁移',exact:true}).click()
  const confirm=p.locator('.tv-migration-confirm')
  await confirm.getByRole('button',{name:'继续部分迁移'}).waitFor()
  await p.screenshot({path:evidence+'/03-review.png'})
  await confirm.getByRole('button',{name:'继续部分迁移'}).click()
  await p.locator('#migration-completion').waitFor({timeout:90000})
  const cloud=await api('migration',null,owner.binding)
  assert.deepEqual(cloud.workspace.watch,choices.map(c=>c.replacement))
  assert.equal(cloud.migration.report.checkOutcome,'partial')
  assert.equal(cloud.migration.report.omissions.length,tokens.length)
  assert.equal(cloud.migration.report.restoreStatus,'full')
  await p.screenshot({path:evidence+'/04-restored.png'})
  await p.reload({waitUntil:'domcontentloaded',timeout:60000})
  await p.waitForFunction(expected=>{const w=JSON.parse(localStorage.getItem('charts-v1')||'null');return JSON.stringify(w?.watch)===JSON.stringify(expected)},choices.map(c=>c.replacement),{timeout:60000})
  await p.waitForTimeout(4000)
  assert.deepEqual(errors,[],'browser errors')
  assert.ok(telemetry.every(r=>r.status===200),'telemetry accepted')
  console.log(JSON.stringify({sample:tokens.length,initialExact:0,confirmed:choices.length,unresolved:tokens.length-choices.length,choices,revision:cloud.revision,checkOutcome:cloud.migration.report.checkOutcome,restoreStatus:cloud.migration.report.restoreStatus,outcome:cloud.migration.report.outcome,reloaded:true,telemetry:telemetry.map(x=>({status:x.status,count:x.events.length})),errors},null,2))
  fs.writeFileSync(evidence+'/result.json',JSON.stringify({source:tokens.length,choices,unresolved:tokens.length-choices.length,revision:cloud.revision,report:cloud.migration.report},null,2))
 }catch(e){console.log('E2E error',e.message);await p.screenshot({path:evidence+'/error.png'}).catch(()=>{});console.log((await p.locator('body').innerText().catch(()=>'' )).slice(-3000));throw e}
 finally{await ctx.close();await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
