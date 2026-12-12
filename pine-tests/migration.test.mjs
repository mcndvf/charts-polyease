import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { createPineServer } from '../services/pine/server.mjs'
import { runInWorker } from '../public/pine/client.mjs'
import { fixtureScript, verifyFixture } from '../public/pine/verification.mjs'

const dataset = await readFile(new URL('../public/pine/fixture.json', import.meta.url), 'utf8')
const server = await createPineServer()

function serve(url, { host = '127.0.0.1:8799', method = 'GET' } = {}) {
  const response = {
    headers: {},
    setHeader(key, value) { this.headers[key] = value },
    writeHead(status, headers) {
      this.status = status
      Object.assign(this.headers, headers)
      return this
    },
    end(body) { this.body = body },
  }
  server.emit('request', { url, method, headers: { host }, socket: { localPort: 8799 } }, response)
  return response
}

// Load the exact browser artifact delivered by the Worker endpoint.
// Only the checked-in indicator fixtures execute in these Node tests.
const workerResponse = serve('/pine/runner.js')
const { parseDataset, runIndicator, LIMITS } = await import(
  'data:text/javascript;base64,' + Buffer.from(workerResponse.body).toString('base64')
)
const engine = globalThis.PineTSLib
delete globalThis.PineTSLib

test('the loopback server serves a self-contained Worker with a restrictive CSP', () => {
  assert.equal(workerResponse.status, 200)
  assert.equal(workerResponse.headers['Content-Security-Policy'],
    "default-src 'none'; script-src 'unsafe-eval'; connect-src 'none'; worker-src 'none'")
  assert.equal(workerResponse.headers['X-Content-Type-Options'], 'nosniff')
  assert.equal(serve('/pine/').status, 200)
  assert.equal(serve('/pine/worker.mjs').status, 404)
  assert.equal(serve('/pine/runner.js', { host: 'external.test:8799' }).status, 404)
  assert.equal(serve('/pine/runner.js', { method: 'POST' }).status, 404)
  assert.match(serve('/pine/PineTS-LICENSE').body, /GNU AFFERO GENERAL PUBLIC LICENSE/)
})

test('native v5 and v6 both prepare and match the shared SMA/RSI fixture', async () => {
  for (const version of [5, 6]) {
    const source = fixtureScript.replace('version=6', `version=${version}`)
    let parsed = false
    const result = await runIndicator(engine, { source, dataset }, () => { parsed = true })
    assert.equal(parsed, true)
    assert.equal(result.parse, 'passed')
    assert.equal(result.execution, 'passed', result.error)
    assert.equal(result.version, version)
    assert.equal(result.data.datasetId, 'polyease-sma-rsi-3-v1')
    assert.equal(result.data.rows, 8)
    assert.match(result.data.sha256, /^[\da-f]{64}$/)
    assert.deepEqual(verifyFixture(dataset, result.plots).map(check => [check.name, check.passed]),
      [['SMA', true], ['RSI', true]])
    result.plots[0].points[0].value = 0
    assert.equal(verifyFixture(dataset, result.plots)[0].passed, false)
    result.plots[1].points[4].timestamp++
    assert.equal(verifyFixture(dataset, result.plots)[1].passed, false)
  }
})

test('source gate and native parser reject unsupported input before execution', async () => {
  const header = '//@version=6\nindicator("Test")\n'
  const sources = [
    'indicator("JS");',
    '//@version=4\nindicator("Old")',
    '//@version=6\n//@version=5\nindicator("Duplicate")',
    '//@version=6\nstrategy("Strategy")',
    header + 'import someone/library/1',
    header + 'plot(request.security("EXAMPLE", "1", close))',
    header + 'alertcondition(close > open, "Up")',
    '//@version=6\nindicator("HTF", timeframe="60")\nplot(close)',
    header + 'plot(',
    header + 'const arbitrary = () => { return 42; }',
    ' '.repeat(LIMITS.sourceLength + 1),
  ]
  for (const source of sources) {
    const engineSpy = { Indicator: engine.Indicator, PineTS: class {
      constructor() { assert.fail('Invalid source reached execution') }
    } }
    const result = await runIndicator(engineSpy, { source, dataset }, () => assert.fail('Unexpected successful parse'))
    assert.equal(result.parse, 'failed', source.slice(0, 100))
    assert.equal(result.execution, 'not run')
  }
})

