import test from 'node:test'
import assert from 'node:assert/strict'
import {validWorkspace,workspaceJSON,coreWorkspace} from '../public/workspace.mjs'
import {validChartSpec,chartSpec,index100,index100Ticks,displayRows} from '../public/chart-types.mjs'
import {calculateIndicator} from '../public/indicators.mjs'
const pane={coin:'BTC',period:'1h',indicators:[{name:'RSI',calcParams:[14]}],drawingsByMarket:{},chart:chartSpec()}
const core={layout:1,watch:['BTC'],panes:[pane],theme:'dark',syncSymbol:true,syncPeriod:false}
test('named layouts and chart/indicator templates round-trip through shared account schema without recursion',()=>{
 const full={...core,savedLayouts:[{name:'Layout 1',value:coreWorkspace(core)}],chartTemplates:[{name:'Indexed',value:{...chartSpec(),scale:'indexed100',indexBase:100}}],indicatorTemplates:[{name:'RSI',value:pane.indicators}]}
 assert.deepEqual(JSON.parse(workspaceJSON(full)),full)
 assert.deepEqual(coreWorkspace(full),core)
 assert.equal(validWorkspace({...full,savedLayouts:[{name:'bad',value:full}]}),false)
 assert.equal(validWorkspace({...full,chartTemplates:[...full.chartTemplates,...full.chartTemplates]}),false)
 assert.equal(validWorkspace({...full,indicatorTemplates:[{name:'bad',value:[{name:'INVALID'}]}]}),false)
})
test('indexed labels and fixed price anchor preserve raw coordinate values',()=>{
 assert.equal(index100(150,100),150)
 assert.equal(index100(50,200),25)
 assert.deepEqual(index100Ticks([{value:50,coord:12,text:'50'}],200),[{value:50,coord:12,text:'25.00'}])
 assert.equal(validChartSpec({...chartSpec(),scale:'indexed100'}),false)
 assert.ok(validChartSpec({...chartSpec(),scale:'indexed100',indexBase:100}))
 assert.equal(validChartSpec({...chartSpec(),baselinePrice:-2}),false)
 assert.equal(validChartSpec({...chartSpec(),baselinePosition:101}),false)
})
test('explicit HA displayed indicator series differs from raw and is causal',()=>{
 const rows=Array.from({length:20},(_,i)=>({timestamp:i*60000,closeTime:(i+1)*60000-1,open:100+i,high:130+i,low:90+i,close:110+i*2,volume:1}))
 const raw=structuredClone(rows),ha=displayRows(rows,{...chartSpec(),type:'heikin',haIndicators:'displayed'},60000)
 const a=calculateIndicator(ha,'SMA',[3],60000),b=calculateIndicator(rows,'SMA',[3],60000)
 assert.notDeepEqual(a,b);assert.deepEqual(rows,raw)
 assert.deepEqual(calculateIndicator(ha.slice(0,10),'SMA',[3],60000),a.slice(0,10))
})
import {compareSeries} from '../public/chart-compare.mjs'
test('market comparison uses only exact observed time and immutable common anchor',()=>{
 const primary=[{timestamp:0,close:100},{timestamp:60,close:110},{timestamp:120,close:120}]
 const other=[{timestamp:0,close:50},{timestamp:120,close:75},{timestamp:180,close:90}]
 const x=compareSeries(primary,other,{mode:'return',anchor:0})
 assert.deepEqual(x.anchor,{timestamp:0,primary:100,secondary:50})
 assert.deepEqual(x.rows,[{value:100,raw:50},{},{value:150,raw:75}])
 assert.deepEqual(compareSeries(primary,other,{mode:'price',anchor:0}).rows,[{value:50,raw:50},{},{value:75,raw:75}])
 assert.equal(compareSeries(primary,other,{anchor:60}).anchor,null)
 assert.ok(validWorkspace({...core,panes:[{...pane,compares:[{coin:'ETH',mode:'return',anchor:0,color:'#123456'}]}]}))
})
import {instanceIndicatorRows} from '../public/indicators.mjs'
test('multiple instances have independent settings and raw HA source is explicit',()=>{
 const rows=Array.from({length:8},(_,i)=>({timestamp:i*60000,closeTime:(i+1)*60000-1,open:100+i,high:130+i,low:90+i,close:110+i*2,volume:1}))
 const ha=displayRows(rows,{...chartSpec(),type:'heikin',haIndicators:'raw'},60000)
 assert.deepEqual(instanceIndicatorRows(ha,'SMA',[3],60000,'raw'),calculateIndicator(rows,'SMA',[3],60000))
 assert.notDeepEqual(instanceIndicatorRows(ha,'SMA',[3],60000,'displayed'),instanceIndicatorRows(ha,'SMA',[3],60000,'raw'))
 const inds=[{name:'SMA',calcParams:[3],source:'raw',visible:true,color:'#123456',placement:'main'},{name:'SMA',calcParams:[5],source:'displayed',visible:false,placement:'separate'}]
 assert.ok(validWorkspace({...core,panes:[{...pane,indicators:inds}]}))
 assert.equal(validWorkspace({...core,panes:[{...pane,indicators:[{...inds[0],source:'unknown'}]}]}),false)
})
import {aggregateChartMinutes} from '../public/custom-period.mjs'
test('custom periods aggregate exact minute OHLCV, omit holes and keep contiguous live prefix',()=>{
 const r=i=>({timestamp:i*60000,closeTime:(i+1)*60000-1,open:100+i,high:102+i,low:98+i,close:101+i,volume:2})
 const result=aggregateChartMinutes([r(0),r(1),r(2),r(3),r(5),r(6),r(7)],3,7*60000+100)
 assert.equal(result.rows.length,2);assert.deepEqual(result.rows[0],{timestamp:0,closeTime:179999,open:100,high:104,low:98,close:103,volume:6,sourceCount:3,expectedCount:3,provisional:false})
 assert.equal(result.rows[1].provisional,true);assert.equal(result.rows[1].sourceCount,2);assert.equal(result.excluded[0].timestamp,180000)
 assert.ok(validWorkspace({...core,panes:[{...pane,period:'1m',customMinutes:7}]}))
 assert.equal(validWorkspace({...core,panes:[{...pane,customMinutes:7}]}),false)
})
import {heikinRow,heikinRows} from '../public/chart-types.mjs'
test('incremental HA update equals full batch, including replacement and a gap',()=>{
 const r=(i,c)=>({timestamp:i*60000,open:c-1,high:c+2,low:c-3,close:c,volume:1})
 const rows=[r(0,100),r(1,105),r(2,110)],a=heikinRows(rows,60000)
 assert.deepEqual(heikinRow(rows[2],a[1],60000),a[2])
 const update=r(2,112)
 assert.deepEqual(heikinRow(update,a[1],60000),heikinRows([...rows.slice(0,2),update],60000)[2])
 const gap=r(4,120)
 assert.deepEqual(heikinRow(gap,a[2],60000),heikinRows([...rows,gap],60000)[3])
})
import {shapeFigures,positionPlan,EXTRA_DRAWINGS} from '../public/drawing-shapes.mjs'
test('geometry, price/time measurement and position risk/reward use real values',()=>{
 const points=[{value:100,timestamp:0},{value:90,timestamp:60000},{value:130,timestamp:120000}],coordinates=[{x:10,y:30},{x:50,y:60},{x:80,y:5}]
 assert.deepEqual(positionPlan('PE_LongPlan',100,90,130),{risk:10,reward:30,ratio:3})
 assert.equal(positionPlan('PE_LongPlan',100,110,130),null)
 assert.deepEqual(positionPlan('PE_ShortPlan',100,110,70),{risk:10,reward:30,ratio:3})
 assert.equal(Object.keys(EXTRA_DRAWINGS).length,74)
 assert.equal(shapeFigures('PE_Rectangle',coordinates,points)[0].attrs.coordinates.length,5)
 assert.match(shapeFigures('PE_DatePriceRange',coordinates,points)[1].attrs.text,/-10.*1 分钟/)
 assert.match(shapeFigures('PE_LongPlan',coordinates,points).at(-1).attrs.text,/R:R 3/)
})
import {independentAxis} from '../public/chart-compare.mjs'
import {fromIndex100} from '../public/chart-types.mjs'
import {pineDataset,alignPinePlots,executeWorkspacePine,validPineSetting} from '../public/workspace-pine.mjs'
test('independent main axis roundtrip does not depend on primary market scale',()=>{
 for(const reverse of [true,false])for(const log of [true,false]){
  const a=independentAxis([100,200,300,undefined],420,{reverse,log})
  assert.ok(Math.abs(a.fromPixel(a.toPixel(180))-180)<1e-9)
  assert.equal(a.toPixel(undefined),null);assert.equal(a.ticks.length,5)
 }
 assert.equal(independentAxis([],420),null)
 assert.equal(fromIndex100(index100(250,80),80),250)
})
test('Pine workspace captures completed continuous suffix and aligns plots by real time',async()=>{
 const rows=[0,1,3,4,5].map(i=>({timestamp:i*60000,open:100+i,high:110+i,low:90+i,close:101+i,volume:1}))
 const context={symbol:'BTC',interval:60000,now:5*60000+100}
 const input=pineDataset(rows,context)
 assert.equal(input.count,2);assert.equal(input.excluded,2);assert.deepEqual(JSON.parse(input.dataset).rows.map(x=>x.timestamp),[180000,240000])
 assert.deepEqual(alignPinePlots(rows,[{points:[{timestamp:180000,value:9},{timestamp:240000,value:null}]}]),[{},{},{p0:9},{},{}])
 const setting={name:'SMA',source:'//@version=6\nindicator("SMA")\nplot(close)',mode:'indicator',placement:'main',input:'raw'}
 assert.ok(validPineSetting(setting))
 const result=await executeWorkspacePine(setting,rows,context,async x=>({execution:'passed',source:x.source}))
 assert.equal(result.input.last,240000)
 assert.ok(validWorkspace({...core,indicatorFavorites:['MA','RSI'],panes:[{...pane,pine:[setting]}]}))
 assert.equal(validWorkspace({...core,indicatorFavorites:['MA','MA']}),false)
 assert.equal(validWorkspace({...core,panes:[{...pane,pine:[setting,setting]}]}),false)
})

