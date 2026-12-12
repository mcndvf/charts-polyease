// Regression tests for the 2026-12-11 desktop/mobile UX audit fixes.
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {Readable} from 'node:stream'
import test from 'node:test'
import catalog from '../public/i18n/catalog.mjs'
import {LOCALES,loadLocale,translate} from '../public/i18n/runtime.mjs'
import {highlightPine} from '../public/pine-code-editor.mjs'
import {drawingHint} from '../public/workspace-ux.mjs'
import {createAccountsHandler} from '../services/accounts/server.mjs'

const read=path=>readFile(new URL('../'+path,import.meta.url),'utf8')

test('strings rendered through injected or indirect translators exist in every locale', async()=>{
 // account-hub.mjs receives t() from app.js and the alert hub translates labels from an
 // array, so the source-coverage scan cannot see these keys.
 const keys=['连接或关联 Hyperliquid 钱包','下单前会显示完整确认。','创建 RSI、成交量或资金费提醒','时间范围','等待实时推送…','在图表上选择一个锚点；Esc 取消。','在图表上选择一个锚点；点击取消按钮可退出。']
 for(const key of keys)assert.ok(Object.hasOwn(catalog,key),key)
 for(const l of LOCALES){
  await loadLocale(l)
  for(const key of keys){const v=translate(key,l);assert.ok(v,l+' '+key);if(!l.startsWith('zh')&&l!=='ja')assert.doesNotMatch(v,/[㐀-鿿]/,l+' '+key)}
 }
 assert.equal(translate('连接或关联 Hyperliquid 钱包','en'),'Connect or link a Hyperliquid wallet')
})

test('one-anchor drawing tools use singular copy', ()=>{
 assert.equal(translate(drawingHint('horizontalStraightLine'),'en'),'Choose one anchor on the chart; Esc to cancel.')
 assert.doesNotMatch(drawingHint('verticalStraightLine'),/1 个锚点/)
})

test('Pine highlighting escapes markup and classifies tokens', ()=>{
 const html=highlightPine('//@version=6\nplot(ta.sma(close, 20), "a<b>") // x')
 assert.match(html,/<span class="pc-comment">\/\/@version=6<\/span>/)
 assert.match(html,/<span class="pc-namespace">ta<\/span>\./)
 assert.match(html,/<span class="pc-call">sma<\/span>\(/)
 assert.match(html,/<span class="pc-number">20<\/span>/)
 assert.match(html,/<span class="pc-string">"a&lt;b&gt;"<\/span>/)
 assert.doesNotMatch(html,/<b>/)
 assert.ok(html.endsWith('\n'))
})

test('guest session probe answers 204 instead of a 401 console error', async t=>{
 const host='127.0.0.1:8789',{listener,close}=createAccountsHandler({origin:'http://'+host,database:':memory:'})
 t.after(close)
 async function get(headers={}){
  const req=Readable.from([]);req.url='/account/api/session';req.method='GET';req.socket={remoteAddress:'127.0.0.1'};req.headers={host,...headers};req.headersDistinct={host:[host]}
  let status;await listener(req,{setHeader(){},writeHead(code){status=code},end(){}});return status
 }
 assert.equal(await get({'x-charts-session-probe':'1'}),204)
 assert.equal(await get(),401)
})

test('chart page wiring for audit fixes', async()=>{
 const app=await read('public/app.js'),html=await read('public/index.html'),css=await read('public/style.css')
 // First mobile visit no longer opens the watchlist sheet over the chart.
 assert.doesNotMatch(app,/charts\.mobile\.first-entry\.v1'\)\)\{localStorage\.setItem/)
 // The unbundled wallet module reuses the bundle's catalog module.
 assert.match(html,/<script type="importmap">\{"imports":\{"\/i18n\/catalog\.mjs":"\/i18n\/catalog\.bundle\.js\?v=[0-9a-f]+"\}\}<\/script>/)
 assert.ok(html.indexOf('type="importmap"')<html.indexOf('type="module"'),'import map must precede module scripts')
 // Native pickers show clean chart-type labels.
 assert.match(app,/option\.label=label/)
 // Market and interval live in the address bar.
 assert.match(app,/new URLSearchParams\(\{symbol:pane\.coin,interval:pane\.period\}\)/)
 // Alt shortcuts match physical keys (macOS Option changes e.key).
 assert.match(app,/KeyH:'horizontalStraightLine'/)
 assert.match(css,/#watch-sidebar\.mobile-open #watch-search-toggle\{display:none\}/)
})
