import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {runResinHistory} from '../services/pine/resin-runner.bundle.mjs'
const fixture=await readFile(new URL('../public/pine/fixture.json',import.meta.url),'utf8')
const rows=JSON.parse(fixture).rows
const run=(source,dataset=fixture)=>runResinHistory({source,dataset,mode:'resin-history'})
const values=r=>r.plots[0].points.map(p=>p.value)
test('isolated historical Resin runs native SMA and pinned unused-library fixture without changing MIT',async()=>{
 for(const version of [5,6]){
  const r=await run('//@version='+version+'\nindicator("Resin SMA")\nplot(ta.sma(close,3))')
  assert.equal(r.execution,'passed',r.error)
  assert.deepEqual(values(r),rows.map((_,i)=>i<2?null:rows.slice(i-2,i+1).reduce((s,x)=>s+x.close,0)/3))
  assert.equal(r.externalParity,'unverified')
 }
 const fixtureSource=await readFile(new URL('../node_modules/@opus-aether-ai/pine-transpiler/fixtures/feature-matrix/library-import-unused.pine',import.meta.url),'utf8')
 const r=await run(fixtureSource);assert.equal(r.execution,'passed',r.error);assert.deepEqual(values(r),rows.map(r=>r.close))
 assert.equal((await run(fixtureSource.replace('plot(close, "Close")','plot(Lib.missing(close))'))).execution,'not run')
})
test('isolated historical Resin supports a larger source and complex mutable object with array methods',async()=>{
 const source='//@version=6\nindicator("Large")\n'+('// '+ 'a'.repeat(100)+'\n').repeat(360)+'type State\n    array<float> values\nvar State s=State.new(array.new_float())\ns.values.push(close)\nplot(s.values.size())\nplot(s.values.last())'
 assert.ok(source.length>36787)
 const r=await run(source)
 assert.equal(r.execution,'passed',r.error)
 assert.deepEqual(values(r),rows.map((_,i)=>i+1))
 assert.deepEqual(r.plots[1].points.map(p=>p.value),rows.map(r=>r.close))
})
test('historical Resin independently reconciles next-open fills and signed position',async()=>{
 const d=JSON.stringify({...JSON.parse(fixture),tickSize:.01})
 for(const [side,sign] of [['long',1],['short',-1]]){
  const r=await run('//@version=6\nstrategy("Candidate",commission_type=strategy.commission.percent,commission_value=0.1)\nif bar_index==1\n    strategy.entry("L",strategy.'+side+',qty=2)\nif bar_index==4\n    strategy.close("L")',d)
  assert.equal(r.execution,'passed',r.error)
  const t=r.strategy.trades[0],commission=(rows[2].open+rows[5].open)*2*.001
  assert.equal(t.entry_time,rows[2].timestamp);assert.equal(t.exit_time,rows[5].timestamp)
  assert.equal(t.entry_price,rows[2].open);assert.equal(t.exit_price,rows[5].open)
  assert.equal(t.size,sign*2);assert.ok(Math.abs(t.commission-commission)<1e-8)
  assert.ok(Math.abs(r.strategy.netProfit-((rows[5].open-rows[2].open)*2*sign-commission))<1e-8)
  assert.equal(r.strategy.positionSize,0)
 }
})
test('Resin rejects invalid alerts, implicit external data, timezone fallback and unbounded loops',async()=>{
 const prefix='//@version=6\nindicator("Reject")\n'
 for(const code of ['alert("hi", "bad")\nplot(close)','plot(request.security("ETH","5",close))','zone="Mars"+"/Phobos"\nplot(hour(time,zone))','var int n=0\nwhile true\n    n+=1\nplot(n)','a=array.new_float(100000000)\nplot(array.size(a))','plot(fetch("https://example.com"))']){
  const r=await run(prefix+code);assert.equal(r.execution,'not run',code+': '+JSON.stringify(r).slice(0,300))
 }
 const d=JSON.parse(fixture),t=Math.floor(Date.now()/60000)*60000
 d.rows=[{...d.rows[0],timestamp:t}]
 assert.equal((await run(prefix+'plot(close)',JSON.stringify(d))).execution,'not run')
})

