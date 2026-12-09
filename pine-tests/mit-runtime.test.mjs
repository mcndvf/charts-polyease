import test from 'node:test'
import assert from 'node:assert/strict'
import {evaluateMitIndicator} from '../public/pine/mit-runtime.mjs'
const rows=[10,12,11,15,14,20].map((close,i)=>({openTime:i*60000,open:close-1,high:close+1,low:close-2,close,volume:i+1}))
const vals=(code,r=rows,version=6)=>evaluateMitIndicator('//@version='+version+'\nindicator("test")\n'+code,r).plots.map(p=>p.points.map(x=>x.value))
function near(a,b){assert.equal(a.length,b.length);a.forEach((v,i)=>b[i]===null?assert.equal(v,null):assert.ok(Math.abs(v-b[i])<1e-8,'row '+i+': '+v+' != '+b[i]))}
test('MIT runtime v5/v6 numeric plots, input defaults, immutable variables and history',()=>{
 for(const version of [5,6]){
  const p=vals('len=input.int(3,"Length",minval=1,maxval=20)\na=ta.sma(close,len)\nplot(a,title="SMA")\nplot(close[1])\nplot(a+1)',rows,version)
  near(p[0],[null,null,11,38/3,40/3,49/3])
  near(p[1],[null,10,12,11,15,14])
  near(p[2],[null,null,12,41/3,43/3,52/3])
 }
})
test('independent EMA, WMA, RMA, RSI, stdev and change expectations',()=>{
 const p=vals('plot(ta.ema(close,3))\nplot(ta.wma(close,3))\nplot(ta.rma(close,3))\nplot(ta.rsi(close,3))\nplot(ta.stdev(close,3))\nplot(ta.change(close,2))')
 near(p[0],[null,null,11,13,13.5,16.75])
 near(p[1],[null,null,67/6,79/6,83/6,103/6])
 near(p[2],[null,null,11,37/3,116/9,412/27])
 const rs=[null,null,null,100-100/(1+6),100-100/(1+4/(2/3+1)),null]
 // Explicit Wilder arithmetic: first three changes +2,-1,+4.
 let up=2,down=1/3;rs[3]=100-100/(1+up/down)
 up=up*2/3;down=(down*2+1)/3;rs[4]=100-100/(1+up/down)
 up=(up*2+6)/3;down=down*2/3;rs[5]=100-100/(1+up/down)
 near(p[3],rs)
 near(p[4],[null,null,...[2,3,4,5].map(i=>{const a=rows.slice(i-2,i+1).map(r=>r.close),m=a.reduce((x,y)=>x+y)/3;return Math.sqrt(a.reduce((x,y)=>x+(y-m)**2,0)/3)})].slice(0,6))
 near(p[5],[null,null,1,3,3,5])
})
test('cross, boolean conditions and NA values remain causal over all prefixes',()=>{
 const code='a=ta.sma(close,3)\nc=ta.crossover(close,a)\nplot(c?1:0)\nplot(na(a)?0:a)\nplot(nz(close[1]))'
 const full=vals(code)
 for(let i=1;i<=rows.length;i++)assert.deepEqual(vals(code,rows.slice(0,i)),full.map(v=>v.slice(0,i)))
 near(full[0],[0,0,0,1,0,0])
})
test('unsupported code fails closed; no JavaScript, strategy, external requests, loops or arbitrary calls',()=>{
 for(const code of ['plot(request.security(syminfo.tickerid,"60",close))','plot(fetch("https://example.com"))','plot(ta.sma(close,bar_index))','var a=1\nplot(a)','a=1\na:=2\nplot(a)','if close>open\n    plot(close)','plot(close,color=color.invalid)','plot(close)\nstrategy.entry("x",strategy.long)','plot(close>open)','plot(close>open?ta.ema(close,3):close)','plot(unknown)','plot(close) garbage','plot(close,)','plot(close)\nlet a=1','plot(close)\n???']){
  assert.throws(()=>vals(code),undefined,code)
 }
 assert.throws(()=>evaluateMitIndicator('//@version=6\nstrategy("test")\nplot(close)',rows))
 assert.throws(()=>evaluateMitIndicator('//@version=4\nindicator("test")\nplot(close)',rows))
})
import {runMitIndicator} from '../public/pine/mit-worker.mjs'
import {readFile} from 'node:fs/promises'
import {fixtureScript,verifyFixture} from '../public/pine/verification.mjs'
test('public worker validates data, verifies fixture and rejects unsupported execution mode',async()=>{
 const dataset=await readFile(new URL('../public/pine/fixture.json',import.meta.url),'utf8')
 const result=await runMitIndicator({source:fixtureScript,dataset,mode:'indicator'})
 assert.equal(result.execution,'passed')
 assert.equal(result.compatibility,'mit_numeric_indicator_subset')
 assert.match(result.data.sha256,/^[a-f0-9]{64}$/)
 assert.ok(verifyFixture(dataset,result.plots).every(c=>c.passed))
 for(const mode of ['unsupported'])assert.equal((await runMitIndicator({source:fixtureScript,dataset,mode})).execution,'unavailable')
 const malformed=JSON.parse(dataset);malformed.rows[1].timestamp+=1
 assert.equal((await runMitIndicator({source:fixtureScript,dataset:JSON.stringify(malformed),mode:'indicator'})).execution,'not run')
})

test('same-symbol lookahead-off OHLCV matches independent complete buckets for every prefix and both versions',()=>{
 const bars=Array.from({length:16},(_,i)=>({openTime:i*60000,open:i+10,high:i+12,low:i+9,close:i+11,volume:i+1}))
 const fields=['open','high','low','close','volume']
 for(const version of [5,6])for(let n=1;n<=bars.length;n++){
  const source='//@version='+version+'\nindicator("HTF")\n'+fields.map(f=>'plot(request.security(syminfo.tickerid,"5",'+f+'))').join('\n')
  const out=evaluateMitIndicator(source,bars.slice(0,n),{interval:60000,now:16*60000})
  for(let i=0;i<n;i++){
   const k=Math.floor((i+1)/5),start=(k-1)*5
   const expected=k?[bars[start].open,bars[start+4].high,bars[start].low,bars[start+4].close,bars.slice(start,start+5).reduce((a,b)=>a+b.volume,0)]:[null,null,null,null,null]
   assert.deepEqual(out.plots.map(p=>p.points[i].value),expected)
  }
 }
 const source='//@version=6\nindicator("HTF")\nplot(request.security(syminfo.tickerid,"5",close))'
 const unclosed=evaluateMitIndicator(source,bars.slice(0,5),{interval:60000,now:4*60000+1})
 assert.equal(unclosed.plots[0].points.at(-1).value,null)
 assert.throws(()=>evaluateMitIndicator(source,[bars[0],bars[2]],{interval:60000}))
 assert.throws(()=>evaluateMitIndicator(source.replace('syminfo.tickerid','"ETH"'),bars,{interval:60000}))
 assert.throws(()=>evaluateMitIndicator(source.replace('close)','close,lookahead=barmerge.lookahead_on)'),bars,{interval:60000}))
})
test('persistent numeric accumulator is causal and rejects unsupported mutation forms',()=>{
 const source='//@version=6\nindicator("State")\nvar float sum=0\nsum := sum+close\nplot(sum)'
 const expected=rows.map((_,i)=>rows.slice(0,i+1).reduce((a,b)=>a+b.close,0))
 for(let i=1;i<=rows.length;i++)assert.deepEqual(evaluateMitIndicator(source,rows.slice(0,i)).plots[0].points.map(x=>x.value),expected.slice(0,i))
 assert.throws(()=>evaluateMitIndicator(source.replace('sum+close','ta.sma(close,3)'),rows))
 assert.throws(()=>evaluateMitIndicator(source+'\nsum := 0',rows))
})
test('public historical alert replay emits only elapsed condition events, never sends',async()=>{
 const dataset=await readFile(new URL('../public/pine/fixture.json',import.meta.url),'utf8')
 const source='//@version=6\nindicator("Alert")\nalertcondition(close>open,"Up","Up candle")'
 const result=await runMitIndicator({source,dataset,mode:'alert-replay'})
 assert.equal(result.execution,'passed');assert.equal(result.alertReplay.delivery,'none')
 const expected=JSON.parse(dataset).rows.flatMap((r,i)=>r.close>r.open?[i]:[])
 assert.deepEqual(result.alertReplay.events.map(e=>e.barIndex),expected)
 assert.equal((await runMitIndicator({source,dataset,mode:'indicator'})).execution,'not run')
})
test('public fixed market strategies fill only at next open and reconcile long/short commissions',async()=>{
 const dataset=await readFile(new URL('../public/pine/fixture.json',import.meta.url),'utf8'),bars=JSON.parse(dataset).rows
 for(const [version,side,direction] of [[5,'long',1],[6,'short',-1]]){
  const source='//@version='+version+'\nstrategy("Fixture",initial_capital=10000,default_qty_value=2,commission_type=strategy.commission.percent,commission_value=0.1)\nif bar_index == 1\n    strategy.entry("L", strategy.'+side+')\nif bar_index == 4\n    strategy.close("L")'
  const r=await runMitIndicator({source,dataset,mode:'strategy'})
  assert.equal(r.execution,'passed',r.error);assert.equal(r.strategy.trades.length,1)
  const trade=r.strategy.trades[0],commission=(bars[2].open+bars[5].open)*2*.001
  assert.equal(trade.entry_time,bars[2].timestamp);assert.equal(trade.exit_time,bars[5].timestamp)
  assert.equal(trade.size,2*direction);assert.ok(Math.abs(trade.commission-commission)<1e-12)
  assert.ok(Math.abs(r.strategy.netProfit-direction*2*(bars[5].open-bars[2].open)+commission)<1e-12)
  assert.equal((await runMitIndicator({source:source.replace('strategy.'+side+')','strategy.'+side+', limit=1)'),dataset,mode:'strategy'})).execution,'not run')
 }
})

