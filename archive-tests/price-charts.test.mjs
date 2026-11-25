import test from 'node:test';import assert from 'node:assert/strict';import {priceCharts,observedNextTrade} from '../public/archive/price-charts.mjs';
const make=prices=>({records:prices.map((price,i)=>({kind:'trade',received:i,data:{price,time:i,tid:i}}))});
test('observed charts preserve receipt order, explicit box geometry and prefix causality',()=>{
 const p=make([10,11,13,12,9,8,12,14,10]);
 assert.equal(priceCharts(p).length,9);
 assert.deepEqual(priceCharts(p,{mode:'renko',box:2}).slice(0,3).map(r=>[r.open,r.close]),[[10,12],[12,10],[10,8]]);
 assert.deepEqual(priceCharts(p,{mode:'range',box:3}).map(r=>[r.open,r.close]),[[10,13],[13,9],[9,12],[12,10]]);
 for(const mode of ['tick','renko','range','kagi','pnf']){
  const all=priceCharts(p,{mode,box:1,reversal:2});
  for(let n=1;n<=p.records.length;n++){const prefix=priceCharts({...p,records:p.records.slice(0,n)},{mode,box:1,reversal:2});assert.deepEqual(prefix,all.slice(0,prefix.length))}
 }
});
test('tick replay never fills signal record, marks pending and charges both sides',()=>{
 const p=make([9,10,12,9,8,11]);const r=observedNextTrade(p,{threshold:10,quantity:2,feeBps:10});
 assert.deepEqual(r.fills.map(f=>[f.i,f.side,f.price]),[[2,'buy',12],[4,'sell',8]]);
 assert.ok(Math.abs(r.realizedPnl-(-8.04))<1e-9);assert.equal(r.pending,'buy');
});
