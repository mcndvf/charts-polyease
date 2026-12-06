import test from 'node:test';import assert from 'node:assert/strict';
import {Client,StreamableHTTPClientTransport} from '@modelcontextprotocol/client';
import {indicatorDefinitions,calculateIndicator,indicatorFields} from '../public/indicators.mjs';
import {previewRows} from '../public/indicator-guide.mjs';
import {publicHandler,createPublicServer} from '../services/mcp/public-research.mjs';
const rpc=(name,arguments_)=>({jsonrpc:'2.0',id:1,method:'tools/call',params:{name,arguments:arguments_}});
const parse=r=>JSON.parse(r.result.content[0].text);
test('public tools are read only; fixed URLs; no private or arbitrary inputs',async()=>{
 const list=await publicHandler({jsonrpc:'2.0',id:1,method:'tools/list'});
 assert.equal(list.result.tools.length,21);assert.ok(list.result.tools.every(t=>t.annotations.readOnlyHint));
 const link=parse(await publicHandler(rpc('open_chart',{coin:'xyz:GOLD',period:'1h'})));
 assert.equal(new URL(link.url).origin,'https://chats.polyease.app');assert.equal(new URL(link.url).searchParams.get('coin'),'xyz:GOLD');
 assert.equal((await publicHandler(rpc('open_chart',{coin:'https://evil.example',period:'1h'}))).result.isError,true);
 assert.equal((await publicHandler(rpc('product_guide',{topic:'features',token:'secret'}))).result.isError,true);
 assert.equal((await publicHandler(rpc('read_file',{path:'/etc/passwd'}))).error.code,-32602);
 assert.ok(parse(await publicHandler(rpc('search_markets',{query:'gold'}))).markets.some(m=>m.coin==='xyz:GOLD'));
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
   assert.equal((await c.listTools()).tools.length,21);
   const r=await c.callTool({name:'search_markets',arguments:{query:'XAUUSD'}});
   assert.ok(r.structuredContent.markets.some(m=>m.coin==='xyz:GOLD'));
   assert.ok((await c.callTool({name:'get_indicators',arguments:{coin:'BTC',period:'1h',indicator:'RSI',bars:[]}})).isError);
   assert.equal((await c.callTool({name:'list_indicators',arguments:{limit:2}})).structuredContent.total,503);
   assert.equal((await c.callTool({name:'list_markets',arguments:{limit:2}})).structuredContent.total,2617);
   assert.equal((await c.callTool({name:'get_indicator_info',arguments:{indicator:'ALMA'}})).structuredContent.defaults[1],.85);
   assert.equal((await c.callTool({name:'get_market_info',arguments:{coin:'@703'}})).structuredContent.catalog.ticker,'SPYX');
   const bars=Array.from({length:40},(_,i)=>({timestamp:Date.UTC(2025,0,1)+i*3600000,open:10+i,high:11+i,low:9+i,close:10+i,volume:1}));
   const scan=await c.callTool({name:'scan_markets',arguments:{markets:[{coin:'BTC',period:'1h',bars}],conditions:[{indicator:'RSI',params:[14],field:'p0',op:'gte',threshold:70}]}});
   assert.equal(scan.structuredContent.matches.length,1);
  }finally{await c.close()}
 }
 const post=(body,headers={})=>fetch(url,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json, text/event-stream','MCP-Protocol-Version':'2025-11-25',...headers},body:JSON.stringify(body)});
 const ping={jsonrpc:'2.0',id:1,method:'ping'};
 assert.equal((await post(ping,{'MCP-Protocol-Version':'1900-01-01'})).status,400);
 assert.equal((await post(ping,{Accept:'text/plain'})).status,406);
 const bad=await post({...ping,id:{}});assert.match(await bad.text(),/error/i);
});
test('market routing and shared aliases are bounded and distinguish unverified catalog',async()=>{
 for(const [query,expected] of [['XAUUSD','xyz:GOLD'],['黄金','xyz:GOLD'],['黃金','xyz:GOLD']])assert.ok(parse(await publicHandler(rpc('search_markets',{query}))).markets.some(m=>m.coin===expected));
 const r=parse(await publicHandler(rpc('search_markets',{query:'SPYX',catalog:[{coin:'@703',ticker:'SPYX',pair:'SPYX/USDC'}]})));
 assert.match(r.markets.find(m=>m.coin==='@703').source,/unverified/);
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

test('complete indicator catalog and every registered algorithm through public batch tool',async()=>{
 const names=Object.keys(indicatorDefinitions).filter(n=>indicatorFields(n,indicatorDefinitions[n].params).length>0),seen=[];
 for(let offset=0;;offset+=50){
  const page=parse(await publicHandler(rpc('list_indicators',{offset,limit:50})));
  assert.equal(page.total,503);seen.push(...page.indicators.map(x=>x.name));
  if(page.nextOffset===null)break;
 }
 assert.equal(new Set(seen).size,503);
 assert.deepEqual(new Set(seen),new Set(names.filter(n=>n!=='MA')));
 const bars=Array.from({length:500},(_,i)=>({...previewRows[i%240],timestamp:Date.UTC(2025,0,1)+i*60000}));
 let finite=0,missing=0;
 for(let i=0;i<names.length;i+=8){
  const indicators=names.slice(i,i+8).map(indicator=>({indicator}));
  const res=await publicHandler(rpc('get_indicators_batch',{coin:'BTC',period:'1m',bars,indicators}));
  assert.ok(!res.result.isError,JSON.stringify(res.result));
  for(const item of res.result.structuredContent.indicators){
   const params=indicatorDefinitions[item.indicator].params;
   const expected=calculateIndicator(bars,item.indicator,params,60000).at(-1)??{};
   assert.deepEqual(item.values,Object.fromEntries(indicatorFields(item.indicator,params).map(k=>[k,Number.isFinite(expected[k])?expected[k]:null])),item.indicator);
   if(item.status==='ok')finite++;else missing++;
  }
 }
 assert.equal(finite+missing,504);assert.ok(finite>=500);
 for(const indicator of names){const r=await publicHandler(rpc('get_indicator_info',{indicator}));assert.ok(!r.result.isError,indicator);assert.deepEqual(r.result.structuredContent.defaults,[...indicatorDefinitions[indicator].params]);}
 const alma=await publicHandler(rpc('get_indicators',{coin:'BTC',period:'1m',bars,indicator:'ALMA',params:[9,.85,6]}));assert.ok(!alma.result.isError);
 const kst=await publicHandler(rpc('get_indicators',{coin:'BTC',period:'1m',bars,indicator:'KST',params:[10,15,20,30,10,10,10,15]}));assert.ok(!kst.result.isError);
 const avp=await publicHandler(rpc('get_indicators',{coin:'BTC',period:'1m',bars:bars.map(({turnover,...b})=>b),indicator:'AVP'}));assert.match(avp.result.content[0].text,/missing_required_data/);
 console.log('MCP algorithm inventory',names.length,'finite',finite,'no finite output',missing);
});
test('website routing catalog pagination, source filters and caller metadata',async()=>{
 const total=parse(await publicHandler(rpc('list_markets',{limit:1}))).total;
 assert.ok(total>=2600);
 const seen=new Set();
 for(let offset=0;offset<total;offset+=50){
  const p=parse(await publicHandler(rpc('list_markets',{offset,limit:50})));
  assert.equal(p.total,total);
  for(const m of p.markets){assert.ok(!seen.has(m.coin));seen.add(m.coin);assert.equal(new URL(m.url).searchParams.get('coin'),m.coin);assert.match(m.availability,m.coin.startsWith('CBOE:')&&m.coin!=='CBOE:VVIX'?/registered read-only daily index/:(/^(BLS|UST|ECB):/.test(m.coin)||m.coin==='CBOE:VVIX')?/registered read-only economic observation/:/not exchange-verified/);}
 }
 assert.equal(seen.size,total);
 for(const query of ['SPYX','BTCUSDT','XAUUSD','英伟达','黄金']){
  const p=parse(await publicHandler(rpc('search_markets',{query})));assert.ok(p.total>0,query);
 }
 const b=parse(await publicHandler(rpc('list_markets',{provider:'binance-spot',limit:50})));assert.ok(b.markets.every(m=>m.coin.startsWith('BINANCE:SPOT:')));
 const p=parse(await publicHandler(rpc('search_markets',{query:'SPYX',category:'etf',catalog:[{coin:'@703',ticker:'SPYX',pair:'SPYX/USDC',category:'etf',names:['SP500 xStock']}]})));assert.equal(p.markets[0].coin,'@703');
 const sources=parse(await publicHandler(rpc('list_market_sources',{})));assert.equal(sources.sources[0].discovery.body.type,'perpDexs');
 console.log('MCP routing snapshot',total);
});
test('scan uses shared condition semantics, preserves missing inputs and rejects duplicates',async()=>{
 const bars=Array.from({length:60},(_,i)=>({timestamp:Date.UTC(2025,0,1)+i*3600000,open:10+i,high:11+i,low:9+i,close:10+i,volume:1}));
 const markets=[{coin:'BTC',period:'1h',bars},{coin:'ETH',period:'1h',bars:bars.map(b=>({...b,open:100-b.open,high:100-b.low,low:100-b.high,close:100-b.close}))}];
 const conditions=[{indicator:'RSI',params:[14],field:'p0',op:'gte',threshold:70},{indicator:'close',field:'close',op:'gte',threshold:50}];
 const r=parse(await publicHandler(rpc('scan_markets',{markets,conditions})));
 assert.equal(r.total,2);assert.equal(r.matches.length,1);assert.equal(r.matches[0].market.coin,'BTC');assert.equal(r.missing,0);
 const missing=parse(await publicHandler(rpc('scan_markets',{markets,conditions:[{indicator:'AVP',field:'avp',op:'gte',threshold:1}]})));assert.equal(missing.missing,2);assert.equal(missing.matches.length,0);
 assert.ok((await publicHandler(rpc('scan_markets',{markets:[markets[0],markets[0]],conditions}))).result.isError);
});
test('precomputed routing search preserves website ranking and filters',async()=>{
 const {routingSnapshot,marketPage}=await import('../services/mcp/shared-catalog.mjs');
 const {searchMarkets}=await import('../public/market-catalog.mjs');
 for(const query of ['','BTCUSDT','bitcoin','黄金','XAUUSD','英伟达','SPYX','binance spot','HYPE永续','NASDAQ','ETH/USDC']){
  const expected=searchMarkets([...routingSnapshot.values()],{query}).map(e=>e.coin);
  const actual=marketPage(routingSnapshot,{query,limit:50});
  assert.equal(actual.total,expected.length,query);
  assert.deepEqual(actual.entries.map(e=>e.coin),expected.slice(0,50),query);
 }
});

test('caller-only catalog excludes stale snapshot entries, validates scope and supports empty provider results',async()=>{
 const catalog=[{coin:'@703',ticker:'SPYX',pair:'SPYX/USDC',category:'etf'}];
 const r=parse(await publicHandler(rpc('list_markets',{catalogMode:'caller_only',catalog})));
 assert.equal(r.total,1);assert.equal(r.markets[0].coin,'@703');assert.match(r.scope,/not exchange-verified/);
 assert.equal(parse(await publicHandler(rpc('search_markets',{catalogMode:'caller_only',query:'BTC',catalog}))).total,0);
 assert.equal(parse(await publicHandler(rpc('list_markets',{catalogMode:'caller_only',catalog:[]}))).total,0);
 assert.ok((await publicHandler(rpc('list_markets',{catalogMode:'caller_only'}))).result.isError);
 assert.ok((await publicHandler(rpc('list_markets',{catalogMode:'unknown',catalog}))).result.isError);
});

test('omitted optional arguments work for zero-required-argument tools',async()=>{
 for(const name of ['list_market_sources','list_markets','list_indicators']){
  const r=await publicHandler({jsonrpc:'2.0',id:1,method:'tools/call',params:{name}});
  assert.ok(!r.result.isError,name);
 }
 const required=await publicHandler({jsonrpc:'2.0',id:1,method:'tools/call',params:{name:'get_indicator_info'}});
 assert.ok(required.result.isError);
});
test('HTTP diagnostics record bounded tool outcome and never log caller payload or identity',async t=>{
 const events=[],server=createPublicServer({audit:x=>events.push(x)});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));t.after(()=>new Promise(r=>server.close(r)));
 const url=new URL('http://127.0.0.1:'+server.address().port+'/mcp');
 const post=async body=>{const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json, text/event-stream','MCP-Protocol-Version':'2025-11-25'},body:JSON.stringify(body)});await r.text();return r.status};
 await post({jsonrpc:'2.0',id:1,method:'initialize',params:{protocolVersion:'2025-11-25',capabilities:{},clientInfo:{name:'untrusted-secret-name',version:'1'}}});
 assert.equal(await post({jsonrpc:'2.0',id:2,method:'tools/call',params:{name:'list_indicators'}}),200);
 assert.equal(await post({jsonrpc:'2.0',id:3,method:'tools/call',params:{name:'get_indicator_info',arguments:{indicator:'untrusted-secret-query'}}}),200);
 assert.ok(events.some(e=>e.event==='mcp_tool'&&e.tool==='list_indicators'&&e.outcome==='ok'));
 assert.ok(events.some(e=>e.event==='mcp_tool'&&e.tool==='get_indicator_info'&&e.outcome==='unknown_indicator'));
 assert.ok(events.some(e=>e.event==='mcp_request'&&e.method==='initialize'&&e.clientFamily==='other'));
 assert.ok(!JSON.stringify(events).includes('untrusted-secret'));
 assert.ok(events.every(e=>Object.keys(e).every(k=>['event','tool','outcome','durationMs','httpMethod','method','protocol','clientFamily','status','errorClass','legacyEnvelope'].includes(k))));
});

test('HTTP 400 diagnostics classify bounded failures without changing responses',async t=>{
 const events=[],server=createPublicServer({audit:x=>events.push(x)});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));t.after(()=>new Promise(r=>server.close(r)));
 const url='http://127.0.0.1:'+server.address().port+'/mcp';
 const post=async(body,version)=>{const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json, text/event-stream','MCP-Protocol-Version':version},body});await r.text();return r.status};
 const list=JSON.stringify({jsonrpc:'2.0',id:'private-test-marker',method:'tools/list'});
 assert.equal(await post(list,'2025-06-18'),200);
 assert.equal(await post(list,'1900-01-01'),400);
 assert.equal(await post(list,'2026-07-28'),400);
 assert.equal(await post('{private-test-marker','2025-06-18'),400);
 assert.ok(events.some(x=>x.errorClass==='unsupported_protocol'));
 assert.ok(events.some(x=>x.errorClass==='invalid_params'));
 assert.ok(events.some(x=>x.errorClass==='parse_error'));
 assert.ok(!JSON.stringify(events).includes('private-test-marker'));
});

