import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
import {validPineSetting,pineRestoreOnOpen,pineIndicatorRestoreMode,pineRestoreSignature,pineAutomaticCapabilityFailure,pineAutomaticFailureKey} from '../public/workspace-pine.mjs'
import {coreWorkspace,workspaceJSON} from '../public/workspace.mjs'
const source=readFileSync(new URL('../public/app.js',import.meta.url),'utf8')
const setting={name:'WVF',source:'//@version=6\nindicator("WVF")\nplot(close)',mode:'indicator',placement:'separate',input:'raw'}
test('layout serialization preserves applied and draft indicators; legacy indicators restore',()=>{
 const applied={...setting,runOnOpen:true},draft={...setting,name:'Draft',runOnOpen:false},legacy={...setting,name:'Legacy'},resin={...setting,name:'Resin',mode:'resin-history'},live={...setting,name:'Live',mode:'resin-live'},strategy={...setting,name:'Strategy',mode:'strategy',source:'//@version=6\nstrategy("S")'}
 for(const v of [applied,draft,legacy,resin,live,strategy])assert.ok(validPineSetting(v))
 assert.deepEqual([applied,draft,legacy,resin,live,strategy].map(pineRestoreOnOpen),[true,false,true,true,false,false]);assert.equal(pineRestoreOnOpen({...strategy,runOnOpen:true}),true)
 const core={layout:1,watch:['BTC'],panes:[{coin:'BTC',period:'1h',indicators:[],drawingsByMarket:{},pine:[applied,draft,legacy,resin]}],theme:'dark',syncSymbol:false,syncPeriod:false,syncCursor:false,syncRange:false}
 const saved=JSON.parse(workspaceJSON({...core,savedLayouts:[{name:'saved',value:coreWorkspace(core)}]}));assert.deepEqual(saved.panes[0].pine,core.panes[0].pine);assert.deepEqual(saved.savedLayouts[0].value.panes[0].pine,core.panes[0].pine)
})
test('refresh queue restores applied and legacy indicators exactly once per mounted chart, not drafts',()=>{
 const a={...setting,runOnOpen:true},b={...setting,name:'Draft',runOnOpen:false},c={...setting,name:'Legacy'},d={...setting,name:'Live',mode:'resin-live'},pane={coin:'BTC',pine:[a,b,c,d]},jobs=[]
 const m={chart:{getDataList:()=>[{}]}}
 const ctx={pane,m,pageSleeping:()=>false,isScalarFinancial:()=>false,connected:true,crypto:{randomUUID:()=> 'chart'},pineRestoreOnOpen,pineRestoreSignature,pineAutomaticFailureKey,pineQueue:{push:(k,j)=>jobs.push(j.setting.name)}}
 vm.runInNewContext(source.slice(source.indexOf('function queuePine('),source.indexOf('// Only the native main candle renderer'))+'\nqueuePine(m,pane);queuePine(m,pane)',ctx)
 assert.deepEqual(jobs,['WVF','Legacy']);assert.equal(m.pineJobs.get('chart:WVF'),pineRestoreSignature(a))
 const m2={chart:{getDataList:()=>[{}]}};ctx.m=m2;vm.runInNewContext(source.slice(source.indexOf('function queuePine('),source.indexOf('// Only the native main candle renderer'))+'\nqueuePine(m,pane)',ctx);assert.deepEqual(jobs,['WVF','Legacy','WVF','Legacy'])
 assert.match(source,/setting\.runOnOpen=action\.value==='run'\|\|!!setting\.auto/);assert.match(source,/m\.pineJobs\.set\(m\.pineKey\+':'\+setting\.name,pineRestoreSignature\(setting\)\)/)
})

