import {TIME_PRESENTATIONS,registerTimePresentation} from './time-renderer.mjs'
import {loadArchive} from './archive/engine.mjs'
import {CHART_TYPES,chartSpec,rendererStyles,displayRows,validChartSpec} from './chart-types.mjs'
import {
  candleState, importCandidates, intervals, market, mergeHistory, repairObservedHistory, shouldRepairGap, sameCandle, normalizeCandle,
  normalizeHistory, seedCoins, seriesKey, summarizeBars, prependObservedHistory, containingIndex,
} from './market.mjs'
import { alignTimeRange, cursorPosition, mountDrawings, visibleTimes } from './chart-behavior.mjs'
import { chartIndicator, indicatorDefinitions, registerSharedIndicators } from './indicators.mjs'
import { initResearch } from './research-ui.mjs'
import { workspaceKey, sameSyncGroup, DRAWING_TOOLS } from './workspace.mjs'
import {ObservedView,isObserved,eventSettings,observedKey,PROFILE_TYPES} from './observed-view.mjs'
import {appendObserved,canonicalTrades,tradeSnapshot,EVENT_CHART_VERSION,PROFILE_VERSION} from './supercharts-trades.mjs'
import {normalizeTrades} from './pro/market.mjs'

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
const tradeFeeds=new Map()
let tradeRenderTimer=null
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
  $('sync-group').value=state.panes[active].syncGroup??'A'
  const spec=state.panes[active].chart
  $('chart-type').value=spec.type
  const observed=isObserved(spec),restricted=spec.type==='heikin'||observed
  $('indicator').disabled=$('settings').disabled=restricted
  $('indicator').title=restricted?'原指标配置保留；当前显示暂不叠加；研究和提醒继续使用原始K线':''
  $('observed-controls').hidden=!observed
  $('older-history').disabled=observed
  $('older-history').title=observed?'事件图只使用实际观测成交；可载入已验证快照':''
  for(const opt of $('draw-tool').options)opt.disabled=observed&&!!opt.value&&!['segment','horizontalStraightLine','verticalStraightLine'].includes(opt.value)
  updateReplayControls()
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
  if(mounted.chart.observed){describeObserved(i);return}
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
  if (feed?.olderAt) lines.push(`更早历史接收 ${utc(feed.olderAt)}`)
  if (feed?.liveAt) lines.push(`最近推送接收 ${utc(feed.liveAt)}`)
  if (feed?.repairStatus) lines.push(feed.repairStatus)
  detail.replaceChildren(...lines.map(line => {
    const node = document.createElement('span')
    node.textContent = line
    return node
  }))
}

