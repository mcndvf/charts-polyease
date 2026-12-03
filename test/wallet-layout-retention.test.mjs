import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {readFileSync} from 'node:fs'
import {coreWorkspace,workspaceJSON} from '../public/workspace.mjs'
import {defaultGeometry} from '../public/multilayout.mjs'
const source=readFileSync(new URL('../public/app.js',import.meta.url),'utf8')
const key='charts.workspace.explicit-save.v1', markerKey='charts.workspace.migration.v1',workspaceKey='charts-v1'
const layout=n=>({layout:n,layoutGeometry:defaultGeometry(n),watch:['BTC'],panes:Array.from({length:n},()=>({coin:'BTC',period:'1h',indicators:[],drawingsByMarket:{}})),theme:'dark',syncSymbol:false,syncPeriod:false})
const owner=address=>({address,binding:address+'-session'})
function setup({state,prior=null,saved=false,cloud=layout(1),migration={id:'old',revision:1},revision=1}){
 const storage=new Map([[workspaceKey,JSON.stringify(state)]]);if(prior)storage.set(markerKey,JSON.stringify(prior));if(saved)storage.set(key,'1')
 const ctx={state:structuredClone(state),appliedMigrationMarker:storage.get(markerKey)??null,migrationApplying:false,migrationRestoreJob:null,explicitWorkspaceKey:key,migrationMarkerKey:markerKey,workspaceKey,localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},personalConnection:{identity:null},migrationIdentity:o=>o.address??o.username,migrationAPI:async()=>({migration,workspace:cloud,revision}),applyMigrationWorkspace:(o,result)=>{ctx.state=structuredClone(result.workspace);ctx.appliedMigrationMarker=JSON.stringify({owner:o.address,id:result.id,revision:result.revision});storage.set(markerKey,ctx.appliedMigrationMarker);storage.set(workspaceKey,JSON.stringify(ctx.state))},$:()=>({open:false}),ensureMarketConnection:()=>{},migrationUsage:()=>{},notice:()=>{},uiText:s=>s,location:{reload:()=>assert.fail('unexpected reload')},flushDrawings:()=>{}}
 const saveButton={};ctx.$=id=>id==='save'?saveButton:{open:false};vm.createContext(ctx)
 vm.runInContext(source.slice(source.indexOf('function markExplicitWorkspace()'),source.indexOf('function notice('))+'\n'+source.slice(source.indexOf("$('save').onclick ="),source.indexOf('function namedDialog('))+'\n'+source.slice(source.indexOf('function migrationMarker('),source.indexOf('function applyMigrationWorkspace('))+'\n'+source.slice(source.indexOf('async function restoreMigratedWorkspace('),source.indexOf('async function migrationIdentityChanged(')),ctx)
 return {ctx,storage,save:()=>saveButton.onclick(),restore:async address=>{ctx.personalConnection.identity=owner(address);await ctx.restoreMigratedWorkspace(ctx.personalConnection.identity)}}
}
test('saved 2/4/8/16-window browser layouts survive wallet switch and refresh despite old account migration',async()=>{
 for(const n of [2,4,8,16]){const state=layout(n);state.savedLayouts=[{name:'my layout',value:coreWorkspace(state)}];const a=setup({state});a.save();assert.equal(a.storage.get(key),'1');await a.restore('walletB');assert.equal(a.ctx.state.layout,n);assert.equal(a.ctx.state.panes.length,n);const restored=JSON.parse(a.storage.get(workspaceKey));assert.equal(JSON.parse(workspaceJSON(restored)).savedLayouts[0].value.layout,n);const b=setup({state:restored,saved:true});await b.restore('walletB');assert.equal(b.ctx.state.layout,n);await b.restore('walletA');assert.equal(b.ctx.state.layout,n)}
})
test('legacy multi-window layout without new save marker is not replaced by another wallet migration',async()=>{const a=setup({state:layout(8),prior:{owner:'walletA',id:'a',revision:1}});await a.restore('walletB');assert.equal(a.ctx.state.layout,8);assert.equal(a.ctx.state.panes.length,8)})
test('explicit one-window save survives wallet switch, even without geometry',async()=>{const state=layout(1);delete state.layoutGeometry;const a=setup({state,cloud:layout(4)});a.save();await a.restore('walletB');assert.equal(a.ctx.state.layout,1)})
test('fresh browser still automatically restores migrated account, and genuinely newer migration of same owner is allowed',async()=>{const state=layout(1);delete state.layoutGeometry;const a=setup({state,cloud:layout(4)});await a.restore('walletA');assert.equal(a.ctx.state.layout,4);const b=setup({state:layout(8),prior:{owner:'walletA',id:'old',revision:1},cloud:layout(2),migration:{id:'new',revision:2},revision:2});await b.restore('walletA');assert.equal(b.ctx.state.layout,2)})
test('ordinary account workspace revision cannot replay a previously applied migration over current layout',async()=>{const a=setup({state:layout(8),prior:{owner:'walletA',id:'old',revision:1},cloud:layout(1),revision:2});await a.restore('walletA');assert.equal(a.ctx.state.layout,8)})
