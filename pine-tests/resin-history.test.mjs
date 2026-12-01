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
 assert.equal(chart.plots.length,2)
 assert.equal(chart.rawPlots.length,3)
 assert.deepEqual(chart.plots[1].points.map(p=>[p.timestamp,p.value]),rows.slice(1).map((r,i)=>[r.timestamp,rows[i].high]))
 assert.equal(chart.drawings.length,rows.length)
 assert.equal(chart.plots[0].points[0].color,'#FF5252')
 assert.ok(chart.chartWarnings.some(x=>x.startsWith('Plot offset clipped')))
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
 for(const expr of ['request.security("ETH","5",close,lookahead=barmerge.lookahead_on)','request.security_lower_tf("ETH","1",close)'])assert.equal((await run('//@version=6\nindicator("Reject")\nplot('+expr+')',JSON.stringify(d))).execution,'not run')
 const future={...eth,rows:[{...eth.rows[0],timestamp:Math.floor(Date.now()/300000)*300000}]}
 assert.equal((await run(source,JSON.stringify({...d,contexts:[future,btc5,eth1]}))).execution,'not run')
})

test('Resin canonical native symbol preserves self-context identity for a namespaced instrument',async()=>{
 const symbol='HYPERLIQUID:PERP:xyz:SP500:USD:TRADE',d={...JSON.parse(fixture),symbol}
 const r=await run('//@version=6\nindicator("Self")\nplot(request.security(syminfo.tickerid,"1",close))',JSON.stringify(d))
 assert.equal(r.execution,'passed',r.error);assert.deepEqual(values(r),rows.map(r=>r.close))
})

const observationFixture=()=>{
 const start=1704067200000
 const rows=[{timestamp:start,open:10,high:10,low:10,close:10,volume:1},{timestamp:start+60000,open:11,high:13,low:11,close:13,volume:3},{timestamp:start+120000,open:14,high:15,low:14,close:15,volume:2}]
 const updates=[[1,0,11,11,1,false],[1,1000,12,12,2,false],[1,60000,13,13,3,true],[2,1000,14,14,1,false],[2,60000,15,15,2,true]].map(([i,offset,high,close,volume,confirmed])=>({timestamp:rows[i].timestamp,observedAt:rows[i].timestamp+offset,confirmed,open:rows[i].open,high,low:rows[i].open,close,volume}))
 return {datasetId:'observed-fixture',source:'synthetic controlled revisions',symbol:'BTC',timeframe:'1',rows,updates}
}
const runObserved=(source,d=observationFixture())=>runResinHistory({source,dataset:JSON.stringify(d),mode:'resin-observed'})

test('observed rollback preserves scalar varip, rolls ordinary state/TA/history back and commits only final revision',async()=>{
 const source='//@version=6\nindicator("Rollback")\nvar int a=0\nvarip int b=0\nvarip int perbar=0\nif barstate.isnew\n    perbar:=0\na+=1\nb+=1\nperbar+=1\nplot(a)\nplot(b)\nplot(perbar)\nplot(barstate.isconfirmed?1:0)\nplot(barstate.isnew?1:0)\nplot(barstate.isrealtime?1:0)\nplot(ta.sma(close,2))\nplot(ta.ema(close,2))\nplot(nz(a[1]))'
 const d=observationFixture(),r=await runObserved(source,d);assert.equal(r.execution,'passed',r.error)
 assert.deepEqual(r.observedReplay.trace.map(t=>t.values.slice(0,7)),[[2,2,1,0,1,1,10.5],[2,3,2,0,0,1,11],[2,4,3,1,0,1,11.5],[3,5,1,0,1,1,13.5],[3,6,2,1,0,1,14]])
 const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,a+' != '+b)
 const ema=[10.5,11,11.5,11.5+2/3*2.5,11.5+2/3*3.5]
 r.observedReplay.trace.forEach((t,i)=>{near(t.values[7],ema[i]);assert.equal(t.values[8],i<3?1:2)})
 assert.equal(r.observedReplay.delivered,false)
 const prefix={...d,rows:d.rows.slice(0,2),updates:d.updates.slice(0,2)}
 prefix.rows[1]={...prefix.rows[1],high:12,close:12,volume:2}
 const p=await runObserved(source,prefix);assert.equal(p.execution,'passed',p.error);assert.deepEqual(p.observedReplay.trace,r.observedReplay.trace.slice(0,2))
})
test('observed rollback restores ordinary array/object state, conditional drawings, and alert candidates',async()=>{
 const source='//@version=6\nindicator("Objects",overlay=true)\ntype State\n    array<float> values\nvar State s=State.new(array.new_float())\ns.values.push(close)\nvar l=line.new(bar_index,low,bar_index,high)\nl.set_xy2(bar_index,close)\nif close!=12\n    label.new(bar_index,close,str.tostring(close))\nalert("once",alert.freq_once_per_bar)\nalert("all "+str.tostring(close),alert.freq_all)\nalert("close",alert.freq_once_per_bar_close)\nalertcondition(close>open,"Up","{{close}}")\nplot(s.values.size())'
 const r=await runObserved(source);assert.equal(r.execution,'passed',r.error)
 assert.deepEqual(r.observedReplay.trace.map(t=>t.values[0]),[2,2,2,3,3])
 assert.deepEqual(r.visuals.drawings.filter(d=>d.kind==='label').map(d=>d.state.text),['10','13','15'])
 assert.equal(r.visuals.drawings.find(d=>d.kind==='line').state.y2,15)
 assert.deepEqual(r.alertReplay.events.map(e=>[e.bar,e.message]),[[1,'once'],[1,'all 11'],[1,'all 12'],[1,'all 13'],[1,'close'],[1,'{{close}}'],[2,'once'],[2,'all 14'],[2,'all 15'],[2,'close'],[2,'{{close}}']])
 assert.equal(r.alertReplay.mode,'observed_updates');assert.equal(r.alertReplay.delivered,false)
})
test('observed replay rejects missing confirmation, corrections, mismatched final bars and unsupported live strategy/context',async()=>{
 const d=observationFixture(),source='//@version=6\nindicator("Observed")\nplot(close)'
 for(const updates of [d.updates.slice(0,-2),d.updates.filter((u,i)=>i!==2),d.updates.map((u,i)=>i===1?{...u,volume:0}:u),d.updates.map((u,i)=>i===4?{...u,close:14}:u),d.updates.map((u,i)=>i===0?{...u,observedAt:Date.now()+60000}:u)]){
  assert.equal((await runObserved(source,{...d,updates})).execution,'not run')
 }
 assert.equal((await run(source,JSON.stringify(d))).execution,'not run')
 for(const code of ['//@version=6\nstrategy("No")\nplot(close)','//@version=6\nindicator("No")\nplot(request.security("BTC","1",close))'])assert.equal((await runObserved(code)).execution,'not run')
})

test('observed v5/v6 function-local varip and historical/realtime bar states remain distinct',async()=>{
 for(const version of [5,6]){
  const source='//@version='+version+'\nindicator("States")\nf() =>\n    var int normal=0\n    varip int intrabar=0\n    normal+=1\n    intrabar+=1\n    [normal,intrabar]\n[a,b]=f()\nplot(a)\nplot(b)\nplot(barstate.ishistory?1:0)\nplot(barstate.islast?1:0)\nplot(barstate.islastconfirmedhistory?1:0)\nplot(barstate.isfirst?1:0)'
  const d=observationFixture(),r=await runObserved(source,d);assert.equal(r.execution,'passed',r.error)
  assert.deepEqual(r.observedReplay.trace.map(t=>t.values),[[2,2,0,1,0,0],[2,3,0,1,0,0],[2,4,0,1,0,0],[3,5,0,1,0,0],[3,6,0,1,0,0]])
  assert.deepEqual(r.plots.map(p=>p.points[0].value),[1,1,1,0,1,1])
 }
})

