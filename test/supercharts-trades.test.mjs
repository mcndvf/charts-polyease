import test from 'node:test'
import assert from 'node:assert/strict'
import {appendObserved,canonicalTrades,eventBars,eventRef,observedProfiles,tradeSnapshot} from '../public/supercharts-trades.mjs'
const t=(tid,price,side='B',size=1,time=1000)=>({coin:'BTC',time,tid,price,size,side})
test('canonical event ordering, deduplication and late/collision handling',async()=>{
 const a=t(1,100),b=t(2,101)
 assert.deepEqual(canonicalTrades([b,a,a]),[a,b])
 assert.throws(()=>canonicalTrades([a,{...a,price:99}]))
 const segment=appendObserved({trades:[b]},[a,b,t(3,102)])
 assert.equal(segment.late,1);assert.deepEqual(segment.trades,[b,t(3,102)])
 assert.equal((await tradeSnapshot([b,a])).sha256,(await tradeSnapshot([a,b,a])).sha256)
})
test('tick bars use actual trade count, volume and stable identity',()=>{
 const trades=[t(1,10,'B',2),t(2,12,'A',3),t(3,9,null,4),t(4,11)]
 const a=eventBars(trades.slice(0,3),{count:2}),b=eventBars(trades,{count:2})
 assert.deepEqual([a[0].open,a[0].high,a[0].low,a[0].close,a[0].volume,a[0].confirmed],[10,12,10,12,5,true])
 assert.equal(a[1].confirmed,false);assert.deepEqual(a[0],b[0]);assert.equal(a[1].id,b[1].id);assert.equal(b[1].volume,5)
})
test('Renko same millisecond multi-bricks and two-box reversal',()=>{
 const trades=[t(1,100),t(2,106),t(3,103),t(4,100)]
 const spec={mode:'renko',box:2,tickSize:1}
 const a=eventBars(trades.slice(0,2),spec).filter(x=>x.confirmed),b=eventBars(trades,spec).filter(x=>x.confirmed)
 assert.deepEqual(a.map(x=>[x.open,x.close]),[[100,102],[102,104],[104,106]])
 assert.deepEqual(b.map(x=>[x.open,x.close]),[[100,102],[102,104],[104,106],[104,102],[102,100]])
 assert.deepEqual(b.slice(0,3),a);assert.equal(new Set(b.map(x=>x.id)).size,b.length);assert.ok(b.every(x=>x.timestamp===1000))
 assert.ok(b[0].sourceRefs.includes(eventRef(trades[1])))
})
test('range boundaries, line break reversal and provisional columns',()=>{
 const range=eventBars([t(1,100),t(2,106)],{mode:'range',box:2,tickSize:1})
 assert.deepEqual(range.filter(x=>x.confirmed).map(x=>[x.open,x.close]),[[100,102],[102,104],[104,106]])
 const lines=eventBars([t(1,10),t(2,12),t(3,14),t(4,13),t(5,9)],{mode:'linebreak',lineCount:2})
 assert.deepEqual(lines.filter(x=>x.confirmed).map(x=>x.close),[12,14,9])
 for(const mode of ['kagi','pnf']){
  const bars=eventBars([t(1,100),t(2,106),t(3,98)],{mode,box:2,tickSize:1,reversal:3})
  assert.equal(bars.length,2);assert.equal(bars[0].confirmed,true);assert.equal(bars[1].confirmed,false);assert.equal(bars[1].direction,-1)
 }
})
test('Footprint unknown Delta, distinct TPO counts, session volume and source references',()=>{
 const trades=[t(1,100,'B',3,1000),t(2,100,'A',1,2000),t(3,101,null,2,3000),t(4,100,'B',4,61000),t(5,101,'A',1,121000)]
 const sessions=observedProfiles(trades,{width:1,frameMs:60000,subperiodMs:60000,sessionMs:180000})
 const s=sessions[0],a=s.levels[0],b=s.levels[1]
 assert.deepEqual([a.volume,a.buy,a.sell,a.unknown,a.tpo,a.delta],[8,7,1,0,2,6])
 assert.deepEqual([b.volume,b.unknown,b.tpo,b.delta],[3,2,2,null])
 assert.equal(s.frames[0].volume,6);assert.equal(s.frames[0].knownDelta,2);assert.equal(s.frames[0].delta,null);assert.equal(s.frames.at(-1).cvd,null)
 assert.equal(s.volumeArea.poc,100);assert.equal(s.volumeArea.total,11);assert.equal(s.tpoArea.total,4);assert.deepEqual(s.initialBalance,{low:100,high:101})
 assert.equal(s.frames[0].levels[1].sourceRefs[0],eventRef(trades[2]))
})
import {adaptiveEventBox,adaptiveEventBars} from '../public/supercharts-trades.mjs'
test('receipt times preserve earliest observed duplicate without falsely conflicting',()=>{
 const a={...t(1,100),receivedAt:1001},b={...a,receivedAt:1005}
 assert.deepEqual(canonicalTrades([b,a]),[a])
 const s=appendObserved({trades:[a]},[b])
 assert.equal(s.conflicts,0);assert.deepEqual(s.trades,[a])
})
test('percent box freezes from first observed price and confirmed prefix stays stable',()=>{
 const input=[t(1,100),t(2,104),t(3,108),t(4,100)]
 const opts={mode:'renko',boxMethod:'percent',boxPercent:2,tickSize:1}
 const a=adaptiveEventBars(input.slice(0,3),opts),b=adaptiveEventBars(input,opts)
 assert.equal(a[0].boxSize,2)
 assert.deepEqual(b.filter(r=>r.confirmed).slice(0,a.filter(r=>r.confirmed).length),a.filter(r=>r.confirmed))
})
test('ATR adaptive warm-up ignores forming bucket, missing periods reset, later input does not rebase',()=>{
 const trades=[t(1,100,'B',1,1000),t(2,105,'B',1,61000),t(3,110,'B',1,121000),t(4,120,'B',1,181000),t(5,130,'B',1,241000)]
 const opts={mode:'renko',boxMethod:'atr',atrPeriod:2,atrFrameMinutes:1,tickSize:1}
 assert.equal(adaptiveEventBox(trades.slice(0,3),opts),null)
 const a=adaptiveEventBox(trades,opts)
 assert.equal(a.box,5);assert.equal(a.anchor.cutoff,180000);assert.deepEqual(a.trades,trades.slice(3))
 assert.equal(adaptiveEventBox([...trades,t(6,140,'B',1,301000)],opts).box,5)
 assert.equal(adaptiveEventBox([trades[0],...trades.slice(2,4)],opts),null)
})
import {sessionWindow} from '../public/profile-session.mjs'
import {observedKey,DEFAULT_EVENT,validEventSettings} from '../public/observed-view.mjs'
test('New York civil sessions use actual 23h spring and 25h autumn DST days',()=>{
 const spring=sessionWindow(Date.parse('2026-03-08T12:00Z'),{zone:'America/New_York'})
 assert.equal(new Date(spring.start).toISOString(),'2026-03-08T05:00:00.000Z')
 assert.equal(spring.end-spring.start,23*3600000)
 const autumn=sessionWindow(Date.parse('2026-11-01T12:00Z'),{zone:'America/New_York'})
 assert.equal(autumn.end-autumn.start,25*3600000)
 const split=sessionWindow(Date.parse('2026-03-08T18:00Z'),{zone:'America/New_York',splitMinutes:720})
 assert.equal(new Date(split.start).toISOString(),'2026-03-08T16:00:00.000Z')
 assert.equal(split.end,spring.end)
})
test('profiles split and merge without creating missing prices or changing observed volume',()=>{
 const start=Date.parse('2026-03-08T05:00Z'),rows=[t(1,100,'B',2,start+1000),t(2,101,'A',3,start+12*3600000),t(3,102,'B',4,start+22*3600000)]
 const settings={width:1,frameMs:3600000,subperiodMs:3600000,sessionZone:'America/New_York'}
 const whole=observedProfiles(rows,settings)
 const split=observedProfiles(rows,{...settings,sessionSplitMinutes:720})
 assert.equal(whole.length,1);assert.equal(split.length,2)
 assert.equal(whole[0].volumeArea.total,9);assert.equal(split.reduce((n,r)=>n+r.volumeArea.total,0),9)
 assert.equal(whole[0].end-whole[0].timestamp,23*3600000)
})
test('new default event parameters preserve legacy drawing keys',()=>{
 const spec={type:'renko'},legacy={count:100,box:1,tickSize:.00000001,reversal:3,lineCount:3,width:1,subperiodMinutes:30,sessionOffsetMinutes:0,valueArea:70,imbalanceRatio:3,stackedCount:3}
 assert.equal(observedKey('BTC',spec),JSON.stringify(['BTC','renko',legacy]))
 assert.notEqual(observedKey('BTC',{...spec,event:{boxMethod:'percent'}}),observedKey('BTC',spec))
 assert.ok(validEventSettings(DEFAULT_EVENT))
})
import {evidenceSnapshot,verifySnapshotEvidence} from '../public/supercharts-trades.mjs'
test('snapshot evidence binds transform settings, selected result and interval',async()=>{
 const raw=await tradeSnapshot([t(1,100),t(2,102)])
 const file=await evidenceSnapshot(raw,{type:'renko',event:{box:1}},60000,{close:102})
 assert.equal(await verifySnapshotEvidence(file,raw),true)
 assert.equal(await verifySnapshotEvidence(raw,raw),false)
 await assert.rejects(()=>verifySnapshotEvidence({...file,selected:{close:999}},raw))
 await assert.rejects(()=>verifySnapshotEvidence({...file,interval:300000},raw))
})
import {observedSeries,verifyObservedSelection,ObservedView} from '../public/observed-view.mjs'
test('selected structure can be recalculated; drawing anchors cannot silently migrate to another segment',()=>{
 const trades=[t(1,100),t(2,104)],spec={type:'renko',event:{box:2,tickSize:1}}
 const rows=observedSeries(trades,spec,60000)
 assert.ok(verifyObservedSelection(trades,spec,60000,rows[0]))
 assert.throws(()=>verifyObservedSelection(trades,spec,60000,{...rows[0],close:999}))
 assert.equal(ObservedView.prototype.overlayPoint.call({segmentAnchor:'new',rows}, {eventId:rows[0].id,segmentAnchor:'old',value:100}),null)
})
import {candleEventBars,candleProjectionSnapshot,fixedRangeVolumeProfile} from '../public/supercharts-trades.mjs'
test('candle projection uses candle stage identity, no fictional trade IDs or forming input',async()=>{
 const r=(i,open,high,low,close)=>({timestamp:i*60000,closeTime:(i+1)*60000-1,open,high,low,close,volume:10})
 const rows=[r(0,100,104,98,102),r(1,102,108,96,106),r(2,106,112,104,110)]
 const base={coin:'BTC',interval:60000,mode:'renko',box:2,tickSize:1,now:180000}
 const close=candleEventBars(rows,{...base,sourceMode:'close'})
 assert.deepEqual(close.filter(x=>x.confirmed).map(x=>x.close),[104,106,108,110])
 const hl=candleEventBars(rows,{...base,sourceMode:'ohlc-hl'})
 const lh=candleEventBars(rows,{...base,sourceMode:'ohlc-lh'})
 assert.notDeepEqual(hl,lh)
 assert.ok(hl.every(x=>x.projection&&x.sourceRefs.every(ref=>JSON.parse(ref)[0]==='candle')))
 assert.ok(hl.every(x=>JSON.parse(x.id)[1]==='candle'))
 assert.equal(new Set(hl.map(x=>x.id)).size,hl.length)
 const prefix=candleEventBars(rows,{...base,sourceMode:'close',now:120000}).filter(r=>r.confirmed)
 assert.deepEqual(close.filter(r=>r.confirmed).slice(0,prefix.length),prefix)
 const split=candleEventBars([rows[0],rows[2]],{...base,sourceMode:'close'})
 assert.equal(split.filter(r=>r.confirmed).length,0)
 const snap=await candleProjectionSnapshot(rows,{coin:'BTC',interval:60000,spec:{type:'renko'},capturedAt:180000,selected:close[0]})
 assert.equal((await candleProjectionSnapshot(rows,snap)).sha256,snap.sha256)
})
test('fixed range profile counts only true selected trades, direction and volume conserved',()=>{
 const trades=[t(1,100,'B',2,1000),t(2,100,'A',3,2000),t(3,101,null,5,3000),t(4,102,'B',7,4000)]
 const a=fixedRangeVolumeProfile(trades,{start:2000,end:3000,width:1})
 assert.equal(a.tradeCount,2);assert.equal(a.volumeArea.total,8);assert.equal(a.volumeArea.poc,101)
 assert.equal(a.levels[1].unknown,5);assert.equal(a.levels[1].delta,null)
 assert.equal(fixedRangeVolumeProfile(trades,{start:5000,end:6000}).tradeCount,0)
})