test('valid parse and failed runtime are reported separately', async () => {
  const engineSpy = {
    Indicator: engine.Indicator,
    PineTS: class {
      setMaxLoops() {}
      run() { throw new Error('Runtime failure') }
    },
  }
  const report = await runIndicator(engineSpy, { source: fixtureScript, dataset })
  assert.deepEqual(report, { parse: 'passed', execution: 'failed', error: 'Runtime failure' })
})

test('OHLCV validation requires explicit identity and bounded, ordered finite data', async () => {
  const invalid = edit => {
    const parsed = JSON.parse(dataset)
    edit(parsed)
    return JSON.stringify(parsed)
  }
  assert.throws(() => parseDataset(' '.repeat(LIMITS.fileBytes + 1)), /512 KiB/)
  assert.throws(() => parseDataset(invalid(data => delete data.datasetId)), /datasetId/)
  assert.throws(() => parseDataset(invalid(data => { data.timeframe = 'toString' })), /timeframe/)
  assert.throws(() => parseDataset(invalid(data => { data.rows = Array(LIMITS.rows + 1).fill(null) })), /2,000|2000/)
  assert.throws(() => parseDataset(invalid(data => { data.rows[1].timestamp = data.rows[0].timestamp })), /row 2/)
  assert.throws(() => parseDataset(invalid(data => { data.rows[1].high = 0 })), /row 2/)
  assert.throws(() => parseDataset(invalid(data => { data.rows[1].close = '12' })), /row 2/)
  assert.equal((await runIndicator(engine, { source: fixtureScript, dataset: 'invalid' })).parse, 'not run')
})

test('the client terminates timeouts and fails closed if Worker creation fails', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  let terminated = 0
  const pending = runInWorker({}, () => ({
    postMessage() {},
    terminate() { terminated++ },
  }))
  t.mock.timers.tick(4999)
  assert.equal(terminated, 0)
  t.mock.timers.tick(1)
  assert.equal((await pending).execution, 'timed out')
  assert.equal(terminated, 1)
  const unavailable = await runInWorker({}, () => { throw new Error('No Worker') })
  assert.equal(unavailable.execution, 'unavailable')
})

test('native v5/v6 market strategy fixture fills next open, unsupported orders rejected',async()=>{
  const {runNativeStrategy}=await import('../public/pine/worker.mjs')
  for(const version of [5,6]){
    const source='//@version='+version+'\nstrategy("Fixture")\nif bar_index == 1\n    strategy.entry("L", strategy.long)\nif bar_index == 4\n    strategy.close("L")'
    const r=await runNativeStrategy(engine,{source,dataset});assert.equal(r.execution,'passed',r.error)
    const rows=JSON.parse(dataset).rows,t=r.strategy.trades[0]
    assert.equal(r.strategy.trades.length,1);assert.equal(t.entry_time,rows[2].timestamp);assert.equal(t.exit_time,rows[5].timestamp)
    assert.equal(t.entry_price,rows[2].open);assert.equal(t.exit_price,rows[5].open)
    assert.equal(r.strategy.openCount,0)
    for(const bad of [source.replace('strategy.long','strategy.long, qty=-2'),source.replace('strategy.long)','strategy.long, limit=11, limit=13)'),source.replace('strategy("Fixture")','strategy("Fixture", process_orders_on_close=true)')])assert.equal((await runNativeStrategy(engine,{source:bad,dataset})).parse,'failed')
  }
})

test('native long and short with fixed qty and percent costs match hand calculations',async()=>{
 const {runNativeStrategy}=await import('../public/pine/worker.mjs')
 for(const version of [5,6])for(const side of ['long','short']){
  const src='//@version='+version+'\nstrategy("Fixture", initial_capital=10000, default_qty_type=strategy.fixed, default_qty_value=2, commission_type=strategy.commission.percent, commission_value=0.1)\nif bar_index == 1\n    strategy.entry("L", strategy.'+side+')\nif bar_index == 4\n    strategy.close("L")'
  const r=await runNativeStrategy(engine,{source:src,dataset});assert.equal(r.execution,'passed',r.error)
  const t=r.strategy.trades[0],size=side==='long'?2:-2
  assert.equal(t.size,size);assert.equal(t.entry_price,12);assert.equal(t.exit_price,14)
  assert.ok(Math.abs(t.commission-0.052)<1e-9);assert.ok(Math.abs(t.profit-(2*size-0.052))<1e-9)
  assert.equal(r.strategy.initialCapital,10000);assert.equal(r.strategy.defaultQtyValue,2)
  const q=await runNativeStrategy(engine,{source:src.replace('strategy.'+side+')','strategy.'+side+', qty=3)'),dataset});assert.equal(q.execution,'passed',q.error);assert.equal(q.strategy.trades[0].size,side==='long'?3:-3)
  for(const bad of [src.replace('commission_value=0.1','commission_value=0.1, slippage=1'),src.replace('default_qty_value=2','default_qty_value=close'),src.replace('strategy.fixed','strategy.percent_of_equity'),src.replace('commission_value=0.1','commission_value=0.1, commission_value=0.2')])assert.equal((await runNativeStrategy(engine,{source:bad,dataset})).parse,'failed')
 }
})