test('observed primitive array varip survives rollback while normal arrays do not',async()=>{
 const source='//@version=6\nindicator("Arrays")\nvarip array<float> a=array.new_float()\nvar array<float> b=array.new_float()\na.push(close)\nb.push(close)\nplot(a.size())\nplot(b.size())\nplot(a.sum())'
 const r=await runObserved(source);assert.equal(r.execution,'passed',r.error)
 assert.deepEqual(r.observedReplay.trace.map(x=>x.values),[[2,2,21],[3,2,33],[4,2,46],[5,3,60],[6,3,75]])
 const alias=await runObserved('//@version=6\nindicator("Alias")\nvarip array<float> a=array.new_float()\nvar array<float> b=a\na.push(close)\nplot(b.size())')
 assert.equal(alias.execution,'passed',alias.error)
 assert.deepEqual(alias.observedReplay.trace.map(x=>x.values[0]),[2,2,2,3,3])
 assert.ok(alias.limitations.some(x=>x.includes('ordinary object snapshot wins')))
 const newAlias=await runObserved('//@version=6\nindicator("New alias")\nvarip array<float> a=array.new_float()\nvar array<float> b=array.new_float()\nif barstate.isrealtime\n    b:=a\na.push(close)\nplot(b.size())')
 assert.equal(newAlias.execution,'passed',newAlias.error);assert.deepEqual(newAlias.observedReplay.trace.map(x=>x.values[0]),[2,3,4,5,5])
})
test('explicit magnifier feed reverses ambiguous coarse OHLC order using actual subbars',async()=>{
 const sub=[...Array(5)].map((_,i)=>[10,10,10,10]).concat([[10,10,8,9],[9,9,6,8],[8,13,8,12],[12,12,10,10],[10,10,10,10]],Array.from({length:5},()=>[10,10,10,10]))
 const rows=sub.map(([open,high,low,close],i)=>({timestamp:i*60000,open,high,low,close,volume:1}))
 const base=[0,1,2].map(i=>{const r=rows.slice(i*5,i*5+5);return {timestamp:r[0].timestamp,open:r[0].open,high:Math.max(...r.map(x=>x.high)),low:Math.min(...r.map(x=>x.low)),close:r.at(-1).close,volume:5}})
 const d={datasetId:'magnifier',source:'synthetic',symbol:'BTC',timeframe:'5',tickSize:.01,rows:base,contexts:[{datasetId:'sub',source:'synthetic',symbol:'BTC',timeframe:'1',rows}]}
 // Coarse OHLC visits the closer high first; actual subbars hit the stop first.
 const source='//@version=6\nstrategy("Magnified bracket",use_bar_magnifier=true)\nif bar_index==0\n    strategy.entry("L",strategy.long,qty=1)\n    strategy.exit("Bracket","L",stop=8,limit=12)'
 const r=await run(source,JSON.stringify(d));assert.equal(r.execution,'passed',r.error)
 assert.equal(r.strategy.trades[0].entry_id,'L');assert.equal(r.strategy.trades[0].entry_price,10)
 assert.equal(r.strategy.trades[0].exit_price,8);assert.equal(r.strategy.netProfit,-2)
 const coarse=await run(source.replace('true','false'),JSON.stringify(d));assert.equal(coarse.strategy.trades[0].exit_price,12);assert.equal(coarse.strategy.netProfit,2)
 assert.equal(r.strategy.magnifier.rows,15)
 for(const contexts of [[],[{...d.contexts[0],rows:rows.slice(1)}],[{...d.contexts[0],rows:rows.map((r,i)=>i===0?{...r,volume:2}:r)}]])assert.equal((await run(source,JSON.stringify({...d,contexts}))).execution,'not run')
})
test('Resin accepts fixed input defaults and gaps_on without allowing lookahead or changing selectors',async()=>{
 const d=JSON.parse(fixture)
 const eth={datasetId:'eth',source:'synthetic',symbol:'ETH',timeframe:'5',rows:[0,1].map(i=>({timestamp:Math.floor(rows[0].timestamp/300000)*300000+i*300000,open:20,high:23,low:19,close:21+i,volume:5}))}
 const source='//@version=6\nindicator("Input context")\ns=input.symbol("ETH")\nt=input.timeframe("5")\nplot(request.security(s,t,close,gaps=barmerge.gaps_on,lookahead=barmerge.lookahead_off))'
 const result=await run(source,JSON.stringify({...d,contexts:[eth]}));assert.equal(result.execution,'passed',result.error)
 assert.deepEqual(values(result),rows.map(r=>eth.rows.find(x=>x.timestamp+300000===r.timestamp+60000)?.close??null))
 assert.equal((await run(source.replace('lookahead_off','lookahead_on'),JSON.stringify({...d,contexts:[eth]}))).execution,'not run')
})

test('Resin lower timeframe array and tuple uses all actual intrabars, including missing-prefix NA coverage',async()=>{
 const rows=Array.from({length:15},(_,i)=>({timestamp:1704067200000+i*60000,open:10+i,high:12+i,low:9+i,close:11+i,volume:1}))
 const d={datasetId:'b',source:'synthetic',symbol:'BTC',timeframe:'5',rows:[0,1,2].map(i=>({timestamp:1704067200000+i*300000,open:10+i*5,high:16+i*5,low:9+i*5,close:15+i*5,volume:5})),contexts:[{datasetId:'c',source:'synthetic',symbol:'BTC',timeframe:'1',rows:rows.slice(5)}]}
 const src='//@version=6\nindicator("Lower")\na=request.security_lower_tf(syminfo.tickerid,"1",close)\n[b,c]=request.security_lower_tf(syminfo.tickerid,"1",[close,volume])\nplot(a.size())\nplot(b.sum())\nplot(c.sum())'
 const r=await run(src,JSON.stringify(d));assert.equal(r.execution,'passed',r.error)
 assert.deepEqual(values(r),[0,5,5]);assert.deepEqual(r.plots[1].points.map(p=>p.value),[null,90,115]);assert.deepEqual(r.plots[2].points.map(p=>p.value),[null,5,5])
 const sub=await run(src.replace('"1",close','"1",ta.sma(close,2)'),JSON.stringify(d));assert.equal(sub.execution,'passed',sub.error)
 assert.deepEqual(values(sub),[0,5,5])
})
test('Resin maps dynamic fill, per-bar background and bounded table cells',async()=>{
 const src='//@version=6\nindicator("Visual")\np=plot(close)\nq=plot(open)\nfill(p,q,close>open?color.green:color.red)\nbgcolor(close>open?color.new(color.blue,80):na)\nvar t=table.new(position.top_right,2,1)\nif barstate.islast\n    table.cell(t,0,0,"Table A",text_color=color.white,bgcolor=color.blue)'
 const r=await run(src);assert.equal(r.execution,'passed',r.error)
 const {resinChartResult}=await import('../public/pine/resin-visuals.mjs'),chart=resinChartResult(r)
 assert.equal(chart.fills[0].colors.length,rows.length)
 assert.equal(chart.drawings.find(x=>x.kind==='background').shades.length,rows.filter(x=>x.close>x.open).length)
 assert.equal(chart.drawings.find(x=>x.kind==='table').cells[0].text,'Table A')
})

test('UDT primitive field varip persists while normal field rolls back through shared ordinary reference',async()=>{
 const source='//@version=6\nindicator("Field rollback")\ntype State\n    int bars=0\n    varip int ticks=0\nvar State s=State.new()\nvar State alias=s\ns.bars+=1\nalias.ticks+=1\nplot(s.bars)\nplot(s.ticks)'
 const r=await runObserved(source);assert.equal(r.execution,'passed',r.error)
 assert.deepEqual(r.observedReplay.trace.map(t=>t.values),[[2,2],[2,3],[2,4],[3,5],[3,6]])
})
test('v6 finite dynamic lower selectors evaluate TA on each target market, without lookahead',async()=>{
 const t=1704067200000,make=(symbol,step,values)=>({datasetId:symbol+step,source:'synthetic',symbol,timeframe:step===60000?'1':'5',rows:values.map((c,i)=>({timestamp:t+i*step,open:c-1,high:c+1,low:c-2,close:c,volume:1}))})
 const base=make('BTC',300000,[100,101,102]);base.rows[1].open=102
 const btc=make('BTC',60000,Array.from({length:15},(_,i)=>10+i)),eth=make('ETH',60000,Array.from({length:15},(_,i)=>100+i))
 const src='//@version=6\nindicator("Dynamic lower")\na=request.security_lower_tf(close>open?"ETH":"BTC","1",ta.sma(close,2))\nplot(a.sum())'
 const d={...base,contexts:[btc,eth]},r=await run(src,JSON.stringify(d));assert.equal(r.execution,'passed',r.error)
 assert.deepEqual(values(r),[408,82.5,557.5])
 assert.equal((await run(src,JSON.stringify({...d,contexts:[btc]}))).execution,'not run')
 assert.equal((await run(src.replace('version=6','version=5'),JSON.stringify(d))).execution,'not run')
})

test('finite dynamic higher requests switch independently calculated confirmed markets and reject unavailable branches',async()=>{
 const t=1704067200000,make=(symbol,step,values)=>({datasetId:symbol+step,source:'synthetic',symbol,timeframe:step===60000?'1':'5',rows:values.map((c,i)=>({timestamp:t+i*step,open:c-1,high:c+1,low:c-2,close:c,volume:1}))})
 const base=make('BTC',60000,Array.from({length:15},(_,i)=>100+i));base.rows[9].open=110
 const btc=make('BTC',300000,[10,20,30]),eth=make('ETH',300000,[100,200,300])
 const source='//@version=6\nindicator("Dynamic")\nplot(request.security(close>open?"ETH":"BTC","5",close))\nplot(request.security(close>open?"ETH":"BTC","5",ta.sma(close,2)))'
 const d={...base,contexts:[btc,eth]},r=await run(source,JSON.stringify(d));assert.equal(r.execution,'passed',r.error)
 assert.deepEqual(values(r),[null,null,null,null,100,100,100,100,100,20,200,200,200,200,300])
 assert.deepEqual(r.plots[1].points.map(p=>p.value),[...Array(9).fill(null),15,150,150,150,150,250])
 const prefix=await run(source,JSON.stringify({...d,rows:base.rows.slice(0,10)}));assert.equal(prefix.execution,'passed',prefix.error);assert.deepEqual(prefix.plots,r.plots.map(p=>({...p,points:p.points.slice(0,10)})))
 assert.equal((await run(source,JSON.stringify({...d,contexts:[eth]}))).execution,'not run')
})
test('multiple net orders survive distinct IDs, OCA selects first actually touched with magnifier',async()=>{
 const t=1704067200000
 const sub=[...Array(5)].map(()=>[10,10,10,10]).concat([[10,10,8,9],[9,9,6,8],[8,13,8,12],[12,12,10,10],[10,10,10,10]],Array.from({length:5},()=>[10,10,10,10]))
 const rows=sub.map(([open,high,low,close],i)=>({timestamp:t+i*60000,open,high,low,close,volume:1}))
 const base=[0,1,2].map(i=>{const r=rows.slice(i*5,i*5+5);return {timestamp:r[0].timestamp,open:r[0].open,high:Math.max(...r.map(x=>x.high)),low:Math.min(...r.map(x=>x.low)),close:r.at(-1).close,volume:5}})
 const d={datasetId:'magnifier-oca',source:'synthetic',symbol:'BTC',timeframe:'5',tickSize:.01,rows:base,contexts:[{datasetId:'sub',source:'synthetic',symbol:'BTC',timeframe:'1',rows}]}
 const src='//@version=6\nstrategy("Magnified OCA",use_bar_magnifier=true)\nif bar_index==0\n    strategy.order("Buy",strategy.long,qty=1,stop=12,oca_name="x",oca_type=strategy.oca.cancel)\n    strategy.order("Sell",strategy.short,qty=1,stop=8,oca_name="x",oca_type=strategy.oca.cancel)\nif bar_index==1\n    strategy.close_all()'
 const r=await run(src,JSON.stringify(d));assert.equal(r.execution,'passed',r.error)
 assert.deepEqual(r.strategy.trades.map(t=>[t.entry_id,t.entry_price,t.exit_price,t.size,t.profit]),[['Sell',8,10,-1,-2]])
 const coarse=await run(src.replace('true','false'),JSON.stringify(d));assert.equal(coarse.execution,'passed',coarse.error);assert.deepEqual(coarse.strategy.trades.map(t=>[t.entry_id,t.entry_price,t.exit_price,t.size,t.profit]),[['Buy',12,10,1,-2]])
})
test('multiple market net orders fill in placement order, cancellation and same-id amendment preserve independent pending orders',async()=>{
 const d={...JSON.parse(fixture),tickSize:.01}
 const src='//@version=6\nstrategy("Net book",pyramiding=1)\nif bar_index==0\n    strategy.order("A",strategy.long,qty=2)\n    strategy.order("B",strategy.long,qty=3)\n    strategy.order("C",strategy.short,qty=1)\n    strategy.order("D",strategy.long,qty=99)\n    strategy.cancel("D")\n    strategy.order("B",strategy.long,qty=4)\nif bar_index==2\n    strategy.close_all()'
 const r=await run(src,JSON.stringify(d));assert.equal(r.execution,'passed',r.error)
 assert.equal(r.strategy.positionSize,0);assert.equal(r.strategy.trades.reduce((n,t)=>n+t.size,0),6)
 assert.deepEqual([...new Set(r.strategy.trades.map(t=>t.entry_id))],['A','B'])
 assert.equal(r.strategy.pendingCounts.netOrder,false)
})

