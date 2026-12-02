import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createFinancialSeries,standardAdapters as allAdapters,parseTreasuryYields,parseBlsSeries,parseCboeVix,resolveSeries} from '../services/data/financial-series.mjs';
const standardAdapters=options=>allAdapters(options).filter(j=>j.sourceId!=='us-treasury-yields');
const HOUR=3600000,DAY=24*HOUR;
const base=Date.UTC(2026,11,1,20);
const blsIds=['CUSR0000SA0','LNS14000000','CES0000000001','CUUR0000SA0'];
const bls=(value='4.1')=>({status:'REQUEST_SUCCEEDED',Results:{series:blsIds.map((seriesID,i)=>({seriesID,data:[{year:'2026',period:'M10',value:i===1?value:String(300+i)},{year:'2026',period:'M09',value:i===1?'4.2':String(299+i)}]}))}});
const ecb=(value='1.08')=>'KEY,FREQ,CURRENCY,CURRENCY_DENOM,EXR_TYPE,EXR_SUFFIX,TIME_PERIOD,OBS_VALUE,OBS_STATUS,OBS_CONF\nEXR.D.USD.EUR.SP00.A,D,USD,EUR,SP00,A,2026-11-30,'+value+',A,F\n';
const mockFetch=({fail=false,value='4.1',calls})=>async(url,options)=>{
 calls.push(url);
 if(fail)throw Error('offline');
 if(url.startsWith('https://api.bls.gov/')){assert.equal(options.method,'POST');assert.deepEqual(JSON.parse(options.body).seriesid,blsIds);return new Response(JSON.stringify(bls(value)))}
 if(url.startsWith('https://data-api.ecb.europa.eu/'))return new Response(ecb());
 if(url.startsWith('https://cdn-api.cboe.com/'))return new Response(url.includes('VVIX_History')?'DATE,VVIX\n11/30/2026,90\n':'DATE,OPEN,HIGH,LOW,CLOSE\n11/30/2026,20,25,18,22\n');
 throw Error('unexpected upstream '+url);
};
test('standard identifiers and strict raw scalar / OHLC parsing',()=>{
 assert.equal(resolveSeries('FRED:UNRATE').id,'BLS:LNS14000000');
 assert.equal(resolveSeries('TVC:VIX'),null);
 assert.equal(resolveSeries('CBOE:VIX').kind,'ohlc');
 assert.equal(parseBlsSeries(bls())['BLS:LNS14000000'][0].period,'2026-09');
 assert.throws(()=>parseBlsSeries({status:'REQUEST_SUCCEEDED',Results:{series:[]}}));
 const gap=bls();gap.Results.series[0].data[0].value='-';gap.Results.series[0].data[0].footnotes=[{code:'X',text:'Data unavailable due to the 2025 lapse in appropriations'}];
 gap.Results.series[2].data[0].footnotes=[{code:'P',text:'preliminary'}];
 assert.deepEqual(parseBlsSeries(gap)['BLS:CUSR0000SA0'].at(-1),{period:'2026-10',value:null,status:'missing'});
 assert.equal(parseBlsSeries(gap)['BLS:CES0000000001'].at(-1).status,'preliminary');
 delete gap.Results.series[0].data[0].footnotes;assert.throws(()=>parseBlsSeries(gap),/invalid value/);
 assert.deepEqual(parseCboeVix('DATE,OPEN,HIGH,LOW,CLOSE\n11/30/2026,20,25,18,22\n'),[{period:'2026-11-30',open:20,high:25,low:18,close:22}]);
 assert.equal(parseCboeVix('DATE,OPEN,HIGH,LOW,CLOSE\n11/30/2026,20,19,18,22\n')[0].status,'invalid_ohlc');
});
test('one shared adapter request per provider, due checks, aliases and CBOE VIX scoped',async()=>{
 let now=base;const calls=[];
 const s=createFinancialSeries({now:()=>now,jobs:standardAdapters({now:()=>now,fetcher:mockFetch({calls})})});
 try{
  const p=s.start({checkMs:1000});assert.equal(s.poll(),p);
  assert.deepEqual((await p).map(x=>x.status),['updated','updated','updated']);
  assert.equal(calls.length,8);
  assert.equal(s.latest('FRED:UNRATE').rows.value,4.1);
  assert.equal(s.latest('ECB:EURUSD').rows.value,1.08);
  assert.equal(s.history('FRED:UNRATE',{asOf:base-1}),null);
  assert.equal(s.publicHistory('CBOE:VIX').rows.at(-1).close,22);
  assert.equal(s.publicHistory('FRED:UNRATE').rows.at(-1).value,4.1);
  assert.equal(s.publicHistory('ECB:EURUSD').rows.at(-1).value,1.08);
  assert.equal(s.status()[2].enabled,true);
  now+=HOUR;
  assert.deepEqual((await s.poll()).map(x=>x.status),['not_due','not_due','not_due']);
  assert.equal(calls.length,8);
  now+=5*HOUR;await s.poll();assert.equal(calls.length,15);
 }finally{await s.close()}
});
test('persistent revision captures and offline failure preserve last successful snapshot',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'financial-series-'));const database=join(dir,'data.sqlite');
 let now=base,value='4.1',fail=false;const calls=[];
 const opts={database,now:()=>now,jobs:standardAdapters({now:()=>now,fetcher:(...args)=>mockFetch({fail,value,calls})(...args)})};
 let s=createFinancialSeries(opts);
 try{
  await s.poll();await s.close();
  now+=DAY;value='4.0';s=createFinancialSeries(opts);
  await s.poll();assert.equal(s.latest('FRED:UNRATE').rows.value,4.0);
  assert.equal(s.latest('FRED:UNRATE',{asOf:base}).rows.value,4.1);
  assert.deepEqual(s.publicTimeline('FRED:UNRATE').points.map(x=>[x.availableAt,x.value]),[[base,4.1],[base+DAY,4.0]]);
  assert.deepEqual(s.publicTimeline('FRED:UNRATE',{asOf:base-1}).points,[]);
  now+=DAY;fail=true;
  assert.deepEqual((await s.poll()).map(x=>x.status),['failed','failed','failed']);
  assert.equal(s.latest('FRED:UNRATE').rows.value,4.0);
  assert.equal(s.status()[1].success,base+DAY);
  assert.equal(s.status()[1].error,'offline');
 }finally{await s.close();rmSync(dir,{recursive:true,force:true})}
});
test('invalid update is rejected atomically',async()=>{
 const now=()=>base;const calls=[];
 const jobs=standardAdapters({now,fetcher:mockFetch({calls})});
 jobs[1].profile.adapter=async()=>({sourceId:'bls-public-series',visibility:'public',data:{'BLS:CUSR0000SA0':[{period:'2026-10',value:1}]}});
 const s=createFinancialSeries({now,jobs});
 try{await s.poll();assert.equal(s.history('BLS:CUSR0000SA0'),null);assert.equal(s.status()[1].success,null);assert.match(s.status()[1].error,/invalid adapter result/)}
 finally{await s.close()}
});

