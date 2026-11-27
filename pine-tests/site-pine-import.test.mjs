import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {runResinHistory} from '../services/pine/resin-runner.bundle.mjs'
import {resolveBuiltinLibraries} from '../public/pine/builtin-libraries.mjs'
import catalog from '../public/pine/builtin-libraries.json' with {type:'json'}
import {pineContextSpecs} from '../public/pine/contexts.mjs'
import {evaluatePrivatePineAlert} from '../services/v3/pine-alert.mjs'
const start=Date.UTC(2025,0,1),minute=60000
const rows=(n,tf)=>Array.from({length:n},(_,i)=>({timestamp:start+i*tf*minute,open:100+i,high:103+i,low:99+i,close:102+i,volume:10+i}))
const dataset=(extra={})=>({datasetId:'site-import',source:'fixture',symbol:'BTC',timeframe:'1',rows:rows(60,1),...extra})
const run=(source,d=dataset())=>runResinHistory({source,dataset:JSON.stringify(d),mode:'resin-history'})
const script=(v,body)=>'//@version='+v+'\nindicator("Site import")\n'+body
const digest=s=>createHash('sha256').update(s).digest('hex')
test('built-in catalog has exact original and runtime hashes, no version substitution, user pack precedence',()=>{
 for(const l of catalog){assert.equal(digest(l.source),l.sourceSha256);assert.equal(digest(l.runtimeSource),l.runtimeSha256);assert.equal(l.license,'MPL-2.0')}
 const source=script(5,'import jdehorty/KernelFunctions/2 as k\nplot(k.gaussian(close,8,2))')
 assert.equal(resolveBuiltinLibraries(source).used.length,1)
 const user={id:'jdehorty/KernelFunctions/2',source:'custom'}
 assert.deepEqual(resolveBuiltinLibraries(source,[user]),{libraries:[user],used:[]})
 assert.deepEqual(resolveBuiltinLibraries(source.replace('/2 as','/999 as')).libraries,[])
 assert.throws(()=>resolveBuiltinLibraries(script(6,'import TradingView/ta/9 as ta\nplot(ta.supertrend(2,3))')),/supported subset/)
})
test('all five built-in library versions resolve and calculate with no uploaded source pack',async()=>{
 for(const [v,id,body] of [
 [5,'jdehorty/KernelFunctions/2','plot(k.gaussian(close,8,2))'],
 [5,'TradersReality/Traders_Reality_Lib/2','[a,b,c,d,e]=k.calcPvsra(volume,high,low,close,open,color.red,color.green,color.purple,color.blue,color.gray,color.silver)\nplot(c)\nplot(d)\nplot(e)'],
 [5,'TradingView/ta/5','plot(k.dema(close,2))'],
 [6,'TradingView/ta/9','plot(k.changePercent(close,open))'],
 [6,'TradingView/ta/10','plot(k.rms(close,2))']]){
  const r=await run(script(v,'import '+id+' as k\n'+body))
  assert.equal(r.execution,'passed',id+': '+r.error)
  assert.equal(r.builtinLibraries[0].id,id);assert.ok(Number.isFinite(r.plots[0].points.at(-1).value))
  if(id.startsWith('TradersReality')){const rr=rows(60,1);assert.equal(r.plots[0].points.at(-1).value,rr.slice(49,59).reduce((n,x)=>n+x.volume,0)/10);assert.equal(r.plots[1].points.at(-1).value,rr[59].volume*(rr[59].high-rr[59].low))}
  if(id.endsWith('/9'))assert.ok(Math.abs(r.plots[0].points.at(-1).value-200/159)<1e-9)
 }
})
test('confirmed prior HTF lookup matches prefixes including the final forming HTF bucket',async()=>{
 const d=dataset({rows:rows(17,1),contexts:[{datasetId:'htf',source:'fixture',symbol:'BTC',timeframe:'5',rows:rows(3,5)}]})
 for(const offset of [1,2]){
  const source=script(5,'plot(request.security(syminfo.tickerid,"5",close['+offset+'],lookahead=barmerge.lookahead_on))')
  const r=await run(source,d);assert.equal(r.execution,'passed',r.error)
  const expected=d.rows.map((_,i)=>d.contexts[0].rows[Math.floor(i/5)-offset]?.close??null)
  assert.deepEqual(r.plots[0].points.map(x=>x.value),expected)
  for(const n of [6,11,16]){
   const prefix=await run(source,{...d,rows:d.rows.slice(0,n),contexts:[{...d.contexts[0],rows:d.contexts[0].rows.slice(0,Math.floor(n/5))}]})
   assert.equal(prefix.execution,'passed',prefix.error)
   assert.deepEqual(prefix.plots[0].points.map(x=>x.value),expected.slice(0,n))
  }
  assert.deepEqual(pineContextSpecs(source,new Set(['BTC']),'BTC',minute,{resin:true}).map(s=>s.period),['5m'])
 }
 const safe=script(5,'plot(request.security(syminfo.tickerid,"5",close[1],gaps=barmerge.gaps_on,lookahead=barmerge.lookahead_on))')
 const result=await run(safe,d)
 assert.equal(result.execution,'passed',result.error)
 assert.deepEqual(result.plots[0].points.map(x=>x.value),d.rows.map((_,i)=>i%5===0?(d.contexts[0].rows[i/5-1]?.close??null):null))
})
test('unoffset, nonliteral, same or lower timeframe and outer-index lookahead remain rejected',async()=>{
 const d=dataset({contexts:[{datasetId:'htf',source:'fixture',symbol:'BTC',timeframe:'5',rows:rows(12,5)}]})
 for(const e of ['close','close[0]','close[-1]','close[bar_index]','ta.sma(close,2)[1]']){
  const s=script(5,'plot(request.security(syminfo.tickerid,"5",'+e+',lookahead=barmerge.lookahead_on))')
  assert.equal((await run(s,d)).execution,'not run',e)
 }
 const shadowed=script(5,'close = open*2\nplot(request.security(syminfo.tickerid,"5",close[1],lookahead=barmerge.lookahead_on))')
 assert.equal((await run(shadowed,d)).execution,'not run')
 for(const expr of ['request.security(syminfo.tickerid,"1",close[1],lookahead=barmerge.lookahead_on)','request.security(syminfo.tickerid,"5",close[1],lookahead=barmerge.lookahead_on)[1]'])assert.equal((await run(script(5,'plot('+expr+')'),d)).execution,'not run',expr)
})
test('existing private confirmed alert worker uses the same built-in library, without enabling public capability',async()=>{
 const source=script(6,'import TradingView/ta/9 as t\nalertcondition(t.changePercent(close,open)>0,"Up","Up")')
 const rr=rows(60,1),t=rr.at(-1).timestamp+minute
 const result=await evaluatePrivatePineAlert({id:'fixture',revision:1,evaluationMode:'confirmed',expression:{op:'pineAlert',source,period:'1m',lookback:60,title:'Up',engine:'resin'}},{asset:'BTC',bars:{'1m':rr.map(x=>({...x,availableAt:x.timestamp+minute,confirmed:true}))}},t)
 assert.equal(result.hit,true);assert.equal(result.evidence.builtinLibraries[0].id,'TradingView/ta/9')
})
