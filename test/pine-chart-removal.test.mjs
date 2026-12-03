import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
const source=readFileSync(new URL('../public/app.js',import.meta.url),'utf8')
const css=readFileSync(new URL('../public/style.css',import.meta.url),'utf8')
test('Pine removal targets one script and cancels its pending and live work without recreating charts',()=>{
 const a={name:'VIX / VIX3M'},b={name:'VIX Momentum'},other={name:a.name},calls=[]
 const pane={pine:[a,b]},second={pine:[other]},map=()=>new Map([[a.name,1],[b.name,2]])
 const mounted={pineKey:'chart-a',pineJobs:new Map([['chart-a:'+a.name,1],['chart-a:'+b.name,2]]),pineRuns:map(),pineRepairs:map(),pineErrors:map(),pineLive:new Map([[a.name,{stop:r=>calls.push(['stop',r])}],[b.name,{}]]),pineReports:[{name:a.name,paneId:'sub-a',alias:'A'},{name:b.name,paneId:'sub-b',alias:'B'}],chart:{removeIndicator:(...args)=>calls.push(args)},el:{dataset:{}},hoverData:1}
 const ctx={charts:[mounted,{}],state:{panes:[pane,second]},pineUsage:(s,event)=>calls.push([s.name,event]),pineQueue:{cancel:k=>calls.push(['cancel',k])},refreshPineBarColors:()=>calls.push(['colors']),persist:()=>calls.push(['persist']),updateLayerBar:()=>calls.push(['layers']),describe:i=>calls.push(['describe',i]),connected:true,subscriptions:()=>calls.push(['subscriptions']),mounted,a}
 vm.runInNewContext(source.slice(source.indexOf('function removePanePine('),source.indexOf('function updateLayerBar('))+'\nremovePanePine(mounted,a)',ctx)
 assert.deepEqual([...pane.pine],[b]);assert.deepEqual(second.pine,[other]);assert.deepEqual([...mounted.pineReports].map(r=>r.name),[b.name]);assert.equal(mounted.el.dataset.pineRendered,JSON.stringify([b.name]));assert.equal(mounted.el.dataset.pineExecuted,JSON.stringify([b.name]));assert.equal(mounted.hoverData,null)
 for(const k of ['pineRuns','pineRepairs','pineErrors','pineLive']){assert.equal(mounted[k].has(a.name),false);assert.equal(mounted[k].has(b.name),true)}
 assert.equal(mounted.pineJobs.has('chart-a:'+a.name),false);assert.equal(mounted.pineJobs.has('chart-a:'+b.name),true)
 assert.deepEqual(calls,[[a.name,'remove'],['cancel','chart-a:'+a.name],['stop','Removed'],['sub-a','A'],['colors'],['persist'],['layers'],['describe',0],['subscriptions']])
})
test('Pine plots are connected to the existing layer controls after successful execution',()=>{
 assert.match(source,/pane\.pine\?\?\[\]\)if\(m\.pineReports\?\.some\(r=>r\.name===setting\.name\)\)chip\('pine'/)
 assert.match(source,/kind==='pine'\?\(m\.pineReports\?\?\[\]\)\.find\(r=>r\.name===setting\.name\)\?\.paneId/)
 assert.match(source,/m\.pineErrors\?\.delete\(setting\.name\);updateLayerBar\(m\);describe/)
 assert.match(source,/if\(kind==='pine'\)\{removePanePine\(m,setting\);return\}/)
})
test('Pine examples collapse and the code editor has a direct jump with a bounded scrollable body',()=>{
 assert.match(source,/jump\.onclick=\(\)=>source\.scrollIntoView/)
 assert.match(source,/exampleDetails\.open=false;source\.scrollIntoView/)
 assert.ok(source.indexOf('exampleDetails.append(examples);wrap.append(exampleDetails)')<source.indexOf("field(t('Pine v5/v6 代码（可编辑）"))
 assert.match(css,/pine-editor-dialog #dialogBody\{[^}]*overflow-y:scroll/)
 assert.match(css,/pine-editor-dialog \.dialogActions\{flex:none\}/)
})
