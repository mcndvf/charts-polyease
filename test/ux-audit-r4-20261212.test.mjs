// Regression tests for the 2026-12-12 fourth-round UX audit fixes.
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import test from 'node:test'
import catalog from '../public/i18n/catalog.mjs'
import {LOCALES,loadLocale,translate} from '../public/i18n/runtime.mjs'
import {bookLadder} from '../public/live-book.mjs'

const read=path=>readFile(new URL('../'+path,import.meta.url),'utf8')

test('book ladder depth is what setDepth asks for', ()=>{
 const levels=[[1,2,3,4,5,6].map(i=>({px:String(100-i),sz:'1'})),[1,2,3,4,5,6].map(i=>({px:String(100+i),sz:'1'}))]
 assert.equal(bookLadder(levels,3).bids.length,3)
 assert.equal(bookLadder(levels,3).asks.at(-1).px,103)
})

test('search placeholder no longer mentions Chinese names outside Chinese', async()=>{
 assert.equal(translate('搜索代码、公司名称或中文名称','en'),'Search ticker or company name')
 for(const l of LOCALES){await loadLocale(l);if(l.startsWith('zh'))continue;assert.doesNotMatch(translate('搜索代码、公司名称或中文名称',l),/Chinese|chinois|chino|chinês|chinesisch|китай|中国|중국|จีน|Cina|Çince|चीनी|الصيني|Trung/i,l)}
 assert.ok(Object.hasOwn(catalog,'点击填入限价'))
 for(const l of LOCALES){await loadLocale(l);assert.ok(translate('点击填入限价',l),l)}
})

test('page wiring for round-4 fixes', async()=>{
 const app=await read('public/app.js'),css=await read('public/style.css'),hub=await read('public/account-hub.mjs'),book=await read('public/live-book.mjs')
 // M1 landscape search gives the result list the height
 assert.match(css,/@media \(max-height:500px\) and \(orientation:landscape\)\{[^]*?\.market-picker-dialog \.market-results\{flex:1;min-height:120px;max-height:none\}/)
 // D2 the footer timezone select cannot extend the page
 assert.match(css,/\.timezone-pick select\{height:100%;min-height:0/)
 // D1 depth follows the sidebar height
 assert.match(app,/function liveBookDepth\(\)/)
 assert.match(book,/setDepth\(next\)/)
 // D4/M3 clicking a level fills the limit price
 assert.match(book,/onPick\(r\.dataset\.price/)
 assert.match(app,/accountHub\.fillLimitPrice\(price\)/)
 assert.match(hub,/fillLimitPrice\(price\)\{/)
 assert.match(hub,/initialLimitPrice=options\.limitPrice>0/)
 // D3 the order ticket docks to the right on wide desktops
 assert.match(css,/#view-chart:has\(>\.account-hub\[open\]\[data-mode=dock\]\[data-tab=order\]\)\{display:grid/)
 // M4 a tap shows the bar's values
 assert.match(app,/tap:g=>\{const id=probe\(g\);if\(id\|\|mounted\.mobileReading\)/)
 // D7 interval changes also dismiss the first-visit hint
 assert.match(app,/function changePeriod\(period\) \{\n  dismissFirstVisit\(\)/)
 // D7b short windows: the first-visit hint moves onto the footer line instead of taking a row
 assert.match(css,/#view-chart>\.first-visit\{position:fixed;left:0;right:0;bottom:0;height:22px/)
})