test('Resin plotshape uses real price anchors and explicit marker colors',async()=>{
 const src='//@version=6\nindicator("Shapes",overlay=true)\nplotshape(close>open,style=shape.triangleup,location=location.belowbar,color=color.green,text="UP")\nplotshape(close,style=shape.circle,location=location.absolute,color=color.red)'
 const r=await run(src);assert.equal(r.execution,'passed',r.error)
 const {resinChartResult}=await import('../public/pine/resin-visuals.mjs'),v=resinChartResult(r)
 assert.equal(v.drawings.filter(x=>x.kind==='shape'&&x.location==='belowbar').length,rows.filter(x=>x.close>x.open).length)
 assert.deepEqual(v.drawings.filter(x=>x.kind==='shape'&&x.location==='absolute').map(x=>x.value),rows.map(x=>x.close))
})

test('primitive varip maps and matrices retain intrabar values, ordinary collections roll back',async()=>{
 const source='//@version=6\nindicator("Collection rollback")\nvarip map<string,int> a=map.new<string,int>()\nvar map<string,int> b=map.new<string,int>()\nvarip matrix<int> c=matrix.new<int>(1,1,0)\nvar matrix<int> d=matrix.new<int>(1,1,0)\na.put("n",nz(a.get("n"))+1)\nb.put("n",nz(b.get("n"))+1)\nc.set(0,0,c.get(0,0)+1)\nd.set(0,0,d.get(0,0)+1)\nplot(a.get("n"))\nplot(b.get("n"))\nplot(c.get(0,0))\nplot(d.get(0,0))'
 const r=await runObserved(source);assert.equal(r.execution,'passed',r.error)
 assert.deepEqual(r.observedReplay.trace.map(x=>x.values),[[2,2,2,2],[3,2,3,2],[4,2,4,2],[5,3,5,3],[6,3,6,3]])
})
test('varip primitive collection UDT fields persist but ordinary fields restore',async()=>{
 const source='//@version=6\nindicator("UDT collections")\ntype State\n    varip array<float> ticks\n    array<float> bars\nvar State s=State.new(array.new_float(),array.new_float())\ns.ticks.push(close)\ns.bars.push(close)\nplot(s.ticks.size())\nplot(s.bars.size())'
 const r=await runObserved(source);assert.equal(r.execution,'passed',r.error)
 assert.deepEqual(r.observedReplay.trace.map(x=>x.values),[[2,2],[3,2],[4,2],[5,3],[6,3]])
})
test('independent lower arrays and higher request can coexist without future data',async()=>{
 const t=1704067200000,make=(symbol,step,values)=>({datasetId:symbol+step,source:'synthetic',symbol,timeframe:String(step/60000),rows:values.map((c,i)=>({timestamp:t+i*step,open:c-1,high:c+1,low:c-2,close:c,volume:1}))})
 const base=make('BTC',300000,Array.from({length:6},(_,i)=>100+i)),lower=make('BTC',60000,Array.from({length:30},(_,i)=>10+i)),higher=make('ETH',900000,[200,300])
 const source='//@version=6\nindicator("Mixed")\na=request.security_lower_tf(syminfo.tickerid,"1",close)\nplot(a.sum())\nplot(request.security("ETH","15",close))'
 const d={...base,contexts:[lower,higher]},r=await run(source,JSON.stringify(d));assert.equal(r.execution,'passed',r.error)
 assert.deepEqual(values(r),[60,85,110,135,160,185]);assert.deepEqual(r.plots[1].points.map(x=>x.value),[null,null,200,200,200,300])
 const prefix=await run(source,JSON.stringify({...d,rows:base.rows.slice(0,4)}));assert.equal(prefix.execution,'passed',prefix.error);assert.deepEqual(prefix.plots,r.plots.map(p=>({...p,points:p.points.slice(0,4)})))
})

test('Resin drawing GC follows actual creation order and rolls back unconfirmed eviction',async()=>{
 const source='//@version=6\nindicator("GC",max_lines_count=2)\nline.new(bar_index,open,bar_index+1,close)'
 const r=await run(source);assert.equal(r.execution,'passed',r.error);assert.deepEqual(r.visuals.drawings.map(d=>d.bar),[rows.length-2,rows.length-1])
 const o=await runObserved(source);assert.equal(o.execution,'passed',o.error);assert.deepEqual(o.visuals.drawings.map(d=>d.bar),[1,2])
 const copy=await run('//@version=6\nindicator("Copy")\nvar a=line.new(0,1,2,3)\nvar b=line.copy(a)\nline.set_y1(b,2)\nplot(line.get_y1(a))\nplot(line.get_y1(b))');assert.equal(copy.execution,'passed',copy.error);assert.deepEqual(copy.plots.map(p=>p.points.at(-1).value),[1,2])
})
test('Resin straight polyline, linefill and merged table survive through chart adapter',async()=>{
 const source='//@version=6\nindicator("Objects")\nvar a=line.new(0,1,2,3)\nvar b=line.new(0,2,2,4)\nvar f=linefill.new(a,b,color.red)\nlinefill.set_color(f,color.blue)\nvar p=polyline.new(array.from(chart.point.from_index(0,1),chart.point.from_index(1,2),chart.point.from_index(2,1)),closed=true,line_color=color.red,fill_color=color.green)\nvar t=table.new(position.top_right,2,2)\nif barstate.isfirst\n    table.cell(t,0,0,"A")\n    table.merge_cells(t,0,0,1,0)\n    table.cell_set_text(t,0,0,"B")\n    table.cell(t,1,1,"C")\n    table.clear(t,1,1)'
 const r=await run(source);assert.equal(r.execution,'passed',r.error)
 const {resinChartResult}=await import('../public/pine/resin-visuals.mjs'),v=resinChartResult(r)
 assert.deepEqual(v.drawings.find(d=>d.kind==='polyline').coords,[0,1,1,2,2,1])
 assert.deepEqual(v.drawings.find(d=>d.kind==='linefill').coords,[0,1,2,3,2,4,0,2])
 const t=v.drawings.find(d=>d.kind==='table');assert.deepEqual(t.merges,[{col:0,row:0,endCol:1,endRow:0}]);assert.deepEqual(t.cells.map(x=>x.text),['B'])
 const deleted=await run(source+'\nline.delete(a)\npolyline.delete(p)');assert.equal(deleted.execution,'passed',deleted.error)
 assert.equal(resinChartResult(deleted).drawings.some(d=>['polyline','linefill'].includes(d.kind)),false)
})

test('existing varip UDT binding does not exempt ordinary fields from rollback',async()=>{
 const source='//@version=6\nindicator("UDT binding")\ntype State\n    int bars=0\n    varip int ticks=0\nvarip State s=State.new()\nvar State alias=s\ns.bars+=1\nalias.ticks+=1\nplot(s.bars)\nplot(s.ticks)'
 const r=await runObserved(source);assert.equal(r.execution,'passed',r.error)
 assert.deepEqual(r.observedReplay.trace.map(t=>t.values),[[2,2],[2,3],[2,4],[3,5],[3,6]])
 const reassign=source.replace('s.bars+=1','if barstate.isrealtime\n    s:=State.new()\ns.bars+=1')
 const replaced=await runObserved(reassign);assert.equal(replaced.execution,'passed',replaced.error);assert.deepEqual(replaced.observedReplay.trace.map(t=>t.values[0]),[1,1,1,1,1])
})

