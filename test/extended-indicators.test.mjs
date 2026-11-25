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

test('AO BIAS BBI MTM PSY and WR match explicit hand calculations',()=>{
 const r=rows
 near(calc(r,'AO',[2,3],ms)[2].ao,1)
 near(calc(r,'BIAS',[3],ms)[2].p0,100/6)
 near(calc(r,'BBI',[1,2,3,4],ms)[3].bbi,(10+12+12+11.5)/4)
 assert.equal(calc(r,'MTM',[2,2],ms)[2].mtm,4)
 assert.equal(calc(r,'MTM',[2,2],ms)[3].maMtm,1)
 near(calc(r,'PSY',[2,2],ms)[2].psy,100)
 near(calc(r,'PSY',[2,2],ms)[2].maPsy,75)
 near(calc(r,'WR',[3],ms)[2].p0,-100/6)
})
test('six migrated indicators reset at gaps rather than bridging missing bars',()=>{
 const input=Array.from({length:100},(_,i)=>({timestamp:i*ms+(i>=50?ms:0),open:100+i,close:100+i,high:101+i,low:99+i,volume:1}))
 for(const name of ['AO','BIAS','BBI','MTM','PSY','WR']){
  const a=calc(input,name,undefined,ms)
  assert.deepEqual(a.slice(50),calc(input.slice(50),name,undefined,ms),name)
 }
})

test('DMA and TRIX seed and gap behavior match explicit calculation',()=>{
 near(calc(rows,'DMA',[1,2,2],ms)[2].dma,1)
 near(calc(rows,'DMA',[1,2,2],ms)[2].ama,1)
 near(calc(rows,'DMA',[1,2,2],ms)[3].ama,-0.5)
 const r=calc(rows,'TRIX',[1,2],ms)
 assert.equal(r[0].trix,0);near(r[1].trix,20);near(r[1].maTrix,10)
 const gap=rows.map((r,i)=>({...r,timestamp:r.timestamp+(i>=2?ms:0)}))
 for(const n of ['DMA','TRIX'])assert.deepEqual(calc(gap,n,[...indicatorDefinitions[n].params],ms).slice(2),calc(gap.slice(2),n,[...indicatorDefinitions[n].params],ms))
})

test('BRAR DMI KDJ VR SAR hand-calculated chart conventions',()=>{
 const r=rows
 const b=calc(r,'BRAR',[2],ms)[1];near(b.ar,100);near(b.br,0);near(calc(r,'BRAR',[2],ms)[2].br,-300)
 const d=calc(r,'DMI',[2,2],ms);near(d[1].pdi,40);near(d[1].mdi,0);near(d[2].adx,100);near(d[3].adxr,(d[2].adx+d[3].adx)/2)
 const k=calc(r,'KDJ',[2,3,3],ms)[1];near(k.k,175/3);near(k.d,(100+175/3)/3);near(k.j,3*k.k-2*k.d)
 const v=calc(r,'VR',[2,2],ms);near(v[1].vr,500);near(v[2].vr,0);near(v[2].maVr,250)
 const s=calc(r,'SAR',[2,2,20],ms);near(s[0].sar,9);near(s[1].sar,9);near(s[2].sar,9.24)
})
test('remaining migrated indicators reset at gaps and preserve all prefixes',()=>{
 const input=Array.from({length:100},(_,i)=>{const c=100+Math.sin(i/3)*5+i*.1;return{timestamp:i*ms+(i>=50?ms:0),open:c,close:c,high:c+1,low:c-1,volume:i+1}})
 for(const n of ['BRAR','DMI','KDJ','VR','SAR']){
  const all=calc(input,n,undefined,ms)
  assert.deepEqual(all.slice(50),calc(input.slice(50),n,undefined,ms),n)
  for(let i=1;i<=input.length;i++)assert.deepEqual(calc(input.slice(0,i),n,undefined,ms).at(-1),all[i-1],n)
 }
 assert.throws(()=>calc(rows,'SAR',[2,2,101],ms))
})