// Hand-calculated endpoints, not a comparison against another call to the
// transformation implementation. Projection stages are not trade facts.
test('event chart numeric endpoint matrix for trade and completed close projection',()=>{
 const path=[100,106,103,98,104,110]
 const trades=path.map((price,i)=>t(i+1,price,'B',1,i*60000))
 const candles=path.map((price,i)=>({timestamp:i*60000,closeTime:(i+1)*60000-1,open:price,high:price,low:price,close:price,volume:1}))
 const expected={
  renko:[[100,102],[102,104],[104,106],[104,102],[102,100],[100,98],[100,102],[102,104],[104,106],[106,108],[108,110]],
  range:[[100,102],[102,104],[104,106],[106,104],[104,102],[102,100],[100,98],[98,100],[100,102],[102,104],[104,106],[106,108],[108,110]],
  kagi:[[100,106],[106,98]],
  pnf:[[100,106],[104,98]],
  linebreak:[[100,106],[106,98],[98,110]]
 }
 for(const [mode,values] of Object.entries(expected)){
  const options={mode,box:2,tickSize:1,reversal:3,lineCount:2}
  const pairs=rows=>rows.filter(x=>x.confirmed).map(x=>[x.open,x.close])
  assert.deepEqual(pairs(eventBars(trades,options)),values,mode+' trades')
  assert.deepEqual(pairs(candleEventBars(candles,{...options,coin:'BTC',interval:60000,now:360000,sourceMode:'close'})),values,mode+' close')
 }
})

