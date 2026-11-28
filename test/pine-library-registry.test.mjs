import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {createLibraryRegistry} from '../public/pine/library-registry.mjs'
import {runResinHistory} from '../services/pine/resin-runner.bundle.mjs'
import {inspectPineDependencies,resolveLocalPineLibraries,saveLocalPineLibrary} from '../public/pine/dependencies.mjs'
import {dependencyError} from '../public/pine/dependency-errors.mjs'
import {usageError} from '../public/indicator-usage.mjs'
import {validUsage} from '../services/accounts/indicator-usage.mjs'
const base=new URL('../public/pine/library-registry/',import.meta.url),manifest=JSON.parse(readFileSync(new URL('index.json',base),'utf8')),digest=s=>createHash('sha256').update(s).digest('hex')
const packById=id=>manifest.libraries.find(x=>x.id===id)
const disk=path=>readFileSync(new URL(path,base),'utf8')
const makeCache=()=>{const m=new Map();return {open:async()=>({match:async k=>m.has(k)?new Response(m.get(k)):undefined,put:async(k,r)=>m.set(k,await r.text()),delete:async k=>m.delete(k)}),m}}
const rows=Array.from({length:120},(_,i)=>({timestamp:Date.UTC(2025,0,1)+60000*i,open:100+Math.sin(i/4)*4+i*.2,high:110+Math.sin(i/4)*4+i*.2,low:90+Math.sin(i/4)*4+i*.2,close:101+Math.sin(i/4)*4+i*.2,volume:10+i})),data={datasetId:'registry',source:'fixture',symbol:'BTC',timeframe:'1',rows}
const src=(id,body,v=6)=>'//@version='+v+'\nindicator("Registry test")\nimport '+id+' as k\n'+body
const close=rows.map(r=>r.close),tol=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' != '+b)
test('registry preserves exact source, license, provenance and immutable content hashes',()=>{
 assert.ok(manifest.libraries.length>=124);assert.equal(new Set(manifest.libraries.map(x=>x.id)).size,manifest.libraries.length)
 for(const r of manifest.libraries){const raw=disk(r.path),p=JSON.parse(raw);assert.equal(digest(raw),r.sha256);assert.equal(p.id,r.id);assert.equal(digest(p.source),r.sourceSha256);assert.equal(p.license,'MPL-2.0');assert.ok(p.origin.startsWith('https://'));if(p.runtimeSource)assert.equal(digest(p.runtimeSource),r.runtimeSha256)}
})
test('only requested public package downloads; reload cache, exact version, and private override',async()=>{
 const requests=[],cache=makeCache(),fetcher=async url=>{requests.push(url);return new Response(disk(url.replace('/pine/library-registry/','')))}
 const id='RicardoSantos/MathOperator/2',s=src(id,'plot(k.add(close,2))')
 let a=createLibraryRegistry({fetcher,cacheStorage:cache}),first=await a.resolve(s)
 assert.equal(first.libraries.length,1);assert.equal(first.libraries[0].id,id);assert.equal(requests.length,2)
 a=createLibraryRegistry({fetcher,cacheStorage:cache});const second=await a.resolve(s);assert.deepEqual(second.libraries,first.libraries);assert.equal(requests.length,3)
 const miss=await a.resolve(s.replace('/2 as','/999 as'));assert.equal(miss.libraries.length,0);assert.equal(miss.missing[0].reason,'missing_library');assert.equal(requests.length,3)
 const privatePack={id,source:'//@version=6\nlibrary("MathOperator")\nexport add(float a,float b)=>a+b+100'}
 assert.deepEqual((await a.resolve(s,[privatePack])).libraries,[privatePack]);assert.equal(requests.length,3)
 const r=await runResinHistory({source:s,dataset:JSON.stringify({...data,libraries:second.libraries}),mode:'resin-history'})
 assert.equal(r.execution,'passed',r.error);r.plots[0].points.forEach((p,i)=>tol(p.value,close[i]+2))
})
test('recursive dependencies, tamper rejection and no query of private IDs',async()=>{
 const id='RicardoSantos/MathOperator/2',privateId='PrivateOwner/Math/1',cache=makeCache(),requests=[]
 const a=createLibraryRegistry({cacheStorage:cache,fetcher:async url=>{requests.push(url);return new Response(disk(url.replace('/pine/library-registry/','')))}})
 const p={id:privateId,source:'//@version=6\nlibrary("Math")\nimport '+id+' as x\nexport plus(float a,float b)=>x.add(a,b)'}
 const r=await a.resolve(src(privateId,'plot(k.plus(close,2))'),[p]);assert.deepEqual(r.libraries.map(x=>x.id),[privateId,id]);assert.equal(requests.length,2);assert.ok(requests.every(u=>!u.includes('PrivateOwner')))
 const row=packById(id);cache.m.set('/pine/library-registry/'+row.path,'{}')
 const b=createLibraryRegistry({cacheStorage:cache,fetcher:async url=>url.endsWith('index.json')?new Response(disk('index.json')):new Response('{}')})
 await assert.rejects(b.resolve(src(id,'plot(k.add(close,2))')),/integrity mismatch/)
})
test('private browser library storage, categories and no raw error telemetry',()=>{
 const m=new Map(),storage={getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v)}
 const a={id:'PrivateOwner/Math/1',source:'//@version=6\nlibrary("Math")\nexport add(float a,float b)=>a+b'}
 saveLocalPineLibrary(a,storage);assert.deepEqual(resolveLocalPineLibraries(src(a.id,'plot(k.add(close,1))'),[],storage),[a])
 assert.equal(inspectPineDependencies(src(a.id,'plot(k.add(close,1))'),[a]).libraries[0].status,'provided')
 assert.equal(dependencyError("library 'PrivateOwner/Math/1' has no source"),'missing_library')
 assert.equal(usageError('Missing exact observed context: private secret'),'missing_history')
 const payload={visitor:'a'.repeat(32),device:'desktop',locale:'en',test:false,events:[{kind:'pine_custom',id:'b'.repeat(32),event:'failure',trigger:'manual',error:'missing_library',mode:'indicator',version:'6',count:1}]}
 assert.ok(validUsage(payload));assert.equal(validUsage({...payload,events:[{...payload.events[0],error:'PrivateOwner/Math/1'}]}),false)
})
test('new public libraries execute exact source with independent numeric reference',async()=>{
 for(const [id,expr,expected] of [
 ['PineCoders/ConditionalAverages/2','plot(k.avgWhen(close,true))',i=>close.slice(0,i+1).reduce((a,b)=>a+b,0)/(i+1)],
 ['robbatt/lib_math/2','plot(k.in_range(close,115.0,90.0)?1:0)',i=>close[i]>=90&&close[i]<=115?1:0],
 ]){
  const p=JSON.parse(disk(packById(id).path))
  const r=await runResinHistory({source:src(id,expr),dataset:JSON.stringify({...data,libraries:[{id,source:p.runtimeSource}]}),mode:'resin-history'})
  assert.equal(r.execution,'passed',id+': '+r.error);r.plots[0].points.forEach((p,i)=>tol(p.value,expected(i)))
 }
})
test('expanded TradingView library versions preserve version-specific exact outputs',async()=>{
 const sma=(x,n,i)=>i+1<n?null:x.slice(i-n+1,i+1).reduce((a,b)=>a+b,0)/n
 const hl=rows.map(r=>(r.high+r.low)/2)
 for(const v of [5,9,10]){
  const id='TradingView/ta/'+v
  const expr=v===5?'plot(k.donchian(5))':'[h,l,m]=k.donchian(5)\nplot(m)'
  const r=await runResinHistory({source:src(id,expr,v===5?5:6),dataset:JSON.stringify(data),mode:'resin-history'})
  assert.equal(r.execution,'passed',id+': '+r.error);for(let i=4;i<rows.length;i++)tol(r.plots[0].points[i].value,(Math.max(...rows.slice(i-4,i+1).map(x=>x.high))+Math.min(...rows.slice(i-4,i+1).map(x=>x.low)))/2)
  const ao=await runResinHistory({source:src(id,'plot(k.ao(hl2,5,34))',v===5?5:6),dataset:JSON.stringify(data),mode:'resin-history'})
  assert.equal(ao.execution,'passed',id+': '+ao.error);for(let i=33;i<rows.length;i++)tol(ao.plots[0].points[i].value,sma(hl,5,i)-sma(hl,34,i))
 }
})