test('deterministic standard compatibility failures pause only the unchanged mounted script',()=>{
 const p={coin:'BTC',period:'1h',pine:[setting]},jobs=[],m={chart:{getDataList:()=>[{}]},pineCapabilityFailures:new Map([[setting.name,pineAutomaticFailureKey(p,setting)]])}
 const ctx={pane:p,m,pageSleeping:()=>false,isScalarFinancial:()=>false,connected:true,crypto:{randomUUID:()=> 'chart'},pineRestoreOnOpen,pineRestoreSignature,pineAutomaticFailureKey,pineQueue:{push:(k,j)=>jobs.push(j.setting.name)}}
 const run=()=>vm.runInNewContext(source.slice(source.indexOf('function queuePine('),source.indexOf('// Only the native main candle renderer'))+'\nqueuePine(m,pane)',ctx)
 for(const message of ['Unsupported or invalid Pine subset syntax','Unsupported indicator option'])assert.equal(pineAutomaticCapabilityFailure(setting,Object.assign(Error(message),{pineStage:'run'})),true)
 assert.equal(pineAutomaticCapabilityFailure(setting,Object.assign(Error('Unsupported or invalid Pine subset syntax'),{pineStage:'data'})),true)
 assert.equal(pineAutomaticCapabilityFailure(setting,Object.assign(Error('Pine context unavailable: BTC 5'),{pineStage:'data'})),false)
 assert.equal(pineAutomaticCapabilityFailure({...setting,mode:'resin-history'},Object.assign(Error('Unsupported or invalid Pine subset syntax'),{pineStage:'data'})),false)
 assert.equal(pineAutomaticCapabilityFailure(setting,Object.assign(Error('HTTP 429'),{pineStage:'data'})),false)
 run();assert.deepEqual(jobs,[]);p.pine=[{...setting,source:setting.source+'\nplot(open)'}];run();assert.deepEqual(jobs,[setting.name])
})

test('restored large v6 scripts discover economic dependencies on the same normalized source sent to Resin',async()=>{
 const {preparePineSource}=await import('../public/migrate/pine.mjs')
 const {economicContextFields}=await import('../public/pine/contexts.mjs')
 const {runResinHistory}=await import('../services/pine/resin-runner.bundle.mjs')
 const raw='//@version=6\nindicator("Large")\nstring note = """Example: "request.economic(US,UR)" is text"""\n'+('// '+ 'x'.repeat(100)+'\n').repeat(175)+'plot(close)'
 const stored={...setting,source:raw,mode:'resin-history'}
 assert.ok(validPineSetting(stored));assert.throws(()=>economicContextFields(raw),/Invalid Pine source size/)
 const resolved={...stored,source:preparePineSource(raw).source}
 assert.deepEqual(economicContextFields(resolved.source),[])
 const result=await runResinHistory({source:resolved.source,dataset:readFileSync(new URL('../public/pine/fixture.json',import.meta.url),'utf8'),mode:'resin-history'})
 assert.equal(result.execution,'passed',result.error)
 assert.match(source,/let resolved=resolvedPineSetting\(pane,setting\)[\s\S]*?await supplyEconomicContexts\(resolved,context,historyCurrent\)\s+trace.stage='run'\s+execution=await executeWorkspacePine\(resolved,rows,context\)/)
 assert.match(source,/const resolved=resolvedPineSetting\(pane,setting\)\s+await supplyEconomicContexts\(resolved,context,\(\)=>current\(\).*\)\s+diagnosticStage='run'\s+verifiedExecution=await executeWorkspacePine\(resolved,rows,context\)/)
 assert.equal(stored.source,raw)
})

 test('automatic Resin restore waits for verified tick metadata without guessing',async()=>{
 const block=source.slice(source.indexOf(' let resolved=resolvedPineSetting(pane,setting)'),source.indexOf(' await supplyEconomicContexts(resolved,context,historyCurrent)'))
 assert.ok(block.length>0)
 const run=async(initial,loaded,current=true)=>{let calls=0,size=initial;const ctx={pane:{},setting:{},resolvedPineSetting:()=>({mode:'resin-history',source:'plot(syminfo.mintick)',tickSize:size}),loadMarketCatalog:async()=>{calls++;size=loaded},historyCurrent:()=>current};const result=await vm.runInNewContext('(async()=>{'+block+';return resolved.tickSize})()',ctx);return [calls,result]}
 assert.deepEqual(await run(undefined,.01),[1,.01]);assert.deepEqual(await run(.1,.01),[0,.1]);assert.deepEqual(await run(undefined,undefined),[1,undefined]);assert.deepEqual(await run(undefined,.01,false),[1,undefined])
 })