test('magnifier and fill recalculation place bracket immediately after market entry without seeing later subbars',async()=>{
 const t=1704067200000,sub=[...Array(5)].map(()=>[10,10,10,10]).concat([[10,10,10,10],[10,10,8,9],[9,13,9,12],[12,12,10,10],[10,10,10,10]],Array.from({length:5},()=>[10,10,10,10]))
 const rows=sub.map(([open,high,low,close],i)=>({timestamp:t+i*60000,open,high,low,close,volume:1}))
 const base=[0,1,2].map(i=>{const r=rows.slice(i*5,i*5+5);return {timestamp:r[0].timestamp,open:r[0].open,high:Math.max(...r.map(x=>x.high)),low:Math.min(...r.map(x=>x.low)),close:r.at(-1).close,volume:5}})
 const d={datasetId:'magnifier-coof',source:'synthetic',symbol:'BTC',timeframe:'5',tickSize:.01,rows:base,contexts:[{datasetId:'sub',source:'synthetic',symbol:'BTC',timeframe:'1',rows}]}
 const src='//@version=6\nstrategy("Magnified fill recalc",use_bar_magnifier=true,calc_on_order_fills=true)\nif bar_index==0\n    strategy.entry("L",strategy.long,qty=1)\nif strategy.position_size>0\n    strategy.exit("X","L",stop=strategy.position_avg_price-2,limit=strategy.position_avg_price+2)\nvar int ordinary=0\nvarip int ticks=0\nordinary+=1\nticks+=1\nplot(ordinary)\nplot(ticks)'
 const r=await run(src,JSON.stringify(d));assert.equal(r.execution,'passed',r.error)
 assert.deepEqual(r.strategy.trades.map(x=>[x.entry_id,x.entry_price,x.exit_price,x.profit]),[['L',10,8,-2]])
 assert.deepEqual(values(r),[1,2,3]);assert.ok(r.plots[1].points[1].value>2)
 const causal=await run(src.replace('stop=strategy.position_avg_price-2','stop=high>12?strategy.position_avg_price-3:strategy.position_avg_price-2'),JSON.stringify(d))
 assert.equal(causal.execution,'passed',causal.error);assert.equal(causal.strategy.trades[0].exit_price,8)
 for(const unsupported of [src.replace('qty=1','qty=1,limit=10,stop=11'),src.replace('limit=strategy.position_avg_price+2','trail_points=2,trail_offset=1'),src+'\nplot(volume)'])assert.equal((await run(unsupported,JSON.stringify(d))).execution,'not run')

 const no=await run(src.replace('calc_on_order_fills=true','calc_on_order_fills=false'),JSON.stringify(d));assert.equal(no.execution,'passed',no.error);assert.equal(no.strategy.trades.length,0)
})

test('crossing extended linefill splits at intersection; curved polyline retains geometry',async()=>{
 const src='//@version=6\nindicator("Advanced geometry")\nvar a=line.new(0,10,2,20,extend=extend.right)\nvar b=line.new(0,20,2,10,extend=extend.right)\nvar f=linefill.new(a,b,color.blue)\nvar p=polyline.new(array.from(chart.point.from_index(0,10),chart.point.from_index(1,15),chart.point.from_index(2,10)),curved=true,line_color=color.red)'
 const r=await run(src);assert.equal(r.execution,'passed',r.error)
 const {resinChartResult}=await import('../public/pine/resin-visuals.mjs'),v=resinChartResult(r)
 assert.equal(v.drawings.find(d=>d.kind==='polyline').curved,true)
 assert.deepEqual(v.drawings.find(d=>d.kind==='linefill').spans.map(x=>x.extend),['right','right'])
 assert.ok(v.chartWarnings.some(w=>w.includes('spline')))
 const {linefillPolygons,polylinePath}=await import('../public/pine/drawings.mjs')
 const polys=linefillPolygons({points:[{x:0,y:10},{x:2,y:20}],extend:'right'},{points:[{x:0,y:20},{x:2,y:10}],extend:'right'},4)
 assert.equal(polys.length,2);assert.deepEqual(polys[0][1],{x:1,y:15});assert.deepEqual(polys[1][1],{x:4,y:30})
 const bez=[];polylinePath({moveTo(){},bezierCurveTo(...a){bez.push(a)},closePath(){}},[{x:0,y:10},{x:1,y:15},{x:2,y:10}],false,true)
 assert.deepEqual(bez.map(x=>x.slice(-2)),[[1,15],[2,10]])
})

test('chart.point field mutation respects varip reference, ordinary state and shared persistent collection',async()=>{
 const source='//@version=6\nindicator("Point rollback")\nvarip chart.point a=chart.point.now(0)\nvar chart.point b=chart.point.now(0)\nvarip array<chart.point> p=array.from(a)\na.price+=1\nb.price+=1\nplot(p.get(0).price)\nplot(b.price)'
 const r=await runObserved(source);assert.equal(r.execution,'passed',r.error)
 assert.deepEqual(r.observedReplay.trace.map(t=>t.values),[[2,2],[3,2],[4,2],[5,3],[6,3]])
 const bad=await runObserved(source.replace('a.price+=1','a.index:=1.5'));assert.equal(bad.execution,'not run')
})

test('new varip UDT binding persists its identity and resets ordinary fields to constructor values',async()=>{
 const source='//@version=6\nindicator("New binding")\ntype State\n    int ordinary=10\n    varip int ticks=0\nvarip State s=na\nif na(s)\n    s:=State.new()\nif barstate.isnew and barstate.isrealtime\n    s:=State.new(20,0)\ns.ordinary+=1\ns.ticks+=1\nplot(s.ordinary)\nplot(s.ticks)'
 const r=await runObserved(source);assert.equal(r.execution,'passed',r.error)
 assert.deepEqual(r.observedReplay.trace.map(t=>t.values),[[21,1],[21,2],[21,3],[21,1],[21,2]])
})

test('explicit nested higher contexts compute on the outer clock and preserve confirmed prefix',async()=>{
 const t=1704067200000,make=(symbol,step,values)=>({datasetId:symbol+step,source:'synthetic',symbol,timeframe:String(step/60000),rows:values.map((c,i)=>({timestamp:t+i*step,open:c,high:c,low:c,close:c,volume:1}))})
 const base=make('BTC',60000,Array.from({length:45},(_,i)=>100+i)),outer=make('ETH',300000,Array.from({length:9},(_,i)=>10+i)),inner=make('BTC',900000,[100,200,300])
 const src='//@version=6\nindicator("Nested")\nplot(request.security("ETH","5",request.security("BTC","15",close)+close))'
 const d={...base,contexts:[outer,inner]},r=await run(src,JSON.stringify(d));assert.equal(r.execution,'passed',r.error)
 const expected=base.rows.map((_,i)=>{const o=Math.floor((i+1)/5)-1,n=Math.floor((o+1)/3)-1;return n<0?null:inner.rows[n].close+outer.rows[o].close})
 assert.deepEqual(values(r),expected)
 const prefix=await run(src,JSON.stringify({...d,rows:base.rows.slice(0,23)}));assert.equal(prefix.execution,'passed',prefix.error);assert.deepEqual(values(prefix),expected.slice(0,23))
 assert.equal((await run(src,JSON.stringify({...d,contexts:[outer]}))).execution,'not run')
 for(const code of [src.replace('version=6','version=5'),src.replace('indicator("Nested")','indicator("Nested",dynamic_requests=false)')])assert.equal((await run(code,JSON.stringify(d))).execution,'not run')
 const gaps=await run(src.replace('"BTC","15",close','"BTC","15",close,gaps=barmerge.gaps_on'),JSON.stringify(d))
 assert.equal(gaps.execution,'passed',gaps.error)
 assert.deepEqual(values(gaps),base.rows.map((_,i)=>{const o=Math.floor((i+1)/5)-1,n=Math.floor((o+1)/3)-1;return n<0||(o+1)%3!==0?null:inner.rows[n].close+outer.rows[o].close}))

})

test('new observed UDT with ordinary collection graph restores constructor values and existing shared state',async()=>{
 const source='//@version=6\nindicator("New collections")\ntype State\n    array<float> ordinary\n    varip array<float> ticks\nvarip State s=na\nif na(s) or (barstate.isnew and barstate.isrealtime)\n    s:=State.new(array.from(10.0),array.new_float())\ns.ordinary.push(close)\ns.ticks.push(close)\nplot(s.ordinary.sum())\nplot(s.ticks.size())'
 const r=await runObserved(source);assert.equal(r.execution,'passed',r.error)
 assert.deepEqual(r.observedReplay.trace.map(t=>t.values),[[21,1],[22,2],[23,3],[24,1],[25,2]])
 const shared='//@version=6\nindicator("Shared ordinary")\ntype State\n    array<float> ordinary\n    varip int ticks=0\nvar array<float> a=array.from(10.0)\nvarip State s=na\nif na(s) or (barstate.isnew and barstate.isrealtime)\n    s:=State.new(a)\ns.ordinary.push(close)\ns.ticks+=1\nplot(a.sum())\nplot(s.ordinary.sum())\nplot(s.ticks)'
 const q=await runObserved(shared);assert.equal(q.execution,'passed',q.error)
 assert.deepEqual(q.observedReplay.trace.map(t=>t.values),[[31,31,1],[32,32,2],[33,33,3],[47,47,1],[48,48,2]])
})

test('nested inherited selectors use outer market and timeframe, not chart identity',async()=>{
 const t=1704067200000,make=(symbol,step,values)=>({datasetId:symbol+step,source:'synthetic',symbol,timeframe:String(step/60000),rows:values.map((c,i)=>({timestamp:t+i*step,open:c,high:c,low:c,close:c,volume:1}))})
 const base=make('BTC',60000,Array(30).fill(999)),outer=make('ETH',300000,[10,11,12,13,14,15]),inner=make('ETH',900000,[100,200])
 const d={...base,contexts:[outer,inner]},head='//@version=6\nindicator("Inherit")\nplot(request.security("ETH","5",'
 for(const expr of ['request.security(syminfo.tickerid,"15",close)+close','request.security("","15",close)+close']){
  const r=await run(head+expr+'))',JSON.stringify(d));assert.equal(r.execution,'passed',r.error)
  assert.deepEqual(values(r),[...Array(14).fill(null),...Array(5).fill(112),...Array(5).fill(113),...Array(5).fill(114),215])
 }
 for(const expr of ['request.security("","",close)+close','request.security(syminfo.tickerid,timeframe.period,close)+close']){
  const r=await run(head+expr+'))',JSON.stringify(d));assert.equal(r.execution,'passed',r.error)
  assert.deepEqual(values(r),base.rows.map((_,i)=>{const j=Math.floor((i+1)/5)-1;return j<0?null:2*outer.rows[j].close}))
 }
 const bad=await run(head.replace('"ETH"','close>open?"ETH":"BTC"')+'request.security("","15",close)))',JSON.stringify(d));assert.equal(bad.execution,'not run')
})