test('advanced fixed-quantity market strategy supports independently checked partial closes',async()=>{
 const dataset=await readFile(new URL('../public/pine/fixture.json',import.meta.url),'utf8'),b=JSON.parse(dataset).rows
 const source='//@version=6\nstrategy("Partial",initial_capital=10000,default_qty_value=4,commission_type=strategy.commission.percent,commission_value=0.1)\nif bar_index == 0\n    strategy.entry("L", strategy.long)\nif bar_index == 2\n    strategy.close("L", qty_percent=50)\nif bar_index == 4\n    strategy.close("L")'
 const r=await runMitIndicator({source,dataset,mode:'advanced-strategy'})
 assert.equal(r.execution,'passed',r.error)
 assert.equal(r.compatibility,'mit_advanced_order_subset')
 assert.deepEqual(r.strategy.trades.map(t=>[t.size,t.entry_price,t.exit_price]),[[2,b[1].open,b[3].open],[2,b[1].open,b[5].open]])
 const net=[b[3].open,b[5].open].reduce((n,p)=>n+(p-b[1].open)*2-(p+b[1].open)*2*.001,0)
 assert.ok(Math.abs(r.strategy.netProfit-net)<1e-12);assert.equal(r.strategy.positionSize,0)
 assert.equal((await runMitIndicator({source,dataset,mode:'strategy'})).execution,'not run')
})
test('advanced order fills honor gap, delayed activation and reject ambiguous bracket fills',async()=>{
 const d={datasetId:'advanced',source:'controlled',symbol:'BTC',timeframe:'1',rows:[
  [100,105,95,100],[100,103,95,101],[96,99,94,98],[100,104,98,102],[103,110,102,108],[108,112,105,110],[110,111,108,109]
 ].map(([open,high,low,close],i)=>({timestamp:i*60000,open,high,low,close,volume:1}))}
 const source='//@version=6\nstrategy("Bracket",initial_capital=10000)\nif bar_index == 0\n    strategy.entry("L", strategy.long, limit=94)\nif bar_index == 2\n    strategy.exit("B", from_entry="L", limit=108, stop=92)'
 const run=(s=source)=>runMitIndicator({source:s,dataset:JSON.stringify(d),mode:'advanced-strategy'})
 let r=await run();assert.equal(r.execution,'passed',r.error);assert.deepEqual(r.strategy.trades.map(t=>[t.entry_time,t.entry_price,t.exit_time,t.exit_price,t.profit]),[[120000,94,240000,108,14]])
 d.rows[4].low=91
 r=await run();assert.equal(r.execution,'not run');assert.match(r.error,/Ambiguous same-bar/)
 d.rows[4]={...d.rows[4],open:90,low:89,high:110,close:108}
 r=await run();assert.equal(r.execution,'passed',r.error);assert.equal(r.strategy.trades[0].exit_price,90)
 d.rows[1]={...d.rows[1],open:108,high:110,low:104,close:105}
 r=await run(source.replace('limit=94','stop=105').replace('limit=108, stop=92','limit=115, stop=80'))
 assert.equal(r.execution,'passed',r.error);assert.equal(r.strategy.openTrades[0].entry_price,108)
})

test('MIT public runner verifies all ten existing indicator fixtures and preserves causality',async()=>{
 const {extendedFixtureScript,verifyExtended}=await import('../public/pine/verification.mjs')
 const dataset=await readFile(new URL('../public/pine/fixture.json',import.meta.url),'utf8'),d=JSON.parse(dataset)
 const result=await runMitIndicator({source:extendedFixtureScript,dataset,mode:'indicator'})
 assert.equal(result.execution,'passed',result.error)
 const checks=verifyExtended(dataset,result.plots)
 assert.equal(checks.length,10)
 assert.ok(checks.every(c=>c.passed),JSON.stringify(checks))
 for(const version of [5,6])for(let n=1;n<=d.rows.length;n++){
  const r=await runMitIndicator({source:extendedFixtureScript.replace('//@version=6','//@version='+version),dataset:JSON.stringify({...d,rows:d.rows.slice(0,n)}),mode:'indicator'})
  assert.equal(r.execution,'passed',r.error)
  assert.deepEqual(r.plots,result.plots.map(p=>({...p,points:p.points.slice(0,n)})))
 }
})
test('windowed indicators reject unsupported dynamic lengths and internal NA',()=>{
 for(const code of ['plot(ta.atr(bar_index))','plot(ta.highest(bar_index==3?na:close,2))','plot(ta.cci(close,0))','plot(ta.stoch(close,high,low,bar_index))'])assert.throws(()=>vals(code),undefined,code)
 near(vals('plot(ta.lowest(low,3))')[0],[null,null,8,9,9,12])
 near(vals('plot(ta.roc(close,3))')[0],[null,null,null,50,100*(14/12-1),100*(20/11-1)])
})

test('bounded user-defined expressions, float declarations and BB/MACD tuples are causal',()=>{
 const code='f(x,n) => ta.sma(x,n)\ng(x) => f(x,3)+1\nfloat a=g(close)\n[m,u,l]=ta.bb(close,3,2)\n[d,s,h]=ta.macd(close,2,3,2)\nplot(a)\nplot(m)\nplot(u)\nplot(l)\nplot(d)\nplot(s)\nplot(h)'
 for(const version of [5,6]){
  const full=vals(code,rows,version)
  near(full[0],[null,null,12,41/3,43/3,52/3])
  for(let i=0;i<rows.length;i++){
   if(i<2){assert.equal(full[1][i],null);continue}
   const w=rows.slice(i-2,i+1).map(x=>x.close),m=w.reduce((a,b)=>a+b,0)/3,sd=Math.sqrt(w.reduce((a,b)=>a+(b-m)**2,0)/3)
   near([full[1][i],full[2][i],full[3][i]],[m,m+2*sd,m-2*sd])
  }
  // First fast EMA = 11; next fast EMA = 11, slow EMA = 11.
  // The first MACD signal is the mean of the two earliest MACD values.
  near(full[4],[null,null,0,2/3,7/18,131/108])
  near(full[5],[null,null,null,1/3,10/27,151/162])
  near(full[6],[null,null,null,1/3,1/54,91/324])
  for(let n=1;n<=rows.length;n++)assert.deepEqual(vals(code,rows.slice(0,n),version),full.map(x=>x.slice(0,n)))
 }
})
test('bounded functions have isolated call scopes and reject recursion, invalid arity, invalid tuples, and conditional TA',()=>{
 const p=vals('f(x) => x*2\nplot(f(close))\nplot(f(volume))')
 near(p[0],rows.map(r=>r.close*2));near(p[1],rows.map(r=>r.volume*2))
 for(const code of ['f(x) => f(x)\nplot(f(close))','f(x) => x\nplot(f(close,1))','f(x,x) => x\nplot(f(close,1))','[a,a,b]=ta.bb(close,3,2)\nplot(a)','[a,b]=ta.bb(close,3,2)\nplot(a)','[a,b,c]=ta.macd(close,3,2,1)\nplot(a)','f(x) => ta.sma(x,3)\nplot(close>open?f(close):close)','float x=true\nplot(x)'])assert.throws(()=>vals(code),undefined,code)
})

