import {t as uiText,tr as uiFormat,initLocaleUI} from '../i18n/runtime.mjs';
initLocaleUI();
import { alignHistory, importHistory, MAX_ASSETS, MAX_FILE_BYTES } from './history.mjs'
import { runWalkForward, candidatesFor } from './backtest.mjs'
import { fixture } from './fixture.mjs'
import {market} from '../market.mjs'
import { PAPER_KEY } from './paper.mjs'
import { createPaperBroker } from './broker.mjs'
const broker=createPaperBroker({storage:localStorage,locks:navigator.locks})

const $ = id => document.getElementById(id)
const utc = timestamp => new Date(timestamp).toISOString()
const time = timestamp => utc(timestamp).slice(0, 19).replace('T', ' ')
const windowLabel = ({ firstOpen, lastClose }) => `${time(firstOpen)} → ${time(lastClose)}`
const dollars = new Intl.NumberFormat('en-US', {
  style: 'currency', currency: 'USD', maximumFractionDigits: 4,
})
const percent = new Intl.NumberFormat('en-US', { style: 'percent', maximumFractionDigits: 2 })
const points = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 })
const units = new Intl.NumberFormat('en-US', { maximumFractionDigits: 12 })
let history,report
let loadId = 0

function status(id, message, error = false) {
  const element = $(id)
  element.textContent = message
  element.classList.toggle('error', error)
}

function element(tag, text) {
  const node = document.createElement(tag)
  node.textContent = text
  return node
}

function row(...values) {
  const item = document.createElement('tr')
  item.append(...values.map(value => element('td', value)))
  return item
}

function table(id, rows, columns, emptyMessage) {
  if (rows.length) $(id).replaceChildren(...rows)
  else {
    const empty = row(emptyMessage)
    empty.firstChild.colSpan = columns
    $(id).replaceChildren(empty)
  }
}

function metric(label, value) {
  const item = document.createElement('div')
  item.append(element('span', label), element('strong', value))
  return item
}

async function readFiles(files) {
  if (!files.length) throw new Error(uiText('Choose local OHLCV JSON files or use the fixture.'))
  if (files.length > MAX_ASSETS || files.reduce((total, file) => total + file.size, 0) > MAX_FILE_BYTES) {
    throw new Error(uiFormat`Select up to ${MAX_ASSETS} files with a combined size of 8 MB or less.`)
  }
  const documents = await Promise.all(files.map(async file => {
    try {
      return JSON.parse(await file.text())
    } catch {
      throw new Error(uiFormat`${file.name}: could not read JSON.`)
    }
  }))
  if (documents.length === 1 && Array.isArray(documents[0]?.assets)) return documents[0]
  return { assets: documents }
}

async function selectHistory(read, label) {
  const id = ++loadId
  history = report = undefined
  $('run').disabled = true
  $('results').hidden = true
  status('run-status', '')
  status('source-status', uiText('Validating completed bars…'))
  try {
    const loaded = alignHistory(await importHistory(await read()))
    if (id !== loadId) return
    history = loaded
    const first = loaded.assets[0]
    status('source-status', uiFormat`${label} · ${loaded.assets.map(asset => asset.coin+' · '+asset.metadata.market.type).join(', ')} · ${loaded.length} common ${first.metadata.period} bars`)
    $('run').disabled = false
  } catch (error) {
    if (id === loadId) status('source-status', error.message, true)
  }
}

$('history-files').addEventListener('change', event => {
  const files = Array.from(event.target.files)
  if (files.length) void selectHistory(() => readFiles(files), uiText('Local files'))
})

$('use-fixture').addEventListener('click', () => {
  $('history-files').value = ''
  void selectHistory(() => fixture, uiText('Synthetic fixture'))
})

