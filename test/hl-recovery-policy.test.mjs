import test from 'node:test'
import assert from 'node:assert/strict'
import {automaticCapacityDue,degradedRecoveryPanes,recoveryStart} from '../public/hl-recovery-policy.mjs'
test('16 desktop panes poll only the active capacity, keeping mobile sheet and active startup checks',()=>{
 const ready={visible:true,ready:true,elapsed:5000}
 assert.equal(Array.from({length:16},(_,i)=>automaticCapacityDue({...ready,active:i===3})).filter(Boolean).length,1)
 assert.equal(automaticCapacityDue({...ready,opened:true,active:false}),true)
 assert.equal(automaticCapacityDue({...ready,visible:false,opened:true}),false)
 assert.equal(automaticCapacityDue({visible:true,active:true,ready:false,elapsed:2499}),false)
 assert.equal(automaticCapacityDue({visible:true,active:true,ready:false,elapsed:2500}),true)
})
test('degraded 16-pane recovery keeps active every tick, covers all panes once per four ticks',()=>{
 const all=[]
 for(let i=0;i<4;i++){const batch=degradedRecoveryPanes(16,5,i);assert.equal(batch[0],5);assert.ok(batch.length<=5);all.push(...batch)}
 assert.equal(all.filter(i=>i===5).length,4)
 for(let i=0;i<16;i++)if(i!==5)assert.equal(all.filter(j=>i===j).length,1)
 assert.deepEqual(degradedRecoveryPanes(1,0,0),[0])
})
test('recovery tail uses only verified recent contiguous rows without sacrificing depth or archive',()=>{
 const feed={rows:[{timestamp:100000}],gaps:[],requestedDepth:500}
 assert.equal(recoveryStart(feed,500,1000,110000),100000)
 assert.equal(recoveryStart(feed,501,1000,110000),null)
 assert.equal(recoveryStart({...feed,gaps:[{}]},500,1000,110000),null)
 assert.equal(recoveryStart({...feed,archiveDepth:1000},500,1000,110000),null)
 assert.equal(recoveryStart(feed,500,1000,6000000),null)
})
