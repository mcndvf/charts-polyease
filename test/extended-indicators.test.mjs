import test from 'node:test'
import assert from 'node:assert/strict'
import {calculateIndicator as calc,indicatorDefinitions,registerSharedIndicators,chartIndicator} from '../public/indicators.mjs'
const ms=60000
const rows=[10,12,14,10].map((close,i)=>({timestamp:i*ms,open:close,high:close+1,low:close-1,close,volume:i+1}))
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-9, a+' != '+b)
test('WMA and ROC hand calculated',()=>{near(calc(rows,'WMA',[3],ms)[2].p0,76/6);near(calc(rows,'ROC',[2],ms)[2].p0,40)})
test('population Bollinger and Donchian preserve bounds',()=>{const b=calc(rows,'BOLL',[3,2],ms)[2];near(b.middle,12);near(b.upper,12+2*Math.sqrt(8/3));near(b.lower,12-2*Math.sqrt(8/3));assert.deepEqual(calc(rows,'DONCHIAN',[3],ms)[2],{upper:15,lower:9,middle:12})})
test('CCI stochastic and OBV match manually calculated examples',()=>{near(calc(rows,'CCI',[3],ms)[2].p0,100);near(calc(rows,'STOCH',[3,1,1],ms)[2].k,100*5/6);assert.deepEqual(calc(rows,'OBV',[],ms).map(r=>r.p0),[0,2,5,1])})
test('UTC day VWAP weighted by volume and resets at gaps',()=>{near(calc(rows,'VWAP',[],ms)[1].p0,34/3);const r=rows.map(x=>({...x}));r[2].timestamp+=ms;r[3].timestamp+=ms;assert.equal(calc(r,'VWAP',[],ms)[2].p0,14)})
test('all shared indicators registered, causal and identical to chart calculations',()=>{const m=new Map();registerSharedIndicators({registerIndicator:x=>m.set(x.name,x)});for(const name of Object.keys(indicatorDefinitions)){const spec=chartIndicator({name,interval:ms});const a=calc(rows,name,undefined,ms);for(let i=1;i<=rows.length;i++)assert.deepEqual(m.get(spec.name).calc(rows.slice(0,i),spec).at(-1),a[i-1])}})
