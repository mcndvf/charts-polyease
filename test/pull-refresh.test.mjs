import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {installPullRefresh} from '../public/pull-refresh.mjs'
import {LOCALES,loadLocale,translate} from '../public/i18n/runtime.mjs'
import {createWalletFillFeed} from '../public/wallet-fills.mjs'
import {createAccountFeed} from '../public/hl-account.mjs'

// Minimal DOM: an element matches a selector list when any listed simple selector is in its set.
class El {
 constructor(doc,selectors=[],parent=null){this.ownerDocument=doc;this.selectors=new Set(selectors);this.parentElement=parent;this.listeners=new Map();this.isConnected=true;this.scrollHeight=0;this.clientHeight=0;this.scrollTop=0;this.children=[]}
 closest(list){for(let el=this;el;el=el.parentElement)if(list.split(',').some(s=>el.selectors.has(s.trim())))return el;return null}
 addEventListener(type,fn){this.listeners.set(type,[...(this.listeners.get(type)??[]),fn])}
 removeEventListener(type,fn){this.listeners.set(type,(this.listeners.get(type)??[]).filter(f=>f!==fn))}
 dispatch(type,event){for(const fn of this.listeners.get(type)??[])fn(event)}
 append(child){child.parentNode=this;this.children.push(child)}
 getBoundingClientRect(){return {top:0}}
}
function fixture({coarse=true}={}){
 const doc={scrollingElement:{scrollTop:0},defaultView:{matchMedia:()=>({matches:coarse}),getComputedStyle:()=>({overflowY:'visible'})},
  createElement:()=>({style:{},setAttribute(){},remove(){this.parentNode=null},textContent:''})}
 doc.body=new El(doc,['body'])
 const list=new El(doc,['#list'],doc.body),row=new El(doc,['.row'],list),button=new El(doc,['button'],row)
 return {doc,root:doc.body,list,row,button,badge:()=>doc.body.children.at(-1)}
}
const touch=(y,x=10)=>({identifier:1,clientX:x,clientY:y})
function pull(root,target,{dy=90,dx=0}={}){
 const move={touches:[touch(10+dy,10+dx)],cancelable:true,prevented:false,preventDefault(){this.prevented=true}}
 root.dispatch('touchstart',{target,touches:[touch(10)],defaultPrevented:false})
 target.dispatch('touchmove',move)
 target.dispatch('touchend',{touches:[],changedTouches:[touch(10+dy)]})
 return move
}
const flush=()=>new Promise(r=>setTimeout(r,0))

test('an armed vertical pull runs the resolved refresh once and reports success',async()=>{
 const f=fixture();let calls=0
 const dispose=installPullRefresh(f.root,{resolve:t=>t.closest('#list')?{key:'k',surface:f.list,refresh:async()=>{calls++;return true}}:null})
 try{
  const move=pull(f.root,f.row);assert.equal(move.prevented,true)
  await flush();assert.equal(calls,1);assert.match(f.badge().textContent,/^✓/)
 }finally{dispose()}
})
test('controls, fine pointers, short and horizontal drags never refresh',async()=>{
 for(const [opts,target,drag] of [[{},'button',{}],[{coarse:false},'row',{}],[{},'row',{dy:30}],[{},'row',{dy:40,dx:80}]]){
  const f=fixture(opts);let calls=0
  const dispose=installPullRefresh(f.root,{resolve:()=>({key:'k',surface:f.list,refresh:()=>{calls++;return true}})})
  try{pull(f.root,f[target],drag);await flush();assert.equal(calls,0)}finally{dispose()}
 }
})
test('false or thrown refresh results are reported as failure, never success',async()=>{
 for(const refresh of [async()=>false,async()=>{throw Error('x')}]){
  const f=fixture()
  const dispose=installPullRefresh(f.root,{resolve:()=>({key:'k',surface:f.list,refresh})})
  try{pull(f.root,f.row);await flush();await flush();assert.match(f.badge().textContent,/^!/)}finally{dispose()}
 }
})
test('a pull while the same key is pending is consumed without a second request; timeout aborts',async()=>{
 const f=fixture();let calls=0,signal
 const dispose=installPullRefresh(f.root,{timeoutMs:20,resolve:()=>({key:'k',surface:f.list,refresh:s=>{calls++;signal=s;return new Promise(()=>{})}})})
 try{
  pull(f.root,f.row);const second=pull(f.root,f.row)
  assert.equal(second.prevented,true);assert.equal(calls,1)
  await new Promise(r=>setTimeout(r,40));assert.equal(signal.aborted,true);assert.match(f.badge().textContent,/^⌛/)
 }finally{dispose()}
})
test('a resolver returning null (excluded region) leaves the native gesture alone',async()=>{
 const f=fixture()
 const dispose=installPullRefresh(f.root,{resolve:()=>null})
 try{const move=pull(f.root,f.row);assert.equal(move.prevented,false)}finally{dispose()}
})

