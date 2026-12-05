const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const {privateKeyToAccount,generatePrivateKey}=await import('viem/accounts')
 const {startAccounts}=await import('file://'+path.resolve('services/accounts/server.mjs')), {server,origin}=await startAccounts({port:0,database:':memory:',production:false})
 const browser=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
 const signer=privateKeyToAccount(generatePrivateKey()),fs=require('node:fs')
 try{
  for(const [width,height,mobile] of [[1440,900,false],[390,844,true],[320,568,true]]){
   const ctx=await browser.newContext({locale:'zh-CN',viewport:{width,height},isMobile:mobile,hasTouch:mobile})
   const p=await ctx.newPage();p.setDefaultTimeout(15000);const errors=[];p.on('pageerror',e=>errors.push(e.message))
   await p.addInitScript(address=>{
    localStorage.setItem('charts.intro.v1','dismissed')
    window.fixtureMethods=[]
    window.ethereum={request:async({method,params})=>{window.fixtureMethods.push(method);if(method==='eth_requestAccounts'||method==='eth_accounts')return [address];if(method==='personal_sign')return window.fixtureSign(params[0]);throw Error(method)},on(){},removeListener(){}}
   },signer.address)
   await p.exposeFunction('fixtureSign',message=>signer.signMessage({message}))
   // The production nginx serves public assets directly; the account test server
   // has a narrower static allowlist, so serve the same local public files here.
   await p.route(origin+'/**',async r=>{
    const pathname=new URL(r.request().url()).pathname, file=path.resolve('public','.'+pathname)
    if(r.request().method()==='GET'&&!pathname.startsWith('/account/')&&file.startsWith(path.resolve('public')+path.sep)&&fs.existsSync(file)&&fs.statSync(file).isFile()){
     const types={'.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml'}
     if(types[path.extname(file)])return r.fulfill({path:file,contentType:types[path.extname(file)]})
    }
    return r.fallback()
   })
   await p.route('**/account/api/wallet-config',async r=>{const res=await r.fetch();await r.fulfill({response:res,json:{...await res.json(),googleEnabled:true}})})
   await p.route('https://api.hyperliquid.xyz/info',r=>{const q=r.request().postDataJSON();return r.fulfill({json:q.type==='meta'?{universe:[{name:'BTC'}]}:q.type==='clearinghouseState'?{assetPositions:[]}:[]})})
   await p.routeWebSocket('wss://api.hyperliquid.xyz/ws',ws=>ws.onMessage(()=>{}))
   await p.goto(origin);await p.waitForFunction(()=>typeof document.querySelector('#connect')?.onclick==='function');await p.locator('#connect').click()
   const body=p.locator('#connection-body'),lookup=body.locator('.wallet-lookup'),input=lookup.locator('input'),view=lookup.locator('button'),toggle=body.locator('#connection-wallet-toggle'),google=body.locator('#connection-google')
   await google.isEnabled().then(async enabled=>{if(!enabled)await p.waitForFunction(()=>!document.querySelector('#connection-google')?.disabled)})
   assert.equal(await toggle.getAttribute('aria-expanded'),'false')
   assert.equal(await body.locator('#connection-wallet-options').isVisible(),false)
   assert.equal(await body.locator('.wallet-benefit-preview').count(),0)
   const a=await input.boundingBox(),b=await view.boundingBox(),d=await p.locator('#connection-dialog').boundingBox()
   assert.ok(a.width>180,JSON.stringify(a));assert.ok(a.x>=d.x&&a.x+a.width<=d.x+d.width)
   if(mobile){assert.ok(b.y>=a.y+a.height);assert.ok(Math.abs(a.width-b.width)<2)}else{assert.ok(Math.abs(a.y-b.y)<2);assert.ok(a.width>b.width)}
   assert.ok(await google.isVisible());assert.ok(await body.locator('#connection-account').isVisible())
   await input.fill('0x123');await view.click();assert.match(await lookup.locator('[role=status]').innerText(),/42/)
   await toggle.click();assert.equal(await toggle.getAttribute('aria-expanded'),'true')
   await body.locator('#connection-wallet-0').waitFor();assert.equal(await input.inputValue(),'0x123')
   await toggle.click();assert.equal(await body.locator('#connection-wallet-options').isVisible(),false)
   await p.locator('#connection-close').click();assert.equal(await p.locator('#connection-dialog').isVisible(),false)
   await p.locator('#connect').click();assert.equal(await toggle.getAttribute('aria-expanded'),'false')
   await toggle.click();await body.locator('#connection-wallet-0').click()
   await p.waitForFunction(()=>document.querySelector('#connect').dataset.authenticated==='true')
   assert.ok((await p.evaluate(()=>window.fixtureMethods)).includes('personal_sign'))
   console.log('PASS',width,height,'lookup width',Math.round(a.width),'dialog height',Math.round(d.height),'wallet signature, lookup validation, collapse and reopen')
   assert.deepEqual(errors,[]);await ctx.close()
  }
 }finally{await browser.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