function describeObserved(i){
 const m=charts[i],v=m.chart,coverage=v.coverage??{},rows=v.rows
 const label=m.replay?'冻结回放':m.imported?'冻结快照':!connected?'离线观察':socket?.readyState!==1?'推送未连接':coverage.loading?'获取最近逐笔':'实时观察段'
 setText(m.status,label+' · '+v.trades.length+' 笔 / '+rows.length+' 图形'+(v.error?' · '+v.error:''))
 if(i!==active)return
 const hovered=v.hovered(),bin=hovered?.hoverBin,refs=bin?.sourceRefs??hovered?.sourceRefs??hovered?.levels?.flatMap(x=>x.sourceRefs)??[]
 const lines=[
  '真实交易所成交 · 不保证完整历史/交易所全序 · 不以合成价格撮合',
  '事件索引：交易所时间 + 成交ID + 结构序号；同毫秒可多结构。',
  '段 '+(coverage.segmentId??'—')+' · 修订 '+(coverage.revision??0),
  '算法 '+(PROFILE_TYPES.has(m.spec.type)?PROFILE_VERSION:EVENT_CHART_VERSION),
  v.trades.length?'观察起止 '+utc(v.trades[0].time)+' / '+utc(v.trades.at(-1).time):'等待成交数据',
  '迟到排除 '+(coverage.late??0)+' · ID冲突 '+(coverage.conflicts??0)+' · 上限排除 '+(coverage.overflow??0),
  coverage.seedError?'最近历史未取得：'+coverage.seedError:'历史仅限返回的最近成交与本次观察段',
  ...(coverage.disconnect?['断流：本段不证明连续覆盖']:[]),
  ...(m.replay?['回放 '+m.replay.index+'/'+m.replay.trades.length+'，未来成交未输入图表']:[]),
  ...(v.error?['参数/计算错误：'+v.error]:[])
 ]
 if(hovered){
  lines.push('当前结构ID '+hovered.id)
  if(bin)lines.push('价箱 '+bin.low+' – '+bin.high+' · 主动买 '+bin.buy+' · 主动卖 '+bin.sell+' · 未知 '+bin.unknown+' · 已知Delta '+bin.knownDelta+' · 完整Delta '+(bin.delta??'未知')+' · TPO '+bin.tpo)
  else if(!hovered.levels)lines.push('O '+hovered.open+' H '+hovered.high+' L '+hovered.low+' C '+hovered.close+' · '+(hovered.confirmed?'已确认':'形成中'))
  else {const va=m.spec.type==='tpo'?hovered.tpoArea:hovered.volumeArea;lines.push('POC '+(va?.poc??'—')+' · VAH '+(va?.vah??'—')+' · VAL '+(va?.val??'—')+' · 完整Delta '+(hovered.delta??'未知/不适用'))}
  lines.push('来源引用 '+refs.length+' 笔；可用逐笔证据或导出快照复算')
 }
 $('detail').replaceChildren(...lines.map(line=>{const n=document.createElement('span');n.textContent=line;return n}))
}
function updateReplayControls(){
 const m=charts[active],r=m?.replay
 $('observed-replay').textContent=r?'结束回放':'开始回放'
 $('observed-import').textContent=m?.imported?'退出快照':'载入快照'
 $('observed-step').disabled=!r||r.index>=r.trades.length
 $('observed-play').disabled=!r||r.index>=r.trades.length
 $('observed-play').textContent=r?.timer?'暂停':'播放'
}
function coverageOf(f){
 return {segmentId:f.segmentId,revision:f.revision,loading:!f.ready,late:f.late,conflicts:f.conflicts,overflow:f.overflow,seedError:f.seedError??null,disconnect:f.disconnect??false,source:'Hyperliquid WS trades + recentTrades; observed only'}
}
function paintTradeFeed(coin){
 const f=tradeFeeds.get(coin)
 if(!f)return
 for(const [i,m] of charts.entries())if(m.chart.observed&&state.panes[i].coin===coin&&!m.replay&&!m.imported){
  if(m.tradeRevision!==f.revision||m.tradeSegment!==f.segmentId||m.tradeReady!==f.ready||m.tradeDisconnected!==f.disconnect){
   m.tradeRevision=f.revision;m.tradeSegment=f.segmentId;m.tradeReady=f.ready;m.tradeDisconnected=f.disconnect
   m.chart.setTrades(f.trades,coverageOf(f))
  }
  describe(i)
 }
}
function flushTradeFeeds(){
 tradeRenderTimer=null
 for(const [coin,f] of tradeFeeds){
  if(!f.ready||!f.pending.length)continue
  const batch=f.pending.splice(0)
  try{const next=appendObserved(f,batch);Object.assign(f,next);f.revision++}
  catch(e){f.seedError='成交ID冲突或无效批次：'+e.message;f.revision++}
  paintTradeFeed(coin)
 }
}
function queueTrades(data){
 if(!Array.isArray(data))return
 for(const coin of new Set(data.map(x=>x?.coin).filter(x=>typeof x==='string'))){
  const f=tradeFeeds.get(coin)
  if(!f||!subscribed.has('trades:'+coin)||f.stream!==socket)continue
  const batch=normalizeTrades(data,coin)
  if(!batch.length)continue
  const capacity=Math.max(0,25000-f.pending.length)
  f.pending.push(...batch.slice(0,capacity));f.overflow+=Math.max(0,batch.length-capacity)
 }
 if(tradeRenderTimer===null)tradeRenderTimer=setTimeout(flushTradeFeeds,250)
}
async function seedTradeFeed(coin){
 const stream=socket,session=connection,existing=tradeFeeds.get(coin)
 if(existing?.stream===stream)return
 const f={stream,segmentId:coin+':'+Date.now()+':'+crypto.randomUUID(),revision:0,trades:[],pending:[],ready:false,late:0,conflicts:0,overflow:0,disconnect:false}
 tradeFeeds.set(coin,f);paintTradeFeed(coin)
 let seed=[]
 try{
  const raw=await api({type:'recentTrades',coin})
  if(!Array.isArray(raw))throw Error('返回格式不支持')
  seed=normalizeTrades(raw,coin)
  if(raw.length&&!seed.length)throw Error('无有效成交')
 }catch(e){f.seedError=e.message}
 if(session!==connection||stream!==socket||tradeFeeds.get(coin)!==f)return
 try{f.trades=canonicalTrades([...seed,...f.pending]);if(f.trades.length>25000){f.overflow+=f.trades.length-25000;f.trades=f.trades.slice(0,25000)}}
 catch(e){f.seedError='初始成交冲突：'+e.message;f.conflicts++;f.trades=[]}
 f.pending=[];f.ready=true;f.revision++;paintTradeFeed(coin)
}
function stopReplay(m){if(m?.replay?.timer)clearInterval(m.replay.timer);if(m?.replay)m.replay.timer=null}
function markTradeDisconnect(){
 for(const [coin,f] of tradeFeeds){f.disconnect=true;f.revision++;paintTradeFeed(coin)}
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
    const x = state.syncCursor && cursor && i !== cursor.source && sameSyncGroup(state.panes[i],state.panes[cursor.source])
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
      if (i !== source && sameSyncGroup(state.panes[i],state.panes[source])) alignTimeRange(mounted.chart, intervals[state.panes[i].period], range)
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
    stopReplay(mounted)
    mounted.drawings.dispose()
    mounted.observer.disconnect()
    if(mounted.chart.observed)mounted.chart.dispose()
    else klinecharts.dispose(mounted.canvas)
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

    const observed=isObserved(pane.chart)
    const chart = observed?new ObservedView(canvas,pane.chart,intervals[pane.period],state.theme,()=>{if(charts[i]?.chart===chart)describe(i)}):klinecharts.init(canvas, { styles: state.theme, timezone: 'UTC' })
    if(!observed){chart.setStyles(rendererStyles(pane.chart));if(TIME_PRESENTATIONS.has(pane.chart.type))chart.createIndicator({name:'PE_TIME_PRESENTATION',extendData:pane.chart},true,{id:'candle_pane'})}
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
    let records
    if(observed){pane.eventDrawings??={};records=pane.eventDrawings[observedKey(market(pane.coin).id,pane.chart)]??=[]}
    else records=pane.drawingsByMarket[market(pane.coin).id]??=[]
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
    if(!observed&&pane.chart.type!=='heikin')for (const setting of pane.indicators) addIndicator(mounted, setting)
    const feed = getFeed(pane)
    if(observed){paintTradeFeed(pane.coin)}
    else if (feed?.rows.length) showHistory(mounted, feed.rows)
    describe(i)
  }
  selectPane(active)
  persist()
  if (connected) refresh()
}

