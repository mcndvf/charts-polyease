import test from 'node:test'
import assert from 'node:assert/strict'
import {selectCurrentOpportunity,positionSnapshotEmpty} from '../public/wallet-research/current-opportunities.mjs'
import {followPlan} from '../public/leader-chart.mjs'
const now=Date.now(),at=new Date(now).toISOString()
const p={coin:'BTC',size:1,entry:100,notional:90,leverage:3,venue_equity:500,liquidation:50}
const profile=(positions,stamp=at)=>({positions:{captured_at:stamp,data:{positions,failed:[]}}})
test('default current discovery retains missing, stale, empty and negative-return wallets',()=>{
 for(const data of [undefined,{},profile([]),profile([p],new Date(now-3*3600000).toISOString()),{...profile([p]),portfolio:{data:{month:{pnl:[[1,0],[2,-100]]}}}}])assert.equal(selectCurrentOpportunity(data,{},now).visible,true)
})
test('price advantage uses signed entry deviation; optional filters apply to same position',()=>{
 const short={...p,coin:'ETH',size:-1,notional:110,leverage:10,protection:{status:'ready',captured_at:at,sl:true}}
 const x=selectCurrentOpportunity(profile([p,short]),{advantage:'1'},now)
 assert.ok(x.matches.every(p=>p.advantage>0));assert.equal(x.matches.length,2)
 assert.equal(selectCurrentOpportunity(profile([p,short]),{leverage:'3',stop:'1'},now).visible,false)
 assert.equal(selectCurrentOpportunity(profile([p,short]),{leverage:'10',stop:'1'},now).matches[0].coin,'ETH')
})
test('unknown or stale protection is not represented as absence, nor required by default',()=>{
 const x=selectCurrentOpportunity(profile([p]),{},now)
 assert.equal(x.positions[0].protectionKnown,false)
 assert.equal(x.visible,true)
 assert.equal(selectCurrentOpportunity(profile([p]),{stop:'1'},now).visible,false)
 assert.equal(selectCurrentOpportunity(profile([p],new Date(now-3*3600000).toISOString()),{active:'1'},now).visible,false)
})
test('fixed amount follow uses current position, not historical returns or portfolio performance',()=>{
 const p=followPlan({leader:{state:'short',positions:[{entryPx:100}],ratio:null,equityAt:null},mine:{size:0,equity:null,orders:[]},settings:{mode:'fixed',fixed:50},mark:90})
 assert.equal(p.action,'open');assert.equal(p.late,true);assert.equal(p.mode,'market')
 const resting=followPlan({leader:{state:'short',positions:[{entryPx:100}],ratio:null,equityAt:null},mine:{size:0,equity:null,orders:[]},settings:{mode:'fixed',fixed:50},mark:90,entry:'leader'})
 assert.equal(resting.mode,'limit');assert.equal(resting.price,100)
})

test('only fresh complete venue coverage can confirm an empty wallet',()=>{
 const full=profile([]);Object.assign(full.positions.data,{checked:['main','xyz'],coverage_complete:true})
 assert.equal(positionSnapshotEmpty(full,now),true)
 assert.equal(positionSnapshotEmpty(profile([]),now),false)
 assert.equal(positionSnapshotEmpty({...full,positions:{...full.positions,captured_at:new Date(now-3*3600000).toISOString()}},now),false)
 for(const data of [{...full.positions.data,failed:['xyz']},{...full.positions.data,coverage_complete:false},{...full.positions.data,positions:[p]}]){
  assert.equal(positionSnapshotEmpty({positions:{captured_at:at,data}},now),false)
 }
 assert.equal(selectCurrentOpportunity(profile([]),{},now).partial,true)
 assert.equal(selectCurrentOpportunity(full,{},now).partial,false)
})
