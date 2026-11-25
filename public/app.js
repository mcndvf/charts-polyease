import {CHART_TYPES,chartSpec,rendererStyles,displayRows} from './chart-types.mjs'
import {
  candleState, importCandidates, intervals, market, mergeHistory, repairObservedHistory, shouldRepairGap, sameCandle, normalizeCandle,
  normalizeHistory, seedCoins, seriesKey, summarizeBars,
} from './market.mjs'
import { alignTimeRange, cursorPosition, mountDrawings, visibleTimes } from './chart-behavior.mjs'
import { chartIndicator, indicatorDefinitions, registerSharedIndicators } from './indicators.mjs'
import { initResearch } from './research-ui.mjs'
import { workspaceKey } from './workspace.mjs'

const $ = id => document.getElementById(id)
// Explicit local diagnostic mode: bounded, no network or sensitive payloads.
const diagnostics = new URLSearchParams(location.hash.slice(1)).get('diagnostics') === '1'
let diagnosticSamples = 0
function measureDispatch(start,duplicate){
  if(!diagnostics)return
  if(diagnosticSamples>=512){performance.clearMeasures('charts-candle-dispatch');diagnosticSamples=0}
  performance.measure('charts-candle-dispatch',{start,end:performance.now(),detail:{duplicate}})
  diagnosticSamples++
}

const API = 'https://api.hyperliquid.xyz/info'
const WS = 'wss://api.hyperliquid.xyz/ws'
const periods = Object.keys(intervals)
const layouts = [1, 2, 4, 8, 16]
const utc = t => new Date(t).toISOString()
const defaultPane = () => ({
  coin: 'BTC', period: '1h',
  indicators: [{ name: 'MA', calcParams: [20, 50] }, { name: 'VOL' }],
  drawingsByMarket: {}, chart: chartSpec(),
})

let saved
try { saved = JSON.parse(localStorage.getItem(workspaceKey) || 'null') } catch {}
const state = {
  layout: 1, watch: [...seedCoins], panes: [defaultPane()], theme: 'dark',
  syncSymbol: true, syncPeriod: false, syncCursor: false, syncRange: false,
  ...saved,
}
if (!layouts.includes(Number(state.layout))) state.layout = 1
for (const pane of state.panes) {
  pane.chart=chartSpec(pane.chart)
  pane.drawingsByMarket ??= { [market(pane.coin).id]: pane.drawings ?? [] }
  delete pane.drawings
  for (const indicator of pane.indicators) {
    if (indicator.name === 'SMA') indicator.name = 'KLINE_SMA'
  }
}
let active = 0
let charts = []
const known = new Set([...seedCoins, ...state.watch, ...state.panes.map(pane => pane.coin)])
const feeds = new Map()
const quotes = new Map()
let connected = false
let connection = 0
let socket = null
let subscribed = new Map()
let reconnectTimer
let dialogAction
let aligningRange = false
let cursor

function persist() {
  try { localStorage.setItem(workspaceKey, JSON.stringify(state)) } catch {
    notice('无法保存到此浏览器', true)
  }
}

function notice(message, error = false) {
  $('status').textContent = message
  $('status').classList.toggle('error', error)
}

async function api(body) {
  const response = await fetch(API, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body), signal: AbortSignal.timeout(15_000),
  })
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  return response.json()
}

function getFeed(spec) {
  return feeds.get(seriesKey(spec))
}

function setSelect() {
  const select = $('symbol')
  select.replaceChildren(...[...known].sort().map(coin => new Option(`${coin} · Hyperliquid PERP`, coin)))
  select.value = state.panes[active].coin
}

function updateToolbar() {
  setSelect()
  $('layout').value = state.layout
  const spec=state.panes[active].chart
  $('chart-type').value=spec.type
  $('indicator').disabled=$('settings').disabled=spec.type==='heikin'
  $('indicator').title=spec.type==='heikin'?'合成显示：指标保留原设置，暂不叠加；研究和提醒使用真实行情':''
  for (const option of ['syncSymbol', 'syncPeriod', 'syncCursor', 'syncRange']) {
    $(option).checked = state[option]
  }
  for (const button of $('periods').children) {
    button.classList.toggle('active', button.dataset.period === state.panes[active].period)
  }
}