test('new varip parent object restores nested ordinary UDT graph and preserves marked child fields',async()=>{
 const source='//@version=6\nindicator("Nested state")\ntype Child\n    float value=10\n    varip int ticks=0\ntype Parent\n    Child child\nvarip Parent p=na\nif na(p) or (barstate.isnew and barstate.isrealtime)\n    p:=Parent.new(Child.new())\np.child.value+=close\np.child.ticks+=1\nplot(p.child.value)\nplot(p.child.ticks)'
 const r=await runObserved(source);assert.equal(r.execution,'passed',r.error)
 assert.deepEqual(r.observedReplay.trace.map(t=>t.values),[[21,1],[22,2],[23,3],[24,1],[25,2]])
})

test('descending nested security takes last intrabar in each outer period and rejects incomplete coverage',async()=>{
 const t=1704067200000,make=(symbol,step,values)=>({datasetId:symbol+step,source:'synthetic',symbol,timeframe:String(step/60000),rows:values.map((c,i)=>({timestamp:t+i*step,open:c,high:c,low:c,close:c,volume:1}))})
 const base=make('BTC',60000,Array.from({length:30},(_,i)=>100+i)),outer=make('ETH',900000,[10,20]),inner=make('ETH',300000,[1,2,3,4,5,6])
 const d={...base,contexts:[outer,inner]},src='//@version=6\nindicator("Descending")\nplot(request.security("ETH","15",request.security("ETH","5",close)+close))'
 const r=await run(src,JSON.stringify(d));assert.equal(r.execution,'passed',r.error)
 assert.deepEqual(values(r),[...Array(14).fill(null),...Array(15).fill(13),26])
 const q=await run(src.replace('"ETH","5",close','"ETH","5",ta.sma(close,2)'),JSON.stringify(d));assert.equal(q.execution,'passed',q.error);assert.deepEqual(values(q),[...Array(14).fill(null),...Array(15).fill(12.5),25.5])
 const prefix=await run(src,JSON.stringify({...d,rows:base.rows.slice(0,20)}));assert.equal(prefix.execution,'passed',prefix.error);assert.deepEqual(values(prefix),values(r).slice(0,20))
 const bad=await run(src,JSON.stringify({...d,contexts:[outer,{...inner,rows:inner.rows.slice(1)}]}));assert.equal(bad.execution,'not run')
})

test('recursive ordinary UDT link shares identity through a persistent parent and rolls back cyclic state',async()=>{
 const source='//@version=6\nindicator("Recursive state")\ntype Node\n    float value=10\n    varip int ticks=0\n    Node next=na\nvarip Node p=Node.new()\nif barstate.isfirst\n    p.next:=p\np.value+=close\np.next.ticks+=1\nplot(p.next.value)\nplot(p.ticks)'
 const r=await runObserved(source);assert.equal(r.execution,'passed',r.error)
 assert.deepEqual(r.observedReplay.trace.map(t=>t.values),[[31,2],[32,3],[33,4],[47,5],[48,6]])
})

test('finite dynamic outer nested request chooses explicit independent target and inner feed',async()=>{
 const t=1704067200000,make=(symbol,step,values)=>({datasetId:symbol+step,source:'synthetic',symbol,timeframe:String(step/60000),rows:values.map((c,i)=>({timestamp:t+i*step,open:c,high:c,low:c,close:c,volume:1}))})
 const base=make('BTC',60000,Array.from({length:30},(_,i)=>100+i)),eth=make('ETH',300000,[10,11,12,13,14,15]),sol=make('SOL',300000,[20,21,22,23,24,25]),inner=make('BTC',900000,[100,200])
 const src='//@version=6\nindicator("Dynamic outer")\nplot(request.security(bar_index%2==0?"ETH":"SOL","5",request.security("BTC","15",close)+close))'
 const d={...base,contexts:[eth,sol,inner]},r=await run(src,JSON.stringify(d));assert.equal(r.execution,'passed',r.error)
 const expected=base.rows.map((_,i)=>{const j=Math.floor((i+1)/5)-1,k=Math.floor((i+1)/15)-1;return k<0?null:(i%2===0?eth:sol).rows[j].close+inner.rows[k].close})
 assert.deepEqual(values(r),expected)
 assert.equal((await run(src,JSON.stringify({...d,contexts:[eth,inner]}))).execution,'not run')
 const prefix=await run(src,JSON.stringify({...d,rows:base.rows.slice(0,23)}));assert.equal(prefix.execution,'passed',prefix.error);assert.deepEqual(values(prefix),expected.slice(0,23))
})

test('nested dynamic inner selector evaluates on the outer timeframe rather than chart clock',async()=>{
 const t=1704067200000,make=(symbol,step,values)=>({datasetId:symbol+step,source:'synthetic',symbol,timeframe:String(step/60000),rows:values.map((c,i)=>({timestamp:t+i*step,open:c,high:c,low:c,close:c,volume:1}))})
 const base=make('BTC',60000,Array(45).fill(999)),outer=make('ETH',300000,Array.from({length:9},(_,i)=>10+i)),btc=make('BTC',900000,[100,200,300]),sol=make('SOL',900000,[1000,2000,3000])
 const d={...base,contexts:[outer,btc,sol]},src='//@version=6\nindicator("Dynamic inner")\nplot(request.security("ETH","5",request.security(bar_index%2==0?"BTC":"SOL","15",close)+close))'
 const r=await run(src,JSON.stringify(d));assert.equal(r.execution,'passed',r.error)
 const expected=base.rows.map((_,i)=>{const j=Math.floor((i+1)/5)-1,k=Math.floor((j+1)/3)-1;return k<0?null:(j%2===0?btc:sol).rows[k].close+outer.rows[j].close})
 assert.deepEqual(values(r),expected)
 const prefix=await run(src,JSON.stringify({...d,rows:base.rows.slice(0,23)}));assert.equal(prefix.execution,'passed',prefix.error);assert.deepEqual(values(prefix),expected.slice(0,23))
 assert.equal((await run(src,JSON.stringify({...d,contexts:[outer,btc]}))).execution,'not run')
})

test('finite dynamic parent resolves inherited child market per selected branch',async()=>{
 const t=1704067200000,make=(symbol,step,values)=>({datasetId:symbol+step,source:'synthetic',symbol,timeframe:String(step/60000),rows:values.map((c,i)=>({timestamp:t+i*step,open:c,high:c,low:c,close:c,volume:1}))})
 const base=make('BTC',60000,Array(30).fill(999)),eth=make('ETH',300000,[10,11,12,13,14,15]),sol=make('SOL',300000,[20,21,22,23,24,25]),eth15=make('ETH',900000,[100,200]),sol15=make('SOL',900000,[1000,2000])
 const src='//@version=6\nindicator("Dynamic inherited")\nplot(request.security(bar_index%2==0?"ETH":"SOL","5",request.security(syminfo.tickerid,"15",close)+close))'
 const d={...base,contexts:[eth,sol,eth15,sol15]},r=await run(src,JSON.stringify(d));assert.equal(r.execution,'passed',r.error)
 const expected=base.rows.map((_,i)=>{const j=Math.floor((i+1)/5)-1,k=Math.floor((i+1)/15)-1;return k<0?null:(i%2===0?eth:sol).rows[j].close+(i%2===0?eth15:sol15).rows[k].close})
 assert.deepEqual(values(r),expected)
 assert.equal((await run(src,JSON.stringify({...d,contexts:[eth,sol,eth15]}))).execution,'not run')
 const prefix=await run(src,JSON.stringify({...d,rows:base.rows.slice(0,23)}));assert.equal(prefix.execution,'passed',prefix.error);assert.deepEqual(values(prefix),expected.slice(0,23))
})

test('named finite outer selector inherits child identity at the actual chart-clock binding',async()=>{
 const t=1704067200000,make=(symbol,step,values)=>({datasetId:symbol+step,source:'synthetic',symbol,timeframe:String(step/60000),rows:values.map((c,i)=>({timestamp:t+i*step,open:c,high:c,low:c,close:c,volume:1}))})
 const base=make('BTC',60000,Array(30).fill(999)),eth=make('ETH',300000,[10,11,12,13,14,15]),sol=make('SOL',300000,[20,21,22,23,24,25]),eth15=make('ETH',900000,[100,200]),sol15=make('SOL',900000,[1000,2000])
 const src='//@version=6\nindicator("Named dynamic inherited")\nstring selected=bar_index%2==0?"ETH":"SOL"\nstring frame="5"\nplot(request.security(selected,frame,request.security(syminfo.tickerid,"15",close)+close))'
 const d={...base,contexts:[eth,sol,eth15,sol15]},r=await run(src,JSON.stringify(d));assert.equal(r.execution,'passed',r.error)
 const expected=base.rows.map((_,i)=>{const j=Math.floor((i+1)/5)-1,k=Math.floor((i+1)/15)-1;return k<0?null:(i%2===0?eth:sol).rows[j].close+(i%2===0?eth15:sol15).rows[k].close})
 assert.deepEqual(values(r),expected)
 const prefix=await run(src,JSON.stringify({...d,rows:base.rows.slice(0,23)}));assert.equal(prefix.execution,'passed',prefix.error);assert.deepEqual(values(prefix),expected.slice(0,23))
 assert.equal((await run(src,JSON.stringify({...d,contexts:[eth,sol,eth15]}))).execution,'not run')
 const {pineContextSpecs}=await import('../public/pine/contexts.mjs')
 assert.deepEqual(pineContextSpecs(src,new Set(['BTC','ETH','SOL']),'BTC',60000,{resin:true}).map(x=>x.coin+':'+x.period).sort(),['ETH:15m','ETH:5m','SOL:15m','SOL:5m'])
})

