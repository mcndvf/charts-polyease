import test from 'node:test'
import assert from 'node:assert/strict'
import {indicatorDefinitions,calculateIndicator,indicatorFields} from '../public/indicators.mjs'
import {guideFor,guideNames,guideGroups,groupLabel,guideQuestions,guideSets,guidePreview,searchGuide} from '../public/indicator-guide.mjs'
import {indicatorNames} from '../public/indicator-names.mjs'
test('all 503 distinct shared indicators have translated catalogue metadata and valid grouping',()=>{
 assert.equal(guideNames.length,503)
 assert.equal(Object.keys(indicatorNames).length,503)
 for(const name of guideNames){
  for(const lang of ['zh-Hans','zh-Hant','en']){
   const g=guideFor(name,lang)
   assert.ok(g.label&&g.english&&g.detail&&g.how&&g.caution,name+' '+lang)
   assert.ok(guideGroups.includes(g.group),name)
   assert.ok(groupLabel(g.group,lang))
   if(lang!=='en')assert.match(g.label,/[\u3400-\u9fff]/,name)
  }
 }
 assert.equal(new Set(guideNames.map(n=>indicatorDefinitions[n].kind)).size,503)
 assert.equal(guideFor('SMA').name,'MA')
})
test('intent and bilingual search, questions, favorites and sets are connected to actual indicator IDs',()=>{
 assert.equal(searchGuide('RSI')[0].name,'RSI')
 assert.equal(searchGuide('相对强弱指数')[0].name,'RSI')
 assert.equal(searchGuide('相對強弱指數')[0].name,'RSI')
 for(const q of ['判断趋势','超买','支撑阻力','上涨动力','volume','trend','support'])assert.ok(searchGuide(q).length,q)
 assert.deepEqual(searchGuide('','favorites',{favorites:['RSI','EMA']}).map(x=>x.name),['RSI','EMA'])
 assert.deepEqual(searchGuide('','recent',{recent:['EMA','RSI']}).map(x=>x.name),['EMA','RSI'])
 assert.equal(searchGuide('missing-indicator-xyz').length,0)
 assert.equal(guideQuestions().length,6)
 for(const q of guideQuestions())for(const n of q.names)assert.ok(indicatorDefinitions[n])
 assert.equal(guideSets().length,4)
 for(const q of guideSets())for(const n of q.names)assert.ok(indicatorDefinitions[n])
})
test('preview values come from the same shared indicator algorithm, without fabricated output',()=>{
 for(const name of guideNames){
  const sample=guidePreview(name)
  assert.equal(sample.rows.length,sample.values.length,name)
  assert.deepEqual(sample.fields,indicatorFields(name),name)
  for(const v of sample.values)for(const k of Object.keys(v))assert.ok(v[k]===undefined||Number.isFinite(v[k]),name+' '+k)
  if(['RSI','MACD','EMA','FVG_CONFIRMED','FORECAST_RMSE'].includes(name))assert.deepEqual(sample.values,calculateIndicator(sample.rows,name,undefined,60000))
 }
})
