import test from 'node:test';
import assert from 'node:assert/strict';
import {financialRows,createFinancialClient,describeFinancial,isFinancial} from '../public/financial-symbols.mjs';
import {market} from '../public/market.mjs';
import {marketSource,marketDex,describeMarket,searchMarkets} from '../public/market-catalog.mjs';
import {isPerpTradeCoin} from '../public/hl-exchange.mjs';
import {pineDataset,executeWorkspacePine} from '../public/workspace-pine.mjs';
import {pineContextSpecs} from '../public/pine/contexts.mjs';
import {preparePineSource} from '../public/migrate/pine.mjs';
import {parseMitDataset,runMitIndicator} from '../public/pine/mit-worker.mjs';
const DAY=86400000, t=Date.UTC(2026,10,30),now=t+DAY*8;
const row=(period,close)=>({period,open:close,high:close+1,low:close-1,close});
const data={series:{id:'CBOE:VIX',frequency:'D',kind:'ohlc'},capturedAt:t+DAY*7,rows:[row('2026-11-26',21),row('2026-11-27',22),row('2026-11-30',24),row('2026-12-01',20),row('2026-12-02',18)]};
test('VIX is a read-only index, never a Hyperliquid perpetual or HIP-3 namespace',()=>{
 assert.equal(isFinancial('CBOE:VIX'),true);assert.equal(isFinancial('xyz:VIX'),false);
 assert.equal(market('CBOE:VIX').id,'CBOE:VIX');assert.equal(market('CBOE:VIX').type,'REFERENCE');assert.equal(marketDex('CBOE:VIX'),'');assert.equal(marketSource('CBOE:VIX'),'financial');assert.equal(isPerpTradeCoin('CBOE:VIX'),false);
 const e=describeMarket('CBOE:VIX');
 for(const query of ['VIX','CBOE:VIX','恐慌指数'])assert.equal(searchMarkets([e],{query,category:'index',type:'reference'})[0]?.coin,e.coin);
 assert.equal(searchMarkets([e],{type:'perp'}).length,0);assert.equal(searchMarkets([e],{type:'spot'}).length,0);
});
test('native daily and complete elapsed weekly chart rows do not invent weekend bars or volume',()=>{
 const daily=financialRows('CBOE:VIX','1d',data,{now});assert.equal(daily.length,5);assert.equal(daily[2].timestamp-daily[1].timestamp,3*DAY);assert.ok(daily.every(r=>r.volume===null));
 const weeks=financialRows('CBOE:VIX','1w',data,{now});assert.equal(weeks.length,2);assert.equal(weeks[1].close,18);assert.equal(weeks[1].volume,null);
 assert.throws(()=>financialRows('CBOE:VIX','1m',data,{now}));
 const bad=structuredClone(data);bad.rows[2].open=999;bad.rows[2].status='invalid_ohlc';assert.equal(financialRows('CBOE:VIX','1d',bad,{now}).length,4);assert.equal(financialRows('CBOE:VIX','1w',bad,{now}).length,1);
 assert.throws(()=>financialRows('CBOE:VIX','1d',{...data,rows:[...data.rows,data.rows[0]]},{now}));
});
test('concurrent consumers share one financial history fetch',async()=>{
 let n=0;const c=createFinancialClient({now:()=>now,fetcher:async()=>{n++;return new Response(JSON.stringify(data))}});
 await Promise.all([c.history('CBOE:VIX','1d'),c.history('CBOE:VIX','1w')]);assert.equal(n,1);
});
test('unmodified TradingView VIX script calculates SMA in trading-day context and carries last elapsed observation across weekend',async()=>{
 const source='//@version=6\nindicator("VIX context")\nvix = request.security("CBOE:VIX", "D", close)\nvma = request.security("CBOE:VIX", "D", ta.sma(close, 2))\nplot(vix)\nplot(vma)';
 const known=new Set(['BTC','CBOE:VIX']),specs=pineContextSpecs(source,known,'BTC',DAY);
 assert.equal(specs[0].symbol,'CBOE:VIX');assert.equal(preparePineSource(source,{catalog:[describeFinancial('CBOE:VIX')],nativeSymbols:[...known]}).source,source);
 const base=Array.from({length:6},(_,i)=>({timestamp:t+(i-4)*DAY,open:100,high:101,low:99,close:100,volume:1000}));
 const rows=financialRows('CBOE:VIX','1d',data,{now});
 const dataset=pineDataset(base,{symbol:market('BTC').id,interval:DAY,now,contexts:[{...specs[0],rows}]}).dataset;
 const parsed=parseMitDataset(dataset);assert.equal(parsed.contexts[0].candles.length,5);assert.ok(Number.isNaN(parsed.contexts[0].candles[0].volume));
 const result=await runMitIndicator({source,dataset,mode:'indicator'});assert.equal(result.execution,'passed',result.error);
 assert.deepEqual(result.plots[0].points.map(p=>p.value),[21,22,22,22,24,20]);assert.deepEqual(result.plots[1].points.map(p=>p.value),[null,21.5,21.5,21.5,23,22]);
 const strategy=await runMitIndicator({source,dataset,mode:'advanced-strategy'});assert.notEqual(strategy.execution,'passed');
 const invalid=JSON.parse(dataset);invalid.contexts[0].rows[0].volume=0;assert.throws(()=>parseMitDataset(JSON.stringify(invalid)));
});
test('VIX data-dependent compatibility probe defers to standard workspace execution',async()=>{
 const {probePineCompatibility}=await import('../public/pine/client.mjs');
 let calls=0;
 const result=await probePineCompatibility('//@version=6\nindicator("VIX")\nplot(request.security("CBOE:VIX", "D", close))',{run:async()=>{calls++;return {execution:'not run',error:'External market context not supplied'}}});
 assert.equal(result.recommended,'indicator');assert.equal(result.requiresActualContext,true);assert.equal(calls,1);
});
test('calendar monthly data and Pine align to actual UTC month end, not a fixed 30/31-day offset',async()=>{
 const {REFERENCE_MONTH,referencePeriodEnd}=await import('../public/financial-symbols.mjs');
 const sample={...data,rows:[row('2026-09-29',15),row('2026-09-30',16),row('2026-10-01',20),row('2026-10-30',21),row('2026-11-02',25),row('2026-11-30',24),row('2026-12-01',20)]};
 const months=financialRows('CBOE:VIX','1M',sample,{now});assert.equal(months.length,3);assert.deepEqual(months.map(r=>r.close),[16,21,24]);
 assert.equal(months[0].closeTime,Date.UTC(2026,9,1)-1);assert.equal(months[1].closeTime,Date.UTC(2026,10,1)-1);assert.equal(months[2].closeTime,Date.UTC(2026,11,1)-1);
 assert.equal(referencePeriodEnd(Date.UTC(2024,1,1),'1M'),Date.UTC(2024,2,1));
 const src='//@version=6\nindicator("VIX monthly")\nplot(request.security("CBOE:VIX", "M", close))';
 const base=Array.from({length:4},(_,i)=>({timestamp:Date.UTC(2026,10,29+i),open:100,high:101,low:99,close:100,volume:1000}));
 const specs=pineContextSpecs(src,new Set(['BTC','CBOE:VIX']),'BTC',DAY);
 assert.equal(specs[0].period,'1M');assert.equal(specs[0].interval,REFERENCE_MONTH);
 const dataset=pineDataset(base,{symbol:market('BTC').id,interval:DAY,now,contexts:[{...specs[0],rows:months}]}).dataset;
 const result=await runMitIndicator({source:src,dataset,mode:'indicator'});
 assert.equal(result.execution,'passed',result.error);assert.deepEqual(result.plots[0].points.map(p=>p.value),[21,24,24,24]);
 const native=pineDataset(months,{symbol:'CBOE:VIX',interval:REFERENCE_MONTH,now}).dataset;
 const standalone=await runMitIndicator({source:'//@version=6\nindicator("VIX")\nplot(ta.sma(close, 2))',dataset:native,mode:'indicator'});
 assert.equal(standalone.execution,'passed',standalone.error);assert.deepEqual(standalone.plots[0].points.map(p=>p.value),[null,18.5,22.5]);
});