test('extended v5 and v6 fixture checks ten series with timestamps and warm-up',async()=>{
 const {extendedFixtureScript,verifyExtended}=await import('../public/pine/verification.mjs');
 for(const version of [5,6]){
  const r=await runIndicator(engine,{source:extendedFixtureScript.replace('version=6','version='+version),dataset});assert.equal(r.execution,'passed',r.error);
  const checks=verifyExtended(dataset,r.plots);assert.equal(checks.length,10);assert.ok(checks.every(x=>x.passed),JSON.stringify(checks));
  r.plots.find(p=>p.title==='BOLL upper').points.at(-1).value+=0.01;
  assert.equal(verifyExtended(dataset,r.plots).find(x=>x.name==='BOLL upper').passed,false);
 }
})

test('single limit and stop entries respect next-bar trigger and gap prices in v5/v6',async()=>{
 const {runNativeStrategy}=await import('../public/pine/worker.mjs')
 const cases=[['long','limit',11,2,11],['long','limit',13,2,12],['long','stop',13,2,13],['long','stop',11,2,12],['short','limit',13,2,13],['short','limit',11,2,12],['short','stop',10,2,10],['short','stop',13,2,12],['long','stop',14,3,14]]
 const rows=JSON.parse(dataset).rows
 for(const v of [5,6]){
  for(const [side,kind,price,bar,fill] of cases){
   const source='//@version='+v+'\nstrategy("Fixture")\nif bar_index == 1\n    strategy.entry("L", strategy.'+side+', '+kind+'='+price+')\nif bar_index == 4\n    strategy.close("L")'
   const r=await runNativeStrategy(engine,{source,dataset});assert.equal(r.execution,'passed',r.error);assert.equal(r.strategy.trades.length,1)
   const t=r.strategy.trades[0];assert.equal(t.entry_time,rows[bar].timestamp);assert.equal(t.entry_price,fill);assert.equal(t.exit_price,14)
  }
  const source='//@version='+v+'\nstrategy("Fixture")\nif bar_index == 1\n    strategy.entry("L", strategy.long, limit=1)'
  const r=await runNativeStrategy(engine,{source,dataset});assert.equal(r.execution,'passed',r.error);assert.equal(r.strategy.pendingCount,1);assert.equal(r.strategy.trades.length,0)
 }
})
test('single exit limit and stop fixtures and rejection of combined conditions',async()=>{
 const {runNativeStrategy}=await import('../public/pine/worker.mjs')
 const cases=[['long','limit',14,3,14],['long','limit',10,2,12],['long','stop',10,2,10],['long','stop',13,2,12],['short','limit',10,2,10],['short','limit',14,2,12],['short','stop',14,3,14],['short','stop',10,2,12]]
 const rows=JSON.parse(dataset).rows
 for(const v of [5,6])for(const [side,kind,price,bar,fill] of cases){
  const source='//@version='+v+'\nstrategy("Fixture")\nif bar_index == 0\n    strategy.entry("L", strategy.'+side+')\nif bar_index == 1\n    strategy.exit("X", from_entry="L", '+kind+'='+price+')'
  const r=await runNativeStrategy(engine,{source,dataset});assert.equal(r.execution,'passed',r.error);const t=r.strategy.trades[0];assert.equal(t.exit_time,rows[bar].timestamp);assert.equal(t.exit_price,fill)
  assert.equal((await runNativeStrategy(engine,{source:source.replace(kind+'='+price,'stop=9, stop=20'),dataset})).parse,'failed')
  assert.equal((await runNativeStrategy(engine,{source:source.replace('strategy.'+side+')','strategy.'+side+', limit=10)'),dataset})).parse,'failed')
 }
})

