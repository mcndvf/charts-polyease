import test from 'node:test';
import assert from 'node:assert/strict';
import {extensionDefinitions,validExtensionParams} from '../public/indicator-extension.mjs';
import {calculateIndicator,indicatorDefinitions,indicatorFields,indicatorParams,registerSharedIndicators,chartIndicator,registerSharedInstance} from '../public/indicators.mjs';
import {validIndicatorTemplate} from '../public/workspace.mjs';
import {validateRule} from '../services/alerts/store.mjs';
import {validateExpression} from '../public/v3/rules.mjs';
const ms=60000;
function data(length,mode=0){
 return Array.from({length},(_,i)=>{
  const close=mode===1?100:100+i*.1+Math.sin(i*.31)*8+Math.cos(i*.61)*2;
  const open=mode===1?100:close+Math.sin(i*.51);
  const high=Math.max(open,close)+(mode===1?0:1+i%3*.2),low=Math.min(open,close)-(mode===1?0:1+i%5*.1);
  return {timestamp:i*ms,open,high,low,close,volume:mode===1?0:10+i%13*3};
 });
}
const near=(a,b,label='')=>assert.ok(Number.isFinite(a)&&Math.abs(a-b)<=1e-8*Math.max(1,Math.abs(b)),label+': '+a+' != '+b);
function same(a,b,label){
 assert.deepEqual(Object.keys(a),Object.keys(b),label);
 for(const k of Object.keys(a))near(a[k],b[k],label+' '+k);
}
test('extension catalog unique, workspace and both alert validators accept every default',()=>{
 assert.equal(new Set(Object.values(indicatorDefinitions).map(d=>d.kind)).size,Object.keys(indicatorDefinitions).length-1);
 for(const [name,d] of Object.entries(extensionDefinitions)){
  const field=indicatorFields(name)[0];
  assert.ok(validIndicatorTemplate([{name,calcParams:d.params}]),name);
  assert.doesNotThrow(()=>validateRule({coin:'BTC',period:'1m',indicator:name,params:d.params,field,op:'gte',threshold:0}),name);
  assert.doesNotThrow(()=>validateExpression({op:'gte',left:{kind:'indicator',period:'1m',name,params:d.params,field},right:{kind:'constant',value:0}}),name);
  assert.throws(()=>indicatorParams(name,[...d.params,1]));
 }
 assert.throws(()=>indicatorParams('ALMA',[9,1.1,6]));
 assert.throws(()=>indicatorParams('ALMA',[9.5,.85,6]));
 assert.throws(()=>indicatorParams('PPO',[26,12]));
 assert.deepEqual(indicatorParams('ALMA',[9,0,6]),[9,0,6]);
 assert.ok(validIndicatorTemplate([{name:'ALMA',calcParams:[9,0,6]}]));
 assert.throws(()=>indicatorParams('EMA',[2.5]));
});
test('all extensions causal on varied and flat bars, gap reset, chart and shared output parity',()=>{
 const registry=new Map();registerSharedIndicators({registerIndicator:x=>registry.set(x.name,x)});
 for(const [name,d] of Object.entries(extensionDefinitions)){
  for(const mode of [0,1]){
   const rows=data(160,mode),full=calculateIndicator(rows,name,undefined,ms),spec=chartIndicator({name,interval:ms});
   assert.equal(full.length,rows.length,name);
   if(mode===0)assert.ok(full.some(r=>Object.keys(r).length),name+' has no finite outputs');
   assert.deepEqual(registry.get(spec.name).calc(rows,spec),full,name);
   for(let i=1;i<=rows.length;i++){
    const prefix=calculateIndicator(rows.slice(0,i),name,undefined,ms);
    same(prefix.at(-1),full[i-1],name+' prefix '+i+' mode '+mode);
   }
   const second=rows.slice(80).map(r=>({...r,timestamp:r.timestamp+ms}));
   assert.deepEqual(calculateIndicator([...rows.slice(0,80),...second],name,undefined,ms).slice(80),calculateIndicator(second,name,undefined,ms),name+' gap');
  }
  const params=d.params.map((p,i)=>d.types[i].integer?Math.max(d.types[i].min,Math.round(p/2)):p);
  if(validExtensionParams(d,params)){
   const rows=data(160),full=calculateIndicator(rows,name,params,ms);
   for(let i=1;i<=rows.length;i++)same(calculateIndicator(rows.slice(0,i),name,params,ms).at(-1),full[i-1],name+' custom prefix '+i);
  }
 }
});
test('independent arithmetic checks on price, volume, trend and statistic indicators',()=>{
 const rows=[1,2,3,4,5].map((close,i)=>({timestamp:i*ms,open:close-.5,high:close+1,low:close-1,close,volume:i+1}));
 const calc=(name,params)=>calculateIndicator(rows,name,params,ms);
 near(calc('BOP',[])[0].p0,.25,'BOP');
 near(calc('VWMA',[3])[2].p0,(1+4+9)/6,'VWMA');
 near(calc('QSTICK',[3])[2].p0,.5,'QSTICK');
 near(calc('LSMA',[3])[2].p0,3,'LSMA');
 near(calc('LRSLOPE',[3])[2].p0,1,'slope');
 near(calc('LRINTERCEPT',[3])[2].p0,1,'intercept');
 near(calc('STDDEV',[3])[2].p0,Math.sqrt(2/3),'stddev');
 near(calc('VARIANCE',[3])[2].p0,2/3,'variance');
 near(calc('NATR',[3])[2].p0,200/3,'NATR');
 near(calc('RMA',[3])[3].p0,8/3,'RMA');
 near(calc('TRIMA',[3])[2].p0,2,'TRIMA');
 near(calc('CMF',[3])[2].p0,0,'CMF');
 near(calc('ADL',[])[4].p0,0,'ADL');
 near(calc('VOSC',[2,3])[2].p0,25,'VOSC');
 const weights=[0,1,2].map(i=>Math.exp(-((i-1)**2)/2));
 near(calc('ALMA',[3,.5,3])[2].p0,2,'ALMA symmetric');
});