test('matching supported legacy envelope uses legacy transport; modern and conflicting claims stay strict',async t=>{
 const events=[],server=createPublicServer({audit:x=>events.push(x)});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));t.after(()=>new Promise(r=>server.close(r)));
 const url='http://127.0.0.1:'+server.address().port+'/mcp';
 const version='2025-06-18',meta={'io.modelcontextprotocol/protocolVersion':version,'io.modelcontextprotocol/clientCapabilities':{}};
 const post=async(body,headers={})=>{const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json, text/event-stream','MCP-Protocol-Version':version,...headers},body:JSON.stringify(body)});return {status:r.status,text:await r.text()}};
 const notify={jsonrpc:'2.0',method:'notifications/initialized',params:{_meta:meta}};
 const list={jsonrpc:'2.0',id:1,method:'tools/list',params:{_meta:meta}};
 assert.equal((await post(notify)).status,202);
 const result=await post(list);assert.equal(result.status,200);assert.match(result.text,/product_guide/);
 const call=await post({jsonrpc:'2.0',id:2,method:'tools/call',params:{_meta:meta,name:'list_indicators',arguments:{limit:2}}});assert.equal(call.status,200);assert.match(call.text,/503/);
 assert.equal((await post(list,{'MCP-Protocol-Version':'2026-07-28'})).status,400);
 assert.equal((await post(list,{'MCP-Protocol-Version':'2025-11-25'})).status,400);
 assert.equal((await post(list,{'Mcp-Method':'tools/call'})).status,400);
 assert.equal((await post(list,{Origin:'https://evil.example'})).status,403);
 assert.equal((await post({jsonrpc:'2.0',id:1,method:'tools/list'},{'MCP-Protocol-Version':'2026-07-28'})).status,400);
 assert.ok(events.some(x=>x.legacyEnvelope===true&&x.status===200));
});

