import {t as uiText,tr as uiFormat,initLocaleUI} from '../i18n/runtime.mjs';
initLocaleUI();
import { runInWorker, fileBytes, localPineOrigin } from './client.mjs'
import { fixtureScript, verifyFixture, extendedFixtureScript, verifyExtended } from './verification.mjs'

const byId = id => document.getElementById(id)
const editor = byId('source')
const status = byId('status')
const output = byId('output')
const download = byId('download')
let lastReport
if(!localPineOrigin()){
  byId('pine-mode-note').textContent=uiText('公网支持 Pine v5/v6 的有界指标、绘图、策略模拟及历史提醒回放。支持本平台已知市场的有限跨市场行情、用户提供的库源码包及高级订单子集。并非完整 TradingView 兼容；每组最多2000根蜡烛、总输入512 KiB、5秒截止，不发送订单或通知。')
  byId('pine-engine-note').textContent=uiText('公网使用 MIT 许可解析器与独立数值运行时，尚非完整 TradingView Pine 兼容。')
  for(const opt of byId('mode').options)if(opt.value==='advanced-strategy')opt.textContent=uiText('高级订单子集（模拟，外部等价未验证）')
}
editor.value = fixtureScript
const sampleStrategy='//@version=6\nstrategy("Fixture")\nif bar_index == 1\n    strategy.entry("L", strategy.long)\nif bar_index == 4\n    strategy.close("L")'
const sampleAlert='//@version=6\nindicator("Alert fixture")\nalertcondition(close > open, "Up", "Up candle")\nplot(close)'
byId('mode').onchange=()=>{editor.maxLength=['resin-history','resin-observed'].includes(byId('mode').value)?65536:16384;editor.value=['strategy','advanced-strategy'].includes(byId('mode').value)?sampleStrategy:byId('mode').value==='alert-replay'?sampleAlert:fixtureScript}

async function run(fixture) {
  byId('submit').disabled = true
  byId('verify').disabled = true
  byId('verify-extended').disabled = true
  status.textContent = uiText('Running…')
  output.hidden = true
  download.hidden = true
  byId('parse').textContent = uiText('Not run')
  byId('execution').textContent = uiText('Not run')
  byId('numerical').textContent = uiText('Not run')
  byId('fills').textContent=uiText('Unverified')
  byId('alerts').textContent=uiText('Unverified')
  try {
    let dataset
    if (fixture) {
      const response = await fetch('/pine/fixture.json')
      if (!response.ok) throw new Error(uiText('Could not load the local fixture.'))
      dataset = await response.text()
    } else {
      const file = byId('dataset').files[0]
      if (!file || file.size > fileBytes) throw new Error(uiText('Choose a local OHLCV JSON file up to 512 KiB.'))
      try {
        dataset = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(await file.arrayBuffer())
      } catch {
        throw new Error(uiText('The OHLCV file must be UTF-8 JSON.'))
      }
    }

    const result = await runInWorker({ source: fixture==='extended'?extendedFixtureScript:fixture?fixtureScript:editor.value, dataset, mode: fixture ? "indicator":byId("mode").value })
    byId('parse').textContent = uiText(result.parse)
    byId('execution').textContent = uiText(result.execution)
    const checks = fixture && result.execution === 'passed' ? (fixture==='extended'?verifyExtended:verifyFixture)(dataset, result.plots) : []
    if (checks.length) {
      byId('numerical').textContent = checks.map(check =>
        uiFormat`${check.name} ${uiText(check.passed ? 'passed' : 'failed')} (${check.bars} bars, ${check.mismatches} mismatches)`).join(' · ')
    } else if (!fixture) {
      byId('numerical').textContent = uiText('Unverified for this script')
    }
    lastReport = { ...result, numerical: checks.length ? checks : 'unverified', alerts: result.alertReplay?(result.observedReplay?'recorded updates only; no delivery':'historical replay only; no delivery'):'unverified', strategyFills: result.compatibility==='execution_only'?'execution only; independent fills unverified':'unverified' }
    if (result.execution === 'passed') {
      const declaredType=/^HYPERLIQUID:(SPOT|PERP):/.exec(result.data.symbol)?.[1];
      const lines = [
        ...(declaredType?[uiText('Market type')+': '+uiText(declaredType==='SPOT'?'Spot':'Perpetuals')]:[]),
        uiFormat`Dataset: ${result.data.datasetId} · ${result.data.source}`,
        uiFormat`Symbol: ${result.data.symbol} · Pine timeframe: ${result.data.timeframe} · ${result.data.rows} bars`,
        `SHA-256: ${result.data.sha256}`,
      ]
      if(result.alertReplay){byId('alerts').textContent=result.alertReplay.events.length+(result.observedReplay?' recorded update events; no delivery':uiText(' historical events; no delivery'));lines.push('',JSON.stringify(result.alertReplay,null,2))}
      if(result.observedReplay)lines.push('', 'Recorded update trace (not live delivery):', JSON.stringify(result.observedReplay,null,2))
      if(result.engine)lines.push('Engine: '+result.engine, ...((result.limitations??[]).map(x=>'• '+x)))
      if(result.visuals)lines.push('', 'Raw visual metadata (not rendered):',JSON.stringify(result.visuals,null,2))
      if(result.strategy){byId('fills').textContent=result.compatibility==='resin_historical_execution_only'?uiText('Unverified'):result.compatibility==='execution_only'?uiText('Advanced execution only; accounting reconciled; fill parity unverified'):uiText(localPineOrigin()?'PineTS simulated fills; external parity unverified':'独立市价策略模拟成交；外部等价未验证');lines.push('',JSON.stringify(result.strategy,null,2));}
      if(result.drawings?.length||result.fills?.length)lines.push('',JSON.stringify({drawings:result.drawings??[],fills:result.fills??[]},null,2))
      if (!result.plots.length) lines.push('', uiText('No numeric plots.'))
      for (const { title, points } of result.plots) {
        lines.push('', uiFormat`${title} (last ${Math.min(points.length, 10)} of ${points.length} points)`)
        for (const { timestamp, value } of points.slice(-10)) {
          lines.push(`${timestamp === null ? '—' : new Date(timestamp).toISOString()}  ${value ?? 'na'}`)
        }
      }
      output.textContent = lines.join('\n')
      output.hidden = false
      download.hidden = false
    }
    status.textContent = uiText(result.error ?? '')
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