test('market slippage uses explicit hashed local tick size, adverse on both sides',async()=>{
 const {runNativeStrategy}=await import('../public/pine/worker.mjs')
 for(const version of [5,6])for(const side of ['long','short'])for(const tick of [0.05,0.25]){
  const data=JSON.stringify({...JSON.parse(dataset),tickSize:tick})
  const src='//@version='+version+'\nstrategy("Fixture", slippage=2, commission_value=0.1)\nif bar_index == 1\n    strategy.entry("L", strategy.'+side+')\nif bar_index == 4\n    strategy.close("L")'
  const r=await runNativeStrategy(engine,{source:src,dataset:data});assert.equal(r.execution,'passed',r.error)
  const t=r.strategy.trades[0],sign=side==='long'?1:-1
  assert.ok(Math.abs(t.entry_price-(12+sign*2*tick))<1e-9);assert.ok(Math.abs(t.exit_price-(14-sign*2*tick))<1e-9)
  assert.ok(Math.abs(t.profit-((t.exit_price-t.entry_price)*sign-t.commission))<1e-9)
  assert.equal(r.strategy.slippageTickSize,tick);assert.equal(r.data.tickSize,tick)
  assert.equal((await runNativeStrategy(engine,{source:src,dataset})).parse,'failed')
  assert.equal((await runNativeStrategy(engine,{source:src.replace('slippage=2','slippage=1.5'),dataset:data})).parse,'failed')
  assert.equal((await runNativeStrategy(engine,{source:src.replace('strategy.'+side+')','strategy.'+side+', limit=12)'),dataset:data})).parse,'failed')
 }
})

test('single market-entry bracket independently checks fills and rejects ambiguous OHLC',async()=>{
 const {runNativeStrategy}=await import('../public/pine/worker.mjs')
 for(const v of [5,6]){
  const make=(side,limit,stop)=>'//@version='+v+'\nstrategy("Fixture")\nif bar_index == 0\n    strategy.entry("L", strategy.'+side+')\nif bar_index == 1\n    strategy.exit("X", from_entry="L", limit='+limit+', stop='+stop+')'
  for(const [side,limit,stop,price] of [['long',14,8,14],['short',8,13,13]]){
   const r=await runNativeStrategy(engine,{source:make(side,limit,stop),dataset});assert.equal(r.execution,'passed',r.error);assert.equal(r.strategy.trades[0].exit_price,price);assert.equal(r.strategy.pendingCount,0)
  }
  // A later bar crosses both prices while opening between them.
  const d=JSON.parse(dataset);d.rows[2]={...d.rows[2],low:8,high:15}
  const r=await runNativeStrategy(engine,{source:make('long',14,9),dataset:JSON.stringify(d)});assert.equal(r.parse,'failed');assert.match(r.error,/Ambiguous/)
  const pending=await runNativeStrategy(engine,{source:make('long',30,8),dataset});assert.equal(pending.execution,'passed',pending.error);assert.equal(pending.strategy.openCount,1);assert.equal(pending.strategy.pendingCount,1)
  assert.equal((await runNativeStrategy(engine,{source:make('long',14,8).replace('from_entry="L"','from_entry="Wrong"'),dataset})).parse,'failed')
 }
})

