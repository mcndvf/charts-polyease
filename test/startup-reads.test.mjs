import test from 'node:test'
import assert from 'node:assert/strict'
import {createAccountDiscovery,inBatches} from '../public/startup-reads.mjs'
import {createAccountFeed} from '../public/hl-account.mjs'
import {createWalletFillFeed} from '../public/wallet-fills.mjs'
const master='0x'+'a'.repeat(40),sub='0x'+'b'.repeat(40),other='0x'+'c'.repeat(40)
const wait=ms=>new Promise(r=>setTimeout(r,ms))
async function until(fn){for(let i=0;i<400;i++){if(fn())return;await wait(5)}throw Error('timed out')}
const state=(coin='BTC',size='1',time=Date.now())=>({time,marginSummary:{accountValue:'100'},assetPositions:[{position:{coin,szi:size,entryPx:'100'}}]})
test('discovery deduplicates successful concurrent reads and invalidates by identity and epoch',async()=>{
 let calls=0,clock=1000,release
 const d=createAccountDiscovery({now:()=>clock,ttl:100})
 const read=()=>{calls++;return Promise.resolve(['master','sub'])}
 const [a,b]=await Promise.all([d.read(master,read),d.read(master,read)])
 assert.deepEqual(a,b);assert.equal(calls,1)
 clock+=101;await d.read(master,read);assert.equal(calls,2)
 const stale=d.read(other,()=>new Promise(r=>release=r));await until(()=>release)
 d.reset();assert.deepEqual(await d.read(master,read),a);release(['other']);await stale
 assert.deepEqual(await d.read(master,read),a);assert.equal(calls,3)
 d.reset();await assert.rejects(d.read(master,()=>Promise.reject(Error('retry'))));assert.deepEqual(await d.read(master,read),a)
})
test('bounded concurrency waits for all in-flight work before propagating a failed batch',async()=>{
 let active=0,peak=0,done=[]
 await assert.rejects(inBatches([1,2,3],2,async i=>{peak=Math.max(peak,++active);await wait(i===1?5:20);active--;done.push(i);if(i===1)throw Error('failed')}),/failed/)
 assert.equal(peak,2);assert.equal(active,0);assert.deepEqual(done,[1,2])
})
test('fresh full all-venue wallet snapshots skip startup REST, but forced refresh and incomplete scope fall back',async()=>{
 let events,reads=0,healthy=true,clock=Date.now(),dexes=['xyz','flx']
 const f=createAccountFeed({now:()=>clock,pollMs:20,discoveryMs:100000,eventFactory:e=>(events=e,{setAddresses(){},healthy:()=>healthy}),fetcher:async(_,o)=>{
  const q=JSON.parse(o.body)
  if(q.type==='subAccounts')return Response.json(null)
  if(q.type==='perpDexs'){events.onEvent(master,'allDexsClearinghouseState',{clearinghouseStates:[['',state('BTC','2',clock)],['xyz',state('xyz:ETH','1',clock)],['flx',state('flx:ETH','1',clock)]]});events.onEvent(master,'spotState',{spotState:{balances:[]}});return Response.json([null,...dexes.map(name=>({name}))])}
  if(q.type==='clearinghouseState'){reads++;return Response.json(state(q.dex?q.dex+':ETH':'BTC','2',clock))}
  if(q.type==='spotClearinghouseState')return Response.json({balances:[]})
  if(q.type==='userAbstraction')return Response.json('default')
  if(q.type==='frontendOpenOrders')return Response.json([])
  throw Error(q.type)
 }})
 try{f.setWallet(master);await until(()=>f.status().ready===1&&!f.status().discoveryPending&&f.accounts()[0].ordersAt);assert.equal(reads,0);assert.equal(f.positions().length,3)
  clock+=100;f.refresh({funding:false,orders:false});await until(()=>reads>=3)
  assert.equal(f.positions().length,3)
  healthy=false;clock+=100;events.onDisconnect();await until(()=>reads>=6)
 }finally{f.close()}
})
test('a snapshot missing a newly discovered HIP-3 venue must not satisfy startup readiness',async()=>{
 let events,seen=[]
 const f=createAccountFeed({eventFactory:e=>(events=e,{setAddresses(){},healthy:()=>true}),fetcher:async(_,o)=>{
  const q=JSON.parse(o.body);seen.push(q)
  if(q.type==='subAccounts')return Response.json(null)
  if(q.type==='perpDexs'){const t=Date.now();events.onEvent(master,'allDexsClearinghouseState',{clearinghouseStates:[['',state('BTC','1',t)],['xyz',state('xyz:ETH','1',t)]]});return Response.json([null,{name:'xyz'},{name:'flx'}])}
  if(q.type==='clearinghouseState')return Response.json(state(q.dex?q.dex+':ETH':'BTC'))
  if(q.type==='spotClearinghouseState')return Response.json({balances:[]})
  if(q.type==='userAbstraction')return Response.json('default')
  if(q.type==='frontendOpenOrders')return Response.json([])
  throw Error(q.type)
 }})
 try{f.setWallet(master);await until(()=>f.status().ready===1&&!f.status().discoveryPending);assert.ok(seen.some(q=>q.type==='clearinghouseState'&&q.dex==='flx'));assert.equal(f.positions().length,3)}finally{f.close()}
})
test('shared discovery and all-account orders complete before slow historical funding',async()=>{
 let discovery=0,release,peak=0,active=0,ordersAtFunding=0
 const shared=createAccountDiscovery(),discoverAccounts=(owner,read)=>shared.read(owner,read)
 const fetcher=async(_,o)=>{
  const q=JSON.parse(o.body)
  if(q.type==='subAccounts'){discovery++;await wait(10);return Response.json([{master,subAccountUser:sub,name:'sub'}])}
  if(q.type==='perpDexs')return Response.json([null,{name:'xyz'},{name:'flx'},{name:'abc'}])
  if(q.type==='clearinghouseState'){peak=Math.max(peak,++active);await wait(15);active--;return Response.json(state(q.dex?q.dex+':ETH':'BTC'))}
  if(q.type==='spotClearinghouseState')return Response.json({balances:[]})
  if(q.type==='userAbstraction')return Response.json('default')
  if(q.type==='frontendOpenOrders')return Response.json([])
  if(q.type==='userFills')return Response.json([])
  if(q.type==='userFunding'){ordersAtFunding=f.accounts().filter(a=>a.ordersAt).length;await new Promise(r=>release=r);return Response.json([])}
  throw Error(q.type)
 }
 const f=createAccountFeed({fetcher,discoverAccounts,fundingStart:a=>a===master?Date.now()-3600000:null})
 const fills=createWalletFillFeed({fetcher,discoverAccounts})
 try{f.setWallet(master);fills.setWallet(master);await until(()=>release);assert.equal(discovery,1);assert.equal(ordersAtFunding,2);assert.equal(f.status().ready,2);assert.equal(peak,4);await until(()=>fills.status().ready===2)}finally{release?.();f.close();fills.close()}
})

