import test from 'node:test'
import assert from 'node:assert/strict'
import catalog from '../public/i18n/catalog.mjs'
import {resolveLocale,translate,formatTranslation,loadLocale,LOCALES} from '../public/i18n/runtime.mjs'
import {drawingParameterKind,validDrawingParameters} from '../public/drawing-catalog.mjs'
import {shapeFigures} from '../public/drawing-shapes.mjs'
test('three locales preserve placeholders, original Chinese, and unknown/user data',()=>{
 assert.equal(resolveLocale('en'),'en');assert.equal(resolveLocale('zh-Hant'),'zh-Hant');assert.equal(resolveLocale('fr'),'fr');assert.equal(resolveLocale('invalid'),'zh-Hans')
 assert.equal(translate('图表设置','en'),'Chart settings')
 assert.equal(translate('图表设置','zh-Hant'),'圖表設置')
 assert.equal(translate('图表设置','zh-Hans'),'图表设置')
 assert.equal(translate('unknown 用户标签','en'),'unknown 用户标签')
 for(const [source,values] of Object.entries(catalog)){
  assert.ok([2,3].includes(values.length))
  const tokens=x=>[...(x.match(/⟦\d+⟧/g)??[])].sort()
  for(const value of values){assert.ok(value.length);assert.deepEqual(tokens(value),tokens(source),source)}
 }
 assert.equal(formatTranslation(['捕获 ',''],['BTC 用户自定'],'en'),'Captured BTC 用户自定')
})
test('drawing parameters validate by tool and determine actual fib price levels',()=>{
 assert.equal(drawingParameterKind('PE_FibExtension'),'ratios')
 assert.ok(validDrawingParameters('PE_FibExtension',{ratios:[0,.5,1,2]}))
 assert.equal(validDrawingParameters('PE_Rectangle',{ratios:[0,1]}),false)
 assert.equal(validDrawingParameters('PE_Regression',{sigma:0}),false)
 assert.equal(validDrawingParameters('PE_VolumeProfile',{valueArea:101}),false)
 assert.equal(validDrawingParameters('PE_FibExtension',{ratios:[1,1]}),false)
 const points=[{timestamp:0,value:100},{timestamp:60000,value:120},{timestamp:120000,value:110}]
 const coords=[{x:10,y:100},{x:30,y:80},{x:50,y:90}]
 const f=shapeFigures('PE_FibExtension',coords,points,{width:200,height:200},{parameters:{ratios:[0,.5,2]},yAxis:{convertToPixel:v=>200-v}})
 assert.deepEqual(f.filter(x=>x.type==='line').map(x=>x.attrs.coordinates[0].y),[90,80,50])
})

test('all 17 locales are selectable and new catalogs preserve interpolation tokens',async()=>{assert.equal(LOCALES.length,17);for(const l of LOCALES.slice(3)){await loadLocale(l);assert.notEqual(translate('图表设置',l),'图表设置',l);assert.equal(translate('unknown 用户标签',l),'unknown 用户标签');for(const source of Object.keys(catalog)){const tokens=x=>[...(x.match(/⟦\d+⟧/g)??[])].sort();assert.deepEqual(tokens(translate(source,l)),tokens(source),l+' '+source)}}})

test('every extended locale directly covers the entire shared UI catalog',async()=>{
 for(const locale of LOCALES.slice(3)){
  const dictionary=(await import('../public/i18n/locales/'+locale+'.mjs')).default
  for(const source of Object.keys(catalog)){
   assert.ok(Object.hasOwn(dictionary,source),locale+' missing '+source)
   assert.ok(typeof dictionary[source]==='string'&&dictionary[source].trim(),locale+' empty '+source)
  }
 }
})

test('Hindi direct English aliases do not override localized catalog entries',async()=>{
 await loadLocale('hi')
 assert.equal(translate('Frequently asked questions','hi'),'अक्सर पूछे जाने वाले प्रश्न')
 assert.equal(translate('Simulate','hi'),'सिमुलेट करें')
})