test('higher-timeframe indicators use completed higher buckets and not repeated lower samples',()=>{
 const bars=Array.from({length:22},(_,i)=>({openTime:i*60000,open:i+10,high:i+12,low:i+9,close:i+11,volume:i+1}))
 const expr='plot(request.security(syminfo.tickerid,"5",ta.sma(close,2)))\nplot(request.security(syminfo.tickerid,"5",ta.ema(close,2)))'
 for(const version of [5,6]){
  const source='//@version='+version+'\nindicator("Higher")\n'+expr
  const full=evaluateMitIndicator(source,bars,{interval:60000,now:22*60000}).plots
  const expected=[...Array(9).fill(null),...Array(5).fill(17.5),...Array(5).fill(22.5),...Array(3).fill(27.5)]
  near(full[0].points.map(p=>p.value),expected);near(full[1].points.map(p=>p.value),expected)
  for(let n=1;n<=bars.length;n++){
   const actual=evaluateMitIndicator(source,bars.slice(0,n),{interval:60000,now:22*60000}).plots
   assert.deepEqual(actual,full.map(p=>({...p,points:p.points.slice(0,n)})))
  }
  const forming=evaluateMitIndicator(source,bars.slice(0,10),{interval:60000,now:9*60000+1})
  assert.equal(forming.plots[0].points.at(-1).value,null)
 }
 const rejected='//@version=6\nindicator("No nested requests")\nplot(request.security(syminfo.tickerid,"5",request.security(syminfo.tickerid,"60",close)))'
 assert.throws(()=>evaluateMitIndicator(rejected,bars,{interval:60000}))
})

test('bounded per-bar loop supports literal history aggregation, resets on each bar and is causal',()=>{
 const code='float total=0.0\nfor i=0 to 2\n    total := total+close[i]\nplot(total)'
 for(const version of [5,6]){
  const full=vals(code,rows,version)[0]
  near(full,[null,null,33,38,40,49])
  for(let n=1;n<=rows.length;n++)assert.deepEqual(vals(code,rows.slice(0,n),version)[0],full.slice(0,n))
 }
 near(vals('float total=0.0\nfor i=0 to 2 by 2\n    total := total+close[i]\nplot(total)')[0],[null,null,21,27,25,35])
})
test('conditional persistent state and prior-bar state are causal',()=>{
 const bars=rows.map((r,i)=>({...r,open:i%2===0?r.close-1:r.close+1,high:r.close+2,low:r.close-2}))
 const code='var float sum=0\nif close > open\n    sum := sum+volume\nelse\n    sum := sum-volume\nplot(sum)'
 for(const version of [5,6]){
  const expected=[1,-1,2,-2,3,-3]
  near(vals(code,bars,version)[0],expected)
  for(let n=1;n<=bars.length;n++)assert.deepEqual(vals(code,bars.slice(0,n),version)[0],expected.slice(0,n))
  near(vals('var float x=0\nx := nz(x[1])+close\nplot(x)',rows,version)[0],[10,22,33,48,62,82])
  near(vals('var float x=0\nif close>open\n    x := x+1\nplot(x)',bars,version)[0],[1,1,2,2,3,3])
 }
})
test('loop and conditional subset rejects unsupported bounds, side effects and malformed blocks',()=>{
 for(const code of [
  'float x=0\nfor i=0 to 500\n    x := x+close[i]\nplot(x)',
  'float x=0\nfor i=0 to bar_index\n    x := x+1\nplot(x)',
  'float x=0\nfor i=0 to 2\n  x := x+1\nplot(x)',
  'var float x=0\nif close>open\n    y := 1\nplot(x)',
  'var float x=0\nif close>open\n    x := ta.sma(close,3)\nplot(x)',
  'float x=0\nwhile true\n    x := x+1\nplot(x)'
 ])assert.throws(()=>vals(code),undefined,code)
})

test('extended math and rolling TA functions match independent arithmetic across all prefixes',()=>{
 const code='plot(math.max(close,open,high))\nplot(math.min(close,open,low))\nplot(math.avg(close,open))\nplot(math.pow(volume,2))\nplot(math.sum(close,3))\nplot(ta.mom(close,2))\nplot(ta.variance(close,3))\nplot(ta.dev(close,3))\nplot(ta.vwma(close,3))\nplot(ta.highest(3))\nplot(ta.lowest(3))\nplot(ta.linreg(close,3,0))'
 for(const version of [5,6]){
  const out=vals(code,rows,version)
  near(out[0],rows.map(r=>r.high));near(out[1],rows.map(r=>r.low))
  near(out[2],rows.map(r=>r.close-.5));near(out[3],[1,4,9,16,25,36])
  near(out[4],[null,null,33,38,40,49]);near(out[5],[null,null,1,3,3,5])
  near(out[6],[null,null,2/3,26/9,26/9,62/9])
  near(out[7],[null,null,2/3,14/9,14/9,22/9])
  near(out[8],[null,null,67/6,117/9,163/12,250/15])
  near(out[9],[null,null,13,16,16,21]);near(out[10],[null,null,8,9,9,12])
  near(out[11],[null,null,11.5,85/6,89/6,113/6])
  for(let n=1;n<=rows.length;n++)assert.deepEqual(vals(code,rows.slice(0,n),version),out.map(x=>x.slice(0,n)))
 }
})
test('barssince, valuewhen and cross are causal; occurrence bounds and invalid math rejected',()=>{
 const code='up=close>12\nplot(ta.barssince(up))\nplot(ta.valuewhen(up,close,0))\nplot(ta.valuewhen(up,close,1))\nplot(ta.cross(close,12)?1:0)'
 for(const version of [5,6]){
  const out=vals(code,rows,version)
  near(out[0],[null,null,null,0,0,0]);near(out[1],[null,null,null,15,14,20]);near(out[2],[null,null,null,null,15,14]);near(out[3],[0,0,1,1,0,0])
  for(let n=1;n<=rows.length;n++)assert.deepEqual(vals(code,rows.slice(0,n),version),out.map(x=>x.slice(0,n)))
 }
 for(const code of ['plot(ta.valuewhen(close>12,close,bar_index))','plot(ta.valuewhen(close>12,close,500))','plot(math.pow(close,2,3))','plot(ta.linreg(close,1,0))'])assert.throws(()=>vals(code),undefined,code)
})

test('input.source, cumulative volume, true range and explicit NA state run on both versions',()=>{
 const bars=rows.map((r,i)=>({...r,open:r.close-1}))
 const code='src=input.source(hl2,title="Source")\nvar float peak=na\npeak := na(peak)?close:peak>close?peak:close\nplot(src)\nplot(ta.cum(volume))\nplot(ta.tr)\nplot(ta.tr(true))\nplot(peak)'
 for(const version of [5,6]){
  const out=vals(code,bars,version)
  near(out[0],bars.map(r=>(r.high+r.low)/2));near(out[1],[1,3,6,10,15,21])
  near(out[2],[null,3,3,5,3,7]);near(out[3],[3,3,3,5,3,7])
  near(out[4],[10,12,12,15,15,20])
  for(let n=1;n<=bars.length;n++)assert.deepEqual(vals(code,bars.slice(0,n),version),out.map(x=>x.slice(0,n)))
 }
 for(const code of ['plot(input.source(close+1))','plot(ta.tr(close>open))','var float x=na\nx := ta.sma(close,3)\nplot(x)'])assert.throws(()=>vals(code),undefined,code)
})

