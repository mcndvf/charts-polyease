import test from 'node:test'
import assert from 'node:assert/strict'
import {protocolIdentity,validateProtocolMetrics} from '../public/asset-protocol.mjs'
import {createProtocolGateway,normalizeProtocolPart} from '../services/data/protocol-gateway.mjs'
import {describeMarket} from '../public/market-catalog.mjs'
const now=Date.parse('2026-12-01T06:00:00Z')
test('protocol mapping requires verified crypto asset identity',()=>{
 assert.equal(protocolIdentity(describeMarket('HYPE')),'hyperliquid')
 assert.equal(protocolIdentity(describeMarket('AAVE')),'aave')
 assert.equal(protocolIdentity({coin:'xyz:HYPE',ticker:'HYPE',dex:'xyz',category:'stock'}),null)
 assert.throws(()=>normalizeProtocolPart({name:'Hyperliquid',slug:'hyperliquid',id:'incorrect'},'hyperliquid'))
})
test('verified fixed public endpoints share cache; missing source fields remain null',async()=>{
 let calls=0;const gateway=createProtocolGateway({now:()=>now,fetcher:async u=>{calls++;assert.ok(u.startsWith('https://api.llama.fi/'));if(u.includes('/tvl/'))return new Response('12345');if(u.includes('dailyFees'))return new Response(JSON.stringify({name:'Hyperliquid',slug:'hyperliquid',id:'parent#hyperliquid',total7d:100,total30d:500}));return new Response('',{status:503})}})
 const [a,b]=await Promise.all([gateway.load('hyperliquid'),gateway.load('hyperliquid')])
 assert.deepEqual(a,b);assert.equal(a.tvl,12345);assert.equal(a.fees7d,100);assert.equal(a.revenue7d,null);assert.equal(calls,3)
 assert.deepEqual(await gateway.load('hyperliquid'),a);assert.equal(calls,3)
 await assert.rejects(gateway.load('https://example.org'));assert.throws(()=>validateProtocolMetrics({...a,slug:'aave'},'hyperliquid',now))
})
