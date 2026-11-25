import test from 'node:test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';import {importAlpha,alphaResearch} from '../public/alpha/engine.mjs';
const capture=Date.parse('2025-01-02T00:00:00Z'),row={id:'a'.repeat(64),observed_at:'2025-01-01T00:00:00Z',chain:'eth',true_alpha_score:70,trap_flag:false,exit_trap_flag:null};
const p={schema:'charts.alpha.observations.v1',score_field:'true_alpha_score',captured_at:new Date(capture).toISOString(),historical_availability_verified:false,model_version:null,source_sha256:'b'.repeat(64),invalid_records:0,missing_score_records:1,trailing_bytes_excluded:0,rows:[row]};
const wrap=p=>{const payload_json=JSON.stringify(p);return JSON.stringify({payload_json,sha256:createHash('sha256').update(payload_json).digest('hex')})};
test('Alpha remains separate, capture time enforced, unknown return and trap preserved',async()=>{
 const b=await importAlpha(wrap(p)),r=alphaResearch(b,{asOfMs:capture,minScore:60});assert.equal(r.matched,1);assert.equal(r.mean,70);assert.equal(r.missingExitTrap,1);assert.equal(r.returnInference,'insufficient_data');assert.throws(()=>alphaResearch(b,{asOfMs:capture-1}));assert.equal(alphaResearch(b,{asOfMs:capture,minScore:71}).matched,0);
 await assert.rejects(importAlpha(wrap({...p,rows:[{...row,stability_score:100}]})));await assert.rejects(importAlpha(wrap({...p,rows:[row,row]})));await assert.rejects(importAlpha(wrap(p).replace('70','71')),/摘要/);
});