function setText(node,text){if(node.textContent!==text)node.textContent=text}
function refreshWatchQuotes(){
  for(const [coin,value] of watchValues){
    const quote=quotes.get(coin)
    setText(value,quote?quote.value.toLocaleString(undefined,{maximumFractionDigits:12}):'—')
    if(quote){
      const title=`接收时间（浏览器 UTC） ${utc(quote.receivedAt)}`
      if(value.title!==title)value.title=title
    }else if(value.title)value.removeAttribute('title')
  }
  setText($('quoteKind'),socket?.readyState===1?'中间价 · 最新接收':'中间价 · 离线')
}
const watchValues=new Map()
function watchRender() {
  const watch = $('watchlist')
  watch.replaceChildren()
  watchValues.clear()
  for (const coin of state.watch) {
    const row = document.createElement('div')
    row.className = 'watchRow'
    const label = document.createElement('span')
    label.textContent = coin
    const venue = document.createElement('small')
    venue.textContent = 'Hyperliquid · PERP'
    label.append(venue)
    const value = document.createElement('span')
    watchValues.set(coin,value)
    const remove = document.createElement('button')
    remove.textContent = '×'
    remove.title = '移除'
    remove.onclick = event => {
      event.stopPropagation()
      state.watch = state.watch.filter(item => item !== coin)
      persist()
      watchRender()
    }
    row.append(label, value, remove)
    row.onclick = () => changeCoin(coin)
    watch.append(row)
  }
  refreshWatchQuotes()
}

function describe(i) {
  const pane = state.panes[i]
  const mounted = charts[i]
  const feed = getFeed(pane)
  const rows = feed?.rows ?? []
  const last = rows.at(-1)
  const gaps = feed?.gaps ?? []
  const status = mounted.error ? `历史请求失败 · ${mounted.error}` :
    mounted.loading ? '加载历史' :
    !connected ? '未连接' :
    socket?.readyState !== 1 ? '行情推送离线' :
    feed?.liveAt ? '已接收推送' : '历史快照'
  const finality = last && (candleState(last, Date.now()) === 'open' ? '进行中' : '区间已结束')
  setText(mounted.title,`${pane.coin} / USD · ${pane.period} · ${CHART_TYPES[pane.chart.type]} · Hyperliquid 永续`)
  setText(mounted.status,last ? `${status} · UTC · ${finality}${gaps.length ? ` · ${gaps.length} 处缺口` : ''}` : status)
  if (i !== active) return
  const detail = $('detail')
  if (!last) {
    detail.textContent = `${market(pane.coin).id} · ${pane.period} · UTC。尚无蜡烛数据。`
    return
  }
  const lines = [
    `${market(pane.coin).id} · ${pane.period} · 成交价`,
    `${rows.length} 根 · 首根开盘 ${utc(rows[0].timestamp)}`,
    `末根 ${utc(last.timestamp)} 至 ${utc(last.closeTime)}（含结束毫秒）`,
    `${finality} · 按浏览器时钟判断，来源未提供最终确认。`,
    `内部缺口 ${gaps.length} 处${gaps.length ? ` · 首处预期 ${utc(gaps[0].expected)}，实际 ${utc(gaps[0].actual)}` : ''}。覆盖范围以外未验证。`,
  ]
  if(pane.chart.type==='heikin')lines.unshift('Heikin Ashi 合成显示 · 指标暂隐藏 · 下列详情、研究、提醒使用原始真实K线 · 以当前可用窗口首根为递归种子。')
  if (feed?.rejected || feed?.duplicates) lines.push(`已过滤 ${feed.rejected} 条无效记录，合并 ${feed.duplicates} 条重复记录。`)
  if (feed?.snapshotAt) lines.push(`历史接收 ${utc(feed.snapshotAt)}`)
  if (feed?.liveAt) lines.push(`最近推送接收 ${utc(feed.liveAt)}`)
  if (feed?.repairStatus) lines.push(feed.repairStatus)
  detail.replaceChildren(...lines.map(line => {
    const node = document.createElement('span')
    node.textContent = line
    return node
  }))
}

function selectPane(i) {
  active = i
  charts.forEach((mounted, index) => mounted.el.classList.toggle('selected', index === i))
  updateToolbar()
  describe(i)
}

function addIndicator(mounted, setting) {
  const spec = chartIndicator({ ...setting, interval: mounted.interval })
  const main = ['MA', 'EMA', 'SMA', 'BOLL', 'SAR', 'BBI', 'KLINE_SMA', 'WMA', 'DONCHIAN', 'VWAP', 'AVP','HMA','SUPERTREND','ICHIMOKU','KELTNER'].includes(setting.name)
  mounted.chart.createIndicator(spec, main, main ? { id: 'candle_pane' } : undefined)
}

