const {chromium,webkit,devices}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),http=require('node:http')
const root=path.resolve('public')
const server=http.createServer((req,res)=>{
 const u=new URL(req.url,'http://localhost')
 if(u.pathname==='/'){res.setHeader('Content-Type','text/html');return res.end('<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/style.css"><main id="view-chart" class="workspace"><main></main><div id="mobile-dock"></div></main>')}
 const file=path.join(root,u.pathname);if(!file.startsWith(root+'/')||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.statusCode=404;return res.end()}
 res.setHeader('Content-Type',file.endsWith('.mjs')||file.endsWith('.js')?'text/javascript':file.endsWith('.css')?'text/css':'application/octet-stream');fs.createReadStream(file).pipe(res)
})
;(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port
 try{for(const [engine,opts] of [[chromium,{viewport:{width:1440,height:900}}],[webkit,{...devices['iPhone 13'],viewport:{width:390,height:844}}]]){
  const mobile=engine===webkit,b=await engine.launch(mobile?{}:{executablePath:process.env.CHROME_EXECUTABLE||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
  try{const p=await b.newPage(opts),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto(origin)
   await p.evaluate(async mobile=>{
    const {mountAccountHub}=await import('/account-hub.mjs');const {summarizeAccounts}=await import('/hl-account.mjs')
    document.body.classList.toggle('mobile-workspace',mobile)
    const addr=i=>'0x'+i.toString(16).padStart(40,'0'),now=Date.now(),make=n=>Array.from({length:n},(_,i)=>({address:addr(i+1),name:i===0?null:'Desk '+i,mode:'unifiedAccount',positionAt:now,spotAt:now,usdc:{total:100+i,available:80+i,hold:20,hasAvailableMap:true},spot:[],orders:[],ordersAt:now,ordersIncomplete:[],venueSummaries:{},positions:i%3===0?[{coin:'BTC',account:addr(i+1),name:'Desk '+i,dex:'',side:'long',size:1,entryPx:100,positionValue:110,unrealizedPnl:10,marginUsed:20,leverage:{type:'cross',value:2},liquidationPx:50}]:[]}))
    let list=make(12),master=addr(1)
    const feed={active:true,get master(){return master},accounts:()=>list,status:()=>({accounts:list.length,positionReady:list.length,ready:list.length,syncedAt:now}),summary:()=>summarizeAccounts(list),positions:()=>list.flatMap(a=>a.positions),refreshBalances(){}}
    window.hub=mountAccountHub({t:x=>x,accountFeed:feed,fillFeed:{coverage:()=>[]},previewState:()=>null,previewAddress:()=>{}})
    window.changeCount=n=>{list=make(n);hub.update()}
    window.refresh=()=>{document.activeElement?.blur();list[0].usdc.total+=1;hub.update()}
    hub.open('overview')
   },mobile)
   const groups=p.locator('.hub-account-group'),select=p.locator('.hub-account-select'),body=p.locator('.hub-body'),metric=p.locator('.hub-cash-balance strong')
   for(const count of [12,30]){
    await p.evaluate(n=>window.changeCount(n),count);assert.equal(await groups.count(),count)
    assert.equal(await p.locator('.hub-account-toggle[aria-expanded=true]').count(),0)
    const stats=await groups.evaluateAll(es=>es.map(e=>{const h=e.querySelector('.hub-account-toggle');return {height:h.getBoundingClientRect().height,client:e.clientHeight,scroll:e.scrollHeight}}))
    assert.ok(stats.every(s=>s.height>=44&&s.scroll<=s.client+1),JSON.stringify(stats))
    await body.evaluate(e=>e.scrollTop=e.scrollHeight);const last=await groups.last().boundingBox(),view=await body.boundingBox()
    assert.ok(last.y+last.height<=view.y+view.height+1)
    const total=await metric.innerText(),value=await groups.last().getAttribute('data-account')
    await select.selectOption(value);assert.equal(await groups.count(),1);assert.equal(await groups.first().locator('.hub-account-toggle').getAttribute('aria-expanded'),'true')
    assert.ok(await groups.first().locator('.hub-account-detail').isVisible());assert.equal(await metric.innerText(),total)
    await groups.first().locator('.hub-account-toggle').click();assert.equal(await groups.first().locator('.hub-account-detail').isVisible(),false)
    await p.evaluate(()=>window.refresh());assert.equal(await groups.count(),1);assert.equal(await groups.first().locator('.hub-account-toggle').getAttribute('aria-expanded'),'false')
    await select.selectOption('');assert.equal(await groups.count(),count)
    // Reopen an account with a position, verify details and account selection stay intact through refresh.
    await groups.first().locator('.hub-account-toggle').click();assert.ok(await groups.first().locator('.hub-position-row').isVisible())
    await p.evaluate(()=>window.refresh());assert.ok(await groups.first().locator('.hub-position-row').isVisible())
    await groups.first().locator('.hub-account-toggle').click()
    console.log('PASS',engine.name(),count,'accounts; no compressed headings; last reachable; select and expand; balance scope unchanged; refresh state retained')
   }
   assert.deepEqual(errors,[]);await p.close()
  }finally{await b.close()}
 }}finally{await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
