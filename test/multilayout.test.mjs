import test from 'node:test'
import assert from 'node:assert/strict'
import {LAYOUT_COUNTS,LAYOUT_SHAPES,allowedShape,defaultGeometry,validGeometry,resizeTracks,panePlacement,syncEnabled,changeGroupSetting,validGroupSettings} from '../public/multilayout.mjs'
import {workspaceJSON,validWorkspace,coreWorkspace} from '../public/workspace.mjs'
test('all supported arrangements have valid normalized geometry and a placement for every pane',()=>{
 for(const n of LAYOUT_COUNTS)for(const shape of LAYOUT_SHAPES.filter(s=>allowedShape(n,s))){
  const g=defaultGeometry(n,shape);assert.ok(validGeometry(n,g),n+' '+shape)
  const p=Array.from({length:n},(_,i)=>panePlacement(n,shape,i));assert.equal(new Set(p.map(x=>JSON.stringify(x))).size,n)
  for(const axis of ['columns','rows'])for(let i=0;i<g[axis].length-1;i++)for(const delta of [-2,-.12,.12,2])assert.ok(validGeometry(n,{...g,[axis]:resizeTracks(g[axis],i,delta)}))
 }
 assert.deepEqual(defaultGeometry(3,'main-left').columns,[.64,.36])
 assert.equal(panePlacement(3,'main-left',0).row,'1 / -1')
 assert.ok(validGeometry(3,{...defaultGeometry(3,'main-left'),order:[2,0,1]}))
 assert.equal(validGeometry(3,{...defaultGeometry(3,'main-left'),order:[2,2,1]}),false)
 assert.ok(validGeometry(3,{...defaultGeometry(3,'grid'),view:'scroll',sizes:{0:{width:550,height:650}}}))
 assert.equal(validGeometry(3,{...defaultGeometry(3,'grid'),sizes:{3:{width:550,height:650}}}),false)
 assert.equal(validGeometry(3,{...defaultGeometry(3,'grid'),sizes:{0:{width:550,height:1800}}}),false)
 assert.equal(validGeometry(5,{shape:'grid',columns:[1],rows:[1]}),false)
})
test('sync policies are per group, legacy defaults preserved and independent panes never sync',()=>{
 const s={syncSymbol:true,syncPeriod:false},a={syncGroup:'A'},b={syncGroup:'B'}
 assert.equal(syncEnabled(s,a,'syncSymbol'),true)
 changeGroupSetting(s,a,'syncSymbol',false);changeGroupSetting(s,a,'syncPeriod',true)
 assert.equal(syncEnabled(s,b,'syncSymbol'),true);assert.equal(syncEnabled(s,b,'syncPeriod'),false)
 assert.equal(syncEnabled(s,a,'syncSymbol'),false);assert.equal(syncEnabled(s,a,'syncPeriod'),true)
 assert.equal(syncEnabled(s,{syncGroup:'none'},'syncSymbol'),false)
 assert.equal(changeGroupSetting(s,{syncGroup:'none'},'syncSymbol',true),false)
 assert.equal(validGroupSettings(s.syncGroups),true);assert.equal(validGroupSettings({E:{syncSymbol:true}}),false)
})
test('workspace and named layout roundtrip new layout fields without dropping legacy chart data',()=>{
 const pane={coin:'BTC',period:'1h',indicators:[],drawingsByMarket:{}},legacy={layout:1,watch:['BTC'],panes:[pane],theme:'dark',syncSymbol:true,syncPeriod:false}
 assert.ok(validWorkspace(legacy))
 const core={...legacy,layout:3,panes:[pane,pane,pane],layoutGeometry:defaultGeometry(3,'main-left'),syncGroups:{A:{syncSymbol:false},B:{syncPeriod:true}}}
 const state={...core,savedLayouts:[{name:'main',value:core}]}
 assert.deepEqual(JSON.parse(workspaceJSON(state)),state);assert.deepEqual(coreWorkspace(state),core)
 assert.equal(validWorkspace({...core,layoutGeometry:defaultGeometry(6,'grid')}),false)
})
