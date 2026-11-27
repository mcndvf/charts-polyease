// Pine scripts as TradingView users paste them: chart-identity selectors,
// selectors passed through functions, folded input-driven ternaries, constant
// alert text, context discovery and the editor's compatibility probe.
import test from 'node:test'
import assert from 'node:assert/strict'
import {runResinHistory} from '../services/pine/resin-runner.bundle.mjs'
import {runMitIndicator} from '../public/pine/mit-worker.mjs'
import {pineContextSpecs} from '../public/pine/contexts.mjs'
import {probePineCompatibility} from '../public/pine/client.mjs'
import {pineErrorHelp,pineErrorKind,pineSourceProblem} from '../public/pine/ux.mjs'
import {market} from '../public/market.mjs'

const symbol=market('BTC').id,start=Date.UTC(2025,0,1)
const candles=(n,minutes)=>{let c=100;return Array.from({length:n},(_,i)=>{const o=c;c+=Math.sin(i/5);return {timestamp:start+i*minutes*60000,open:+o.toFixed(2),high:+(Math.max(o,c)+.5).toFixed(2),low:+(Math.min(o,c)-.5).toFixed(2),close:+c.toFixed(2),volume:10+i%7}})}
const dataset=(extra={})=>JSON.stringify({datasetId:'t',source:'test',symbol,timeframe:'60',rows:candles(240,60),...extra})
const run=(source,extra)=>runResinHistory({source,dataset:dataset(extra),mode:'resin-history'})
const maxAbs=p=>Math.max(...p.points.filter(x=>x.value!==null).map(x=>Math.abs(x.value)))

test('chart-identity selectors read the chart itself',async()=>{
 const r=await run(`//@version=5
indicator("identity")
res = input.timeframe("", "TF")
tf = timeframe.period
std = ticker.standard(syminfo.tickerid)
plot(request.security(syminfo.tickerid, res, close) - close)
plot(request.security(std, tf, ta.sma(close, 5)) - ta.sma(close, 5))
plot(request.security(syminfo.tickerid, "", high, barmerge.gaps_off, barmerge.lookahead_off) - high)`)
 assert.equal(r.execution,'passed',r.error)
 for(const p of r.plots)assert.equal(maxAbs(p),0)
})

test('selectors passed through a function and input-driven ternaries resolve when every call agrees',async()=>{
 const r=await run(`//@version=5
indicator("params")
useOther = input.bool(false, "Other symbol")
other = input.symbol("BINANCE:ETHUSDT", "Symbol")
f(sym, tf, src) => request.security(sym, tf, src)
g(flag, alt, base) => request.security(flag ? alt : base, '', [close, open], barmerge.gaps_off, barmerge.lookahead_off)
[c, o] = g(useOther, other, syminfo.tickerid)
plot(f(syminfo.tickerid, timeframe.period, close) - close)
plot(c - close)
plot(o - open)`)
 assert.equal(r.execution,'passed',r.error)
 for(const p of r.plots)assert.equal(maxAbs(p),0)
 // Different symbols at different call sites remain unsupported.
 const multi=await run(`//@version=5
indicator("multi")
f(sym) => request.security(sym, "", close)
plot(f("BINANCE:ETHUSDT") + f("BINANCE:SOLUSDT"))`)
 assert.equal(multi.execution,'not run')
})

test('a top-level selector stays static when an unrelated function exists',async()=>{
 const r=await run(`//@version=5
indicator("htf")
htf = input.timeframe("240", "HTF")
double(x) => x * 2
plot(double(request.security(syminfo.tickerid, htf, close)))`,{contexts:[{datasetId:'c',source:'test',symbol,timeframe:'240',rows:candles(62,240)}]})
 assert.equal(r.execution,'passed',r.error)
})

test('alertcondition accepts constant string expressions',async()=>{
 const r=await run(`//@version=5
indicator("alerts")
NAME = "Demo"
alertcondition(close > open, title = NAME + " up", message = NAME + " - Bullish\\nSymbol: {{ticker}}")
plot(close)`)
 assert.equal(r.execution,'passed',r.error)
})

test('context discovery falls back to source periods only for Resin scripts the subset parser cannot read',()=>{
 const source='//@version=5\nindicator("large")\n'+('// '+'x'.repeat(98)+'\n').repeat(170)+'d = request.security(syminfo.tickerid, "240", close)\nplot(d)'
 assert.throws(()=>pineContextSpecs(source,new Set(['BTC']),'BTC',3600000),/size/)
 assert.deepEqual(pineContextSpecs(source,new Set(['BTC']),'BTC',3600000,{resin:true}).map(s=>s.period),['4h'])
 // A parsed script keeps its exact selector rules.
 assert.throws(()=>pineContextSpecs('//@version=5\nindicator("p")\nf(tf) => request.security(syminfo.tickerid, tf, close)\nplot(f("240"))',new Set(['BTC']),'BTC',3600000,{resin:true}),/selector/)
})

test('probe recommends Resin for large sources, strategies and missing libraries, and explains libraries',async()=>{
 const engine=i=>i.mode==='resin-history'?runResinHistory(i):runMitIndicator(i)
 const large='//@version=5\nindicator("large")\n'+('// '+'x'.repeat(98)+'\n').repeat(170)+'plot(ta.sma(close, 5))'
 assert.ok(large.length>16384)
 assert.equal((await probePineCompatibility(large,{run:engine})).recommended,'resin-history')
 const strategy=`//@version=5
strategy("pct", default_qty_type=strategy.percent_of_equity, default_qty_value=10)
if ta.crossover(ta.sma(close, 5), ta.sma(close, 20))
    strategy.entry("L", strategy.long)
if ta.crossunder(ta.sma(close, 5), ta.sma(close, 20))
    strategy.close("L")`
 assert.equal((await probePineCompatibility(strategy,{run:engine})).recommended,'resin-history')
 const lib=await probePineCompatibility('//@version=5\nindicator("lib")\nimport Someone/MyLib/1 as ml\nplot(ml.f(close))',{run:engine})
 assert.equal(lib.recommended,'resin-history')
 assert.deepEqual(lib.libraries,['Someone/MyLib/1'])
 assert.equal(pineErrorKind(lib.resin.error,'not run','run'),'data')
 assert.match(pineErrorHelp(lib.resin.error,'not run','run'),/Someone\/MyLib\/1/)
})

test('collapsed TradingView copies and BOM-prefixed sources are diagnosed correctly',()=>{
 assert.match(pineSourceProblem('//@version=5\nindicator("x")\nplot(close)\nExpand (310 lines)','indicator').message,/Expand \(310 lines\)/)
 assert.equal(pineSourceProblem('﻿//@version=5\nindicator("x")\nplot(close)','indicator'),null)
})
