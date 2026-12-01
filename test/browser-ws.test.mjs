import test from 'node:test'
import assert from 'node:assert/strict'
import {openPublicMarketSocket} from '../public/public-market-ws.mjs'
import {createWalletEventSocket} from '../public/wallet-event-ws.mjs'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'

class FakeSocket {
 static instances=[]
 constructor(url){this.url=url;this.readyState=0;this.sent=[];FakeSocket.instances.push(this)}
 send(data){this.sent.push(JSON.parse(data))}
 close(){this.readyState=3;this.onclose?.()}
 open(){this.readyState=1;this.onopen?.()}
 message(data){this.onmessage?.({data:JSON.stringify(data)})}
}

test('public transport falls back to native socket when SharedWorker is unavailable',()=>{
 const ws=openPublicMarketSocket('wss://example.test/ws',{SharedWorkerImpl:null,WebSocketImpl:FakeSocket})
 assert.equal(ws.url,'wss://example.test/ws')
})

test('wallet socket limits users and routes validated snapshots/updates only to subscribed addresses',()=>{
 FakeSocket.instances=[]
 const seen=[],addresses=Array.from({length:12},(_,i)=>'0x'+i.toString(16).padStart(40,'0'))
 const feed=createWalletEventSocket({WebSocketImpl:FakeSocket,onEvent:(...args)=>seen.push(args)})
 feed.setAddresses(addresses)
 const ws=FakeSocket.instances.at(-1);ws.open()
 assert.equal(feed.addresses.length,10)
 assert.equal(ws.sent.length,40)
 ws.message({channel:'userFills',data:{user:addresses[0],isSnapshot:true,fills:[]}})
 ws.message({channel:'userFills',data:{user:addresses[10],fills:[]}})
 ws.message({channel:'userFills',data:{user:addresses[0],fills:[]}})
 assert.equal(seen.length,2);assert.ok(seen.every(([user,type])=>user===addresses[0]&&type==='userFills'));assert.equal(seen[0][2].isSnapshot,true)
 feed.close();assert.equal(ws.readyState,3)
})

test('SharedWorker shares actual upstream subscriptions, routes DEX data, never fabricates ACKs or accepts wallets',()=>{
 FakeSocket.instances=[]
 const ctx=vm.createContext({WebSocket:FakeSocket,setInterval:()=>0,Date,JSON,Map,Set})
 vm.runInContext(readFileSync(new URL('../public/public-market-worker.js',import.meta.url),'utf8'),ctx)
 const port=()=>({messages:[],start(){},postMessage(m){this.messages.push(JSON.parse(JSON.stringify(m)))},send(m){this.onmessage({data:m})}})
 const a=port(),b=port();ctx.onconnect({ports:[a]});ctx.onconnect({ports:[b]})
 for(const p of [a,b])p.send({op:'connect',url:'wss://api.hyperliquid.xyz/ws'})
 assert.equal(FakeSocket.instances.length,1);const ws=FakeSocket.instances[0];ws.open()
 const send=(p,subscription,method='subscribe')=>p.send({op:'send',data:JSON.stringify({method,subscription})})
 const btc={type:'candle',coin:'BTC',interval:'1m'},xyz={type:'allMids',dex:'xyz'}
 send(a,btc);send(b,btc);send(b,xyz);send(a,{type:'userFills',user:'0x'+'a'.repeat(40)})
 assert.equal(ws.sent.length,2);assert.equal(a.messages.length,1);assert.equal(b.messages.length,1)
 ws.message({channel:'subscriptionResponse',data:{method:'subscribe',subscription:btc}})
 assert.equal(a.messages.length,2);assert.equal(b.messages.length,2)
 ws.message({channel:'allMids',data:{dex:'xyz',mids:{'xyz:ETH':'100'}}})
 assert.equal(a.messages.length,2);assert.equal(b.messages.length,3)
 ws.message({channel:'candle',data:{s:'BTC',i:'1m'}})
 assert.equal(a.messages.length,3);assert.equal(b.messages.length,4)
 send(a,btc,'unsubscribe');assert.equal(ws.sent.length,2)
 b.send({op:'close'});assert.equal(ws.sent.filter(x=>x.method==='unsubscribe').length,2)
 a.send({op:'close'});assert.equal(ws.readyState,3)
})

test('SharedWorker shares the one-shot all-DEX public snapshot and unsubscribes only after last consumer',()=>{
 FakeSocket.instances=[]
 const ctx=vm.createContext({WebSocket:FakeSocket,setInterval:()=>0,Date,JSON,Map,Set})
 vm.runInContext(readFileSync(new URL('../public/public-market-worker.js',import.meta.url),'utf8'),ctx)
 const port=()=>({messages:[],start(){},postMessage(m){this.messages.push(m)},send(m){this.onmessage({data:m})}})
 const a=port(),b=port(),c=port();for(const p of [a,b,c]){ctx.onconnect({ports:[p]});p.send({op:'connect',url:'wss://api.hyperliquid.xyz/ws'})}
 const ws=FakeSocket.instances[0];ws.open()
 const sub={type:'allDexsAssetCtxs'},send=(p,method)=>p.send({op:'send',data:JSON.stringify({method,subscription:sub})})
 send(a,'subscribe');send(b,'subscribe');assert.equal(ws.sent.length,1)
 ws.message({channel:'allDexsAssetCtxs',data:{ctxs:[['',[]]]}})
 assert.equal(a.messages.length,2);assert.equal(b.messages.length,2);assert.equal(c.messages.length,1)
 send(a,'unsubscribe');assert.equal(ws.sent.length,1)
 send(b,'unsubscribe');assert.equal(ws.sent.length,2);assert.equal(ws.sent[1].method,'unsubscribe')
 for(const p of [a,b,c])p.send({op:'close'})
})

test('private wallet socket subscribes only to demanded address-channel pairs, preserving all shared consumers',()=>{
 FakeSocket.instances=[]
 const user='0x'+'a'.repeat(40),other='0x'+'b'.repeat(40),seen=[]
 const feed=createWalletEventSocket({WebSocketImpl:FakeSocket,onEvent:(...args)=>seen.push(args)})
 try{
  feed.setSubscriptions([[user,['allDexsClearinghouseState','spotState','openOrders']],[other,['userFills']]])
  const ws=FakeSocket.instances.at(-1);ws.open()
  assert.equal(ws.sent.length,4)
  assert.equal(ws.sent.filter(x=>x.subscription.user===other).length,1)
  ws.message({channel:'userFills',data:{user,isSnapshot:true,fills:[]}})
  ws.message({channel:'userFills',data:{user:other,isSnapshot:true,fills:[]}})
  assert.equal(seen.length,1);assert.equal(feed.healthy(user,'userFills'),false);assert.equal(feed.healthy(other,'userFills'),true)
  feed.setSubscriptions([[user,['allDexsClearinghouseState','spotState','openOrders','userFills']],[other,['userFills']]])
  assert.equal(ws.sent.length,5);assert.equal(ws.sent[4].subscription.type,'userFills')
  feed.setSubscriptions([[user,['allDexsClearinghouseState','spotState','openOrders','userFills']],[other,['userFills']]])
  assert.equal(ws.sent.length,5)
  feed.setSubscriptions([[user,['allDexsClearinghouseState','spotState','openOrders']]])
  assert.equal(ws.sent.length,7);assert.equal(ws.sent.slice(-2).every(x=>x.method==='unsubscribe'),true)
  assert.equal(feed.healthy(other,'userFills'),false)
  assert.deepEqual(feed.addresses,[user])
 }finally{feed.close()}
})
