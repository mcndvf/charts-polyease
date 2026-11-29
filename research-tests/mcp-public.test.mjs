import test from 'node:test';import assert from 'node:assert/strict';
import {Client,StreamableHTTPClientTransport} from '@modelcontextprotocol/client';
import {publicHandler,createPublicServer} from '../services/mcp/public-research.mjs';
const rpc=(name,arguments_)=>({jsonrpc:'2.0',id:1,method:'tools/call',params:{name,arguments:arguments_}});
const parse=r=>JSON.parse(r.result.content[0].text);
test('public tools are read only; fixed URLs; no private or arbitrary inputs',async()=>{
 const list=await publicHandler({jsonrpc:'2.0',id:1,method:'tools/list'});
 assert.equal(list.result.tools.length,8);assert.ok(list.result.tools.every(t=>t.annotations.readOnlyHint));
 const link=parse(await publicHandler(rpc('open_chart',{coin:'xyz:GOLD',period:'1h'})));
 assert.equal(new URL(link.url).origin,'https://chats.polyease.app');assert.equal(new URL(link.url).searchParams.get('coin'),'xyz:GOLD');
 assert.equal((await publicHandler(rpc('open_chart',{coin:'https://evil.example',period:'1h'}))).result.isError,true);
 assert.equal((await publicHandler(rpc('product_guide',{topic:'features',token:'secret'}))).result.isError,true);
 assert.equal((await publicHandler(rpc('read_file',{path:'/etc/passwd'}))).error.code,-32602);
 assert.equal(parse(await publicHandler(rpc('search_markets',{query:'gold'}))).markets[0].coin,'xyz:GOLD');
});
test('compute only bounded completed caller-supplied OHLCV with explicit provenance',async()=>{
 const start=Date.UTC(2025,0,1);const bars=Array.from({length:8},(_,i)=>({timestamp:start+i*3600000,open:10+i,high:11+i,low:9+i,close:10+i,volume:1}));
 const args={coin:'BTC',period:'1h',indicator:'SMA',length:3,bars};
 const r=parse(await publicHandler(rpc('get_indicators',args),start+9*3600000));assert.equal(r.value,16);assert.equal(r.barCount,8);assert.match(r.source,/caller-supplied/);
 assert.equal((await publicHandler(rpc('get_indicators',args),start+7*3600000)).result.isError,true);
 assert.equal((await publicHandler(rpc('get_indicators',{...args,bars:[...bars,{...bars[0],wallet:'secret'}]}))).result.isError,true);
});
test('HTTP MCP handshake, Origin rejection, no GET stream, body bounds',async t=>{
 const server=createPublicServer();await new Promise(r=>server.listen(0,'127.0.0.1',r));t.after(()=>new Promise(r=>server.close(r)));
 const u='http://127.0.0.1:'+server.address().port+'/mcp';
 const post=(body,headers={})=>fetch(u,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json, text/event-stream','MCP-Protocol-Version':'2025-11-25',...headers},body:JSON.stringify(body)});
 const init=await post({jsonrpc:'2.0',id:1,method:'initialize',params:{protocolVersion:'2025-11-25',capabilities:{},clientInfo:{name:'audit',version:'1'}}});assert.equal(init.status,200);const initText=await init.text();assert.match(initText,/2025-11-25/);
 assert.equal((await post({jsonrpc:'2.0',method:'notifications/initialized'})).status,202);
 assert.equal((await post(rpc('product_guide',{topic:'features'}),{Origin:'https://evil.example'})).status,403);
 assert.equal((await fetch(u)).status,405);
 assert.equal((await post({oversized:'x'.repeat(200000)})).status,413);
});

test('SDK interoperability: both legacy and modern protocol, strict request validation',async t=>{
 const server=createPublicServer();await new Promise(r=>server.listen(0,'127.0.0.1',r));t.after(()=>new Promise(r=>server.close(r)));
 const url=new URL('http://127.0.0.1:'+server.address().port+'/mcp');
 for(const mode of ['legacy','auto']){
  const c=new Client({name:'audit',version:'1.0.0'},{versionNegotiation:{mode}});
  try{
   await c.connect(new StreamableHTTPClientTransport(url));
   assert.equal(c.getProtocolEra(),mode==='legacy'?'legacy':'modern');
   assert.equal((await c.listTools()).tools.length,8);
   const r=await c.callTool({name:'search_markets',arguments:{query:'XAUUSD'}});
   assert.equal(r.structuredContent.markets[0].coin,'xyz:GOLD');
   assert.ok((await c.callTool({name:'get_indicators',arguments:{coin:'BTC',period:'1h',indicator:'RSI',bars:[]}})).isError);
  }finally{await c.close()}
 }
 const post=(body,headers={})=>fetch(url,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json, text/event-stream','MCP-Protocol-Version':'2025-11-25',...headers},body:JSON.stringify(body)});
 const ping={jsonrpc:'2.0',id:1,method:'ping'};
 assert.equal((await post(ping,{'MCP-Protocol-Version':'1900-01-01'})).status,400);
 assert.equal((await post(ping,{Accept:'text/plain'})).status,406);
 const bad=await post({...ping,id:{}});assert.match(await bad.text(),/error/i);
});
test('market routing and shared aliases are bounded and distinguish unverified catalog',async()=>{
 for(const [query,expected] of [['XAUUSD','xyz:GOLD'],['黄金','xyz:GOLD'],['黃金','xyz:GOLD']])assert.equal(parse(await publicHandler(rpc('search_markets',{query}))).markets[0].coin,expected);
 const r=parse(await publicHandler(rpc('search_markets',{query:'SPYX',catalog:[{coin:'@703',ticker:'SPYX',pair:'SPYX/USDC'}]})));
 assert.equal(r.markets[0].coin,'@703');assert.match(r.markets[0].source,/unverified/);
 for(const coin of ['@703','PURR/USDC','BINANCE:SPOT:BTCUSDT','xyz:GOLD']){
  const link=parse(await publicHandler(rpc('open_chart',{coin,period:'3m'})));
  assert.equal(new URL(link.url).searchParams.get('coin'),coin);
  assert.match(link.availability,/not exchange-verified/);
 }
 assert.ok((await publicHandler(rpc('search_markets',{query:'x',catalog:[{coin:'BTC',wallet:'dummy'}]}))).result.isError);
});
test('SMA exact warmup; all exposed indicators use shared engine, errors distinguish missing data',async()=>{
 const start=Date.UTC(2025,0,1);const bars=Array.from({length:100},(_,i)=>({timestamp:start+i*3600000,open:10+i,high:11+i,low:9+i,close:10+i,volume:1}));
 const args={coin:'BTC',period:'1h',indicator:'SMA',length:3,bars:bars.slice(0,3)};
 const r=await publicHandler(rpc('get_indicators',args));assert.equal(r.result.structuredContent.value,11);
 const insufficient=await publicHandler(rpc('get_indicators',{...args,indicator:'RSI'}));assert.match(insufficient.result.content[0].text,/insufficient_history/);
 for(const indicator of ['SMA','EMA','RSI','MACD','ADX','ATR','BOLL','STOCH','CCI','VOL','OBV','VWAP','DONCHIAN']){
  const r=await publicHandler(rpc('get_indicators',{coin:'BTC',period:'1h',indicator,bars}));
  assert.ok(!r.result.isError,indicator);assert.ok(Object.values(r.result.structuredContent.values).some(Number.isFinite),indicator);
 }
});

test('caller direct provider requests use website endpoints and completed candle windows without proxy',async()=>{
 const now=Date.UTC(2026,10,28,12,30);
 for(const [coin,host] of [['BTC','api.hyperliquid.xyz'],['xyz:GOLD','api.hyperliquid.xyz'],['@703','api.hyperliquid.xyz'],['BINANCE:SPOT:BTCUSDT','data-api.binance.vision'],['BINANCE:USDM:BTCUSDT','fapi.binance.com']]){
  const r=parse(await publicHandler(rpc('get_market_data_access',{coin,operation:'candles',period:'1h',limit:100}),now));
  assert.equal(new URL(r.request.url).hostname,host);assert.match(r.mode,/no server relay/);
  const end=r.request.body?.req.endTime??Number(new URL(r.request.url).searchParams.get('endTime'));
  assert.equal(end,Date.UTC(2026,10,28,12)-1);
  for(const operation of ['catalog','quote']){const x=parse(await publicHandler(rpc('get_market_data_access',{coin,operation}),now));assert.equal(new URL(x.request.url).hostname,host);}
 }
 for(const args of [{coin:'https://example.com',operation:'quote'},{coin:'BTC',operation:'candles',period:'1h',limit:501},{coin:'BTC',operation:'quote',wallet:'dummy'}])assert.ok((await publicHandler(rpc('get_market_data_access',args),now)).result.isError);
});
test('batch indicators equal individual calls and reject oversized or invalid specifications',async()=>{
 const bars=Array.from({length:60},(_,i)=>({timestamp:Date.UTC(2025,0,1)+i*3600000,open:10+i,high:11+i,low:9+i,close:10+i,volume:1}));
 const args={coin:'BTC',period:'1h',bars},indicators=[{indicator:'SMA',length:3},{indicator:'RSI',length:14},{indicator:'MACD'}];
 const batch=parse(await publicHandler(rpc('get_indicators_batch',{...args,indicators})));
 for(const [i,spec] of indicators.entries()){const individual=parse(await publicHandler(rpc('get_indicators',{...args,...spec})));assert.deepEqual(batch.indicators[i].values,individual.values);}
 assert.ok((await publicHandler(rpc('get_indicators_batch',{...args,indicators:Array(9).fill(indicators[0])}))).result.isError);
 assert.ok((await publicHandler(rpc('get_indicators_batch',{...args,indicators:[{indicator:'SMA',params:[999]}]}))).result.isError);
});