import {normalizeAngle,rotatePoint,rotatedAngle,resizedFont,textContains} from '../public/text-annotation.mjs'
import {validFrozenDrawingList} from '../public/workspace.mjs'
test('text rotation preserves pivot and uses rotated local space for hit and resizing',()=>{
 assert.equal(normalizeAngle(360),0);assert.equal(normalizeAngle(180),-180);assert.equal(normalizeAngle(-225),135)
 assert.equal(rotatedAngle({rotation:0,pivotX:100,pivotY:100,x:120,y:100},100,120),90)
 assert.equal(rotatedAngle({rotation:90,pivotX:100,pivotY:100,x:100,y:120},80,100),-180)
 assert.equal(rotatedAngle({rotation:90,pivotX:100,pivotY:100,x:100,y:120},100,100),90)
 const p=rotatePoint(10,8,90);assert.ok(Math.abs(p.x+8)<1e-9&&Math.abs(p.y-10)<1e-9)
 assert.ok(textContains({x:100,y:100,width:80,size:16,rotation:90},92,130))
 assert.equal(textContains({x:100,y:100,width:80,size:16,rotation:90},130,108),false)
 assert.equal(resizedFont({x:100,y:100,width:80,size:16,rotation:90},84,180),32)
})
test('optional bounded text angle round trips through workspace and frozen drawing validation',()=>{
 const d={id:'annotation',name:'simpleAnnotation',points:[{timestamp:0,value:100}],label:'test',fontSize:16,offsetX:2,rotation:-45}
 const full={...core,panes:[{...pane,drawingsByMarket:{'HYPERLIQUID:PERP:BTC:USD:TRADE':[d]}}]}
 assert.deepEqual(JSON.parse(workspaceJSON(full)),full);assert.ok(validFrozenDrawingList([d]))
 for(const rotation of [180,-181,NaN,Infinity,0.5,'45'])assert.equal(validFrozenDrawingList([{...d,rotation}]),false)
 assert.equal(validFrozenDrawingList([{...d,name:'segment'}]),false)
 const {rotation,...legacy}=d;assert.ok(validFrozenDrawingList([legacy]))
})

