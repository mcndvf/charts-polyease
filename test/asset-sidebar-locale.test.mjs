import test from 'node:test'
import assert from 'node:assert/strict'
import {SIDEBAR_LOCALES,sidebarText} from '../public/asset-sidebar-locale.mjs'
test('fixed sidebar navigation has seven translated tabs in all supported locales',()=>{
 assert.equal(Object.keys(SIDEBAR_LOCALES).length,17)
 for(const [locale,labels] of Object.entries(SIDEBAR_LOCALES)){
  assert.deepEqual(Object.keys(labels),Object.keys(SIDEBAR_LOCALES.en),locale);assert.deepEqual(Object.keys(labels).slice(0,7),['Overview','Market','Funds','Fundamentals','News','Order book','Indicators'])
  for(const [key,value] of Object.entries(labels))assert.ok(value&&sidebarText(locale,key)===value)
 }
})