test('bounded stop-limit entries prove trigger, fill and pending state independently',async()=>{
 const {runNativeStrategy}=await import('../public/pine/worker.mjs')
 for(const version of [5,6]){
  const make=(side,stop,limit)=>'//@version='+version+'\nstrategy("Fixture")\nif bar_index == 1\n    strategy.entry("L", strategy.'+side+', stop='+stop+', limit='+limit+')\nif bar_index == 5\n    strategy.close("L")'
  for(const [side,stop,limit,price,bar] of [['long',14,15,14,3],['short',10,9,10,2]]){
   const r=await runNativeStrategy(engine,{source:make(side,stop,limit),dataset});assert.equal(r.execution,'passed',r.error);assert.equal(r.strategy.trades[0].entry_price,price);assert.equal(r.strategy.trades[0].entry_time,JSON.parse(dataset).rows[bar].timestamp);assert.equal(r.strategy.pendingCount,0)
  }
  for(const [stop,limit] of [[30,12],[14,9]]){
   const r=await runNativeStrategy(engine,{source:make('long',stop,limit),dataset});assert.equal(r.execution,'passed',r.error);assert.equal(r.strategy.trades.length,0);assert.equal(r.strategy.pendingCount,1)
  }
  const ambiguous=await runNativeStrategy(engine,{source:make('long',14,12),dataset});assert.equal(ambiguous.parse,'failed');assert.match(ambiguous.error,/Ambiguous/)
  const gap=JSON.parse(dataset);gap.rows[2]={...gap.rows[2],open:15,high:16,low:14,close:15}
  const r=await runNativeStrategy(engine,{source:make('long',14,16),dataset:JSON.stringify(gap)});assert.equal(r.execution,'passed',r.error);assert.equal(r.strategy.trades[0].entry_price,15)
  assert.equal((await runNativeStrategy(engine,{source:make('long',14,15).replace('strategy.close("L")','strategy.close("WRONG")'),dataset})).parse,'failed')
 }
})

test('native v5/v6 historical alerts match hand-calculated events and preserve prefixes',async()=>{
 const rows=JSON.parse(dataset).rows;
 for(const v of [5,6]){
  const source='//@version='+v+'\nindicator("Test")\nalertcondition(close > open, "Up", "Up candle")\nif close > open\n    alert("Up", alert.freq_once_per_bar_close)\nplot(close)';
  const r=await runIndicator(engine,{source,dataset,mode:'alert-replay'});assert.equal(r.execution,'passed',r.error);
  const expected=rows.flatMap((r,i)=>r.close>r.open?[['alertcondition',i,r.timestamp],['alert',i,r.timestamp]]:[]);
  assert.deepEqual(r.alertReplay.events.map(e=>[e.type,e.barIndex,e.barOpen]),expected);
  assert.equal(r.alertReplay.delivery,'none');assert.equal(r.alertReplay.sourceSha256.length,64)
  for(let i=1;i<=rows.length;i++){
   const prefix=await runIndicator(engine,{source,dataset:JSON.stringify({...JSON.parse(dataset),rows:rows.slice(0,i)}),mode:'alert-replay'});
   assert.equal(prefix.execution,'passed',prefix.error);assert.deepEqual(prefix.alertReplay.events,r.alertReplay.events.filter(e=>e.barIndex<i))
  }
  assert.equal((await runIndicator(engine,{source,dataset})).parse,'failed');
  const gap=JSON.parse(dataset);gap.rows.splice(2,1);assert.equal((await runIndicator(engine,{source,dataset:JSON.stringify(gap),mode:'alert-replay'})).execution,'failed')
 }
});

test('market partial closes verify remaining quantity, fees, timing and final position in v5/v6',async()=>{
 const {runNativeStrategy}=await import('../public/pine/worker.mjs')
 for(const v of [5,6])for(const side of ['long','short']){
  const make=(partial1,partial2)=>'//@version='+v+'\nstrategy("Fixture", commission_value=0.1)\nif bar_index == 0\n    strategy.entry("L", strategy.'+side+', qty=4)\nif bar_index == 1\n    strategy.close("L", '+partial1+')\nif bar_index == 3\n    strategy.close("L", '+partial2+')\nif bar_index == 5\n    strategy.close("L")';
  for(const args of [['qty=1','qty=1.5'],['qty_percent=25','qty_percent=50']]){
   const r=await runNativeStrategy(engine,{source:make(...args),dataset});assert.equal(r.execution,'passed',r.error)
   const dir=side==='long'?1:-1;assert.deepEqual(r.strategy.trades.map(t=>t.size),[dir,1.5*dir,1.5*dir]);assert.deepEqual(r.strategy.trades.map(t=>t.exit_price),[12,15,17]);assert.equal(r.strategy.openCount,0);assert.equal(r.strategy.pendingCount,0);assert.ok(Math.abs(r.strategy.netProfit-(20*dir-.1))<1e-9)
  }
  for(const args of [['qty=4','qty=1'],['qty_percent=100','qty=1'],['qty=0','qty=1'],['qty=1','qty=3']])assert.equal((await runNativeStrategy(engine,{source:make(...args),dataset})).parse,'failed')
  const future=JSON.parse(dataset);future.rows=future.rows.map((r,i)=>({...r,timestamp:Date.now()+600000+i*60000}));assert.equal((await runNativeStrategy(engine,{source:make('qty=1','qty=1.5'),dataset:JSON.stringify(future)})).parse,'failed')
 }
})