import {commonComparisonBase,comparisonReturn,comparisonTicks,formatComparisonReturn,nextComparisonColor,MAX_COMPARISONS} from '../public/chart-compare.mjs'
test('relative comparison uses a single closed common anchor, never independently rebases gaps or open bars',()=>{
 const rows=(prices)=>prices.flatMap((close,i)=>close===null?[]:[{timestamp:i*60,closeTime:(i+1)*60-1,close}])
 const primary=rows([100,110,120,130,140]),second=[{coin:'ETH',rows:rows([null,20,30,40,50])},{coin:'SOL',rows:rows([10,null,15,20,25])}]
 const opts={primaryCoin:'BTC',now:240,from:0,to:5}
 const b=commonComparisonBase(primary,second,opts)
 assert.deepEqual(b,{timestamp:120,primary:120,prices:[{coin:'BTC',price:120},{coin:'ETH',price:30},{coin:'SOL',price:15}]})
 assert.equal(commonComparisonBase(primary,second,{...opts,from:3}).timestamp,180)
 assert.equal(commonComparisonBase(primary,second,{...opts,from:4}),null)
 assert.equal(commonComparisonBase(primary,second,{...opts,anchor:60}),null)
 const frozen=commonComparisonBase([],second.map(c=>({...c,rows:[]})),{...opts,anchor:b.timestamp,prices:b.prices})
 assert.deepEqual(frozen,b)
 assert.equal(commonComparisonBase(primary,[...second,{coin:'MISSING',rows:[]}],{...opts,anchor:b.timestamp,prices:b.prices}),null)
 assert.equal(formatComparisonReturn(comparisonReturn(150,120)),'+25.00%')
 assert.equal(formatComparisonReturn(comparisonReturn(150,120),'index'),'125.00')
 assert.equal(comparisonTicks([{value:150,coord:10,text:'150'}],120,'percentage')[0].text,'+25.00%')
 assert.equal(comparisonTicks([{value:150,coord:10,text:'150'}],undefined,'percentage')[0].text,'—')
})
test('ten distinct symbols, styled comparison visibility and shared fixed basis validate and round trip with legacy schema',()=>{
 const colors=[],compares=Array.from({length:MAX_COMPARISONS},(_,i)=>{const color=nextComparisonColor(colors);colors.push(color);return {coin:'ALT'+i,mode:'return',anchor:null,color,visible:i!==0,width:2,lineType:'solid'}})
 assert.equal(new Set(colors).size,MAX_COMPARISONS)
 const comparisonView={format:'index',basis:'fixed',anchor:0,prices:[{coin:'BTC',price:100},...compares.map(c=>({coin:c.coin,price:10}))]}
 const full={...core,panes:[{...pane,compares,comparisonView}]}
 assert.deepEqual(JSON.parse(workspaceJSON(full)),full)
 assert.equal(validWorkspace({...full,panes:[{...full.panes[0],compares:[...compares,{...compares[0],coin:'EXTRA'}]}]}),false)
 assert.equal(validWorkspace({...full,panes:[{...full.panes[0],comparisonView:{...comparisonView,basis:'visible'}}]}),false)
 assert.equal(validWorkspace({...full,panes:[{...full.panes[0],comparisonView:{...comparisonView,prices:[{coin:'BTC',price:-1}]}}]}),false)
})