test('first confirmed HIP-3 positions publish while native state is still pending',async()=>{
 let release,started=false,hip3=false
 const feed=createAccountFeed({eventFactory:null,fetcher:async(_,o)=>{
  const q=JSON.parse(o.body)
  if(q.type==='subAccounts')return Response.json(null)
  if(q.type==='perpDexs')return Response.json([null,{name:'xyz'}])
  if(q.type==='clearinghouseState'&&!q.dex){started=true;await new Promise(r=>release=r);return Response.json(state('BTC'))}
  if(q.type==='clearinghouseState'&&q.dex==='xyz'){hip3=true;return Response.json(state('xyz:ETH'))}
  if(q.type==='spotClearinghouseState')return Response.json({balances:[]})
  if(q.type==='userAbstraction')return Response.json('default')
  if(q.type==='frontendOpenOrders')return Response.json([])
  throw Error(q.type)
 }})
 try{feed.setWallet(master);await until(()=>started&&hip3&&feed.positions().some(p=>p.coin==='xyz:ETH'));assert.equal(feed.status().positionReady,0);release();await until(()=>feed.status().ready===1);assert.equal(feed.positions().length,2)}finally{release?.();feed.close()}
})

test('slow public venue catalogue does not block confirmed known positions or falsely declare complete scope',async()=>{
 let release,started=false
 const feed=createAccountFeed({eventFactory:null,fetcher:async(_,o)=>{
  const q=JSON.parse(o.body)
  if(q.type==='subAccounts')return Response.json(null)
  if(q.type==='perpDexs'){started=true;await new Promise(r=>release=r);return Response.json([null,{name:'xyz'},{name:'flx'}])}
  if(q.type==='clearinghouseState')return Response.json(state(q.dex?q.dex+':ETH':'BTC'))
  if(q.type==='spotClearinghouseState')return Response.json({balances:[]})
  if(q.type==='userAbstraction')return Response.json('default')
  if(q.type==='frontendOpenOrders')return Response.json([])
  throw Error(q.type)
 }})
 try{feed.setWallet(master);await until(()=>started&&feed.positions().some(p=>p.coin==='xyz:ETH'));assert.equal(feed.status().discoveryPending,true);assert.equal(feed.positions().some(p=>p.coin==='flx:ETH'),false);release();await until(()=>!feed.status().discoveryPending&&feed.status().ready===1&&feed.positions().some(p=>p.coin==='flx:ETH'));assert.equal(feed.positions().length,3)}finally{release?.();feed.close()}
})