test('new unary math functions, NA propagation and higher-context rolling volume are bounded',()=>{
 const unary=['log10','exp','ceil','floor','round','sign','sin','cos','tan','asin','acos','atan']
 for(const version of [5,6]){
  const out=vals(unary.map(n=>'plot(math.'+n+'(0.5))').join('\n'),rows,version)
  const expected=[Math.log10(.5),Math.exp(.5),1,0,1,1,Math.sin(.5),Math.cos(.5),Math.tan(.5),Math.asin(.5),Math.acos(.5),Math.atan(.5)]
  out.forEach((v,i)=>near(v,rows.map(()=>expected[i])))
  near(vals('plot(math.pow(close[1],0))',rows,version)[0],[null,1,1,1,1,1])
  near(vals('plot(ta.vwma(close,2))',rows.map(r=>({...r,volume:0})),version)[0],rows.map(()=>null))
  const bars=Array.from({length:12},(_,i)=>({openTime:i*60000,open:i+10,high:i+12,low:i+9,close:i+11,volume:i+1}))
  const source='//@version='+version+'\nindicator("HTF")\nplot(request.security(syminfo.tickerid,"5",ta.vwma(close,2)))'
  const full=evaluateMitIndicator(source,bars,{interval:60000,now:12*60000}).plots[0].points.map(x=>x.value)
  near(full,[...Array(9).fill(null),...Array(3).fill(205/11)])
  for(let n=1;n<=bars.length;n++)assert.deepEqual(evaluateMitIndicator(source,bars.slice(0,n),{interval:60000,now:12*60000}).plots[0].points.map(x=>x.value),full.slice(0,n))
 }
})

test('bounded float arrays execute mutations in bar order and preserve persistent versus reset semantics',()=>{
 const persistent='var a=array.new_float(3,0)\narray.shift(a)\narray.push(a,close)\nplot(array.avg(a))\nplot(array.get(a,0))\nplot(array.last(a))\nplot(array.size(a))'
 const reset='a=array.new_float(0)\narray.push(a,close)\narray.unshift(a,open)\narray.insert(a,1,high)\narray.set(a,0,low)\narray.reverse(a)\narray.remove(a,1)\nplot(array.sum(a))\nplot(array.max(a))\nplot(array.min(a))\nplot(array.first(a))'
 for(const v of [5,6]){
  const p=vals(persistent,rows,v)
  near(p[0],[10/3,22/3,11,38/3,40/3,49/3]);near(p[1],[0,0,10,12,11,15]);near(p[2],rows.map(r=>r.close));near(p[3],rows.map(()=>3))
  const r=vals(reset,rows,v)
  near(r[0],rows.map(r=>r.close+r.low));near(r[1],rows.map(r=>r.close));near(r[2],rows.map(r=>r.low));near(r[3],rows.map(r=>r.close))
  for(let n=1;n<=rows.length;n++)for(const [code,full] of [[persistent,p],[reset,r]])assert.deepEqual(vals(code,rows.slice(0,n),v),full.map(a=>a.slice(0,n)))
 }
})
test('bounded arrays reject aliasing, out of range, unsupported mutating calls, overflow and post-read writes',()=>{
 for(const code of ['var a=array.new_float(0)\narray.pop(a)\nplot(array.size(a))','a=array.new_float(513)\nplot(array.size(a))','a=array.new_float(512,0)\narray.push(a,1)\nplot(array.size(a))','a=array.new_float(1,0)\nplot(array.get(a,1))','a=array.new_float(1,0)\nx=array.avg(a)\narray.push(a,1)\nplot(x)','a=array.new_float(1,0)\narray.sort(a)\nplot(array.size(a))','a=array.new_float(1,0)\na=1\nplot(a)'])assert.throws(()=>vals(code),undefined,code)
})

test('generic float arrays support conditional rolling window maintenance',()=>{
 const code='var array<float> a=array.new<float>(0)\narray.push(a,close)\nif array.size(a)>3\n    array.shift(a)\nplot(array.avg(a))\nplot(array.size(a))'
 for(const v of [5,6]){
  const out=vals(code,rows,v)
  near(out[0],[10,11,11,38/3,40/3,49/3]);near(out[1],[1,2,3,3,3,3])
  for(let n=1;n<=rows.length;n++)assert.deepEqual(vals(code,rows.slice(0,n),v),out.map(a=>a.slice(0,n)))
 }
})

test('bounded map and matrix execute the pinned feature-matrix fixture on both versions',async()=>{
 const src=await readFile(new URL('../node_modules/@opus-aether-ai/pine-transpiler/fixtures/feature-matrix/map-matrix-basic.pine',import.meta.url),'utf8')
 for(const v of [5,6]){
  const code=src.replace('//@version=6','//@version='+v)
  const run=r=>evaluateMitIndicator(code,r).plots[0].points.map(p=>p.value)
  near(run(rows),rows.map(r=>r.close+r.open))
  for(let n=1;n<=rows.length;n++)assert.deepEqual(run(rows.slice(0,n)),run(rows).slice(0,n))
 }
})
test('map and matrix operations enforce shape, types, missing keys and snapshot boundaries',()=>{
 const code='var m=map.new<string,float>()\nmap.put(m,"x",close)\nmap.put(m,"y",open)\nmap.remove(m,"x")\nplot(map.get(m,"x"))\nplot(map.get(m,"y"))\nplot(map.contains(m,"y")?1:0)\nplot(map.size(m))\nmx=matrix.new<float>(2,2,close)\nmatrix.set(mx,0,1,open)\nplot(matrix.avg(mx))\nplot(matrix.get(mx,0,1))'
 for(const v of [5,6]){
  const p=vals(code,rows,v)
  near(p[0],rows.map(()=>null));near(p[1],rows.map(r=>r.open));near(p[2],rows.map(()=>1));near(p[3],rows.map(()=>1));near(p[4],rows.map(r=>(3*r.close+r.open)/4));near(p[5],rows.map(r=>r.open))
 }
 for(const code of ['m=map.new<float,float>()\nplot(map.size(m))','m=map.new<string,float>()\nmap.put(m,close,1)\nplot(map.size(m))','mx=matrix.new<float>(32,32,0)\nplot(matrix.rows(mx))','mx=matrix.new<float>(2,2,0)\nmatrix.set(mx,2,0,1)\nplot(matrix.rows(mx))','mx=matrix.new<float>(2,2,0)\nplot(matrix.get(mx,0,2))','m=map.new<string,float>()\nx=m\nplot(map.size(x))'])assert.throws(()=>vals(code),undefined,code)
})

test('advanced strategies freeze dynamic quantity and limit values at signal time',async()=>{
 const dataset=await readFile(new URL('../public/pine/fixture.json',import.meta.url),'utf8'),bars=JSON.parse(dataset).rows
 for(const v of [5,6]){
  const source='//@version='+v+'\nstrategy("Dynamic",initial_capital=10000)\nq=volume\nif bar_index == 1\n    strategy.entry("L",strategy.long,qty=q)\nif bar_index == 4\n    strategy.close("L")'
  const r=await runMitIndicator({source,dataset,mode:'advanced-strategy'})
  assert.equal(r.execution,'passed',r.error)
  assert.equal(r.strategy.trades[0].size,bars[1].volume)
  assert.equal(r.strategy.trades[0].entry_price,bars[2].open)
  assert.equal(r.strategy.trades[0].exit_price,bars[5].open)
  const strict=await runMitIndicator({source,dataset,mode:'strategy'})
  assert.equal(strict.execution,'not run')
  const bad=await runMitIndicator({source:source.replace('q=volume','q=close[2]'),dataset,mode:'advanced-strategy'})
  assert.equal(bad.execution,'not run')
 }
 const d={datasetId:'dynamic-limit',source:'controlled',symbol:'BTC',timeframe:'1',rows:[
  [100,105,95,100],[100,103,95,101],[96,99,94,98],[100,104,98,102],[103,110,102,108],[108,112,105,110]
 ].map(([open,high,low,close],i)=>({timestamp:i*60000,open,high,low,close,volume:1}))}
 const source='//@version=6\nstrategy("Dynamic limit",initial_capital=10000)\np=close-6\nif bar_index == 0\n    strategy.entry("L",strategy.long,limit=p)\nif bar_index == 3\n    strategy.close("L")'
 const r=await runMitIndicator({source,dataset:JSON.stringify(d),mode:'advanced-strategy'})
 assert.equal(r.execution,'passed',r.error);assert.equal(r.strategy.trades[0].entry_price,94);assert.equal(r.strategy.trades[0].entry_time,120000)
})

