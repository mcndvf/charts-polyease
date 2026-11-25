import test from 'node:test'
import assert from 'node:assert/strict'
import {shapeFigures,extraSteps,EXTRA_DRAWINGS} from '../public/drawing-shapes.mjs'
import {linearRegression,TECHNICAL_DRAWINGS} from '../public/drawing-catalog.mjs'
import {calendarAudit,validateCalendar,sessionAt,aggregateSessionMinutes,nyseCoreCalendar} from '../public/market-calendar.mjs'
import {compareSeries,matchComparisonRows} from '../public/chart-compare.mjs'
import {mergeProjectionHistory} from '../public/projection-history.mjs'
import {verifiedTradeSegment,combineObservedProfiles} from '../public/local-trade-history.mjs'
import {tradeSnapshot,eventBars,candleEventBars,observedProfiles} from '../public/supercharts-trades.mjs'
import {validPineSetting,pineDataset,coalescingQueue} from '../public/workspace-pine.mjs'
const minute=60000
const r=(i,p=100+i)=>({timestamp:i*minute,closeTime:(i+1)*minute-1,open:p,high:p+2,low:p-2,close:p+1,volume:3})
const trade=(i,p=100+i,side='B')=>({coin:'BTC',time:i*1000,tid:i,price:p,size:2,side})
test('all extra drawing geometries generate finite, meaningful figures for complete anchors',()=>{
 const points=Array.from({length:8},(_,i)=>({timestamp:(i+1)*minute,value:[100,115,106,123,103,128,108,130][i]}))
 const coords=points.map((p,i)=>({x:30+i*55,y:300-p.value*2}))
 const ctx={label:'A|B;C|D',rows:Array.from({length:15},(_,i)=>r(i)),trades:Array.from({length:1000},(_,i)=>trade(i,100+i%10)),width:1,interval:minute,yAxis:{convertToPixel:v=>300-v*2},xAxis:{convertToPixel:i=>i*55}}
 const invalid=[]
 for(const name of Object.keys(EXTRA_DRAWINGS)){
  const count=extraSteps(name),figures=shapeFigures(name,coords.slice(0,count),points.slice(0,count),{width:700,height:400},ctx)
  if(!figures.length||figures.some(f=>f.type==='line'?f.attrs.coordinates.some(p=>!Number.isFinite(p.x)||!Number.isFinite(p.y)):!Number.isFinite(f.attrs.x)||!Number.isFinite(f.attrs.y)))invalid.push(name)
 }
 assert.deepEqual(invalid,[])
 assert.deepEqual(linearRegression([10,12,14,16]),{slope:2,intercept:10,sigma:0})
 assert.equal(Object.keys(TECHNICAL_DRAWINGS).length,64)
})
test('NYSE published 2026-28 core sessions: holidays, early closes, DST and out-of-range',()=>{
 const c=nyseCoreCalendar(),time=x=>Date.parse(x)
 assert.equal(sessionAt(c,time('2026-11-26T16:00:00Z')).status,'closed')
 assert.equal(sessionAt(c,time('2026-11-27T14:30:00Z')).status,'open')
 assert.equal(sessionAt(c,time('2026-11-27T18:00:00Z')).status,'closed')
 assert.equal(sessionAt(c,time('2026-03-06T14:30:00Z')).status,'open')
 assert.equal(sessionAt(c,time('2026-03-09T13:30:00Z')).status,'open')
 assert.equal(sessionAt(c,time('2026-03-09T13:29:00Z')).status,'closed')
 assert.equal(sessionAt(c,time('2028-07-03T17:00:00Z')).status,'closed')
 assert.equal(sessionAt(c,time('2025-12-31T16:00:00Z')).status,'unknown')
})
test('declared session aggregation does not fill missing minutes and accepts shortened last bucket',()=>{
 const c=validateCalendar({schema:'charts.session_calendar.v1',venue:'TEST',source:'synthetic',zone:'UTC',coverageStart:0,coverageEnd:20*minute,sessions:[{open:0,close:5*minute},{open:10*minute,close:15*minute}]},'TEST')
 const rows=[0,1,2,3,4,10,11,13,14].map(i=>r(i))
 const result=aggregateSessionMinutes({calendar:c,period:'1m',rows},3)
 assert.deepEqual(result.rows.map(x=>[x.timestamp,x.closeTime,x.volume]),[[0,3*minute-1,9],[3*minute,5*minute-1,6],[13*minute,15*minute-1,6]])
 assert.equal(result.excluded.length,1)
 const audit=calendarAudit(rows,c,minute);assert.equal(audit.closedGaps,1);assert.equal(audit.missing.length,1)
 assert.equal(audit.missing[0].start,12*minute)
})
test('cross-session within-window comparison only matches actual observed closes; immutable base survives window shift',()=>{
 const primary=[r(0,100),r(1,110),r(2,120),r(3,130)]
 const secondary=[{timestamp:minute/2,closeTime:minute+minute/2-1,close:50},{timestamp:3*minute,closeTime:3*minute+minute/2-1,close:60}]
 const matched=matchComparisonRows(primary,secondary,'within')
 assert.deepEqual(matched.map(x=>x?.close),[undefined,50,undefined,60])
 const a=compareSeries(primary,secondary,{alignment:'within'})
 assert.equal(a.anchor.timestamp,minute)
 const b=compareSeries(primary.slice(2),secondary,{alignment:'within',anchor:a.anchor.timestamp,anchorPrices:a.anchor})
 assert.equal(b.rows[1].value,a.anchor.primary*60/50);assert.deepEqual(b.rows[0],{})
})
test('projection history rolling window preserves initial seed and explicit correction/backfill revises history',()=>{
 const a=mergeProjectionHistory(null,[r(0),r(1),r(2)]),b=mergeProjectionHistory(a,[r(1),r(2),r(3)])
 assert.equal(b.revision,0);assert.deepEqual(b.rows,[r(0),r(1),r(2),r(3)])
 const c=mergeProjectionHistory(b,[r(1,999),r(2),r(3)])
 assert.equal(c.revision,1);assert.equal(c.change,'corrected input');assert.equal(c.previous.rows[1].close,r(1).close)
 const d=mergeProjectionHistory(mergeProjectionHistory(null,[r(2),r(3)]),[r(1),r(2)])
 assert.equal(d.change,'historical backfill');assert.deepEqual(d.rows,[r(1),r(2),r(3)])
})
test('historical segment hash validation and profile dedup do not assert continuity',async()=>{
 const a=await tradeSnapshot([trade(1),trade(2)],{start:1000,end:2500}),b=await tradeSnapshot([trade(2),trade(4)],{start:3000,end:4500})
 const items=await Promise.all([verifiedTradeSegment(a,'BTC'),verifiedTradeSegment(b,'BTC')])
 const c=combineObservedProfiles(items);assert.equal(c.trades.length,3);assert.equal(c.coverage.duplicateCount,1);assert.equal(c.coverage.gapMs,500);assert.equal(c.coverage.disconnect,true)
 await assert.rejects(()=>verifiedTradeSegment({...a,sha256:'0'.repeat(64)},'BTC'))
})
test('all event types and source variants: confirmed prefix stable, unique identities; tick counts conserved',()=>{
 const input=Array.from({length:2100},(_,i)=>trade(i+1,100+(i%30<15?i%30:30-i%30)))
 for(const count of [1,10,100,1000,37]){
  const rows=eventBars(input,{mode:'tick',count,tickSize:1})
  assert.equal(rows.reduce((s,r)=>s+r.count,0),input.length)
  assert.equal(rows.reduce((s,r)=>s+r.volume,0),input.length*2)
 }
 const candles=Array.from({length:20},(_,i)=>r(i,100+(i%8<4?i%8:8-i%8)*3))
 for(const mode of ['renko','range','kagi','pnf','linebreak'])for(const sourceMode of ['close','ohlc-hl','ohlc-lh']){
  const options={mode,coin:'BTC',interval:minute,sourceMode,box:1,tickSize:1,now:20*minute}
  const rows=candleEventBars(candles,options),prefix=candleEventBars(candles.slice(0,12),options).filter(x=>x.confirmed)
  assert.equal(new Set(rows.map(x=>x.id)).size,rows.length,mode+' '+sourceMode)
  assert.deepEqual(rows.filter(x=>x.confirmed).slice(0,prefix.length),prefix,mode+' '+sourceMode)
 }
})
test('Pine live input is opt-in, forming bar not passed to strategies',()=>{
 const base={name:'a',source:'//@version=6\nindicator("x")\nplot(close)',mode:'indicator',placement:'main',input:'raw',auto:true}
 assert.ok(validPineSetting(base));assert.equal(validPineSetting({...base,mode:'strategy'}),false)
 const rows=[r(0),r(1),r(2)]
 assert.equal(pineDataset(rows,{symbol:'BTC',interval:minute,now:2*minute+1}).count,2)
 const x=pineDataset(rows,{symbol:'BTC',interval:minute,now:2*minute+1,includeForming:true});assert.equal(x.count,3);assert.equal(x.forming,true)
})
test('Pine queue coalesces jobs and bounds concurrent workers',async()=>{
 const seen=[],releases=[];let active=0,max=0
 const queue=coalescingQueue(async job=>{seen.push(job);active++;max=Math.max(max,active);await new Promise(r=>releases.push(r));active--},{concurrency:2,delay:1})
 queue.push('a',1);queue.push('a',2);queue.push('b',3);queue.push('c',4)
 await new Promise(r=>setTimeout(r,15));assert.deepEqual(seen,[2,3]);assert.equal(max,2)
 releases.shift()();await new Promise(r=>setTimeout(r,15));assert.deepEqual(seen,[2,3,4])
 for(const r of releases)r()
})