test('scalar economic charts preserve real observations and missing values without fake OHLCV',async()=>{
 const {isScalarFinancial,describeFinancial}=await import('../public/financial-symbols.mjs');
 const id='BLS:LNS14000000',sample={series:{id,kind:'scalar',frequency:'M'},capturedAt:now-1,rows:[{period:'2026-09',value:4.2},{period:'2026-10',value:null,status:'missing'},{period:'2026-11',value:4.1}]};
 const rows=financialRows(id,'1M',sample,{now});assert.equal(isScalarFinancial(id),true);assert.equal(rows.length,3);
 assert.deepEqual(rows.map(r=>r.value),[4.2,null,4.1]);assert.ok(rows.every(r=>r.scalar&&r.volume===null&&!Object.hasOwn(r,'open')&&!Object.hasOwn(r,'high')&&!Object.hasOwn(r,'low')));
 assert.equal(market(id).tradable,false);assert.equal(market(id).priceType,'OBSERVATION');assert.equal(isPerpTradeCoin(id),false);
 assert.equal(searchMarkets([describeFinancial(id)],{query:'UNRATE',category:'economic',type:'reference'})[0].coin,id);
 const {mobilePreviewGeometry}=await import('../public/mobile-preview-chart.mjs');assert.equal(mobilePreviewGeometry(rows,350,220,2).scalar,true);
});
test('Pine economic requests use captured availability, not historical observation month or latest revision',async()=>{
 const {economicContextFields}=await import('../public/pine/contexts.mjs');
 const {createEconomicClient}=await import('../public/financial-symbols.mjs');
 const start=Date.UTC(2025,0,1),base=Array.from({length:4},(_,i)=>({timestamp:start+i*DAY,open:100,high:101,low:99,close:100,volume:1000}));
 const points=[{availableAt:start+DAY+3600000,period:'2024-11',value:4.1,status:null},{availableAt:start+3*DAY+3600000,period:'2024-11',value:4.2,status:null}];
 const payload={series:{id:'BLS:LNS14000000',frequency:'M',kind:'scalar'},source:'BLS',availability:'capture_only',points};
 const source='//@version=6\nindicator("Unemployment")\nplot(request.economic("US", "UR"))';
 assert.deepEqual(economicContextFields(source),['US:UR']);assert.throws(()=>economicContextFields(source.replace('"UR"','"GDP"')),/Unsupported economic field/);
 let calls=0;const c=createEconomicClient({now:()=>start+5*DAY,fetcher:async()=>{calls++;return new Response(JSON.stringify(payload))}});
 const [context]=await Promise.all([c.timeline('US:UR'),c.timeline('US:UR')]);assert.equal(calls,1);
 const {dataset}=pineDataset(base,{symbol:market('BTC').id,interval:DAY,now:start+5*DAY,economicContexts:[context]});
 const result=await runMitIndicator({source,dataset,mode:'indicator'});assert.equal(result.execution,'passed',result.error);assert.deepEqual(result.plots[0].points.map(p=>p.value),[null,4.1,4.1,4.2]);
 const bad=JSON.parse(dataset);bad.economicContexts[0].points[0].availableAt=Date.now()+DAY;assert.throws(()=>parseMitDataset(JSON.stringify(bad)),/Invalid economic observation/);
 const strategy=await runMitIndicator({source,dataset,mode:'advanced-strategy'});assert.notEqual(strategy.execution,'passed');
});