const master='0x'+'a'.repeat(40)
test('fill feed refreshView reports real read outcome and keeps cached fills on failure',async()=>{
 let fail=false
 const feed=createWalletFillFeed({pollMs:100000,discoveryMs:100000,eventFactory:null,fetcher:async(_,o)=>{
  const q=JSON.parse(o.body)
  if(fail)return new Response('',{status:500})
  if(q.type==='subAccounts')return Response.json([])
  return Response.json([{coin:'BTC',side:'B',time:Date.now()-1000,tid:1,px:'1',sz:'1',closedPnl:'0',fee:'0',feeToken:'USDC'}])
 }})
 try{
  feed.setWallet(master)
  assert.equal(await feed.refreshView(),true);assert.equal(feed.fills('BTC').length,1)
  fail=true
  assert.equal(await feed.refreshView(),false);assert.equal(feed.fills('BTC').length,1)
 }finally{feed.close()}
 assert.equal(await feed.refreshView(),false)
})
test('account feed refreshView("orders") rereads orders inside the poll interval and fails honestly',async()=>{
 let orders=0,fail=false
 const feed=createAccountFeed({pollMs:100000,discoveryMs:100000,eventFactory:null,fetcher:async(_,o)=>{
  const q=JSON.parse(o.body)
  if(q.type==='perpDexs')return Response.json([null])
  if(q.type==='subAccounts')return Response.json([])
  if(q.type==='clearinghouseState')return Response.json({marginSummary:{accountValue:'1'},assetPositions:[]})
  if(q.type==='spotClearinghouseState')return Response.json({balances:[]})
  if(q.type==='frontendOpenOrders'){orders++;return fail?new Response('',{status:500}):Response.json([])}
  if(q.type==='userFunding')return Response.json([])
  if(q.type==='userRole'||q.type==='userAbstraction')return Response.json({role:'user'})
  return Response.json(null)
 }})
 try{
  feed.setWallet(master)
  for(let i=0;i<400&&!(feed.accounts()[0]?.ordersAt);i++)await new Promise(r=>setTimeout(r,5))
  const before=orders
  assert.equal(await feed.refreshView('orders',''),true);assert.ok(orders>before)
  fail=true
  assert.equal(await feed.refreshView('orders',''),false)
 }finally{feed.close()}
 assert.equal(await feed.refreshView('orders',''),false)
})

test('workspace wiring excludes dialogs, canvas, replay, local imports and frozen reference history',()=>{
 const app=readFileSync(new URL('../public/app.js',import.meta.url),'utf8')
 assert.match(app,/import \{installPullRefresh\} from '\.\/pull-refresh\.mjs'/)
 assert.match(app,/!m\.replay&&!m\.imported&&!m\.chart\?\.observed&&!isFinancial\(p\.coin\)/)
 assert.match(app,/target\.closest\('dialog,[^']*\.chart-body/)
 const fundamentals=readFileSync(new URL('../public/fundamentals/app.mjs',import.meta.url),'utf8')
 assert.match(fundamentals,/typeof source!=='string'/)
 const pro=readFileSync(new URL('../public/pro/app.mjs',import.meta.url),'utf8')
 assert.match(pro,/session\.subscribed!==null/)
})


