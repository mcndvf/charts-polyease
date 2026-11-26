import assert from 'node:assert/strict'
import test from 'node:test'
import { runWalkForward, WARMUP_BARS } from '../public/portfolio/backtest.mjs'
import { fixture } from '../public/portfolio/fixture.mjs'
import { alignHistory, importHistory } from '../public/portfolio/history.mjs'

const hour = 3_600_000
const first = Date.UTC(2025, 0, 1)
const at = index => first + index * hour
const settings = {
  capital: 1000, trainBars: 6, testBars: 4,
  feeBps: 0, slippageBps: 0, stopPct: 0, targetPct: 0, ambiguity: 'reject',
}
const testStart = WARMUP_BARS + settings.trainBars

function makeBars(length, changes = {}) {
  return Array.from({ length }, (_, i) => {
    const { open = 10, close = 10, ...rest } = changes[i] ?? {}
    return {
      timestamp: at(i), open, close, low: Math.min(open, close),
      high: Math.max(open, close), volume: 1, ...rest,
    }
  })
}

function inputs(a, b) {
  return {
    capturedAt: at(Math.max(a.length, b.length)),
    assets: [{ coin: 'A', period: '1h', rows: a }, { coin: 'B', period: '1h', rows: b }],
  }
}

async function history(a, b = makeBars(a.length)) {
  return alignHistory(await importHistory(inputs(a, b)))
}