test('Pine workspace uses current result visual metadata for chart line styling',async()=>{
 const {registerPinePlot}=await import('../public/workspace-pine.mjs')
 let def;registerPinePlot({registerIndicator:x=>{def=x}},'styled','Styled',[{title:'A',visual:{color:'#F23645',size:2},points:[]}])
 assert.deepEqual(def.figures[0].styles(null,{extendData:[{visual:{color:'#2196F3',size:3}}]}),{color:'#2196F3',size:3})
 assert.deepEqual(def.figures[0].styles(null,{extendData:[{}]}),{})
})

test('Pine workspace discovers bounded external native-market contexts and serializes only elapsed candles',async()=>{
 const {pineContextSpecs}=await import('../public/pine/contexts.mjs')
 const source='//@version=6\nindicator("External")\na=input.symbol("ETH")\nb=input.symbol("SOL")\nplot(request.security(close>open?a:b,"5",close))'
 const specs=pineContextSpecs(source,new Set(['BTC','ETH','SOL']),'BTC',60000)
 assert.deepEqual(specs.map(x=>[x.coin,x.period]),[['ETH','5m'],['SOL','5m']])
 assert.throws(()=>pineContextSpecs(source,new Set(['BTC','ETH']),'BTC',60000))
 const rows=[0,1,2,3,4,5].map(i=>({timestamp:i*60000,open:10,high:12,low:9,close:11,volume:1}))
 const ext=[0,1].map(i=>({timestamp:i*300000,open:20,high:22,low:19,close:21,volume:1}))
 const result=pineDataset(rows,{symbol:'BTC',interval:60000,now:360000,contexts:specs.map(x=>({...x,rows:ext}))})
 assert.equal(JSON.parse(result.dataset).contexts.length,2)
 assert.deepEqual(JSON.parse(result.dataset).contexts.map(x=>x.rows.length),[1,1])
})

test('Pine workspace subscribes to explicit same-symbol lower timeframe, not redundant higher context',async()=>{
 const {pineContextSpecs}=await import('../public/pine/contexts.mjs')
 const known=new Set(['BTC','ETH'])
 const source='//@version=6\nindicator("Lower")\na=request.security_lower_tf(syminfo.tickerid,"1",close)\nplot(array.size(a))\nplot(request.security(syminfo.tickerid,"60",close))'
 assert.deepEqual(pineContextSpecs(source,known,'BTC',300000),[{symbol:'HYPERLIQUID:PERP:BTC:USD:TRADE',coin:'BTC',period:'1m',interval:60000}])
 assert.throws(()=>pineContextSpecs(source,known,'BTC',60000))
})

test('Resin workspace discovers exact same-symbol higher and external dependencies',async()=>{
 const {pineContextSpecs}=await import('../public/pine/contexts.mjs')
 const source='//@version=6\nindicator("Resin")\nplot(request.security(syminfo.tickerid,"60",close))\nplot(request.security("ETH","5",close))'
 const specs=pineContextSpecs(source,new Set(['BTC','ETH']),'BTC',300000,{resin:true})
 assert.deepEqual(specs.map(x=>[x.coin,x.period]),[['BTC','1h'],['ETH','5m']])
 assert.equal(pineContextSpecs(source.replace('"ETH"','close>open?"ETH":"BTC"'),new Set(['BTC','ETH']),'BTC',300000,{resin:true}).length,2)
})

