import test from 'node:test'
import assert from 'node:assert/strict'
import {universe} from '../public/v3/market-data.mjs'
import {requiresPerpetual} from '../public/v3/rules.mjs'
import {openStore,addRule,processSeries} from '../services/alerts/store.mjs'
import {verifyEvidence} from '../public/alerts/evidence.mjs'
import {calculateIndicator,INDICATOR_VERSION} from '../public/indicators.mjs'
import {market} from '../public/market.mjs'
const spot=[{tokens:[{index:0,name:'USDC'},{index:846,name:'SPYX',fullName:'Wrapped SP500 xStock'}],universe:[{name:'@703',tokens:[846,0]}]},[{coin:'@703',funding:'9',openInterest:'10',markPx:'700',oraclePx:'600'}]]
test('browser scanner obtains distinct spot and perpetual identities and never treats spot context as derivatives',async()=>{
 const fetcher=async(u,o)=>{const q=JSON.parse(o.body);return Response.json(q.type==='spotMetaAndAssetCtxs'?spot:[{universe:[{name:q.dex?'xyz:SP500':'BTC'}]},[{funding:'0.001',openInterest:'10',markPx:'100',oraclePx:'99'}]])}
 const list=await universe(fetcher,{includeSpot:true,includeXYZ:true})
 assert.deepEqual(list.map(e=>e.market.coin),['BTC','@703','xyz:SP500']);const e=list[1];assert.equal(e.market.label,'SPYX/USDC')
 assert.equal(e.market.type,'SPOT');for(const key of ['funding','openInterest','markPx','oraclePx'])assert.equal(e[key],null)
 assert.equal((await universe(fetcher)).length,1)
 assert.equal(requiresPerpetual({op:'or',children:[{op:'gt',left:{kind:'close'}},{op:'lt',left:{kind:'funding'}}]}),true)
 assert.equal(requiresPerpetual({op:'gt',left:{kind:'close'}}),false)
})
test('spot rule triggers on its own series and immutable evidence carries spot identity',async()=>{
 const db=openStore(':memory:');try{
 const r=addRule(db,{coin:'@703',period:'1m',indicator:'close',op:'crossUp',threshold:100},1);assert.equal(r.market,'SPOT')
 const rows=[90,110].map((c,i)=>({timestamp:i*60000,closeTime:(i+1)*60000-1,open:c,high:c,low:c,close:c,volume:1}))
 const args={period:'1m',rows,interval:60000,now:130000,engineVersion:INDICATOR_VERSION,calculate:calculateIndicator}
 assert.equal(processSeries(db,{...args,coin:'SPYX'}).length,0)
 const [event]=processSeries(db,{...args,coin:'@703'});assert.equal(event.evidence.sourceIdentity,market('@703').id)
 assert.equal((await verifyEvidence(event)).verified,true)
 }finally{db.close()}
})

test('scanner discovers all HIP-3 venues, excludes delistings, accepts empty venues and reports partial failures',async()=>{
 const fetcher=async(u,o)=>{
  const q=JSON.parse(o.body)
  if(q.type==='perpDexs')return Response.json([null,{name:'xyz'},null,{name:'para'},{name:'io'},{name:'empty'},{name:'bad'}])
  if(q.type==='spotMetaAndAssetCtxs')return Response.json(spot)
  if(q.dex==='bad')return Response.json({universe:[]})
  if(q.dex==='empty')return Response.json([{universe:[{name:'empty:OLD',isDelisted:true}]},[{}]])
  const name=q.dex?q.dex+':NVDA':'BTC'
  return Response.json([{universe:[{name}]},[{funding:'0.001',openInterest:'10',markPx:'100',oraclePx:'99'}]])
 }
 const list=await universe(fetcher,{includeSpot:true,includeHIP3:true})
 assert.deepEqual(list.map(e=>e.market.coin),['BTC','@703','xyz:NVDA','para:NVDA','io:NVDA'])
 assert.deepEqual(list.failedSources,['bad'])
 assert.equal(new Set(list.map(e=>e.market.id)).size,list.length)
})
