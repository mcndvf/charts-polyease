import test from 'node:test';import assert from 'node:assert/strict';import {footprint} from '../public/pro/market.mjs';
const t=(time,tid,price,size,side)=>({coin:'BTC',time,tid,price,size,side});
test('footprint separates buy sell and unknown, deduplicates and marks empty buckets',()=>{
 const r=footprint([t(1000,1,100,2,'B'),t(1000,1,100,2,'B'),t(2000,2,100,1,'A'),t(4000,3,101,3,null)],1000,4);
 assert.deepEqual(r.frames.map(f=>f.count),[1,1,0,1]);assert.deepEqual(r.cvd.map(f=>f.value),[2,1,null,1]);
 assert.equal(r.frames[3].unknown,3);assert.equal(r.levels.flatMap(l=>l.cells).reduce((n,c)=>n+c.buy+c.sell+c.unknown,0),6);
});
test('bounded recent window excludes earlier records',()=>{const r=footprint([t(1000,1,100,2,'B'),t(10000,2,102,1,'A')],1000,3);assert.equal(r.frames.reduce((n,f)=>n+f.count,0),1);assert.equal(r.cvd.at(-1).value,-1)});
