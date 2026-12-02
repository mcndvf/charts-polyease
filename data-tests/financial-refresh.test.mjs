import test from 'node:test';
import assert from 'node:assert/strict';
import {financialRefreshInterval,BLS_REFRESH_BUDGET} from '../services/data/financial-refresh.mjs';
import {createFinancialSeries,standardAdapters} from '../services/data/financial-series.mjs';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
const M=60000,H=60*M,D=24*H;
test('publication windows use local civil clocks, DST, stop fast polling once current daily data arrives',()=>{
 const winter=Date.UTC(2026,11,2,15),summer=Date.UTC(2026,6,1,14);
 for(const t of [winter,summer])assert.equal(financialRefreshInterval('ecb-reference-fx',t,['old']),M);
 assert.equal(financialRefreshInterval('ecb-reference-fx',winter,['2026-12-02']),H);
 assert.equal(financialRefreshInterval('us-treasury-yields',Date.UTC(2026,11,2,20,30),['old']),2*M);
 assert.equal(financialRefreshInterval('cboe-volatility',Date.UTC(2026,11,2,21),['old']),2*M);
 assert.equal(financialRefreshInterval('bls-public-series',Date.UTC(2026,11,4,13,30)),2*M);
 const release=Date.UTC(2026,11,4,13,30);
 assert.equal(financialRefreshInterval('bls-public-series',release,[],null,[release]),M);
 assert.equal(financialRefreshInterval('bls-public-series',release,[],null,[]),6*H);
 assert.equal(financialRefreshInterval('bls-public-series',Date.UTC(2026,11,4,13,45)),5*M);
 assert.equal(financialRefreshInterval('bls-public-series',Date.UTC(2026,11,4,15)),6*H);
 assert.equal(financialRefreshInterval('ecb-reference-fx',Date.UTC(2026,11,5,15),['old']),6*H);
 assert.equal(financialRefreshInterval('ecb-reference-fx',winter,[],'offline'),5*M);
 assert.equal(financialRefreshInterval('bls-public-series',winter,[],'upstream HTTP 429'),H);
});
test('production-like ECB refresh sees a new official observation within one minute and retains cache on failure',async()=>{
 let now=Date.UTC(2026,11,2,14,59),period='2026-12-01',calls=0,fail=false;
 const fetcher=async()=>{calls++;if(fail)throw Error('offline');return new Response('KEY,FREQ,CURRENCY,CURRENCY_DENOM,EXR_TYPE,EXR_SUFFIX,TIME_PERIOD,OBS_VALUE,OBS_STATUS,OBS_CONF\nEXR.D.USD.EUR.SP00.A,D,USD,EUR,SP00,A,'+period+',1.08,A,F\n')};
 const jobs=standardAdapters({now:()=>now,fetcher}).filter(j=>j.sourceId==='ecb-reference-fx');
 const s=createFinancialSeries({now:()=>now,jobs,lowLatency:true});
 try{
  await s.poll();assert.equal(calls,1);
  const a=s.publicCatalogSnapshot();assert.equal(s.publicCatalogSnapshot(),a);
  now+=M;period='2026-12-02';await s.poll();assert.equal(calls,2);
  const b=s.publicCatalogSnapshot();assert.notEqual(a,b);assert.equal(b.find(x=>x.id==='ECB:EURUSD').latest.period,period);
  now+=M;await s.poll();assert.equal(calls,2);
  now+=H;fail=true;await s.poll();assert.equal(calls,3);assert.equal(s.latest('ECB:EURUSD').rows.period,period);
  now+=M;await s.poll();assert.equal(calls,3);now+=4*M;fail=false;await s.poll();assert.equal(calls,4);
 }finally{await s.close()}
});
test('BLS rolling budget persists across restart; requests stay batched',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'bls-refresh-')),database=join(dir,'db.sqlite');
 let now=Date.UTC(2026,11,4,13,30),calls=0;
 const jobs=standardAdapters({now:()=>now,fetcher:async(url,opts)=>{calls++;const ids=JSON.parse(opts.body).seriesid;assert.equal(ids.length,4);return new Response(JSON.stringify({status:'REQUEST_SUCCEEDED',Results:{series:ids.map(seriesID=>({seriesID,data:[{year:'2026',period:'M11',value:'4.1'}]}))}}))}}).filter(j=>j.sourceId==='bls-public-series');
 const options={database,now:()=>now,jobs,lowLatency:true};
 let s=createFinancialSeries(options);
 try{
  for(let i=0;i<24*60;i++){await s.poll();now+=M;if(i===30){await s.close();s=createFinancialSeries(options)}}
  assert.ok(calls>8);assert.ok(calls<=BLS_REFRESH_BUDGET);
 }finally{await s.close();rmSync(dir,{recursive:true,force:true})}
});