import {heikinRows,rollingHeikinRows} from '../public/chart-types.mjs'
import {candleProjectionSnapshot} from '../public/supercharts-trades.mjs'
test('rolling HA window matches full causal prefix, gaps reset, raw prices remain available',()=>{
 const rows=Array.from({length:12},(_,i)=>r(i,100+i*i))
 const complete=heikinRows(rows,minute),before=heikinRows(rows.slice(0,10),minute)
 assert.deepEqual(rollingHeikinRows(rows.slice(3),minute,before),complete.slice(3))
 assert.deepEqual(rollingHeikinRows([rows[11]],minute,before),heikinRows([rows[11]],minute))
 assert.equal(rollingHeikinRows(rows.slice(3),minute,before,true)[0].rawCandle.close,rows[3].close)
})
test('projection overflow counts distinct newly omitted candles, not repeated input',()=>{
 let a=mergeProjectionHistory(null,[r(0),r(1)],{limit:2})
 a=mergeProjectionHistory(a,[r(1),r(2)],{limit:2});assert.equal(a.overflow,1)
 a=mergeProjectionHistory(a,[r(1),r(2)],{limit:2});assert.equal(a.overflow,1)
 a=mergeProjectionHistory(a,[r(2),r(3)],{limit:2});assert.equal(a.overflow,2)
 assert.deepEqual(a.rows,[r(0),r(1)])
})
test('candle projection hash binds explicit source revision and old snapshots remain compatible',async()=>{
 const options={coin:'BTC',interval:minute,spec:{type:'renko',scale:'normal',side:'right',reverse:false,event:{sourceMode:'close'}},capturedAt:2*minute}
 const a=await candleProjectionSnapshot([r(0),r(1)],options)
 const b=await candleProjectionSnapshot([r(0),r(1)],{...options,revisionInfo:{revision:1,projectionAnchor:'revision-1'}})
 assert.notEqual(a.sha256,b.sha256)
 assert.equal((await candleProjectionSnapshot(a.rows,a)).sha256,a.sha256)
 assert.equal((await candleProjectionSnapshot(b.rows,b)).sha256,b.sha256)
})

