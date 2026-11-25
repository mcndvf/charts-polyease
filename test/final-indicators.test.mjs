import test from 'node:test';import assert from 'node:assert/strict';
import {calculateIndicator as calc,INDICATOR_VERSION} from '../public/indicators.mjs';
import {createSnapshot,replaySeries,screenByIndicator} from '../public/research.mjs';
import {normalizeCandle,validBar} from '../public/market.mjs';
import {openStore,addRule,processSeries} from '../services/alerts/store.mjs';
import {verifyEvidence} from '../public/alerts/evidence.mjs';
const ms=60000, rows=[10,12,14,10].map((c,i)=>({timestamp:i*ms,closeTime:(i+1)*ms-1,open:c,high:c+1,low:c-1,close:c,volume:i+1,turnover:c*(i+1)}))
const near=(a,b)=>assert.ok(Math.abs(a-b)<=1e-8*Math.max(1,Math.abs(b)),a+' != '+b)
test('legacy PVT CR EMV exact formula, warmup, lag and inert parameter',()=>{
 const p=calc(rows,'PVT',[],ms);near(p[1].pvt,2/20);near(p[2].pvt,2/20+2/36);near(p[3].pvt,2/20+2/36-4/56)
 const c=calc(rows,'CR',[2,1,1,1,1],ms);assert.equal(c[0].cr,undefined);assert.equal(c[1].cr,0);assert.equal(c[2].cr,0);assert.equal(c[3].cr,0);assert.equal(c[3].ma1,c[1].cr)
 const e=calc(rows,'EMV',[2,9],ms);assert.equal(e[0].emv,undefined);near(e[1].emv,2e8);near(e[2].emv,4e8/3);near(e[2].maEmv,(2e8+4e8/3)/2)
 assert.deepEqual(e,calc(rows,'EMV',[2,99],ms))
})
test('AVP actual turnover only, missing resets, zero volume never creates price',()=>{
 const v=calc(rows,'AVP',[],ms);near(v[1].avp,34/3);near(v[2].avp,76/6)
 const partial=rows.map(r=>({...r}));delete partial[1].turnover;
 assert.equal(calc(partial,'AVP',[],ms)[1].avp,undefined);assert.equal(calc(partial,'AVP',[],ms)[2].avp,14)
 assert.equal(calc([{...rows[0],turnover:0,volume:0}],'AVP',[],ms)[0].avp,undefined)
 assert.equal(validBar({...rows[0],turnover:-1}),false);assert.equal(validBar({...rows[0],volume:0,turnover:1}),false)
 const raw={s:'BTC',i:'1m',t:0,T:ms-1,o:'10',h:'11',l:'9',c:'10',v:'1'};
 assert.equal(normalizeCandle(raw,{coin:'BTC',period:'1m'}).turnover,undefined)
})
test('AVP preserves input in frozen snapshot, filter, and alert evidence; no missing-data triggers',async()=>{
 const s=await createSnapshot({coin:'BTC',period:'1m'},rows,{source:'file',capturedAt:4*ms});
 assert.equal(s.rows[1].turnover,24);near(replaySeries(s).AVP[1].avp,34/3)
 const opts={indicator:'AVP',params:[],field:'avp',op:'gte',threshold:0}
 const missing=rows.map(({turnover,...r})=>r)
 const no=await createSnapshot({coin:'BTC',period:'1m'},missing,{source:'file',capturedAt:4*ms})
 assert.equal(screenByIndicator([s,no],opts).missing,1);assert.equal(screenByIndicator([s,no],opts).matches.length,1);assert.notEqual(s.id,no.id)
 for(const [input,expected] of [[rows,4],[missing,0]]){
  const db=openStore(':memory:');try{addRule(db,{coin:'BTC',period:'1m',...opts},1)
  const events=processSeries(db,{coin:'BTC',period:'1m',rows:input,interval:ms,now:4*ms,engineVersion:INDICATOR_VERSION,calculate:calc})
  assert.equal(events.length,expected)
  for(const e of events)assert.equal((await verifyEvidence(e)).verified,true)
  }finally{db.close()}
 }
})
test('four migrated indicators remain causal and reset at gaps',()=>{
 const input=Array.from({length:160},(_,i)=>{const c=100+Math.sin(i/3)*5+i*.1;return{timestamp:i*ms+(i>=80?ms:0),open:c,close:c,high:c+1,low:c-1,volume:i+1,turnover:c*(i+1)}})
 for(const n of ['AVP','PVT','CR','EMV']){
  const all=calc(input,n,undefined,ms)
  assert.deepEqual(all.slice(80),calc(input.slice(80),n,undefined,ms),n)
  for(let i=1;i<=input.length;i++)assert.deepEqual(calc(input.slice(0,i),n,undefined,ms).at(-1),all[i-1],n)
 }
})
