import test from 'node:test'
import assert from 'node:assert/strict'
import {coreWorkspace,workspaceJSON,validWorkspace,positionTagLocation,storePositionTagLocation,subplotKey,subplotHeight,storeSubplotHeight,writeWalletLayout,readWalletLayout,applyWalletLayout} from '../public/workspace.mjs'
const pane=(coin='BTC')=>({coin,period:'1h',indicators:[{name:'VOL'},{name:'RSI',calcParams:[7]},{name:'RSI',calcParams:[14]}],drawingsByMarket:{}})
const workspace=()=>({layout:2,watch:['BTC','ETH'],panes:[pane(),pane()],theme:'dark',syncSymbol:false,syncPeriod:false})
const A='0x'+'a'.repeat(40),B='0x'+'b'.repeat(40)
test('position locations remain distinct by chart pane and market, and survive named/cloud/wallet layouts',()=>{
 const w=workspace();const a=w.panes[0],b=w.panes[1]
 assert.ok(storePositionTagLocation(a,{x:.2,y:.7}));assert.ok(storePositionTagLocation(b,{x:.8,y:.3}))
 a.coin='ETH';assert.equal(positionTagLocation(a),null);storePositionTagLocation(a,{x:.4,y:.5});a.coin='BTC';assert.deepEqual(positionTagLocation(a),{coin:'BTC',x:.2,y:.7})
 const core=coreWorkspace(w),round=JSON.parse(workspaceJSON({...w,savedLayouts:[{name:'A',value:core}]}));assert.deepEqual(round.savedLayouts[0].value,core)
 const rows=new Map(),storage={getItem:k=>rows.get(k)??null,setItem:(k,v)=>rows.set(k,v)};writeWalletLayout(storage,A,w);storePositionTagLocation(a,{x:.1,y:.1});writeWalletLayout(storage,B,w);applyWalletLayout(w,readWalletLayout(storage,A));assert.deepEqual(positionTagLocation(w.panes[0]),{coin:'BTC',x:.2,y:.7});assert.deepEqual(positionTagLocation(w.panes[1]),{coin:'BTC',x:.8,y:.3});assert.equal(readWalletLayout(storage,B).panes[0].positionTagLocations.at(-1).x,.1)
})
test('subplot dimensions survive native and Pine saved layouts without changing their execution settings',()=>{
 const w=workspace(),p=w.panes[0];p.pine=[{name:'My Pine',source:'//@version=6\nindicator("P")\nplot(close)',mode:'indicator',placement:'separate',input:'raw'}]
 const keys=p.indicators.map(s=>subplotKey(p,s));assert.equal(new Set(keys).size,3);keys.forEach((k,i)=>storeSubplotHeight(p,k,123+i*20));storeSubplotHeight(p,subplotKey(p,p.pine[0],'pine'),161)
 const saved=JSON.parse(workspaceJSON(w));assert.deepEqual(saved.panes[0].pine,p.pine);assert.deepEqual(keys.map(k=>subplotHeight(saved.panes[0],k)),[123,143,163]);assert.equal(subplotHeight(saved.panes[0],'pine:My Pine'),161)
 assert.equal(validWorkspace(workspace()),true)
})
test('invalid or duplicate coordinates and dimensions rejected by shared workspace schema',()=>{
 const w=workspace(),p=w.panes[0];for(const v of [[{coin:'BTC',x:-1,y:.4}],[{coin:'BTC',x:1.01,y:0}],[{coin:'BTC',x:0,y:0},{coin:'BTC',x:1,y:1}],[{coin:'BTC',x:.4,y:.5,amount:10}]]){p.positionTagLocations=v;assert.equal(validWorkspace(w),false)}delete p.positionTagLocations
 for(const v of [[{key:'indicator:VOL:0',height:0}],[{key:'pine:A',height:4001}],[{key:'pine:A',height:100},{key:'pine:A',height:200}]]){p.subplotHeights=v;assert.equal(validWorkspace(w),false)}
})