test('batch provider plan deduplicates same venue metadata and repeated completed windows without mixing identities',async()=>{
 const now=Date.UTC(2026,10,28,12,30);
 const items=[{coin:'BTC',operation:'quote'},{coin:'ETH',operation:'catalog'},{coin:'SOL',operation:'quote'},{coin:'xyz:GOLD',operation:'quote'},{coin:'xyz:NVDA',operation:'catalog'},{coin:'BTC',operation:'candles',period:'1h',limit:100},{coin:'BTC',operation:'candles',period:'1h',limit:100},{coin:'ETH',operation:'candles',period:'1h',limit:100},{coin:'BINANCE:SPOT:BTCUSDT',operation:'catalog'},{coin:'BINANCE:SPOT:ETHUSDT',operation:'catalog'}];
 const batch=parse(await publicHandler(rpc('get_market_data_access_batch',{items}),now));
 assert.equal(batch.requestedCount,10);assert.equal(batch.uniqueRequestCount,5);assert.equal(batch.savedRequests,5);
 assert.deepEqual(batch.items.map(x=>x.requestIndex),[0,0,0,1,1,2,2,3,4,4]);
 for(const [i,args] of items.entries()){
  const single=parse(await publicHandler(rpc('get_market_data_access',args),now));
  assert.deepEqual(batch.requests[batch.items[i].requestIndex],single.request);
  assert.deepEqual(batch.items[i].market,single.market);assert.equal(batch.items[i].normalization,single.normalization);
 }
 for(const bad of [[],Array(17).fill(items[0]),[{coin:'BTC',operation:'quote',wallet:'dummy'}],[null],[{coin:'https://example.com',operation:'quote'}]])assert.ok((await publicHandler(rpc('get_market_data_access_batch',{items:bad}),now)).result.isError);
});

