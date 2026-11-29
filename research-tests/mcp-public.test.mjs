import test from 'node:test';import assert from 'node:assert/strict';
import {publicHandler,createPublicServer} from '../services/mcp/public-research.mjs';
const rpc=(name,arguments_)=>({jsonrpc:'2.0',id:1,method:'tools/call',params:{name,arguments:arguments_}});
const parse=r=>JSON.parse(r.result.content[0].text);
test('public tools are read only; fixed URLs; no private or arbitrary inputs',async()=>{
 const list=await publicHandler({jsonrpc:'2.0',id:1,method:'tools/list'});
 assert.equal(list.result.tools.length,4);assert.ok(list.result.tools.every(t=>t.annotations.readOnlyHint));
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
 const post=(body,headers={})=>fetch(u,{method:'POST',headers:{'Content-Type':'application/json',...headers},body:JSON.stringify(body)});
 const init=await post({jsonrpc:'2.0',id:1,method:'initialize'});assert.equal(init.status,200);assert.equal((await init.json()).result.protocolVersion,'2025-11-25');
 assert.equal((await post({jsonrpc:'2.0',method:'notifications/initialized'})).status,202);
 assert.equal((await post(rpc('product_guide',{topic:'features'}),{Origin:'https://evil.example'})).status,403);
 assert.equal((await fetch(u)).status,405);
 assert.equal((await post({oversized:'x'.repeat(200000)})).status,413);
});