test('live observation session uses only recorded revisions and halts on missing finality',async()=>{
 const {createLiveObservationSession}=await import('../public/pine/live-observations.mjs')
 const {validPineSetting}=await import('../public/workspace-pine.mjs')
 const now=1704067261000,interval=60000,warm={timestamp:1704067200000,open:10,high:11,low:9,close:10,volume:1},bar={timestamp:1704067260000,open:11,high:12,low:11,close:12,volume:2}
 const make=()=>createLiveObservationSession([warm,bar],{symbol:'BTC',timeframe:'1',interval,now})
 const s=make();assert.throws(()=>s.dataset(),/Waiting/)
 assert.equal(s.append(bar,now),true);assert.equal(s.append(bar,now+1),false)
 assert.equal(s.append({...bar,high:13,close:13,volume:3},now+2),true)
 assert.equal(JSON.parse(s.dataset()).updates.length,2)
 assert.equal(s.append({...bar,timestamp:bar.timestamp+interval},bar.timestamp+interval),false)
 assert.match(s.stopped,/Missing confirmed close/)
 assert.throws(()=>s.dataset(),/Missing confirmed close/)
 const explicit=make();assert.ok(explicit.append(bar,now))
 assert.ok(explicit.append(bar,bar.timestamp+interval,true))
 assert.ok(explicit.append({...bar,timestamp:bar.timestamp+interval},bar.timestamp+interval+1))
 assert.equal(JSON.parse(explicit.dataset()).updates.length,3)
 const setting={name:'Live',source:'//@version=6\nindicator("Live")\nplot(close)',mode:'resin-live',placement:'main',input:'raw'}
 assert.ok(validPineSetting(setting));assert.equal(validPineSetting({...setting,auto:true}),false);assert.equal(validPineSetting({...setting,input:'displayed'}),false)
})

test('Resin workspace recognizes fixed input defaults and raw lower-array requests',async()=>{
 const {pineContextSpecs}=await import('../public/pine/contexts.mjs')
 const known=new Set(['BTC','ETH'])
 const a='//@version=6\nindicator("Context")\ns=input.symbol("ETH")\nt=input.timeframe("5")\nplot(request.security(s,t,close,gaps=barmerge.gaps_on,lookahead=barmerge.lookahead_off))'
 assert.deepEqual(pineContextSpecs(a,known,'BTC',60000,{resin:true}).map(x=>[x.coin,x.period]),[['ETH','5m']])
 const b='//@version=6\nindicator("Lower")\na=request.security_lower_tf(syminfo.tickerid,"1",close)\nplot(a.size())'
 assert.deepEqual(pineContextSpecs(b,known,'BTC',300000,{resin:true}).map(x=>[x.coin,x.period]),[['BTC','1m']])
})

test('live observation can cross a bar using a matching elapsed snapshot, not a fabricated close',async()=>{
 const {createLiveObservationSession}=await import('../public/pine/live-observations.mjs')
 const t=1704067200000,interval=60000,bar={timestamp:t+interval,open:10,high:12,low:9,close:11,volume:3},warm={...bar,timestamp:t}
 const create=()=>createLiveObservationSession([warm,bar],{symbol:'BTC',timeframe:'1',interval,now:t+interval+1000})
 const s=create();assert.ok(s.append(bar,t+interval+1000));s.noteSkipped()
 assert.ok(s.reconcile(bar,t+2*interval+1500));assert.ok(s.append({...bar,timestamp:t+2*interval},t+2*interval+2000))
 const d=JSON.parse(s.dataset());assert.equal(d.updates[1].evidence,'elapsed_snapshot_match');assert.equal(d.updates[1].observedAt,t+2*interval+1500);assert.equal(s.skipped,1)
 const bad=create();bad.append(bar,t+interval+1000);assert.equal(bad.reconcile({...bar,close:12},t+2*interval+1500),false);assert.match(bad.stopped,/differs/)
})