function showHistory(mounted, rows) {
  if(mounted.chart.observed)return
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
    feed.rows = repair || feed.expanded ? repairObservedHistory(feed.rows, rows, feed.pending.values(), feed.expanded ? 5000 : 600) : mergeHistory(rows, feed.pending.values()).slice(-600)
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

// Manual pagination shares a feed across panes and preserves each viewport.
async function loadOlder(i) {
  const mounted=charts[i],pane=state.panes[i],spec={coin:pane.coin,period:pane.period}
  const feed=getFeed(spec),session=connection,interval=intervals[spec.period]
  if(!connected||!feed?.rows.length)throw Error('请先连接并加载行情')
  if(feed.olderRequest)return feed.olderRequest
  if(feed.rows.length>=5000)throw Error('已达到本地 5000 根历史窗口上限')
  const first=feed.rows[0].timestamp
  feed.olderRequest=(async()=>{
    const raw=await api({type:'candleSnapshot',req:{coin:spec.coin,interval:spec.period,startTime:Math.max(0,first-500*interval),endTime:first-1}})
    if(!connected||session!==connection||getFeed(spec)!==feed)throw Error('连接已改变')
    const {rows}=normalizeHistory(raw,spec)
    const merged=prependObservedHistory(feed.rows,rows)
    const added=merged.length-feed.rows.length
    if(added<=0)throw Error('该请求未返回更早的可用行情（交易所历史覆盖有限）')
    feed.expanded=true;feed.olderAt=Date.now();feed.rows=merged;feed.gaps=summarizeBars(merged,interval)
    aligningRange=true
    try{
      charts.forEach((m,j)=>{
        if(m.chart.observed||seriesKey(state.panes[j])!==seriesKey(spec))return
        const range=visibleTimes(m.chart,interval)
        showHistory(m,feed.rows)
        if(range)alignTimeRange(m.chart,interval,range)
        describe(j)
      })
    }finally{aligningRange=false}
    refreshCursor()
    return added
  })().finally(()=>{feed.olderRequest=null})
  return feed.olderRequest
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
      if(mounted.chart.observed||seriesKey(state.panes[i])!==seriesKey(spec))return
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
    if(mounted.chart.observed)return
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
    if (i === active || (state.syncSymbol && sameSyncGroup(state.panes[i],state.panes[active]))) state.panes[i].coin = coin
  })
  render()
}

