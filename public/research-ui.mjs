import {t as uiText,tr as uiFormat,chartLocale} from "./i18n/runtime.mjs"
import {extraConditionForm} from './condition-form.mjs'
import { chartIndicator, INDICATOR_VERSION, indicatorDefinitions, indicatorFields } from './indicators.mjs'
import { createSnapshot, replaySeries, runBacktest, screenSnapshots, screenByIndicator, screenCombined } from './research.mjs'
import {iconLabel} from './asset-icon.mjs'

const $ = id => document.getElementById(id)
const utc = t => new Date(t).toISOString()
const number = value => value === undefined ? '—' : value.toLocaleString(undefined, { maximumFractionDigits: 12 })

function status(id, message, error = false) {
  $(id).textContent = message
  $(id).classList.toggle('error', error)
}

function rowOf(...values) {
  const row = document.createElement('tr')
  for (const value of values) {
    const cell = row.insertCell()
    if (value instanceof Node) cell.append(value)
    else cell.textContent = value
  }
  return row
}

export function initResearch(app) {
  const snapshots = new Map()
  const tabs = ['chart', 'research', 'replay']
  let current
  let calculated
  let step = 0
  let replayChart
  let replayTimer=null
  const pauseReplay=()=>{if(replayTimer!==null)clearInterval(replayTimer);replayTimer=null;$("replay-play").textContent=uiText("播放")}

  function selectTab(name) {
    if(name!=='replay')pauseReplay()
    for (const tab of tabs) {
      const selected = tab === name
      const button = $(`tab-${tab}`)
      button.setAttribute('aria-selected', String(selected))
      button.tabIndex = selected ? 0 : -1
      $(`view-${tab}`).hidden = !selected
      button.classList.toggle('active', selected)
    }
    if (name === 'chart') app.resizeCharts()
    if (name === 'replay' && current) {
      if (!replayChart) resetReplay()
      replayChart.setStyles(app.theme())
      replayChart.resize()
    }
  }
  for (const [index, tab] of tabs.entries()) {
    const button = $(`tab-${tab}`)
    button.onclick = () => selectTab(tab)
    button.onkeydown = event => {
      const next = {
        ArrowLeft: (index + tabs.length - 1) % tabs.length, ArrowRight: (index + 1) % tabs.length,
        Home: 0, End: tabs.length - 1,
      }[event.key]
      if (next === undefined) return
      event.preventDefault()
      selectTab(tabs[next])
      $(`tab-${tabs[next]}`).focus()
    }
  }
  selectTab('chart')

  function setSnapshot(id) {
    const snapshot = snapshots.get(id)
    if (current?.id === id) return
    pauseReplay()
    current = snapshot
    $('snapshot').value = id
    $('backtest-results').replaceChildren()
    status('backtest-status', '')
    calculated = current && replaySeries(current)
    const metadata = current.metadata
    const source = metadata.source === 'file' ? uiText('本地文件 · 市场由文件声明') : metadata.market.venue==='Binance'?'Binance · '+uiText('浏览器直接连接交易所'):uiText('Hyperliquid 浏览器直连')
    $('snapshot-meta').textContent = [
      metadata.market.id, metadata.period, source, uiFormat`捕获 ${utc(metadata.capturedAt)}`,
      uiFormat`范围 ${utc(metadata.firstOpen)} 至 ${utc(metadata.lastClose)}`,
      uiFormat`${metadata.rowCount} 根区间已结束，排除 ${metadata.excludedOpenBars} 根进行中`,
      uiFormat`缺口 ${metadata.gaps.length} 处，无效 ${metadata.rejected} 条，重复 ${metadata.duplicates} 条`,
      uiFormat`指标 v${metadata.indicatorVersion}`, uiFormat`快照 ${current.id}`,
    ].join(' · ')
    $('backtest-run').disabled = false
    if (!$('view-replay').hidden) resetReplay()
    else if (replayChart) {
      klinecharts.dispose($('replay-chart'))
      replayChart = null
    }
  }

  const extraConditions=extraConditionForm($('screen-extras'),$('screen-add'))
  let extras=[],combine='all'
  let screenSettings={indicator:'RSI',params:[14],field:'p0',op:'all',threshold:null,direction:'desc'}
  for(const [name,config] of Object.entries(indicatorDefinitions))if(name!=='MA')$('screen-indicator').add(new Option(config.title,name))
  $('screen-indicator').value='RSI'
  function screenFields(reset=false){
    const name=$('screen-indicator').value
    if(reset)$('screen-params').value=(indicatorDefinitions[name]?.params??[]).join(',')
    $('screen-params').disabled=name==='close'||indicatorDefinitions[name]?.max===0
    const previous=$('screen-field').value
    try{
      const params=$('screen-params').value.trim()?$('screen-params').value.split(',').map(Number):[]
      const fields=indicatorFields(name,params)
      $('screen-field').replaceChildren(...fields.map(v=>new Option(v,v)))
      if(fields.includes(previous))$('screen-field').value=previous
      $('screen-params').setCustomValidity('')
    }catch(e){$('screen-field').replaceChildren();$('screen-params').setCustomValidity(e.message)}
  }
  $('screen-indicator').onchange=()=>screenFields(true)
  $('screen-params').oninput=()=>screenFields()
  screenFields()
  $('screen-filter').onsubmit=e=>{
    e.preventDefault()
    try{
      const next={indicator:$('screen-indicator').value,params:$('screen-params').value.trim()?$('screen-params').value.split(',').map(Number):[],field:$('screen-field').value,op:$('screen-op').value,threshold:$('screen-threshold').valueAsNumber,direction:$('screen-direction').value}
      const e=extraConditions(),m=$('screen-combine').value
      screenCombined([...snapshots.values()],next,e,m)
      extras=e;combine=m;screenSettings=next;updateResults()
    }catch(error){status('screen-status',error.message,true)}
  }
  function updateResults() {
    $('snapshot').replaceChildren(...[...snapshots.values()].map(({ id, metadata }) =>
      new Option(`${metadata.market.coin} · ${metadata.market.type} · ${metadata.period} · ${utc(metadata.lastClose)} · ${id.slice(0, 8)}`, id)))
    const all=[...snapshots.values()]
    const {matches,missing,total,engineVersion,coverage}=screenCombined(all,screenSettings,extras,combine)
    const byId=new Map(screenSnapshots(all).map(r=>[r.id,r]))
    $('screen-value-title').textContent=screenSettings.indicator+' / '+screenSettings.field
    status('screen-status',uiText('匹配 ')+matches.length+' / '+total+uiText(' · 指标缺失 ')+missing+uiText(' · 引擎 v')+engineVersion+(coverage?' · '+(combine==='all'?uiText('全部'):uiText('任一'))+' · '+coverage.map(x=>x.condition.indicator+'/'+x.condition.field+uiText(' 缺失 ')+x.missing).join('；'):''))
    $('screen-results').replaceChildren(...matches.map(match => {
      const result=byId.get(match.id)
      const button = document.createElement('button')
      button.textContent = result.id.slice(0, 8)
      button.title = uiFormat`回放 ${result.market} 快照 ${result.id}`
      button.onclick = () => {
        setSnapshot(result.id)
        selectTab('replay')
        $('tab-replay').focus()
      }
      const snapshot=snapshots.get(result.id),coin=snapshot?.metadata.source==='file'?null:snapshot?.metadata.market?.coin
      const identity=coin?{coin,ticker:coin,dex:coin.includes(':')?coin.split(':')[0]:'',source:coin.startsWith('@')?'spot':'perp'}:null
      return rowOf(iconLabel(identity,result.market,16), result.period, utc(result.lastClose), number(result.close),
        number(result.sma), number(result.rsi), number(result.volume), result.gapCount, match.value===null?uiText('—（缺失）'):number(match.value), button)
    }))
    if (current) $('snapshot').value = current.id
    $('replay-start-actions').hidden=snapshots.size>0
  }

  async function capture(spec, feed) {
    if (!feed?.rows.length) throw new Error(uiFormat`${spec.coin} · 尚无图表历史`)
    return createSnapshot(spec, feed.rows, {
      capturedAt: Date.now(), source: 'browser', retrievedAt: Math.max(feed.snapshotAt ?? 0, feed.liveAt ?? 0, feed.olderAt ?? 0),
      rejected: feed.rejected, duplicates: feed.duplicates,
    })
  }

  function addSnapshots(items) {
    if (!items.length) return
    for (const snapshot of items) snapshots.set(snapshot.id, snapshot)
    updateResults()
    setSnapshot(items.at(-1).id)
  }

  $('replay-capture-current').onclick=async()=>{
    try{const spec=app.activeSpec();addSnapshots([await capture(spec,app.getFeed(spec))]);status('replay-start-status',uiText('已捕获当前图表'))}
    catch(error){status('replay-start-status',error.message,true)}
  }
  $('replay-import-history').onclick=()=>$('import-history').click()
  $('capture').onclick = async () => {
    try {
      const spec = app.activeSpec()
      addSnapshots([await capture(spec, app.getFeed(spec))])
      status('research-status', uiText('已捕获当前图表'))
    } catch (error) {
      status('research-status', error.message, true)
    }
  }

  $('capture-watch').onclick = async () => {
    const { period } = app.activeSpec()
    const coins = app.watch()
    if (!coins.length) {
      status('research-status', uiText('自选列表为空'), true)
      return
    }
    const connected = app.isConnected()
    $('capture-watch').disabled = true
    status('research-status', uiText('正在捕获自选快照…'))
    const results = []
    const failures = []
    try {
      for (const coin of coins) {
        const spec = { coin, period }
        try {
          const feed = connected && app.isConnected() ? await app.getHistory(spec) : app.getFeed(spec)
          results.push(await capture(spec, feed))
        } catch (error) {
          failures.push(error.message.startsWith(coin) ? error.message : `${coin} · ${error.message}`)
        }
      }
      addSnapshots(results)
      status('research-status', uiFormat`已捕获 ${results.length} 个快照${failures.length ? uiFormat`。失败：${failures.join('；')}` : ''}`, !!failures.length)
    } finally {
      $('capture-watch').disabled = false
    }
  }

  $('import-history').onclick = () => $('history-file').click()
  $('history-file').onchange = async event => {
    const file = event.target.files[0]
    event.target.value = ''
    if (!file) return
    try {
      if (file.size > 3_000_000) throw new Error(uiText('历史文件上限为 3 MB'))
      const data = JSON.parse(await file.text())
      if (!data || !Array.isArray(data.rows) || data.rows.length > 5_000) {
        throw new Error(uiText('需要包含 coin、period、rows 的 JSON，最多 5,000 根蜡烛'))
      }
      addSnapshots([await createSnapshot(data, data.rows, { capturedAt: Date.now(), source: 'file' })])
      status($('view-replay').hidden?'research-status':'replay-start-status', uiFormat`已导入 ${file.name}`)
    } catch (error) {
      status($('view-replay').hidden?'research-status':'replay-start-status', error.message, true)
    }
  }

  $('snapshot').onchange = event => setSnapshot(event.target.value)

  function updateFrame() {
    const bar = current.rows[step]
    $('replay-reset').disabled = step === 0
    $('replay-next').disabled = step >= current.rows.length - 1
    $('replay-play').disabled=$('replay-next').disabled
    if($('replay-next').disabled)pauseReplay()
    $('replay-position').textContent = `${step + 1} / ${current.rows.length} · ${utc(bar.timestamp)}`
    const labels = {
      SMA: { p0: '20', p1: '50' }, EMA: { p0: '20', p1: '50' }, RSI: { p0: '14' },
      ATR: { p0: '14' }, MACD: { macd: 'MACD', signal: 'Signal', histogram: 'Histogram' },
      VOL: { volume: uiText('量'), p0: 'MA 5', p1: 'MA 10', p2: 'MA 20' },
    }
    const renderIndicators = entries => entries.map(([name, series]) => {
      const fields = Object.entries(labels[name] ?? Object.fromEntries(Object.keys(series[step]).map(key=>[key,key]))).map(([key, label]) => `${label} ${number(series[step][key])}`)
      return `${name} ${fields.join(' / ')}`
    }).join(' · ')
    const entries=Object.entries(calculated),common=new Set(Object.keys(labels))
    $('replay-indicators').textContent=renderIndicators(entries.filter(([name])=>common.has(name)))
    $('replay-extra-indicators').textContent=renderIndicators(entries.filter(([name])=>!common.has(name)))
  }

  function resetReplay() {
    pauseReplay()
    if (replayChart) klinecharts.dispose($('replay-chart'))
    const interval = current.metadata.interval
    replayChart = klinecharts.init($('replay-chart'), { styles: app.theme(), timezone: 'UTC', locale:chartLocale })
    replayChart.createIndicator(chartIndicator({ name: 'SMA', interval }), true, { id: 'candle_pane' })
    replayChart.createIndicator(chartIndicator({ name: 'VOL', interval }), false)
    step = 0
    replayChart.applyNewData([current.rows[step]], false)
    updateFrame()
  }

  $('replay-reset').onclick = resetReplay
  $('replay-next').onclick = () => {
    if(!current||!replayChart||step>=current.rows.length-1)return
    step++
    replayChart.updateData(current.rows[step])
    replayChart.scrollToRealTime()
    updateFrame()
  }

  $('replay-play').onclick=()=>{
   if(replayTimer!==null){pauseReplay();return}
   if(!current||step>=current.rows.length-1)return
   $('replay-play').textContent=uiText('暂停')
   replayTimer=setInterval(()=>$('replay-next').click(),1000/Number($('replay-speed').value))
  }
  $('replay-speed').onchange=()=>{if(replayTimer!==null){pauseReplay();$('replay-play').click()}}
  const reasons = {
    cross: uiText('策略退出信号'), 'stop-open': uiText('开盘跳过止损'), 'target-open': uiText('开盘跳过止盈'),
    'stop-first': uiText('同根 · 止损优先'), 'target-first': uiText('同根 · 止盈优先'), stop: uiText('止损'), target: uiText('止盈'),
  }
  $('backtest-form').onsubmit = event => {
    event.preventDefault()
    $('backtest-results').replaceChildren()
    const data = new FormData(event.currentTarget)
    const settings = Object.fromEntries([...data].map(([key, value]) =>
      [key, ['ambiguity','strategy'].includes(key) ? value : Number(value)]))
    try {
      const result = runBacktest(current, settings)
      $('backtest-results').replaceChildren(...result.trades.map(trade =>
        rowOf(utc(trade.entryTime), utc(trade.exitTime), number(trade.entry), number(trade.exit),
          number(trade.entryFee + trade.exitFee), number(trade.net), reasons[trade.reason])))
      const summary = [
        uiFormat`策略 ${result.metadata.settings.strategy}`,
        uiFormat`${result.trades.length} 笔已平仓 · 已实现净盈亏 ${number(result.realized)} USD`,
        uiFormat`同根歧义 ${result.ambiguousBars} 次`,
        uiFormat`单边费用 ${settings.feeBps} bps · 单边滑点 ${settings.slippageBps} bps`,
        uiFormat`指标 v${INDICATOR_VERSION} · 回测 v${result.metadata.backtestVersion} · 快照 ${result.metadata.snapshotId.slice(0, 12)}`,
      ]
      if (result.openPosition) summary.push(uiFormat`期末持仓按收盘价估值，未实现 ${number(result.openPosition.unrealized)} USD（含入场费用）`)
      if (result.pendingAtEnd) summary.push(uiText('末根有待执行信号，快照内无下一根开盘'))
      status('backtest-status', summary.join(' · '))
    } catch (error) {
      status('backtest-status', error.message, true)
    }
  }
  return {pause:pauseReplay}

}
