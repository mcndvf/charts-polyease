import test from 'node:test';import assert from 'node:assert/strict';import {spawnSync} from 'node:child_process';import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';import {tmpdir} from 'node:os';import {join} from 'node:path';import {fixture} from '../public/portfolio/fixture.mjs';import {loadStudy} from '../public/ai/study.mjs';import {correlations,comprehensiveReport} from '../public/ai/report.mjs';
const screen={indicator:'RSI',params:[14],field:'p0',op:'all',threshold:null,direction:'desc'},backtest={strategyFamily:'ALL',capital:10000,trainBars:72,testBars:24,feeBps:10,slippageBps:5,stopPct:0,targetPct:0,ambiguity:'reject',continuous:true};
test('combined report reuses frozen identity, correlation and causal portfolio',async()=>{
 const s=await loadStudy(JSON.stringify(fixture)),r=comprehensiveReport(s,{screen,backtest});
 assert.equal(r.rawSha256,s.hash);assert.equal(r.backtest.folds.length,5);assert.equal(r.backtest.continuous.bars,120);assert.deepEqual(r.correlation,correlations(s));assert.ok(Math.abs(r.correlation.matrix[0][0]-1)<1e-10);assert.equal(r.correlation.matrix[0][1],r.correlation.matrix[1][0]);assert.deepEqual(r,comprehensiveReport(s,{screen,backtest}));
});
test('stdio MCP handshake, eight read-only tools, report and invalid call',()=>{
 const dir=mkdtempSync(join(tmpdir(),'charts-mcp-'));try{
 const file=join(dir,'fixture with spaces.json');writeFileSync(file,JSON.stringify(fixture));
 const req=(id,method,params)=>({jsonrpc:'2.0',id,method,params});
 const messages=[req(1,'initialize',{protocolVersion:'2025-11-25',capabilities:{},clientInfo:{name:'test',version:'1'}}),{jsonrpc:'2.0',method:'notifications/initialized'},req(2,'tools/list'),req(3,'tools/call',{name:'snapshot_summary'}),req(4,'tools/call',{name:'research_report',arguments:{screen,backtest}}),req(5,'tools/call',{name:'indicator_screen',arguments:{...screen,indicator:'invalid'}}),req(6,'tools/call',{name:'read_file',arguments:{path:'/etc/passwd'}})];
 const p=spawnSync(process.execPath,['services/mcp/research.mjs',file],{input:messages.map(x=>JSON.stringify(x)).join('\n')+'\n',encoding:'utf8',maxBuffer:16e6,timeout:10000});
 assert.equal(p.status,0,p.stderr);const r=p.stdout.trim().split('\n').map(JSON.parse);assert.equal(r.length,6);assert.equal(r[0].result.protocolVersion,'2025-11-25');assert.equal(r[1].result.tools.length,8);assert.ok(r[1].result.tools.every(x=>x.annotations.readOnlyHint));
 const summary=JSON.parse(r[2].result.content[0].text),report=JSON.parse(r[3].result.content[0].text);assert.equal(report.rawSha256,summary.rawSha256);assert.equal(report.backtest.continuous.bars,120);assert.equal(r[4].result.isError,true);assert.equal(r[5].error.code,-32602)
 }finally{rmSync(dir,{recursive:true,force:true})}
});

test('agent chart links and frozen market lookup cannot access private paths or arbitrary destinations',async()=>{
 const {researchHandler}=await import('../services/mcp/research.mjs');
 const h=researchHandler(await loadStudy(JSON.stringify(fixture)));
 await h({jsonrpc:'2.0',method:'notifications/initialized'});
 const call=async(name,args)=>(await h({jsonrpc:'2.0',id:1,method:'tools/call',params:{name,arguments:args}})).result;
 const link=JSON.parse((await call('open_chart',{coin:'BTC',period:'1h'})).content[0].text);
 assert.equal(new URL(link.url).origin,'https://chats.polyease.app');assert.equal(new URL(link.url).searchParams.get('utm_source'),'charts-mcp');
 assert.equal((await call('open_chart',{coin:'https://evil.example',period:'1h'})).isError,true);
 const found=JSON.parse((await call('search_markets',{query:'DEMO-A'})).content[0].text);assert.equal(found.assets.length,1);
 const snap=JSON.parse((await call('get_market_snapshot',{marketId:found.assets[0].market.id})).content[0].text);assert.equal(snap.live,false);assert.ok(snap.lastCompletedBar.close>0);
 assert.equal((await call('get_market_snapshot',{marketId:'/etc/passwd'})).isError,true);
});
