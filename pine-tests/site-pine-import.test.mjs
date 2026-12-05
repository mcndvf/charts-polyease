import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {runResinHistory} from '../services/pine/resin-runner.bundle.mjs'
import {resolveBuiltinLibraries} from '../public/pine/builtin-libraries.mjs'
import catalog from '../public/pine/builtin-libraries.json' with {type:'json'}
import {pineContextSpecs} from '../public/pine/contexts.mjs'
import {evaluatePrivatePineAlert} from '../services/v3/pine-alert.mjs'
const start=Date.UTC(2025,0,1),minute=60000
const rows=(n,tf)=>Array.from({length:n},(_,i)=>({timestamp:start+i*tf*minute,open:100+i,high:103+i,low:99+i,close:102+i,volume:10+i}))
const dataset=(extra={})=>({datasetId:'site-import',source:'fixture',symbol:'BTC',timeframe:'1',rows:rows(60,1),...extra})
const run=(source,d=dataset())=>runResinHistory({source,dataset:JSON.stringify(d),mode:'resin-history'})
const script=(v,body)=>'//@version='+v+'\nindicator("Site import")\n'+body
const digest=s=>createHash('sha256').update(s).digest('hex')
test('built-in catalog has exact original and runtime hashes, no version substitution, user pack precedence',()=>{
 for(const l of catalog){assert.equal(digest(l.source),l.sourceSha256);assert.equal(digest(l.runtimeSource),l.runtimeSha256);assert.equal(l.license,'MPL-2.0')}
 const source=script(5,'import jdehorty/KernelFunctions/2 as k\nplot(k.gaussian(close,8,2))')
 assert.equal(resolveBuiltinLibraries(source).used.length,1)
 const user={id:'jdehorty/KernelFunctions/2',source:'custom'}
 assert.deepEqual(resolveBuiltinLibraries(source,[user]),{libraries:[user],used:[]})
 assert.deepEqual(resolveBuiltinLibraries(source.replace('/2 as','/999 as')).libraries,[])
 assert.throws(()=>resolveBuiltinLibraries(script(6,'import TradingView/ta/9 as ta\nplot(ta.cagr(0,10,1000,11))')),/supported subset/)
})
test('all five built-in library versions resolve and calculate with no uploaded source pack',async()=>{
 for(const [v,id,body] of [
 [5,'jdehorty/KernelFunctions/2','plot(k.gaussian(close,8,2))'],
 [5,'TradersReality/Traders_Reality_Lib/2','[a,b,c,d,e]=k.calcPvsra(volume,high,low,close,open,color.red,color.green,color.purple,color.blue,color.gray,color.silver)\nplot(c)\nplot(d)\nplot(e)'],
 [5,'TradingView/ta/5','plot(k.dema(close,2))'],
 [6,'TradingView/ta/9','plot(k.changePercent(close,open))'],
 [6,'TradingView/ta/10','plot(k.rms(close,2))']]){
  const r=await run(script(v,'import '+id+' as k\n'+body))
  assert.equal(r.execution,'passed',id+': '+r.error)
  assert.equal(r.builtinLibraries[0].id,id);assert.ok(Number.isFinite(r.plots[0].points.at(-1).value))
  if(id.startsWith('TradersReality')){const rr=rows(60,1);assert.equal(r.plots[0].points.at(-1).value,rr.slice(49,59).reduce((n,x)=>n+x.volume,0)/10);assert.equal(r.plots[1].points.at(-1).value,rr[59].volume*(rr[59].high-rr[59].low))}
  if(id.endsWith('/9'))assert.ok(Math.abs(r.plots[0].points.at(-1).value-200/159)<1e-9)
 }
})
test('confirmed prior HTF lookup matches prefixes including the final forming HTF bucket',async()=>{
 const d=dataset({rows:rows(17,1),contexts:[{datasetId:'htf',source:'fixture',symbol:'BTC',timeframe:'5',rows:rows(3,5)}]})
 for(const offset of [1,2]){
  const source=script(5,'plot(request.security(syminfo.tickerid,"5",close['+offset+'],lookahead=barmerge.lookahead_on))')
  const r=await run(source,d);assert.equal(r.execution,'passed',r.error)
  const expected=d.rows.map((_,i)=>d.contexts[0].rows[Math.floor(i/5)-offset]?.close??null)
  assert.deepEqual(r.plots[0].points.map(x=>x.value),expected)
  for(const n of [6,11,16]){
   const prefix=await run(source,{...d,rows:d.rows.slice(0,n),contexts:[{...d.contexts[0],rows:d.contexts[0].rows.slice(0,Math.floor(n/5))}]})
   assert.equal(prefix.execution,'passed',prefix.error)
   assert.deepEqual(prefix.plots[0].points.map(x=>x.value),expected.slice(0,n))
  }
  assert.deepEqual(pineContextSpecs(source,new Set(['BTC']),'BTC',minute,{resin:true}).map(s=>s.period),['5m'])
 }
 const safe=script(5,'plot(request.security(syminfo.tickerid,"5",close[1],gaps=barmerge.gaps_on,lookahead=barmerge.lookahead_on))')
 const result=await run(safe,d)
 assert.equal(result.execution,'passed',result.error)
 assert.deepEqual(result.plots[0].points.map(x=>x.value),d.rows.map((_,i)=>i%5===0?(d.contexts[0].rows[i/5-1]?.close??null):null))
})
test('unoffset, nonliteral, same or lower timeframe and outer-index lookahead remain rejected',async()=>{
 const d=dataset({contexts:[{datasetId:'htf',source:'fixture',symbol:'BTC',timeframe:'5',rows:rows(12,5)}]})
 for(const e of ['close','close[0]','close[-1]','close[bar_index]','ta.sma(close,2)[1]']){
  const s=script(5,'plot(request.security(syminfo.tickerid,"5",'+e+',lookahead=barmerge.lookahead_on))')
  assert.equal((await run(s,d)).execution,'not run',e)
 }
 const shadowed=script(5,'close = open*2\nplot(request.security(syminfo.tickerid,"5",close[1],lookahead=barmerge.lookahead_on))')
 assert.equal((await run(shadowed,d)).execution,'not run')
 for(const expr of ['request.security(syminfo.tickerid,"1",close[1],lookahead=barmerge.lookahead_on)','request.security(syminfo.tickerid,"5",close[1],lookahead=barmerge.lookahead_on)[1]'])assert.equal((await run(script(5,'plot('+expr+')'),d)).execution,'not run',expr)
})
test('existing private confirmed alert worker uses the same built-in library, without enabling public capability',async()=>{
 const source=script(6,'import TradingView/ta/9 as t\nalertcondition(t.changePercent(close,open)>0,"Up","Up")')
 const rr=rows(60,1),t=rr.at(-1).timestamp+minute
 const result=await evaluatePrivatePineAlert({id:'fixture',revision:1,evaluationMode:'confirmed',expression:{op:'pineAlert',source,period:'1m',lookback:60,title:'Up',engine:'resin'}},{asset:'BTC',bars:{'1m':rr.map(x=>({...x,availableAt:x.timestamp+minute,confirmed:true}))}},t)
 assert.equal(result.hit,true);assert.equal(result.evidence.builtinLibraries[0].id,'TradingView/ta/9')
})

test('historical-only opt-in maps elapsed HTF values without weakening default confirmed execution',async()=>{
 const d=dataset({rows:rows(17,1),contexts:[{datasetId:'htf',source:'fixture',symbol:'BTC',timeframe:'5',rows:rows(3,5)}]})
 const s=script(5,'plot(request.security(syminfo.tickerid,"5",close,lookahead=barmerge.lookahead_on))')
 assert.equal((await run(s,d)).execution,'not run')
 const r=await runResinHistory({source:s,dataset:JSON.stringify(d),mode:'resin-history',historicalLookahead:true})
 assert.equal(r.execution,'passed',r.error);assert.equal(r.historicalLookahead,true)
 assert.deepEqual(r.plots[0].points.slice(0,15).map(p=>p.value),d.rows.slice(0,15).map((_,i)=>d.contexts[0].rows[Math.floor(i/5)].close))
})

test('weekly selection follows actual UTC Monday clock and prior completed week',async()=>{
 const w=604800000,h=3600000,t=Date.UTC(2025,0,6)
 const bars=(n,span)=>Array.from({length:n},(_,i)=>({timestamp:t+i*span,open:100+i,high:103+i,low:99+i,close:102+i,volume:10+i}))
 const d=dataset({timeframe:'60',rows:bars(336,h),contexts:[{datasetId:'weekly',source:'fixture',symbol:'BTC',timeframe:'1W',rows:bars(2,w)}]})
 const s=script(5,'pick()=>\n    timeframe.multiplier <= 15 ? "D" : "W"\nresolution=pick()\nplot(request.security(syminfo.tickerid,resolution,close[1],lookahead=barmerge.lookahead_on))')
 const r=await run(s,d);assert.equal(r.execution,'passed',r.error)
 assert.deepEqual(r.plots[0].points.map(x=>x.value),d.rows.map((_,i)=>i<168?null:102))
 const bad={...d,contexts:[{...d.contexts[0],rows:bars(2,w).map(x=>({...x,timestamp:x.timestamp+86400000}))}]}
 assert.match((await run(s,bad)).error,/Monday UTC/)
})

test('enum titles and overload dispatch retain distinct ordinary string values',async()=>{
 const s=script(6,'enum X\n    a="Title"\nf(string v)=>v=="Title"?1:0\nf(X v)=>str.tostring(v)=="Title"?2:0\nx=input.enum(X.a)\nplot(f(x))\nplot(f("Title"))\nplot(str.tostring("X.a")=="X.a"?1:0)')
 const r=await run(s);assert.equal(r.execution,'passed',r.error)
 assert.deepEqual(r.plots.map(p=>p.points.at(-1).value),[2,1,1])
})

