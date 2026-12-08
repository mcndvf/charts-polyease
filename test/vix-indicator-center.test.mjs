import test from 'node:test'
import assert from 'node:assert/strict'
import {centerGuideNames,guideNames,guideFor,searchGuide} from '../public/indicator-guide.mjs'
import {vixIndicatorIds} from '../public/vix-indicator-ids.mjs'
import {vixSetting} from '../public/vix-indicator-guide.mjs'
import {pineExamples} from '../public/pine/ux.mjs'
import {LOCALES,loadLocale} from '../public/i18n/runtime.mjs'
import {validWorkspace,workspaceJSON,validIndicatorTemplate} from '../public/workspace.mjs'
import {validPineSetting} from '../public/workspace-pine.mjs'
import {chartSpec} from '../public/chart-types.mjs'
test('all six existing VIX examples are searchable, grouped and translated in every supported locale',async()=>{
 assert.equal(guideNames.length,504);assert.equal(centerGuideNames.length,510)
 for(const lang of LOCALES){await loadLocale(lang);for(const q of ['VIX','恐慌指数','波动率指数','恐慌指數','波動率指數'])assert.deepEqual(new Set(searchGuide(q,'risk',{lang}).filter(g=>g.pine).map(g=>g.name)),new Set(vixIndicatorIds),lang+': '+q)
  for(const id of vixIndicatorIds){const g=guideFor(id,lang),en=guideFor(id,'en');assert.ok(g.pine&&g.detail&&g.caution);assert.ok(searchGuide(g.label,'all',{lang}).some(x=>x.name===id));if(lang!=='en'){assert.notEqual(g.label,en.label,lang+' '+id);assert.notEqual(g.detail,en.detail,lang+' '+id)}assert.ok(searchGuide('',g.group,{lang}).some(x=>x.name===id))}}
 assert.ok(searchGuide('VVIX').some(g=>g.name==='vvix-ratio'));assert.ok(searchGuide('VIX3M').some(g=>g.name==='vix-term-ratio'));assert.ok(searchGuide('Williams Vix Fix').some(g=>g.name==='williams-vix-fix'))
})
test('VIX centre uses unchanged original Pine source and round-trips settings and favourites',()=>{
 const examples=pineExamples(true,'en'),settings=vixIndicatorIds.map(id=>{const e=examples.find(x=>x.id===id),s=vixSetting(id);assert.equal(s.source,e.source);assert.equal(s.name,e.name);assert.equal(s.mode,e.mode);assert.equal(s.placement,e.placement);assert.ok(s.runOnOpen&&validPineSetting(s));assert.equal(validIndicatorTemplate([{name:id}]),false);return s})
 const workspace={layout:1,watch:['BTC'],panes:[{coin:'BTC',period:'4h',indicators:[],drawingsByMarket:{},chart:chartSpec(),pine:settings}],theme:'dark',syncSymbol:true,syncPeriod:false,indicatorFavorites:[...vixIndicatorIds]};assert.ok(validWorkspace(workspace));assert.deepEqual(JSON.parse(workspaceJSON(workspace)),workspace);assert.equal(validWorkspace({...workspace,indicatorFavorites:['unknown']}),false)
 assert.deepEqual(searchGuide('','favorites',{favorites:vixIndicatorIds}).map(g=>g.name),vixIndicatorIds)
})
