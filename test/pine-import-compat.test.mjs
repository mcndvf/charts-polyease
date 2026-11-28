import test from 'node:test'
import assert from 'node:assert/strict'
import {preparePineSource,prepareImportedPine,datasetPineCatalog,verifyPreparedResult} from '../public/pine/import-compat.mjs'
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
