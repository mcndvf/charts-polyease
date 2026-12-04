const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core')
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),http=require('node:http')
const root=path.resolve('public')
const server=http.createServer((req,res)=>{
 const u=new URL(req.url,'http://localhost')
 if(u.pathname==='/'){res.setHeader('Content-Type','text/html');return res.end('<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/style.css"><main id="view-chart"><div id="mobile-dock"></div></main>')}
 const file=path.join(root,u.pathname)
 if(!file.startsWith(root+'/')||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.statusCode=404;return res.end()}
 res.setHeader('Content-Type',/\.(mjs|js)$/.test(file)?'text/javascript':file.endsWith('.css')?'text/css':'application/octet-stream')
 fs.createReadStream(file).pipe(res)
})
;(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const origin='http://127.0.0.1:'+server.address().port
 const browser=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
 try{
  for(const mobile of [false,true]){
   const p=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1440,height:900}})
   const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log('PAGE ERROR',e.stack)});await p.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort())
   await p.goto(origin)
   await p.evaluate(async mobile=>{
    const {mountAccountHub}=await import('/account-hub.mjs')
    const master='0x'+'a'.repeat(40),now=Date.now(),a={address:master,name:null,mode:'unifiedAccount',positionAt:now,positions:[],orders:[],provisional:false}
    document.body.classList.toggle('mobile-workspace',mobile)
    const feed={active:true,master,accounts:()=>[a],positions:()=>[],status:()=>({accounts:1,positionReady:1})}
    const api=async q=>{if(q.type==='meta')return {universe:[{name:'BTC',szDecimals:2,maxLeverage:20}]};if(q.type==='activeAssetData')return {user:master,coin:'BTC',markPx:'100',leverage:{type:'cross',value:2},maxTradeSzs:['10','10'],availableToTrade:['1000','1000']};throw Error('Unexpected '+q.type)}
    window.exchangeCalls=0
    window.hub=mountAccountHub({t:x=>x,accountFeed:feed,fillFeed:{},activeCoin:()=>'BTC',previewState:()=>null,api,getSigner:async()=>({address:master}),tradeContext:()=>({amount:250,unit:'size',tp:150,sl:90}),tradeAllowed:()=>true,exchangeSession:async()=>{window.exchangeCalls++;throw Error('No exchange calls allowed')}})
   },mobile)
   for(const side of ['long','short']){
    await p.evaluate(side=>hub.open('order',{openingSide:side}),side)
    await p.waitForFunction(()=>document.querySelector('.hub-order-capacity')?.textContent.includes('可交易上限'))
    const ticket=p.locator('#account-hub'),amount=ticket.locator('.hub-order-amount input'),selected=ticket.locator(side==='long'?'button.buy':'button.sell'),opposite=ticket.locator(side==='long'?'button.sell':'button.buy')
    assert.equal(await amount.inputValue(),'')
    assert.equal(await ticket.locator('.hub-order-amount select').inputValue(),'notional')
    assert.equal(await ticket.locator('.hub-ticket input[aria-label="止盈触发价"]').inputValue(),'')
    assert.equal(await ticket.locator('.hub-ticket input[aria-label="止损触发价"]').inputValue(),'')
    assert.equal(await opposite.count(),0)
    assert.equal(await selected.isDisabled(),true)
    await amount.fill('25')
    await selected.click()
    await p.waitForFunction(()=>document.querySelector('.hub-confirm')||document.querySelector('.hub-order-feedback')?.textContent,{},{timeout:5000});assert.equal(await p.locator('.hub-confirm').count(),1,await p.locator('.hub-order-feedback').innerText())
    assert.equal(await p.evaluate(()=>exchangeCalls),0)
    await p.locator('.hub-confirm [data-modal-cancel]').click()
    await p.waitForFunction(()=>!document.querySelector('.hub-confirm'))
    assert.equal(await p.evaluate(()=>exchangeCalls),0)
    await p.evaluate(()=>new Promise(resolve=>{document.querySelector('#account-hub').addEventListener('close',resolve,{once:true});hub.close()}))
   }
   assert.deepEqual(errors,[]);await p.close()
   console.log('PASS',mobile?'mobile':'desktop','blank amount, selected direction, explicit confirmation, canceled without exchange calls')
  }
 }finally{await browser.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e);process.exitCode=1})