function renderResults(result) {
  report=result;$('continuous-result').hidden=!result.continuous;
  if(result.continuous){const {strategy,benchmark}=result.continuous;$('continuous-metrics').replaceChildren(metric(uiText('Continuous strategy return'),percent.format(strategy.totalReturn)),metric(uiText('Continuous benchmark return'),percent.format(benchmark.totalReturn)),metric(uiText('Continuous strategy drawdown'),percent.format(strategy.maxDrawdown)),metric(uiText('Continuous ending equity'),dollars.format(strategy.endingEquity)))}
  const { settings, allocation, folds, selections, oos, snapshots, unusedTailBars, warmupBars } = result
  $('result-context').textContent = [
    uiFormat`${dollars.format(allocation)} per asset at each fold start`,
    uiFormat`${settings.strategyFamily} · ${settings.trainBars} train / ${settings.testBars} test / ${warmupBars} warm-up bars`,
    uiFormat`${unusedTailBars} unused tail bars`,
    uiFormat`${settings.feeBps} bps fee / ${settings.slippageBps} bps slippage per side · funding ${settings.fundingMode}`,
    ...(settings.fundingMode==='hourly'?[uiText('OOS funding P/L: strategy ')+dollars.format(folds.reduce((n,f)=>n+f.strategy.assets.reduce((x,a)=>x+(a.fundingPnl??0),0),0))+uiText(' / benchmark ')+dollars.format(folds.reduce((n,f)=>n+f.benchmark.assets.reduce((x,a)=>x+(a.fundingPnl??0),0),0))]:[]),
    uiFormat`${settings.stopPct}% stop / ${settings.targetPct}% target / ${settings.ambiguity}`,
  ].join(' · ')
  $('metrics').replaceChildren(
    metric(uiText('Mean OOS strategy return'), percent.format(oos.strategyMeanReturn)),
    metric(uiText('Mean OOS buy-and-hold return'), percent.format(oos.benchmarkMeanReturn)),
    metric(uiText('Mean excess return'), `${points.format(oos.meanExcessReturn * 100)} pp`),
  )
  $('test-results').replaceChildren(...folds.map(({ fold, test, strategy, benchmark }) => row(
    fold, windowLabel(test), percent.format(strategy.totalReturn), percent.format(benchmark.totalReturn),
    percent.format(strategy.maxDrawdown), percent.format(benchmark.maxDrawdown),
    strategy.assets.reduce((sum, asset) => sum + asset.trades.length, 0),
    strategy.assets.reduce((sum, asset) => sum + asset.ambiguousBars, 0),
  )))
  $('asset-results').replaceChildren(...folds.flatMap(({ fold, strategy, benchmark }) =>
    strategy.assets.map((asset, i) => row(
      fold, asset.coin, dollars.format(asset.endingEquity), dollars.format(benchmark.assets[i].endingEquity),
      dollars.format(asset.endingCash), units.format(asset.openPosition?.quantity ?? 0), asset.pendingAtEnd ?? '—',
    ))))
  const label=c=>c.strategy+' '+(['SMA','EMA'].includes(c.strategy)?c.parameters.join(' / '):c.parameters[1])
  $('train-head').replaceChildren(...['Fold',uiText('Train window (UTC)'),'Selected',...candidatesFor(settings.strategyFamily).map(label)].map(v=>element('th',v)))
  $('train-results').replaceChildren(...selections.map(({ fold, train, strategy, parameters, scores }) => row(
    fold, windowLabel(train), label({strategy,parameters}), ...scores.map(score => percent.format(score.totalReturn)),
  )))
  $('snapshots').replaceChildren(...snapshots.map(({ coin, id, metadata }) => element('li', [
    coin+' · '+metadata.market.type, uiFormat`${metadata.rowCount} completed bars`, uiFormat`${metadata.excludedOpenBars} still open at capture`,
    `captured ${utc(metadata.capturedAt)}`, `SHA-256 ${id}`,
  ].join(' · '))))
  $('snapshots').append(element('li', uiFormat`Portfolio v${result.version} · Shared indicators v${result.indicatorVersion}`))
  $('results').hidden = false
}

$('research-form').addEventListener('submit', event => {
  event.preventDefault()
  if (!history) return
  const fields = new FormData(event.currentTarget)
  const settings = Object.fromEntries(Array.from(fields, ([key, value]) =>
    [key, key==='continuous'?value==='on':['ambiguity','strategyFamily','fundingMode'].includes(key) ? value : Number(value)]))
  try {
    renderResults(runWalkForward(history, settings))
    status('run-status', uiText('Walk-forward run complete.'))
  } catch (error) {
    report=undefined;$('results').hidden = true
    status('run-status', error.message, true)
  }
})

function renderPaper(state) {
  $('balances').replaceChildren(
    metric(uiText('Available cash'), dollars.format(state.cash)),
    metric(uiText('Realized P/L'), dollars.format(state.realized)),
  )
  table('holdings', Array.from(state.positions, ([coin, { quantity, basis }]) =>
    row(coin+' · '+market(coin).type, units.format(quantity), dollars.format(basis), dollars.format(basis / quantity))), 4, uiText('No holdings'))
  table('fills', state.fills.slice().reverse().map(fill => row(
    time(fill.time), fill.coin+' · '+market(fill.coin).type, fill.side, units.format(fill.quantity), dollars.format(fill.price),
    dollars.format(fill.fee), dollars.format(fill.cash), dollars.format(fill.realized),
  )), 8, uiText('No fills recorded'))
}

function refreshPaper() {
  const button = $('paper-form').querySelector('button')
  try {
    renderPaper(broker.getAccount())
    button.disabled = !navigator.locks
    status('paper-status', button.disabled ? uiText('Recording requires a browser with Web Locks on localhost or HTTPS.') : '', button.disabled)
  } catch (error) {
    button.disabled = true
    status('paper-status', uiFormat`Could not read local ledger: ${error.message}`, true)
  }
}

$('paper-form').addEventListener('submit', async event => {
  event.preventDefault()
  const form = event.currentTarget
  const button = form.querySelector('button')
  if (button.disabled) return
  const fields = new FormData(form)
  const input = {
    coin: fields.get('coin'), side: fields.get('side'), quantity: Number(fields.get('quantity')),
    price: Number(fields.get('price')), fee: Number(fields.get('fee')),
  }
  button.disabled = true
  try {
    renderPaper(await broker.recordManualFill(input))
    form.reset()
    status('paper-status', uiText('Simulated fill saved locally.'))
  } catch (error) {
    status('paper-status', error.message, true)
  } finally {
    button.disabled = false
  }
})

window.addEventListener('storage', event => {
  if (event.key === PAPER_KEY || event.key === null) refreshPaper()
})
refreshPaper()
void selectHistory(() => fixture, uiText('Synthetic fixture'))

$('export-report').onclick=()=>{if(!report)return;const u=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=u;a.download='continuous-portfolio-research.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)};
