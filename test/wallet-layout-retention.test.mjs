import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {readFileSync} from 'node:fs'
import {coreWorkspace,workspaceJSON,readWalletLayout,writeWalletLayout,applyWalletLayout,walletLayoutKey,walletLayoutSnapshot} from '../public/workspace.mjs'
import {defaultGeometry} from '../public/multilayout.mjs'
import {chartSpec} from '../public/chart-types.mjs'
const source=readFileSync(new URL('../public/app.js',import.meta.url),'utf8')
const key='charts.workspace.explicit-save.v1', markerKey='charts.workspace.migration.v1',workspaceKey='charts-v1'
const layout=n=>({layout:n,layoutGeometry:defaultGeometry(n),watch:['BTC'],panes:Array.from({length:n},()=>({coin:'BTC',period:'1h',indicators:[],drawingsByMarket:{}})),theme:'dark',syncSymbol:false,syncPeriod:false})
const owner=address=>({address,binding:address+'-session'})
function setup({state,prior=null,saved=false,positionResearch=null,cloud=layout(1),migration={id:'old',revision:1},revision=1}){
 const storage=new Map([[workspaceKey,JSON.stringify(state)]]);if(prior)storage.set(markerKey,JSON.stringify(prior));if(saved)storage.set(key,'1')
 const ctx={positionResearch,walletLayoutOwner:null,startupLinkPane:null,startupLinkWallet:null,readWalletLayout,writeWalletLayout,state:structuredClone(state),appliedMigrationMarker:storage.get(markerKey)??null,migrationApplying:false,migrationRestoreJob:null,explicitWorkspaceKey:key,migrationMarkerKey:markerKey,workspaceKey,localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},personalConnection:{identity:null},migrationIdentity:o=>o.address??o.username,migrationAPI:async()=>({migration,workspace:cloud,revision}),applyMigrationWorkspace:(o,result)=>{ctx.state=structuredClone(result.workspace);ctx.appliedMigrationMarker=JSON.stringify({owner:o.address,id:result.id,revision:result.revision});storage.set(markerKey,ctx.appliedMigrationMarker);storage.set(workspaceKey,JSON.stringify(ctx.state))},$:()=>({open:false}),ensureMarketConnection:()=>{},migrationUsage:()=>{},notice:()=>{},uiText:s=>s,location:{reload:()=>assert.fail('unexpected reload')},flushDrawings:()=>{}}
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

const A='0x'+'a'.repeat(40),B='0x'+'b'.repeat(40)
test('wallet layout keys are stable, case-insensitive and independent: A=5, B=2, A=5 after reload',()=>{
 const storage=new Map(),adapter={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)}
 const state={...layout(5),watch:['ETH'],theme:'light',savedLayouts:[]};state.panes[0].period='4h';state.layoutGeometry.order=[4,3,2,1,0]
 assert.ok(writeWalletLayout(adapter,A,state));assert.equal(walletLayoutKey(A),walletLayoutKey(A.toUpperCase()))
 const b=layout(2);b.panes[0].period='5m';assert.ok(writeWalletLayout(adapter,B,b))
 const current={...structuredClone(b),watch:['SOL'],theme:'dark',savedLayouts:[]};applyWalletLayout(current,readWalletLayout(adapter,A));assert.equal(current.layout,5);assert.equal(current.panes.length,5);assert.equal(current.panes[0].period,'4h');assert.deepEqual(current.layoutGeometry.order,[4,3,2,1,0]);assert.deepEqual(current.watch,['SOL']);assert.equal(current.theme,'dark')
 assert.equal(readWalletLayout(adapter,B).layout,2);assert.equal(readWalletLayout(adapter,A).layout,5);assert.equal(walletLayoutKey('invalid'),null);assert.equal(readWalletLayout(adapter,'invalid'),null)
 const reload=JSON.parse(JSON.stringify(current));applyWalletLayout(reload,readWalletLayout(adapter,B));assert.equal(reload.layout,2);assert.equal(reload.panes[0].period,'5m');assert.equal(readWalletLayout(adapter,A).layout,5)
})
test('persist records only the active verified wallet, not the disconnected or previous wallet',()=>{
 const a=setup({state:layout(5)});a.ctx.walletLayoutOwner=A;a.save();assert.equal(readWalletLayout(a.ctx.localStorage,A).layout,5)
 a.ctx.walletLayoutOwner=null;a.ctx.state=layout(2);a.save();assert.equal(readWalletLayout(a.ctx.localStorage,A).layout,5);assert.equal(readWalletLayout(a.ctx.localStorage,B),null)
 a.ctx.walletLayoutOwner=B;a.save();assert.equal(readWalletLayout(a.ctx.localStorage,B).layout,2);assert.equal(readWalletLayout(a.ctx.localStorage,A).layout,5)
})