test('recovered exact historical versions preserve numeric semantics and recursive dependencies',async()=>{
 const c=createLibraryRegistry({cacheStorage:null,fetcher:async url=>new Response(disk(url.replace('/pine/library-registry/','')))})
 for(const [id,body,expected] of [
 ['kaigouthro/calc/5','plot(k.gapSize(5.0,2.0))',3],
 ['reees/Algebra/4','plot(k.line_getPrice(2,3.0,4.0))',10],
 ['reees/Fibonacci/4','plot(k.fib_n(8))',21],
 ['reees/Trig/2','plot(k.rt_get_angleAlpha(3,4,5,true))',Math.atan(3/4)*180/Math.PI]
 ]){
  const source=src(id,body),d=await c.resolve(source,[],{historical:true})
  assert.deepEqual(d.missing,[]);const r=await runResinHistory({source,dataset:JSON.stringify({...data,libraries:d.libraries}),mode:'resin-history'})
  assert.equal(r.execution,'passed',id+': '+r.error);tol(r.plots[0].points.at(-1).value,expected)
 }
})
test('demo-only dependency removal preserves both original getSeries functions and exact moving-window values',async()=>{
 const c=createLibraryRegistry({cacheStorage:null,fetcher:async u=>new Response(disk(u.replace('/pine/library-registry/','')))})
 const id='PineCoders/getSeries/1',p=JSON.parse(disk(packById(id).path))
 assert.ok(p.source.includes('import TradingView/ta/2'));assert.ok(p.source.includes('import PineCoders/Time/3'))
 const body=p.source.slice(p.source.indexOf('// ———————————————————— Library functions'),p.source.indexOf('// ———————————————————— Example Code'))
 assert.ok(p.runtimeSource.includes(body))
 for(const expr of ['values=k.whenSince(close,true,false,5)\nplot(array.avg(values))','values=k.rollOnTimeWhen(close,300000,true,1)\nplot(array.avg(values))']){
  const source=src(id,expr),d=await c.resolve(source,[],{historical:true});assert.deepEqual(d.missing,[]);assert.equal(d.libraries.length,1)
  const r=await runResinHistory({source,dataset:JSON.stringify({...data,libraries:d.libraries}),mode:'resin-history'})
  assert.equal(r.execution,'passed',r.error)
  r.plots[0].points.forEach((p,i)=>{const x=close.slice(Math.max(0,i-4),i+1);tol(p.value,x.reduce((a,b)=>a+b,0)/x.length)})
 }
})
test('large historical packages and reviewed exact-version projections do not relax standard or replay limits',async()=>{
 const {validPineLibraries}=await import('../public/pine/libraries.mjs')
 const c=createLibraryRegistry({cacheStorage:null,fetcher:async u=>new Response(disk(u.replace('/pine/library-registry/','')))})
 const id='jdehorty/MLExtensions/2',source=src(id,'plot(k.rescale(close,0,100000,0,1))')
 const old=await c.resolve(source);assert.equal(old.missing[0].reason,'dataset_limit')
 const d=await c.resolve(source,[],{historical:true});assert.deepEqual(d.missing,[]);assert.ok(d.libraries[0].source.length>16384)
 assert.equal(validPineLibraries(d.libraries),false);assert.equal(validPineLibraries(d.libraries,{historical:true}),true)
 const r=await runResinHistory({source,dataset:JSON.stringify({...data,libraries:d.libraries}),mode:'resin-history'})
 assert.equal(r.execution,'passed',r.error);r.plots[0].points.forEach((p,i)=>tol(p.value,close[i]/100000))
 const replay=await runResinHistory({source,dataset:JSON.stringify({...data,libraries:d.libraries}),mode:'resin-observed'});assert.notEqual(replay.execution,'passed')
 // Match the existing Resin native EMA warm-up (SMA seed), not a claim of TradingView parity.
 const ema=(a,n)=>{let y,w=[];return a.map(x=>{if(x===null)return null;if(y===undefined){w.push(x);if(w.length<n)return null;y=w.reduce((a,b)=>a+b,0)/n}else y=2/(n+1)*x+(1-2/(n+1))*y;return y})},e=ema(close,5),ee=ema(e,5)
 for(const v of [8,11,12,14]){
  const id='TradingView/ta/'+v
  for(const alias of ['k','ta']){
   const source=src(id,'plot(k.dema(close,5))').replace(' as k',' as '+alias).replace('plot(k.','plot('+alias+'.')
   const d=await c.resolve(source,[],{historical:true});assert.equal(d.used[0].projection,true);assert.equal(d.libraries.length,1)
   const r=await runResinHistory({source,dataset:JSON.stringify({...data,libraries:d.libraries}),mode:'resin-history'})
   assert.equal(r.execution,'passed',r.error);r.plots[0].points.forEach((p,i)=>{if(ee[i]===null)assert.equal(p.value,null);else tol(p.value,2*e[i]-ee[i])})
  }
  const full=await c.resolve(src(id,'plot(k.requestVolumeDelta("1"))'),[],{historical:true})
  assert.notEqual(full.used[0].projection,true)
 }
})