test('immutable float user types and pure receiver methods execute pinned feature fixture',async()=>{
 const fixture=await readFile(new URL('../node_modules/@opus-aether-ai/pine-transpiler/fixtures/feature-matrix/method-on-user-type.pine',import.meta.url),'utf8')
 const code='type point\n    float x\n    float y=2\nmethod dist(point this) =>\n    math.sqrt(this.x*this.x+this.y*this.y)\np=point.new(close)\nplot(p.x)\nplot(p.y)\nplot(p.dist())'
 for(const v of [5,6]){
  const p=vals(code,rows,v)
  near(p[0],rows.map(r=>r.close));near(p[1],rows.map(()=>2));near(p[2],rows.map(r=>Math.sqrt(r.close**2+4)))
  const r=evaluateMitIndicator(fixture.replace('//@version=6','//@version='+v),rows)
  near(r.plots[0].points.map(p=>p.value),rows.map(()=>5))
  for(let n=1;n<=rows.length;n++)assert.deepEqual(vals(code,rows.slice(0,n),v),p.map(a=>a.slice(0,n)))
 }
 for(const body of ['type t\n    int x\np=t.new(1.5)\nplot(p.x)','type t\n    float x\nvar p=t.new(true)\nplot(p.x)','type t\n    float x\np=t.new(1)\np.x:=true\nplot(p.x)','type t\n    float x\np=t.new(true)\nplot(p.x)'])assert.throws(()=>vals(body),undefined,body)
})

test('explicit offline external market context maps only completed bars without inventing missing data',async()=>{
 const base={datasetId:'base',source:'controlled',symbol:'BTC',timeframe:'1',rows:Array.from({length:16},(_,i)=>({timestamp:i*60000,open:10,high:12,low:9,close:11,volume:1}))}
 const context={datasetId:'external',source:'controlled',symbol:'ETH',timeframe:'5',rows:[20,30].map((close,i)=>({timestamp:i*300000,open:close,high:close,low:close,close,volume:1}))}
 for(const v of [5,6]){
  const source='//@version='+v+'\nindicator("External")\nplot(request.security("ETH","5",close))\nplot(request.security("ETH","5",ta.sma(close,2)))'
  const run=(rows,contexts=[context])=>runMitIndicator({source,dataset:JSON.stringify({...base,rows,contexts}),mode:'indicator'})
  const full=await run(base.rows);assert.equal(full.execution,'passed',full.error)
  near(full.plots[0].points.map(p=>p.value),[...Array(4).fill(null),...Array(5).fill(20),...Array(5).fill(30),null,null])
  near(full.plots[1].points.map(p=>p.value),[...Array(9).fill(null),...Array(5).fill(25),null,null])
  for(let n=1;n<=base.rows.length;n++){
   const r=await run(base.rows.slice(0,n));assert.equal(r.execution,'passed',r.error)
   assert.deepEqual(r.plots,full.plots.map(p=>({...p,points:p.points.slice(0,n)})))
  }
  assert.equal((await run(base.rows,[])).execution,'not run')
  assert.equal((await run(base.rows,[context,context])).execution,'not run')
 }
})

test('offline dynamic request contexts select causally, with v5 opt-in and bounded string inputs',async()=>{
 const base={datasetId:'base',source:'controlled',symbol:'BTC',timeframe:'1',rows:Array.from({length:6},(_,i)=>({timestamp:i*60000,open:10,high:12,low:9,close:i%2?11:9,volume:1}))}
 const contexts=['ETH','SOL'].map((symbol,j)=>({...base,datasetId:symbol,symbol,rows:base.rows.map((r,i)=>({...r,open:20+j*100+i,high:20+j*100+i,low:20+j*100+i,close:20+j*100+i}))}))
 const body='a=input.symbol("ETH","Asset")\nb=input.symbol("SOL","Other")\nt=input.timeframe("1")\nplot(request.security(close>open?a:b,t,close))'
 const run=(version,decl,rows=base.rows)=>runMitIndicator({source:'//@version='+version+'\n'+decl+'\n'+body,dataset:JSON.stringify({...base,rows,contexts}),mode:'indicator'})
 for(const [v,decl] of [[6,'indicator("Dynamic")'],[5,'indicator("Dynamic",dynamic_requests=true)']]){
  const r=await run(v,decl);assert.equal(r.execution,'passed',r.error)
  near(r.plots[0].points.map(p=>p.value),[120,21,122,23,124,25])
  for(let n=1;n<=base.rows.length;n++)assert.deepEqual((await run(v,decl,base.rows.slice(0,n))).plots,r.plots.map(p=>({...p,points:p.points.slice(0,n)})))
 }
 assert.equal((await run(5,'indicator("Static")')).execution,'not run')
 assert.equal((await run(6,'indicator("Static",dynamic_requests=false)')).execution,'not run')
})

test('static plot colors, line width and horizontal lines retain actual render metadata',()=>{
 for(const v of [5,6]){
  const source='//@version='+v+'\nindicator("Styled")\nplot(close,title="Price",color=color.new(color.red,50),linewidth=2)\nhline(12,title="Level",color=color.blue,linestyle=hline.style_dashed)'
  const r=evaluateMitIndicator(source,rows)
  assert.deepEqual(r.plots[0].visual,{color:'#F2364580',size:2})
  assert.deepEqual(r.plots[1].visual,{color:'#2196F3',style:'dashed',dashedValue:[4,4]})
  near(r.plots[1].points.map(x=>x.value),rows.map(()=>12))
 }
 for(const code of ['plot(close,linewidth=0)','plot(close,color=color.new(color.red,101))','plot(close,style=plot.style_invalid)','hline(close)','plot(close,title="a",title="b")'])assert.throws(()=>vals(code),undefined,code)
})

test('multi-statement functions, user tuples, ignored tuple slots and switch expressions are causal',()=>{
 const code='f(x,n) =>\n    a=x*2\n    b=a+n\n    b\ng(x) =>\n    a=f(x,1)\n    [a,x+1,x*3]\n[a,_,c]=g(close)\ns=switch bar_index\n    0 => 10\n    1 => 20\n    => 30\nt=switch\n    close>12 => 1\n    => 0\nplot(a)\nplot(c)\nplot(s)\nplot(t)'
 for(const v of [5,6]){
  const p=vals(code,rows,v)
  near(p[0],rows.map(r=>r.close*2+1));near(p[1],rows.map(r=>r.close*3));near(p[2],[10,20,30,30,30,30]);near(p[3],rows.map(r=>r.close>12?1:0))
  for(let n=1;n<=rows.length;n++)assert.deepEqual(vals(code,rows.slice(0,n),v),p.map(a=>a.slice(0,n)))
 }
 for(const code of ['f(x) => [x,x+1]\nplot(f(close))','f(x) => x\n[a,b]=f(close)\nplot(a)','f(x) =>\n    a=x\n    a := 2\n    a\nplot(f(close))','x=switch\n    => 1\n    close>open => 2\nplot(x)'])assert.throws(()=>vals(code),undefined,code)
})

test('nested bounded loops, descending for, while, multiple statements and persistent loops run in source order',()=>{
 const code='float x=0\nfor i=0 to 2\n    for j=0 to 1\n        x := x+i+j\n        x := x+1\nfloat y=0\nfor i=2 to 0\n    y := y*10+i\nfloat w=0\nwhile w<3\n    w := w+1\nvar float z=0\nfor i=0 to 2\n    if close>12\n        z := z+1\n    else\n        z := z+2\nplot(x)\nplot(y)\nplot(w)\nplot(z)'
 for(const v of [5,6]){
  const p=vals(code,rows,v)
  near(p[0],rows.map(()=>15));near(p[1],rows.map(()=>210));near(p[2],rows.map(()=>3));near(p[3],[6,12,18,21,24,27])
  for(let n=1;n<=rows.length;n++)assert.deepEqual(vals(code,rows.slice(0,n),v),p.map(a=>a.slice(0,n)))
 }
 for(const code of ['float x=0\nfor i=0 to 15\n    for j=0 to 15\n        x := x+1\nplot(x)','float x=0\nwhile true\n    x := x+1\nplot(x)','float x=0\nfor i=0 to 2\n    for i=0 to 2\n        x := x+1\nplot(x)'])assert.throws(()=>vals(code),undefined,code)
})

