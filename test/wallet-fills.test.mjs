import test from 'node:test'
import assert from 'node:assert/strict'
import {walletAccounts,normalizeWalletFill,groupWalletFills,createWalletFillFeed} from '../public/wallet-fills.mjs'
const master='0x'+'1'.repeat(40),sub='0x'+'2'.repeat(40),stranger='0x'+'3'.repeat(40),start=Date.UTC(2026,10,25,10),interval=3600000
const fill=(coin,side,time,tid=1)=>({coin,side,time,tid,px:'123.4',sz:'0.25',closedPnl:'0',fee:'0.03',feeToken:'USDC'})
const wait=ms=>new Promise(r=>setTimeout(r,ms))
async function until(fn){for(let i=0;i<200;i++){if(fn())return;await wait(5)}throw Error('timed out')}
test('only the signed master and actual subaccounts are queried; no symbol alias collision',()=>{
 const accounts=walletAccounts(master,[{master,subAccountUser:sub,name:'Swing'},{master:stranger,subAccountUser:stranger,name:'Other'},{master,subAccountUser:master},{master,subAccountUser:sub,name:'Swing'}])
 assert.deepEqual(accounts,[{address:master,name:null},{address:sub,name:'Swing'}]);assert.equal(walletAccounts(master,null).length,1)
 const a=normalizeWalletFill(accounts[0],fill('xyz:NVDA','B',start+100)),b=normalizeWalletFill(accounts[1],fill('xyz:NVDA','A',start+200)),c=normalizeWalletFill(accounts[1],fill('NVDA','B',start+200))
 assert.notEqual(a.key,b.key);assert.equal(normalizeWalletFill(accounts[0],{...fill('BTC','B',start),px:'0'}),null)
 const rows=[{timestamp:start},{timestamp:start+2*interval}]
 assert.equal(groupWalletFills(rows,interval,'xyz:NVDA',[a,b,c]).length,2)
 assert.equal(groupWalletFills(rows,interval,'NVDA',[a,b,c]).length,1)
 assert.equal(groupWalletFills(rows,interval,'xyz:NVDA',[{...a,time:start+interval}]).length,0)
 assert.equal(groupWalletFills(rows,interval,'xyz:NVDA',[a],{from:1,to:2}).length,0)
})
test('account feed discovers subaccounts, deduplicates incremental fills, clears on logout and does not query others',async()=>{
 const calls=[],t=start+5*interval
 const feed=createWalletFillFeed({now:Date.now,pollMs:15,discoveryMs:100000,fetcher:async(url,o)=>{
  assert.equal(url,'https://api.hyperliquid.xyz/info')
  const q=JSON.parse(o.body);calls.push(q)
  if(q.type==='subAccounts')return Response.json([{master,subAccountUser:sub,name:'Swing'},{master:stranger,subAccountUser:stranger}])
  if(q.user===master)return Response.json([fill('BTC','B',t)])
  return Response.json([fill('BTC','A',t,1),...(q.type==='userFillsByTime'?[fill('BTC','B',t+1,2)]:[])])
 }})
 try{
  feed.setWallet(master);await until(()=>feed.status().ready===2)
  assert.equal(feed.fills('BTC').length,2);assert.deepEqual(feed.markets().map(({coin,count})=>({coin,count})),[{coin:'BTC',count:2}])
  await until(()=>feed.fills('BTC').length===3)
  assert.ok(calls.some(q=>q.type==='userFillsByTime'&&q.user===sub))
  assert.ok(calls.every(q=>q.user===master||q.user===sub))
  feed.close();assert.deepEqual(feed.markets(),[]);assert.equal(feed.fills('BTC').length,0);assert.equal(feed.active,false)
 }finally{feed.close()}
})
test('in-flight fills cannot reappear after wallet session changes',async()=>{
 let release
 const feed=createWalletFillFeed({fetcher:async(_,o)=>{
  const q=JSON.parse(o.body)
  if(q.type==='subAccounts')return Response.json(null)
  return new Promise(r=>{release=()=>r(Response.json([fill('BTC','B',start)]))})
 }})
 try{feed.setWallet(master);await until(()=>release);feed.close();release();await wait(30);assert.equal(feed.fills('BTC').length,0)}finally{feed.close()}
})
test('first load keeps startPosition and pages back past 2,000 fills until the history runs out',async()=>{
 const total=4500,all=Array.from({length:total},(_,i)=>({...fill('BTC',i%2?'A':'B',start+i*1000,i+1),startPosition:'0'}))
 const calls=[]
 const feed=createWalletFillFeed({pollMs:50,weightLimit:100000,fetcher:async(_,o)=>{
  const q=JSON.parse(o.body);calls.push(q.type)
  if(q.type==='subAccounts')return Response.json(null)
  if(q.type==='userFills')return Response.json(all.slice(-2000))
  return Response.json(all.filter(x=>x.time<=q.endTime).slice(-2000))
 }})
 try{
  feed.setWallet(master);await until(()=>feed.coverage()[0]?.complete)
  assert.equal(feed.total(),total);assert.equal(feed.coverage()[0].from,start);assert.equal(feed.coverage()[0].partial,false);assert.equal(feed.fills('BTC')[0].startPosition,0)
  assert.ok(calls.filter(t=>t==='userFillsByTime').length>=2)
 }finally{feed.close()}
})
test('history stops at the 10,000-fill window and reports partial coverage',async()=>{
 const all=Array.from({length:12000},(_,i)=>fill('ETH','B',start+i*1000,i+1))
 const feed=createWalletFillFeed({pollMs:50,weightLimit:100000,fetcher:async(_,o)=>{
  const q=JSON.parse(o.body);if(q.type==='subAccounts')return Response.json(null)
  return Response.json(q.type==='userFills'?all.slice(-2000):all.filter(x=>x.time<=q.endTime).slice(-2000))
 }})
 try{feed.setWallet(master);await until(()=>feed.total()>=9990&&!feed.coverage()[0].loading);assert.ok(feed.total()<=10000);assert.equal(feed.coverage()[0].complete,false)}finally{feed.close()}
})
test('an opt-in archive restores fills beyond the API window and is written back',async()=>{
 const stored=new Map(),old=normalizeWalletFill({address:master,name:null},{...fill('ETH','B',start-5e9,99),startPosition:'0'})
 stored.set(master,[old])
 const feed=createWalletFillFeed({pollMs:50,archive:{load:async a=>stored.get(a)??[],save:async(a,list)=>{stored.set(a,list)}},fetcher:async(_,o)=>{
  const q=JSON.parse(o.body);return q.type==='subAccounts'?Response.json(null):Response.json([fill('ETH','A',start,1)])
 }})
 try{
  feed.setWallet(master);await until(()=>feed.total()===2);assert.equal(feed.coverage()[0].archived,1);assert.equal(feed.coverage()[0].from,start-5e9)
  await until(()=>(stored.get(master)?.length??0)===2)
 }finally{feed.close()}
})