test('a document scrolled away from the top does not pull-refresh',async()=>{
 const f=fixture();f.doc.scrollingElement.scrollTop=30;let calls=0
 const dispose=installPullRefresh(f.root,{resolve:()=>({key:'k',surface:f.list,refresh:()=>{calls++}})})
 try{assert.equal(pull(f.root,f.row).prevented,false);await flush();assert.equal(calls,0)}finally{dispose()}
})
test('pull-refresh feedback is translated in every supported locale',async()=>{
 for(const lang of LOCALES){
  await loadLocale(lang)
  for(const key of ['刷新','同步中…','完成','操作失败，请重试。']){
   const value=translate(key,lang)
   assert.ok(value)
   if(!lang.startsWith('zh'))assert.notEqual(value,key,lang+' '+key)
  }
 }
})

test('a live row replacement does not cancel a valid pull on the same surface',async()=>{
 const f=fixture();let calls=0
 const dispose=installPullRefresh(f.root,{resolve:()=>({key:'k',surface:f.list,refresh:()=>{calls++;return true}})})
 try{
  f.root.dispatch('touchstart',{target:f.row,touches:[touch(10)],defaultPrevented:false})
  f.row.dispatch('touchmove',{touches:[touch(30)],cancelable:true,preventDefault(){}})
  f.row.isConnected=false
  f.row.dispatch('touchmove',{touches:[touch(110)],cancelable:true,preventDefault(){}})
  f.row.dispatch('touchend',{touches:[],changedTouches:[touch(110)]})
  await flush();assert.equal(calls,1)
 }finally{dispose()}
})

test('position pull reuses a complete current live snapshot instead of forcing extra REST',async()=>{
 let clock=1800000000000,events,healthy=true,reads=[]
 const snapshot={time:clock,marginSummary:{accountValue:'1'},assetPositions:[{position:{coin:'BTC',szi:'1'}}]}
 const feed=createAccountFeed({now:()=>clock,pollMs:100000,discoveryMs:100000,weightLimit:300,eventFactory:e=>(events=e,{setAddresses(){},healthy:()=>healthy}),fetcher:async(_,o)=>{
  const q=JSON.parse(o.body);reads.push(q.type)
  if(q.type==='perpDexs')return Response.json([null])
  if(q.type==='subAccounts')return Response.json([])
  if(q.type==='clearinghouseState')return Response.json(snapshot)
  if(q.type==='spotClearinghouseState')return Response.json({balances:[]})
  if(q.type==='frontendOpenOrders')return Response.json([])
  if(q.type==='userAbstraction')return Response.json('unifiedAccount')
  throw Error(q.type)
 }})
 try{
  feed.setWallet(master)
  for(let i=0;i<400&&!feed.accounts()[0]?.ordersAt;i++)await new Promise(r=>setTimeout(r,5))
  assert.ok(feed.accounts()[0].ordersAt)
  events.onEvent(master,'allDexsClearinghouseState',{clearinghouseStates:[['',{...snapshot,time:clock}]]})
  assert.ok(feed.accounts()[0].ordersAt)
  const before=reads.length
  assert.equal(await feed.refreshView('overview',''),true)
  assert.equal(reads.length,before,'fresh complete live snapshot requires no forced read')
  healthy=false;clock+=100001
  await feed.refreshView('overview','');assert.ok(reads.length>before,'stale stream must attempt reconciliation')
 }finally{feed.close()}
})