test('nonfarm payroll Pine uses monthly change in persons, not the total payroll level',async()=>{
 const {createEconomicClient}=await import('../public/financial-symbols.mjs');
 const start=Date.UTC(2025,0,1),base=Array.from({length:3},(_,i)=>({timestamp:start+i*DAY,open:100,high:101,low:99,close:100,volume:1000}));
 const points=[{availableAt:start+DAY+3600000,period:'2024-11',value:-25000,status:'preliminary'},{availableAt:start+2*DAY+3600000,period:'2024-11',value:165000,status:null}];
 const payload={series:{id:'BLS:CES0000000001',frequency:'M',kind:'scalar'},source:'BLS',availability:'capture_only',transform:'monthly_change_persons',points};
 const c=createEconomicClient({now:()=>start+4*DAY,fetcher:async url=>{assert.match(url,/transform=monthly_change_persons/);return new Response(JSON.stringify(payload))}});
 const context=await c.timeline('US:NFP');
 const {dataset}=pineDataset(base,{symbol:market('BTC').id,interval:DAY,now:start+4*DAY,economicContexts:[context]});
 const result=await runMitIndicator({source:'//@version=6\nindicator("NFP")\nplot(request.economic("US", "NFP"))',dataset,mode:'indicator'});
 assert.equal(result.execution,'passed',result.error);assert.deepEqual(result.plots[0].points.map(p=>p.value),[null,-25000,165000]);
});
test('built-in volatility examples run in standard engine and match native trading-day calculations',async()=>{
 const {pineExamples}=await import('../public/pine/ux.mjs');
 const start=Date.UTC(2025,0,1),raw=Array.from({length:100},(_,i)=>({timestamp:start+i*DAY,open:20+i/10,high:21+i/10,low:19+i/10,close:20+i/10,volume:null})).filter(r=>![0,6].includes(new Date(r.timestamp).getUTCDay()));
 const rows=Array.from({length:100},(_,i)=>({timestamp:start+i*DAY,open:100+i,high:101+i,low:99+i,close:100+i,volume:1000}));
 const dataset=pineDataset(rows,{symbol:market('BTC').id,interval:DAY,now:start+101*DAY,contexts:[{symbol:'CBOE:VIX',interval:DAY,rows:raw}]}).dataset;
 for(const id of ['vix-zscore','vix-momentum','williams-vix-fix']){
  const example=pineExamples(true).find(e=>e.id===id);
  const result=await runMitIndicator({source:example.source,dataset,mode:'indicator'});
  assert.equal(result.execution,'passed',id+': '+result.error);
  const last=result.plots[0].points.at(-1).value;
  assert.ok(Number.isFinite(last),id);
  if(id==='vix-zscore'){const x=raw.slice(-60).map(r=>r.close),mean=x.reduce((a,b)=>a+b,0)/60;assert.ok(Math.abs(last-(x.at(-1)-mean)/Math.sqrt(x.reduce((a,b)=>a+(b-mean)**2,0)/60))<1e-9)}
  if(id==='vix-momentum')assert.ok(Math.abs(last-(raw.at(-1).close/raw.at(-6).close-1)*100)<1e-9);
  if(id==='williams-vix-fix')assert.ok(Math.abs(last-100/199)<1e-9);
 }
});
test('US CPI requests use the unadjusted BLS index and actual capture time',async()=>{
 const {validateEconomicTimeline}=await import('../public/financial-symbols.mjs');
 const start=Date.UTC(2025,0,1),base=Array.from({length:3},(_,i)=>({timestamp:start+i*DAY,open:100,high:101,low:99,close:100,volume:1000}));
 const payload={series:{id:'BLS:CUUR0000SA0',frequency:'M',kind:'scalar'},source:'BLS',availability:'capture_only',points:[{availableAt:start+DAY+3600000,period:'2024-11',value:315.493,status:null}]};
 const context=validateEconomicTimeline(payload,'US:CPI',start+4*DAY);
 const {dataset}=pineDataset(base,{symbol:market('BTC').id,interval:DAY,now:start+4*DAY,economicContexts:[context]});
 const result=await runMitIndicator({source:'//@version=6\nindicator("CPI")\nplot(request.economic("US", "CPI"))',dataset,mode:'indicator'});
 assert.equal(result.execution,'passed',result.error);assert.deepEqual(result.plots[0].points.map(p=>p.value),[null,315.493,315.493]);
 assert.throws(()=>validateEconomicTimeline({...payload,series:{...payload.series,id:'BLS:CUSR0000SA0'}},'US:CPI',start+4*DAY));
});

