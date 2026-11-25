import { runInWorker, fileBytes } from './client.mjs'
import { fixtureScript, verifyFixture, extendedFixtureScript, verifyExtended } from './verification.mjs'

const byId = id => document.getElementById(id)
const editor = byId('source')
const status = byId('status')
const output = byId('output')
const download = byId('download')
let lastReport
editor.value = fixtureScript
const sampleStrategy='//@version=6\nstrategy("Fixture")\nif bar_index == 1\n    strategy.entry("L", strategy.long)\nif bar_index == 4\n    strategy.close("L")'
const sampleAlert='//@version=6\nindicator("Alert fixture")\nalertcondition(close > open, "Up", "Up candle")\nplot(close)'
byId('mode').onchange=()=>{editor.value=['strategy','advanced-strategy'].includes(byId('mode').value)?sampleStrategy:byId('mode').value==='alert-replay'?sampleAlert:fixtureScript}

async function run(fixture) {
  byId('submit').disabled = true
  byId('verify').disabled = true
  byId('verify-extended').disabled = true
  status.textContent = 'Running…'
  output.hidden = true
  download.hidden = true
  byId('parse').textContent = 'Not run'
  byId('execution').textContent = 'Not run'
  byId('numerical').textContent = 'Not run'
  byId('fills').textContent='Unverified'
  byId('alerts').textContent='Unverified'
  try {
    let dataset
    if (fixture) {
      const response = await fetch('/pine/fixture.json')
      if (!response.ok) throw new Error('Could not load the local fixture.')
      dataset = await response.text()
    } else {
      const file = byId('dataset').files[0]
      if (!file || file.size > fileBytes) throw new Error('Choose a local OHLCV JSON file up to 512 KiB.')
      try {
        dataset = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(await file.arrayBuffer())
      } catch {
        throw new Error('The OHLCV file must be UTF-8 JSON.')
      }
    }

    const result = await runInWorker({ source: fixture==='extended'?extendedFixtureScript:fixture?fixtureScript:editor.value, dataset, mode: fixture ? "indicator":byId("mode").value })
    byId('parse').textContent = result.parse
    byId('execution').textContent = result.execution
    const checks = fixture && result.execution === 'passed' ? (fixture==='extended'?verifyExtended:verifyFixture)(dataset, result.plots) : []
    if (checks.length) {
      byId('numerical').textContent = checks.map(check =>
        `${check.name} ${check.passed ? 'passed' : 'failed'} (${check.bars} bars, ${check.mismatches} mismatches)`).join(' · ')
    } else if (!fixture) {
      byId('numerical').textContent = 'Unverified for this script'
    }
    lastReport = { ...result, numerical: checks.length ? checks : 'unverified', alerts: result.alertReplay?'historical replay only':'unverified', strategyFills: result.compatibility==='execution_only'?'execution only; independent fills unverified':'unverified' }
    if (result.execution === 'passed') {
      const lines = [
        `Dataset: ${result.data.datasetId} · ${result.data.source}`,
        `Symbol: ${result.data.symbol} · Pine timeframe: ${result.data.timeframe} · ${result.data.rows} bars`,
        `SHA-256: ${result.data.sha256}`,
      ]
      if(result.alertReplay){byId('alerts').textContent=result.alertReplay.events.length+' historical events; no delivery';lines.push('',JSON.stringify(result.alertReplay,null,2))}
      if(result.strategy){byId('fills').textContent=result.compatibility==='execution_only'?'Advanced execution only; accounting reconciled; fill parity unverified':'PineTS simulated fills; external parity unverified';lines.push('',JSON.stringify(result.strategy,null,2));}
      if (!result.plots.length) lines.push('', 'No numeric plots.')
      for (const { title, points } of result.plots) {
        lines.push('', `${title} (last ${Math.min(points.length, 10)} of ${points.length} points)`)
        for (const { timestamp, value } of points.slice(-10)) {
          lines.push(`${timestamp === null ? '—' : new Date(timestamp).toISOString()}  ${value ?? 'na'}`)
        }
      }
      output.textContent = lines.join('\n')
      output.hidden = false
      download.hidden = false
    }
    status.textContent = result.error ?? ''
  } catch (error) {
    status.textContent = error.message
  } finally {
    byId('submit').disabled = false
    byId('verify').disabled = false
    byId('verify-extended').disabled = false
  }
}

byId('run').addEventListener('submit', event => {
  event.preventDefault()
  void run(false)
})
byId('verify').addEventListener('click', () => void run(true))
byId('verify-extended').addEventListener('click',()=>void run('extended'))
download.addEventListener('click', () => {
  const url = URL.createObjectURL(new Blob([JSON.stringify(lastReport, null, 2)], { type: 'application/json' }))
  const link = document.createElement('a')
  link.href = url
  link.download = 'pine-results.json'
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1_000)
})
