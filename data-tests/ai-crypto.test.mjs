import test from 'node:test';import assert from 'node:assert/strict';import {cryptoResearch} from '../public/ai/crypto.mjs';
const ms=3600000,t=3*ms+1;
const bars=Array.from({length:4},(_,i)=>({s:'BTC',i:'1h',t:i*ms,T:(i+1)*ms-1,o:String(10+i),h:String(12+i),l:String(9+i),c:String(10+i),v:'1'}));
const args={coin:'BTC',period:'1h',n:3,op:'range',now:()=>t};
test('direct research excludes open bar, uses closes only and records source',async()=>{const r=await cryptoResearch({...args,fetcher:async(u,o)=>{assert.equal(u,'https://api.hyperliquid.xyz/info');assert.equal(JSON.parse(o.body).type,'candleSnapshot');return new Response(JSON.stringify(bars))}});assert.equal(r.result.max,'12');assert.equal(r.result.min,'10');assert.equal(r.excludedOpen,1);assert.equal(r.sha256.length,64);assert.match(r.source,/HYPERLIQUID:PERP:BTC/)});
test('gap and wrong market rejected rather than fabricated',async()=>{await assert.rejects(cryptoResearch({...args,fetcher:async()=>Response.json(bars.filter((_,i)=>i!==1))}),/连续/);await assert.rejects(cryptoResearch({...args,fetcher:async()=>Response.json(bars.map(r=>({...r,s:'ETH'})))}),/无效/);await assert.rejects(cryptoResearch({...args,coin:'UNKNOWN'}),/无效/)});

test('explicit catalog-selected spot research uses exchange routing identifier',async()=>{
 const r=await cryptoResearch({...args,coin:'@703',knownMarkets:new Set(['@703']),fetcher:async(u,o)=>{assert.equal(JSON.parse(o.body).req.coin,'@703');return Response.json(bars.map(b=>({...b,s:'@703'})))}})
 assert.equal(r.source,'HYPERLIQUID:SPOT:@703:TRADE');assert.equal(r.result.max,'12')
 await assert.rejects(cryptoResearch({...args,coin:'@999',knownMarkets:new Set(['@703']),fetcher:()=>{throw Error('must not request')}}),/无效/)
})