test('magnified stop entry can re-evaluate a bracket in the next subbar',async()=>{
 const t=1704067200000
 const sub=Array.from({length:5},()=>[10,10,10,10]).concat([[10,11,10,11],[11,13,11,13],[13,13,8,10],[10,10,10,10],[10,10,10,10]],Array.from({length:5},()=>[10,10,10,10]))
 const rows=sub.map(([open,high,low,close],i)=>({timestamp:t+i*60000,open,high,low,close,volume:1}))
 const base=[0,1,2].map(i=>{const r=rows.slice(i*5,i*5+5);return {timestamp:r[0].timestamp,open:r[0].open,high:Math.max(...r.map(x=>x.high)),low:Math.min(...r.map(x=>x.low)),close:r.at(-1).close,volume:5}})
 const d={datasetId:'stop-coof',source:'synthetic',symbol:'BTC',timeframe:'5',tickSize:.01,rows:base,contexts:[{datasetId:'sub',source:'synthetic',symbol:'BTC',timeframe:'1',rows}]}
 const src='//@version=6\nstrategy("Stop entry",use_bar_magnifier=true,calc_on_order_fills=true)\nif bar_index==0\n    strategy.entry("L",strategy.long,qty=1,stop=11)\nif strategy.position_size>0\n    strategy.exit("X","L",stop=strategy.position_avg_price-2,limit=strategy.position_avg_price+2)'
 const r=await run(src,JSON.stringify(d));assert.equal(r.execution,'passed',r.error);assert.deepEqual(r.strategy.trades.map(t=>[t.entry_price,t.exit_price,t.profit]),[[11,13,2]])
 // The limit is reached only after the earlier 13 high; the new
 // bracket must not use that already traversed high as its target fill.
 const limit=await run(src.replace('qty=1,stop=11','qty=1,limit=9'),JSON.stringify(d))
 assert.equal(limit.execution,'passed',limit.error)
 assert.deepEqual(limit.strategy.trades,[])
 assert.deepEqual(limit.strategy.openTrades.map(t=>[t.entry_price,t.size]),[[9,1]])
})

test('Resin renders custom OHLC series and bounded arrows with real coordinates',async()=>{
 const src='//@version=6\nindicator("Series visual")\nplotcandle(open,high,low,close,color=close>open?color.green:color.red,wickcolor=color.blue,bordercolor=color.gray)\nplotbar(open,high,low,close,color=color.orange)\nplotarrow(close-open,colorup=color.green,colordown=color.red,minheight=5,maxheight=20)\nplotchar(close>open,"UP","x",location=location.abovebar,color=color.blue)'
 const r=await run(src);assert.equal(r.execution,'passed',r.error)
 const {resinChartResult}=await import('../public/pine/resin-visuals.mjs'),v=resinChartResult(r),series=v.drawings.filter(d=>d.kind==='price-series'),arrows=v.drawings.filter(d=>d.kind==='arrow')
 assert.deepEqual(series.map(s=>s.style),['candle','ohlc'])
 for(const s of series)assert.deepEqual(s.bars.map(b=>[b.timestamp,b.open,b.high,b.low,b.close]),rows.map(r=>[r.timestamp,r.open,r.high,r.low,r.close]))
 assert.equal(v.plots.filter(p=>p.rangeCarrier).length,4)
 assert.equal(arrows.length,rows.filter(r=>r.close!==r.open).length);assert.equal(Math.max(...arrows.map(a=>a.height)),20)
 assert.ok(arrows.every(a=>a.height>=5&&a.height<=20))
 assert.equal(v.drawings.filter(d=>d.kind==='shape'&&d.glyph==='x').length,rows.filter(r=>r.close>r.open).length)
})

test('drawing.all enumerates actual handles, excludes GC/deleted records, and restores on intrabar rollback',async()=>{
 const src='//@version=6\nindicator("Drawing registry",max_lines_count=2)\nline.new(bar_index,open,bar_index+1,close)\nplot(array.size(line.all))\nif barstate.islast\n    line.delete(array.get(line.all,0))\nplot(array.size(line.all))'
 const r=await run(src);assert.equal(r.execution,'passed',r.error)
 assert.deepEqual(values(r),[1,...Array(rows.length-1).fill(2)])
 assert.equal(r.plots[1].points.at(-1).value,1)
 const o=await runObserved(src);assert.equal(o.execution,'passed',o.error)
 assert.deepEqual(o.observedReplay.trace.map(t=>t.values),[[2,1],[2,1],[2,1],[2,1],[2,1]])
})
test('explicit 24x7 native timeframe gives correct time_close on a single bar',async()=>{
 const d={...JSON.parse(fixture),rows:rows.slice(0,1)}
 const r=await run('//@version=6\nindicator("Native close")\nplot(time_close-time)',JSON.stringify(d))
 assert.equal(r.execution,'passed',r.error);assert.deepEqual(values(r),[60000])
})

test('retained QuickJS runtime applies over 2048 actual supplied updates without recompiling or historical replay',async()=>{
 const {openResinObservedRuntime}=await import('../services/pine/resin-runner.bundle.mjs')
 const t=1704067200000,M=60000
 const row=(timestamp,open,high,low,close,volume)=>({timestamp,open,high,low,close,volume})
 const warm=row(t,10,10,10,10,1),first=row(t+M,11,11,11,11,1)
 const start={...first,observedAt:t+M+1,confirmed:false}
 const dataset=JSON.stringify({datasetId:'incremental',source:'synthetic actual supplied revisions',symbol:'BTC',timeframe:'1',rows:[warm,first],updates:[start]})
 const source='//@version=6\nindicator("Incremental")\nvar int a=0\nvarip int b=0\na+=1\nb+=1\nplot(a)\nplot(b)\nplot(ta.sma(close,2))'
 const session=await openResinObservedRuntime({source,dataset})
 try{
  assert.deepEqual(session.initial[0].trace.values,[2,2,10.5])
  let r
  for(let i=2;i<=2200;i++)r=session.push({...first,volume:i,observedAt:t+M+i,confirmed:false})
  assert.equal(r.compilations,1);assert.equal(r.barExecutions,2201);assert.equal(r.applied,2200)
  assert.deepEqual(r.trace.values,[2,2201,10.5])
  const confirmed=session.push({...first,volume:2200,observedAt:t+2*M,confirmed:true})
  assert.deepEqual(confirmed.trace.values,[2,2202,10.5])
  const next=session.push({...row(t+2*M,12,12,12,12,1),observedAt:t+2*M+1,confirmed:false})
  assert.deepEqual(next.trace.values,[3,2203,11.5]);assert.equal(next.barCount,3);assert.equal(next.barExecutions,2203)
  assert.throws(()=>session.push({...row(t+4*M,13,13,13,13,1),observedAt:t+4*M+1,confirmed:false}),/continuity/)
  assert.equal(session.closed,true)
 }finally{session.close()}
})
test('retained runtime agrees with batch replay across stateful indicators and explicit journal reconstruction',async()=>{
 const {openResinObservedRuntime}=await import('../services/pine/resin-runner.bundle.mjs')
 const source='//@version=6\nindicator("Incremental parity")\nvar int a=0\nvarip int b=0\na+=1\nb+=1\nplot(a)\nplot(b)\nplot(ta.ema(close,2))\nplot(ta.sma(close,bar_index%2+1))'
 const full=await runObserved(source);assert.equal(full.execution,'passed',full.error)
 // Same frozen synthetic updates used by runObserved.
 const d=observationFixture(),initial={...d,rows:d.rows.slice(0,2).map((r,i)=>i===1?{timestamp:r.timestamp,open:d.updates[0].open,high:d.updates[0].high,low:d.updates[0].low,close:d.updates[0].close,volume:d.updates[0].volume}:r),updates:d.updates.slice(0,1)}
 const session=await openResinObservedRuntime({source,dataset:JSON.stringify(initial)})
 const trace=[session.initial[0].trace.values]
 try{for(const u of d.updates.slice(1))trace.push(session.push(u).trace.values)}finally{session.close()}
 assert.deepEqual(trace,full.observedReplay.trace.map(x=>x.values))
 const recovered=await openResinObservedRuntime({source,dataset:JSON.stringify(initial)})
 try{assert.deepEqual(d.updates.slice(1).map(u=>recovered.push(u).trace.values),trace.slice(1))}finally{recovered.close()}
})

test('retained chart snapshot matches original replay plots and drawing metadata after each supplied update',async()=>{
 const {openResinObservedRuntime}=await import('../services/pine/resin-runner.bundle.mjs')
 const d=observationFixture(),source='//@version=6\nindicator("Snapshot",overlay=true)\nvar int a=0\nvarip int b=0\na+=1\nb+=1\nplot(a,title="ordinary",color=close>open?color.green:color.red)\nplot(b,title="persistent")\nbarcolor(close>open?#2A7B91:na)\nlabel.new(bar_index,close,str.tostring(close))'
 const prefix=n=>{
  const updates=d.updates.slice(0,n),last=updates.at(-1)
  const rows=d.rows.filter(r=>r.timestamp<=last.timestamp).map(r=>r.timestamp===last.timestamp?Object.fromEntries(['timestamp','open','high','low','close','volume'].map(k=>[k,last[k]])):r)
  return {...d,rows,updates}
 }
 const session=await openResinObservedRuntime({source,dataset:JSON.stringify(prefix(1))})
 try{
  for(let n=1;n<=d.updates.length;n++){
   if(n>1)session.push(d.updates[n-1])
   const actual=session.snapshot(),expected=await runObserved(source,prefix(n))
   assert.equal(expected.execution,'passed',expected.error)
   assert.deepEqual(actual.plots,expected.plots)
   assert.deepEqual(actual.visuals,expected.visuals)
  }
 }finally{session.close()}
})