test('trade tick session records actual individual trades across a reconciled close and rejects gaps/conflicts',async()=>{
 const {createTradeTickSession}=await import('../public/pine/trade-tick-session.mjs')
 const {observedUpdates}=await import('../public/pine/observed-updates.mjs')
 const interval=60000,t=1704067200000,prior={timestamp:t+interval,open:9,high:10,low:9,close:10,volume:1},warm={...prior,timestamp:t},closed={timestamp:t+2*interval,open:11,high:12,low:11,close:12,volume:.3}
 let now=t+interval+2000
 const make=()=>createTradeTickSession([warm,prior],{symbol:'BTC',timeframe:'1',interval,now:()=>now,closeSnapshot:async ts=>({row:ts===prior.timestamp?prior:closed,observedAt:now})})
 const trade=(time,tid,price,size)=>({time,tid,price,size,side:'B',receivedAt:now})
 const s=make();now=t+2*interval+1000
 const a=trade(t+2*interval+100,1,11,.1),b=trade(t+2*interval+200,2,12,.2)
 assert.ok(await s.feed([a,b,a]))
 now=t+3*interval+1000
 const c=trade(t+3*interval+100,3,13,.4)
 assert.ok(await s.feed([c]));const data=JSON.parse(s.dataset())
 assert.equal(data.updates.length,4);assert.deepEqual(data.updates.map(u=>u.evidence),['ws_trade','ws_trade','elapsed_snapshot_match','ws_trade'])
 assert.deepEqual(data.updates.map(u=>u.volume),[.1,.3,.3,.4])
 assert.equal(data.updates[3].tradeTime,c.time);assert.equal(data.updates[3].receivedAt,c.receivedAt)
 assert.equal(observedUpdates(data.updates,data.rows.map(r=>({...r,openTime:r.timestamp})),interval,now).groups.size,2)
 assert.equal(await s.feed([{...c,price:14}]),false);assert.match(s.stopped,/Conflicting trade/)
})

test('Resin inherited nested requests discover the enclosing market and timeframe',async()=>{
 const {pineContextSpecs}=await import('../public/pine/contexts.mjs')
 const src='//@version=6\nindicator("Nested")\nplot(request.security("ETH","5",request.security(syminfo.tickerid,"15",close)+request.security("",timeframe.period,close)))'
 assert.deepEqual(pineContextSpecs(src,new Set(['BTC','ETH']),'BTC',60000,{resin:true}).map(x=>[x.coin,x.period]),[['ETH','5m'],['ETH','15m']])
})

test('Resin discovers finite dynamic inherited parent feeds without using the chart as a substitute',async()=>{
 const {pineContextSpecs}=await import('../public/pine/contexts.mjs')
 const source='//@version=6\nindicator("Dynamic inherited")\nplot(request.security(bar_index%2==0?"ETH":"SOL","5",request.security(syminfo.tickerid,"15",close)+close))'
 const specs=pineContextSpecs(source,new Set(['BTC','ETH','SOL']),'BTC',60000,{resin:true})
 assert.deepEqual(specs.map(x=>x.coin+':'+x.period).sort(),['ETH:15m','ETH:5m','SOL:15m','SOL:5m'])
 assert.throws(()=>pineContextSpecs(source,new Set(['BTC','ETH']),'BTC',60000,{resin:true}),/unavailable/)
})

test('retained live recorder releases only acknowledged revisions and exceeds the old lifetime limit',async()=>{
 const {createLiveObservationSession}=await import('../public/pine/live-observations.mjs')
 const t=1704067200000,M=60000,bar={timestamp:t+M,open:10,high:10,low:10,close:10,volume:1},warm={...bar,timestamp:t}
 const s=createLiveObservationSession([warm,bar],{symbol:'BTC',timeframe:'1',interval:M,now:t+M+1})
 assert.ok(s.append(bar,t+M+1));const initial=JSON.parse(s.dataset());assert.equal(initial.updates.length,1)
 // An update arriving during initialization must remain pending.
 assert.ok(s.append({...bar,volume:2},t+M+2));s.acknowledge(1)
 assert.equal(s.pending().updates[0].volume,2);assert.throws(()=>s.dataset(),/acknowledged event cursor/)
 for(let i=3;i<=4200;i++){assert.ok(s.append({...bar,volume:i},t+M+i));if(i%200===0)s.acknowledge(i)}
 assert.equal(s.count,4200);assert.equal(s.pending().updates.length,0)
 assert.throws(()=>s.acknowledge(4201),/Invalid/)
 assert.ok(s.reconcile({...bar,volume:4200},t+2*M))
 assert.ok(s.append({...bar,timestamp:t+2*M},t+2*M+1))
 assert.equal(s.pending().from,4200);assert.equal(s.pending().count,4202);assert.equal(s.pending().rows,3)
 assert.equal(s.pending().updates[0].confirmed,true)
 assert.equal(s.append({...bar,timestamp:t+4*M},t+4*M+1),false);assert.match(s.stopped,/Missing confirmed close/)
})

test('computed finite selector discovery matches the normalized compiler branches',async()=>{
 const {pineContextSpecs}=await import('../public/pine/contexts.mjs')
 const s='//@version=6\nindicator("Computed")\nplot(request.security((bar_index%2==0?"ETH":"SOL")+"",""+"5",close))'
 assert.deepEqual(pineContextSpecs(s,new Set(['BTC','ETH','SOL']),'BTC',60000,{resin:true}).map(x=>x.coin+':'+x.period).sort(),['ETH:5m','SOL:5m'])
 assert.throws(()=>pineContextSpecs(s,new Set(['BTC','ETH']),'BTC',60000,{resin:true}),/unavailable/)
})