test('portfolio pull respects the existing two-minute snapshot lifetime and certifies only current ledger coverage',async()=>{
 const start=1800000000000
 let clock=start,portfolioCalls=0,ledgerCalls=0,failPortfolio=false,failLedger=false,visible=false
 const feed=createAccountFeed({now:()=>clock,pollMs:100000,eventFactory:null,enableEquity:()=>true,enablePortfolioLedger:()=>visible,fetcher:async(_,o)=>{
  const q=JSON.parse(o.body)
  if(q.type==='subAccounts')return Response.json([])
  if(q.type==='perpDexs')return Response.json([null])
  if(q.type==='clearinghouseState')return Response.json({marginSummary:{accountValue:'100'},assetPositions:[]})
  if(q.type==='spotClearinghouseState')return Response.json({balances:[]})
  if(q.type==='userAbstraction')return Response.json('unifiedAccount')
  if(q.type==='frontendOpenOrders')return Response.json([])
  if(q.type==='portfolio'){
   portfolioCalls++
   if(failPortfolio)return new Response('',{status:503})
   return Response.json([['day',{accountValueHistory:[[start-86400000,100],[clock,100+portfolioCalls]],pnlHistory:[[start-86400000,0],[clock,portfolioCalls]]}]])
  }
  if(q.type==='userNonFundingLedgerUpdates'){ledgerCalls++;return failLedger?new Response('',{status:503}):Response.json([])}
  throw Error(q.type)
 }})
 const until=async(fn)=>{for(let i=0;i<400;i++){if(fn())return;await new Promise(r=>setTimeout(r,5))}assert.fail('portfolio fixture did not settle')}
 try{
  feed.setWallet(master)
  await until(()=>feed.accounts()[0]?.portfolioHistory&&feed.accounts()[0]?.ordersAt)
  // Certify the first history after opening the asset panel.
  visible=true;feed.requestPortfolio()
  await until(()=>feed.accounts()[0]?.portfolioCertified);await flush()
  const first=feed.accounts()[0].portfolioCertified
  const before=[portfolioCalls,ledgerCalls]
  failPortfolio=true
  assert.equal(await feed.refreshView('portfolio',''),true,'fresh certified data should not force a new request into the quota')
  assert.deepEqual([portfolioCalls,ledgerCalls],before)
  assert.equal(feed.accounts()[0].portfolioCertified,first)
  clock+=120001;failPortfolio=false
  assert.equal(await feed.refreshView('portfolio',''),true,'expired data must actually refresh')
  assert.equal(portfolioCalls,before[0]+1);assert.equal(ledgerCalls,before[1]+1)
  const second=feed.accounts()[0].portfolioCertified
  assert.notEqual(second,first);assert.equal(second.history.fetchedAt,clock)
  clock+=120001;failLedger=true
  assert.equal(await feed.refreshView('portfolio',''),false,'a new history without its ledger must not report success')
  assert.equal(feed.accounts()[0].portfolioCertified,second,'keep last verified snapshot')
  assert.equal(await feed.refreshView('portfolio',''),false,'do not certify the old ledger after a failed extension')
  clock+=120001;failLedger=false;failPortfolio=true
  assert.equal(await feed.refreshView('portfolio',''),false,'a real failed refresh must remain a failure')
  assert.ok(feed.accounts()[0].portfolioCertified)
 }finally{feed.close()}
})

test('a queued portfolio refresh displays pending, never a false error or a false success',async()=>{
 const f=fixture()
 const dispose=installPullRefresh(f.root,{locale:()=> 'zh-Hans',resolve:()=>({key:'portfolio',surface:f.list,refresh:async()=> 'pending'})})
 try{pull(f.root,f.row);await flush();assert.equal(f.badge().textContent,'↻ 待更新')}finally{dispose()}
})