test('finite computed security strings share compiler dependency semantics and reject unknown feeds',async()=>{
 const t=1704067200000,make=(symbol,step,values)=>({datasetId:symbol+step,source:'synthetic',symbol,timeframe:String(step/60000),rows:values.map((c,i)=>({timestamp:t+i*step,open:c,high:c,low:c,close:c,volume:1}))})
 const base=make('BTC',60000,Array(15).fill(999)),eth=make('ETH',300000,[10,11,12]),sol=make('SOL',300000,[20,21,22])
 const source='//@version=6\nindicator("Computed strings")\nplot(request.security("E"+"TH",""+"5",close))\nplot(request.security((bar_index%2==0?"ET":"SO")+(bar_index%2==0?"H":"L"),"5",close))'
 // Use one finite varying operand, avoiding impossible Cartesian branches.
 const src=source.replace('(bar_index%2==0?"ET":"SO")+(bar_index%2==0?"H":"L")','(bar_index%2==0?"ETH":"SOL")+""')
 const d={...base,contexts:[eth,sol]},r=await run(src,JSON.stringify(d))
 assert.equal(r.execution,'passed',r.error)
 assert.deepEqual(values(r),base.rows.map((_,i)=>eth.rows[Math.floor((i+1)/5)-1]?.close??null))
 assert.deepEqual(r.plots[1].points.map(p=>p.value),base.rows.map((_,i)=>(i%2===0?eth:sol).rows[Math.floor((i+1)/5)-1]?.close??null))
 assert.equal((await run(src,JSON.stringify({...d,contexts:[eth]}))).execution,'not run')
 assert.equal((await run(src.replace('"E"+"TH"','"E"+str.tostring(bar_index)'),JSON.stringify(d))).execution,'not run')
})

test('table cell construction and setters preserve explicit pane-relative dimensions and text style',async()=>{
 const source='//@version=6\nindicator("Table dimensions",overlay=true)\nvar t=table.new(position.top_right,2,1)\nif barstate.islast\n    table.cell(t,0,0,"A",width=20,height=10,text_halign=text.align_left,text_valign=text.align_top,text_size=size.large)\n    table.cell(t,1,0,"B",width=10,height=5)\n    table.cell_set_width(t,1,0,30)\n    table.cell_set_height(t,1,0,15)'
 const r=await run(source);assert.equal(r.execution,'passed',r.error)
 const {resinChartResult}=await import('../public/pine/resin-visuals.mjs'),table=resinChartResult(r).drawings.find(d=>d.kind==='table')
 assert.ok(table);assert.deepEqual(table.cells.map(c=>[c.width,c.height,c.textHAlign,c.textVAlign]),[[20,10,'left','top'],[30,15,'center','center']])
 assert.equal((await run(source.replace('width(t,1,0,30)','width(t,1,0,-30)'))).execution,'not run')
})

test('retained native bars cross the historical import limit without reinitializing state or history',async()=>{
 const {openResinObservedRuntime}=await import('../services/pine/resin-runner.bundle.mjs')
 const t=1704067200000,M=60000
 const row=i=>({timestamp:t+i*M,open:10+i,high:10+i,low:10+i,close:10+i,volume:1})
 const first={...row(1),observedAt:t+M+1,confirmed:false}
 const dataset=JSON.stringify({datasetId:'capacity',source:'synthetic continuous revisions',symbol:'BTC',timeframe:'1',rows:[row(0),row(1)],updates:[first]})
 const source='//@version=6\nindicator("Long runtime")\nvar float total=0\nvarip int ticks=0\ntotal+=close\nticks+=1\nplot(total)\nplot(ticks)\nplot(close[2000])\nplot(ta.ema(close,3))'
 const s=await openResinObservedRuntime({source,dataset})
 try{
  for(let i=1;i<=9999;i++){
   if(i!==1)s.push({...row(i),observedAt:t+i*M+1,confirmed:false})
   const r=s.push({...row(i),observedAt:t+(i+1)*M,confirmed:true})
   assert.equal(r.compilations,1);assert.equal(r.barCount,i+1)
   assert.equal(r.trace.values[0],(i+1)*(20+i)/2)
   assert.equal(r.trace.values[1],1+2*i)
   assert.equal(r.trace.values[2],i>=2000?10+i-2000:null)
  }
  const v=s.snapshot();assert.equal(v.plots[0].points.length,10000)
  assert.ok(Math.abs(v.plots[3].points.at(-1).value-10008)<1e-8)
  assert.throws(()=>s.push({...row(10000),observedAt:t+10000*M+1,confirmed:false}),/capacity/)
  assert.equal(s.closed,true)
 }finally{s.close()}
})

test('table tooltip and font family setters preserve real cell attributes',async()=>{
 const code='//@version=6\nindicator("Table fonts",overlay=true)\nvar t=table.new(position.top_right,2,1)\nif barstate.islast\n    table.cell(t,0,0,"A",tooltip="first",text_font_family=font.family_monospace,text_formatting=text.format_bold)\n    table.cell(t,1,0,"B",tooltip="old")\n    table.cell_set_tooltip(t,1,0,"second")\n    table.cell_set_text_font_family(t,1,0,font.family_monospace)'
 const r=await run(code);assert.equal(r.execution,'passed',r.error)
 const {resinChartResult}=await import('../public/pine/resin-visuals.mjs'),d=resinChartResult(r).drawings.find(d=>d.kind==='table')
 assert.deepEqual(d.cells.map(c=>[c.text,c.tooltip,c.fontFamily,c.formatting]),[['A','first','monospace','bold'],['B','second','monospace','']])
})

test('finite named selector domains use the actual binding value for higher and lower requests',async()=>{
 const t=1704067200000,make=(symbol,step,values)=>({datasetId:symbol+step,source:'synthetic',symbol,timeframe:String(step/60000),rows:values.map((c,i)=>({timestamp:t+i*step,open:c,high:c,low:c,close:c,volume:1}))})
 const base=make('BTC',60000,Array.from({length:15},(_,i)=>100+i)),eth=make('ETH',300000,[10,11,12]),sol=make('SOL',300000,[20,21,22])
 const source='//@version=6\nindicator("Named domains")\nstring chosen=bar_index%2==0?"ETH":"SOL"\nstring alias=chosen\nstring period=""+ "5"\nplot(request.security(alias,period,close))'
 const d={...base,contexts:[eth,sol]},r=await run(source,JSON.stringify(d))
 assert.equal(r.execution,'passed',r.error)
 assert.deepEqual(values(r),base.rows.map((_,i)=>(i%2===0?eth:sol).rows[Math.floor((i+1)/5)-1]?.close??null))
 const p=await run(source,JSON.stringify({...d,rows:base.rows.slice(0,9)}))
 assert.equal(p.execution,'passed',p.error);assert.deepEqual(values(p),values(r).slice(0,9))
 for(const code of [source.replace('version=6','version=5'),source.replace('string alias=chosen','string alias=chosen\nalias:="OTHER"')])assert.equal((await run(code,JSON.stringify(d))).execution,'not run')
 assert.equal((await run(source,JSON.stringify({...d,contexts:[eth]}))).execution,'not run')
 const lowerBase=make('BTC',300000,[100,101,102]),lowerEth=make('ETH',60000,Array.from({length:15},(_,i)=>10+i)),lowerSol=make('SOL',60000,Array.from({length:15},(_,i)=>20+i))
 const lower=source.replace('""+ "5"','"1"').replace('plot(request.security(alias,period,close))','plot(request.security_lower_tf(alias,period,close).sum())')
 const l=await run(lower,JSON.stringify({...lowerBase,contexts:[lowerEth,lowerSol]}))
 assert.equal(l.execution,'passed',l.error);assert.deepEqual(values(l),[60,135,110])
})

test('magnified resting limit entry uses the causal end-of-leg model for opening and intrabar fills',async()=>{
 const t=1704067200000
 const source='//@version=6\nstrategy("Limit open only",use_bar_magnifier=true,calc_on_order_fills=true)\nif bar_index==0\n    strategy.entry("L",strategy.long,qty=1,limit=9)\nif strategy.position_size>0\n    strategy.exit("X","L",stop=strategy.position_avg_price-2,limit=strategy.position_avg_price+2)'
 const make=path=>{
  const sub=Array.from({length:5},()=>[10,10,10,10]).concat(path,Array.from({length:5},()=>[10,10,10,10]))
  const rows=sub.map(([open,high,low,close],i)=>({timestamp:t+i*60000,open,high,low,close,volume:1}))
  return JSON.stringify({datasetId:'limit-open',source:'synthetic',symbol:'BTC',timeframe:'5',tickSize:.01,rows:[0,1,2].map(i=>{const r=rows.slice(i*5,i*5+5);return {timestamp:r[0].timestamp,open:r[0].open,high:Math.max(...r.map(x=>x.high)),low:Math.min(...r.map(x=>x.low)),close:r.at(-1).close,volume:5}}),contexts:[{datasetId:'sub',source:'synthetic',symbol:'BTC',timeframe:'1',rows}]})
 }
 const accepted=await run(source,make([[9,9,9,9],[9,11,9,11],[11,11,8,9],[9,10,9,10],[10,10,10,10]]))
 assert.equal(accepted.execution,'passed',accepted.error);assert.deepEqual(accepted.strategy.trades.map(x=>[x.entry_price,x.exit_price,x.profit]),[[9,11,2]])
 // Retain the original three discriminating paths. The pinned reference
 // used a path leg as its resume subbar index; our causal oracle covers
 // all nine fields separately, including mirrored and shifted paths.
 for(const [path,exit] of [
  [[[10,10,8,9],[9,9,7,7],[7,11,7,10],[10,10,10,10],[10,10,10,10]],7],
  [[[10,10,6,9],[9,12,9,11],[11,11,8,9],[9,10,9,10],[10,10,10,10]],6],
  [[[10,10,6,9],[9,9,7,7],[7,11,7,10],[10,10,10,10],[10,10,10,10]],6]
 ]){
  const r=await run(source,make(path))
  assert.equal(r.execution,'passed',r.error);assert.deepEqual(r.strategy.trades.map(x=>[x.entry_price,x.exit_price,x.profit]),[[9,exit,exit-9]])
 }
 const combined=await run(source.replace('qty=1,limit=9','qty=1,limit=9,stop=11'),make(Array.from({length:5},()=>[10,10,10,10])))
 assert.equal(combined.execution,'not run');assert.match(combined.error,/stop-limit entry unverified/)
 const noFill=await run(source,make(Array.from({length:5},()=>[10,10,10,10])))
 assert.equal(noFill.execution,'passed',noFill.error);assert.equal(noFill.strategy.trades.length,0)
})