function changePeriod(period) {
  charts.forEach((_, i) => {
    if (i === active || (state.syncPeriod && sameSyncGroup(state.panes[i],state.panes[active]))) state.panes[i].period = period
  })
  render()
}

function subscriptions() {
  if (socket?.readyState !== 1) return
  const wanted = new Map(charts.map((_, i) => {
    const pane = state.panes[i]
    return [seriesKey(pane), { type: 'candle', coin: pane.coin, interval: pane.period }]
  }))
  for(const [i,m] of charts.entries())if(m.chart.observed){
    const coin=state.panes[i].coin
    wanted.set('trades:'+coin,{type:'trades',coin})
  }
  for (const [key, subscription] of subscribed) {
    if (!wanted.has(key)) {
      socket.send(JSON.stringify({ method: 'unsubscribe', subscription }))
      subscribed.delete(key)
      if(subscription.type==='trades'){const f=tradeFeeds.get(subscription.coin);if(f){f.disconnect=true;f.stream=null}}
    }
  }
  for (const [key, subscription] of wanted) {
    if (!subscribed.has(key)) {
      socket.send(JSON.stringify({ method: 'subscribe', subscription }))
      subscribed.set(key, subscription)
      if(subscription.type==='trades')void seedTradeFeed(subscription.coin)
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
  const trimmed = feed.rows.length > (feed.expanded ? 5000 : 600)
  if (trimmed) feed.rows.shift()
  feed.liveAt = Date.now()
  if (row.timestamp > last.timestamp) feed.gaps = summarizeBars(feed.rows, intervals[spec.period])
  charts.forEach((mounted, i) => {
    if (mounted.chart.observed || seriesKey(state.panes[i]) !== seriesKey(spec) || !mounted.chart.getDataList().length) return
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
    if (message.channel === 'trades') queueTrades(message.data)
  }
  stream.onclose = () => {
    if (socket !== stream || !connected) return
    markTradeDisconnect()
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
    markTradeDisconnect()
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
 const eventFields={}
 if(isObserved(spec)){
  const params=eventSettings(spec),add=(key,title)=>{const l=document.createElement('label'),n=document.createElement('input');n.type='number';n.step='any';n.value=params[key];l.append(title+' ',n);wrap.append(l);eventFields[key]=n}
  if(spec.type==='tick')add('count','每根成交笔数')
  if(['renko','range','kagi','pnf'].includes(spec.type)){add('box','固定价格箱/范围/反转');add('tickSize','价格最小步长（显式输入）')}
  if(spec.type==='pnf')add('reversal','反转箱数')
  if(spec.type==='linebreak')add('lineCount','反转检查线数')
  if(PROFILE_TYPES.has(spec.type)){
   add('width','价格分箱宽度');add('subperiodMinutes','TPO 子时段（分钟）');add('sessionOffsetMinutes','每日会话开始 UTC 偏移分钟');add('valueArea','价值区间 %')
   if(spec.type==='footprint'){add('imbalanceRatio','对角失衡倍数');add('stackedCount','连续失衡层数')}
  }
  const note=document.createElement('p');note.textContent='目前是逐笔观察段、固定箱和固定UTC会话版本；未证明完整历史覆盖、ATR/percent箱或夏令时会话。';wrap.append(note)
 }
 showDialog('当前图表设置',wrap,()=>{
  const next={...spec,...Object.fromEntries(Object.entries(fields).map(([k,n])=>[k,n.value])),reverse:reverse.checked}
  if(isObserved(spec))next.event={...eventSettings(spec),...Object.fromEntries(Object.entries(eventFields).map(([k,n])=>[k,Number(n.value)]))}
  if(!validChartSpec(next)){notice('图表参数无效',true);return}pane.chart=next;render()
 })
}
$('sync-group').onchange=event=>{
  state.panes[active].syncGroup=event.target.value
  persist();refreshCursor()
  notice(event.target.value==='none'?'当前图独立：不参与联动':'当前图联动组 '+event.target.value+'：仅组内应用已启用的联动选项')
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
  charts.forEach(mounted => {if(mounted.chart.observed)mounted.chart.setTheme(state.theme);else{mounted.chart.setStyles(state.theme);mounted.chart.setStyles(rendererStyles(mounted.spec))}})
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
registerTimePresentation(klinecharts)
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

function beginDrawing(name){
  const mounted=charts[active]
  if(mounted.chart.observed&&!['segment','horizontalStraightLine','verticalStraightLine'].includes(name)){notice('事件图目前支持趋势线、水平线、垂直线；其他工具尚未接入',true);return}
  if(!mounted.chart.getDataList().length){notice('请先加载蜡烛数据再绘图',true);return}
  if(['simpleAnnotation','simpleTag'].includes(name)){
    const field=document.createElement('input');field.type='text';field.maxLength=120;field.placeholder='文字（最多120字）'
    showDialog(DRAWING_TOOLS[name],field,()=>{if(charts[active]===mounted)mounted.drawings.add({name,label:field.value})})
  }else mounted.drawings.add({name})
}
document.querySelectorAll('[data-draw]').forEach(button => {button.onclick=()=>beginDrawing(button.dataset.draw)})
for(const [name,label] of Object.entries(DRAWING_TOOLS))$('draw-tool').add(new Option(label,name))
$('draw-tool').onchange=event=>{if(event.target.value)beginDrawing(event.target.value);event.target.value=''}
$('undo-draw').onclick=()=>{if(!charts[active].drawings.undo())notice('没有可撤销的绘图操作')}
$('redo-draw').onclick=()=>{if(!charts[active].drawings.redo())notice('没有可重做的绘图操作')}
$('draw-manager').onclick=()=>{
 const mounted=charts[active];mounted.drawings.flush()
 const wrap=document.createElement('div'),fields=[]
 for(const drawing of mounted.drawings.list()){
   const section=document.createElement('fieldset'),legend=document.createElement('legend');legend.textContent=DRAWING_TOOLS[drawing.name];section.append(legend)
   const add=(name,node)=>{const l=document.createElement('label');l.append(name+' ',node);section.append(l);return node}
   const check=(name,val)=>{const n=document.createElement('input');n.type='checkbox';n.checked=val;return add(name,n)}
   const select=(name,opts,val)=>{const n=document.createElement('select');for(const [v,t] of opts)n.add(new Option(t,v));n.value=val;return add(name,n)}
   const lock=check('锁定',drawing.lock??false),visible=check('显示',drawing.visible??true),remove=check('删除',false)
   const mode=select('吸附',[['normal','关闭'],['weak_magnet','弱吸附'],['strong_magnet','强吸附']],drawing.mode??'normal')
   const color=document.createElement('input');color.type='color';color.value=drawing.color??'#548bf5';add('线色',color)
   const width=select('线宽',[[1,'1'],[2,'2'],[3,'3'],[4,'4']],String(drawing.width??1))
   const lineType=select('线型',[['solid','实线'],['dashed','虚线']],drawing.lineType??'solid')
   let label
   if(['simpleAnnotation','simpleTag'].includes(drawing.name)){label=document.createElement('input');label.type='text';label.maxLength=120;label.value=drawing.label??'';add('文字',label)}
   fields.push({drawing,lock,visible,remove,mode,color,width,lineType,label});wrap.append(section)
 }
 if(!fields.length)wrap.textContent='当前图、当前市场没有已完成的绘图。'
 showDialog('管理当前图绘图',wrap,()=>{
   if(charts[active]!==mounted)return
   for(const f of fields){
     if(f.remove.checked)mounted.drawings.remove(f.drawing.id)
     else mounted.drawings.update(f.drawing.id,{lock:f.lock.checked,visible:f.visible.checked,mode:f.mode.value,color:f.color.value,width:Number(f.width.value),lineType:f.lineType.value,...(f.label?{label:f.label.value}:{})})
   }
 })
}
$('clearDraw').onclick = () => charts[active].drawings.clear()
$('resetView').onclick = () => charts[active].chart.scrollToRealTime()
$('older-history').onclick=async()=>{
  const button=$('older-history');button.disabled=true
  try{const n=await loadOlder(active);notice('已补载 '+n+' 根真实历史蜡烛（当前覆盖范围内）')}
  catch(e){notice(e.message,true)}finally{button.disabled=isObserved(state.panes[active].chart)}
}
$('jump-time').onclick=()=>{
  const mounted=charts[active],input=document.createElement('input');input.type='datetime-local'
  const last=mounted.chart.getDataList().at(-1)
  if(last)input.value=utc(last.timestamp).slice(0,16)
  showDialog('跳转时间（UTC，已加载行情）',input,()=>{
    if(charts[active]!==mounted)return
    const time=Date.parse(input.value+'Z'),rows=mounted.chart.getDataList()
    const index=mounted.chart.observed?rows.findIndex(r=>r.timestamp>=time||(r.endTime!==undefined&&time>=r.timestamp&&time<=r.endTime)):containingIndex(rows,time,mounted.interval)
    if(index<0){notice('指定时间没有已加载的蜡烛；可先补载历史',true);return}
    mounted.chart.scrollToDataIndex(index)
    notice('已定位 '+utc(rows[index].timestamp))
  })
}
function replayFrame(m){
 if(!m.replay)return
 const r=m.replay;m.chart.setTrades(r.trades.slice(0,r.index),{...r.coverage,replay:true})
 if(m===charts[active])updateReplayControls()
}
$('observed-replay').onclick=()=>{
 const m=charts[active];if(!m.chart.observed)return
 if(m.replay){stopReplay(m);m.replay=null;if(m.imported)m.chart.setTrades(m.imported.trades,m.imported.coverage);else{m.tradeRevision=null;paintTradeFeed(state.panes[active].coin)}}
 else{
  if(!m.chart.trades.length){notice('没有可回放逐笔',true);return}
  m.replay={trades:[...m.chart.trades],coverage:{...m.chart.coverage},index:1,timer:null};replayFrame(m)
 }
 updateReplayControls()
}
$('observed-step').onclick=()=>{
 const m=charts[active],r=m.replay;if(!r||r.index>=r.trades.length)return
 r.index++;replayFrame(m);if(r.index>=r.trades.length){stopReplay(m);updateReplayControls()}
}
$('observed-play').onclick=()=>{
 const m=charts[active],r=m.replay;if(!r)return
 if(r.timer){stopReplay(m);updateReplayControls();return}
 if(r.index>=r.trades.length)return
 r.timer=setInterval(()=>{r.index=Math.min(r.trades.length,r.index+1);replayFrame(m);if(r.index===r.trades.length){stopReplay(m);if(m===charts[active])updateReplayControls()}},1000/Number($('observed-speed').value))
 updateReplayControls()
}
$('observed-speed').onchange=()=>{const m=charts[active];if(m.replay?.timer){stopReplay(m);$('observed-play').click()}}
$('observed-evidence').onclick=()=>{
 const m=charts[active],r=m.chart.hovered()
 if(!r){notice('先移动十字线选择事件柱或价格分箱');return}
 const refs=r.hoverBin?.sourceRefs??r.sourceRefs??r.levels?.flatMap(x=>x.sourceRefs)??[]
 const set=new Set(refs),trades=m.chart.trades.filter(t=>set.has(JSON.stringify([t.coin,t.time,t.tid])))
 const wrap=document.createElement('div'),pre=document.createElement('pre')
 pre.style.whiteSpace='pre-wrap';pre.textContent=JSON.stringify({id:r.id,algorithmVersion:r.algorithmVersion,coverage:m.chart.coverage,settings:eventSettings(m.spec),bin:r.hoverBin??null,referenceCount:refs.length,trades:trades.slice(0,200)},null,2)
 wrap.append(pre);if(trades.length>200)wrap.append('界面显示前200条；导出包含完整逐笔快照和选中结构。')
 showDialog('逐笔证据（真实来源）',wrap,()=>{})
}
$('observed-export').onclick=async()=>{
 const m=charts[active],trades=m.chart.trades
 if(!trades?.length){notice('没有可导出逐笔',true);return}
 try{
  const selected=structuredClone(m.chart.hovered()),spec=structuredClone(m.spec),coverage=structuredClone(m.chart.coverage)
  const snapshot=await tradeSnapshot(trades,coverage),file={...snapshot,spec,selected}
  const blob=new Blob([JSON.stringify(file,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a')
  a.href=url;a.download='polyease-observed-'+snapshot.sha256.slice(0,16)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
  notice('快照 SHA-256 '+snapshot.sha256)
 }catch(e){notice(e.message,true)}
}
$('observed-import').onclick=()=>{
 const m=charts[active]
 if(m.imported){stopReplay(m);m.replay=null;m.imported=null;m.tradeRevision=null;paintTradeFeed(state.panes[active].coin);if(!tradeFeeds.has(state.panes[active].coin))m.chart.setTrades([],{});$('observed-import').textContent='载入快照';updateReplayControls();return}
 $('observed-file').click()
}
$('observed-file').onchange=async event=>{
 const file=event.target.files[0],m=charts[active],coin=state.panes[active].coin;event.target.value=''
 if(!file||file.size>40e6){notice('快照文件无效或超过40MB',true);return}
 try{
  const raw=JSON.parse(await file.text());let snapshot
  if(raw.payload_json){const a=await loadArchive(raw);if(a.payload.coin!==coin)throw Error('归档市场不匹配');snapshot=await tradeSnapshot(a.payload.records.filter(r=>r.kind==='trade').map(r=>r.data),{source:'validated local observed archive',archiveHash:a.hash,segmentId:a.hash,start:a.payload.start_ms,end:a.payload.end_ms})}
  else {snapshot=await tradeSnapshot(raw.trades,raw.coverage);if(raw.schema!==snapshot.schema||raw.sha256!==snapshot.sha256)throw Error('快照哈希不匹配')}
  if(snapshot.trades.length>25000||snapshot.trades.some(t=>t.coin!==coin))throw Error('快照市场或数量不匹配')
  if(charts[active]!==m)return
  stopReplay(m);m.replay=null;m.imported=snapshot;m.chart.setTrades(snapshot.trades,{...snapshot.coverage,sha256:snapshot.sha256});$('observed-import').textContent='退出快照';updateReplayControls();notice('已载入验证快照 '+snapshot.sha256)
 }catch(e){notice(e.message,true)}
}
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
