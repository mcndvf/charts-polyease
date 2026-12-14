// Regression tests for the 2026-12-13 fifth-round UX audit fixes.
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import test from 'node:test'

const read=path=>readFile(new URL('../'+path,import.meta.url),'utf8')

test('drawing keyboard shortcuts: undo, redo, delete selected', async()=>{
 const app=await read('public/app.js')
 assert.match(app,/\(e\.metaKey\|\|e\.ctrlKey\)&&e\.code==='KeyZ'/)
 assert.match(app,/const redo=e\.shiftKey\|\|e\.code==='KeyY'/)
 assert.match(app,/e\.key==='Delete'\|\|e\.key==='Backspace'/)
 assert.match(app,/function selectedDrawingId\(m\)/)
 // locked drawings are never removed by the key
 assert.match(app,/return drawing&&!drawing\.lock\?drawing\.id:null/)
})

test('a shared chart link survives wallet and cloud layout restores', async()=>{
 const app=await read('public/app.js')
 assert.match(app,/var startupLinkPane=null/)
 assert.match(app,/applyWalletLayout\(state,layout\);active=0;focusedPane=null\n  applyStartupLink\(state\.panes\)/)
 assert.match(app,/ applyStartupLink\(next\.panes\)\n for\(const p of next\.panes\)/)
 // picking a market or interval drops the pending link
 assert.equal(app.match(/dismissFirstVisit\(\);startupLinkPane=null/g).length,3)
})

test('price-pane indicator legends carry edit / hide / remove icons', async()=>{
 const app=await read('public/app.js')
 assert.match(app,/if\(main&&!mobileWorkspace\(\)\)installLegendIcons\(mounted,alias\)/)
 assert.match(app,/subscribeAction\('onTooltipIconClick',event=>legendIconClick\(mounted,event\)\)/)
 assert.match(app,/row\.layerSetting=setting/)
})

test('round-5 layout fixes', async()=>{
 const app=await read('public/app.js'),css=await read('public/style.css')
 // M1 phone watchlist change stacks in two lines
 assert.match(css,/body\.mobile-workspace #watchlist \.watchRow>\.watch-change\{display:grid!important/)
 // M2 stats row stops before the price axis
 assert.match(css,/body\.mobile-workspace \.pane-market-stats\{margin-right:64px/)
 // M3 phone search sheet is full width
 assert.match(css,/dialog#dialog\.market-picker-dialog\{width:100vw!important;max-width:100vw!important/)
 // D3 compact position tag, focusable
 assert.match(css,/#charts \.position-tag:not\(:hover\):not\(:focus-within\):not\(\.pt-dragging\)\{display:flex/)
 assert.match(css,/:not\(\.pt-dragging\) :is\(\.pt-grip,\.pt-size,\.pt-value,\.pt-manage\)\{display:none\}/)
 assert.match(app,/tag\.className='position-tag';tag\.tabIndex=0/)
 // D4 quick-trade only on the selected chart in multi-chart layouts
 assert.match(css,/article\.pane:not\(\.selected\) \.quick-trade-host\{display:none\}/)
 // D6 toolbar search falls back to its icon
 assert.match(app,/function fitQuickSearch\(\)/)
 assert.match(css,/#quick-search\.qs-icon-only>kbd\{display:none\}/)
})

test('multi-chart order strip is folded by default behind a corner toggle', async()=>{
 const app=await read('public/app.js'),css=await read('public/style.css')
 assert.match(app,/localStorage\.getItem\('charts\.quickTrade\.expanded'\)==='1'/)
 assert.match(app,/toggle\.className='qt-toggle'/)
 assert.match(css,/body:not\(\.mobile-workspace\):not\(\.qt-expanded\) #charts:has\(>article\.pane:nth-of-type\(2\)\) \.quick-trade-host>\.quick-trade\{display:none!important\}/)
})