test('contextual function name and named TA parameters are equivalent to ordinary positional calls',async()=>{
 const s=script(5,'simple(float x)=>x*2\nx=input.source(close,"Close","Tooltip","x","Group")\nplot(simple(ta.linreg(offset=0,source=x,length=5)))\nplot(ta.hma(source=x,length=5))')
 const r=await run(s),ref=await run(script(5,'plot(2*ta.linreg(close,5,0))\nplot(ta.hma(close,5))'))
 assert.equal(r.execution,'passed',r.error);assert.equal(ref.execution,'passed',ref.error)
 assert.deepEqual(r.plots.map(p=>p.points.map(x=>x.value)),ref.plots.map(p=>p.points.map(x=>x.value)))
})

test('strategy fee accounting includes outstanding entry commissions',async()=>{
 const d=dataset({tickSize:.01})
 const s='//@version=5\nstrategy("Fee",commission_type=strategy.commission.percent,commission_value=0.1)\nif bar_index==1\n    strategy.entry("L",strategy.long,qty=2)'
 const r=await run(s,d);assert.equal(r.execution,'passed',r.error)
 assert.equal(r.strategy.trades.length,0);assert.equal(r.strategy.openTrades.length,1)
 assert.ok(Math.abs(r.strategy.openCommission-102*2*.001)<1e-10)
 assert.ok(Math.abs(r.strategy.netProfit+r.strategy.openCommission)<1e-10)
})

test('ordinary exit limit verification requires favorable tick and retains original order price',async()=>{
 const ohlc=[[100,101,99,100],[100,101,99,100],[100,105,99,103],[100,106,99,103],[103,104,102,103],[103,104,102,103]]
 for(const side of ['long','short']){
  const d=dataset({tickSize:1,rows:ohlc.map(([o,h,l,c],i)=>({timestamp:start+i*minute,open:side==='long'?o:200-o,high:side==='long'?h:200-l,low:side==='long'?l:200-h,close:side==='long'?c:200-c,volume:10}))})
  const s='//@version=5\nstrategy("Verify",backtest_fill_limits_assumption=1)\nif bar_index==0\n    strategy.entry("L",strategy.'+side+',qty=1)\nif bar_index==1\n    strategy.exit("X","L",limit='+(side==='long'?105:95)+')'
  const r=await run(s,d);assert.equal(r.execution,'passed',r.error)
  assert.equal(r.strategy.trades.length,1)
  assert.equal(r.strategy.trades[0].exit_time,start+3*minute)
  assert.equal(r.strategy.trades[0].exit_price,side==='long'?105:95)
  const touch=await run(s.replace('assumption=1','assumption=0'),d)
  assert.equal(touch.execution,'passed',touch.error);assert.equal(touch.strategy.trades[0].exit_time,start+2*minute)
 }
 const unsupported='//@version=5\nstrategy("Verify",backtest_fill_limits_assumption=1)\nstrategy.entry("L",strategy.long,qty=1,limit=100)'
 assert.match((await run(unsupported,dataset({tickSize:1}))).error,/backtest_fill_limits_assumption/)
})

test('spaced version directive selects exact Pine version for main scripts and libraries',async()=>{
 const v5=await run('// @version=5\nindicator("V5")\nplot(5/2)')
 const v6=await run('// @version=6\nindicator("V6")\nplot(5/2)')
 assert.equal(v5.execution,'passed',v5.error);assert.equal(v6.execution,'passed',v6.error)
 assert.equal(v5.plots[0].points.at(-1).value,2);assert.equal(v6.plots[0].points.at(-1).value,2.5)
 const d=dataset({libraries:[{id:'fixture/Math/1',source:'// @version=6\nlibrary("Math")\nexport fraction()=>5/2'}]})
 const lib=await run(script(6,'import fixture/Math/1 as m\nplot(m.fraction())'),d)
 assert.equal(lib.execution,'passed',lib.error);assert.equal(lib.plots[0].points.at(-1).value,2.5)
 assert.match((await run(script(5,'import fixture/Math/1 as m\nplot(m.fraction())'),d)).error,/rules differ/)
})

test('drawing parameter infers a unique typed handle declared in caller local scope',async()=>{
 const s=script(5,'f(b)=>b.get_top()-b.get_bottom()\nfloat x=na\nif bar_index>0\n    box bx=box.new(bar_index-1,high,bar_index,low)\n    x:=f(bx)\nplot(x)')
 const r=await run(s);assert.equal(r.execution,'passed',r.error)
 assert.deepEqual(r.plots[0].points.map(x=>x.value),rows(60,1).map((x,i)=>i?x.high-x.low:null))
})

test('local history declaration preserves actual complete retained history',async()=>{
 const r=await run(script(5,'float x=na\nif bar_index>0\n    max_bars_back(close,5000)\n    x:=close[1]\nplot(x)'))
 assert.equal(r.execution,'passed',r.error)
 assert.deepEqual(r.plots[0].points.map(x=>x.value),rows(60,1).map((_,i)=>i?rows(60,1)[i-1].close:null))
})

test('overloads with different required counts and UDT switch branches preserve values',async()=>{
 const s=script(5,'type P\n    float value\nf(float x=10)=>P.new(x)\nf(P p,float delta=2)=>P.new(p.value+delta)\np=f()\nq=f(p)\nz=switch bar_index%2\n    0=>p\n    =>q\nplot(z.value)')
 const r=await run(s);assert.equal(r.execution,'passed',r.error)
 assert.deepEqual(r.plots[0].points.map(x=>x.value),rows(60,1).map((_,i)=>i%2?12:10))
})

test('historical fallback for helper selector does not bypass exact guest feed validation',async()=>{
 const s=script(5,'read(tf,src)=>request.security(syminfo.tickerid,tf,src)\nplot(read("",close))')
 const opts={resin:true,historicalLookahead:true}
 assert.deepEqual(pineContextSpecs(s,new Set(['BTC']),'BTC',minute,opts),[])
 const r=await run(s);assert.equal(r.execution,'passed',r.error)
 assert.deepEqual(r.plots[0].points.map(x=>x.value),rows(60,1).map(x=>x.close))
 const wrong=script(5,'read(tf,src)=>request.security("UNAVAILABLE",tf,src)\nplot(read("",close))')
 assert.equal((await run(wrong)).execution,'not run')
})

test('trailing statement comma at dedent does not absorb the next outer assignment',async()=>{
 const s=script(5,'f()=>\n    var a=array.new_float()\n    if barstate.isfirst\n        array.push(a,1), array.push(a,2),\n    x=0.0\n    for i=0 to 1\n        x+=array.get(a,i)\n    x\nplot(f())')
 const r=await run(s);assert.equal(r.execution,'passed',r.error)
 assert.deepEqual(r.plots[0].points.map(x=>x.value),rows(60,1).map(()=>3))
 assert.equal(resolveBuiltinLibraries(script(5,'import chhagansinghmeena/BankNifty_CSM/16 as CSM\nplot(CSM.CSM_CPMA(length=9))')).used[0].id,'chhagansinghmeena/BankNifty_CSM/16')
})

test('mixed v5 library and v6 caller retain independent arithmetic and loop semantics',async()=>{
 const body='export fraction()=>5/2\nexport count()=>\n    n=3\n    x=0\n    for i=1 to n\n        x+=1\n        n:=1\n    x\nexport cross()=>ta.crossover(close[1],open)'
 const d=dataset({libraries:[{id:'fixture/Math/1',source:'//@version=5\nlibrary("Math")\n'+body}]})
 const s=script(6,'import fixture/Math/1 as m\ncount()=>\n    n=3\n    x=0\n    for i=1 to n\n        x+=1\n        n:=1\n    x\nplot(m.fraction())\nplot(5/2)\nplot(m.count())\nplot(count())\nplot(na(m.cross())?1:0)\nplot(ta.crossover(close[1],open)?1:0)')
 const r=await run(s,d);assert.equal(r.execution,'passed',r.error)
 assert.deepEqual(r.plots.slice(0,4).map(p=>p.points.at(-1).value),[2,2.5,3,1])
 assert.equal(r.plots[4].points[0].value,1);assert.equal(r.plots[5].points[0].value,0)
 const unsupported=script(6,'import fixture/Math/1 as m\nplot(request.security(syminfo.tickerid,"",m.fraction()))')
 assert.equal((await run(unsupported,d)).execution,'not run')
})

test('numeric input presentation parameters do not change defaults or bounds',async()=>{
 const r=await run(script(6,'x=input.int(7,"Int",1,20,1,"Tip","I","Group")\ny=input.float(2.5,"Float",0.5,10,0.5,"Tip","F","Group")\nplot(x+y)'))
 assert.equal(r.execution,'passed',r.error);assert.equal(r.plots[0].points.at(-1).value,9.5)
})

test('nullable arrays and aliases of typed object arrays retain element type and reference identity',async()=>{
 const s=script(6,'type Item\n    float value\ntype Holder\n    array<Item> items\na=input.bool(true)?array.new<Item>(1,Item.new(2)):na\nvar h=Holder.new(a)\nitems=h.items\ni=items.get(0)\ni.value+=1\nplot(h.items.get(0).value)\nplot(items.size())')
 const r=await run(s);assert.equal(r.execution,'passed',r.error)
 assert.deepEqual(r.plots[0].points.map(p=>p.value),rows(60,1).map((_,i)=>i+3))
 assert.equal(r.plots[1].points.at(-1).value,1)
})

test('linked method overloads use receiver and argument types, leaving same-name local functions intact',async()=>{
 const lib='//@version=5\nlibrary("Typed")\nexport type Row\n    float value\nexport method add(Row r,int n)=>\n    r.value+=n\n    r\nexport method add(Row r,string text)=>\n    r.value+=str.length(text)*10\n    r\nexport method append(array<Row> rows,Row r=na)=>\n    rr=na(r)?Row.new(1):r\n    rows.push(rr)\n    rr\nexport method append(array<Row> rows,string text)=>\n    rr=Row.new(str.length(text))\n    rows.push(rr)\n    rr'
 const d=dataset({libraries:[{id:'fixture/Typed/1',source:lib}]})
 const s=script(5,'import fixture/Typed/1 as t\nappend(int n)=>n*100\nrows=array.new<t.Row>()\na=rows.append()\na.add(2).add("ab")\nb=rows.append("abc")\nplot(a.value)\nplot(b.value)\nplot(append(3))')
 const r=await run(s,d);assert.equal(r.execution,'passed',r.error)
 assert.deepEqual(r.plots.map(p=>p.points.at(-1).value),[23,3,300])
})

