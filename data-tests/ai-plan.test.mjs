import test from 'node:test';import assert from 'node:assert/strict';import {createPlanner} from '../services/data/ai-plan.mjs';import {calculate} from '../public/ai/engine.mjs';
test('only bounded model plan accepted, never model financial values',async()=>{const p=createPlanner({enabled:true,fetcher:async(u,o)=>{assert.equal(u,'http://127.0.0.1:8794/v1/chat/completions');assert.equal(JSON.parse(o.body).max_tokens,32);return Response.json({choices:[{message:{content:'{"op":"range"}'}}]})}});assert.equal((await p('highest and lowest')).op,'range');const bad=createPlanner({enabled:true,fetcher:async()=>Response.json({choices:[{message:{content:'{"op":"latest","value":999}'}}]})});await assert.rejects(bad('rate'),/invalid_plan/);await assert.rejects(p('x'.repeat(201)),/invalid_question/)});
test('single concurrent inference rejects excess load',async()=>{let done;const p=createPlanner({enabled:true,fetcher:()=>new Promise(r=>done=r)});const first=p('rate');await assert.rejects(p('change'),/ai_busy/);done(Response.json({choices:[{message:{content:'{"op":"latest"}'}}]}));assert.equal((await first).op,'latest')});
test('confirmed plan calculation uses actual observations and explicit window',()=>{const r=[{date:'2025-01-01',value:1,rawValue:'1.0'},{date:'2025-01-02',value:2,rawValue:'2.0'},{date:'2025-01-03',value:3,rawValue:'3.0'}];assert.equal(calculate(r,'latest',2).value,'3.0');assert.equal(calculate(r,'change',2).percent,50);assert.equal(calculate(r,'range',2).min,'2.0');assert.throws(()=>calculate(r,'unknown',2))});


test('deterministic routing remains available during inference and uses its separate budget',async()=>{
 let resolve;const p=createPlanner({enabled:true,fetcher:()=>new Promise(r=>resolve=r)});
 const first=p('rate');
 assert.equal((await p('rank assets')).op,'screen');
 for(let i=0;i<30;i++)assert.equal((await p('backtest')).op,'backtest');
 resolve(Response.json({choices:[{message:{content:'{"op":"latest"}'}}]}));assert.equal((await first).op,'latest')
});