test('advanced market pyramiding, FIFO partial closes, reversal and close_all reconcile fills',async()=>{
 const d={datasetId:'multi',source:'controlled',symbol:'BTC',timeframe:'1',rows:Array.from({length:10},(_,i)=>({timestamp:i*60000,open:100+i,high:102+i,low:99+i,close:101+i,volume:1}))}
 const run=(source)=>runMitIndicator({source,dataset:JSON.stringify(d),mode:'advanced-strategy'})
 for(const v of [5,6]){
  const source='//@version='+v+'\nstrategy("Multi",initial_capital=10000,pyramiding=2,commission_type=strategy.commission.percent,commission_value=0.1)\nif bar_index == 0 or bar_index == 1 or bar_index == 2\n    strategy.entry("L",strategy.long,qty=2)\nif bar_index == 3\n    strategy.close("L",qty=1)\nif bar_index == 5\n    strategy.entry("S",strategy.short,qty=3)\nif bar_index == 7\n    strategy.close_all()'
  const r=await run(source);assert.equal(r.execution,'passed',r.error)
  const expected=[[101,104,1],[101,106,1],[102,106,2],[106,108,-3]]
  assert.deepEqual(r.strategy.trades.map(t=>[t.entry_price,t.exit_price,t.size]),expected)
  const pnl=expected.reduce((n,[a,b,q])=>n+(b-a)*q-(a+b)*Math.abs(q)*.001,0)
  assert.ok(Math.abs(r.strategy.netProfit-pnl)<1e-10);assert.equal(r.strategy.positionSize,0)
  assert.equal((await run(source.replace('pyramiding=2','pyramiding=11'))).execution,'not run')
  assert.equal((await run(source.replace('qty=2)','qty=2,limit=0)'))).execution,'not run')
  assert.equal((await runMitIndicator({source,dataset:JSON.stringify(d),mode:'strategy'})).execution,'not run')
 }
})

test('line, box, label, fill and table objects produce bounded concrete render records',async()=>{
 for(const v of [5,6]){
  const src='//@version='+v+'\nindicator("Objects",overlay=true,max_lines_count=2)\nln=line.new(bar_index,high,bar_index+1,low)\nln.set_x2(bar_index+2)\nln.set_color(color.orange)\nvar l=line.new(0,close,1,close)\nline.set_xy2(l,bar_index,close)\nbox.new(bar_index-1,high,bar_index,low,bgcolor=color.new(color.blue,80))\nlabel.new(bar_index,high,"Hi",color=color.red)\np=plot(close)\nq=plot(open)\nfill(p,q,color.new(color.blue,80))\nvar t=table.new(position.top_right,2,2)\nif barstate.islast\n    table.cell(t,0,0,"A")\n    table.cell(t,1,0,"B")\n    table.merge_cells(t,0,0,1,0)'
  const r=evaluateMitIndicator(src,rows)
  assert.deepEqual(r.drawings.filter(d=>d.kind==='line').map(d=>d.coords),[[4,15,6,12],[5,21,7,18]])
  assert.equal(r.drawings.filter(d=>d.kind==='box').at(-1).background,'#2196F333')
  assert.equal(r.drawings.filter(d=>d.kind==='label').at(-1).text,'Hi')
  assert.deepEqual(r.fills,[{a:0,b:1,color:'#2196F333'}])
  const table=r.drawings.find(d=>d.kind==='table');assert.equal(table.cells.length,2);assert.deepEqual(table.merges,[{col:0,row:0,endCol:1,endRow:0}])
  const persistent=evaluateMitIndicator('//@version='+v+'\nindicator("Persistent")\nvar l=line.new(0,close,1,close)\nline.set_xy2(l,bar_index,close)',rows)
  assert.deepEqual(persistent.drawings[0].coords,[0,10,5,20])
  const fixture=await readFile(new URL('../node_modules/@opus-aether-ai/pine-transpiler/fixtures/feature-matrix/table-cell-merge.pine',import.meta.url),'utf8')
  assert.equal(evaluateMitIndicator(fixture.replace('//@version=6','//@version='+v),rows).drawings[0].merges.length,1)
 }
 for(const code of ['line.new(bar_index,high,bar_index+501,low)','p=plot(close)\nfill(p,unknown,color.red)','var t=table.new(position.top_right,20,2)\nif barstate.islast\n    table.cell(t,0,0,"A")','ln=line.new(0,close,1,close)\nln.set_color(color.invalid)'])assert.throws(()=>vals(code),undefined,code)
})

test('advanced pending entry and bracket cancellation takes effect after the signal bar',async()=>{
 const d={datasetId:'cancel',source:'controlled',symbol:'BTC',timeframe:'1',rows:[100,100,90,100,100,100].map((open,i)=>({timestamp:i*60000,open,high:open+1,low:open-1,close:open,volume:1}))}
 for(const v of [5,6])for(const cancel of ['strategy.cancel("L")','strategy.cancel_all()']){
  const source='//@version='+v+'\nstrategy("Cancel")\nif bar_index == 0\n    strategy.entry("L",strategy.long,limit=95)\nif bar_index == 1\n    '+cancel+'\nif bar_index == 4\n    strategy.close("L")'
  const r=await runMitIndicator({source,dataset:JSON.stringify(d),mode:'advanced-strategy'})
  assert.equal(r.execution,'passed',r.error);assert.equal(r.strategy.positionSize,0);assert.deepEqual(r.strategy.pending,[]);assert.deepEqual(r.strategy.trades,[])
  const control=await runMitIndicator({source:source.replace('if bar_index == 1','if bar_index == 3'),dataset:JSON.stringify(d),mode:'advanced-strategy'})
  assert.equal(control.execution,'passed',control.error);assert.equal(control.strategy.trades[0].entry_price,90)
 }
 const source='//@version=6\nstrategy("Bracket cancel")\nif bar_index == 0\n    strategy.entry("L",strategy.long)\nif bar_index == 1\n    strategy.exit("X",from_entry="L",limit=120,stop=80)\nif bar_index == 2\n    strategy.cancel("X")\nif bar_index == 3\n    strategy.close("L")'
 const r=await runMitIndicator({source,dataset:JSON.stringify(d),mode:'advanced-strategy'})
 assert.equal(r.execution,'passed',r.error);assert.equal(r.strategy.trades[0].exit_time,240000)
})

test('joint persistent state updates multiple numeric variables in exact source order',()=>{
 const code='var float x=0\nvar int n=0\nif close>12\n    x := x+close\n    n := n+1\nelse\n    x := x+1\nx := x+n\nplot(x)\nplot(n)'
 for(const v of [5,6]){
  const r=vals(code,rows,v),expected=[];let x=0,n=0
  for(const b of rows){if(b.close>12){x+=b.close;n++}else x++;x+=n;expected.push(x)}
  near(r[0],expected);near(r[1],[0,0,0,1,2,3])
  for(let i=1;i<=rows.length;i++)assert.deepEqual(vals(code,rows.slice(0,i),v),r.map(a=>a.slice(0,i)))
 }
 assert.throws(()=>vals('var int n=0\nn := n+0.5\nplot(n)'))
})