test('active drawing index preserves FIFO eviction and explicitly deleted handles on large histories',async()=>{
 const d=dataset({rows:rows(600,1)})
 const s='//@version=6\nindicator("Drawing churn",max_labels_count=3)\nfor i=0 to 21\n    label.new(bar_index,close,str.tostring(i))\n    if i==20\n        label.delete(array.get(label.all,0))\nplot(array.size(label.all))'
 const r=await run(s,d);assert.equal(r.execution,'passed',r.error)
 assert.ok(r.plots[0].points.every(p=>p.value===3))
 const labels=r.visuals.drawings.filter(d=>d.kind==='label');assert.deepEqual(labels.map(d=>d.state.text),['19','20','21']);assert.ok(labels.every(d=>d.bar===599))
})

test('calc_on_every_tick is realtime-only; historical strategy values and fills remain identical',async()=>{
 const source='//@version=5\nstrategy("Historical tick flag",calc_on_every_tick=true,process_orders_on_close=true,backtest_fill_limits_assumption=1)\nif bar_index==0\n    strategy.entry("L",strategy.long,qty=1)\nif strategy.position_size>0\n    strategy.exit("X","L",limit=105)\nplot(strategy.position_size)'
 const d=dataset({tickSize:.01})
 const a=await run(source,d),b=await run(source.replace('calc_on_every_tick=true','calc_on_every_tick=false'),d)
 assert.equal(a.execution,'passed',a.error);assert.equal(b.execution,'passed',b.error)
 assert.equal(a.realtimeTickOption,true);assert.ok(a.limitations.some(x=>x.includes('realtime tick orders')))
 assert.ok(a.strategy.trades.length>0)
 assert.deepEqual(a.strategy.trades,b.strategy.trades)
 assert.equal(a.strategy.netProfit,b.strategy.netProfit)
 assert.deepEqual(a.plots,b.plots)
 assert.equal((await run(source.replace('calc_on_every_tick=true','calc_on_every_tick=input.bool(true)'),d)).execution,'not run')
 const positional='//@version=5\nstrategy("Positional","P",false,format.price,2,scale.right,0,false,true)\nplot(close)'
 const pos=await run(positional,d)
 assert.equal(pos.execution,'passed',pos.error);assert.equal(pos.realtimeTickOption,true)
})

test('unreachable ordinary helpers do not require synthetic ticker feeds; called helpers still fail closed',async()=>{
 const body='unused(tf)=>request.security(ticker.heikinashi(syminfo.tickerid),tf,close,lookahead=barmerge.lookahead_on)\nwrapper()=>unused("5")\nplot(close)'
 const src=script(5,body),d=dataset()
 const r=await run(src,d);assert.equal(r.execution,'passed',r.error)
 assert.deepEqual(r.plots[0].points.map(p=>p.value),d.rows.map(x=>x.close))
 for(const active of [src+'\nplot(wrapper())',src+'\nplot(unused("5"))',src+'\nplot(close>open?wrapper():close)']){
  const result=await runResinHistory({source:active,dataset:JSON.stringify(d),mode:'resin-history',historicalLookahead:true})
  assert.equal(result.execution,'not run',result.error)
 }
 const invalid=await run(src.replace('tf,close,','tf,neverDeclared,'))
 assert.equal(invalid.execution,'not run',invalid.error)
})

test('explicit historical Heikin Ashi requests use distinct exact OHLCV feeds and declared finite warmup',async()=>{
 const rr=Array.from({length:17},(_,i)=>({timestamp:start+i*minute,open:100+3*i,high:107+3*i,low:97+3*i,close:104+3*i,volume:10+i}))
 const ht=Array.from({length:3},(_,i)=>({timestamp:start+i*5*minute,open:200+10*i,high:216+10*i,low:196+10*i,close:208+10*i,volume:70+i}))
 const d=dataset({rows:rr,contexts:[{datasetId:'ha5',source:'fixture',symbol:'BTC',timeframe:'5',rows:ht}]})
 const calc=b=>{let o,c;return b.map(x=>{o=o===undefined?(x.open+x.close)/2:(o+c)/2;c=(x.open+x.high+x.low+x.close)/4;return {open:o,close:c,high:Math.max(x.high,o,c),low:Math.min(x.low,o,c),volume:x.volume}})}
 const fields=['open','high','low','close','volume'],sel='ticker.heikinashi(syminfo.tickerid)'
 const s=script(5,[...fields.map(f=>'plot(request.security('+sel+',"1",'+f+'))'),...fields.map(f=>'plot(request.security('+sel+',"5",'+f+'))'),'plot(request.security('+sel+',"5",close,lookahead=barmerge.lookahead_on))','plot(request.security(syminfo.tickerid,"5",close))'].join('\n'))
 const historical=source=>runResinHistory({source,dataset:JSON.stringify(d),mode:'resin-history',historicalLookahead:true})
 const r=await historical(s);assert.equal(r.execution,'passed',r.error);assert.equal(r.heikinAshiHistory,true);assert.equal(r.historicalLookahead,true)
 const base=calc(rr),higher=calc(ht)
 for(const [i,f] of fields.entries()){
  assert.deepEqual(r.plots[i].points.map(p=>p.value),base.map(x=>x[f]))
  assert.deepEqual(r.plots[5+i].points.map(p=>p.value),rr.map((_,j)=>higher[Math.min(2,Math.floor((j+1)/5)-1)]?.[f]??null))
 }
 assert.deepEqual(r.plots[10].points.map(p=>p.value),rr.map((_,j)=>higher[Math.min(2,Math.floor(j/5))]?.close??null))
 assert.deepEqual(r.plots[11].points.map(p=>p.value),rr.map((_,j)=>ht[Math.min(2,Math.floor((j+1)/5)-1)]?.close??null))
 assert.equal((await run(s,d)).execution,'not run')
 assert.equal((await historical(script(5,'plot(request.security("PE_HA:BTC","1",close))'))).execution,'not run')
 assert.equal((await historical(script(5,'plot(request.security(ticker.heikinashi("ETH"),"1",close))'))).execution,'not run')
 assert.equal((await historical(script(5,'plot(request.security('+sel+',"1",ta.sma(close,2)))'))).execution,'not run')
 assert.equal((await runResinHistory({source:s,dataset:JSON.stringify({...d,contexts:[]}),mode:'resin-history',historicalLookahead:true})).execution,'not run')
 assert.equal((await runResinHistory({source:s,dataset:JSON.stringify({...d,source:'workspace displayed OHLCV'}),mode:'resin-history',historicalLookahead:true})).execution,'not run')
 assert.deepEqual(pineContextSpecs(s,new Set(['BTC']),'BTC',minute,{resin:true,historicalLookahead:true}).map(x=>x.period),['5m'])
 const lower=script(5,'plot(request.security('+sel+',"5",close))')
 assert.deepEqual(pineContextSpecs(lower,new Set(['BTC']),'BTC',60*minute,{resin:true,historicalLookahead:true}).map(x=>x.period),['5m'])
})

test('missing-history tail optimization retains every valid difference, including intermittent NA and all-NA',async()=>{
 const d=dataset({rows:rows(90,1)})
 const body='seriesValue=bar_index<40 or bar_index%7==0?na:close*close\nlimit=2000\nfloat answer=na\nif barstate.islast\n    answer:=0\n    for shift=1 to 20\n        da=array.new_float()\n        for n=0 to limit\n            da.push(math.abs(seriesValue[n]-seriesValue[n+shift]))\n        dev=da.stdev()\n        answer+=dev\nplot(answer)'
 for(const v of [5,6]){
  const source=script(v,body),ref=script(v,body.replace('limit=2000','limit=90').replace('        answer+=dev','        count=da.size()\n        answer+=dev'))
  const r=await run(source,d),b=await run(ref,d)
  assert.equal(r.execution,'passed',r.error);assert.equal(b.execution,'passed',b.error)
  assert.deepEqual(r.plots,b.plots)
  const valid=d.rows.map((x,i)=>i<40||i%7===0?NaN:x.close*x.close),last=valid.length-1
  let expected=0
  for(let k=1;k<=20;k++){const a=[];for(let n=0;n<=90;n++){const x=Math.abs(valid[last-n]-valid[last-n-k]);if(Number.isFinite(x))a.push(x)}
   const mean=a.reduce((x,y)=>x+y,0)/a.length;expected+=Math.sqrt(a.reduce((x,y)=>x+(y-mean)**2,0)/a.length)}
  assert.equal(r.plots[0].points.at(-1).value,expected)
  assert.equal((await run(source.replace('        answer+=dev','        answer+=dev+da.size()'),d)).execution,'not run')
  const empty=await run(source.replace('bar_index<40 or bar_index%7==0','bar_index<1000'),d)
  assert.equal(empty.execution,'passed',empty.error);assert.equal(empty.plots[0].points.at(-1).value,null)
 }
})

test('history-tail optimizer never treats actual array element access as historical NA',async()=>{
 const s=script(6,'samples=array.from(1.0,2.0,4.0,8.0,16.0)\nlimit=3\nfloat result=na\nif barstate.islast\n    for shift=1 to 1\n        da=array.new_float()\n        for n=0 to limit\n            da.push(math.abs(samples[n]-samples[n+shift]))\n        dev=da.stdev()\n        result:=dev\nplot(result)')
 const d=dataset({rows:rows(1,1)}),r=await run(s,d)
 assert.equal(r.execution,'passed',r.error)
 assert.equal(r.plots[0].points[0].value,Math.sqrt(([1,2,4,8].reduce((n,x)=>n+(x-3.75)**2,0))/4))
})

