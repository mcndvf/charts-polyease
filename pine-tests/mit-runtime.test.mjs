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
 for(const code of ['plot(request.security(syminfo.tickerid,"60",close))','plot(fetch("https://example.com"))','plot(ta.sma(close,bar_index))','var a=1\nplot(a)','a=1\na:=2\nplot(a)','if close>open\n    plot(close)','plot(close,color=color.red)','plot(close)\nstrategy.entry("x",strategy.long)','plot(close>open)','plot(close>open?ta.ema(close,3):close)','plot(unknown)','plot(close) garbage','plot(close,)','plot(close)\nlet a=1','plot(close)\n???']){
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
