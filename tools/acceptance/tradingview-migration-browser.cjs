// Local UI integration test with controlled market metadata. This is not a live-market migration acceptance.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const {startAccounts}=await import('file://'+path.resolve('services/accounts/server.mjs'))
 const {server,origin}=await startAccounts({port:0,database:':memory:',production:false})
 let b
 try{
  b=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
  for(const viewport of [{width:1440,height:900},{width:390,height:844}]){
   const p=await b.newPage({viewport}),errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(10000)
   const universe=Array.from({length:20},(_,i)=>({name:'T'+i})).concat([{name:'BTC'}])
   await p.route('https://api.hyperliquid.xyz/info',async r=>{
    const q=r.request().postDataJSON()
    if(q.type==='perpDexs')return r.fulfill({json:[null]})
    if(q.type==='metaAndAssetCtxs')return r.fulfill({json:[{universe},universe.map(()=>({dayNtlVlm:'100'}))]})
    if(q.type==='spotMetaAndAssetCtxs')return r.fulfill({json:[{tokens:[{index:0,name:'USDC'},{index:1,name:'ETH'}],universe:[{name:'@12',tokens:[1,0]}]},[{coin:'@12',dayNtlVlm:'100'}]]})
    return r.fulfill({json:[]})
   })
   await p.route('https://data-api.binance.vision/**',r=>r.fulfill({json:{symbols:[]}}))
   await p.route('https://fapi.binance.com/**',r=>r.fulfill({json:{symbols:[]}}))
   await p.routeWebSocket('wss://api.hyperliquid.xyz/ws',ws=>ws.onMessage(()=>{}))
   await p.addInitScript(()=>{localStorage.setItem('charts.locale.v1','zh-Hans');if(!localStorage.getItem('charts-v1')){const pane={coin:'BTC',period:'1h',indicators:[],drawingsByMarket:{},syncGroup:'none'};localStorage.setItem('charts-v1',JSON.stringify({layout:16,panes:Array.from({length:16},()=>pane),theme:'dark',watch:['BTC'],syncSymbol:false,syncPeriod:false,syncCursor:false,syncRange:false,syncDrawings:false}))}})

   await p.goto(origin+'/#tradingview-migration')
   const dialog=p.locator('#dialog .tv-migration');await dialog.waitFor()
   const raw=Array.from({length:20},(_,i)=>'HYPERLIQUID:T'+i+'USD.P').join(',')+',COINBASE:BTCUSD'
   await dialog.locator('textarea').fill(raw)
   await dialog.getByRole('button',{name:'预览映射',exact:true}).click()
   await dialog.getByText('已匹配 · 20',{exact:true}).waitFor()
   assert.equal(await dialog.getByText('不支持 · 1',{exact:true}).count(),1)
   await dialog.locator('select').nth(0).selectOption('4')
   await dialog.locator('fieldset').nth(1).locator('select').nth(1).selectOption('5m')
   const before=await p.evaluate(()=>JSON.parse(localStorage.getItem('charts-v1')))
   await dialog.getByRole('button',{name:'保存为独立布局',exact:true}).click()
   await p.locator('.tv-migration-confirm').getByRole('button',{name:'继续部分迁移',exact:true}).click()
   await dialog.getByText('部分迁移成功，未完成项目已保留。',{exact:true}).waitFor()
   const after=await p.evaluate(()=>JSON.parse(localStorage.getItem('charts-v1')))
   assert.deepEqual(after.panes,before.panes);assert.deepEqual(after.watch,before.watch)
   assert.equal(after.savedLayouts[0].value.watch.length,20);assert.equal(after.savedLayouts[0].value.layout,4);assert.equal(after.savedLayouts[0].value.panes[1].period,'5m')
   await p.reload();await dialog.waitFor();assert.equal(await dialog.locator('textarea').inputValue(),raw)
   p.on('dialog',d=>d.accept())
   await dialog.getByRole('button',{name:'打开迁移布局'}).click()
   await p.waitForFunction(()=>document.querySelectorAll('#charts .pane').length===4&&document.querySelectorAll('#watchlist .watchRow').length===20)
   const reopened=await p.evaluate(()=>JSON.parse(localStorage.getItem('charts-v1')))
   assert.equal(reopened.layout,4);assert.equal(reopened.watch.length,20);assert.equal(reopened.savedLayouts.find(x=>x.name.startsWith('Before migration ')).value.layout,16)
   assert.deepEqual(errors,[])
   console.log('PASS',viewport.width,'20 mapped, 1 unsupported, 16 → 4 panes reopened, watch rendered and original saved, draft restored after reload')
   await p.close()
  }
 }finally{if(b)await b.close();await new Promise(resolve=>server.close(resolve))}
})().catch(e=>{console.error(e);process.exitCode=1})