test('dynamic SMA crossover with position guard: repeated long/short market fills and prefix causality',async()=>{
 const {runNativeStrategy}=await import('../public/pine/worker.mjs');
 const values=[10,9,8,9,11,13,11,9,7,9,12,14,12,10,8,10,13,15,13,11,9,11,14,16];
 const d=JSON.parse(dataset),start=d.rows[0].timestamp;
 d.rows=values.map((v,i)=>({timestamp:start+i*60000,open:v-.25,high:v+1,low:v-1,close:v,volume:10}));
 for(const version of [5,6])for(const side of ['long','short']){
  const source='//@version='+version+'\nstrategy("Dynamic", commission_value=0.1)\nfast=ta.sma(close,2)\nslow=ta.sma(close,3)\nif ta.crossover(fast,slow) and strategy.position_size == 0\n    strategy.entry("L", strategy.'+side+', qty=2)\nif ta.crossunder(fast,slow)\n    strategy.close("L")\nplot(strategy.position_size,"Position")';
  const result=await runNativeStrategy(engine,{source,dataset:JSON.stringify(d)});
  assert.equal(result.execution,'passed',result.error);
  const dir=side==='long'?1:-1;
  // Hand-calculated crossover fixture; fills at the following bar open.
  const expected=[[5,8],[11,14],[17,20]].map(([a,b])=>{
   const entry=d.rows[a].open,exit=d.rows[b].open,fee=(entry+exit)*.002;
   return {entry_time:d.rows[a].timestamp,exit_time:d.rows[b].timestamp,entry_price:entry,exit_price:exit,size:2*dir,commission:fee,profit:2*dir*(exit-entry)-fee}
  });
  assert.equal(result.strategy.trades.length,3);
  for(const [i,t] of result.strategy.trades.entries())for(const k of Object.keys(expected[i]))assert.ok(Math.abs(t[k]-expected[i][k])<1e-8,k);
  assert.equal(result.strategy.openCount,1);assert.equal(result.strategy.pendingCount,0);
  const positions=result.plots.find(x=>x.title==='Position').points.map(x=>x.value);
  assert.deepEqual(positions,values.map((_,i)=>[5,6,7,11,12,13,17,18,19,23].includes(i)?2*dir:0));
  for(let n=3;n<=values.length;n++){
   const prefix=await runNativeStrategy(engine,{source,dataset:JSON.stringify({...d,rows:d.rows.slice(0,n)})});
   assert.equal(prefix.execution,'passed',prefix.error);
   assert.deepEqual(prefix.strategy.trades,result.strategy.trades.filter(t=>t.exit_time<start+n*60000));
   assert.deepEqual(prefix.plots.find(x=>x.title==='Position').points.map(x=>x.value),positions.slice(0,n));
  }
  assert.equal((await runNativeStrategy(engine,{source:source+'\nstrategy.position_size := 3',dataset:JSON.stringify(d)})).parse,'failed');
 }
})