test('registered financial index discovery and direct shared-data access never route to exchange',async()=>{
 const found=parse(await publicHandler(rpc('search_markets',{query:'VIX',category:'index',provider:'financial',type:'reference'})));
 assert.equal(found.total,6);assert.ok(found.markets.some(m=>m.coin==='CBOE:VIX'));
 assert.equal(new URL(found.markets[0].url).searchParams.get('period'),'1d');
 const info=parse(await publicHandler(rpc('get_market_info',{coin:'CBOE:VIX'})));assert.equal(info.market.tradable,false);
 const r=parse(await publicHandler(rpc('get_market_data_access',{coin:'CBOE:VIX',operation:'candles',period:'1d',limit:50})));
 assert.equal(r.request.method,'GET');assert.equal(r.request.url,'https://chats.polyease.app/gateway/financial/history?id=CBOE%3AVIX&limit=50');assert.match(r.mode,/shared financial snapshot/);
 const invalid=await publicHandler(rpc('get_market_data_access',{coin:'CBOE:VIX',operation:'candles',period:'1m',limit:50}));assert.equal(invalid.result.isError,true);
 const hl=parse(await publicHandler(rpc('search_markets',{query:'CBOE:VIX',provider:'hyperliquid'})));assert.ok(!hl.markets.some(m=>m.coin==='CBOE:VIX'));
});

test('BLS scalar symbols use explicit observation access, never an exchange candle request',async()=>{
 const r=parse(await publicHandler(rpc('get_market_data_access',{coin:'FRED:UNRATE',operation:'observations',limit:24})));
 assert.equal(r.market.coin,'BLS:LNS14000000');assert.equal(r.market.priceType,'OBSERVATION');
 assert.equal(r.request.url,'https://chats.polyease.app/gateway/financial/history?id=BLS%3ALNS14000000&limit=24');
 assert.equal(new URL(r.url).searchParams.get('period'),'1M');
 assert.equal((await publicHandler(rpc('get_market_data_access',{coin:'BLS:LNS14000000',operation:'candles',period:'1d'}))).result.isError,true);
});
