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