test('empty price bins do not prove zero opposing trades; legacy evidence remains reproducible',async()=>{
 const {PROFILE_VERSION,LEGACY_PROFILE_VERSION}=await import('../public/supercharts-trades.mjs')
 const rows=[t(1,100,'B',2),t(2,102,'B',5)]
 const opts={width:1,frameMs:60000,subperiodMs:60000}
 const current=observedProfiles(rows,opts)[0],old=observedProfiles(rows,{...opts,legacyImbalance:true})[0]
 assert.equal(current.frames[0].levels[2].buyImbalance,null)
 assert.equal(old.frames[0].levels[2].buyImbalance,true)
 assert.equal(current.algorithmVersion,PROFILE_VERSION)
 assert.equal(old.algorithmVersion,LEGACY_PROFILE_VERSION)
 const both=observedProfiles([t(1,100,'B'),t(2,101,'B',5)],opts)[0]
 assert.equal(both.frames[0].levels[1].buyImbalance,true)
 const spec={type:'footprint',event:{width:1}}
 const legacy=observedSeries(rows,spec,60000,{legacyImbalance:true})[0]
 assert.ok(verifyObservedSelection(rows,spec,60000,legacy))
 const snapshot=await tradeSnapshot(rows,{},LEGACY_PROFILE_VERSION)
 const {verifiedTradeSegment}=await import('../public/local-trade-history.mjs')
 assert.equal((await verifiedTradeSegment(snapshot,'BTC')).id,snapshot.sha256)
})