function refreshCursor() {
  charts.forEach((mounted, i) => {
    const x = state.syncCursor && cursor && i !== cursor.source
      ? cursorPosition(mounted.chart, intervals[state.panes[i].period], cursor.timestamp) : null
    mounted.marker.hidden = x === null
    if (x !== null) mounted.marker.style.left = `${x}px`
  })
}

function syncRange(source) {
  if (!state.syncRange || aligningRange) return
  const range = visibleTimes(charts[source].chart, intervals[state.panes[source].period])
  if (!range) return
  aligningRange = true
  try {
    charts.forEach((mounted, i) => {
      if (i !== source) alignTimeRange(mounted.chart, intervals[state.panes[i].period], range)
    })
  } finally {
    aligningRange = false
    refreshCursor()
  }
}

function flushDrawings() {
  charts.forEach(mounted => mounted.drawings.flush())
}

function render() {
  const root = $('charts')
  for (const mounted of charts) {
    mounted.drawings.dispose()
    mounted.observer.disconnect()
    klinecharts.dispose(mounted.canvas)
  }
  charts = []
  cursor = null
  root.replaceChildren()
  const count = Number(state.layout)
  while (state.panes.length < count) {
    state.panes.push({ ...defaultPane(), period: periods[state.panes.length % periods.length] })
  }
  active = Math.min(active, count - 1)
  root.style.gridTemplateColumns = `repeat(${count === 1 ? 1 : count <= 4 ? 2 : 4},minmax(0,1fr))`
  for (let i = 0; i < count; i++) {
    const pane = state.panes[i]
    const el = document.createElement('article')
    el.className = 'pane'
    const head = document.createElement('div')
    head.className = 'paneHeader'
    const title = document.createElement('b')
    const status = document.createElement('span')
    head.append(title, status)
    const canvas = document.createElement('div')
    canvas.className = 'canvas'
    el.append(head, canvas)
    root.append(el)

    const chart = klinecharts.init(canvas, { styles: state.theme, timezone: 'UTC' })
    chart.setStyles(rendererStyles(pane.chart))
    const marker = document.createElement('div')
    marker.className = 'sync-cursor'
    marker.hidden = true
    marker.setAttribute('aria-hidden', 'true')
    canvas.append(marker)
    const observer = new ResizeObserver(() => {
      chart.resize()
      refreshCursor()
    })
    observer.observe(canvas)
    const records = pane.drawingsByMarket[market(pane.coin).id] ??= []
    const drawings = mountDrawings(chart, records, intervals[pane.period], persist)
    const mounted = { el, canvas, chart, observer, drawings, title, status, marker, interval: intervals[pane.period],spec:pane.chart }
    charts.push(mounted)
    el.addEventListener('pointerdown', () => selectPane(i))
    canvas.addEventListener('pointerleave', () => {
      if (cursor?.source === i) {
        cursor = null
        refreshCursor()
      }
    })
    chart.subscribeAction('onCrosshairChange', event => {
      const timestamp = chart.getDataList()[event.realDataIndex]?.timestamp
      cursor = Number.isFinite(timestamp) ? { source: i, timestamp } : null
      refreshCursor()
    })
    const navigation = () => {
      if (aligningRange) return
      syncRange(i)
      refreshCursor()
    }
    chart.subscribeAction('onScroll', navigation)
    chart.subscribeAction('onZoom', navigation)
    if(pane.chart.type!=='heikin')for (const setting of pane.indicators) addIndicator(mounted, setting)
    const feed = getFeed(pane)
    if (feed?.rows.length) showHistory(mounted, feed.rows)
    describe(i)
  }
  selectPane(active)
  persist()
  if (connected) refresh()
}

function showHistory(mounted, rows) {
  const decimals = rows.slice(-100).reduce((max, row) => {
    const digits = [row.open, row.high, row.low, row.close].map(value => {
      const [base, exponent = 0] = String(value).split('e')
      return (base.split('.')[1]?.length ?? 0) - Number(exponent)
    })
    return Math.max(max, ...digits)
  }, 2)
  mounted.chart.setPriceVolumePrecision(Math.min(12, decimals), 2)
  mounted.chart.applyNewData(displayRows(rows,mounted.spec,mounted.interval), false)
}