test('periodic host automatically refreshes due provider jobs without a consumer request',async()=>{
 let now=base;const calls=[];
 const jobs=standardAdapters({now:()=>now,fetcher:mockFetch({calls})});
 const s=createFinancialSeries({now:()=>now,jobs});
 try{
  await s.start({checkMs:1000});assert.equal(calls.length,8);
  now+=DAY;
  const deadline=Date.now()+4000;
  while(calls.length<16&&Date.now()<deadline)await new Promise(r=>setTimeout(r,50));
  assert.equal(calls.length,16);
  await s.poll();
  assert.equal(s.latest('FRED:UNRATE').capturedAt,base+DAY);
 }finally{await s.close()}
});

test('public HTTP gateway serves only confirmed VIX and never triggers provider calls from reads',async()=>{
 const {createGatewayServer}=await import('../services/data/gateway.mjs');
 const {checkEntitlement}=await import('../public/data/registry.mjs');
 assert.equal(checkEntitlement('cboe-volatility','serverPublic',{operation:'financialSeries',params:{id:'CBOE:VIX'}}).allowed,true);
 for(const id of ['CBOE:VIX3M','CBOE:VVIX','CBOE:VIX9D','CBOE:VIX6M','CBOE:VIX1Y'])assert.equal(checkEntitlement('cboe-volatility','serverPublic',{operation:'financialSeries',params:{id}}).allowed,true);
 assert.equal(checkEntitlement('cboe-volatility','serverPublic',{operation:'financialSeries',params:{id:'CBOE:SKEW'}}).allowed,false);
 const calls=[],jobs=standardAdapters({fetcher:mockFetch({calls})});
 const s=createGatewayServer({database:':memory:',financialEnabled:true,financialJobs:jobs});
 await new Promise(r=>s.listen(0,'127.0.0.1',r));
 const root='http://127.0.0.1:'+s.address().port+'/gateway/financial/';
 try{
  let res;
  for(let i=0;i<50;i++){
   res=await fetch(root+'history?id=CBOE%3AVIX');if(res.ok)break;
   await new Promise(r=>setTimeout(r,20));
  }
  assert.equal(res.status,200);
  const data=await res.json();assert.equal(data.rows.at(-1).close,22);
  const catalog=await (await fetch(root+'catalog')).json();assert.equal(catalog.symbols.length,14);
  assert.deepEqual(await (await fetch(root+'catalog?utm_source=chatgpt.com')).json(),catalog);
  assert.equal((await fetch(root+'catalog?unknown=1')).status,404);
  assert.equal((await fetch(root+'history?id=CBOE%3AVIX&utm_source=chatgpt.com')).status,200);
  assert.equal((await fetch(root+'timeline?id=FRED%3AUNRATE&utm_source=chatgpt.com')).status,200);
  assert.equal((await fetch(root+'history?id=CBOE%3AVIX&id=CBOE%3AVIX&utm_source=chatgpt.com')).status,404);
  assert.equal((await fetch(root+'history?id=CBOE%3AVVIX&utm_source=chatgpt.com')).status,200);

  const vix=catalog.symbols.find(x=>x.id==='CBOE:VIX');assert.equal(vix.tradable,false);assert.equal(vix.assetType,'index');
  assert.equal((await fetch(root+'history?id=FRED%3AUNRATE')).status,200);
  assert.equal((await fetch(root+'history?id=ECB%3AEURUSD')).status,200);
  const timeline=await (await fetch(root+'timeline?id=FRED%3AUNRATE')).json();assert.equal(timeline.points.length,1);
  const nfp=await (await fetch(root+'timeline?id=FRED%3APAYEMS&transform=monthly_change_persons')).json();assert.equal(nfp.unit,'persons');
  const cpi=await (await fetch(root+'timeline?id=ECONOMICS%3AUSCPI')).json();assert.equal(cpi.series.id,'BLS:CUUR0000SA0');assert.equal(cpi.points[0].value,303);assert.equal(nfp.points[0].value,1000);
  assert.equal((await fetch(root+'timeline?id=FRED%3AUNRATE&transform=monthly_change_persons')).status,404);assert.equal(timeline.points[0].value,4.1);assert.ok(timeline.points[0].availableAt>Date.UTC(2026,9,31));
  assert.equal((await fetch(root+'history?id=CBOE%3AVIX3M')).status,200);
  assert.equal((await fetch(root+'history?id=CBOE%3AVIX&id=CBOE%3AVIX')).status,404);
  assert.equal((await fetch(root+'history?id=CBOE%3AVIX&limit=10001')).status,400);
  await Promise.all(Array.from({length:20},()=>fetch(root+'history?id=CBOE%3AVIX&limit=1').then(r=>r.json())));
  assert.equal(calls.length,8);
 }finally{await new Promise(r=>s.close(r))}
});
test('a newly registered BLS series is fetched once on startup despite a recent old job capture',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'financial-series-upgrade-')),database=join(dir,'series.sqlite');
 let now=base,calls=[];
 const opts={database,now:()=>now};
 const jobs=standardAdapters({now:()=>now,fetcher:mockFetch({calls})});
 const original=jobs[1],adapter=original.profile.adapter;
 const old={...original,seriesIds:original.seriesIds.filter(id=>id!=='BLS:CUUR0000SA0'),profile:{...original.profile,adapter:async(...args)=>{const result=await adapter(...args);delete result.data['BLS:CUUR0000SA0'];return result}}};
 let s=createFinancialSeries({...opts,jobs:[jobs[0],old,jobs[2]]});
 try{
  await s.poll();assert.equal(s.latest('BLS:CUUR0000SA0'),null);await s.close();now+=1000;
  s=createFinancialSeries({...opts,jobs});
  const result=await s.poll();assert.deepEqual(result.map(x=>x.status),['not_due','updated','not_due']);
  assert.equal(s.latest('BLS:CUUR0000SA0').rows.value,303);assert.equal(calls.length,9);
  await s.poll();assert.equal(calls.length,9);
 }finally{await s.close();rmSync(dir,{recursive:true,force:true})}
});

