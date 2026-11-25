import {test} from 'node:test'
import assert from 'node:assert/strict'
import {EventEmitter} from 'node:events'
import {createServer} from 'node:http'
import {WebSocket} from 'ws'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {canonicalInfo,canonicalSub,createMarketHub,createBudget,attachMarketGateway,marketEntitled} from '../services/data/market-hub.mjs'
const minute=60000,t=Date.UTC(2026,10,25,12,0,20)
const bar=(coin='BTC',timestamp=t-t%minute,close='101')=>({s:coin,i:'1m',t:timestamp,T:timestamp+minute-1,o:'100',h:'110',l:'90',c:close,v:'3',n:2})
const query=(coin='BTC',now=t)=>({type:'candleSnapshot',req:{coin,interval:'1m',startTime:now-500*minute,endTime:now}})
const candle=(coin)=>({type:'candle',coin,interval:'1m'})
const msg=(sub,method='subscribe')=>JSON.stringify({method,subscription:sub})
const tick=()=>new Promise(r=>setImmediate(r))
const sleep=ms=>new Promise(r=>setTimeout(r,ms))
class Socket extends EventEmitter{
 constructor(){super();this.readyState=1;this.bufferedAmount=0;this.count=0;this.received=[]}
 send(raw){this.count++;if(this.received.length<20)this.received.push(JSON.parse(raw))}
 close(){if(this.readyState===3)return;this.readyState=3;this.emit('close')}
}
function mockFactory(upstreams){
 return ()=>{const ws=new Socket();ws.readyState=0;ws.commands=[];ws.send=raw=>{const x=JSON.parse(raw);ws.commands.push(x);if(x.method==='subscribe')queueMicrotask(()=>ws.emit('message',JSON.stringify({channel:'subscriptionResponse',data:x})))};upstreams.push(ws);queueMicrotask(()=>{ws.readyState=1;ws.emit('open')});return ws}
}
function fixtureFetch(calls,delay=5){
 return async(_url,options)=>{const q=JSON.parse(options.body);calls.push(q);await sleep(delay);if(q.type==='meta')return Response.json({universe:[{name:q.dex==='xyz'?'xyz:NVDA':'BTC'}]});return Response.json([bar(q.req.coin,q.req.startTime),bar(q.req.coin,Math.floor(q.req.endTime/minute)*minute)])}
}
test('canonical history windows share aligned requests, bounded endpoints and accurate weights',()=>{
 const a=canonicalInfo(query('BTC',t),t),b=canonicalInfo(query('BTC',t+500),t+500)
 assert.equal(a.key,b.key);assert.equal(a.weight,29);assert.equal(a.body.req.endTime,t)
 assert.throws(()=>canonicalInfo({...query(),req:{...query().req,interval:'constructor'}},t))
 assert.throws(()=>canonicalInfo({type:'userFills',user:'0x123'},t))
 assert.throws(()=>canonicalSub({type:'userEvents',user:'0x123'}))
 assert.throws(()=>canonicalInfo({type:'candleSnapshot',req:{...query().req,endTime:t+100000}},t))
})
test('10,000 simultaneous history loads coalesce to one upstream call; persistent cache keeps observation time',async()=>{
 const folder=mkdtempSync(join(tmpdir(),'charts-hub-')),database=join(folder,'cache.sqlite'),calls=[]
 let now=t,hub=createMarketHub({database,now:()=>now,fetcher:fixtureFetch(calls)})
 try{
  const results=await Promise.all(Array.from({length:10000},()=>hub.info(query())))
  assert.equal(calls.length,1);assert.equal(hub.stats().coalesced,9999);assert.equal(results[0].observedAt,t)
  now+=1000;assert.equal((await hub.info(query('BTC',now))).observedAt,t);assert.equal(hub.stats().hit,1)
  await hub.close();hub=createMarketHub({database,now:()=>now,fetcher:fixtureFetch(calls)})
  assert.equal((await hub.info(query('BTC',now))).observedAt,t);assert.equal(hub.stats().diskHit,1);assert.equal(calls.length,1)
 }finally{await hub.close();rmSync(folder,{recursive:true,force:true})}
})
test('10,000 logical clients x 8 subscriptions -> 200 upstream topics, selective fanout and cleanup',async()=>{
 const upstreams=[],hub=createMarketHub({now:()=>t,openUpstream:mockFactory(upstreams),idleMs:10,flushMs:1}),clients=[]
 try{
  for(let i=0;i<10000;i++){const c=new Socket();clients.push(c);assert.ok(hub.attach(c));for(let j=0;j<8;j++)c.emit('message',msg(candle('ALT'+((i*8+j)%200))))}
  await tick();await tick()
  let s=hub.stats();assert.equal(s.clients,10000);assert.equal(s.logical,80000);assert.equal(s.topics,200);assert.equal(s.acknowledged,200);assert.equal(s.upstreamSubscribe,200);assert.equal(upstreams.length,2)
  for(const ws of upstreams)for(const command of ws.commands.filter(c=>c.method==='subscribe')){const coin=command.subscription.coin;ws.emit('message',JSON.stringify({channel:'candle',data:bar(coin)}));ws.emit('message',JSON.stringify({channel:'candle',data:bar(coin,undefined,'102')}))}
  await sleep(30);s=hub.stats();assert.equal(s.fanout,160000);assert.equal(s.frames,400)
  assert.ok(clients.every(c=>c.received.filter(x=>x.channel==='candle').length===8&&c.received.filter(x=>x.channel==='candle').every(x=>x.data.c==='102')))
  console.log('HUB_LOGICAL_LOAD',JSON.stringify(s))
  for(const c of clients)c.close();await sleep(30);assert.equal(hub.stats().topics,0);assert.equal(hub.stats().logical,0);assert.equal(hub.stats().upstreamUnsubscribe,200)
 }finally{await hub.close()}
})
test('raw trades preserve order; candle rollover is not coalesced away; slow consumer and disconnect isolated',async()=>{
 const upstreams=[],hub=createMarketHub({now:()=>t,openUpstream:mockFactory(upstreams),idleMs:50,flushMs:5}),a=new Socket(),b=new Socket()
 try{
  hub.attach(a);hub.attach(b);for(const c of [a,b]){c.emit('message',msg(candle('BTC')));c.emit('message',msg({type:'trades',coin:'BTC'}))}
  await tick()
  const candleSocket=upstreams.find(w=>w.commands.some(c=>c.subscription?.type==='candle')),tradeSocket=upstreams.find(w=>w.commands.some(c=>c.subscription?.type==='trades'))
  a.bufferedAmount=300000
  for(const stamp of [t-t%minute-minute,t-t%minute])candleSocket.emit('message',JSON.stringify({channel:'candle',data:bar('BTC',stamp)}))
  for(let i=0;i<3;i++)tradeSocket.emit('message',JSON.stringify({channel:'trades',data:[{coin:'BTC',tid:i,time:t+i,px:'100',sz:'1',side:'B'}]}))
  await sleep(15)
  assert.equal(a.readyState,3);assert.equal(b.readyState,1);assert.deepEqual(b.received.filter(m=>m.channel==='trades').map(m=>m.data[0].tid),[0,1,2]);assert.equal(b.received.filter(m=>m.channel==='candle').length,2)
  candleSocket.close();assert.equal(b.readyState,3)
 }finally{await hub.close()}
})
test('shared rolling quota and disabled production rights gate',async()=>{
 const budget=createBudget({limit:40,windowMs:40,concurrency:4}),order=[]
 try{await Promise.all([1,2,3].map(n=>budget.run(20,()=>{order.push(Date.now());return n})));assert.ok(order[2]-order[0]>=35);assert.equal(budget.stats().weight,60)}finally{budget.close()}
 assert.equal(marketEntitled(),false)
})
test('real local HTTP and WebSocket protocol: 100 separate clients share one upstream feed, unauthorized route denied',async()=>{
 const upstreams=[],calls=[],hub=createMarketHub({now:()=>t,openUpstream:mockFactory(upstreams),fetcher:fixtureFetch(calls),flushMs:5,idleMs:10}),server=createServer(async(req,res)=>{if(!await gateway.handle(req,res)){res.writeHead(404);res.end()}}),gateway=attachMarketGateway(server,{enabled:true,hub,publicOrigin:'http://fixture.local'})
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const base='http://127.0.0.1:'+server.address().port,wsUrl=base.replace('http:','ws:')+'/gateway/market/ws',clients=[]
 try{
  const denied=await fetch(base+'/gateway/market/info',{method:'POST',body:'{}'});assert.equal(denied.status,403)
  const opts={method:'POST',headers:{origin:'http://fixture.local','content-type':'application/json'},body:JSON.stringify(query())}
  const rs=await Promise.all(Array.from({length:100},()=>fetch(base+'/gateway/market/info',opts)))
  assert.ok(rs.every(r=>r.ok&&r.headers.get('x-market-observed-at')===String(t)));await Promise.all(rs.map(r=>r.json()));assert.equal(calls.length,1)
  await Promise.all(Array.from({length:100},()=>new Promise((resolve,reject)=>{const c=new WebSocket(wsUrl,{origin:'http://fixture.local'});clients.push(c);c.on('error',reject);c.on('open',()=>c.send(msg(candle('BTC'))));c.on('message',raw=>{if(JSON.parse(raw).channel==='subscriptionResponse')resolve()})})))
  assert.equal(hub.stats().logical,100);assert.equal(hub.stats().upstreamSubscribe,1);assert.equal(upstreams.length,1)
  const delivered=clients.map(c=>new Promise(r=>c.on('message',raw=>{if(JSON.parse(raw).channel==='candle')r()})))
  upstreams[0].emit('message',JSON.stringify({channel:'candle',data:bar()}));await Promise.all(delivered)
  console.log('HUB_SOCKET_LOAD',JSON.stringify(hub.stats()))
 }finally{await Promise.all(clients.map(c=>new Promise(r=>{if(c.readyState===3)return r();c.once('close',r);c.close()})));await new Promise(r=>server.close(r))}
})

