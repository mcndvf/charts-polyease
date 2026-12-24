import {locale as workspaceLocale} from './i18n/runtime.mjs'
import {setShareControl} from './ui-action-icons.mjs'
import {portfolioView} from './portfolio-history.mjs'
import {portfolioPanelCopy} from './portfolio-panel-locale.mjs'

const periods = ['24h', '7d', '30d', 'all']
const svgNS = 'http://www.w3.org/2000/svg'
const dayMs = 86400000
const sign = value => value > 0 ? 'pos' : value < 0 ? 'neg' : ''
function el(tag, className, text) {
  const node = document.createElement(tag)
  if (className) node.className = className
  if (text !== undefined) node.textContent = text
  return node
}
function svg(tag, attrs) {
  const node = document.createElementNS(svgNS, tag)
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value)
  return node
}
function button(label, action) {
  const b = el('button', '', label)
  b.type = 'button'
  b.onclick = action
  return b
}
function selector(labels, groupLabel, action) {
  const group = el('div', 'portfolio-choices')
  group.setAttribute('role', 'group')
  group.setAttribute('aria-label', groupLabel)
  const buttons = Object.entries(labels).map(([key, label]) => {
    const b = button(label, () => action(key))
    group.append(b)
    return [key, b]
  })
  return {group, select: key => buttons.forEach(([id, b]) => b.setAttribute('aria-pressed', String(id === key)))}
}

// The chart uses measured samples on a chronological scale. The SVG stretches with the
// container. Labels and the inspection cursor are HTML so their type and stroke stay legible.
function createHistoryChart({money, axisMoney, stamp, date, labels, missing}) {
  const chart = el('div', 'portfolio-history-chart')
  const plot = el('div', 'portfolio-plot')
  const drawing = svg('svg', {viewBox:'0 0 1000 100', preserveAspectRatio:'none', 'aria-hidden':'true'})
  const cursor = el('i', 'portfolio-cursor')
  const empty = el('span', 'portfolio-empty', missing)
  plot.append(drawing, cursor, empty)
  const axis = el('div', 'portfolio-y-axis'), high = el('span'), low = el('span')
  axis.setAttribute('aria-hidden', 'true')
  axis.append(high, low)
  const timeAxis = el('div', 'portfolio-x-axis'), start = el('span'), end = el('span')
  timeAxis.setAttribute('aria-hidden', 'true')
  timeAxis.append(start, end)
  const readout = el('output', 'portfolio-readout')
  chart.append(plot, axis, timeAxis, readout)
  let mode = 'equity', points = [], selectedTime = null, index = -1, x = () => 0

  function inspect(i, pinned) {
    if (!points.length) return
    index = Math.max(0, Math.min(points.length - 1, i))
    const [time, value] = points[index]
    selectedTime = pinned ? time : null
    cursor.style.left = (x(time) / 10) + '%'
    cursor.hidden = !pinned
    const text = (mode === 'daily' ? date(time) : stamp(time)) + ' UTC · ' + money(value, mode !== 'equity')
    readout.textContent = text
    plot.setAttribute('aria-valuenow', String(index))
    plot.setAttribute('aria-valuetext', text)
  }
  function nearest(target) {
    let lo = 0, hi = points.length - 1
    while (lo < hi) {
      const mid = Math.floor((lo + hi) / 2)
      if (points[mid][0] < target) lo = mid + 1
      else hi = mid
    }
    return lo > 0 && target - points[lo-1][0] < points[lo][0] - target ? lo - 1 : lo
  }
  function pointAtPointer(event) {
    if (!points.length) return
    const rect = plot.getBoundingClientRect()
    if (!rect.width) return
    const first = points[0][0], last = points.at(-1)[0]
    const position = 1000 * (event.clientX - rect.left) / rect.width
    const target = first === last ? first : first + (position - x(first)) / (x(last) - x(first)) * (last - first)
    inspect(nearest(target), true)
  }
  plot.onpointerdown = pointAtPointer
  plot.onpointermove = pointAtPointer
  plot.onpointerleave = e => { if (e.pointerType === 'mouse') inspect(points.length - 1, false) }
  plot.onkeydown = e => {
    const next = {ArrowLeft:index - 1, ArrowRight:index + 1, ArrowDown:index - 1, ArrowUp:index + 1, Home:0, End:points.length - 1}[e.key]
    if (next === undefined || !points.length) return
    e.preventDefault()
    inspect(next, true)
  }
  function setData(nextMode, data, resetCursor) {
    if (resetCursor) selectedTime = null
    mode = nextMode
    points = data
    drawing.replaceChildren()
    empty.hidden = !!points.length
    axis.hidden = timeAxis.hidden = readout.hidden = !points.length
    cursor.hidden = true
    plot.tabIndex = points.length ? 0 : -1
    plot.setAttribute('role', points.length ? 'slider' : 'img')
    plot.setAttribute('aria-label', labels[mode])
    plot.setAttribute('aria-orientation', 'horizontal')
    if (!points.length) {
      for (const attr of ['aria-valuemin', 'aria-valuemax', 'aria-valuenow', 'aria-valuetext', 'aria-orientation']) plot.removeAttribute(attr)
      return
    }
    plot.setAttribute('aria-valuemin', '0')
    plot.setAttribute('aria-valuemax', String(points.length - 1))
    let min = points[0][1], max = min
    for (const [, value] of points) { min = Math.min(min, value); max = Math.max(max, value) }
    const daily = mode === 'daily', first = points[0][0], last = points.at(-1)[0]
    if (daily) { min = Math.min(0, min); max = Math.max(0, max) }
    high.textContent = axisMoney(max)
    low.textContent = min === max ? '' : axisMoney(min)
    const label = t => mode !== 'daily' && last - first <= dayMs ? stamp(t) : date(t)
    start.textContent = label(first)
    end.textContent = first === last ? '' : label(last)
    const y = value => min === max ? 50 : 97 - 94 * (value - min) / (max - min)
    const span = last - first + (daily ? dayMs : 0)
    x = time => span ? 1000 * (time - first + (daily ? dayMs / 2 : 0)) / span : 500
    if (daily) {
      const baseline = y(0), half = Math.min(65, 0.38 * 1000 * dayMs / span)
      drawing.append(svg('line', {x1:0,x2:1000,y1:baseline,y2:baseline,class:'portfolio-baseline'}))
      const paths = {pos:[],neg:[],flat:[]}
      for (const [time,value] of points) {
        const left = x(time) - half, right = x(time) + half
        // A thin zero bar distinguishes a measured flat day from an absent day.
        const top = value === 0 ? baseline - 0.45 : y(value)
        paths[sign(value) || 'flat'].push('M'+left+' '+baseline+'V'+top+'H'+right+'V'+baseline+'Z')
      }
      for (const [key, path] of Object.entries(paths)) if (path.length) drawing.append(svg('path', {d:path.join(' '),class:'portfolio-bars '+key}))
    } else {
      const d = points.map(([time,value], i) => (i?'L':'M') + x(time).toFixed(2) + ' ' + y(value).toFixed(2)).join(' ')
      const lineClass = 'portfolio-trace ' + (mode === 'pnl' ? sign(points.at(-1)[1]) : '')
      if (points.length === 1) drawing.append(svg('line', {x1:497,x2:503,y1:50,y2:50,class:lineClass}))
      else drawing.append(svg('path', {d, class:lineClass}))
    }
    inspect(selectedTime === null ? points.length - 1 : nearest(selectedTime), selectedTime !== null)
  }
  return {chart, setData}
}

