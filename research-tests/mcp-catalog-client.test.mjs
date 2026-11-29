import test from 'node:test';
import assert from 'node:assert/strict';
import {createCallerCatalog,catalogBatches} from '../tools/mcp-catalog-client.mjs';
import {publicHandler} from '../services/mcp/public-research.mjs';
const json=x=>new Response(JSON.stringify(x),{headers:{'Content-Type':'application/json'}});
test('direct caller catalog uses website parsers, caches/coalesces and isolates live entries from static routes',async()=>{
 let calls=0;
 const fetcher=async(url,opts)=>{
  calls++;
  assert.ok(['https://api.hyperliquid.xyz/info','https://data-api.binance.vision/api/v3/exchangeInfo?showPermissionSets=false','https://fapi.binance.com/fapi/v1/exchangeInfo'].includes(url));
  if(url.includes('hyperliquid')){
   const q=JSON.parse(opts.body);
   if(q.type==='perpDexs')return json([null,{name:'newdex'},{name:'empty'}]);
   if(q.type==='spotMetaAndAssetCtxs')return json([{universe:[{name:'@999',tokens:[0,1]}],tokens:[{index:0,name:'NEW'},{index:1,name:'USDC'}]},[{coin:'@999'}]]);
   if(q.dex==='empty')return json([{universe:[]},[]]);
   return json([{universe:[{name:q.dex?'newdex:NEW':'NEW'}]},[{}]]);
  }
  return json({symbols:[{symbol:'NEWUSDT',baseAsset:'NEW',quoteAsset:'USDT',status:'TRADING',contractType:'PERPETUAL',isSpotTradingAllowed:true}]});
 };
 const c=createCallerCatalog({fetcher,delay:async()=>{}});
 const [a,b]=await Promise.all([c.get(),c.get()]);
 assert.equal(a,b);assert.equal(a.complete,true);assert.equal(a.entries.length,5);assert.equal(calls,7);
 assert.equal(await c.get(),a);assert.equal(calls,7);
 const batch=catalogBatches(a.entries);
 const response=await publicHandler({jsonrpc:'2.0',id:1,method:'tools/call',params:{name:'list_markets',arguments:batch[0]}});
 assert.equal(response.result.structuredContent.total,5);
 assert.ok(response.result.structuredContent.markets.every(m=>m.coin.includes('NEW')||m.coin==='@999'));
});
test('provider rate limit is respected and discovery reports incomplete coverage',async()=>{
 let hl=0;
 const c=createCallerCatalog({delay:async()=>{},fetcher:async url=>{
  if(url.includes('hyperliquid')){hl++;return new Response('',{status:429,headers:{'Retry-After':'600'}})}
  return json({symbols:[]});
 }});
 const r=await c.get();
 assert.equal(hl,1);assert.equal(r.complete,false);assert.ok(r.sources.some(s=>s.error==='provider_cooldown'));
 assert.equal((await c.get()).complete,false);assert.equal(hl,1);
});

test('catalog batching respects count and request byte envelope',()=>{
 const rows=Array.from({length:900},(_,i)=>({coin:'TOKEN'+i,ticker:'T'+i,category:'crypto',names:Array(8).fill('一'.repeat(80))}));
 const batches=catalogBatches(rows);
 assert.deepEqual(batches.flatMap(b=>b.catalog),rows);
 assert.ok(batches.every(b=>b.catalog.length<=500&&Buffer.byteLength(JSON.stringify({jsonrpc:'2.0',id:1,method:'tools/call',params:{name:'list_markets',arguments:b}}))<192000));
});
