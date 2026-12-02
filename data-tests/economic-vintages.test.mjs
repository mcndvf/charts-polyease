import test from 'node:test';
import assert from 'node:assert/strict';
import {parseEconomicVintages,readEconomicVintage,economicVintagePoints,vintageAvailability} from '../services/data/economic-vintages.mjs';
import {createFinancialSeries} from '../services/data/financial-series.mjs';
import {validateEconomicTimeline} from '../public/financial-symbols.mjs';
const id='BLS:CES0000000001';
test('archive reconstructs payroll change with the contemporaneous previous-month vintage and never leaks later revisions',()=>{
 const rows=parseEconomicVintages('period_start_date,PAYEMS,realtime_start_date,realtime_end_date\n2020-01-01,100,2020-02-07,2020-03-05\n2020-01-01,110,2020-03-06,\n2020-02-01,120,2020-03-06,2020-04-02\n2020-02-01,125,2020-04-03,\n','PAYEMS');
 const archive={series:'PAYEMS',rows};
 const p=economicVintagePoints(archive,{transform:'monthly_change_persons'});
 assert.deepEqual(p.map(x=>[x.vintageDate,x.value]),[['2020-02-07',null],['2020-03-06',10000],['2020-04-03',15000]]);
 assert.equal(economicVintagePoints(archive,{asOf:vintageAvailability('2020-03-06')-1,transform:'monthly_change_persons'}).length,1);
 assert.equal(economicVintagePoints(archive,{before:vintageAvailability('2020-03-06'),transform:'monthly_change_persons'}).length,1);
 assert.throws(()=>parseEconomicVintages('period_start_date,PAYEMS,realtime_start_date,realtime_end_date\n2020-01-01,100,2020-02-07,\n2020-01-01,110,2020-03-06,\n','PAYEMS'),/overlapping/);
});
test('real ALFRED archive checksums, original identity and coverage; capture-aware public Pine timeline',()=>{
 const now=()=>Date.UTC(2026,11,2,20);
 for(const [id,field,value] of [['BLS:LNS14000000','US:UR',4.1],['BLS:CUUR0000SA0','US:CPI',337.511],['BLS:CES0000000001','US:NFP',165000]]){
  const a=readEconomicVintage(id);assert.ok(a.rows.length>100);
  const s=createFinancialSeries({now,jobs:[],economicVintages:true});
  const timeline=s.publicTimeline(id,field==='US:NFP'?{transform:'monthly_change_persons'}:{});
  assert.equal(timeline.availability,'vintage_date_and_capture');assert.ok(timeline.points.length>=120);
  assert.equal(timeline.points.at(-1).value,value);
  assert.equal(timeline.points.at(-1).origin,'ALFRED');
  assert.equal(validateEconomicTimeline(timeline,field,now()).points.at(-1).value,value);
  s.close();
 }
 assert.ok(readEconomicVintage('BLS:CUSR0000SA0').rows.length>500);
});

test('historical NFP Pine output uses historical vintages, not the latest revised observation',async()=>{
 const {pineDataset}=await import('../public/workspace-pine.mjs');
 const {runMitIndicator}=await import('../public/pine/mit-worker.mjs');
 const {market}=await import('../public/market.mjs');
 const now=()=>Date.UTC(2026,11,2,20),archive=readEconomicVintage(id);
 const day=86400000,start=Date.UTC(2025,8,1),base=Array.from({length:120},(_,i)=>({timestamp:start+i*day,open:100,high:101,low:99,close:100,volume:1}));
 const service=createFinancialSeries({now,jobs:[],economicVintages:true});
 try{
  const timeline=service.publicTimeline(id,{transform:'monthly_change_persons'});
  const context=validateEconomicTimeline(timeline,'US:NFP',now());
  const {dataset}=pineDataset(base,{symbol:market('BTC').id,interval:day,now:now(),economicContexts:[context]});
  const result=await runMitIndicator({source:'//@version=6\nindicator("Historical NFP")\nplot(request.economic("US","NFP"))',dataset,mode:'indicator'});
  assert.equal(result.execution,'passed',result.error);
  const expected=base.map(r=>timeline.points.filter(p=>p.availableAt<=r.timestamp+day).at(-1)?.value??null);
  assert.deepEqual(result.plots[0].points.map(p=>p.value),expected);
  assert.ok(new Set(expected.filter(x=>x!==null)).size>1);
 }finally{await service.close()}
});
