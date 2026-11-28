import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {LOCALES} from '../public/i18n/locales.mjs'
import {STRINGS} from '../public/traditional/strings.mjs'
import {TITLES} from '../public/traditional/titles.mjs'
const html=readFileSync(new URL('../public/traditional/index.html',import.meta.url),'utf8')
const app=readFileSync(new URL('../public/traditional/app.mjs',import.meta.url),'utf8')
test('traditional page covers every homepage locale and every static UI/guide label',()=>{
 assert.deepEqual(Object.keys(STRINGS),LOCALES)
 const keys=[...new Set([...html.matchAll(/data-(?:aria-)?t="([^"]+)"/g)].map(x=>x[1]))]
 for(const locale of LOCALES){
  assert.deepEqual(Object.keys(STRINGS[locale]),Object.keys(STRINGS.en))
  for(const key of keys)assert.ok(STRINGS[locale][key]?.trim(),locale+' '+key)
  assert.equal(STRINGS[locale].title,TITLES[locale])
  if(locale!=='en')for(const key of ['title','intro','step1','step2','step3','finish','feedHelp','retry','warning','provider_401','provider_403','languageReset'])assert.notEqual(STRINGS[locale][key],STRINGS.en[key],locale+' '+key)
 }
})
test('traditional page shares homepage locale preference without allowing additional credential-page network destinations',()=>{
 assert.ok(app.includes("localeKey='charts.locale.v1'"))
 assert.ok(app.includes('LOCALES.map'))
 assert.ok(app.includes("document.documentElement.dir=locale==='ar'?'rtl':'ltr'"))
 const csp=html.match(/connect-src ([^;]+);/)[1]
 assert.equal(csp,'https://api-fxpractice.oanda.com https://api-fxtrade.oanda.com https://data.alpaca.markets https://paper-api.alpaca.markets https://api.alpaca.markets')
 for(const url of ['https://hub.oanda.com/join','https://developer.oanda.com/rest-live-v20/authentication/','https://app.alpaca.markets/account/login','https://alpaca.markets/learn/connect-to-alpaca-api'])assert.ok(html.includes(url))
})