async function getHistory(spec, force = false, repair = false) {
  const key = seriesKey(spec)
  const feed = feeds.get(key) ?? {
    rows: [], pending: new Map(), gaps: [], rejected: 0, duplicates: 0,
  }
  feeds.set(key, feed)
  if (feed.request) return feed.request
  const now = Date.now()
  if (!force && feed.rows.length && now - feed.snapshotAt < 15_000) return feed
  const session = connection
  feed.pending.clear()
  feed.request = api({
    type: 'candleSnapshot',
    req: { coin: spec.coin, interval: spec.period, startTime: now - 500 * intervals[spec.period], endTime: now },
  }).then(raw => {
    if (!connected || session !== connection) return null
    const { rows, rejected, duplicates } = normalizeHistory(raw, spec)
    if (!rows.length) throw new Error('无历史行情')
    feed.rows = repair ? repairObservedHistory(feed.rows, rows, feed.pending.values()) : mergeHistory(rows, feed.pending.values()).slice(-600)
    feed.snapshotAt = Date.now()
    feed.rejected = rejected
    feed.duplicates = duplicates
    feed.gaps = summarizeBars(feed.rows, intervals[spec.period])
    return feed
  }).finally(() => {
    feed.request = null
    feed.pending.clear()
  })
  return feed.request
}

async function repairGap(spec,feed){
  const now=Date.now(),interval=intervals[spec.period],session=connection
  if(!connected||!shouldRepairGap(feed,now,interval))return
  feed.lastRepairAt=now;feed.repairStatus='已发现行情缺口 · 正在请求历史补缺'
  const update=()=>charts.forEach((_,i)=>{if(seriesKey(state.panes[i])===seriesKey(spec))describe(i)})
  update()
  try{
    const result=await getHistory(spec,true,true)
    if(!result||session!==connection||feeds.get(seriesKey(spec))!==feed)return
    feed.repairStatus=feed.gaps.length?'历史补缺后仍有 '+feed.gaps.length+' 处缺口':'历史补缺完成（已观测窗口内）'
    charts.forEach((mounted,i)=>{
      if(seriesKey(state.panes[i])!==seriesKey(spec))return
      const range=visibleTimes(mounted.chart,interval)
      const atTail=mounted.chart.getVisibleRange().to>=mounted.chart.getDataList().length
      showHistory(mounted,feed.rows)
      if(range&&!atTail){aligningRange=true;try{alignTimeRange(mounted.chart,interval,range)}finally{aligningRange=false}}
    })
  }catch(e){if(session===connection)feed.repairStatus='历史补缺失败 · '+e.message}
  finally{if(session===connection)update()}
}

async function loadPane(i, force) {
  const mounted = charts[i]
  const { coin, period } = state.panes[i]
  const session = connection
  mounted.loading = true
  mounted.error = null
  describe(i)
  try {
    const feed = await getHistory({ coin, period }, force)
    if (!feed || session !== connection || charts[i] !== mounted) return
    const current = mounted.chart.getDataList()
    if (current.length !== feed.rows.length || current.some((row, index) => row !== feed.rows[index])) {
      showHistory(mounted, feed.rows)
      if (state.syncRange && active !== i) syncRange(active)
    }
  } catch (error) {
    if (session === connection) mounted.error = error.message
  } finally {
    if (session === connection && charts[i] === mounted) {
      mounted.loading = false
      describe(i)
    }
  }
}

function refresh(force = false) {
  charts.forEach((_, i) => loadPane(i, force))
  subscriptions()
}

function changeCoin(coin) {
  if (!known.has(coin)) return
  charts.forEach((_, i) => {
    if (i === active || state.syncSymbol) state.panes[i].coin = coin
  })
  render()
}

function changePeriod(period) {
  charts.forEach((_, i) => {
    if (i === active || state.syncPeriod) state.panes[i].period = period
  })
  render()
}

function subscriptions() {
  if (socket?.readyState !== 1) return
  const wanted = new Map(charts.map((_, i) => {
    const pane = state.panes[i]
    return [seriesKey(pane), { type: 'candle', coin: pane.coin, interval: pane.period }]
  }))
  for (const [key, subscription] of subscribed) {
    if (!wanted.has(key)) {
      socket.send(JSON.stringify({ method: 'unsubscribe', subscription }))
      subscribed.delete(key)
    }
  }
  for (const [key, subscription] of wanted) {
    if (!subscribed.has(key)) {
      socket.send(JSON.stringify({ method: 'subscribe', subscription }))
      subscribed.set(key, subscription)
    }
  }
}