test('advanced native strategy mode verifies known complex fixtures without claiming arbitrary parity',async()=>{
 const {runAdvancedStrategy}=await import('../public/pine/worker.mjs')
 const cases=[
 ['pyramiding=2, commission_value=0.1','if bar_index == 0\n    strategy.entry("A", strategy.long, qty=2)\nif bar_index == 1\n    strategy.entry("B", strategy.long, qty=3)\nif bar_index == 2\n    strategy.entry("C", strategy.long, qty=4)\nif bar_index == 4\n    strategy.close_all()',[[10,14,2,.048],[12,14,3,.078]]],
 ['commission_value=0.1','if bar_index == 0\n    strategy.entry("A", strategy.long, qty=close/5)\nif bar_index == 3\n    strategy.close_all()',[[10,15,2,.05]]],
 ['commission_value=0.1','if bar_index == 0\n    strategy.entry("A", strategy.long, qty=2, limit=1)\nif bar_index == 1\n    strategy.cancel("A")',[]],
 ['commission_value=0.1','if bar_index == 0\n    strategy.order("A", strategy.long, qty=2)\nif bar_index == 3\n    strategy.order("B", strategy.short, qty=2)',[[10,15,2,.05]]],
 ['commission_value=0.1','if bar_index == 0\n    strategy.entry("A", strategy.long, qty=2)\nif bar_index == 3\n    strategy.entry("B", strategy.short, qty=3)\nif bar_index == 5\n    strategy.close_all()',[[10,15,2,.05],[15,17,-3,.096]]]
 ]
 cases.push(
 ['commission_value=0.1','if bar_index == 0\n    strategy.entry("L", strategy.long, qty=2)\nif strategy.position_size > 0\n    strategy.exit("X", from_entry="L", limit=strategy.position_avg_price+4, stop=strategy.position_avg_price-2)',[[10,14,2,.048]]],
 ['initial_capital=1000, default_qty_type=strategy.cash, default_qty_value=100','if bar_index == 0\n    strategy.entry("A", strategy.long)\nif bar_index == 3\n    strategy.close_all()',[[10,15,10,0]]],
 ['pyramiding=2','if bar_index == 0\n    strategy.entry("A", strategy.long, limit=1)\n    strategy.entry("B", strategy.long, limit=2)\nif bar_index == 1\n    strategy.cancel_all()',[]],
 ['commission_value=0.1','var levels=array.new_float(0)\narray.push(levels, close)\nif array.size(levels)>2\n    array.shift(levels)\nif bar_index == 2\n    strategy.entry("A", strategy.long, qty=array.avg(levels)/5)\nif bar_index == 5\n    strategy.close_all()',[[11,17,2.3,.0644]]]
 )
 for(const v of [5,6])for(const [config,body,expected] of cases){
  const source='//@version='+v+'\nstrategy("Fixture", '+config+')\n'+body;
  const r=await runAdvancedStrategy(engine,{source,dataset});assert.equal(r.execution,'passed',r.error);assert.equal(r.compatibility,'execution_only');assert.equal(r.externalParity,'unverified');assert.equal(r.strategy.accountingReconciled,true);assert.equal(r.strategy.openCount,0);assert.equal(r.strategy.pendingCount,0);
  assert.equal(r.strategy.trades.length,expected.length)
  for(const [i,t] of r.strategy.trades.entries()){const values=[t.entry_price,t.exit_price,t.size,t.commission];assert.ok(values.every((x,j)=>Math.abs(x-expected[i][j])<1e-8))}
  assert.equal(r.sourceSha256.length,64);assert.equal(r.data.sha256.length,64)
 }
 for(const tail of ['\nplot(request.security("BTC", "D", close))','\nstrategy.order("A",strategy.long,oca_name="x")','\nstrategy.risk.max_drawdown(10,strategy.percent_of_equity)','\nstrategy.exit("X",profit=10)']){
  const source='//@version=6\nstrategy("Fixture")'+tail;assert.equal((await runAdvancedStrategy(engine,{source,dataset})).parse,'failed')
 }
})

test('advanced market close timing matches independent fill timestamps, prices and fees',async()=>{
 const {runAdvancedStrategy}=await import('../public/pine/worker.mjs'),rows=JSON.parse(dataset).rows;
 for(const version of [5,6])for(const side of ['long','short'])for(const timing of ['next','onclose','immediate']){
  const source='//@version='+version+'\nstrategy("Timing", commission_value=0.1'+(timing==='onclose'?', process_orders_on_close=true':'')+')\nif bar_index == 1\n    strategy.entry("L", strategy.'+side+', qty=2)\nif bar_index == 3\n    strategy.close("L"'+(timing==='immediate'?', immediately=true':'')+')';
  const r=await runAdvancedStrategy(engine,{source,dataset});assert.equal(r.execution,'passed',r.error);assert.equal(r.externalParity,'unverified');
  const [t]=r.strategy.trades,entryBar=timing==='onclose'?1:2,exitBar=timing==='next'?4:3;
  const e=timing==='onclose'?rows[entryBar].close:rows[entryBar].open,x=timing==='next'?rows[exitBar].open:rows[exitBar].close,dir=side==='long'?1:-1,fee=(e+x)*.002;
  assert.equal(t.entry_time,rows[entryBar].timestamp);assert.equal(t.exit_time,rows[exitBar].timestamp);assert.equal(t.entry_price,e);assert.equal(t.exit_price,x);assert.equal(t.size,2*dir);assert.ok(Math.abs(t.commission-fee)<1e-9);assert.ok(Math.abs(t.profit-(2*dir*(x-e)-fee))<1e-9);assert.equal(r.strategy.openCount,0);
 }
 const bad='//@version=6\nstrategy("Mixed", process_orders_on_close=true)\nstrategy.entry("L", strategy.long,limit=10)';
 assert.equal((await runAdvancedStrategy(engine,{source:bad,dataset})).parse,'failed');
});

