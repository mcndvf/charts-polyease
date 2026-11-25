import test from 'node:test';import assert from 'node:assert/strict';import {loadStudy,runStudy} from '../public/ai/study.mjs';import {fixture} from '../public/portfolio/fixture.mjs';
test('local AI workflow shares exact frozen inputs, separate descriptive screening and OOS research',async()=>{
 const raw=JSON.stringify(fixture),now=Date.now(),s=await loadStudy(raw,now);
 const screen=runStudy(s,'screen',{indicator:'RSI',params:[14],field:'p0',op:'all',direction:'desc'});
 assert.equal(screen.result.total,s.snapshots.length);assert.equal(screen.availableFromMs,now);assert.equal(screen.rawSha256.length,64);
 const back=runStudy(s,'backtest',{strategyFamily:'ALL',capital:10000,trainBars:72,testBars:24,feeBps:10,slippageBps:5,stopPct:0,targetPct:0,ambiguity:'reject'});
 assert.equal(back.rawSha256,screen.rawSha256);assert.deepEqual(back.inputs,screen.inputs);assert.ok(back.result.folds.length>0);assert.deepEqual(back,runStudy(s,'backtest',back.settings));assert.throws(()=>runStudy(s,'trade',{}));
});
test('explicit study routing distinguishes backtests from screens, mixed request requires manual choice',async()=>{
 const {createPlanner}=await import('../services/data/ai-plan.mjs');
 const planner=createPlanner({enabled:true,fetcher:async()=>{throw Error('explicit task must not require model')}});
 for(const [question,op] of [['样本外回测','backtest'],['按 RSI 筛选资产','screen'],['筛选并回测','unknown'],['walk-forward test','backtest'],['rank assets','screen']]){
  const r=await planner(question);assert.equal(r.op,op);assert.equal(r.requiresConfirmation,true);assert.equal(r.planner,'explicit-task-router');
 }
});