function receiveCandle(raw) {
  if (!raw) return
  const start=diagnostics?performance.now():0
  const spec = { coin: raw.s, period: raw.i }
  const feed = getFeed(spec)
  if (!feed || !subscribed.has(seriesKey(spec))) return
  const row = normalizeCandle(raw, spec)
  if (!row) return
  if (feed.request) feed.pending.set(row.timestamp, row)
  const last = feed.rows.at(-1)
  if (!last || row.timestamp < last.timestamp) return
  if(sameCandle(last,row)){
    feed.liveAt=Date.now()
    charts.forEach((_,i)=>{if(seriesKey(state.panes[i])===seriesKey(spec))describe(i)})
    if(feed.gaps.length)void repairGap(spec,feed)
    measureDispatch(start,true)
    return
  }
  if (row.timestamp === last.timestamp) feed.rows[feed.rows.length - 1] = row
  else feed.rows.push(row)
  // Keep the chart and captured research data on the same bounded history.
  const trimmed = feed.rows.length > 600
  if (trimmed) feed.rows.shift()
  feed.liveAt = Date.now()
  if (row.timestamp > last.timestamp) feed.gaps = summarizeBars(feed.rows, intervals[spec.period])
  charts.forEach((mounted, i) => {
    if (seriesKey(state.panes[i]) !== seriesKey(spec) || !mounted.chart.getDataList().length) return
    if (trimmed || mounted.spec.type==='heikin') {
      const range = visibleTimes(mounted.chart, intervals[spec.period])
      const atTail = mounted.chart.getVisibleRange().to >= mounted.chart.getDataList().length
      showHistory(mounted, feed.rows)
      if (range && !atTail) {
        aligningRange = true
        try { alignTimeRange(mounted.chart, intervals[spec.period], range) }
        finally { aligningRange = false }
      }
    } else {
      mounted.chart.updateData(row)
    }
    describe(i)
  })
  refreshCursor()
  if(feed.gaps.length)void repairGap(spec,feed)
  measureDispatch(start,false)
}

function openSocket() {
  const stream = new WebSocket(WS)
  socket = stream
  subscribed = new Map()
  stream.onopen = () => {
    if (socket !== stream) return
    notice('已连接 · Hyperliquid')
    subscriptions()
    stream.send(JSON.stringify({ method: 'subscribe', subscription: { type: 'allMids' } }))
    watchRender()
    charts.forEach((_, i) => describe(i))
  }
  stream.onmessage = event => {
    if (socket !== stream) return
    let message
    try { message = JSON.parse(event.data) } catch { return }
    if (message.channel === 'allMids') {
      const receivedAt = Date.now()
      for (const [coin, raw] of Object.entries(message.data?.mids ?? {})) {
        const value = Number(raw)
        if (known.has(coin) && Number.isFinite(value) && value > 0) quotes.set(coin, { value, receivedAt })
      }
      refreshWatchQuotes()
    }
    if (message.channel === 'candle') receiveCandle(message.data)
  }
  stream.onclose = () => {
    if (socket !== stream || !connected) return
    notice('行情断开 · 自动重连', true)
    watchRender()
    charts.forEach((_, i) => describe(i))
    reconnectTimer = setTimeout(() => {
      openSocket()
      refresh(true)
    }, 5_000)
  }
  stream.onerror = () => stream.close()
}

async function connect() {
  const session = ++connection
  if (connected) {
    connected = false
    clearTimeout(reconnectTimer)
    const stream = socket
    socket = null
    stream?.close()
    // Preserve already displayed data while rejecting in-flight results.
    for (const [key, feed] of feeds) feeds.set(key, { ...feed, request: null, pending: new Map() })
    notice('已断开 · 保留最近收到的数据', true)
    $('connect').textContent = '连接 Hyperliquid'
    charts.forEach((mounted, i) => {
      mounted.loading = false
      mounted.error = null
      describe(i)
    })
    watchRender()
    return
  }
  connected = true
  $('connect').textContent = '断开连接'
  notice('正在连接交易所…')
  openSocket()
  refresh(true)
  try {
    const meta = await api({ type: 'meta' })
    if (session !== connection) return
    for (const item of meta.universe ?? []) {
      if (!item.isDelisted && typeof item.name === 'string') known.add(item.name)
    }
    setSelect()
  } catch (error) {
    if (session === connection) notice(`标的列表获取失败：${error.message}`, true)
  }
}