test('requested UDF tuples execute once on each target bar with independent state and preserve primitive types',async()=>{
 const base=rows(12,5),fine=rows(60,1).map((x,i)=>({...x,open:200+i*2,high:204+i*2,low:198+i*2,close:203+i*2}))
 const d=dataset({timeframe:'5',rows:base,contexts:[{datasetId:'fine',source:'fixture',symbol:'BTC',timeframe:'1',rows:fine}]})
 const body='f()=>\n    var float accum=0.0\n    accum+=close\n    [accum,ta.sma(close,3),bar_index,close>open,close>open?color.green:color.red]\n[a,b,c,flag,tint]=request.security(syminfo.tickerid,"1",f())\n[x,y,z,otherFlag,otherTint]=f()\nplot(a)\nplot(b)\nplot(c)\nplot(flag?1:0)\nplot(tint==color.green?1:0)\nplot(x)\nplot(z)'
 const r=await run(script(5,body),d)
 assert.equal(r.execution,'passed',r.error)
 let acc=0;const sums=fine.map(x=>acc+=x.close)
 assert.deepEqual(r.plots[0].points.map(p=>p.value),base.map((_,i)=>sums[(i+1)*5-1]))
 assert.deepEqual(r.plots[1].points.map(p=>p.value),base.map((_,i)=>fine[(i+1)*5-2].close))
 assert.deepEqual(r.plots[2].points.map(p=>p.value),base.map((_,i)=>(i+1)*5-1))
 assert.ok(r.plots[3].points.every(p=>p.value===1));assert.ok(r.plots[4].points.every(p=>p.value===1))
 acc=0;assert.deepEqual(r.plots[5].points.map(p=>p.value),base.map(x=>acc+=x.close))
 assert.deepEqual(r.plots[6].points.map(p=>p.value),base.map((_,i)=>i))
 assert.equal((await run(script(5,body),{...d,contexts:[]})).execution,'not run')
 const hi=rows(2,30),hd=dataset({timeframe:'5',rows:base,contexts:[{datasetId:'hi',source:'fixture',symbol:'BTC',timeframe:'30',rows:hi}]})
 const hr=await run(script(5,body.replace(',"1",f())',',"30",f())')),hd)
 assert.equal(hr.execution,'passed',hr.error)
 assert.deepEqual(hr.plots[0].points.map(p=>p.value),base.map((_,i)=>i<5?null:i<11?hi[0].close:hi[0].close+hi[1].close))
})

test('named standard ticker with lower timeframe discovers exact raw context',()=>{
 const source=script(5,'tf=input.timeframe("1")\nsym=ticker.standard(syminfo.tickerid)\nf()=>[close,open]\n[a,b]=request.security(sym,tf,f())\nplot(a+b)')
 assert.deepEqual(pineContextSpecs(source,new Set(['BTC']),'BTC',5*minute,{resin:true,historicalLookahead:true}).map(x=>x.period),['1m'])
})

test('requested UDF tuple lookahead is historical opt-in only and uses the requested clock',async()=>{
 const rr=rows(17,1),hi=rows(3,5),d=dataset({rows:rr,contexts:[{datasetId:'hi-tuple',source:'fixture',symbol:'BTC',timeframe:'5',rows:hi}]})
 const s=script(5,'f()=>[close,open,bar_index]\n[a,b,c]=request.security(syminfo.tickerid,"5",f(),lookahead=barmerge.lookahead_on)\nplot(a)\nplot(b)\nplot(c)')
 assert.equal((await run(s,d)).execution,'not run')
 const r=await runResinHistory({source:s,dataset:JSON.stringify(d),mode:'resin-history',historicalLookahead:true})
 assert.equal(r.execution,'passed',r.error);assert.equal(r.historicalLookahead,true)
 assert.deepEqual(r.plots[0].points.map(p=>p.value),rr.map((_,i)=>hi[Math.min(2,Math.floor(i/5))].close))
 assert.deepEqual(r.plots[1].points.map(p=>p.value),rr.map((_,i)=>hi[Math.min(2,Math.floor(i/5))].open))
 assert.deepEqual(r.plots[2].points.map(p=>p.value),rr.map((_,i)=>Math.min(2,Math.floor(i/5))))
})

test('immutable HA selector aliases preserve the normal and synthetic candle branches',async()=>{
 const d=dataset({rows:rows(17,1),contexts:[{datasetId:'ha-alias-5',source:'fixture',symbol:'BTC',timeframe:'5',rows:rows(3,5)}]})
 const body='isHA=input.bool(true)\ndata = isHA ? ticker.heikinashi(syminfo.tickerid) : syminfo.tickerid\nplot(request.security(data,timeframe.period,open))\nplot(request.security(data,"5",close))'
 const historical=(source,ds=d)=>runResinHistory({source,dataset:JSON.stringify(ds),mode:'resin-history',historicalLookahead:true})
 const s=script(5,body),r=await historical(s),direct=await historical(s.replace('data = isHA ? ticker.heikinashi(syminfo.tickerid) : syminfo.tickerid\n','').replaceAll('security(data,','security(ticker.heikinashi(syminfo.tickerid),'))
 assert.equal(r.execution,'passed',r.error);assert.equal(direct.execution,'passed',direct.error)
 assert.deepEqual(r.plots,direct.plots);assert.equal(r.heikinAshiHistory,true)
 const off=await historical(s.replace('input.bool(true)','input.bool(false)'))
 assert.equal(off.execution,'passed',off.error);assert.equal(off.heikinAshiHistory,undefined)
 assert.deepEqual(off.plots[0].points.map(x=>x.value),d.rows.map(x=>x.open))
 assert.deepEqual(off.plots[1].points.map(x=>x.value),d.rows.map((_,i)=>d.contexts[0].rows[Math.min(2,Math.floor((i+1)/5)-1)]?.close??null))
 assert.equal((await run(s,d)).execution,'not run')
 assert.equal((await historical(s,{...d,source:'workspace displayed OHLCV'})).execution,'not run')
 for(const bad of [s.replace('input.bool(true)','close>open'),s.replace('plot(request.security(data,timeframe.period,open))','data := syminfo.tickerid\nplot(request.security(data,timeframe.period,open))'),s+'\nplot(str.length(data))'])assert.equal((await historical(bad)).execution,'not run')
})

test('fixed direct helper calls retain independent requested timeframes and HA prices',async()=>{
 const base=rows(30,1),a=rows(6,5),b=rows(2,15),d=dataset({rows:base,contexts:[{datasetId:'multi-5',source:'fixture',symbol:'BTC',timeframe:'5',rows:a},{datasetId:'multi-15',source:'fixture',symbol:'BTC',timeframe:'15',rows:b}]})
 const historical=(source,ds=d)=>runResinHistory({source,dataset:JSON.stringify(ds),mode:'resin-history',historicalLookahead:true})
 for(const synthetic of [false,true])for(const ahead of [false,true]){
  const symbol=synthetic?'ticker.heikinashi(syminfo.tickerid)':'syminfo.tickerid',option=ahead?',lookahead=barmerge.lookahead_on':''
  const s=script(5,'f(tf)=>request.security('+symbol+',tf,close'+option+')\nplot(f("5"))\nplot(f("15"))')
  const r=await historical(s);assert.equal(r.execution,'passed',r.error)
  for(const [i,[n,rr]] of [[5,a],[15,b]].entries()){
   const value=x=>x===undefined?null:synthetic?(x.open+x.high+x.low+x.close)/4:x.close
   assert.deepEqual(r.plots[i].points.map(p=>p.value),base.map((_,j)=>value(rr[ahead?Math.floor(j/n):Math.floor((j+1)/n)-1])))
  }
  assert.equal((await historical(s,{...d,contexts:d.contexts.slice(0,1)})).execution,'not run')
  if(ahead||synthetic)assert.equal((await run(s,d)).execution,'not run')
  assert.equal((await historical(s.replace('plot(f("15"))','plot(f(close>open?"15":"5"))'))).execution,'not run')
 }
})

test('nested fixed selector forwarding preserves independent call-path state and raw/HA prices',async()=>{
 const base=rows(30,1),five=rows(6,5),fifteen=rows(2,15),d=dataset({rows:base,contexts:[{datasetId:'forward-5',source:'fixture',symbol:'BTC',timeframe:'5',rows:five},{datasetId:'forward-15',source:'fixture',symbol:'BTC',timeframe:'15',rows:fifteen}]})
 const historical=(source,ds=d)=>runResinHistory({source,dataset:JSON.stringify(ds),mode:'resin-history',historicalLookahead:true})
 for(const synthetic of [false,true]){
  const sym=synthetic?'ticker.heikinashi(syminfo.tickerid)':'syminfo.tickerid'
  const s=script(5,'a=input("5")\nb=input.string("15")\nread(tf)=>request.security('+sym+',tf,close,lookahead=barmerge.lookahead_on)\nforward(tf)=>\n    var float total=0.0\n    x=read(tf)\n    total+=x\n    [x,total]\n[x,u]=forward(a)\n[y,v]=forward(b)\nplot(x)\nplot(y)\nplot(u)\nplot(v)')
  const r=await historical(s);assert.equal(r.execution,'passed',r.error)
  for(const [i,[n,rr]] of [[5,five],[15,fifteen]].entries()){
   const value=x=>synthetic?(x.open+x.high+x.low+x.close)/4:x.close
   const expected=base.map((_,j)=>value(rr[Math.floor(j/n)]));let total=0
   assert.deepEqual(r.plots[i].points.map(p=>p.value),expected)
   assert.deepEqual(r.plots[i+2].points.map(p=>p.value),expected.map(x=>total+=x))
  }
  assert.equal((await run(s,d)).execution,'not run')
  assert.equal((await historical(s,{...d,contexts:d.contexts.slice(0,1)})).execution,'not run')
  assert.equal((await historical(s.replace('forward(b)','forward(close>open?"5":"15")'))).execution,'not run')
  assert.equal((await historical(s.replace('    x=read(tf)','    tf:="5"\n    x=read(tf)'))).execution,'not run')
 }
})

