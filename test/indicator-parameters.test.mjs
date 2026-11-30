import test from 'node:test'
import assert from 'node:assert/strict'
import {indicatorDefinitions,indicatorParams,calculateIndicator} from '../public/indicators.mjs'
import {parameterSchema,validateParameterDraft,parameterPresets} from '../public/indicator-parameters.mjs'
import {guidePreview} from '../public/indicator-guide.mjs'
import {validIndicatorTemplate} from '../public/workspace.mjs'
import {normalizeCondition} from '../public/conditions.mjs'
test('all catalog parameter schemas reflect engine defaults, arity, types and constraints',()=>{
 let adjustable=0,fixed=0
 for(const [name,d] of Object.entries(indicatorDefinitions)){
  if(name==='SMA')continue
  d.params.length?adjustable++:fixed++
  for(const lang of ['en','zh-Hans','zh-Hant']){
   const s=parameterSchema(name,undefined,lang)
   assert.deepEqual(s.defaults,d.params,name)
   assert.equal(s.fields.length,d.params.length,name)
   assert.equal(s.min,d.min,name);assert.equal(s.max,d.max,name)
   for(const [i,f] of s.fields.entries()){
    assert.ok(f.label&&f.hint,name);assert.equal(f.defaultValue,d.params[i],name)
    if(d.types){assert.equal(f.min,d.types[i].min,name);assert.equal(f.max,d.types[i].max,name);assert.equal(f.integer,d.types[i].integer,name)}
   }
   assert.equal(validateParameterDraft(name,d.params,lang).valid,true,name)
   for(const p of parameterPresets(name,lang))assert.deepEqual(indicatorParams(name,p.values),p.values,name)
  }
 }
 assert.equal(adjustable,408);assert.equal(fixed,96)
})
test('draft rules match integer, decimal, enum, variable length and cross-parameter constraints',()=>{
 for(const [n,p] of [['MACD',[26,12,9]],['RSI',[0]],['RSI',[14.5]],['RSI',[NaN]],['ALMA',[9,1.01,6]],['BBW',[20,2,2,17]],['BOLL',[20,.9]],['KLINE_SMA',[3,5]],['EMA',[]],['EMA',Array(9).fill(20)],['OBV',[1]]])assert.equal(validateParameterDraft(n,p).valid,false,n)
 for(const [n,p] of [['BOLL',[20,2.5]],['EMA',[7,25,99]],['VOL',[]],['RSI',[14,21]],['ALMA',[20,.9,8]],['BBW',[20,2,2,1]],['KLINE_SMA',[3,4]],['OBV',[]]])assert.equal(validateParameterDraft(n,p).valid,true,n)
 assert.equal(validateParameterDraft('MACD',[26,12,9]).message.includes('快线'),true)
 assert.equal(parameterSchema('BBW').fields[3].choices.length,17)
 assert.ok(validIndicatorTemplate([{name:'BOLL',calcParams:[20,2.5]}]))
 assert.deepEqual(normalizeCondition({indicator:'BOLL',params:[20,2.5],field:'upper',op:'gte',threshold:1}).params,[20,2.5])
})
test('preview uses edited params and dynamically reflects line count; fractional Bollinger keeps same formula',()=>{
 const a=guidePreview('BOLL',[20,2]),b=guidePreview('BOLL',[20,2.5])
 const old=a.values.at(-1),next=b.values.at(-1)
 assert.equal(old.middle,next.middle)
 assert.ok(Math.abs((next.upper-next.middle)/(old.upper-old.middle)-1.25)<1e-9)
 assert.deepEqual(b.values,calculateIndicator(b.rows,'BOLL',[20,2.5],60000))
 assert.notDeepEqual(guidePreview('RSI',[6]).values,guidePreview('RSI',[14]).values)
 assert.deepEqual(guidePreview('EMA',[7,25,99]).fields,['p0','p1','p2'])
 assert.deepEqual(guidePreview('VOL',[]).fields,['volume'])
})
