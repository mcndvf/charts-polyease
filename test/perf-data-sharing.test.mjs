import test from 'node:test'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {attachV3Alerts} from '../services/v3/alerts.mjs'
import {createDataSession} from '../public/v3/data-session.mjs'
import {scanCatalogScope} from '../public/v3/scan-catalog-scope.mjs'
import {createWalletDataReader} from '../public/wallet-research/data-reader.mjs'
test('BTC scan uses only native catalog and three distinct candle periods',async()=>{
 const bodies=[],clock=Date.now()
 const fetcher=async(_u,o)=>{const q=JSON.parse(o.body);bodies.push(q);return Response.json(q.type==='metaAndAssetCtxs'?[{universe:[{name:'BTC'}]},[{funding:'-0.01',markPx:'100',oraclePx:'99',openInterest:'10'}]]:[])}
 const session=createDataSession({...scanCatalogScope({full:false,coins:['BTC']}),fetcher,now:()=>clock})
 const [entry]=await session.markets(true)
 const expression={op:'and',children:['4h','1h','1d'].map(period=>({op:'gt',left:{kind:'close',period,...(period==='1d'?{market:'BTC'}:{})},right:{kind:'constant',value:0}}))}
 await session.load(entry,{expression,evaluationMode:'confirmed'})
 assert.equal(bodies.length,4)
 assert.deepEqual(bodies.map(q=>q.type).sort(),['candleSnapshot','candleSnapshot','candleSnapshot','metaAndAssetCtxs'])
 assert.deepEqual(bodies.filter(q=>q.req).map(q=>q.req.interval).sort(),['1d','1h','4h'])
 assert.deepEqual(scanCatalogScope({full:false,coins:['BTC','@703','xyz:NVDA','io:NVDA']}),{includeSpot:true,dexes:['io','xyz']})
 assert.deepEqual(scanCatalogScope({full:true,marketType:'native'}),{includeSpot:false,includeHIP3:false})
})
test('20-rule list uses 3 prepared queries and preserves owner, policy and health',()=>{
 const db=new DatabaseSync(':memory:');try{
 db.exec('CREATE TABLE accounts(id INTEGER PRIMARY KEY); INSERT INTO accounts VALUES(1),(2)')
 const store=attachV3Alerts(db)
 const rule={evaluationMode:'confirmed',expression:{op:'gt',left:{kind:'close',period:'1h'},right:{kind:'constant',value:100}}}
 for(let i=0;i<20;i++)store.add(1,{rule,coins:['BTC']},i)
 const other=store.add(2,{rule,coins:['ETH']},21)
 const first=store.list(1).rules[0]
 db.prepare('INSERT INTO v3_monitor_health VALUES(?,?,?,?,?)').run(first.id,'BTC',100,'ok','fixture')
 db.prepare('INSERT INTO v3_monitor_health VALUES(?,?,?,?,?)').run(other.id,'ETH',100,'ok','other')
 let count=0;const prepare=db.prepare.bind(db);db.prepare=(...args)=>{count++;return prepare(...args)}
 const result=store.list(1)
 assert.equal(count,3);assert.equal(result.rules.length,20);assert.equal(result.rules[0].id,first.id)
 assert.deepEqual(result.rules[0].policy,first.policy)
 assert.deepEqual({...result.rules[0].health[0]},{coin:'BTC',checked:100,state:'ok',reason:'fixture'})
 assert.ok(result.rules.every(r=>r.owner===1))
 }finally{db.close()}
})
test('wallet consumers share one fetch and one JSON parse, observation never probes live',async()=>{
 let requests=[],parses=0,clock=1000
 const load=createWalletDataReader({now:()=>clock,early:()=>null,fetcher:async(path)=>{requests.push(path);return {ok:true,json:async()=>{parses++;return {wallets:{}}}}}})
 const data=[]
 await Promise.all([load('profiles',d=>data.push(d)),load('profiles',d=>data.push(d))])
 assert.equal(requests.length,1);assert.equal(parses,1);assert.equal(data[0],data[1])
 await load('observation',()=>{})
 assert.equal(requests.at(-1),'/wallet-research/observation.json')
 clock+=60000;await load('profiles',()=>{});assert.equal(requests.length,3)
})

