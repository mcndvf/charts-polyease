import test from 'node:test'
import assert from 'node:assert/strict'
import {mobileLayout,previewCandles} from '../public/mobile-multilayout.mjs'
test('phone default geometry uses portrait vertical dual, landscape horizontal dual, main plus auxiliary and scrollable overview',()=>{
 assert.deepEqual(mobileLayout(2),{view:'fit',overview:true,columns:1,rows:2,scroll:false,main:false,dual:false})
 assert.deepEqual(mobileLayout(2,'auto',true),{view:'fit',overview:false,columns:2,rows:1,scroll:false,main:false,dual:true})
 assert.equal(mobileLayout(3,'auto',true).columns,3)
 assert.equal(mobileLayout(3,'auto',true).main,false)
 assert.equal(mobileLayout(6,'auto',true).rows,2)
 assert.equal(mobileLayout(8,'auto',true).scroll,false)
 assert.equal(mobileLayout(16,'auto',true).columns,4)
 assert.equal(mobileLayout(16,'auto',true).scroll,true)
 assert.equal(mobileLayout(3).main,true)
 assert.equal(mobileLayout(4).rows,2)
 assert.equal(mobileLayout(16).scroll,true)
 for(const mode of ['scroll','tabs','custom']){assert.equal(mobileLayout(4,mode).view,mode);assert.equal(mobileLayout(4,mode).overview,false)}
 assert.equal(mobileLayout(1,'tabs').view,'fit')
})
test('overview uses finite actual OHLC; empty and flat series stay valid',()=>{
 assert.deepEqual(previewCandles([{open:NaN,high:2,low:1,close:1}]),[])
 const a=previewCandles([{open:1,high:3,low:1,close:2},{open:2,high:2,low:1,close:1}])
 assert.equal(a.length,2);assert.equal(a[0].up,true);assert.equal(a[1].up,false);assert.ok(a[0].high<a[0].low)
 assert.ok(Object.values(previewCandles([{open:2,high:2,low:2,close:2}])[0]).every(v=>typeof v==='boolean'||Number.isFinite(v)))
})

test('mobile background recovery defers only hidden ordinary nonactive panes, never visible previews or complex indicators',async()=>{
 const {deferMobileRecovery,displayedWorkspacePanes}=await import('../public/mobile-multilayout.mjs')
 const base={mobile:true,hidden:true,active:false,ordinary:true,background:true}
 assert.equal(deferMobileRecovery(base),true)
 for(const delta of [{mobile:false},{hidden:false},{active:true},{ordinary:false},{background:false}])assert.equal(deferMobileRecovery({...base,...delta}),false)
 const panes=Array.from({length:16},(_,i)=>({coin:'coin'+i}))
 assert.equal(displayedWorkspacePanes(panes,1).length,1)
 assert.equal(displayedWorkspacePanes(panes,4).length,4)
 assert.equal(displayedWorkspacePanes(panes,16).length,16)
 assert.equal(panes.length,16)
 const ordinary=Array.from({length:16},(_,i)=>({...base,hidden:i!==0,active:i===0}))
 assert.equal(ordinary.filter(x=>!deferMobileRecovery(x)).length,1)
})

test('mobile cold hidden ordinary chart tabs wait until selected; visible and complex charts stay eager',async()=>{
 const {deferMobileInitialHistory}=await import('../public/mobile-multilayout.mjs');const base={mobile:true,hidden:true,active:false,ordinary:true,hasHistory:false};assert.equal(deferMobileInitialHistory(base),true);for(const delta of [{mobile:false},{hidden:false},{active:true},{ordinary:false},{hasHistory:true}])assert.equal(deferMobileInitialHistory({...base,...delta}),false)
 const panes=Array.from({length:16},(_,i)=>({...base,hidden:i!==0,active:i===0}));assert.equal(panes.filter(p=>!deferMobileInitialHistory(p)).length,1)
})
