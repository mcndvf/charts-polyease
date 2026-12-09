const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core')
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http')
const root=path.resolve('public')
const dialog=fs.readFileSync(path.join(root,'index.html'),'utf8').match(/<dialog id="chart-share-dialog"[\s\S]*?<\/dialog>/)[0]
const server=http.createServer((req,res)=>{
 const name=new URL(req.url,'http://localhost').pathname
 if(name==='/'){res.setHeader('content-type','text/html');return res.end('<!doctype html><html lang="zh-Hans"><link rel="stylesheet" href="/style.css"><body><div id="host"></div>'+dialog+'</body></html>')}
 const file=path.resolve(root,'.'+name)
 if(!file.startsWith(root+'/')||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.statusCode=404;return res.end()}
 res.setHeader('content-type',name.endsWith('.css')?'text/css':name.endsWith('.mjs')||name.endsWith('.js')?'text/javascript':'application/octet-stream');fs.createReadStream(file).pipe(res)
})
;(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const browser=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
 try{
 const end=Date.now()-1000,day=86400000,period=process.env.PORTFOLIO_TEST_PERIOD||'30d'
 const rows=process.env.PORTFOLIO_REAL_FIXTURE?JSON.parse(fs.readFileSync(process.env.PORTFOLIO_REAL_FIXTURE,'utf8')):[1,2].map(n=>({address:'0x'+String(n).repeat(40),raw:[['month',{accountValueHistory:[[end-30*day,50],[end,60]],pnlHistory:[[end-30*day,0],[end,10]]}]],ledger:[],from_:end-30*day,to_:end}))
 for(const mobile of [false,true]){
 const p=await browser.newPage({viewport:mobile?{width:393,height:852}:{width:1440,height:900},isMobile:mobile,hasTouch:mobile})
 const errors=[];p.on('pageerror',e=>errors.push(e.message))
 await p.goto('http://127.0.0.1:'+server.address().port)
 const expected=await p.evaluate(async ({rows,mobile,period})=>{
  const [{createPortfolioPanel},{createChartShareDialog},{normalizePortfolioHistory,normalizePortfolioLedger,portfolioView}]=await Promise.all([import('/portfolio-panel.mjs'),import('/chart-share-dialog.mjs'),import('/portfolio-history.mjs')])
  const t=s=>s,owner=rows[0].address
  const show=createChartShareDialog({t,mobileWorkspace:()=>mobile})
  const panel=createPortfolioPanel({t,locale:'zh-Hans',onShare:show.portfolio,onShareUpdate:show.updatePortfolio})
  const now=Date.now()
  const accounts=rows.map(r=>({address:r.address,name:'Desk',portfolioHistory:normalizePortfolioHistory(r.raw,now),portfolioLedger:normalizePortfolioLedger(r.ledger,{address:r.address,from:r.from_,to:r.to_??r.to,complete:r.ledger.length<500})}))
  const render=a=>document.getElementById('host').replaceChildren(panel.render({owner,accounts:a,scope:'',status:{accounts:a.length}}))
  render(accounts.map(a=>({...a,portfolioLedger:null})))
  panel.setPeriod(period)
  window.resolveLedger=()=>render(accounts)
  const result=portfolioView(accounts,{period,now})
  return {openingFromFunding:result.openingFromFunding,pnl:result.netPnl,equity:result.equity,roi:result.roi,text:new Intl.NumberFormat('zh-Hans',{signDisplay:'exceptZero',maximumFractionDigits:2}).format(result.roi)+'%'}
 },{rows,mobile,period})
 assert.ok(Number.isFinite(expected.roi))
 assert.match(await p.locator('.portfolio-roi dd').innerText(),/同步中/)
 const shareEntry=p.locator('.portfolio-head button');
 const shareStyle=await shareEntry.evaluate(e=>{const r=e.getBoundingClientRect(),svg=e.querySelector('svg');return {width:r.width,height:r.height,path:svg.querySelector('path').getAttribute('d'),label:e.getAttribute('aria-label'),fill:getComputedStyle(svg).fill,standard:e.classList.contains('share-trigger')&&!e.classList.contains('share-trigger-compact')}});
 assert.ok(shareStyle.standard&&shareStyle.label&&shareStyle.fill==='none');
 assert.equal(shareStyle.path,'M12 15V3m-5 5 5-5 5 5 M5 12v9h14v-9');
 if(mobile)assert.ok(shareStyle.width>=44&&shareStyle.height>=44,JSON.stringify(shareStyle));
 await shareEntry.click()
 const share=p.locator('#chart-share-dialog'),confirm=p.locator('#chart-share-copy'),caption=p.locator('#chart-share-text'),preview=p.locator('#chart-share-preview')
 await share.waitFor({state:'visible'})
 assert.ok(await confirm.isEnabled())
 assert.ok(await p.locator('[data-portfolio-share=metric-pnl]').isChecked())
 assert.match(await caption.inputValue(),/金额已隐藏/)
 const hiddenPnl=await preview.getAttribute('src')
 await p.locator('[data-portfolio-share=amount]').check()
 assert.ok(await confirm.isEnabled())
 assert.ok((await caption.inputValue()).includes('USD'))
 assert.notEqual(await preview.getAttribute('src'),hiddenPnl)
 await p.locator('[data-portfolio-share=amount]').uncheck()
 assert.ok(await confirm.isEnabled())
 assert.match(await caption.inputValue(),/金额已隐藏/)
 assert.ok(!(await caption.inputValue()).match(/[+-]?[\d,]+(?:\.\d+)? USD/))
 await p.locator('[data-portfolio-share=metric-equity]').check()
 assert.ok(await confirm.isEnabled())
 assert.match(await caption.inputValue(),/金额已隐藏/)
 await p.locator('[data-portfolio-share=equity]').check()
 assert.ok(await confirm.isEnabled())
 assert.match(await caption.inputValue(),/权益/)
 await p.locator('[data-portfolio-share=metric-roi]').check()
 assert.ok(await confirm.isDisabled())
 assert.match(await caption.inputValue(),/ROI 同步中/)
 const previous=await preview.getAttribute('src')
 await p.evaluate(()=>window.resolveLedger())
 await p.waitForFunction(()=>!document.querySelector('#chart-share-copy').disabled)
 assert.ok(await share.isVisible())
 assert.notEqual(await preview.getAttribute('src'),previous)
 assert.ok((await caption.inputValue()).includes(expected.text))
 assert.ok((await p.locator('.portfolio-roi dd').innerText()).includes(expected.text))
 if(expected.openingFromFunding){assert.match(await caption.inputValue(),/期初本金已核验/);assert.match(await p.locator('.portfolio-panel').innerText(),/期初权益按已核验的首次转入重建/)}
 assert.ok(!(await caption.inputValue()).includes('USD'))
 assert.ok(!(await caption.inputValue()).includes(rows[0].address))
 assert.deepEqual(await preview.evaluate(async e=>{await e.decode();return [e.naturalWidth,e.naturalHeight]}),[1600,900])
 await p.locator('#chart-share-cancel').click()
 await p.locator('.portfolio-chart-head button').nth(1).click()
 await p.locator('.portfolio-head button').click()
 assert.ok(await p.locator('[data-portfolio-share=metric-equity]').isChecked())
 assert.ok(await confirm.isEnabled())
 assert.match(await caption.inputValue(),/金额已隐藏/)
 assert.deepEqual(errors,[])
 console.log('PASS',mobile?'mobile':'desktop','pending ROI auto-updates open share, matching ROI and privacy:',expected.text)
 await p.close()
 }
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1})
