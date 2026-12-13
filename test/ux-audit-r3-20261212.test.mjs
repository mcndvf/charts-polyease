// Regression tests for the 2026-12-12 third-round UX audit fixes.
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import test from 'node:test'
import {parseIntervalInput} from '../public/interval-input.mjs'

const read=path=>readFile(new URL('../'+path,import.meta.url),'utf8')

test('typing a number on the chart maps to an interval like TradingView', ()=>{
 assert.deepEqual(parseIntervalInput('15'),{period:'15m'})
 assert.deepEqual(parseIntervalInput('4h'),{period:'4h'})
 assert.deepEqual(parseIntervalInput('60'),{period:'1h'})
 assert.deepEqual(parseIntervalInput('1d'),{period:'1d'})
 assert.deepEqual(parseIntervalInput('1W'),{period:'1w'})
 assert.deepEqual(parseIntervalInput('90'),{custom:90})
 assert.equal(parseIntervalInput('99999'),null)
 assert.equal(parseIntervalInput('eth'),null)
})

test('page wiring for round-3 fixes', async()=>{
 const app=await read('public/app.js'),css=await read('public/style.css')
 // Digits open the interval box, letters the market search, "/" the indicator center.
 assert.match(app,/\/\^\[0-9\]\$\/\.test\(e\.key\)[^\n]*openIntervalPrompt\(e\.key\)/)
 assert.match(app,/e\.key==='\/'[^\n]*openIndicatorCenter\(\)/)
 // Landscape phones keep a compact header (Sign in stays reachable) instead of hiding it.
 assert.doesNotMatch(css,/\.site-unified-header\{display:none!important\}/)
 assert.match(css,/header\.site-unified-header\{height:36px!important/)
 // The comparison list keeps the single volume figure and rows that do not shrink.
 assert.match(app,/text\.append\(marketRowContent\(coin\),marketVolumeOnly\(coin\)\)/)
 assert.match(css,/\.comparison-search-list>label\{flex:none;min-height:44px\}/)
 // Phones show the live book inside the Trade sheet.
 assert.match(app,/if\(inHub\)hub\.append\(el\)/)
 // Oscillators use 2 decimals; alert prices snap to the market tick.
 assert.match(app,/bounded\?\{precision:2\}/)
 assert.match(app,/Math\.round\(price\/tick\)\*tick/)
 // Mobile data window uses the chart time zone.
 assert.match(app,/function zonedTime\(ts\)/)
})