test('12-hour historical contexts aggregate exactly three aligned 4-hour candles without using partial buckets',async()=>{
 const base=rows(53,60),four=rows(13,240).slice(1)
 const d=dataset({timeframe:'60',rows:base,contexts:[{datasetId:'derived4h',source:'fixture',symbol:'BTC',timeframe:'240',rows:four}]})
 const expected=[]
 for(let i=0;i+2<four.length;i++){const [a,b,c]=four.slice(i,i+3);if((a.timestamp-start)%(12*60*minute))continue;expected.push({timestamp:a.timestamp,open:a.open,high:Math.max(a.high,b.high,c.high),low:Math.min(a.low,b.low,c.low),close:c.close,volume:a.volume+b.volume+c.volume});i+=2}
 const fields=['open','high','low','close','volume'],historical=(source,ds=d)=>runResinHistory({source,dataset:JSON.stringify(ds),mode:'resin-history',historicalLookahead:true})
 for(const ahead of [false,true]){
  const s=script(5,fields.map(f=>'plot(request.security(syminfo.tickerid,"720",'+f+(ahead?',lookahead=barmerge.lookahead_on':'')+'))').join('\n'))
  const r=await historical(s);assert.equal(r.execution,'passed',r.error)
  for(const [i,f] of fields.entries()){
   const ref=base.map(x=>expected.filter(y=>y.timestamp+(ahead?0:12*60*minute)<=x.timestamp+(ahead?0:60*minute)).at(-1)?.[f]??null)
   // No forming or incomplete tail candle has been aggregated.
   assert.deepEqual(r.plots[i].points.map(x=>x.value),ref)
  }
  assert.equal((await run(s,d)).execution,'not run')
  assert.equal((await historical(s,{...d,contexts:[]})).execution,'not run')
  assert.equal((await historical(s,{...d,contexts:[{...d.contexts[0],rows:four.slice(0,2)}]})).execution,'not run')
  assert.equal((await historical(s,{...d,source:'workspace displayed OHLCV'})).execution,'not run')
 }
 assert.deepEqual(pineContextSpecs(script(5,'plot(request.security(syminfo.tickerid,"720",close))'),new Set(['BTC']),'BTC',60*minute,{resin:true,historicalLookahead:true}).map(x=>x.period),['4h'])
 assert.deepEqual(pineContextSpecs(script(5,'plot(request.security(syminfo.tickerid,"720",close))'),new Set(['BTC']),'BTC',240*minute,{resin:true,historicalLookahead:true}),[])
})

test('independent sibling historical requests preserve each clock, persistent state and tuple results',async()=>{
 const base=rows(60,1),five=rows(12,5),fifteen=rows(4,15),d=dataset({rows:base,contexts:[{datasetId:'sibling-5',source:'fixture',symbol:'BTC',timeframe:'5',rows:five},{datasetId:'sibling-15',source:'fixture',symbol:'BTC',timeframe:'15',rows:fifteen}]})
 const runHistorical=source=>runResinHistory({source,dataset:JSON.stringify(d),mode:'resin-history',historicalLookahead:true})
 const prefix='raw=close*2\na(tf)=>request.security(ticker.heikinashi(syminfo.tickerid),tf,raw,lookahead=barmerge.lookahead_on)\nb(tf)=>\n    x=request.security(syminfo.tickerid,tf,close,lookahead=barmerge.lookahead_on)\n    var float sum=0.0\n    sum+=x\n    [x,sum]\n'
 const src=script(5,prefix+'parent(tf)=>\n    x=a(tf)\n    [y,z]=b("15")\n    [x+y,z]\n[u,v]=parent("5")\nplot(u)\nplot(v)')
 const r=await runHistorical(src)
 assert.equal(r.execution,'passed',r.error)
 // The existing direct-HA gate only accepts raw fields; compute its reference independently.
 let sum=0
 const expected=base.map((_,i)=>{const h=five[Math.floor(i/5)],y=fifteen[Math.floor(i/15)].close;sum+=y;return [(h.open+h.high+h.low+h.close)/2+y,sum]})
 assert.deepEqual(r.plots[0].points.map(p=>p.value),expected.map(x=>x[0]))
 assert.deepEqual(r.plots[1].points.map(p=>p.value),expected.map(x=>x[1]))
 assert.equal((await run(src,d)).execution,'not run')
 const dependent=src.replace('[y,z]=b("15")','[y,z]=b(x>0?"15":"5")')
 assert.equal((await runHistorical(dependent)).execution,'not run')
})

test('historical lower arrays accept the exact chart clock and retain v5/v6 arithmetic',async()=>{
 const base=rows(6,5),fine=rows(30,1),d=dataset({timeframe:'5',rows:base,contexts:[{datasetId:'equal-lower',source:'fixture',symbol:'BTC',timeframe:'1',rows:fine}]})
 const history=(source,ds=d)=>runResinHistory({source,dataset:JSON.stringify(ds),mode:'resin-history',historicalLookahead:true})
 for(const v of [5,6]){
  const src=script(v,'[a,b]=request.security_lower_tf(syminfo.tickerid,timeframe.period,[close,5/2])\nc=request.security_lower_tf(syminfo.tickerid,"1",5/2)\ne=request.security_lower_tf(syminfo.tickerid,"1",5.0/2)\nplot(a.size())\nplot(a.sum())\nplot(b.sum())\nplot(c.sum())\nplot(e.sum())')
  const r=await history(src);assert.equal(r.execution,'passed',r.error)
  const expected=v===5?2:2.5
  assert.deepEqual(r.plots.map(p=>p.points.map(x=>x.value)),[base.map(()=>1),base.map(x=>x.close),base.map(()=>expected),base.map(()=>expected*5),base.map(()=>12.5)])
  assert.equal((await run(src,d)).execution,'not run')
  assert.equal((await history(src,{...d,contexts:[]})).execution,'not run')
  assert.equal((await history(src.replace('timeframe.period','"15"'))).execution,'not run')
  assert.equal((await history(src,{...d,source:'workspace displayed OHLCV'})).execution,'not run')
  const low=script(v,'a=request.security_lower_tf(syminfo.tickerid,"1",5/2)\nplot(a.sum())')
  assert.deepEqual((await run(low,d)).plots[0].points.map(p=>p.value),base.map(()=>expected*5))
 }
 const exact=script(5,'a=request.security_lower_tf(syminfo.tickerid,timeframe.period,close)\nplot(a.sum())')
 assert.deepEqual(pineContextSpecs(exact,new Set(['BTC']),'BTC',5*minute,{resin:true,historicalLookahead:true}),[])
 const weekStart=Date.UTC(2024,11,30),weekly=dataset({timeframe:'1W',rows:rows(3,1).map((x,i)=>({...x,timestamp:weekStart+i*7*24*60*minute}))})
 const w=await history(exact,weekly);assert.equal(w.execution,'passed',w.error);assert.deepEqual(w.plots[0].points.map(x=>x.value),weekly.rows.map(x=>x.close))
})

test('immutable named lower series are evaluated on the actual lower feed, not the chart series',async()=>{
 const base=rows(6,5),fine=rows(30,1).map((x,i)=>({...x,open:100+Math.sin(i/2)*7,high:120,low:80,close:101+Math.sin(i/2)*7}))
 const d=dataset({timeframe:'5',rows:base,contexts:[{datasetId:'named-lower',source:'fixture',symbol:'BTC',timeframe:'1',rows:fine}]})
 const history=source=>runResinHistory({source,dataset:JSON.stringify(d),mode:'resin-history',historicalLookahead:true})
 for(const v of [5,6]){
  const s=script(v,'ema=ta.ema(close,3)\nbull=close>ema\n[a,b]=request.security_lower_tf(syminfo.tickerid,"1",[bull,ema])\nplot(a.sum())\nplot(b.sum())')
  const r=await history(s),ref=await history(s.replace('[bull,ema]','[close>ta.ema(close,3),ta.ema(close,3)]'))
  assert.equal(r.execution,'passed',r.error);assert.equal(ref.execution,'passed',ref.error);assert.deepEqual(r.plots,ref.plots)
  let ema=NaN;const e=fine.map((x,i)=>{if(i===2)ema=fine.slice(0,3).reduce((s,b)=>s+b.close,0)/3;else if(i>2)ema+=(x.close-ema)/2;return ema})
  for(let i=0;i<base.length;i++){
   const vals=e.slice(i*5,i*5+5),sum=vals.filter(Number.isFinite).reduce((s,x)=>s+x,0)
   assert.ok(Math.abs(r.plots[1].points[i].value-sum)<1e-10)
   assert.equal(r.plots[0].points[i].value,vals.filter((x,j)=>fine[i*5+j].close>x).length)
  }
  assert.equal((await history(s.replace('bull=close>ema','bull=close>ema\nbull:=not bull'))).execution,'not run')
  assert.equal((await history(s.replace('ema=ta.ema(close,3)','ema=close>open?ta.ema(close,3):0'))).execution,'not run')
  assert.equal((await run(s,d)).execution,'not run')
 }
})

const clockRouteBody='clock()=>timeframe.multiplier\nequal(tf)=>str.tonumber(tf)==clock()\nhigher(tf)=>str.tonumber(tf)>clock()\nsmall(tf)=>timeframe.isweekly and tf=="1"\nroute(sym,tf,src)=>\n    bool b=na\n    b:=equal(tf)?src:b\n    b:=higher(tf)?request.security(sym,tf,src,barmerge.gaps_off,barmerge.lookahead_on):b\n    a=request.security_lower_tf(syminfo.tickerid,higher(tf)?str.tostring(clock()):small(tf)?"3":tf,src)\n    if array.size(a)>1 and not equal(tf) and not higher(tf)\n        b:=array.pop(a)\n    array.clear(a)\n    b\n'

