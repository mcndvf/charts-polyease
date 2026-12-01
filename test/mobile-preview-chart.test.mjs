import test from 'node:test'
import assert from 'node:assert/strict'
import {mobilePreviewGeometry,mobilePreviewEntries,mobilePreviewCountdown} from '../public/mobile-preview-chart.mjs'
const t=Date.UTC(2026,11,1),hour=3600000
const row=i=>({timestamp:t+i*hour,open:100+i,high:103+i,low:98+i,close:102+i,volume:10+i})
const data=Array.from({length:100},(_,i)=>row(i))
test('mobile preview draws actual recent OHLCV, readable range and density by viewport and window count',()=>{
 const two=mobilePreviewGeometry(data,378,248,2,58)
 assert.equal(two.data.length,60);assert.equal(two.data.at(-1),data.at(-1));assert.equal(two.volume,true);assert.equal(two.volumeMax,109)
 assert.ok(two.y(two.max)<two.y(two.min));assert.ok(two.ticks.length>=2);assert.ok(two.priceBottom<two.bottom)
 const four=mobilePreviewGeometry(data,178,130,4,42),sixteen=mobilePreviewGeometry(data,114,98,16,36)
 assert.ok(four.data.length<two.data.length);assert.ok(sixteen.data.length<four.data.length)
 assert.equal(four.volume,false);assert.equal(sixteen.volume,false);assert.ok(sixteen.plot<114)
})
test('flat, tiny, missing-volume and invalid candles do not create fake prices or volume',()=>{
 const flat=mobilePreviewGeometry([{...row(0),open:0.000000001,high:0.000000001,low:0.000000001,close:0.000000001,volume:0}],350,220,2)
 assert.ok(flat.max>flat.min);assert.ok(Number.isFinite(flat.y(1e-9)));assert.equal(flat.volume,true);assert.equal(flat.volumeMax,0)
 assert.equal(mobilePreviewGeometry([{...row(0),volume:undefined}],350,220,2).volume,false)
 assert.equal(mobilePreviewGeometry([{...row(0),high:NaN}],350,220,2),null)
 assert.equal(mobilePreviewGeometry([],350,220,2),null)
 assert.equal(mobilePreviewGeometry(data,35,25,2),null)
})
test('weighted entry separates opposite sides and suppresses incomplete entry data',()=>{
 assert.deepEqual(mobilePreviewEntries([{size:1,entryPx:100},{size:3,entryPx:120},{size:-2,entryPx:150}]),[{side:'L',price:115},{side:'S',price:150}])
 assert.deepEqual(mobilePreviewEntries([{size:1,entryPx:100},{size:3,entryPx:null},{size:-2,entryPx:150}]),[{side:'S',price:150}])
})
test('countdown uses actual close boundary and hides stale/invalid candles',()=>{
 assert.equal(mobilePreviewCountdown({...row(0),closeTime:t+hour-1},hour,t+hour-65000),'01:05')
 assert.equal(mobilePreviewCountdown(row(0),hour,t+hour),'')
 assert.equal(mobilePreviewCountdown(row(0),hour,t-hour),'')
 assert.equal(mobilePreviewCountdown(null,hour,t),'')
})