test('live series serves complete observed history after TTL; only short tail repaired across boundary',async()=>{
 let now=t;const upstreams=[],calls=[]
 const hub=createMarketHub({now:()=>now,openUpstream:mockFactory(upstreams),fetcher:async(_,o)=>{
  const q=JSON.parse(o.body);calls.push(q)
  const rows=[];for(let stamp=q.req.startTime;stamp<=q.req.endTime;stamp+=minute)rows.push(bar(q.req.coin,stamp))
  return Response.json(rows)
 }})
 const client=new Socket(),get=()=>hub.info({type:'candleSnapshot',req:{coin:'BTC',interval:'1m',startTime:now-5*minute,endTime:now}})
 try{
  hub.attach(client);client.emit('message',msg(candle('BTC')));await tick()
  const first=await get();assert.equal(first.data.length,6);assert.equal(calls.length,1)
  now+=16000;upstreams[0].emit('message',JSON.stringify({channel:'candle',data:bar('BTC',t-t%minute,'105')}))
  const warm=await get();assert.equal(warm.data.at(-1).c,'105');assert.equal(warm.data.at(-1)._marketObservedAt,now);assert.equal(calls.length,1);assert.equal(hub.stats().seriesHit,1)
  now=t-t%minute+minute+1000
  upstreams[0].emit('message',JSON.stringify({channel:'candle',data:bar('BTC',now-now%minute,'103')}))
  const repaired=await get();assert.equal(calls.length,2);assert.equal(hub.stats().incremental,1);assert.ok(calls[1].req.startTime>calls[0].req.startTime);assert.equal(repaired.data.length,6)
  assert.ok(repaired.data.at(-2)._marketObservedAt>=repaired.data.at(-2).T+1)
  upstreams[0].close();now+=1;await get();assert.equal(calls.length,3)
 }finally{await hub.close()}
})
test('production market server remains disabled even if switch is set without rights',async()=>{
 const {createMarketServer}=await import('../services/data/market-server.mjs')
 const {server,status}=createMarketServer({enabled:true,publicOrigin:'http://fixture.local'})
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 try{assert.equal(status().enabled,false);const r=await fetch('http://127.0.0.1:'+server.address().port+'/gateway/market/status');assert.deepEqual(await r.json(),{enabled:false,mode:'direct'})}finally{await new Promise(r=>server.close(r))}
})
test('watch quotes are filtered per client with one upstream subscription; book/context snapshots share independently',async()=>{
 const upstreams=[],hub=createMarketHub({now:()=>t,openUpstream:mockFactory(upstreams),flushMs:1,quotesMs:1}),a=new Socket(),b=new Socket()
 try{
  hub.attach(a);hub.attach(b)
  a.emit('message',JSON.stringify({method:'watch',coins:['BTC']}));b.emit('message',JSON.stringify({method:'watch',coins:['SOL']}))
  for(const c of [a,b]){c.emit('message',msg({type:'allMids'}));c.emit('message',msg({type:'l2Book',coin:'BTC'}));c.emit('message',msg({type:'activeAssetCtx',coin:'BTC'}))}
  await tick();assert.equal(hub.stats().upstreamSubscribe,3)
  for(const ws of upstreams)for(const x of ws.commands.filter(x=>x.method==='subscribe')){
   const channel=x.subscription.type,data=channel==='allMids'?{mids:{BTC:'100',ETH:'200',SOL:'300'}}:channel==='l2Book'?{coin:'BTC',time:t,levels:[[{px:'99',sz:'1',n:1}],[{px:'101',sz:'2',n:1}]]}:{coin:'BTC',ctx:{markPx:'100',oraclePx:'99',funding:'0.001',openInterest:'10'}}
   ws.emit('message',JSON.stringify({channel,data}))
  }
  await sleep(10)
  assert.deepEqual(a.received.find(x=>x.channel==='allMids').data.mids,{BTC:'100'})
  assert.deepEqual(b.received.find(x=>x.channel==='allMids').data.mids,{SOL:'300'})
  for(const c of [a,b])for(const channel of ['l2Book','activeAssetCtx'])assert.equal(c.received.find(x=>x.channel===channel).sourceObservedAt,t)
 }finally{await hub.close()}
})
test('strict production catalog rejects invented symbols before upstream requests',async()=>{
 const calls=[],hub=createMarketHub({strictCatalog:true,now:()=>t,fetcher:fixtureFetch(calls),openUpstream:()=>{throw Error('unexpected socket')}}),client=new Socket()
 try{
  await Promise.all([hub.prepare(),hub.prepare()]);assert.equal(calls.length,2)
  await assert.rejects(hub.info(query('UNKNOWN')),/unknown_market/)
  hub.attach(client);client.emit('message',msg(candle('UNKNOWN')))
  assert.equal(hub.stats().topics,0);assert.equal(client.received.at(-1).data.message,'unknown_market')
  assert.equal(calls.length,2)
 }finally{await hub.close()}
})
test('a source candle observed before close cannot become confirmed merely by delayed delivery',async()=>{
 const {createDataSession}=await import('../public/v3/data-session.mjs')
 let now=t-t%minute+20000
 const session=createDataSession({now:()=>now,count:3,fetcher:async()=>Response.json([bar('BTC',now-now%minute-minute),bar('BTC',now-now%minute)])})
 await session.candles('BTC','1m')
 const formed=bar('BTC',now-now%minute),sourceAt=now
 now=formed.T+10
 assert.equal(session.observeCandle(formed,now,sourceAt),false)
 assert.equal(session.stats.streamElapsed,0)
})

test('internal alert client cannot enable data sharing without both data entitlements',async()=>{
 const {createInternalMarketFetcher}=await import('../services/data/market-client.mjs')
 assert.equal(createInternalMarketFetcher({enabled:true,publicOrigin:'https://chats.polyease.app'}),null)
})