function showDialog(title, body, onConfirm) {
  $('dialogTitle').textContent = title
  $('dialogBody').replaceChildren(body)
  dialogAction = onConfirm
  $('dialog').returnValue = ''
  $('dialog').showModal()
}

$('dialog').addEventListener('close', () => {
  if ($('dialog').returnValue === 'default') dialogAction?.()
  dialogAction = null
})
$('connect').onclick = connect
$('symbol').onchange = event => changeCoin(event.target.value)
for(const [type,label] of Object.entries(CHART_TYPES))$('chart-type').add(new Option(label,type))
$('chart-type').onchange=e=>{
 const pane=state.panes[active];pane.chart={...pane.chart,type:e.target.value};render()
}
$('chart-settings').onclick=()=>{
 const pane=state.panes[active],spec=pane.chart,wrap=document.createElement('div');
 const fields={};
 function control(key,title,options){
  const label=document.createElement('label');label.textContent=title+' ';
  const node=document.createElement('select');for(const [v,t] of options)node.add(new Option(t,v));node.value=spec[key];label.append(node);wrap.append(label);fields[key]=node
 }
 control('scale','价格坐标',[['normal','普通'],['log','对数'],['percentage','百分比（图表基准）']]);
 control('side','价格轴位置',[['right','右侧'],['left','左侧']]);
 const reverse=document.createElement('input');reverse.type='checkbox';reverse.checked=spec.reverse;
 const r=document.createElement('label');r.append(reverse,' 反转价格轴');wrap.append(r);
 for(const [key,title,defaultValue] of [['up','上涨色','#26a69a'],['down','下跌色','#ef5350'],['line','线图色','#548bf5']]){
  const l=document.createElement('label'),n=document.createElement('input');n.type='color';n.value=spec[key]??defaultValue;l.append(title+' ',n);wrap.append(l);fields[key]=n
 }
 showDialog('当前图表设置',wrap,()=>{pane.chart={...spec,...Object.fromEntries(Object.entries(fields).map(([k,n])=>[k,n.value])),reverse:reverse.checked};render()})
}
$('layout').onchange = event => {
  state.layout = Number(event.target.value)
  render()
}
for (const option of ['syncSymbol', 'syncPeriod', 'syncCursor', 'syncRange']) {
  $(option).onchange = event => {
    state[option] = event.target.checked
    if (option === 'syncCursor') refreshCursor()
    if (option === 'syncRange') syncRange(active)
    persist()
  }
}
$('save').onclick = () => {
  flushDrawings()
  persist()
  notice('工作区已保存在此浏览器')
}
$('theme').onclick = () => {
  state.theme = state.theme === 'dark' ? 'light' : 'dark'
  document.body.classList.toggle('light', state.theme === 'light')
  charts.forEach(mounted => {mounted.chart.setStyles(state.theme);mounted.chart.setStyles(rendererStyles(mounted.spec))})
  persist()
}

for (const period of periods) {
  const button = document.createElement('button')
  button.textContent = period
  button.dataset.period = period
  button.onclick = () => changePeriod(period)
  $('periods').append(button)
}
registerSharedIndicators(klinecharts)
for (const name of new Set([...klinecharts.getSupportedIndicators().filter(name => name !== 'SMA' && !name.startsWith('PE_')), ...Object.keys(indicatorDefinitions).filter(name=>name!=='SMA')])) {
  const label = name === 'MA' ? 'SMA' : ['AVP','PVT','CR','EMV'].includes(name) ? indicatorDefinitions[name].title : name === 'VOL' ? 'Volume' : name
  $('indicator').add(new Option(label, name))
}
$('indicator').onchange = event => {
  const name = event.target.value
  if (!name) return
  const pane = state.panes[active]
  if (!pane.indicators.some(setting => setting.name === name)) {
    pane.indicators.push({ name })
    addIndicator(charts[active], { name })
    persist()
  }
  event.target.value = ''
}
$('settings').onclick = () => {
  const pane = state.panes[active]
  const wrap = document.createElement('div')
  const fields = pane.indicators.map(setting => {
    const label = document.createElement('label')
    const config = indicatorDefinitions[setting.name]
    label.textContent = `${config?.title ?? setting.name} 参数（逗号分隔）`
    const input = document.createElement('input')
    input.type = 'text'
    input.value = (setting.calcParams ?? config?.params ?? []).join(',')
    input.disabled = config?.max === 0
    const remove = document.createElement('input')
    remove.type = 'checkbox'
    label.append(input, remove, document.createTextNode('移除'))
    wrap.append(label)
    return { setting, input, remove }
  })
  showDialog('当前图表指标', wrap, () => {
    pane.indicators = fields.filter(field => !field.remove.checked).map(({ setting, input }) => {
      if (input.disabled) return setting
      if (!input.value.trim()) return { name: setting.name }
      const params = input.value.split(',').map(Number)
      const override = { name: setting.name, calcParams: params }
      try {
        chartIndicator(override, true)
        return override
      } catch (error) {
        notice(error.message, true)
        return setting
      }
    })
    render()
  })
}