test('named finite domains produce the same exact feed discovery and reject mutations',async()=>{
 const {pineContextSpecs}=await import('../public/pine/contexts.mjs')
 const source='//@version=6\nindicator("Named")\nstring chosen=bar_index%2==0?"ETH":"SOL"\nstring alias=chosen\nstring period="5"\nplot(request.security(alias,period,close))'
 const known=new Set(['BTC','ETH','SOL'])
 assert.deepEqual(pineContextSpecs(source,known,'BTC',60000,{resin:true}).map(x=>x.coin+':'+x.period).sort(),['ETH:5m','SOL:5m'])
 assert.throws(()=>pineContextSpecs(source.replace('string alias=chosen','string alias=chosen\nalias:="OTHER"'),known,'BTC',60000,{resin:true}),/selector/)
})

test('workspace discovers named request arguments and native chart defaults consistently',async()=>{
 const {pineContextSpecs}=await import('../public/pine/contexts.mjs')
 const known=new Set(['BTC','ETH']),head='//@version=6\nindicator("Named default")\n'
 const code=head+'plot(request.security(expression=close,timeframe="5",symbol="ETH"))\nplot(request.security(symbol="",timeframe="",expression=close))'
 assert.deepEqual(pineContextSpecs(code,known,'BTC',60000,{resin:true}).map(x=>x.coin+':'+x.period),['ETH:5m'])
 assert.deepEqual(pineContextSpecs(head+'a=request.security_lower_tf(expression=close,timeframe="1",symbol="")\nplot(a.sum())',known,'BTC',300000,{resin:true}).map(x=>x.coin+':'+x.period),['BTC:1m'])
 assert.throws(()=>pineContextSpecs(head+'plot(request.security("BTC",symbol="ETH",timeframe="1",expression=close))',known,'BTC',60000,{resin:true}),/Duplicate/)
})

test('existing synthetic 30-minute chart supplies its own Resin default context',async()=>{
 const {pineContextSpecs}=await import('../public/pine/contexts.mjs')
 const {executeWorkspacePine}=await import('../public/workspace-pine.mjs')
 const {runResinHistory}=await import('../services/pine/resin-runner.bundle.mjs')
 const {market}=await import('../public/market.mjs')
 const known=new Set(['BTC','ETH']),interval=1800000,symbol=market('BTC').id
 const head='//@version=6\nindicator("30-minute self context")\n'
 const source=head+'plot(request.security("",timeframe.period,close))\nplot(request.security(symbol="BTC",timeframe="30",expression=close))'
 assert.deepEqual(pineContextSpecs(source,known,'BTC',interval,{resin:true}),[])
 assert.throws(()=>pineContextSpecs(head+'plot(request.security("ETH","30",close))',known,'BTC',interval,{resin:true}),/unavailable/)
 const rows=Array.from({length:5},(_,i)=>({timestamp:1704067200000+i*interval,open:10+i,high:11+i,low:9+i,close:10+i,volume:1}))
 const execution=await executeWorkspacePine({name:'30m',source,mode:'resin-history',placement:'main',input:'raw'},rows,{symbol,interval},runResinHistory)
 assert.equal(execution.result.execution,'passed',execution.result.error)
 assert.deepEqual(execution.result.plots.map(p=>p.points.map(x=>x.value)),[rows.map(x=>x.close),rows.map(x=>x.close)])
})

test('Pine data validation fails before starting a worker and retains the actual data stage',async()=>{
 const {failureDiagnostic}=await import('../public/pine/failure-diagnostics.mjs')
 const {usageError}=await import('../public/indicator-usage.mjs')
 const setting={name:'SMA',source:'//@version=6\nindicator("SMA")\nplot(ta.sma(close,20))',mode:'indicator',placement:'main',input:'raw',auto:true}
 const rows=[{timestamp:0,open:1,high:2,low:1,close:2,volume:1}]
 let calls=0
 const worker=async()=>{calls++;return {execution:'passed'}}
 for(const [config,context,reason] of [[setting,{symbol:'BTC',interval:120000},'dataset_timeframe_unsupported'],[{...setting,tickSize:0},{symbol:'BTC',interval:60000},'dataset_setting_invalid']]){
  await assert.rejects(executeWorkspacePine(config,rows,context,worker),e=>{
   assert.equal(e.pineStage,'data')
   assert.deepEqual(failureDiagnostic(e,{stage:'run',surface:'workspace'}),{reason,stage:'data',surface:'workspace'})
   assert.equal(usageError(e,undefined,'run'),'data');return true
  })
 }
 assert.equal(calls,0)
 await executeWorkspacePine(setting,rows,{symbol:'BTC',interval:60000},worker)
 assert.equal(calls,1)
})