test('finite v5 mixed-clock route preserves chart, higher and actual last intrabar values, including missing-array NA',async()=>{
 const base=rows(12,60),fine=rows(119,5).map((x,i)=>({...x,timestamp:start+(i+11)*5*minute,open:100,high:120,low:80,close:100+Math.sin(i/2)*8})),high=rows(3,240)
 const d=dataset({timeframe:'60',rows:base,contexts:[{datasetId:'route5',source:'fixture',symbol:'BTC',timeframe:'5',rows:fine},{datasetId:'route240',source:'fixture',symbol:'BTC',timeframe:'240',rows:high}]})
 const s=script(5,'sig=close>open\n'+clockRouteBody+'a=route(syminfo.tickerid,"5",sig)\nb=route(syminfo.tickerid,"60",sig)\nc=route(syminfo.tickerid,"240",sig)\nplot(a?1:0)\nplot(na(a)?1:0)\nplot(b?1:0)\nplot(c?1:0)')
 const historical=(source,ds=d)=>runResinHistory({source,dataset:JSON.stringify(ds),mode:'resin-history',historicalLookahead:true})
 const r=await historical(s);assert.equal(r.execution,'passed',r.error)
 const groups=base.map(x=>fine.filter(y=>y.timestamp>=x.timestamp&&y.timestamp<x.timestamp+60*minute))
 assert.deepEqual(r.plots[0].points.map(p=>p.value),groups.map(g=>g.length>1&&g.at(-1).close>g.at(-1).open?1:0))
 assert.deepEqual(r.plots[1].points.map(p=>p.value),groups.map(g=>g.length>1?0:1))
 assert.deepEqual(r.plots[2].points.map(p=>p.value),base.map(x=>x.close>x.open?1:0))
 assert.deepEqual(r.plots[3].points.map(p=>p.value),base.map((_,i)=>high[Math.floor(i/4)].close>high[Math.floor(i/4)].open?1:0))
 assert.equal((await run(s,d)).execution,'not run')
 assert.equal((await historical(s,{...d,source:'workspace displayed OHLCV'})).execution,'not run')
 assert.equal((await historical(s.replace('array.size(a)>1','array.size(a)>0'))).execution,'not run')
 assert.equal((await historical(s.replace('indicator("Site import")','indicator("Site import",dynamic_requests=true)'))).execution,'not run')
 assert.equal((await historical(s,{...d,contexts:d.contexts.slice(0,1)})).execution,'not run')
})

test('derived minute requests aggregate complete raw buckets, preserve requested clock, and do not expand raw dataset limits',async()=>{
 const base=rows(60,1),five=rows(36,5),fifteen=rows(24,15),hour=rows(24,60),four=rows(24,240)
 const contexts=[[5,five],[15,fifteen],[60,hour],[240,four]].map(([tf,rr])=>({datasetId:'derived-'+tf,source:'fixture',symbol:'BTC',timeframe:String(tf),rows:rr}))
 const d=dataset({rows:base,contexts})
 const frames=[3,10,30,120,480,720,1440],feeds=[base,five,fifteen,hour,four,four,four],steps=[1,5,15,60,240,240,240]
 const s=script(5,frames.flatMap(tf=>['open','high','low','close','volume'].map(f=>'plot(request.security(syminfo.tickerid,"'+tf+'",'+f+',lookahead=barmerge.lookahead_on))')).join('\n'))
 const historical=(source,ds=d)=>runResinHistory({source,dataset:JSON.stringify(ds),mode:'resin-history',historicalLookahead:true})
 const r=await historical(s);assert.equal(r.execution,'passed',r.error)
 for(const [i,tf] of frames.entries()){
  const ratio=tf/steps[i],bars=feeds[i],groups=[]
  for(let j=0;j+ratio<=bars.length;j+=ratio){const g=bars.slice(j,j+ratio);groups.push([g[0].open,Math.max(...g.map(x=>x.high)),Math.min(...g.map(x=>x.low)),g.at(-1).close,g.reduce((n,x)=>n+x.volume,0)])}
  for(let k=0;k<5;k++)assert.deepEqual(r.plots[i*5+k].points.map(p=>p.value),base.map((_,j)=>groups[Math.floor(j/tf)][k]))
 }
 assert.equal((await run(s,d)).execution,'not run')
 assert.equal((await historical(s,{...d,contexts:contexts.slice(0,3)})).execution,'not run')
 assert.equal((await historical(s,{...d,contexts:[...contexts,{...contexts[0],symbol:'ETH'}]})).execution,'not run')
 const request=script(5,'plot(request.security(syminfo.tickerid,"120",timeframe.multiplier))')
 const clock=await historical(request);assert.equal(clock.execution,'passed',clock.error)
 const discovery=script(5,'sig=close>open\n'+clockRouteBody+[1,3,5,10,15,30,60,120,240,720,1440].map(tf=>'v'+tf+'=route(syminfo.tickerid,"'+tf+'",sig)').join('\n')+'\nplot(v3?1:0)')
 assert.deepEqual(pineContextSpecs(discovery,new Set(['BTC']),'BTC',minute,{resin:true,historicalLookahead:true}).map(x=>x.period),['5m','15m','1h','4h'])
 const lower=script(5,[1,3,5,10,15].map(tf=>'a'+tf+'=request.security_lower_tf(syminfo.tickerid,"'+tf+'",close)').join('\n')+'\nplot(a1.size())')
 assert.match((await historical(lower,dataset({timeframe:'60',rows:rows(12,60)}))).error,/Lower context limit/)
})

test('prior daily forwarding helper uses only the previous complete UTC daily OHLCV bucket',async()=>{
 const symbol='HYPERLIQUID:PERP:BTC:USD:TRADE',four=rows(18,240).slice(1,15),base=rows(5,60).map((r,i)=>({...r,timestamp:start+(46+i)*60*minute}))
 const ctx={datasetId:'prior-four',source:'fixture',symbol,timeframe:'240',rows:four}
 const d=dataset({symbol,timeframe:'60',rows:base,contexts:[ctx]})
 const history=(source,ds=d)=>runResinHistory({source,dataset:JSON.stringify(ds),mode:'resin-history',historicalLookahead:true})
 const fields=['high','low','close'],s=script(5,'read(sym,tf,src)=>request.security(sym,tf,src,barmerge.gaps_off,barmerge.lookahead_on)\n'+fields.map((f,i)=>'v'+i+'=read(syminfo.tickerid,"D",'+f+'[1])\nplot(v'+i+')').join('\n'))
 const direct=script(5,fields.map(f=>'plot(request.security(syminfo.tickerid,"D",'+f+'[1],lookahead=barmerge.lookahead_on))').join('\n'))
 const r=await history(s);assert.equal(r.execution,'passed',r.error)
 const expected=base.map(x=>{const wanted=Math.floor(x.timestamp/(1440*minute))*1440*minute-1440*minute;const rr=four.filter(y=>y.timestamp>=wanted&&y.timestamp<wanted+1440*minute);return rr.length===6?[Math.max(...rr.map(y=>y.high)),Math.min(...rr.map(y=>y.low)),rr.at(-1).close]:[null,null,null]})
 assert.deepEqual(r.plots.map(p=>p.points.map(x=>x.value)),fields.map((_,i)=>expected.map(x=>x[i])))
 const daily=rows(1,1440).map(x=>({...x,timestamp:start+1440*minute,open:106,high:114,low:105,close:113,volume:111}))
 const exact=await history(direct,{...d,contexts:[{datasetId:'daily',source:'fixture',symbol,timeframe:'1D',rows:daily}]})
 assert.equal(exact.execution,'passed',exact.error)
 assert.deepEqual(r.plots.map(p=>p.points.map(x=>x.value)),exact.plots.map(p=>p.points.map(x=>x.value)))
 assert.equal((await run(s,d)).execution,'not run')
 assert.equal((await history(s,{...d,symbol:'BTC',contexts:[{...ctx,symbol:'BTC'}]})).execution,'not run')
 assert.equal((await history(s,{...d,source:'workspace displayed OHLCV'})).execution,'not run')
 assert.equal((await history(s.replace('high[1]','high'))).execution,'not run')
 assert.equal((await history(s+'\nplot(request.security(syminfo.tickerid,"D",close))')).execution,'not run')
 assert.equal((await history(s,{...d,contexts:[{...ctx,rows:four.slice(0,4)}]})).execution,'not run')
})

test('immutable DMI tuple comparisons on a higher clock retain the requested feed and original threshold',async()=>{
 const make=(n,tf,phase)=>rows(n,tf).map((x,i)=>{const c=100+Math.sin(i*.73+phase)*4+Math.sin(i*.13+phase)*7;return {...x,open:c-.2,close:c,high:c+1,low:c-1}})
 const base=make(300,1,0),five=make(60,5,1),fifteen=make(20,15,2),d=dataset({rows:base,contexts:[{datasetId:'dmi5',source:'fixture',symbol:'BTC',timeframe:'5',rows:five},{datasetId:'dmi15',source:'fixture',symbol:'BTC',timeframe:'15',rows:fifteen}]})
 const s=script(5,'timeframe=input.timeframe("5")\n[p,m,adx]=ta.dmi(3,3)\nsig=adx>50\n'+clockRouteBody+'a=route(syminfo.tickerid,"5",sig)\nb=route(syminfo.tickerid,"15",sig)\nplot(a?1:0)\nplot(b?1:0)')
 const historical=(source,ds=d)=>runResinHistory({source,dataset:JSON.stringify(ds),mode:'resin-history',historicalLookahead:true})
 const r=await historical(s);assert.equal(r.execution,'passed',r.error)
 const calc=rr=>{
  const rma=()=>{let n=0,sum=0,v=NaN;return x=>{if(!Number.isFinite(x))return NaN;if(n<3){sum+=x;if(++n===3)v=sum/3}else v+=(x-v)/3;return v}}
  const tr=rma(),plus=rma(),minus=rma(),adx=rma()
  return rr.map((x,i)=>{
   if(!i)return 0
   const prev=rr[i-1],up=x.high-prev.high,down=prev.low-x.low,t=tr(Math.max(x.high-x.low,Math.abs(x.high-prev.close),Math.abs(x.low-prev.close)))
   const p=100*plus(up>down&&up>0?up:0)/t,m=100*minus(down>up&&down>0?down:0)/t
   return adx(Math.abs(p-m)/(p+m||1))*100>50?1:0
  })
 }
 for(const [i,[tf,rr]] of [[5,five],[15,fifteen]].entries()){
  const ref=calc(rr)
  assert.ok(ref.includes(0)&&ref.includes(1),'nontrivial DMI '+tf)
  assert.deepEqual(r.plots[i].points.map(p=>p.value),base.map((_,j)=>ref[Math.floor(j/tf)]))
 }
 assert.equal((await run(s,d)).execution,'not run')
 assert.equal((await historical(s,{...d,contexts:d.contexts.slice(0,1)})).execution,'not run')
 assert.equal((await historical(s.replace('sig=adx>50','sig=adx>50\nsig:=not sig'))).execution,'not run')
 assert.equal((await historical(s.replace('timeframe=input.timeframe("5")','timeframe="5"'))).execution,'not run')
})