test('temporary wallet research cannot overwrite saved workspace or trigger account migration',async()=>{
 const a=setup({state:layout(2),positionResearch:{coins:['BTC','ETH']},cloud:layout(4)})
 const prior=a.storage.get(workspaceKey);a.ctx.state=layout(16);a.save()
 assert.equal(a.storage.get(workspaceKey),prior);assert.equal(a.storage.get(key),undefined)
 await a.restore(A);assert.equal(a.ctx.state.layout,16);assert.equal(a.storage.get(workspaceKey),prior)
})

test('equivalent local and cloud wallet workspaces do not remount charts; different layouts use wallet history recovery',()=>{
 const a=setup({state:layout(4)}),c=a.ctx
 let renders=[],persisted=0,marked=0
 Object.assign(c,{structuredClone,walletLayoutSnapshot,applyWalletLayout,walletLayoutKey,workspaceJSON,active:2,focusedPane:null,chartSpec,market:coin=>({id:coin}),known:new Set(),render:(...args)=>renders.push(args),watchRender:()=>{},applyVisualTheme:()=>{},persist:()=>{persisted++;return true},rememberCloudWorkspace:()=>{marked++}})
 for(const p of c.state.panes)p.chart=chartSpec()
 const equivalent=structuredClone(c.state);equivalent.panes=equivalent.panes.map(p=>Object.fromEntries(Object.entries(p).reverse()))
 writeWalletLayout(c.localStorage,A,equivalent)
 c.activateWalletLayout(owner(A))
 assert.equal(renders.length,0)
 c.applyCloudWorkspace(owner(A),{workspace:equivalent,revision:2})
 assert.equal(renders.length,0);assert.equal(c.active,2)
 assert.ok(persisted>=2)
 const next=layout(2);writeWalletLayout(c.localStorage,B,next)
 c.activateWalletLayout(owner(B))
 assert.equal(c.state.layout,2);assert.deepEqual(renders,[[null,false,true]])
 c.applyCloudWorkspace(owner(B),{workspace:structuredClone(c.state),revision:3})
 assert.equal(renders.length,1)
})

test('a shared chart link outranks wallet and cloud layout restores while the page starts',()=>{
 const a=setup({state:layout(1)}),c=a.ctx
 const renders=[]
 Object.assign(c,{structuredClone,walletLayoutSnapshot,applyWalletLayout,walletLayoutKey,workspaceJSON,active:0,focusedPane:null,chartSpec,market:coin=>({id:coin}),known:new Set(),render:(...args)=>renders.push(args),watchRender:()=>{},applyVisualTheme:()=>{},persist:()=>true,rememberCloudWorkspace:()=>{}})
 for(const p of c.state.panes)p.chart=chartSpec()
 const saved=layout(4);for(const p of saved.panes)p.chart=chartSpec()
 writeWalletLayout(c.localStorage,A,saved)
 c.performance={now:()=>1000}
 c.startupLinkPane={coin:'ETH',period:'4h',at:0}
 c.activateWalletLayout(owner(A))
 assert.equal(c.state.layout,4)
 assert.equal(c.state.panes[0].coin,'ETH');assert.equal(c.state.panes[0].period,'4h')
 // the cloud copy of an older layout cannot take the linked market back either
 const cloud=layout(4);for(const p of cloud.panes)p.chart=chartSpec()
 c.applyCloudWorkspace(owner(A),{workspace:cloud,revision:3})
 assert.equal(c.state.panes[0].coin,'ETH')
 // a link older than two minutes no longer overrides
 c.performance={now:()=>200000}
 c.applyCloudWorkspace(owner(A),{workspace:cloud,revision:4})
 assert.equal(c.state.panes[0].coin,'BTC')
})

 test('switching verified wallets clears startup link before local and cloud restore',()=>{
 const {ctx:c}=setup({state:layout(1)})
 Object.assign(c,{structuredClone,walletLayoutSnapshot,applyWalletLayout,walletLayoutKey,workspaceJSON,active:0,focusedPane:null,chartSpec,market:coin=>({id:coin}),known:new Set(),render:()=>{},watchRender:()=>{},applyVisualTheme:()=>{},persist:()=>true,rememberCloudWorkspace:()=>{},performance:{now:()=>1000}})
 const a=layout(4),b=layout(4);a.panes[0].coin='ETH';b.panes[0].coin='SOL';for(const p of [...a.panes,...b.panes])p.chart=chartSpec()
 writeWalletLayout(c.localStorage,A,a);writeWalletLayout(c.localStorage,B,b)
 c.startupLinkPane={coin:'ETH',period:'4h',at:0};c.activateWalletLayout(owner(A));c.activateWalletLayout(null);c.activateWalletLayout(owner(B))
 assert.equal(c.startupLinkPane,null);assert.equal(c.state.panes[0].coin,'SOL');assert.equal(c.state.panes[0].period,'1h')
 c.applyCloudWorkspace(owner(B),{workspace:b,revision:3});assert.equal(c.state.panes[0].coin,'SOL')
 c.activateWalletLayout(null);c.activateWalletLayout(owner(A));assert.equal(c.state.panes[0].coin,'ETH')
 })
