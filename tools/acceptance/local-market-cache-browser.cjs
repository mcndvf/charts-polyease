const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core')
const assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const {startAccounts}=await import('file://'+path.resolve('services/accounts/server.mjs'))
 const {server,origin}=await startAccounts({port:0,database:':memory:',production:false})
 const b=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
 let calls=[],relay=[],errors=[]
 try{
  const ctx=await b.newContext(),other=await b.newContext()
  for(const c of [ctx,other]){
   await c.route('**/__test-local-cache',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><title>Local cache acceptance</title>'}))
   await c.route('**/gateway/market/**',r=>{relay.push(r.request().url());return r.abort()})
   await c.route('https://api.hyperliquid.xyz/info',async r=>{
    const q=r.request().postDataJSON();calls.push(q)
    if(q.type==='meta')return r.fulfill({json:{universe:[{name:'BTC'}]},headers:{'Access-Control-Allow-Origin':'*'}})
    if(q.type==='spotMetaAndAssetCtxs')return r.fulfill({json:[{tokens:[{index:0,name:'USDC'},{index:1,name:'BTC'}],universe:[{name:'@10',tokens:[1,0]}]},[{coin:'@10',dayNtlVlm:'100'}]]});if(q.type==='metaAndAssetCtxs')return r.fulfill({json:[{universe:[{name:q.dex?'xyz:NVDA':'BTC'}]},[{}]],headers:{'Access-Control-Allow-Origin':'*'}})
    if(q.type==='userFills')return r.fulfill({json:[]})
    return r.fulfill({status:429,body:'limited',headers:{'Access-Control-Allow-Origin':'*'}})
   })
  }
  const a=await ctx.newPage(),d=await ctx.newPage(),e=await other.newPage()
  for(const p of [a,d,e]){p.on('pageerror',x=>errors.push(x.message));await p.goto(origin+'/__test-local-cache')}
  const load=(p,body={type:'meta'},n=1)=>p.evaluate(async({body,n})=>{
   const {marketTransport,marketFetch}=await import('/market-transport.mjs')
   const tr=await marketTransport()
   const rs=await Promise.all(Array.from({length:n},()=>marketFetch(tr.info,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})))
   return {tr,locks:!!navigator.locks,storage:!!caches,rs:await Promise.all(rs.map(async r=>({status:r.status,source:r.headers.get('X-Market-Observed-At'),body:await r.text()})))}
  },{body,n})
  const [x,y]=await Promise.all([load(a,{type:'meta'},16),load(d,{type:'meta'},16)])
  assert.equal(x.tr.mode,'local-cache');assert.equal(x.tr.info,'https://api.hyperliquid.xyz/info');assert.equal(x.tr.ws,'wss://api.hyperliquid.xyz/ws')
  assert.equal(x.locks,true);assert.equal(x.storage,true);assert.equal(calls.length,1)
  assert.equal(x.rs[0].source,y.rs[0].source);assert.ok(x.rs[0].source)
  await a.reload();const reload=await load(a);assert.equal(reload.rs[0].source,x.rs[0].source);assert.equal(calls.length,1)
  await load(e);assert.equal(calls.length,2)
  await Promise.all([load(a,{type:'metaAndAssetCtxs'}),load(d,{type:'metaAndAssetCtxs',dex:'xyz'})]);assert.equal(calls.length,4)
  await load(a,{type:'userFills',user:'test'});await load(a,{type:'userFills',user:'test'});assert.equal(calls.length,6)
  const q={type:'recentTrades',coin:'BTC'};assert.equal((await load(a,q)).rs[0].status,429);assert.equal((await load(a,q)).rs[0].status,429);assert.equal(calls.length,7)
  assert.deepEqual(relay,[]);assert.deepEqual(errors,[])
  console.log('PASS 32 same-origin concurrent loads -> 1 direct call; reload cache hit; independent profile -> separate direct call; namespace isolation; private not cached; 429 shared cooldown; server relay 0')
 }finally{await b.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