test('Resin chart adapter maps supported visual records and explicitly preserves unrendered results',async()=>{
 const {resinChartResult}=await import('../public/pine/resin-visuals.mjs')
 const r=await run('//@version=6\nindicator("Chart",overlay=true)\nplot(close,color=close>open?color.green:color.red)\nplot(open,display=display.none)\nplot(high,offset=1)\nline.new(bar_index,high,bar_index+1,low,color=color.orange)')
 assert.equal(r.execution,'passed',r.error)
 const chart=resinChartResult(r)
 assert.equal(chart.plots.length,1)
 assert.equal(chart.rawPlots.length,3)
 assert.equal(chart.drawings.length,rows.length)
 assert.equal(chart.plots[0].points[0].color,'#FF5252')
 assert.ok(chart.chartWarnings.some(x=>x.startsWith('Unsupported plot visual')))
})

test('Resin OCA cancel removes the sibling stop order before later price crosses it',async()=>{
 const d=JSON.parse(fixture);d.tickSize=.01;d.rows[2].low=7
 const source='//@version=6\nstrategy("OCA",initial_capital=10000)\nif bar_index==0\n    strategy.order("Buy",strategy.long,qty=1,stop=12,oca_name="entry",oca_type=strategy.oca.cancel)\n    strategy.order("Sell",strategy.short,qty=1,stop=8,oca_name="entry",oca_type=strategy.oca.cancel)\nif bar_index==2\n    strategy.close_all()'
 const r=await run(source,JSON.stringify(d));assert.equal(r.execution,'passed',r.error)
 assert.deepEqual(r.strategy.trades.map(t=>[t.entry_id,t.entry_price,t.exit_price,t.size,t.profit]),[['Buy',12,11,1,-1]])
 assert.equal(r.strategy.netProfit,-1);assert.equal(r.strategy.positionSize,0)
 assert.deepEqual(r.strategy.pendingCounts,{entries:0,closes:0,exits:0,netOrder:false})
})

test('pinned IANA timezone data resolves both DST transitions and fails closed on invalid zones',async()=>{
 const src='//@version=6\nindicator("Timezone")\nplot(hour(time,"America/New_York"))\nplot(minute(time,"America/New_York"))'
 for(const [start,hours] of [[Date.UTC(2024,2,10,6,59),[1,3]],[Date.UTC(2024,10,3,5,59),[1,1]]]){
  const d={...JSON.parse(fixture),rows:rows.slice(0,2).map((r,i)=>({...r,timestamp:start+i*60000}))}
  const r=await run(src,JSON.stringify(d));assert.equal(r.execution,'passed',r.error);assert.deepEqual(values(r),hours);assert.deepEqual(r.plots[1].points.map(p=>p.value),[59,0])
 }
})
test('historical alert calls retain actual conditional/method execution order without sending alerts',async()=>{
 const source='//@version=6\nindicator("Replay")\nf() =>\n    alert("first",alert.freq_once_per_bar)\n    alert("second",alert.freq_once_per_bar)\n    alert("all "+str.tostring(close),alert.freq_all)\n    alert("close",alert.freq_once_per_bar_close)\nif close>open\n    f()\nalertcondition(close>open,"Up","{{close}}")\nplot(close)'
 const r=await run(source);assert.equal(r.execution,'passed',r.error);assert.equal(r.alertReplay.delivered,false)
 const expected=rows.flatMap((b,i)=>b.close>b.open?['first','all '+b.close,'close','{{close}}'].map(message=>[i,message]):[])
 assert.deepEqual(r.alertReplay.events.map(e=>[e.bar,e.message]),expected)
 assert.equal(r.alertReplay.events.filter(e=>e.kind==='alertcondition').length,4)
})
test('unchanged ICT Killzones source executes across actual New York DST on 1500 synthetic bars',async()=>{
 const source=await readFile(new URL('../node_modules/@opus-aether-ai/pine-transpiler/fixtures/ict-killzones.pine',import.meta.url),'utf8')
 const start=Date.UTC(2024,2,9),rows=Array.from({length:1500},(_,i)=>{const o=100+i*.02+Math.sin(i/14)*3,c=o+.3*Math.sin(i);return {timestamp:start+i*300000,open:o,high:Math.max(o,c)+.5,low:Math.min(o,c)-.5,close:c,volume:100}})
 const d={datasetId:'ICT-test',source:'synthetic',symbol:'BTC',timeframe:'5',rows}
 const r=await run(source,JSON.stringify(d));assert.equal(r.execution,'passed',r.error)
 assert.equal(r.alertReplay.events.length,34);assert.equal(r.alertReplay.delivered,false)
 assert.deepEqual(r.visuals.drawings.reduce((a,d)=>(a[d.kind]=(a[d.kind]??0)+1,a),{}),{box:15,line:30,label:30})
 assert.ok(r.alertReplay.events.every(e=>e.timestamp===rows[e.bar].timestamp&&e.observedAt===e.timestamp+300000))
 const {resinChartResult}=await import('../public/pine/resin-visuals.mjs')
 const chart=resinChartResult(r)
 assert.equal(chart.drawings.filter(d=>d.kind==='box').length,15)
 assert.equal(chart.drawings.filter(d=>d.kind==='line').length,30)
 assert.equal(chart.drawings.filter(d=>d.kind==='label').length,30)
 assert.ok(chart.drawings.some(d=>d.kind==='box'&&d.text==='NY AM'))
 assert.ok(r.visuals.chars.every(c=>c.char===''))
})