export function createPortfolioPanel({t, onShare, onShareUpdate, locale = workspaceLocale}) {
  const copy = portfolioPanelCopy(locale)
  const labels = {equity:t('权益'), pnl:t('净盈亏'), daily:copy.daily + ' (UTC)'}
  const usd = {style:'currency', currency:'USD', currencyDisplay:'narrowSymbol', maximumFractionDigits:2}
  const currency = new Intl.NumberFormat(locale, usd), signed = new Intl.NumberFormat(locale, {...usd, signDisplay:'exceptZero'})
  const compact = new Intl.NumberFormat(locale, {...usd, notation:'compact'})
  const percent = new Intl.NumberFormat(locale, {style:'percent', maximumFractionDigits:2, signDisplay:'exceptZero'})
  const dateOpts = {year:'numeric', month:'short', day:'numeric', timeZone:'UTC'}
  const utcDate = new Intl.DateTimeFormat(locale, dateOpts)
  const utcStamp = new Intl.DateTimeFormat(locale, {...dateOpts, hour:'2-digit', minute:'2-digit', hourCycle:'h23'})
  const money = (value, showSign = false) => Number.isFinite(value) ? (showSign ? signed : currency).format(value) : '—'
  const utc = ms => utcStamp.format(ms)
  const root = el('section', 'portfolio-panel')
  root.setAttribute('aria-label', copy.title)
  const title = el('h3', '', copy.title)
  const head = el('div', 'portfolio-head')
  const picker = el('select', 'hub-account-select')
  picker.setAttribute('aria-label', t('账户'))
  picker.onchange = () => input.onScope?.(picker.value)
  function shareSnapshot(){
    if (!input?.owner || !model || model.status === 'missing') return null
    const pnlByTime = new Map(model.series.pnl), roiByTime = new Map(model.series.roi), equityByTime = new Map(model.series.equity)
    const times = [...new Set([...pnlByTime.keys(), ...roiByTime.keys(), ...equityByTime.keys()])].sort((a,b) => a-b)
    return {
      owner:input.owner, measure:mode, openingFromFunding:model.openingFromFunding, ledgerPending:model.ledgerPending,
      period, scope:!input.scope ? 'all' : input.scope === input.owner ? 'main' : 'sub',
      address:input.scope || input.owner, from:model.from, to:model.to, capturedAt:Date.now(),
      roi:model.roi, roiMethod:model.roiMethod === 'modified-dietz' ? 'Modified Dietz' : null,
      pnl:model.netPnl, equity:model.equity, stale:model.status === 'stale', approximate:model.approximate,
      series:times.map(time => ({time, pnl:pnlByTime.get(time) ?? null, roi:roiByTime.get(time) ?? null, equity:equityByTime.get(time) ?? null})),
    }
  }
  const share = button(copy.share, () => {
    const snapshot=shareSnapshot()
    if(snapshot)onShare?.(snapshot)
  })
  setShareControl(share,t('分享'),{description:copy.share})
  head.append(title, share, picker)
  const periodLabels = Object.fromEntries(periods.map(id => [id, id === 'all' ? t('全部') : locale.startsWith('zh')&&id.endsWith('d')?id.slice(0,-1)+'天':id]))
  const range = selector(periodLabels, t('周期'), setPeriod)
  range.group.classList.add('portfolio-periods')
  const modeSelector = selector({pnl:labels.pnl,equity:labels.equity}, t('图表'), key => {
    mode = key
    draw(true)
  })
  const chart = createHistoryChart({labels, money, axisMoney:v=>compact.format(v), stamp:utc, date:v=>utcDate.format(v), missing:copy.missing})
  const dailyChart = createHistoryChart({labels, money, axisMoney:v=>compact.format(v), stamp:utc, date:v=>utcDate.format(v), missing:copy.missing})
  const dailySection = el('section','portfolio-daily')
  dailySection.append(el('h4','',labels.daily),dailyChart.chart)
  const bridge = el('section','portfolio-bridge')
  const localized = locale==='zh-Hans'?['资产变化明细','期初权益','转入','转出','资产净变化']:locale==='zh-Hant'?['資產變化明細','期初權益','轉入','轉出','資產淨變化']:['Asset changes','Opening equity','Inflow','Outflow','Equity change']
  const bridgeList=el('dl','portfolio-bridge-list')
  const bridgeValues=[localized[1],localized[2],localized[3],labels.pnl,localized[4],labels.equity].map(label=>{
    const row=el('div'),value=el('dd')
    row.append(el('dt','',label),value);bridgeList.append(row);return value
  })
  bridge.append(el('h4','',localized[0]),bridgeList)
  const metrics = el('dl', 'portfolio-metrics')
  const values = [t('钱包总权益'), labels.pnl, locale==='zh-Hans'?'累计收益率 (ROI)':locale==='zh-Hant'?'累計收益率 (ROI)':'ROI'].map((label,i) => {
    const group = el('div', ['portfolio-equity','portfolio-pnl','portfolio-roi'][i]), value = el('dd')
    group.append(el('dt', '', label), value)
    metrics.append(group)
    return value
  })
  const note = el('p', 'hub-note portfolio-method')
  const coverage = el('p', 'hub-note portfolio-coverage')
  const chartHeader = el('div', 'portfolio-chart-head')
  chartHeader.append(modeSelector.group)
  const primary=el('div','portfolio-primary'),main=el('div','portfolio-main'),funds=el('div','portfolio-funds')
  funds.hidden=true
  main.append(chartHeader,chart.chart)
  primary.append(metrics,funds,range.group,main)
  const content=el('div','portfolio-content')
  content.append(head,primary,coverage,bridge,note,dailySection)
  root.append(content)

  let period = '30d', mode = 'pnl', input, model, previousInputs = [], optionsKey = ''
  function setPeriod(id) {
    if (!periods.includes(id) || id === period) return
    period = id
    if (input) update(true)
  }
  function draw(reset) {
    if (!model) return
    modeSelector.select(mode)
    range.select(period)
    chart.setData(mode, model.series[mode], reset)
    dailyChart.setData('daily',model.series.daily,reset)
  }
  function update(reset = false) {
    const {owner, accounts, scope, status = {}} = input
    const list = scope ? accounts.filter(a => a.address === scope) : accounts
    const complete = !!owner && (scope ? list.length === 1 : !status.accountDiscoveryPending && !status.accountCatalogError && accounts.length === status.accounts)
    // Market/position ticks update other hub tabs much more often than historical data.
    // Refresh the status clock once per minute and recompute only on relevant changes.
    const now = Date.now()
    const inputs = [period, owner, scope, complete, Math.floor(now/60000), ...list.flatMap(a => [a.address, a.portfolioHistory, a.portfolioLedger, a.portfolioCertified, a.portfolioError])]
    if (!reset && inputs.length === previousInputs.length && inputs.every((v,i) => v === previousInputs[i])) return
    previousInputs = inputs
    model = portfolioView(list, {period, complete, now, verifiedFallback:true})
    values[1].previousElementSibling.textContent=periodLabels[period]+' · '+labels.pnl
    const amounts = [model.equity, model.netPnl, model.roi]
    values.forEach((node,i) => {
      node.className = (i === 1 || i === 2) ? sign(amounts[i]) : ''
      node.textContent = (model.approximate&&i!==0&&Number.isFinite(amounts[i])?'≈ ':'')+(i === 2 ? (Number.isFinite(model.roi) ? percent.format(model.roi/100) : model.ledgerPending?(locale==='zh-Hans'?'资金流水同步中':locale==='zh-Hant'?'資金流水同步中':'Cash flows syncing'):t('暂不可用')) : money(amounts[i], i !== 0))
    })
    const changes=[model.openingEquity,model.inflow,model.outflow===null?null:-model.outflow,model.netPnl,model.assetChange,model.equity]
    bridgeValues.forEach((node,i)=>{node.className=i===3?sign(changes[i]):'';node.textContent=money(changes[i],i>0&&i<5)})
    const openingNote=locale==='zh-Hans'?'期初权益按已核验的首次转入重建。':locale==='zh-Hant'?'期初權益按已核驗的首次轉入重建。':'Opening equity reconstructed from the verified initial funding.'
    const mismatchNote=locale==='zh-Hans'?'期初权益、资金流水与净盈亏未能核对一致，收益率暂不可计算。':locale==='zh-Hant'?'期初權益、資金流水與淨盈虧未能核對一致，收益率暫不可計算。':'Opening equity, cash flows and P&L do not reconcile; ROI is unavailable.'
    note.textContent = model.fundingMismatch?mismatchNote:model.roiMethod === 'modified-dietz' ? [copy.method,model.openingFromFunding?openingNote:''].filter(Boolean).join(' ') : model.cashflow === null ? copy.ledger : ''
    note.hidden = !note.textContent
    root.dataset.status = model.status
    const dates = Number.isFinite(model.from) && Number.isFinite(model.to) ? copy.coverage+' · '+utc(model.from)+' – '+utc(model.to)+' UTC' : ''
    const alignmentNote=model.approximate?(locale==='zh-Hans'?'各账户采样时间不同，汇总为邻近时间近似值':locale==='zh-Hant'?'各帳戶採樣時間不同，匯總為鄰近時間近似值':'Approximate aggregate: account samples have different timestamps'):''
    coverage.textContent = [model.status === 'stale' ? copy.stale : '', dates, alignmentNote].filter(Boolean).join(' · ')
    coverage.hidden = !coverage.textContent
    share.disabled = !onShare || model.status === 'missing' || !owner
    draw(reset)
    if(Number.isFinite(model.roi))onShareUpdate?.(shareSnapshot())
  }
  function render(next) {
    const reset = input?.owner !== next.owner || input?.scope !== next.scope
    input = next
    const key = JSON.stringify(next.accounts.map(a=>[a.address,a.name]))
    if (key !== optionsKey) {
      optionsKey = key
      const choices = [['',copy.accounts], ...next.accounts.map(a=>[
        a.address, a.address === next.owner ? t('主账户') : (a.name || t('子账户')) + ' · ' + a.address.slice(0,6) + '…' + a.address.slice(-4)
      ])]
      picker.replaceChildren(...choices.map(([value, label]) => {
        const option = el('option', '', label)
        option.value = value
        return option
      }))
    }
    picker.value = next.scope || ''
    if(funds.firstElementChild!==next.funds){funds.replaceChildren(...(next.funds?[next.funds]:[]))}
    funds.hidden=!next.funds
    update(reset)
    // Live updates only touch the headline; update() skips unchanged history.
    values[0].textContent = money(next.equity?.value ?? model?.equity)
    if (next.equity) values[0].title = new Date(next.equity.at).toLocaleString()
    else values[0].removeAttribute('title')
    return root
  }
  return {render, setPeriod}
}
