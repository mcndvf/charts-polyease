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