test('typed collections, contiguous reference aliases, read-only function references, mutable records and dynamic text',()=>{
 const code='var array<int> a=array.new<int>(0)\nb=a\narray.push(b,bar_index)\nf(x) => array.get(x,0)\nplot(f(a))\nplot(array.size(b))\nz=array.new_bool(1,true)\nplot(array.get(z,0)?1:0)\ns=array.new_string(1,"ABC")\nplot(str.length(array.get(s,0)))\nm=map.new<int,float>()\nmap.put(m,bar_index,close)\nplot(map.get(m,bar_index))\ntype counter\n    int count\n    float value\nvar counter c=counter.new(0,0)\nalias=c\nalias.count:=c.count+1\nc.value:=c.value+close\nplot(c.count)\nplot(alias.value)\nlabel.new(bar_index,high,"Close "+str.tostring(close))'
 for(const v of [5,6]){
  const result=evaluateMitIndicator('//@version='+v+'\nindicator("Typed")\n'+code,rows)
  const p=result.plots.map(x=>x.points.map(p=>p.value))
  near(p[0],rows.map(()=>0));near(p[1],[1,2,3,4,5,6]);near(p[2],rows.map(()=>1));near(p[3],rows.map(()=>3));near(p[4],rows.map(x=>x.close));near(p[5],[1,2,3,4,5,6]);near(p[6],[10,22,33,48,62,82])
  assert.equal(result.drawings.at(-1).text,'Close 20')
  near(vals('var float n=0\nif close>open\n    b=close*2\n    n:=n+b\nplot(n)',rows,v)[0],[20,44,66,96,124,164])
 }
 for(const code of ['a=array.new_int(1,1.5)\nplot(array.size(a))','a=array.new_bool(1,true)\nplot(array.sum(a))','m=map.new<int,float>()\nmap.put(m,"x",1)\nplot(map.size(m))','type t\n    int n\np=t.new(0)\np.n:=0.5\nplot(p.n)'])assert.throws(()=>vals(code),undefined,code)
})

test('advanced multi-entry conditional orders, stop-limit activation and independent bracket fills',async()=>{
 const values=[[100,102,99,100],[100,101,94,96],[96,101,95,100],[100,107,99,105],[105,109,104,108],[108,109,106,107],[107,115,106,114],[114,116,113,115]]
 const d={datasetId:'multi-conditional',source:'controlled',symbol:'BTC',timeframe:'1',rows:values.map(([open,high,low,close],i)=>({timestamp:i*60000,open,high,low,close,volume:1}))}
 const run=(source)=>runMitIndicator({source,dataset:JSON.stringify(d),mode:'advanced-strategy'})
 for(const v of [5,6]){
  const source='//@version='+v+'\nstrategy("Conditional multi",pyramiding=2)\nif bar_index == 0\n    strategy.entry("A",strategy.long,limit=95)\nif bar_index == 1\n    strategy.entry("B",strategy.long,stop=103,limit=104)\nif bar_index == 3\n    strategy.exit("X",from_entry="A",limit=108,stop=90)\nif bar_index == 4\n    strategy.exit("Y",from_entry="B",limit=114,stop=100)'
  const r=await run(source);assert.equal(r.execution,'passed',r.error)
  assert.deepEqual(r.strategy.trades.map(t=>[t.entry_id,t.entry_price,t.exit_price,t.size]),[['A',95,108,1],['B',103,114,1]])
  assert.equal(r.strategy.netProfit,24);assert.equal(r.strategy.positionSize,0)
  const bad=await run(source.replace('limit=104','limit=99'));assert.equal(bad.execution,'not run')
 }
})

test('explicit version-pinned library packs resolve typed pure exports and transitive dependencies without network',async()=>{
 const dataset=JSON.parse(await readFile(new URL('../public/pine/fixture.json',import.meta.url),'utf8'))
 const libraries=[
  {id:'owner/Math/1',source:'//@version=6\nlibrary("Math")\nexport twice(float x) => x*2'},
  {id:'owner/Composite/2',source:'//@version=6\nlibrary("Composite")\nimport owner/Math/1 as m\nhelper(float x) => m.twice(x)\nexport scaled(float x,int n) =>\n    y=helper(x)*n\n    [y,x+1]'}
 ]
 for(const v of [5,6]){
  const source='//@version='+v+'\nindicator("Import")\nimport owner/Composite/2 as c\n[a,b]=c.scaled(close,3)\nplot(a)\nplot(b)'
  const run=(s=source,packs=libraries)=>runMitIndicator({source:s,dataset:JSON.stringify({...dataset,libraries:packs}),mode:'indicator'})
  const r=await run();assert.equal(r.execution,'passed',r.error);near(r.plots[0].points.map(p=>p.value),dataset.rows.map(r=>r.close*6))
  assert.equal((await run(source.replace('close,3','close,3.5'))).execution,'not run')
  assert.equal((await run(source.replace('c.scaled(close,3)','c.helper(close)'))).execution,'not run')
  assert.equal((await run(source,[])).execution,'not run')
  assert.equal((await run(source,[...libraries,{...libraries[0]}])).execution,'not run')
  assert.equal((await run(source,[libraries[0],{...libraries[1],source:libraries[1].source.replace('owner/Math/1','owner/Composite/2')}])).execution,'not run')
 }
})

test('conditional drawings, time coordinates, extending lines and dynamic plot styles produce concrete records',()=>{
 const code='var l=line.new(time,low,time,high,xloc=xloc.bar_time,extend=extend.right)\nif bar_index>1\n    line.set_xy2(l,time,high)\nif close>12\n    label.new(bar_index,high,str.tostring(close),color=close>15?color.green:color.red)\nplot(close,color=close>12?#00FF00:#FF0000,style=plot.style_histogram)'
 for(const v of [5,6]){
  const r=evaluateMitIndicator('//@version='+v+'\nindicator("Visuals")\n'+code,rows)
  const l=r.drawings.find(x=>x.kind==='line');assert.deepEqual(l.coords,[0,8,300000,21]);assert.equal(l.xloc,'bar_time');assert.equal(l.extend,'right')
  assert.deepEqual(r.drawings.filter(x=>x.kind==='label').map(x=>x.text),['15','14','20'])
  assert.equal(r.plots[0].visual.figure,'bar')
  assert.deepEqual(r.plots[0].points.map(p=>p.color),rows.map(x=>x.close>12?'#00FF00':'#FF0000'))
 }
})

test('advanced strategy signals can use explicit source libraries and native external contexts without real orders',async()=>{
 const d=JSON.parse(await readFile(new URL('../public/pine/fixture.json',import.meta.url),'utf8'))
 const libraries=[{id:'owner/Math/1',source:'//@version=6\nlibrary("Math")\nexport double(float x) => x*2'}]
 const source='//@version=6\nimport owner/Math/1 as m\nstrategy("Library strategy",overlay=true)\nq=m.double(volume)\nif bar_index==1\n    strategy.entry("L",strategy.long,qty=q)\nif bar_index==4\n    strategy.close("L")'
 const r=await runMitIndicator({source,dataset:JSON.stringify({...d,libraries}),mode:'advanced-strategy'})
 assert.equal(r.execution,'passed',r.error);assert.equal(r.strategy.trades[0].size,d.rows[1].volume*2)
 const ext={...d,datasetId:'ETH',symbol:'ETH',rows:d.rows.map(r=>({...r,open:r.open*2,high:r.high*2,low:r.low*2,close:r.close*2}))}
 const q=source.replace('q=m.double(volume)','q=request.security("ETH","1",close)')
 const e=await runMitIndicator({source:q,dataset:JSON.stringify({...d,libraries,contexts:[ext]}),mode:'advanced-strategy'})
 assert.equal(e.execution,'passed',e.error);assert.equal(e.strategy.trades[0].size,ext.rows[1].close)
})
test('standard community-script header comments and positional shorttitle overlay are accepted',()=>{
 const result=evaluateMitIndicator('// Example license comment\n// Attribution\n\n//@version=6\nindicator("Example","Ex",true)\nplot(close)',rows)
 near(result.plots[0].points.map(p=>p.value),rows.map(r=>r.close))
})

test('third-party historical varip, guarded runtime.error and advanced entry-only strategy plots are supported within their execution boundaries',async()=>{
 const dir=new URL('../node_modules/@opus-aether-ai/pine-transpiler/fixtures/feature-matrix/',import.meta.url)
 const dataset=await readFile(new URL('../public/pine/fixture.json',import.meta.url),'utf8'),d=JSON.parse(dataset)
 for(const file of ['varip-basic.pine','runtime-error-guarded.pine','strategy-basic.pine']){
  const source=await readFile(new URL(file,dir),'utf8')
  const r=await runMitIndicator({source,dataset,mode:file==='strategy-basic.pine'?'advanced-strategy':'indicator'})
  assert.equal(r.execution,'passed',file+': '+r.error)
  if(file==='varip-basic.pine')near(r.plots[0].points.map(p=>p.value),d.rows.map((_,i)=>i+1))
  else near(r.plots[0].points.map(p=>p.value),d.rows.map(x=>x.close))
  if(file==='strategy-basic.pine')assert.ok(r.strategy.openTrades.length>0||r.strategy.pending.length>0)
 }
 assert.throws(()=>evaluateMitIndicator('//@version=6\nindicator("Varip")\nvarip int n=0\nn += 1\nplot(n)',rows,{interval:60000,now:rows.at(-1).openTime}),/elapsed historical bars/)
 assert.throws(()=>vals('if bar_index>=0\n    runtime.error("guard fired")\nplot(close)'),/guard fired/)
})