test('daily scalar Treasury and ECB charts use original observations, not synthesized candles',()=>{
 for(const id of ['UST:US10Y','ECB:EURUSD']){
  const value=id.startsWith('UST:')?5.06:1.0856;
  const payload={series:{id,kind:'scalar',frequency:'D'},capturedAt:now-1,rows:[{period:'2026-11-30',value},{period:'2026-12-01',value:null,status:'missing'}]};
  const rows=financialRows(id,'1d',payload,{now});assert.equal(rows[0].close,value);assert.equal(rows[1].close,null);assert.equal(rows[0].closeTime,Date.UTC(2026,11,1)-1);assert.equal(rows[0].volume,null);assert.ok(!Object.hasOwn(rows[0],'open'));assert.equal(market(id).tradable,false);assert.equal(isPerpTradeCoin(id),false);
 }
});

test('CBOE term structure and daily scalar close contexts evaluate without invented OHLCV',async()=>{
 const {pineExamples}=await import('../public/pine/ux.mjs');
 const start=Date.UTC(2025,0,1),base=Array.from({length:4},(_,i)=>({timestamp:start+i*DAY,open:100,high:101,low:99,close:100,volume:1000}));
 const sourceRows=(value,scalar=false)=>[0,2].map(i=>({timestamp:start+i*DAY,close:value+i,volume:null,...(scalar?{}:{open:value+i,high:value+i+1,low:value+i-1})}));
 const contexts=[{symbol:'CBOE:VIX',interval:DAY,rows:sourceRows(20)},{symbol:'CBOE:VIX3M',interval:DAY,rows:sourceRows(25)},{symbol:'CBOE:VVIX',interval:DAY,rows:sourceRows(90,true)},{symbol:'UST:US10Y',interval:DAY,rows:sourceRows(5,true)},{symbol:'UST:US02Y',interval:DAY,rows:sourceRows(4,true)},{symbol:'ECB:EURUSD',interval:DAY,rows:sourceRows(1,true)}];
 const known=new Set(['BTC',...contexts.map(c=>c.symbol)]);
 for(const [id,expect] of [['vix-term-ratio',22/27],['vvix-ratio',92/22],['yield-curve-spread',1]]){
  const source=pineExamples(true).find(e=>e.id===id).source,specs=pineContextSpecs(source,known,'BTC',DAY);
  const selected=contexts.filter(c=>specs.some(s=>s.symbol===c.symbol));
  const {dataset}=pineDataset(base,{symbol:market('BTC').id,interval:DAY,now:start+5*DAY,contexts:selected});
  const result=await runMitIndicator({source,dataset,mode:'indicator'});
  assert.equal(result.execution,'passed',result.error);assert.ok(Math.abs(result.plots[0].points.at(-1).value-expect)<1e-10);
 }
 const source='//@version=6\nindicator("FX")\nplot(request.security("ECB:EURUSD", "D", close))\nplot(request.security("ECB:EURUSD", "D", open))\nplot(request.security("ECB:EURUSD", "D", volume))';
 const {dataset}=pineDataset(base,{symbol:market('BTC').id,interval:DAY,now:start+5*DAY,contexts:[contexts.at(-1)]});
 const result=await runMitIndicator({source,dataset,mode:'indicator'});assert.equal(result.execution,'passed',result.error);
 assert.deepEqual(result.plots[0].points.map(p=>p.value),[1,1,3,3]);
 for(const plot of result.plots.slice(1))assert.ok(plot.points.every(p=>p.value===null));
 const raw=JSON.parse(dataset);assert.ok(raw.contexts[0].rows.every(r=>!Object.hasOwn(r,'open')));
 assert.throws(()=>pineContextSpecs(source.replaceAll('"D"','"W"'),known,'BTC',DAY),/daily reference series/);
});

