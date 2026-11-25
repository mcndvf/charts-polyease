import test from 'node:test'
import assert from 'node:assert/strict'
import {prependObservedHistory,repairObservedHistory,containingIndex} from '../public/market.mjs'
const bar=(timestamp,close=1)=>({timestamp,close})
test('older page cannot overwrite existing observations, duplicates sorted, gaps stay visible',()=>{
 const current=[bar(300),bar(500)]
 assert.deepEqual(prependObservedHistory(current,[bar(200),bar(100),bar(200),bar(300,99),bar(400)]),[bar(100),bar(200),...current])
 assert.equal(containingIndex(current,400,100),-1)
 assert.deepEqual(prependObservedHistory(current,[bar(100),bar(200)],3),[bar(200),...current])
})
test('expanded history survives repair and live revisions with explicit bound',()=>{
 const current=Array.from({length:1000},(_,i)=>bar(i))
 const result=repairObservedHistory(current,[bar(999,2)],[bar(999,3),bar(1000)],5000)
 assert.equal(result.length,1001);assert.equal(result[999].close,3)
 assert.equal(repairObservedHistory(current,[],[]).length,600)
 assert.throws(()=>repairObservedHistory(current,[],[],5001))
})
import {sameSyncGroup,validWorkspace,workspaceJSON} from '../public/workspace.mjs'
test('legacy A group, explicit independent pane and group persistence',()=>{
 const pane={coin:'BTC',period:'1h',indicators:[],drawingsByMarket:{}}
 const groupB={...pane,syncGroup:'B'}, independent={...pane,syncGroup:'none'}
 assert.equal(sameSyncGroup(pane,{...pane,syncGroup:'A'}),true)
 assert.equal(sameSyncGroup(pane,groupB),false)
 assert.equal(sameSyncGroup(groupB,groupB),true)
 assert.equal(sameSyncGroup(independent,independent),false)
 const layout={layout:4,theme:'dark',watch:[],syncSymbol:true,syncPeriod:false,panes:[pane,groupB,independent,pane]}
 assert.equal(validWorkspace(layout),true)
 assert.deepEqual(JSON.parse(workspaceJSON(layout)),layout)
 assert.equal(validWorkspace({...layout,panes:[pane,groupB,{...pane,syncGroup:'invalid'},pane]}),false)
})
