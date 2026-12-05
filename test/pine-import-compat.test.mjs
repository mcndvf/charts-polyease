import test from 'node:test'
import assert from 'node:assert/strict'
import {preparePineSource,prepareImportedPine,datasetPineCatalog,verifyPreparedResult,requirePineChartContext} from '../public/pine/import-compat.mjs'
import {market} from '../public/market.mjs'
import {verifyPrivatePineImport} from '../services/v3/pine-alert.mjs'
import {validUsage} from '../services/accounts/indicator-usage.mjs'
const catalog=[{coin:'BTC'},{coin:'ETH'}]
test('legacy preparation, input values and timeframe aliases preserve unrelated text',()=>{
 const result=preparePineSource('//@version=4\nstudy("BTC 1h")\nlength=input(14,title="Length")\nplot(sma(close,length))',{inputValues:{length:7},catalog})
 assert.match(result.source,/@version=5/)
 assert.match(result.source,/indicator\("BTC 1h"\)/)
 assert.match(result.source,/ta\.sma/)
 assert.match(result.source,/input(?:\.int)?\(7/)
 const raw='//@version=6\nindicator("1h")\n// request.security("COINBASE:ETHUSD","1h",close)\nplot(request.security(symbol="HYPERLIQUID:ETHUSD.P",timeframe="1h",expression=close))'
 const fixed=preparePineSource(raw,{catalog})
 assert.match(fixed.source,/symbol="HYPERLIQUID:PERP:ETH:USD:TRADE"/)
 assert.match(fixed.source,/timeframe="60"/)
 assert.ok(fixed.source.includes('// request.security("COINBASE:ETHUSD","1h",close)'))
 assert.equal(preparePineSource(raw.replace('timeframe="1h"','timeframe="1M"'),{catalog}).source.includes('timeframe="1M"'),true)
})
test('unverified venues require explicit confirmation, and cannot be invented',async()=>{
 const raw='//@version=6\nindicator("Test")\nplot(request.security("COINBASE:ETHUSD","1h",close))'
 await assert.rejects(prepareImportedPine(raw,{catalog,mode:'indicator'}),/Missing verified/)
 await assert.rejects(prepareImportedPine(raw,{catalog,mode:'indicator',choose:async()=>null}),e=>e.cancelled)
 await assert.rejects(prepareImportedPine(raw,{catalog,mode:'indicator',choose:async()=>({'COINBASE:ETHUSD':'FAKE'})}),/Missing verified/)
 const result=await prepareImportedPine(raw,{catalog,mode:'indicator',choose:async symbols=>{assert.deepEqual(symbols,['COINBASE:ETHUSD']);return {'COINBASE:ETHUSD':'ETH'}}})
 assert.ok(result.repaired);assert.ok(result.source.includes(market('ETH').id));assert.ok(result.source.includes('"60"'))
 assert.throws(()=>verifyPreparedResult({execution:'failed',error:'bad'}),/bad/)
})
test('laboratory candidates derive only from uploaded market identities',()=>{
 const d=datasetPineCatalog({symbol:market('BTC').id,contexts:[{symbol:market('ETH').id},{symbol:'COINBASE:ETHUSD'}]})
 assert.deepEqual(d.catalog,catalog)
 assert.deepEqual(d.nativeSymbols,[market('BTC').id,market('ETH').id,'COINBASE:ETHUSD'])
})
test('private import verifies converted alert with actual isolated worker and confirmed bars',async()=>{
 const M=60000,T=10*M
 const bars=[9,10,12].map((close,i)=>({timestamp:(7+i)*M,open:close,high:close,low:close,close,volume:1,confirmed:true,availableAt:(8+i)*M}))
 const source={loadUniverse:async()=>[{market:{coin:'BTC'}}],loader:async()=>({asset:'BTC',bars:{'1m':bars}})}
 const expr={op:'pineAlert',period:'1',lookback:3,title:'Up',engine:'auto',source:'//@version=4\nstudy("Alert")\nalertcondition(close>sma(close,2),"Up","Up candle")'}
 const result=await verifyPrivatePineImport(expr,['BTC'],{source,now:()=>T})
 assert.match(result.source,/ta\.sma/);assert.equal(result.period,'1m');assert.equal(result.engine,'mit')
 await assert.rejects(verifyPrivatePineImport({...expr,title:'Missing'},['BTC'],{source,now:()=>T}),/exactly one/)
 await assert.rejects(verifyPrivatePineImport(expr,['ETH'],{source,now:()=>T}),/Missing verified/)
})
test('compatibility counters are distinct bounded Pine events',()=>{
 const base={kind:'pine_custom',id:'a'.repeat(32),trigger:'manual',mode:'indicator',version:'6',count:1}
 const body={visitor:'b'.repeat(32),device:'desktop',locale:'en',test:false}
 for(const [event,error] of [['repair_attempt','none'],['repair_success','none'],['repair_failure','runtime']])assert.ok(validUsage({...body,events:[{...base,event,error}]}))
 assert.equal(validUsage({...body,events:[{...base,event:'repair_failure',error:'private source'}]}),false)
})

test('a chosen mode is corrected by the declaration and upgraded to Resin only when Resin runs the script',async()=>{
 const indicator='//@version=5\nindicator("x")\nplot(close)',strategy='//@version=5\nstrategy("s")\nif close > open\n    strategy.entry("L", strategy.long)'
 const probes=[],probe=recommended=>async(source)=>{probes.push(source);return {recommended}}
 assert.equal((await prepareImportedPine(indicator,{mode:'strategy',probe:probe('indicator')})).mode,'indicator')
 assert.equal((await prepareImportedPine(strategy,{mode:'indicator',probe:probe('strategy')})).mode,'strategy')
 assert.equal((await prepareImportedPine(strategy,{mode:'alert-replay',probe:probe('strategy')})).mode,'strategy')
 assert.equal((await prepareImportedPine(indicator,{mode:'indicator',probe:probe('resin-history')})).mode,'resin-history')
 assert.equal((await prepareImportedPine(indicator,{mode:'indicator',probe:probe(null)})).mode,'indicator')
 assert.equal((await prepareImportedPine(indicator,{mode:'indicator',probe:async()=>{throw Error('worker')}})).mode,'indicator')
 // A chosen Resin or advanced mode is never downgraded or probed.
 const before=probes.length
 assert.equal((await prepareImportedPine(indicator,{mode:'resin-history',probe:probe('indicator')})).mode,'resin-history')
 assert.equal((await prepareImportedPine(strategy,{mode:'advanced-strategy',probe:probe('strategy')})).mode,'advanced-strategy')
 assert.equal(probes.length,before)
})

test('legacy inputs continued on new lines and string-constant defaults become typed inputs',async()=>{
 const {convertLegacyPine}=await import('../public/pine/legacy-convert.mjs')
 const multi=convertLegacyPine('//@version=4\nstudy("x")\norder = input(title="Order", defval="5",\n\t options=["2", "5"])\nplot(close)').source
 assert.match(multi,/order = input\.string\(title = "Order", defval = "5", options = \["2", "5"\]\)/)
 const named=convertLegacyPine("//@version=4\nstudy(\"x\")\nSMA = 'SMA', EMA = 'EMA'\nmode = input(SMA, 'Mode', options=[SMA, EMA])\nlen = input(14, 'Len')\nplot(close)").source
 assert.match(named,/mode = input\.string\(SMA, 'Mode', options = \[SMA, EMA\]\)/)
 assert.match(named,/len = input\(14, 'Len'\)/)
 // A local variable does not make a default a string constant.
 const local=convertLegacyPine("//@version=4\nstudy(\"x\")\nf() =>\n    K = 'a'\n    K\nmode = input(K, 'Mode', options=[1, 2])\nplot(close)").source
 assert.match(local,/mode = input\(K, 'Mode'/)
})

test('v5/v6 scripts declared with study() and text above the version line are repaired',async()=>{
 const {normalizePastedPine}=await import('../public/pine/paste-normalize.mjs')
 const {convertLegacyPine}=await import('../public/pine/legacy-convert.mjs')
 assert.equal(normalizePastedPine('//@version=6\nstudy("x")\nplot(ta.rsi(close, 14))').source,'//@version=6\nindicator("x")\nplot(ta.rsi(close, 14))')
 // A v4 body labelled v6 is converted as v4, not renamed.
 assert.equal(normalizePastedPine('//@version=6\nstudy("x")\nplot(rsi(close, 14))'),null)
 assert.match(convertLegacyPine('//@version=6\nstudy("x")\nplot(rsi(close, 14))').source,/^\/\/@version=5\nindicator\("x"\)\nplot\(ta\.rsi/)
 assert.equal(normalizePastedPine('RSI (14) by someone\n\n//@version=6\nindicator("x")\nplot(close)').source,'// RSI (14) by someone\n\n//@version=6\nindicator("x")\nplot(close)')
 // Lines that could be code are never commented out.
 for(const top of ['x = 1','plot(close)','if close > open','indicator("y")'])assert.equal(normalizePastedPine(top+'\n//@version=6\nindicator("x")\nplot(close)'),null,top)
})


test('changed chart cancels the editor operation without recording a script failure',()=>{
 let current=true
 assert.doesNotThrow(()=>requirePineChartContext(()=>current))
 current=false
 assert.throws(()=>requirePineChartContext(()=>current),e=>e.cancelled===true)
})

test('observed lookahead is diagnosed before starting a live session; no silent historical mode switch',async()=>{
 const {pineSourceProblem,pineErrorHelp}=await import('../public/pine/ux.mjs')
 const {failureDiagnostic,validFailureDiagnostic}=await import('../public/pine/failure-diagnostics.mjs')
 const prefix='//@version=6\nindicator("Test")\n'
 for(const call of ['plot(request.security(syminfo.tickerid,"5",close,lookahead=barmerge.lookahead_on))','plot(request.security(syminfo.tickerid,"5",close,barmerge.gaps_off,barmerge.lookahead_on))']){
  for(const mode of ['resin-live','resin-tick','resin-observed']){
   const source=prefix+call,p=pineSourceProblem(source,mode)
   assert.equal(p?.reason,'live_lookahead');assert.equal(p.kind,'unsupported')
   await assert.rejects(prepareImportedPine(source,{mode}),e=>e.preflight==='live_lookahead'&&e.category==='unsupported')
   const diagnostic=failureDiagnostic(p.message,{stage:'preflight',preflight:p.reason})
   assert.equal(diagnostic.reason,'preflight_live_lookahead');assert.ok(validFailureDiagnostic(diagnostic))
   assert.ok(validUsage({visitor:'b'.repeat(32),device:'desktop',locale:'en',test:true,events:[{kind:'pine_custom',id:'a'.repeat(32),trigger:'manual',mode:mode==='resin-observed'?'resin-live':mode,version:'6',count:1,event:'failure',error:'unsupported',diagnostic}]}))
  }
  assert.equal(pineSourceProblem(prefix+call,'resin-history'),null)
 }
 assert.equal(pineSourceProblem(prefix+'// request.security(syminfo.tickerid,"5",close,lookahead=barmerge.lookahead_on)\nplot(close)','resin-live'),null)
 assert.equal(pineSourceProblem(prefix+'unused()=>request.security(syminfo.tickerid,"5",close,lookahead=barmerge.lookahead_on)\nplot(close)','resin-live'),null)
 assert.equal(pineSourceProblem(prefix+'plot(close)','resin-live'),null)
 assert.match(pineErrorHelp('lookahead_on requires an explicit prior HTF OHLCV field, e.g. close[1]'),/close\[1\]/)
})

test('manual standard context parser failures retry only with verified Resin results and user consent',async()=>{
 const {recoverStandardContextFailure}=await import('../public/pine/import-compat.mjs')
 const {pineContextSpecs}=await import('../public/pine/contexts.mjs')
 const source='//@version=6\nindicator("Probe")\nplot(request.security(syminfo.tickerid,"5",close))\nfor i=0 to 2\n    if i>0\n        continue'
 const setting={source,mode:'indicator',auto:true}
 const plan=()=>pineContextSpecs(source,new Set(['BTC']),'BTC',60000,{resin:setting.mode==='resin-history',historicalLookahead:setting.mode==='resin-history'})
 let original;try{plan()}catch(e){original=e}
 assert.equal(original.message,'Unsupported or invalid Pine subset syntax')
 let confirms=0,executes=0
 const options={confirm:async()=>{confirms++;return false},execute:async()=>{executes++;return {result:{execution:'passed'}}}}
 await assert.rejects(recoverStandardContextFailure(setting,original,options),e=>e===original)
 assert.equal(confirms,1);assert.equal(executes,0);assert.equal(setting.auto,true);assert.equal(setting.mode,'indicator')
 await assert.rejects(recoverStandardContextFailure(setting,Error('HTTP 429'),options),/HTTP 429/)
 assert.equal(confirms,1);assert.equal(executes,0)
 await assert.rejects(recoverStandardContextFailure(setting,original,{...options,confirm:async()=>true,execute:async()=>({result:{execution:'not run'}})}),e=>e===original)
 assert.equal(setting.auto,true);assert.equal(setting.mode,'indicator')
 const cancelled=Object.assign(Error('cancelled'),{cancelled:true})
 await assert.rejects(recoverStandardContextFailure(setting,original,{...options,confirm:async()=>true,execute:async()=>{throw cancelled}}),e=>e===cancelled)
 assert.equal(setting.auto,true);assert.equal(setting.mode,'indicator')
 const result=await recoverStandardContextFailure(setting,original,{...options,confirm:async()=>true,execute:async()=>{assert.deepEqual(plan().map(s=>s.period),['5m']);return {result:{execution:'passed'}}}})
 assert.equal(result.result.execution,'passed');assert.equal(setting.mode,'resin-history');assert.equal(setting.auto,undefined)
})