test('financial catalog digest avoids re-downloading unchanged history, refreshes on new observation',async()=>{
 let clock=now,digest='a',historyCalls=0;
 const client=createFinancialClient({now:()=>clock,fetcher:async url=>{
  if(url.includes('/catalog'))return new Response(JSON.stringify({symbols:[{id:'CBOE:VIX',kind:'ohlc',tradable:false,available:true,capturedAt:data.capturedAt,digest,latest:data.rows.at(-1)}]}));
  historyCalls++;return new Response(JSON.stringify({...data,digest}));
 }});
 await client.catalog();await client.history('CBOE:VIX','1d');clock+=60000;
 await client.catalog();await client.history('CBOE:VIX','1w');assert.equal(historyCalls,1);
 digest='b';await client.catalog();await client.history('CBOE:VIX','1d');assert.equal(historyCalls,2);
});
test('official same-day daily observation displays immediately without advancing Pine historical cutoff',()=>{
 const capturedAt=Date.UTC(2026,11,2,22),payload={...data,capturedAt};
 const rows=financialRows('CBOE:VIX','1d',payload,{now:capturedAt+1000});
 assert.equal(rows.at(-1).timestamp,Date.UTC(2026,11,2));assert.equal(rows.at(-1).close,18);
 assert.equal(rows.at(-1).closeTime,Date.UTC(2026,11,3)-1);
});

test('large historical Pine scripts do not enter the economic parser for comments or string values',async()=>{
 const {economicContextFields}=await import('../public/pine/contexts.mjs')
 const source='//@version=6\nindicator("Large request.economic(")\n// request.economic("US","UR")\n'+('// '+ 'x'.repeat(100)+'\n').repeat(175)+'plot(close)'
 assert.ok(source.length>16384)
 assert.deepEqual(economicContextFields(source),[])
 assert.deepEqual(economicContextFields('//@version=6\nindicator("E")\nplot(request.economic("US","UR"))'),['US:UR'])
})