test('historical standard-ticker prior-field requests use exact raw chart symbol and preserve mandatory signature validation',async()=>{
 const base=rows(17,1),fine=rows(3,5),d=dataset({rows:base,contexts:[{datasetId:'standard5',source:'fixture',symbol:'BTC',timeframe:'5',rows:fine}]})
 const s=script(5,'tf=input.timeframe("5")\nplot(request.security(ticker.standard(syminfo.tickerid),tf,high[1],barmerge.gaps_off,barmerge.lookahead_on))')
 const historical=(source,ds=d)=>runResinHistory({source,dataset:JSON.stringify(ds),mode:'resin-history',historicalLookahead:true})
 const r=await historical(s);assert.equal(r.execution,'passed',r.error)
 assert.deepEqual(r.plots[0].points.map(p=>p.value),base.map((_,i)=>fine[Math.floor(i/5)-1]?.high??null))
 assert.equal((await historical(s.replace('syminfo.tickerid','"ETH"'))).execution,'not run')
 assert.equal((await historical(s,{...d,source:'workspace displayed OHLCV'})).execution,'not run')
 assert.equal((await historical(s+'\nvar t=table.new(position.top_right,1,1)\nif barstate.islast\n    table.cell_set_bgcolor(t,0,0)')).execution,'not run')
})


test('HA tuples, derived prices and prior fields use independently calculated synthetic target bars',async()=>{
 const base=rows(30,1),higher=rows(6,5).map((r,i)=>({...r,open:100+i*2,high:107+i*2,low:98+i*2,close:104+i*2}))
 const d=dataset({rows:base,contexts:[{datasetId:'ha-tuples',source:'fixture',symbol:'BTC',timeframe:'5',rows:higher}]})
 const sym='ticker.heikinashi(syminfo.tickerid)'
 const s=script(6,'[o,h,l,c]=request.security('+sym+',"5",[open,high,low,close])\nplot(o)\nplot(h)\nplot(l)\nplot(c)\nplot(request.security('+sym+',"5",hl2))\nplot(request.security('+sym+',"5",hlc3))\nplot(request.security('+sym+',"5",ohlc4))\nplot(request.security('+sym+',"5",close[1]))')
 const history=(source,ds=d)=>runResinHistory({source,dataset:JSON.stringify(ds),mode:'resin-history',historicalLookahead:true})
 const r=await history(s);assert.equal(r.execution,'passed',r.error);assert.equal(r.heikinAshiHistory,true)
 let o,c;const ha=higher.map(b=>{o=o===undefined?(b.open+b.close)/2:(o+c)/2;c=(b.open+b.high+b.low+b.close)/4;const h=Math.max(b.high,o,c),l=Math.min(b.low,o,c);return [o,h,l,c,(h+l)/2,(h+l+c)/3,(o+h+l+c)/4]})
 for(let k=0;k<7;k++)assert.deepEqual(r.plots[k].points.map(p=>p.value),base.map((_,i)=>ha[Math.floor((i+1)/5)-1]?.[k]??null))
 assert.deepEqual(r.plots[7].points.map(p=>p.value),base.map((_,i)=>ha[Math.floor((i+1)/5)-2]?.[3]??null))
 const ahead=script(6,'[o,c]=request.security('+sym+',"5",[open,close],lookahead=barmerge.lookahead_on)\nplot(o)\nplot(c)')
 const a=await history(ahead);assert.equal(a.execution,'passed',a.error);assert.equal(a.historicalLookahead,true)
 assert.deepEqual(a.plots.map(p=>p.points.map(x=>x.value)),[0,3].map(k=>base.map((_,i)=>ha[Math.floor(i/5)][k])))
 assert.equal((await run(s,d)).execution,'not run')
 assert.equal((await history(s,{...d,source:'workspace displayed OHLCV'})).execution,'not run')
 assert.equal((await history(s,{...d,contexts:[]})).execution,'not run')
 assert.equal((await history(s.replace('[open,high,low,close]','[open,high,low,ta.sma(close,2)]'))).execution,'not run')
})

test('direct historical lookahead helper evaluates derived price and SMA on the supplied HTF clock',async()=>{
 const base=rows(30,1),higher=rows(6,5).map((r,i)=>({...r,open:80+i,high:94+i,low:77+i,close:87+i*2}))
 const d=dataset({rows:base,contexts:[{datasetId:'lookahead-helper',source:'fixture',symbol:'BTC',timeframe:'5',rows:higher}]})
 const s=script(5,'avg()=>request.security(syminfo.tickerid,"5",ta.sma(close,2),lookahead=barmerge.lookahead_on)\nmid()=>request.security(syminfo.tickerid,"5",hl2,lookahead=barmerge.lookahead_on)\nplot(avg())\nplot(mid())')
 const history=(source,ds=d)=>runResinHistory({source,dataset:JSON.stringify(ds),mode:'resin-history',historicalLookahead:true})
 const r=await history(s);assert.equal(r.execution,'passed',r.error);assert.equal(r.historicalLookahead,true)
 assert.deepEqual(r.plots[0].points.map(p=>p.value),base.map((_,i)=>{const j=Math.floor(i/5);return j?(higher[j].close+higher[j-1].close)/2:null}))
 assert.deepEqual(r.plots[1].points.map(p=>p.value),base.map((_,i)=>{const h=higher[Math.floor(i/5)];return (h.high+h.low)/2}))
 assert.equal((await run(s,d)).execution,'not run')
 assert.equal((await history(s,{...d,contexts:[]})).execution,'not run')
 assert.equal((await history(s.replace('ta.sma(close,2)','ta.sma(close,bar_index)'))).execution,'not run')
})


test('Resin compound assignment continuation preserves the single-line expression results',async()=>{
 for(const version of [5,6])for(const op of ['+=','-=','*=','/=','%=']){
  const body='s = 3.0\nif bar_index > 0\n    s '+op+'\n         close\nplot(s)'
  const a=await run(script(version,body)),b=await run(script(version,body.replace(op+'\n         ',op+' ')))
  assert.equal(a.execution,'passed',a.error);assert.equal(b.execution,'passed',b.error)
  assert.deepEqual(a.plots,b.plots,op)
 }
})

test('Resin documentation annotations in unfinished expressions behave like comments',async()=>{
 for(const version of [5,6])for(const body of ['x=ta.sma(\n     close,\n     //@variable Length\n     2)\nplot(x)','x=close +\n     //@variable Price\n     open\nplot(x)']){
  const a=await run(script(version,body)),b=await run(script(version,body.replace('//@variable','//')))
  assert.equal(a.execution,'passed',a.error);assert.equal(b.execution,'passed',b.error)
  assert.deepEqual(a.plots,b.plots)
 }
})

test('Resin contextual named arguments retain parameter checks and reject malformed expressions',async()=>{
 for(const name of ['simple','method']){
  const body='f(float '+name+')=>'+name+'\nplot(f('+name+'=close))'
  const a=await run(script(5,body)),b=await run(script(5,body.replace(name+'=close','close')))
  assert.equal(a.execution,'passed',a.error);assert.equal(b.execution,'passed',b.error)
  assert.deepEqual(a.plots,b.plots)
 }
 for(const body of ['plot(close,)','s=3.0\ns +=\nplot(s)','f(float simple)=>simple\nplot(f(method=close))','plot(close[1)','s=close open\nplot(s)']){
  assert.equal((await run(script(5,body))).execution,'not run',body)
 }
})


test('historical static minute selectors use the exact dependency and target bar values',async()=>{
 const base=rows(60,1),higher=rows(12,5).map((b,i)=>({...b,open:200+i,high:203+i,low:199+i,close:202+i}))
 const d=dataset({rows:base,contexts:[{datasetId:'static-minute',source:'fixture',symbol:'BTC',timeframe:'5',rows:higher}]})
 const history=(source,ds=d)=>runResinHistory({source,dataset:JSON.stringify(ds),mode:'resin-history',historicalLookahead:true})
 const cases=[
  'tf=input.int(5)\nplot(request.security(syminfo.tickerid,str.tostring(tf),close))',
  'tf=str.tostring(timeframe.multiplier*5)\nplot(request.security(syminfo.tickerid,tf,close))',
  'get()=>\n    tf="5"\n    request.security(syminfo.tickerid,tf,close)\nplot(get())',
  'n=input.int(defval=5)\ntf=str.tostring(n)\nplot(request.security(syminfo.tickerid,tf,close))'
 ]
 for(const body of cases){
  const source=script(6,body),r=await history(source)
  assert.equal(r.execution,'passed',r.error)
  assert.deepEqual(r.plots[0].points.map(x=>x.value),base.map((_,i)=>higher[Math.floor((i+1)/5)-1]?.close??null))
  assert.deepEqual(pineContextSpecs(source,new Set(['BTC']),'BTC',minute,{resin:true,historicalLookahead:true}).map(x=>x.period),['5m'])
  assert.equal((await history(source,{...d,contexts:[]})).execution,'not run')
  assert.equal((await run(source,d)).execution,'not run')
 }
 const five=rows(12,5),fifteen=rows(4,15).map((b,i)=>({...b,open:300+i,high:303+i,low:299+i,close:302+i}))
 const s=script(6,'tf=str.tostring(timeframe.multiplier*3)\nplot(request.security(syminfo.tickerid,tf,close))')
 const r=await history(s,dataset({timeframe:'5',rows:five,contexts:[{datasetId:'minute-product',source:'fixture',symbol:'BTC',timeframe:'15',rows:fifteen}]}))
 assert.equal(r.execution,'passed',r.error)
 assert.deepEqual(r.plots[0].points.map(x=>x.value),five.map((_,i)=>fifteen[Math.floor((i+1)/3)-1]?.close??null))
 assert.deepEqual(pineContextSpecs(s,new Set(['BTC']),'BTC',5*minute,{resin:true,historicalLookahead:true}).map(x=>x.period),['15m'])
 for(const body of [
  'tf=input.int(5)\ntf:=15\nplot(request.security(syminfo.tickerid,str.tostring(tf),close))',
  'tf=close>open?5:15\nplot(request.security(syminfo.tickerid,str.tostring(tf),close))',
  'get()=>\n    tf="5"\n    tf:="15"\n    request.security(syminfo.tickerid,tf,close)\nplot(get())',
  'tf=str.tostring(timeframe.multiplier*7)\nplot(request.security(syminfo.tickerid,tf,close))'
 ])assert.equal((await history(script(6,body))).execution,'not run',body)
})