function closeTo(actual, expected) {
  assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} differs from ${expected}`)
}

test('sleeves start equally funded and next-open fills pay costs without borrowing', async () => {
  const bars = makeBars(testStart + 4, {
    [testStart]: { close: 13 },
    [testStart + 1]: { open: 20, close: 13 },
    [testStart + 2]: { close: 1 },
    [testStart + 3]: { open: 18, close: 18 },
  })
  const result = runWalkForward(await history(bars), { ...settings, feeBps: 100, slippageBps: 200 })
  const { strategy, benchmark } = result.folds[0]
  const [a, b] = strategy.assets
  const [trade] = a.trades
  const quantity = 500 / (1.01 * 20 * 1.02)
  const proceeds = quantity * 18 * 0.98 * 0.99
  assert.equal(result.allocation, 500)
  assert.equal(a.trades.length, 1)
  assert.equal(trade.entryTime, at(testStart + 1))
  assert.equal(trade.exitTime, at(testStart + 3))
  assert.equal(trade.reason, 'cross')
  assert.equal(trade.entry, 20 * 1.02)
  closeTo(trade.quantity, quantity)
  closeTo(trade.entry * trade.quantity + trade.entryFee, 500)
  closeTo(trade.net, proceeds - 500)
  closeTo(a.endingCash, proceeds)
  assert.equal(strategy.equity[0], 1000)
  assert.equal(b.endingCash, 500)
  assert.equal(b.trades.length, 0)
  closeTo(strategy.equity[1], 500 + quantity * 13)
  closeTo(strategy.endingEquity, 500 + proceeds)
  closeTo(strategy.maxDrawdown, 1 - (500 + quantity) / 1000)
  assert.equal(benchmark.assets[0].openPosition.entryTime, at(testStart))
  assert.equal(benchmark.assets[0].endingCash, 0)
  closeTo(benchmark.endingEquity, 500 * (18 + 10) / (10 * 1.02 * 1.01))
})

test('each parameter selection is independent of its test and later bars', async () => {
  const count = testStart + 9
  const earlier = { [testStart]: { close: 11 }, [testStart + 1]: { close: 12 } }
  const changedTest = { ...earlier, [testStart]: { close: 200 } }
  const changedFuture = { ...earlier, [testStart + 4]: { close: 300 } }
  const [base, inTest, future] = await Promise.all(
    [earlier, changedTest, changedFuture].map(async changes =>
      runWalkForward(await history(makeBars(count, changes)), settings)),
  )
  assert.equal(base.folds.length, 2)
  assert.equal(base.unusedTailBars, 1)
  assert.deepEqual(base.selections[0], inTest.selections[0])
  assert.deepEqual(base.selections[0], future.selections[0])
  assert.deepEqual(base.selections[1], future.selections[1])
  assert.notDeepEqual(base.folds[0].strategy, inTest.folds[0].strategy)
  assert.deepEqual(base.folds[0], future.folds[0])
  assert.equal(base.selections[0].train.lastClose + 1, base.folds[0].test.firstOpen)
  assert.equal(base.folds[0].test.lastClose + 1, base.folds[1].test.firstOpen)
  closeTo(base.oos.strategyMeanReturn, base.folds.reduce((sum, fold) => sum + fold.strategy.totalReturn / 2, 0))
})

test('warm-up and final-window signals place no trades across window boundaries', async () => {
  const data = await history(makeBars(testStart + 8, {
    [WARMUP_BARS - 1]: { close: 11 },
    [testStart - 1]: { close: 16 },
  }))
  const result = runWalkForward(data, settings)
  assert.deepEqual(result.selections[0].parameters, [3, 8])
  assert.deepEqual(result.selections[0].scores.map(score => score.totalReturn), [0, 0, 0])
  assert.equal(result.folds[0].strategy.endingEquity, 1000)
  assert.equal(result.folds[0].strategy.assets[0].openPosition, null)

  const lastSignal = await history(makeBars(testStart + 8, {
    [testStart + 3]: { close: 20 },
  }))
  const withSignal = runWalkForward(lastSignal, settings)
  assert.equal(withSignal.folds[0].strategy.assets[0].pendingAtEnd, 'buy')
  assert.equal(withSignal.folds[0].strategy.assets[0].openPosition, null)
  assert.equal(withSignal.folds[1].strategy.endingEquity, 1000)
  assert.equal(withSignal.folds[1].strategy.assets[0].openPosition, null)
})

test('same-bar exit ambiguity is explicit, and a gap beyond a stop fills at the open', async () => {
  const bars = makeBars(testStart + 4, {
    [testStart]: { close: 13 },
    [testStart + 1]: { low: 5, high: 15 },
  })
  const data = await history(bars)
  const exits = { ...settings, stopPct: 10, targetPct: 10 }
  assert.throws(() => runWalkForward(data, exits), /Both exits touched/)
  for (const [ambiguity, price] of [['stop-first', 9], ['target-first', 11]]) {
    const [asset] = runWalkForward(data, { ...exits, ambiguity }).folds[0].strategy.assets
    assert.equal(asset.ambiguousBars, 1)
    assert.equal(asset.trades[0].entryTime, asset.trades[0].exitTime)
    assert.equal(asset.trades[0].reason, ambiguity)
    closeTo(asset.trades[0].exit, price)
  }
  bars[testStart + 1] = { ...bars[testStart + 1], low: 10, high: 10 }
  bars[testStart + 2] = { ...bars[testStart + 2], open: 7, low: 7, high: 15 }
  const gap = runWalkForward(await history(bars), exits).folds[0].strategy.assets[0]
  assert.equal(gap.ambiguousBars, 0)
  assert.equal(gap.trades[0].reason, 'stop-open')
  assert.equal(gap.trades[0].exit, 7)
})

test('snapshot finality, alignment and identity use the common completed history', async () => {
  const assetA = makeBars(5)
  const assetB = makeBars(5).slice(1)
  const bundle = { ...inputs(assetA, assetB), capturedAt: at(4) }
  const snapshots = await importHistory(bundle)
  assert.equal(snapshots[0].metadata.excludedOpenBars, 1)
  assert.equal(snapshots[1].metadata.excludedOpenBars, 1)
  assert.equal(snapshots[0].id, (await importHistory(bundle))[0].id)
  const alignment = alignHistory(snapshots)
  assert.equal(alignment.length, 3)
  assert.deepEqual(alignment.assets[0].rows.map(row => row.timestamp), [at(1), at(2), at(3)])
  assert.throws(() => runWalkForward(alignment, settings), /Provide at least/)
  const gap = await importHistory(inputs(assetA, assetB.filter(row => row.timestamp !== at(2))))
  assert.throws(() => alignHistory(gap), /gaps/)
  const shifted = await importHistory(inputs(assetA, assetB.map(row => ({ ...row, timestamp: row.timestamp + 1 }))))
  assert.throws(() => alignHistory(shifted), /opens must align/)
  await assert.rejects(importHistory({ ...bundle, capturedAt: at(3) }), /A:/)
})

test('the fixture produces reproducible, nontrivial selections across bounded folds', async () => {
  const data = alignHistory(await importHistory(fixture))
  const inputs = { ...settings, trainBars: 72, testBars: 24 }
  const run = runWalkForward(data, inputs)
  assert.equal(run.folds.length, 5)
  assert.ok(new Set(run.selections.map(({ parameters }) => parameters.join('/'))).size > 1)
  assert.deepEqual(run, runWalkForward(data, inputs))
  assert.throws(() => runWalkForward(data, { ...inputs, testBars: 2 }), /20 folds/)
})

test('all four families compete on training data only, all candidate scores auditable',async()=>{
 const data=alignHistory(await importHistory(fixture));
 const options={...settings,trainBars:72,testBars:24,strategyFamily:'ALL'};
 const r=runWalkForward(data,options);
 assert.equal(r.folds.length,5);
 for(const s of r.selections){
  assert.equal(s.scores.length,12);
  assert.equal(new Set(s.scores.map(x=>x.strategy)).size,4);
  assert.equal(s.scores.find(x=>x.strategy===s.strategy&&x.parameters===s.parameters).totalReturn,Math.max(...s.scores.map(x=>x.totalReturn)));
 }
 const changed={...data,assets:data.assets.map(a=>({...a,rows:a.rows.map((x,i)=>i>=WARMUP_BARS+72?{...x,open:x.open*2,high:x.high*2,low:x.low*2,close:x.close*2}:x)}))};
 assert.deepEqual(r.selections[0],runWalkForward(changed,options).selections[0]);
});
test('explicit strategy modes retain equal cash sleeves, default remains SMA',async()=>{
 const data=alignHistory(await importHistory(fixture)),o={...settings,trainBars:72,testBars:24};
 assert.deepEqual(runWalkForward(data,o),runWalkForward(data,{...o,strategyFamily:'SMA'}));
 for(const strategyFamily of ['EMA','RSI','DONCHIAN']){
  const r=runWalkForward(data,{...o,strategyFamily});
  assert.ok(r.selections.every(x=>x.strategy===strategyFamily&&x.scores.length===3));
  assert.ok(r.folds.every(x=>x.strategy.assets.every(y=>y.endingCash>=0&&y.trades.every(t=>t.exitTime>t.entryTime))));
 }
});

test('explicit hourly funding settles only previously held positions, hashes source, and rejects gaps',async()=>{
 const bars=makeBars(testStart+4),bundle=inputs(bars,bars);
 for(const [i,a] of bundle.assets.entries())a.funding=a.rows.map(r=>({timestamp:r.timestamp,rate:i===0?.01:-.005,markPrice:10}));
 const h=alignHistory(await importHistory(bundle)),r=runWalkForward(h,{...settings,fundingMode:'hourly'});
 const f=r.folds[0],a=f.benchmark.assets[0],b=f.benchmark.assets[1];
 assert.equal(a.fundingEvents.length,3);assert.equal(a.fundingEvents[0].timestamp,at(testStart+1));closeTo(a.fundingPnl,-15);closeTo(b.fundingPnl,7.5);closeTo(f.benchmark.endingEquity,992.5);closeTo(f.strategy.endingEquity,1000);
 assert.equal(r.snapshots[0].fundingSha256.length,64);
 assert.equal(runWalkForward(h,settings).folds[0].benchmark.endingEquity,1000);
 const changed=structuredClone(bundle);changed.assets[0].funding[testStart+2].rate=.03;
 const x=runWalkForward(alignHistory(await importHistory(changed)),{...settings,fundingMode:'hourly'});
 assert.deepEqual(x.selections,r.selections);assert.notEqual(x.snapshots[0].fundingSha256,r.snapshots[0].fundingSha256);
 assert.notEqual(x.folds[0].benchmark.endingEquity,r.folds[0].benchmark.endingEquity);
 const missing=structuredClone(bundle);missing.assets[0].funding.pop();await assert.rejects(importHistory(missing),/settlement/);
 const absent=structuredClone(bundle);delete absent.assets[0].funding;assert.throws(()=>runWalkForward({...h,assets:[{...h.assets[0],funding:undefined},h.assets[1]]},{...settings,fundingMode:'hourly'}),/funding history/);
});

test('funding charges carried position before exit and reconciles realized trade net',async()=>{
 const bars=makeBars(testStart+4,{[testStart]:{close:13},[testStart+1]:{open:20,close:13},[testStart+2]:{close:1},[testStart+3]:{open:18,close:18}});
 const bundle=inputs(bars,makeBars(bars.length));
 for(const a of bundle.assets)a.funding=a.rows.map(r=>({timestamp:r.timestamp,rate:.01,markPrice:10}));
 const r=runWalkForward(alignHistory(await importHistory(bundle)),{...settings,fundingMode:'hourly'});
 const a=r.folds[0].strategy.assets[0],t=a.trades[0];
 assert.equal(a.fundingEvents.length,2);assert.deepEqual(a.fundingEvents.map(e=>e.timestamp),[at(testStart+2),at(testStart+3)]);
 closeTo(t.quantity,25);closeTo(t.fundingPnl,-5);closeTo(t.net,-55);closeTo(a.endingCash,445);assert.equal(a.openFundingPnl,0);
});

test('continuous OOS carries boundary signal and holdings; independent windows unchanged',async()=>{
 const bars=makeBars(testStart+8,{[testStart+3]:{close:20},[testStart+4]:{open:20,close:20},[testStart+5]:{open:20,close:20},[testStart+6]:{open:20,close:20},[testStart+7]:{open:20,close:20}});
 const h=await history(bars),base=runWalkForward(h,settings),r=runWalkForward(h,{...settings,continuous:true});
 assert.deepEqual(r.folds,base.folds);assert.deepEqual(r.selections,base.selections);
 assert.equal(r.continuous.bars,8);assert.equal(r.continuous.strategy.assets[0].openPosition.entryTime,at(testStart+4));assert.equal(r.continuous.strategy.assets[0].openPosition.quantity,25);
 assert.equal(r.continuous.benchmark.assets[0].openPosition.entryTime,at(testStart));assert.equal(r.continuous.benchmark.endingEquity,1500);
 const single=runWalkForward(await history(bars.slice(0,testStart+4)),{...settings,continuous:true});
 assert.deepEqual(single.continuous.strategy,single.folds[0].strategy);assert.deepEqual(single.continuous.benchmark,single.folds[0].benchmark);
 const revised=bars.map((r,i)=>i>=testStart+4?{...r,open:30,close:30,high:30,low:30}:r);
 const future=runWalkForward(await history(revised),{...settings,continuous:true});
 assert.deepEqual(future.selections[0],r.selections[0]);assert.deepEqual(future.continuous.strategy.equity.slice(0,4),r.continuous.strategy.equity.slice(0,4));
});

test('mixed spot/perpetual history charges funding only to the perpetual sleeve',async()=>{
 const rows=makeBars(testStart+8),data=inputs(rows,rows);data.assets[0].coin='@703';data.assets[1].coin='BTC';
 data.assets[1].funding=rows.map(r=>({timestamp:r.timestamp,rate:0.001,markPrice:r.close}))
 const h=alignHistory(await importHistory(data)),result=runWalkForward(h,{...settings,fundingMode:'hourly'})
 assert.equal(h.assets[0].metadata.market.type,'SPOT');assert.equal(h.assets[1].metadata.market.type,'PERP')
 assert.equal(result.folds[0].benchmark.assets[0].fundingPnl,undefined);assert.ok(result.folds[0].benchmark.assets[1].fundingPnl<0)
 data.assets[0].funding=data.assets[1].funding;await assert.rejects(importHistory(data),/not applicable to spot/)
})
