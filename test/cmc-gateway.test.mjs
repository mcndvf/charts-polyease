import test from 'node:test'
import assert from 'node:assert/strict'
import {cmcIdentity,CMC_IDS} from '../public/asset-research.mjs'
import {normalizeCmc,createCmcGateway} from '../services/data/cmc-gateway.mjs'
import {createGatewayServer} from '../services/data/gateway.mjs'
const now=Date.parse('2026-12-01T00:00:00Z')
const btc={id:1,symbol:'BTC',is_active:1,is_fiat:0,cmc_rank:1,circulating_supply:20,total_supply:21,max_supply:null,quote:[{id:2781,symbol:'USD',last_updated:new Date(now).toISOString(),market_cap:123,fully_diluted_market_cap:456,volume_24h:789,market_cap_dominance:59}]}
const raw={status:{error_code:0},data:[btc]}
test('CMC identity is explicit and excludes HIP-3, unknown and unverified spot wrappers',()=>{
 assert.equal(cmcIdentity({coin:'BTC',ticker:'BTC',dex:'',category:'crypto'}),1)
 assert.equal(cmcIdentity({coin:'BINANCE:SPOT:BTCUSDT',ticker:'BTC',source:'binance-spot',category:'crypto'}),1)
 assert.equal(cmcIdentity({coin:'xyz:BTC',ticker:'BTC',dex:'xyz',category:'crypto'}),null)
 assert.equal(cmcIdentity({coin:'BTC',ticker:'BTC',category:'stock'}),null)
 assert.equal(cmcIdentity({coin:'@0',ticker:'HYPE',source:'spot',category:'crypto',tokenId:'0x0d01dc56dcaaca66ad901c959b4011ec'}),32196)
 assert.equal(cmcIdentity({coin:'@0',ticker:'HYPE',source:'spot',category:'crypto',tokenId:'fake'}),null)
 assert.equal(cmcIdentity({coin:'NEW',ticker:'NEW',category:'crypto'}),null)
})
test('CMC v3 normalizes exact identity and dated USD quote without inventing supply',()=>{
 const a=normalizeCmc(raw,now).get(1)
 assert.equal(a.marketCap,123);assert.equal(a.max,null);assert.equal(a.volume,789)
 assert.throws(()=>normalizeCmc({...raw,data:[{...btc,symbol:'other'}]},now))
 assert.throws(()=>normalizeCmc(raw,now+3600001))
 assert.throws(()=>normalizeCmc({...raw,data:[{...btc,quote:[{...btc.quote[0],symbol:'EUR'}]}]},now))
})
test('CMC batches permitted IDs, coalesces requests and limits refresh attempts',async()=>{
 let calls=0,clock=now
 const g=createCmcGateway({key:'test-only',now:()=>clock,fetcher:async(url,opts)=>{
  calls++;assert.equal(opts.headers['X-CMC_PRO_API_KEY'],'test-only')
  assert.deepEqual(new URL(url).searchParams.get('id').split(',').map(Number),Object.values(CMC_IDS))
  return new Response(JSON.stringify(raw))
 }})
 const data=await Promise.all(Array.from({length:30},()=>g.load(1)))
 assert.equal(calls,1);assert.equal(data[29].marketCap,123)
 await assert.rejects(g.load(999999));assert.equal(calls,1)
 clock+=15*60*1000;await g.load(1);assert.equal(calls,2)
})
test('CMC disabled and upstream error do not expose API credentials or payload; route returns source',async()=>{
 const g=createCmcGateway({key:'secret',now:()=>now,fetcher:async()=>new Response('secret',{status:429})})
 await assert.rejects(g.load(1),{message:'CMC unavailable'})
 await assert.rejects(createCmcGateway({}).load(1),{message:'CMC unavailable'})
 const updated={...raw,data:[{...btc,quote:[{...btc.quote[0],last_updated:new Date().toISOString()}]}]}
 const server=createGatewayServer({database:':memory:',cmcKey:'test-only',cmcFetcher:async()=>new Response(JSON.stringify(updated))})
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 try{
  const base='http://127.0.0.1:'+server.address().port
  const res=await fetch(base+'/gateway/cmc/1');assert.equal(res.status,200);assert.equal(res.headers.get('X-Source'),'CoinMarketCap')
  const data=await res.text();assert(!data.includes('test-only'));assert.equal(JSON.parse(data).id,1)
  const bad=await fetch(base+'/gateway/cmc/9999');assert.equal(bad.status,503);assert(!((await bad.text()).includes('test-only')))
 }finally{await new Promise(resolve=>server.close(resolve))}
})

test('CMC accepts exact string zero observed in production, rejects other status codes',()=>{
 assert.deepEqual(normalizeCmc({...raw,status:{error_code:'0'}},now).get(1),normalizeCmc(raw,now).get(1))
 for(const code of ['00','1',1,false,null,undefined])assert.throws(()=>normalizeCmc({...raw,status:{error_code:code}},now),/Invalid CMC response/)
})