test('Resin exact higher, equal and lower context feeds are causal, with no fallback to chart data',async()=>{
 const make=(symbol,timeframe,step,closes)=>({datasetId:symbol+timeframe,source:'synthetic',symbol,timeframe,rows:closes.map((close,i)=>({timestamp:i*step,open:close,high:close+1,low:close-1,close,volume:1}))})
 const base=make('BTC','1',60000,Array.from({length:15},(_,i)=>100+i))
 const eth=make('ETH','5',300000,[20,30,40,9999])
 const btc5=make('BTC','5',300000,[104,109,114])
 const eth1=make('ETH','1',60000,Array.from({length:15},(_,i)=>200+i))
 const source='//@version=6\nindicator("Contexts")\nplot(request.security("ETH","5",close))\nplot(request.security(syminfo.tickerid,"5",close))\nplot(request.security("ETH","1",close))\nplot(request.security("ETH","5",ta.sma(close,2)))'
 const d={...base,contexts:[eth,btc5,eth1]}
 const r=await run(source,JSON.stringify(d));assert.equal(r.execution,'passed',r.error)
 assert.deepEqual(values(r),[null,null,null,null,20,20,20,20,20,30,30,30,30,30,40])
 assert.deepEqual(r.plots[1].points.map(p=>p.value),[null,null,null,null,104,104,104,104,104,109,109,109,109,109,114])
 assert.deepEqual(r.plots[2].points.map(p=>p.value),eth1.rows.map(r=>r.close))
 assert.deepEqual(r.plots[3].points.map(p=>p.value),[...Array(9).fill(null),25,25,25,25,25,35])
 for(const n of [1,4,5,9,10,14]){const prefix=await run(source,JSON.stringify({...d,rows:base.rows.slice(0,n)}));assert.equal(prefix.execution,'passed',prefix.error);assert.deepEqual(prefix.plots,r.plots.map(p=>({...p,points:p.points.slice(0,n)})))}
 const low=await run('//@version=6\nindicator("Lower")\nplot(request.security("ETH","1",close))',JSON.stringify({...btc5,contexts:[eth1]}))
 assert.equal(low.execution,'passed',low.error);assert.deepEqual(values(low),[204,209,214])
 for(const bad of [{...d,contexts:[eth,btc5]},{...d,contexts:[eth1,btc5]},{...d,contexts:[{...eth,symbol:'SOL'},btc5,eth1]}])assert.equal((await run(source,JSON.stringify(bad))).execution,'not run')
 for(const expr of ['request.security(close>open?"ETH":"BTC","5",close)','request.security("ETH","5",close,lookahead=barmerge.lookahead_on)','request.security_lower_tf("ETH","1",close)'])assert.equal((await run('//@version=6\nindicator("Reject")\nplot('+expr+')',JSON.stringify(d))).execution,'not run')
 const future={...eth,rows:[{...eth.rows[0],timestamp:Math.floor(Date.now()/300000)*300000}]}
 assert.equal((await run(source,JSON.stringify({...d,contexts:[future,btc5,eth1]}))).execution,'not run')
})

test('Resin canonical native symbol preserves self-context identity for a namespaced instrument',async()=>{
 const symbol='HYPERLIQUID:PERP:xyz:SP500:USD:TRADE',d={...JSON.parse(fixture),symbol}
 const r=await run('//@version=6\nindicator("Self")\nplot(request.security(syminfo.tickerid,"1",close))',JSON.stringify(d))
 assert.equal(r.execution,'passed',r.error);assert.deepEqual(values(r),rows.map(r=>r.close))
})
