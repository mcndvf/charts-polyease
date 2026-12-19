import test from 'node:test'
import assert from 'node:assert/strict'
import {runResinHistory} from '../services/pine/resin-runner.bundle.mjs'
const rows=Array.from({length:30},(_,i)=>({timestamp:1700000000000+i*3600000,open:100+i,high:104+i,low:99+i,close:100+i+(i%3),volume:10}))
const dataset=JSON.stringify({datasetId:'alert-na',source:'fixture',symbol:'BTC',timeframe:'60',rows})
const run=body=>runResinHistory({source:'//@version=6\nindicator("A", overlay=true)\n'+body+'\nplot(close)',dataset,mode:'resin-history',tickSize:0.01})
test('Resin historical alert treats an na message as empty text and an na frequency as the default',async()=>{
 const r=await run('var string m = na\nif bar_index % 3 == 1\n    m := "up"\nalert(m)')
 assert.equal(r.execution,'passed',r.error)
 assert.equal(r.alertReplay.events.length,30)
 assert.equal(r.alertReplay.events[0].message,'')
 assert.equal(r.alertReplay.events[1].message,'up')
 const f=await run('string f = na\nalert("x", f)')
 assert.equal(f.execution,'passed',f.error)
 assert.ok(f.alertReplay.events.every(e=>e.frequency==='freq_once_per_bar'))
 const bad=await run('alert("x", "all")')
 assert.equal(bad.execution,'not run');assert.equal(bad.error,'Invalid alert message or frequency')
})