import {rotateObserved} from '../public/supercharts-trades.mjs'
test('trade capacity rollover retains old immutable segment and accepts subsequent live events',()=>{
 const old={trades:[trade(1),trade(2),trade(3)],late:0,conflicts:0,overflow:0}
 const a=rotateObserved(old,[trade(3),trade(4),trade(5)],3)
 assert.deepEqual(a.completed.trades,old.trades);assert.deepEqual(a.current.trades,[trade(4),trade(5)])
 assert.deepEqual(rotateObserved(a.current,[trade(6)],3).current.trades,[trade(4),trade(5),trade(6)])
})
test('projection capacity rollover explicitly archives the previous confirmed window',()=>{
 const old=mergeProjectionHistory(null,[r(0),r(1),r(2),r(3)],{limit:4})
 const a=mergeProjectionHistory(old,[r(1),r(2),r(3),r(4)],{limit:4,rollover:true})
 assert.equal(a.revision,1);assert.equal(a.change,'capacity rollover');assert.deepEqual(a.previous.rows,old.rows);assert.deepEqual(a.rows,[r(2),r(3),r(4)])
 const b=mergeProjectionHistory(a,[r(1),r(2),r(3),r(4)],{limit:4,rollover:true});assert.equal(b.revision,1);assert.deepEqual(b.rows,a.rows)
})