test('Treasury provider reads both annual archives in one shared scheduled job, with original yields and nulls',async()=>{
 const csv=y=>'Date,2 Yr,10 Yr,30 Yr\n11/30/'+y+',4.74,4.93,5.31\n12/01/'+y+',4.84,5.06,5.41\n';
 const calls=[],now=()=>base, jobs=allAdapters({now,fetcher:async url=>{calls.push(url);return new Response(csv(Number(url.match(/-(\d{4})\.csv$/)[1])))}}).filter(j=>j.sourceId==='us-treasury-yields');
 const service=createFinancialSeries({now,jobs});
 try{
  assert.deepEqual((await service.poll()).map(r=>r.status),['updated']);
  assert.equal(calls.length,2);assert.equal(service.publicHistory('UST:US10Y').rows.length,4);assert.equal(service.latest('UST:US10Y').rows.value,5.06);
  assert.equal(service.publicTimeline('UST:US02Y').source,'U.S. Treasury');
  await service.poll();assert.equal(calls.length,2);
  assert.equal(parseTreasuryYields('Date,2 Yr,10 Yr,30 Yr\n12/01/2026,4.84,N/A,5.41\n',2026)['UST:US10Y'][0].value,null);
  assert.throws(()=>parseTreasuryYields('Date,2 Yr,10 Yr\n12/01/2026,4.84,5.06\n',2026));
 }finally{await service.close()}
});