test('last four missing exact versions are present, with original source identity and no missing runtime dependencies',()=>{
 const ids=new Set(manifest.libraries.map(x=>x.id))
 for(const id of ['jmosullivan/Utils/1','robbatt/lib_set/1','toodegrees/forex_factory_events_id_A/11','toodegrees/forex_factory_events_id_B/27']){
  const row=packById(id),p=JSON.parse(disk(row.path))
  assert.equal(p.id,id);assert.equal(p.sourceSha256,digest(p.source));assert.equal(p.runtimeSource,p.source)
  assert.equal(p.license,'MPL-2.0');assert.ok(p.publication.startsWith('https://www.tradingview.com/script/'))
  assert.ok(p.origin.endsWith('/'+id.split('/').at(-1)))
 }
 assert.deepEqual([...new Set(manifest.libraries.flatMap(x=>x.dependencies.filter(y=>!ids.has(y))))],[])
})
test('exact Utils/1 independent exports preserve original v5 chart-timeframe semantics',async()=>{
 const c=createLibraryRegistry({cacheStorage:null,fetcher:async u=>new Response(disk(u.replace('/pine/library-registry/','')))})
 const id='jmosullivan/Utils/1',source=src(id,'plot(k.getPositionFromString("Top Left")==position.top_left?1:0)\nplot(k.getPositionFromString("Bottom Right")==position.bottom_right?1:0)\nplot(k.getPositionFromString("custom")=="custom"?1:0)\nplot(k.timeframeToString("60")=="1m"?1:0)',5)
 const d=await c.resolve(source,[],{historical:true});assert.deepEqual(d.missing,[]);assert.equal(d.used[0].projection,true)
 const r=await runResinHistory({source,dataset:JSON.stringify({...data,libraries:d.libraries}),mode:'resin-history'})
 assert.equal(r.execution,'passed',r.error);assert.ok(r.plots.every(p=>p.points.every(x=>x.value===1)))
 // Other functions must not silently route to the reviewed two-export subset.
 const full=await c.resolve(src(id,'plot(k.getInsideBarCount())',5),[],{historical:true});assert.notEqual(full.used[0].projection,true)
})
test('exact lib_set/1 mutates all three drawing types and preserves optional x coordinates',async()=>{
 const c=createLibraryRegistry({cacheStorage:null,fetcher:async u=>new Response(disk(u.replace('/pine/library-registry/','')))})
 const source=src('robbatt/lib_set/1','var l=line.new(0,1,1,2)\nvar b=box.new(0,5,1,1)\nvar lb=label.new(0,1,"old")\nif barstate.islast\n    l.set_xy1_xy2(na,3,bar_index,4)\n    b.set_left_top_right_bottom(na,10,bar_index,2)\n    lb.set_xy_text(bar_index,5,"new","tip")\nplot(line.get_x1(l))\nplot(line.get_y1(l))\nplot(line.get_x2(l))\nplot(line.get_y2(l))\nplot(box.get_left(b))\nplot(box.get_top(b))\nplot(box.get_right(b))\nplot(box.get_bottom(b))\nplot(label.get_x(lb))\nplot(label.get_y(lb))\nplot(label.get_text(lb)=="new"?1:0)',5)
 const d=await c.resolve(source,[],{historical:true});assert.deepEqual(d.missing,[])
 const r=await runResinHistory({source,dataset:JSON.stringify({...data,libraries:d.libraries}),mode:'resin-history'})
 assert.equal(r.execution,'passed',r.error);assert.deepEqual(r.plots.map(p=>p.points.at(-1).value),[0,3,119,4,0,10,119,2,119,5,1])
})
test('exact economic event maps preserve historical IDs and recursive decoder links',async()=>{
 const c=createLibraryRegistry({cacheStorage:null,fetcher:async u=>new Response(disk(u.replace('/pine/library-registry/','')))})
 for(const [id,expr] of [
 ['toodegrees/forex_factory_events_id_A/11','plot(k.ff_titleA("1")=="1-y Loan Prime Rate"?1:0)\nplot(k.ff_titleA("498")=="RBA Gov Lowe Speaks"?1:0)'],
 ['toodegrees/forex_factory_events_id_B/27','plot(k.ff_titleB("589")=="API Weekly Statistical Bulletin"?1:0)\nplot(k.ff_titleB("597")=="Summary of Monetary Policy Discussions"?1:0)\nplot(k.ff_titleB("598")=="Check forexfactory.com for more information!"?1:0)']
 ]){
  const source=src(id,expr,5),d=await c.resolve(source,[],{historical:true});assert.deepEqual(d.missing,[])
  const r=await runResinHistory({source,dataset:JSON.stringify({...data,libraries:d.libraries}),mode:'resin-history'})
  assert.equal(r.execution,'passed',r.error);assert.ok(r.plots.every(p=>p.points.every(x=>x.value===1)))
 }
 const source=src('toodegrees/forex_factory_decoding/36','plot(close)',5),d=await c.resolve(source,[],{historical:true})
 assert.deepEqual(d.missing,[]);assert.ok(d.libraries.some(x=>x.id==='toodegrees/forex_factory_events_id_A/11'));assert.ok(d.libraries.some(x=>x.id==='toodegrees/forex_factory_events_id_B/27'))
 const r=await runResinHistory({source,dataset:JSON.stringify({...data,libraries:d.libraries}),mode:'resin-history'})
 assert.equal(r.execution,'passed',r.error)
})