test('required request parameters accept named order and resolve direct chart defaults without inventing a feed',async()=>{
 const t=1704067200000,make=(symbol,step,values)=>({datasetId:symbol+step,source:'synthetic',symbol,timeframe:String(step/60000),rows:values.map((c,i)=>({timestamp:t+i*step,open:c,high:c,low:c,close:c,volume:1}))})
 const base=make('BTC',60000,Array.from({length:15},(_,i)=>100+i)),eth=make('ETH',300000,[10,11,12]),d={...base,contexts:[eth]}
 const head='//@version=6\nindicator("Required named arguments")\n'
 const r=await run(head+'plot(request.security(expression=close,timeframe="5",symbol="ETH"))\nplot(request.security(symbol="",timeframe="",expression=close))\nplot(request.security("ETH","5",close,gaps=barmerge.gaps_on))\nplot(request.security(syminfo.tickerid,timeframe.period,close))',JSON.stringify(d))
 assert.equal(r.execution,'passed',r.error)
 assert.deepEqual(values(r),base.rows.map((_,i)=>eth.rows[Math.floor((i+1)/5)-1]?.close??null))
 assert.deepEqual(r.plots[1].points.map(p=>p.value),base.rows.map(r=>r.close))
 assert.deepEqual(r.plots[2].points.map(p=>p.value),base.rows.map((_,i)=>(i+1)%5===0?eth.rows[(i+1)/5-1].close:null))
 assert.deepEqual(r.plots[3].points.map(p=>p.value),base.rows.map(r=>r.close))
 const missing=await run(head+'plot(request.security(symbol="ETH",timeframe="5",expression=close))',JSON.stringify(base))
 assert.equal(missing.execution,'not run')
 for(const call of ['request.security("BTC",symbol="ETH",timeframe="1",expression=close)','request.security(symbol="BTC",timeframe="1")','request.security(symbol="BTC",timeframe="1",expression=close,lookahead=barmerge.lookahead_on)'])assert.equal((await run(head+'plot('+call+')',JSON.stringify(base))).execution,'not run',call)
 const coarse=make('BTC',300000,[10,20,30]),fine=make('BTC',60000,Array.from({length:15},(_,i)=>100+i))
 const lower=await run(head+'a=request.security_lower_tf(expression=close,timeframe="1",symbol="")\nplot(a.sum())',JSON.stringify({...coarse,contexts:[fine]}))
 assert.equal(lower.execution,'passed',lower.error);assert.deepEqual(values(lower),[510,535,560])
})

test('explicit historical price grid is usable without inferring unverified symbol metadata',async()=>{
 const src='//@version=6\nindicator("Explicit grid")\nplot(syminfo.mintick)\nplot(syminfo.minmove)\nplot(syminfo.pricescale)'
 const base=JSON.parse(fixture)
 for(let i=0;i<2;i++){
  const missing=await run(src);assert.equal(missing.execution,'not run');assert.match(missing.error,/Explicit tickSize required/)
  const r=await run(src,JSON.stringify({...base,tickSize:.01}))
  assert.equal(r.execution,'passed',r.error)
  assert.deepEqual(r.plots.map(p=>p.points.map(v=>v.value)),[rows.map(()=>.01),rows.map(()=>1),rows.map(()=>100)])
 }
 const invalid=await run(src,JSON.stringify({...base,tickSize:.03}));assert.equal(invalid.execution,'not run');assert.match(invalid.error,/reciprocal-integer tick grid/)
 for(const property of ['mincontract','pointvalue']){
  const r=await run('//@version=6\nindicator("Unknown metadata")\nplot(syminfo.'+property+')',JSON.stringify({...base,tickSize:.01}))
  assert.equal(r.execution,'not run');assert.match(r.error,/Unsupported Resin lot or point-value/)
 }
 const context={...base,symbol:'ETH',datasetId:'ETH-context'}
 const external=await run(src,JSON.stringify({...base,tickSize:.01,contexts:[context]}));assert.equal(external.execution,'not run');assert.match(external.error,/Unsupported Resin price grid/)
})

test('verified chart grid and chart context run together in manual history',async()=>{
 const base=JSON.parse(fixture)
 const source='//@version=6\nindicator("Chart grid and context")\nplot(request.security(syminfo.tickerid,timeframe.period,close))\nplot(syminfo.mintick)'
 const missing=await run(source,JSON.stringify(base))
 assert.equal(missing.execution,'not run');assert.match(missing.error,/Explicit tickSize required/)
 const result=await run(source,JSON.stringify({...base,tickSize:.01}))
 assert.equal(result.execution,'passed',result.error)
 assert.deepEqual(values(result),rows.map(r=>r.close))
 assert.deepEqual(result.plots[1].points.map(p=>p.value),rows.map(()=>.01))
})

test('Binance canonical spot and perpetual Resin identity, self and lower contexts never alias',async()=>{
 const t=1704067200000,step=60000
 const src='//@version=6\nindicator("Binance contexts")\na=request.security_lower_tf(syminfo.tickerid,"1",close)\nplot(a.size())\nplot(a.sum())\nplot(request.security(syminfo.tickerid,"5",close))'
 for(const kind of ['SPOT','PERP']){
  const symbol='BINANCE:'+kind+':BTCUSDT:TRADE'
  const lower=Array.from({length:15},(_,i)=>({timestamp:t+i*step,open:10+i,high:12+i,low:9+i,close:11+i,volume:1}))
  const d={datasetId:'bn-'+kind,source:'controlled identity fixture',symbol,timeframe:'5',rows:[0,1,2].map(i=>({timestamp:t+i*5*step,open:10+i*5,high:16+i*5,low:9+i*5,close:15+i*5,volume:5})),contexts:[{datasetId:'bn-lower-'+kind,source:'controlled identity fixture',symbol,timeframe:'1',rows:lower}]}
  const r=await run(src,JSON.stringify(d))
  assert.equal(r.execution,'passed',r.error)
  assert.deepEqual(r.plots[0].points.map(p=>p.value),[5,5,5])
  assert.deepEqual(r.plots[1].points.map(p=>p.value),[65,90,115])
  assert.deepEqual(r.plots[2].points.map(p=>p.value),[15,20,25])
  const other=kind==='SPOT'?'PERP':'SPOT'
  const bad=await run(src,JSON.stringify({...d,contexts:[{...d.contexts[0],symbol:'BINANCE:'+other+':BTCUSDT:TRADE'}]}))
  assert.notEqual(bad.execution,'passed')
 }
})

test('verified identical external grids are accepted; missing or different grids stay rejected',async()=>{
 const base={...JSON.parse(fixture),tickSize:.01}
 const ctx={...base,datasetId:'external-grid',symbol:'ETH'}
 const source='//@version=6\nindicator("External grid")\nplot(syminfo.mintick)\nplot(request.security("ETH","1",close))'
 const result=await run(source,JSON.stringify({...base,contexts:[ctx]}))
 assert.equal(result.execution,'passed',result.error)
 assert.deepEqual(values(result),rows.map(()=>.01))
 assert.deepEqual(result.plots[1].points.map(p=>p.value),rows.map(r=>r.close))
 for(const tickSize of [undefined,.001]){
  const invalid=await run(source,JSON.stringify({...base,contexts:[{...ctx,tickSize}]}))
  assert.equal(invalid.execution,'not run');assert.match(invalid.error,/Unsupported Resin price grid/)
 }
})
test('immutable chained chart-symbol selectors resolve without inventing a context',async()=>{
 const source='//@version=6\nindicator("Immutable alias")\nsym1=syminfo.tickerid\nsym2=sym1\nplot(request.security(sym2,"1",close))'
 const result=await runResinHistory({source,dataset:fixture,mode:'resin-history',historicalLookahead:true})
 assert.equal(result.execution,'passed',result.error)
 assert.deepEqual(values(result),rows.map(r=>r.close))
 const invalid=await runResinHistory({source:source.replace('sym2=sym1','sym2=sym1\nsym1:="ETH"'),dataset:fixture,mode:'resin-history',historicalLookahead:true})
 assert.equal(invalid.execution,'not run')
})

test('named variadic extrema preserve positional results and reject invalid bindings',async()=>{
 const src='//@version=6\nindicator("Named extrema")\nplot(math.max(number0=close,number1=open,number2=low))\nplot(math.min(close,number1=open))'
 const result=await run(src)
 assert.equal(result.execution,'passed',result.error)
 assert.deepEqual(values(result),rows.map(r=>Math.max(r.close,r.open,r.low)))
 assert.deepEqual(result.plots[1].points.map(p=>p.value),rows.map(r=>Math.min(r.close,r.open)))
 for(const expr of ['math.max(number0=close,number2=open)','math.min(close,number0=open)','math.max(number0=close,number0=open)','math.max(bogus=close,number1=open)']){
  const bad=await run('//@version=6\nindicator("Invalid extrema")\nplot('+expr+')')
  assert.equal(bad.execution,'not run',expr)
 }
})