test('Pine cancelled history and sleeping workspace do not become script failures',async()=>{
 const {requirePineHistory,pineRunCancelled}=await import('../public/workspace-pine.mjs')
 const feed={rows:[{timestamp:0}]}
 assert.equal(await requirePineHistory(Promise.resolve(feed)),feed)
 await assert.rejects(requirePineHistory(Promise.resolve(null)),e=>e.pineStage==='data'&&pineRunCancelled(e))
 assert.equal(pineRunCancelled(new DOMException('Workspace sleeping','AbortError')),true)
 assert.equal(pineRunCancelled(new DOMException('Connection changed','AbortError')),true)
 assert.equal(pineRunCancelled(Error('Connection changed')),false)
 assert.equal(pineRunCancelled(Error('HTTP 429'),()=>false),true)
 assert.equal(pineRunCancelled(Error('HTTP 429')),false)
 assert.equal(pineRunCancelled(new DOMException('Network aborted','AbortError')),false)
 await assert.rejects(requirePineHistory(Promise.reject(Error('HTTP 429'))),/HTTP 429/)
})


test('manual Pine history recovers one temporary HTTP failure using the existing feed cooldown',async()=>{
 const {retryPineHistory}=await import('../public/pine-history-retry.mjs')
 const feed={rows:[{timestamp:0}]}
 let t=100000,calls=0,cooldown=0;const waits=[]
 const opts={now:()=>t,retryAt:()=>cooldown,wait:async ms=>{waits.push(ms);t+=ms}}
 const result=await retryPineHistory(async()=>{
  if(++calls===1){cooldown=t+18000;throw Object.assign(Error('HTTP 503'),{status:503,retryAfter:'20'})}
  return feed
 },opts)
 assert.equal(result,feed);assert.equal(calls,2);assert.deepEqual(waits,[20000])
 calls=0;waits.length=0;cooldown=0
 assert.equal(await retryPineHistory(async()=>{if(++calls===1)throw Error('Financial data HTTP 503');return feed},opts),feed)
 assert.equal(calls,2);assert.deepEqual(waits,[15000])
})

test('manual Pine history never retries rate limits or permanent errors and bounds temporary recovery',async()=>{
 const {retryPineHistory}=await import('../public/pine-history-retry.mjs')
 for(const status of [400,403,404,429,503]){
  let calls=0,waits=0,t=100000
  const error=Object.assign(Error('HTTP '+status),{status,...(status===503?{retryAfter:'60'}:{})})
  await assert.rejects(retryPineHistory(async()=>{calls++;throw error},{now:()=>t,wait:async ms=>{waits++;t+=ms}}),e=>e===error)
  assert.equal(calls,1);assert.equal(waits,0)
 }
 let calls=0,waits=0,t=100000
 const error=Object.assign(Error('HTTP 503'),{status:503})
 await assert.rejects(retryPineHistory(async()=>{calls++;throw error},{now:()=>t,wait:async ms=>{waits++;t+=ms}}),e=>e===error)
 assert.equal(calls,2);assert.equal(waits,1)
})

test('manual Pine history cancels on chart or session change and respects extended feed cooldown',async()=>{
 const {retryPineHistory}=await import('../public/pine-history-retry.mjs')
 const {pineRunCancelled}=await import('../public/workspace-pine.mjs')
 const error=Object.assign(Error('HTTP 503'),{status:503})
 let calls=0,t=100000,active=true
 const read=async()=>{calls++;throw error}
 await assert.rejects(retryPineHistory(read,{current:()=>active,now:()=>t,wait:async ms=>{t+=ms;active=false}}),e=>pineRunCancelled(e))
 assert.equal(calls,1)
 calls=0;let cooldown=0
 await assert.rejects(retryPineHistory(read,{now:()=>t,retryAt:()=>cooldown,wait:async ms=>{t+=ms;cooldown=t+30000}}),e=>e===error)
 assert.equal(calls,1)
})

test('Pine automatic recovery handles temporary economic and unavailable market history without exceeding the feed cooldown',async()=>{
 const {retryPineHistory}=await import('../public/pine-history-retry.mjs')
 for(const message of ['Economic timeline HTTP 503','Financial catalog HTTP 408','market_endpoint_unavailable']){
  let calls=0,t=100000
  const feed={rows:[{timestamp:0}]}
  const result=await retryPineHistory(async()=>{if(++calls===1)throw Error(message);return feed},{now:()=>t,wait:async ms=>{t+=ms},retryAt:()=>115000})
  assert.equal(result,feed);assert.equal(calls,2);assert.equal(t,115000)
 }
})