test('portfolio pulls coalesce a slow ledger, honor quota deferral, and recover through the existing scheduled worker',async()=>{
 let clock=1800000000000,visible=false,portfolioCalls=0,ledgerCalls=0,delay=false,release
 const start=clock-86400000
 const gate=new Promise(r=>release=r)
 let limited=false,broken=false
 const feed=createAccountFeed({now:()=>clock,pollMs:100000,discoveryMs:100000,eventFactory:null,enableEquity:()=>true,enablePortfolioLedger:()=>visible,fetcher:async(_,o)=>{
  const q=JSON.parse(o.body)
  if(q.type==='subAccounts')return Response.json([])
  if(q.type==='perpDexs')return Response.json([null])
  if(q.type==='clearinghouseState')return Response.json({marginSummary:{accountValue:'100'},assetPositions:[]})
  if(q.type==='spotClearinghouseState')return Response.json({balances:[]})
  if(q.type==='userAbstraction')return Response.json('unifiedAccount')
  if(q.type==='frontendOpenOrders')return Response.json([])
  if(q.type==='portfolio'){
   portfolioCalls++
   return Response.json([['day',{accountValueHistory:[[start,100],[clock,100+portfolioCalls]],pnlHistory:[[start,0],[clock,portfolioCalls]]}]])
  }
  if(q.type==='userNonFundingLedgerUpdates'){
   ledgerCalls++
   if(delay)await gate
   if(limited)return new Response('{}',{status:429,headers:{'X-Charts-Rate-Limit':'local','Retry-After':'1'}})
   if(broken)return new Response('{}',{status:503})
   return Response.json([])
  }
  throw Error(q.type)
 }})
 const until=async(fn)=>{for(let i=0;i<400;i++){if(fn())return;await new Promise(r=>setTimeout(r,5))}assert.fail('portfolio fixture did not settle')}
 try{
  feed.setWallet(master);await until(()=>feed.accounts()[0]?.portfolioHistory&&feed.accounts()[0]?.ordersAt)
  visible=true;delay=true
  assert.equal(await feed.refreshView('portfolio','',{waitMs:15}),'pending')
  assert.equal(await feed.refreshView('portfolio','',{waitMs:15}),'pending')
  assert.equal(ledgerCalls,1,'repeated pulls share the same ledger request')
  assert.equal(feed.accounts()[0].portfolioCertified,undefined)
  delay=false;release();await until(()=>feed.accounts()[0].portfolioCertified);await flush()
  assert.equal(await feed.refreshView('portfolio',''),true)
  const verified=feed.accounts()[0].portfolioCertified
  clock+=120001;limited=true
  assert.equal(await feed.refreshView('portfolio',''),'pending')
  assert.equal(feed.accounts()[0].portfolioCertified,verified)
  const reads=[portfolioCalls,ledgerCalls]
  assert.equal(await feed.refreshView('portfolio',''),'pending')
  assert.deepEqual([portfolioCalls,ledgerCalls],reads,'no retry before quota deadline')
  limited=false;clock+=1001
  // No extra gesture or manual request: scheduled worker recovers after Retry-After.
  await until(()=>feed.accounts()[0].portfolioCertified!==verified)
  assert.equal(await feed.refreshView('portfolio',''),true)
  clock+=120001;broken=true
  assert.equal(await feed.refreshView('portfolio',''),false,'actual service failure must still be a failure')
 }finally{release();feed.close()}
})

test('asset balance pull shares current reads and does not misreport quota wait as failure',async()=>{
 let clock=1800000000000,reads=0,limited=false,broken=false
 const feed=createAccountFeed({now:()=>clock,pollMs:15000,discoveryMs:100000,eventFactory:null,fetcher:async(_,o)=>{
  const q=JSON.parse(o.body)
  if(q.type==='subAccounts')return Response.json([])
  if(q.type==='perpDexs')return Response.json([null])
  if(q.type==='clearinghouseState')return Response.json({marginSummary:{accountValue:'100'},assetPositions:[]})
  if(q.type==='spotClearinghouseState'){
   reads++
   if(limited)return new Response('{}',{status:429,headers:{'X-Charts-Rate-Limit':'local','Retry-After':'1'}})
   if(broken)return new Response('{}',{status:503})
   return Response.json({balances:[]})
  }
  if(q.type==='userAbstraction')return Response.json('unifiedAccount')
  if(q.type==='frontendOpenOrders')return Response.json([])
  throw Error(q.type)
 }})
 const until=async(fn)=>{for(let i=0;i<400;i++){if(fn())return;await new Promise(r=>setTimeout(r,5))}assert.fail('balance fixture did not settle')}
 try{
  feed.setWallet(master)
  await until(()=>feed.status().ready===1&&feed.accounts()[0]?.ordersAt);await flush()
  const before=reads
  assert.equal(await feed.refreshView('assets',''),true)
  assert.equal(reads,before)
  clock+=16000;limited=true
  assert.equal(await feed.refreshView('assets',''),'pending')
  const blocked=reads
  assert.equal(await feed.refreshView('assets',''),'pending')
  assert.equal(reads,blocked)
  clock+=1001;limited=false
  await until(()=>feed.accounts()[0].spotAt===clock)
  assert.equal(await feed.refreshView('assets',''),true)
  clock+=16000;broken=true
  assert.equal(await feed.refreshView('assets',''),false)
 }finally{feed.close()}
})