document.querySelectorAll('[data-draw]').forEach(button => {
  button.onclick = () => {
    const mounted = charts[active]
    if (!mounted.chart.getDataList().length) {
      notice('请先加载蜡烛数据再绘图', true)
      return
    }
    mounted.drawings.add({ name: button.dataset.draw })
  }
})
$('clearDraw').onclick = () => charts[active].drawings.clear()
$('resetView').onclick = () => charts[active].chart.scrollToRealTime()
$('add').onclick = () => {
  const select = document.createElement('select')
  for (const coin of [...known].sort()) select.add(new Option(`${coin} · Hyperliquid PERP`, coin))
  showDialog('添加自选标的', select, () => {
    if (state.watch.includes(select.value)) return
    state.watch.push(select.value)
    persist()
    watchRender()
  })
}
$('import').onclick = () => $('file').click()
$('file').onchange = async event => {
  const file = event.target.files[0]
  event.target.value = ''
  if (!file) return
  if (file.size > 256_000) {
    notice('导入文件上限为 256 KB', true)
    return
  }
  let raw
  try { raw = await file.text() } catch {
    notice('无法读取标的文件', true)
    return
  }
  const tokens = [...new Set(raw.split(/[,;\s]+/).map(token => token.replace(/^"|"$/g, '')).filter(Boolean))]
  if (tokens.length > 300) {
    notice('每次最多导入 300 个标的', true)
    return
  }
  const wrap = document.createElement('div')
  const fields = tokens.map(token => {
    const label = document.createElement('label')
    label.textContent = token
    const select = document.createElement('select')
    const candidates = importCandidates(token, known)
    select.add(new Option(candidates.length ? '跳过 · 请选择映射' : '跳过 · 无可用市场', ''))
    for (const candidate of candidates) {
      const prefix = candidate.match === 'alias' ? '近似映射 · ' : ''
      select.add(new Option(prefix + market(candidate.coin).id, candidate.coin))
    }
    label.append(select)
    wrap.append(label)
    return select
  })
  showDialog('确认每项导入市场', wrap, () => {
    state.watch = [...new Set([...state.watch, ...fields.map(select => select.value).filter(Boolean)])]
    persist()
    watchRender()
  })
}
setInterval(() => {
  $('clock').textContent = utc(Date.now()).slice(11, 19) + ' UTC'
  charts.forEach((_, i) => describe(i))
}, 1_000)
setInterval(() => {
  if (socket?.readyState === 1) socket.send(JSON.stringify({ method: 'ping' }))
}, 30_000)
addEventListener('pagehide', flushDrawings)
if ($('account-link')) {
  $('account-link').addEventListener('click', flushDrawings)
  addEventListener('pageshow', event => {
    if (event.persisted && localStorage.getItem(workspaceKey) !== JSON.stringify(state)) location.reload()
  })
}

document.body.classList.toggle('light', state.theme === 'light')
watchRender()
render()
initResearch({
  activeSpec: () => ({ coin: state.panes[active].coin, period: state.panes[active].period }),
  getFeed, watch: () => [...state.watch], isConnected: () => connected, getHistory,
  resizeCharts: () => charts.forEach(mounted => mounted.chart.resize()),
  theme: () => state.theme,
})

// Pass the chart market identity to the self-hosted reminder authoring page.
document.getElementById("alert-link")?.addEventListener("click", event => {
 const {coin,period}=state.panes[active];
 const q=new URLSearchParams();if(coin)q.set("coin",coin);if(period)q.set("period",period);
 event.currentTarget.href="/alerts/?"+q;
});
