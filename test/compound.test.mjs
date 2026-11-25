import test from 'node:test';import assert from 'node:assert/strict';
import {createSnapshot,screenCombined} from '../public/research.mjs';
import {openStore,addRule,processSeries} from '../services/alerts/store.mjs';
import {verifyEvidence} from '../public/alerts/evidence.mjs';
import {calculateIndicator,INDICATOR_VERSION} from '../public/indicators.mjs';
const m=60000,rows=[10,11,12,13,9,14].map((c,i)=>({timestamp:i*m,closeTime:(i+1)*m-1,open:c,high:c+1,low:c-1,close:c,volume:1}));
const primary={indicator:'close',field:'close',params:[],op:'gte',threshold:12,direction:'desc'},extra={indicator:'RSI',params:[2],field:'p0',op:'gte',threshold:80};
test('compound screen all/any preserves missing and primary sort',async()=>{
 const s=await createSnapshot({coin:'BTC',period:'1m'},rows,{capturedAt:6*m,source:'file'});
 const short=await createSnapshot({coin:'ETH',period:'1m'},rows.slice(3,4),{capturedAt:6*m,source:'file'});
 assert.equal(screenCombined([s,short],primary,[extra],'all').matches.length,0);
 const any=screenCombined([s,short],primary,[extra],'any');assert.equal(any.matches.length,2);assert.equal(any.coverage[1].missing,1);
 assert.throws(()=>screenCombined([s],{...primary,op:'all'},[extra],'any'));
});
test('compound closed bar alerts deduplicate and verify every condition, missing never becomes true',async()=>{
 const db=openStore(':memory:');try{
  const a=addRule(db,{coin:'BTC',period:'1m',...primary,extraConditions:[extra],combine:'all'},1);
  const b=addRule(db,{coin:'BTC',period:'1m',...primary,extraConditions:[extra],combine:'any'},1);
  const input={coin:'BTC',period:'1m',rows,interval:m,now:6*m,engineVersion:INDICATOR_VERSION,calculate:calculateIndicator};
  const out=processSeries(db,input);assert.equal(out.filter(e=>e.id.startsWith(a.id)).length,2);assert.equal(out.filter(e=>e.id.startsWith(b.id)).length,3);assert.equal(processSeries(db,input).length,0);
  for(const e of out){assert.equal((await verifyEvidence(e)).verified,true);const copy=structuredClone(e);copy.evidence.conditionResults[1].value=999;await assert.rejects(verifyEvidence(copy))}
 }finally{db.close()}
});