test('lower timeframe scalar, intrabar arrays and tuple arrays use only observed elapsed bars',async()=>{
 const base={datasetId:'base',source:'controlled',symbol:'BTC',timeframe:'5',rows:Array.from({length:4},(_,i)=>({timestamp:i*300000,open:10,high:50,low:1,close:15,volume:5}))}
 const context={datasetId:'lower',source:'controlled',symbol:'BTC',timeframe:'1',rows:Array.from({length:11},(_,i)=>({timestamp:(i+2)*60000,open:i+10,high:i+12,low:i+9,close:i+11,volume:1}))}
 for(const v of [5,6]){
  const source='//@version='+v+'\nindicator("Lower")\nplot(request.security(syminfo.tickerid,"1",close))\na=request.security_lower_tf(syminfo.tickerid,"1",close)\nplot(a.size())\nplot(array.sum(a))\n[o,h]=request.security_lower_tf(syminfo.tickerid,"1",[open,high])\nplot(array.avg(o))\nplot(array.max(h))'
  const run=(rows,contexts=[context])=>runMitIndicator({source,dataset:JSON.stringify({...base,rows,contexts}),mode:'indicator'})
  const r=await run(base.rows);assert.equal(r.execution,'passed',r.error)
  near(r.plots[0].points.map(p=>p.value),[13,18,21,null])
  near(r.plots[1].points.map(p=>p.value),[3,5,3,0])
  near(r.plots[2].points.map(p=>p.value),[36,80,60,null])
  near(r.plots[3].points.map(p=>p.value),[11,15,19,null])
  near(r.plots[4].points.map(p=>p.value),[14,19,22,null])
  for(let n=1;n<=base.rows.length;n++){const prefix=await run(base.rows.slice(0,n));assert.equal(prefix.execution,'passed',prefix.error);assert.deepEqual(prefix.plots,r.plots.map(p=>({...p,points:p.points.slice(0,n)})))}
  assert.equal((await run(base.rows,[])).execution,'not run')
  assert.equal((await run(base.rows,[{...context,timeframe:'5'}])).execution,'not run')
  const bars=base.rows.map(r=>({...r,openTime:r.timestamp}))
  const lower=context.rows.map(r=>({...r,openTime:r.timestamp}))
  const partial=evaluateMitIndicator(source,bars,{interval:300000,now:650000,symbol:'BTC',contexts:[{symbol:'BTC',interval:60000,candles:lower}]})
  near(partial.plots[0].points.map(p=>p.value),[13,18,null,null])
  near(partial.plots[1].points.map(p=>p.value),[3,5,0,0])
 }
})

test('guarded array reads and for-in traversal preserve per-bar bounds and causal state',()=>{
 const code='a=array.from(close,open)\nfloat total=0\nfor [i,v] in a\n    total += (i+1)*v\nplot(total)\nplot(a.size()>0?a.get(0):na)\nempty=array.new_float(0)\nplot(empty.size()>0?empty.first():na)\nplot(ta.change(close))'
 for(const v of [5,6]){
  const full=vals(code,rows,v)
  near(full[0],rows.map(r=>r.close+2*r.open));near(full[1],rows.map(r=>r.close));near(full[2],rows.map(()=>null));near(full[3],[null,2,-1,4,-1,6])
  for(let n=1;n<=rows.length;n++)assert.deepEqual(vals(code,rows.slice(0,n),v),full.map(a=>a.slice(0,n)))
 }
 assert.throws(()=>vals('a=array.new_float(0)\nplot(true?a.get(0):na)'),/out of bounds/)
 assert.throws(()=>vals('a=array.new_float(129,1)\nfloat total=0\nfor v in a\n    total+=v\nplot(total)'),/Loop iteration budget/)
})

test('context requests recompute named immutable source definitions in the requested timeframe',()=>{
 const bars=Array.from({length:10},(_,i)=>({openTime:i*60000,open:i+10,high:i+12,low:i+9,close:i+11,volume:1}))
 const source='//@version=6\nindicator("Context source")\nn=input.int(2)\ns=input.source(close)\nchange=ta.change(s)\nsmoothed=ta.sma(change,n)\nplot(request.security(syminfo.tickerid,"5",smoothed))'
 const long=Array.from({length:20},(_,i)=>({openTime:i*60000,open:i+10,high:i+12,low:i+9,close:i+11,volume:1}))
 const r=evaluateMitIndicator(source,long,{interval:60000,now:20*60000})
 near(r.plots[0].points.map(p=>p.value),[...Array(14).fill(null),...Array(6).fill(5)])
 const base=[0,1].map(i=>({openTime:i*300000,open:10,high:40,low:1,close:20,volume:5}))
 const lower='//@version=6\nindicator("Lower named")\nchange=ta.change(close)\na=request.security_lower_tf(syminfo.tickerid,"1",change)\nplot(array.sum(a))'
 const out=evaluateMitIndicator(lower,base,{symbol:'BTC',interval:300000,now:600000,contexts:[{symbol:'BTC',interval:60000,candles:bars}]})
 near(out.plots[0].points.map(p=>p.value),[4,5])
 assert.throws(()=>evaluateMitIndicator(source.replace('change=ta.change(s)','var float change=0\nchange+=close'),long,{interval:60000,now:20*60000}))
})

test('standard dataset rejects unsupported timeframes, empty rows and excessive rows separately at data stage',async()=>{
 const d=JSON.parse(await readFile(new URL('../public/pine/fixture.json',import.meta.url),'utf8'))
 for(const [changes,error] of [
  [{timeframe:'2'},'Unsupported Pine dataset timeframe'],
  [{rows:[]},'Pine dataset has no candle rows'],
  [{rows:Array(2001).fill(d.rows[0])},'Pine dataset row count exceeds limit']
 ]){
  const result=await runMitIndicator({source:fixtureScript,dataset:JSON.stringify({...d,...changes}),mode:'indicator'})
  assert.equal(result.execution,'not run')
  assert.equal(result.stage,'data')
  assert.equal(result.error,error)
 }
})


test('workspace standard indicators calculate Monday-aligned weekly candles without changing execution mode',async()=>{
 const {executeWorkspacePine}=await import('../public/workspace-pine.mjs')
 const {pineExamples}=await import('../public/pine/ux.mjs')
 const week=604800000,start=Date.UTC(2025,0,6),now=start+30*week
 const bars=Array.from({length:30},(_,i)=>({timestamp:start+i*week,open:100+i,high:102+i,low:99+i,close:101+i,volume:10}))
 for(const e of pineExamples(true).filter(e=>['sma','rsi'].includes(e.id))){
  const setting={name:e.name,source:e.source,mode:'indicator',input:'raw',placement:e.placement,auto:true}
  const out=await executeWorkspacePine(setting,bars,{symbol:'BTC',interval:week,now},runMitIndicator)
  assert.equal(out.result.execution,'passed',out.result.error)
  assert.equal(out.result.data.timeframe,'1W')
  assert.equal(out.result.plots[0].points.at(-1).value,e.id==='sma'?120.5:100)
  assert.equal(setting.mode,'indicator');assert.equal(setting.auto,true)
  const bad=JSON.parse(out.dataset);bad.rows[0].timestamp+=60000
  assert.match((await runMitIndicator({source:e.source,dataset:JSON.stringify(bad),mode:'indicator'})).error,/Weekly candles must open Monday UTC/)
  assert.equal((await runMitIndicator({source:e.source,dataset:out.dataset,mode:'strategy'})).error,'Unsupported Pine dataset timeframe')
 }
})
