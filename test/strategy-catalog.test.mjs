import test from 'node:test';import assert from 'node:assert/strict';import {createSnapshot,runBacktest} from '../public/research.mjs';
const ms=60000;
const settings={fast:1,slow:2,feeBps:0,slippageBps:0,stopPct:0,targetPct:0,ambiguity:'reject'};
async function snapshot(prices){return createSnapshot({coin:'BTC',period:'1m'},prices.map((close,i)=>({timestamp:i*ms,open:close,high:close,low:close,close,volume:1})),{source:'file',capturedAt:prices.length*ms})}
test('legacy SMA remains default, EMA strategy uses next open',async()=>{const s=await snapshot([10,9,10,12,9,7]);assert.deepEqual(runBacktest(s,settings),runBacktest(s,{...settings,strategy:'SMA'}));const r=runBacktest(s,{...settings,strategy:'EMA'});assert.equal(r.trades[0].entryTime,3*ms);assert.equal(r.trades[0].exitTime,5*ms)});
test('Donchian compares only prior channel and fills next open',async()=>{const r=runBacktest(await snapshot([10,11,12,13,8,7]),{...settings,strategy:'DONCHIAN'});assert.equal(r.trades[0].entryTime,3*ms);assert.equal(r.trades[0].exitTime,5*ms)});
test('RSI crossing causal, never fills signal candle or missing next bar',async()=>{const prices=[10,9,8,10,12,13,10,9];const r=runBacktest(await snapshot(prices),{...settings,strategy:'RSI'});assert.equal(r.trades[0].entryTime,4*ms);assert.equal(r.trades[0].exitTime,7*ms);const p=runBacktest(await snapshot(prices.slice(0,4)),{...settings,strategy:'RSI'});assert.equal(p.pendingAtEnd,'entry');assert.equal(p.openPosition,null)});
test('unknown strategy refused',async()=>assert.throws(()=>runBacktest({}, {...settings,strategy:'other'}),/无效/));