test('early first chart reuses one exact recent request and does not start after main claim',async()=>{
 const {initialChartSpec,createFirstChartRead}=await import('../public/first-chart-read.mjs')
 const assert=(await import('node:assert/strict')).default
 const storage={getItem:()=>null}
 const spec=initialChartSpec({storage,session:storage})
 assert.deepEqual(spec,{coin:'BTC',period:'1h'})
 assert.deepEqual(initialChartSpec({storage,search:'?coin=ETH'}),{coin:'ETH',period:'1h'})
 assert.equal(initialChartSpec({storage,search:'?coin=ETH&ref=trade'}),null)
 assert.equal(initialChartSpec({storage:{getItem:k=>k==='charts.market.explicitDisconnect'?'1':null}}),null)
 let t=3600000*50000+1000,calls=0
 const r=createFirstChartRead({now:()=>t})
 r.start(spec,async body=>{calls++;assert.equal(body.req.startTime,t-500*3600000);return ['rows']})
 const pending=r.take(spec)
 assert.deepEqual(await pending,['rows'])
 assert.equal(calls,1)
 assert.equal(r.take(spec),null)
 r.start(spec,()=>calls++)
 await Promise.resolve()
 assert.equal(calls,1)
 const late=createFirstChartRead({now:()=>t})
 assert.equal(late.take(spec),null)
 late.start(spec,()=>calls++)
 await Promise.resolve()
 assert.equal(calls,1)
})
test('early chart is discarded for changed symbol, expanded history or expired snapshot',async()=>{
 const {createFirstChartRead}=await import('../public/first-chart-read.mjs')
 const assert=(await import('node:assert/strict')).default
 let t=3600000*50000+1000
 const spec={coin:'BTC',period:'1h'}
 for(const reason of ['coin','expanded','expired']){
  const r=createFirstChartRead({now:()=>t});r.start(spec,async()=>[])
  if(reason==='expired')t+=15000
  assert.equal(r.take(reason==='coin'?{...spec,coin:'ETH'}:spec,{eligible:reason!=='expanded'}),null)
 }
})

test('wallet manifest selects address-scoped immutable blobs and shares parsing',async()=>{
 const {createWalletDataReader}=await import('../public/wallet-research/data-reader.mjs')
 const a='0x'+'a'.repeat(40),hash='f'.repeat(64),summary='e'.repeat(64)
 let requests=[],parses=0
 const manifest={schema:'charts.wallet-slices.v1',summary:{profiles:summary},wallets:{[a]:{profiles:hash}}}
 const body={schema:'charts.wallet-profiles.v1',wallets:{[a]:{}}}
 const load=createWalletDataReader({compact:true,address:a,early:()=>null,fetcher:async(path,opts)=>{
  requests.push([path,opts.cache]);return {ok:true,json:async()=>{parses++;return path.endsWith('manifest.json')?manifest:body}}
 }})
 const seen=[]
 await Promise.all([load('profiles',v=>seen.push(v)),load('profiles',v=>seen.push(v))])
 assert.deepEqual(requests,[['/wallet-research/live/compact/manifest.json','no-cache'],['/wallet-research/live/compact/blobs/'+hash+'.json','force-cache']])
 assert.equal(parses,2);assert.equal(seen[0],seen[1])
})
test('initial anonymous check shares only a short negative result and invalidates on identity change',async()=>{
 const original=globalThis.fetch
 const {readPageSession,invalidatePageSession}=await import('../public/page-session.mjs')
 let calls=0,status=401
 globalThis.fetch=async()=>{calls++;return Response.json(status===200?{binding:'fresh',address:'0x'+'a'.repeat(40)}:{error:'sign_in_required'},{status})}
 try{
  invalidatePageSession()
  await assert.rejects(readPageSession(),{status:401})
  await assert.rejects(readPageSession(),{status:401})
  assert.equal(calls,1)
  invalidatePageSession();status=200
  assert.equal((await readPageSession()).binding,'fresh')
  assert.equal((await readPageSession()).binding,'fresh')
  assert.equal(calls,3)
 }finally{globalThis.fetch=original;invalidatePageSession()}
})