test('wallet fill stream publishes once, suppresses healthy polling and restores REST on disconnect',async()=>{
 let clock=start+100000,events,healthy=true,reads=0
 const feed=createWalletFillFeed({now:()=>clock,pollMs:20,discoveryMs:100000,eventFactory:e=>(events=e,{setAddresses(){},healthy:()=>healthy}),fetcher:async(_,o)=>{
  const q=JSON.parse(o.body);if(q.type==='subAccounts')return Response.json(null)
  reads++;return Response.json([fill('BTC','B',start,1)])
 }})
 try{
  feed.setWallet(master);await until(()=>feed.status().ready===1)
  const data={fills:[fill('BTC','A',start+1000,2)]};events.onEvent(master,'userFills',data);events.onEvent(master,'userFills',data)
  assert.equal(feed.total(),2);const before=reads;clock+=40;await wait(60);assert.equal(reads,before)
  healthy=false;events.onDisconnect();await until(()=>reads>before);assert.equal(feed.total(),2)
  feed.close();events.onEvent(master,'userFills',data);assert.equal(feed.total(),0)
 }finally{feed.close()}
})

test('local admission denial refunds fill budget and retries on shared deadline without false account error',async()=>{
 let clock=start+100000,reads=0
 const feed=createWalletFillFeed({now:()=>clock,pollMs:20,weightLimit:140,fetcher:async(_,o)=>{
  const q=JSON.parse(o.body)
  if(q.type==='subAccounts')return Response.json(null)
  reads++;if(reads===1)return new Response('',{status:429,headers:{'X-Charts-Rate-Limit':'local','Retry-After':'0.05'}})
  return Response.json([fill('BTC','B',start)])
 }})
 try{
  feed.setWallet(master);await until(()=>reads===1);assert.equal(feed.status().errors,0)
  clock+=1000;await until(()=>feed.status().ready===1);assert.equal(reads,2);assert.equal(feed.total(),1)
 }finally{feed.close()}
})