test('v6 pasted triple quoted strings calculate exact literal content through the workspace import boundary',async()=>{
 const {preparePineSource}=await import('../public/migrate/pine.mjs')
 for(const [value,expected] of [
  ['"""hello world"""',11],
  ['"""hello\n  world"""',13],
  ["'''hello\nworld'''",11],
  ['"""a\\"b\\nc\t d"""',8],
  ['"""\n  "quote"\n"""',11]
 ]){
  const source=script(6,'s='+value+'\nplot(str.length(s))'),prepared=preparePineSource(source)
  assert.ok(prepared.pasteFixes.includes('v6_multiline_strings'))
  const r=await run(prepared.source)
  assert.equal(r.execution,'passed',r.error)
  assert.deepEqual(r.plots[0].points.map(p=>p.value),Array(60).fill(expected))
 }
 const titled=await run(preparePineSource(script(6,'plot(close,title="""My title""")')).source)
 assert.equal(titled.execution,'passed',titled.error);assert.equal(titled.plots[0].title,'My title')
 const invalid=await run(preparePineSource(script(6,'s="""unfinished\nplot(close)')).source)
 assert.equal(invalid.execution,'not run')
})

test('Pine v5 assignment guidance preserves valid assignments and still rejects tuple or index reassignment',async()=>{
 const {failureDiagnostic}=await import('../public/pine/failure-diagnostics.mjs')
 const valid=script(5,'var float a=0.0\nvar array<float> values=array.from(0.0)\n[x,y]=[close,open]\na:=x+y\narray.set(values,0,a)\nplot(array.get(values,0))')
 const r=await run(valid);assert.equal(r.execution,'passed',r.error)
 assert.deepEqual(r.plots[0].points.map(p=>p.value),rows(60,1).map(p=>p.close+p.open))
 for(const body of ['float a=0.0\n[a,b] := [close,open]\nplot(a)','var array<float> a=array.from(1.0)\na[0] := array.from(close)\nplot(a.get(0))']){
  const invalid=await run(script(5,body))
  assert.equal(invalid.execution,'not run')
  assert.equal(failureDiagnostic(invalid.error,{stage:'run'}).reason,'syntax_unexpected_reassignment')
 }
})

test('manual dependency planner retry uses actual higher candles with complex valid source and preserves script stops',async()=>{
 const {recoverStandardContextFailure}=await import('../public/pine/import-compat.mjs')
 const source=script(6,'plot(request.security(syminfo.tickerid,"5",close))\nfor i=0 to 2\n    if i>0\n        continue')
 const setting={source,mode:'indicator'}
 const base=rows(60,1),higher=rows(12,5).map((b,i)=>({...b,open:200+i,high:203+i,low:199+i,close:202+i}))
 const d=dataset({rows:base,contexts:[{datasetId:'exact-htf',source:'fixture',symbol:'BTC',timeframe:'5',rows:higher}]})
 const plan=()=>pineContextSpecs(source,new Set(['BTC']),'BTC',minute,{resin:setting.mode==='resin-history',historicalLookahead:setting.mode==='resin-history'})
 let error;try{plan()}catch(e){error=e}
 assert.equal(error.message,'Unsupported or invalid Pine subset syntax')
 const result=await recoverStandardContextFailure(setting,error,{confirm:async()=>{throw Error('manual run needs no confirmation')},execute:async()=>{
  assert.deepEqual(plan().map(x=>x.period),['5m'])
  return {result:await runResinHistory({source,dataset:JSON.stringify(d),mode:'resin-history',historicalLookahead:true})}
 }})
 assert.equal(result.result.execution,'passed')
 assert.deepEqual(result.result.plots[0].points.map(p=>p.value),base.map((_,i)=>higher[Math.floor((i+1)/5)-1]?.close??null))
 const halted=await run(script(5,'if barstate.isfirst\n    runtime.error("wrong timeframe")\nplot(close)'))
 assert.equal(halted.execution,'not run')
 assert.match(halted.error,/^PineScript runtime error: wrong timeframe/)
})

test('historical minute conversion resolves exact target feeds and leaves dynamic or mutable selectors unsupported',async()=>{
 const base=rows(60,1),higher=rows(12,5).map((b,i)=>({...b,open:200+i,high:203+i,low:199+i,close:202+i}))
 const d=dataset({rows:base,contexts:[{datasetId:'exact-minute',source:'fixture',symbol:'BTC',timeframe:'5',rows:higher}]})
 const history=(source,ds=d)=>runResinHistory({source,dataset:JSON.stringify(ds),mode:'resin-history',historicalLookahead:true})
 for(const v of [5,6])for(const expr of ['timeframe.from_seconds(300)','timeframe.from_seconds(timeframe.in_seconds()*5)']){
  const source=script(v,'tf='+expr+'\nplot(request.security(syminfo.tickerid,tf,close))')
  assert.deepEqual(pineContextSpecs(source,new Set(['BTC']),'BTC',minute,{resin:true,historicalLookahead:true}).map(x=>x.period),['5m'])
  const result=await history(source)
  assert.equal(result.execution,'passed',result.error)
  assert.deepEqual(result.plots[0].points.map(p=>p.value),base.map((_,i)=>higher[Math.floor((i+1)/5)-1]?.close??null))
  assert.equal((await history(source,{...d,contexts:[]})).execution,'not run')
 }
 for(const body of ['tf=timeframe.from_seconds(301)\nplot(request.security(syminfo.tickerid,tf,close))','tf=timeframe.from_seconds(300)\ntf:="15"\nplot(request.security(syminfo.tickerid,tf,close))','tf=timeframe.from_seconds(int(close)*60)\nplot(request.security(syminfo.tickerid,tf,close))']){
  assert.equal((await history(script(6,body))).execution,'not run',body)
 }
})

test('2-minute historical request aggregates complete raw candle pairs without future data',async()=>{
 const base=rows(61,1),source=script(5,'plot(request.security(syminfo.tickerid,"2",close))\nplot(request.security(syminfo.tickerid,"2",volume))')
 const history=d=>runResinHistory({source,dataset:JSON.stringify(d),mode:'resin-history',historicalLookahead:true})
 const d=dataset({rows:base}),r=await history(d)
 assert.equal(r.execution,'passed',r.error)
 assert.deepEqual(r.plots[0].points.map(p=>p.value),base.map((_,i)=>base[Math.floor((i+1)/2)*2-1]?.close??null))
 assert.deepEqual(r.plots[1].points.map(p=>p.value),base.map((_,i)=>{const end=Math.floor((i+1)/2)*2;return end?base[end-2].volume+base[end-1].volume:null}))
 assert.deepEqual(pineContextSpecs(source,new Set(['BTC']),'BTC',minute,{resin:true,historicalLookahead:true}),[])
 assert.equal((await run(source,d)).execution,'not run')
 assert.equal((await history({...d,source:'workspace displayed OHLCV'})).execution,'not run')
})

test('bounded historical helpers preserve direct target clock results and never enable live lookahead',async()=>{
 const higher=rows(12,5).map((b,i)=>({...b,open:200+i,high:203+i,low:199+i,close:202+i}))
 const d=dataset({contexts:[{datasetId:'htf',source:'fixture',symbol:'BTC',timeframe:'5',rows:higher}]})
 const history=(s,ds=d)=>runResinHistory({source:s,dataset:JSON.stringify(ds),mode:'resin-history',historicalLookahead:true})
 for(const v of [5,6])for(const expr of ['ta.ema(close,2)','ta.rsi(close,2)','open+close','[open,close]']){
  const request='request.security(syminfo.tickerid,"5",'+expr+',lookahead=barmerge.lookahead_on)'
  const tuple=expr.startsWith('['),helper=script(v,'get()=>'+request+'\n'+(tuple?'[o,c]=get()\nplot(o+c)':'plot(get())'))
  const direct=script(v,tuple?'[o,c]='+request+'\nplot(o+c)':'plot('+request+')')
  const [a,b]=await Promise.all([history(helper),history(direct)])
  assert.equal(a.execution,'passed',a.error);assert.equal(b.execution,'passed',b.error)
  assert.deepEqual(a.plots[0].points.map(p=>p.value),b.plots[0].points.map(p=>p.value),expr)
  assert.equal(a.historicalLookahead,true)
  assert.equal((await run(helper,d)).execution,'not run')
  assert.equal((await history(helper,{...d,contexts:[]})).execution,'not run')
 }
})

test('math.avg named arguments match positional results and preserve strict rejection',async()=>{
 for(const v of [5,6]){
  const a=await run(script(v,'plot(math.avg(number0=close,number1=open))'))
  assert.equal(a.execution,'passed',a.error)
  assert.deepEqual(a.plots[0].points.map(p=>p.value),rows(60,1).map(b=>(b.open+b.close)/2))
  assert.equal((await run(script(v,'plot(math.avg(number1=close,number2=open))'))).execution,'not run')
 }
})