test('official TS calculations match independent TA-Lib C 0.8.3 fixtures on 500 OHLCV bars',async()=>{
 const {readFileSync}=await import('node:fs'),{gunzipSync}=await import('node:zlib');
 const fixture=JSON.parse(gunzipSync(readFileSync(new URL('./fixtures/talib-c-reference.json.gz',import.meta.url))));
 assert.equal(Object.keys(fixture.expected).length,114);
 for(const [name,expected] of Object.entries(fixture.expected)){
  const actual=calculateIndicator(fixture.rows,name,undefined,ms);
  assert.equal(actual.length,expected.length,name);
  for(let i=0;i<actual.length;i++){
   assert.deepEqual(Object.keys(actual[i]),Object.keys(expected[i]),name+' warmup '+i);
   for(const key of Object.keys(expected[i]))assert.ok(Math.abs(actual[i][key]-expected[i][key])<=1e-8+1e-7*Math.abs(expected[i][key]),name+' '+key+' '+i);
  }
 }
});

test('second batch matches independent pandas-ta-classic and NumPy fixtures on 500 bars',async()=>{
 const {readFileSync}=await import('node:fs'),{gunzipSync}=await import('node:zlib');
 const fixture=JSON.parse(gunzipSync(readFileSync(new URL('./fixtures/math-reference.json.gz',import.meta.url))));
 assert.equal(Object.keys(fixture.expected).length,30);
 for(const [name,expected] of Object.entries(fixture.expected)){
  const actual=calculateIndicator(fixture.rows,name,undefined,ms);
  assert.equal(actual.length,expected.length,name);
  for(let i=0;i<actual.length;i++){
   assert.deepEqual(Object.keys(actual[i]).sort(),Object.keys(expected[i]).sort(),name+' warmup '+i);
   for(const key of Object.keys(expected[i]))assert.ok(Math.abs(actual[i][key]-expected[i][key])<=1e-8+1e-7*Math.abs(expected[i][key]),name+' '+key+' '+i);
  }
 }
});

test('third and fourth batch independent numerical references on 500 bars',async()=>{
 const {readFileSync}=await import('node:fs'),{gunzipSync}=await import('node:zlib');
 const fixture=JSON.parse(gunzipSync(readFileSync(new URL('./fixtures/final-indicator-reference.json.gz',import.meta.url))));
 assert.equal(Object.keys(fixture.expected).length,95);
 for(const [name,expected] of Object.entries(fixture.expected)){
  const actual=calculateIndicator(fixture.rows,name,undefined,ms);
  assert.equal(actual.length,expected.length,name);
  for(let i=0;i<actual.length;i++){
   assert.deepEqual(Object.keys(actual[i]).sort(),Object.keys(expected[i]).sort(),name+' warmup '+i);
   for(const key of Object.keys(expected[i]))assert.ok(Math.abs(actual[i][key]-expected[i][key])<=1e-8+1e-7*Math.abs(expected[i][key]),name+' '+key+' '+i);
  }
 }
});
