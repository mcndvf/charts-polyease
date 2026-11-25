import test from 'node:test';import assert from 'node:assert/strict';
import {calculateIndicator as calc,INDICATOR_VERSION,indicatorFields,indicatorDefinitions} from '../public/indicators.mjs';
import {createSnapshot,replaySeries,screenByIndicator} from '../public/research.mjs';
import {openStore,addRule,processSeries} from '../services/alerts/store.mjs';
import {verifyEvidence} from '../public/alerts/evidence.mjs';
const ms=60000,rows=[10,12,14,16,18,20].map((c,i)=>({timestamp:i*ms,closeTime:(i+1)*ms-1,open:c,high:c+1,low:c-1,close:c,volume:1}));
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8*Math.max(1,Math.abs(b)),a+' != '+b)
test('six design indicators match explicit arithmetic and warmup',()=>{
 const h=calc(rows,'HMA',[4],ms);assert.equal(h[3].p0,undefined);near(h[4].p0,18);
 const k=calc(rows,'KELTNER',[2,2,2],ms);near(k[1].middle,11);near(k[1].upper,16);near(k[2].upper,18.5);
 const st=calc(rows,'SUPERTREND',[2,1],ms);assert.equal(st[0].supertrend,undefined);near(st[1].supertrend,14.5);assert.equal(st[1].direction,-1);near(st[3].supertrend,13.125);assert.equal(st[3].direction,1);
 const ich=calc(rows,'ICHIMOKU',[2,3,4,2],ms);assert.equal(ich[3].cloudA,undefined);near(ich[4].cloudA,12.5);near(ich[5].cloudB,13);
 assert.equal(calc(rows,'MFI',[2],ms)[1].p0,undefined);near(calc(rows,'MFI',[2],ms)[2].p0,100);
 const r=[rows[0],rows[1],{...rows[2],open:10,high:11,low:9,close:10}];near(calc(r,'MFI',[2],ms)[2].p0,100*12/22);
 const adx=calc(rows,'ADX',[2,2],ms);assert.equal(adx[2].adx,undefined);near(adx[3].adx,100);near(adx[2].pdi,200/3)
});
test('new indicators are causal, reset gaps and use shared screen/replay/alert evidence',async()=>{
 const input=Array.from({length:160},(_,i)=>{const c=100+Math.sin(i/3)*5+i*.1,t=(i+(i>=80?1:0))*ms;return{timestamp:t,closeTime:t+ms-1,open:c,high:c+1,low:c-1,close:c,volume:i+1}});
 const s=await createSnapshot({coin:'BTC',period:'1m'},input,{source:'file',capturedAt:162*ms});
 const replay=replaySeries(s);
 for(const n of ['HMA','SUPERTREND','ICHIMOKU','KELTNER','MFI','ADX']){
  const all=calc(input,n,undefined,ms);assert.deepEqual(all.slice(80),calc(input.slice(80),n,undefined,ms),n);
  for(let i=1;i<=input.length;i++)assert.deepEqual(calc(input.slice(0,i),n,undefined,ms).at(-1),all[i-1],n);
  assert.deepEqual(replay[n],all,n);
  const field=indicatorFields(n)[0],opts={indicator:n,params:indicatorDefinitions[n].params,field,op:'gte',threshold:-1e9,direction:'desc'};
  near(screenByIndicator([s],opts).matches[0].value,all.at(-1)[field]);
  const db=openStore(':memory:');try{addRule(db,{coin:'BTC',period:'1m',...opts},1);const events=processSeries(db,{coin:'BTC',period:'1m',rows:input,interval:ms,now:162*ms,engineVersion:INDICATOR_VERSION,calculate:calc});assert.ok(events.length);assert.equal((await verifyEvidence(events.at(-1))).verified,true)}finally{db.close()}
 }
});