test('offline higher-timeframe OHLCV has causal values on every prefix in v5 and v6', async () => {
  const t=1704067200000, rows=Array.from({length:16},(_,i)=>({timestamp:t+i*60000,open:i+1,high:i+2,low:i,close:i+1,volume:i+1}))
  for(const version of [5,6])for(let n=1;n<=rows.length;n++){
    const data=JSON.stringify({datasetId:'offline-htf',source:'synthetic',symbol:'BTC',timeframe:'1',rows:rows.slice(0,n)})
    const fields=['open','high','low','close','volume']
    const source='//@version='+version+'\nindicator("MTF")\n'+fields.map(f=>'plot(request.security(syminfo.tickerid, "5", '+f+'), title="'+f+'")').join('\n')
    const r=await runIndicator(engine,{source,dataset:data})
    assert.equal(r.execution,'passed',r.error)
    assert.equal(r.compatibility,'local_higher_timeframe_ohlcv')
    // PineTS omits plots that consist entirely of unavailable values.
    if(n<5){assert.ok(r.plots.every(p=>p.points.every(x=>x.value===null)));continue}
    for(const f of fields){
      const plot=r.plots.find(p=>p.title===f);assert.ok(plot,f)
      assert.deepEqual(plot.points.map(p=>p.value),rows.slice(0,n).map((_,i)=>{
        const end=Math.floor((i+1)/5)*5;if(!end)return null
        const block=rows.slice(end-5,end)
        return f==='open'?block[0].open:f==='high'?Math.max(...block.map(x=>x.high)):f==='low'?Math.min(...block.map(x=>x.low)):f==='close'?block.at(-1).close:block.reduce((a,x)=>a+x.volume,0)
      }),version+' '+n+' '+f)
    }
  }
})
test('offline higher-timeframe gate excludes arbitrary requests and invalid base data',async()=>{
 const header='//@version=6\nindicator("Test")\n'
 for(const expr of ['request.security("ETH", "5", close)','request.security(syminfo.tickerid, "5", close, lookahead=barmerge.lookahead_on)','request.security(syminfo.tickerid, "5", ta.sma(close, 2))','request.security(syminfo.tickerid, "2", close)']){
  const result=await runIndicator(engine,{source:header+'plot('+expr+')',dataset})
  assert.equal(result.execution,'not run',expr)
 }
 const same=await runIndicator(engine,{source:header+'plot(request.security(syminfo.tickerid, "1", close))',dataset})
 assert.equal(same.execution,'failed')
 const gap=JSON.parse(dataset);gap.rows.splice(2,1)
 const result=await runIndicator(engine,{source:header+'plot(request.security(syminfo.tickerid, "5", close))',dataset:JSON.stringify(gap)})
 assert.equal(result.execution,'failed')
})

test('historical Resin retries a cold Worker load timeout once, never repeats indefinitely',async t=>{
 t.mock.timers.enable({apis:['setTimeout']})
 let created=0,terminated=0
 const pending=runInWorker({mode:'resin-history'},()=>({postMessage(){created++},terminate(){terminated++}}))
 t.mock.timers.tick(5000)
 await Promise.resolve()
 assert.equal(created,2);assert.equal(terminated,1)
 t.mock.timers.tick(5000)
 const result=await pending
 assert.equal(result.execution,'timed out');assert.equal(result.stage,'load');assert.equal(created,2);assert.equal(terminated,2)
})

test('historical Resin does not retry a Worker that completed with a script error',async()=>{
 let created=0,terminated=0
 const result=await runInWorker({mode:'resin-history'},()=>({postMessage(_input,[port]){created++;port.postMessage({type:'loaded'});port.postMessage({type:'result',result:{execution:'not run',error:'script error'}});port.close()},terminate(){terminated++}}))
 assert.equal(created,1);assert.equal(terminated,1);assert.equal(result.stage,'run');assert.equal(result.error,'script error')
})
