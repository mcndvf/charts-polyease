// Hyperliquid's combined account periods already include the perp portfolio.
const periods = new Map([['day', '24h'], ['week', '7d'], ['month', '30d'], ['allTime', 'all']])
const hour = 3600000
const day = 24 * hour
const maxSampleAge = {'24h': hour, '7d': 4 * hour, '30d': 12 * hour, all: 2 * day}

function number(value) {
  if (typeof value !== 'number' && !(typeof value === 'string' && /^-?\d+(?:\.\d+)?$/.test(value))) return null
  const n = Number(value)
  return Number.isFinite(n) ? n : null
}

function samples(raw, now) {
  const unique = new Map()
  for (const row of Array.isArray(raw) ? raw : []) {
    if (!Array.isArray(row) || row.length !== 2) continue
    const [time, value] = row.map(number)
    if (!Number.isSafeInteger(time) || time <= 0 || time > now + 60000 || value === null) continue
    // A conflicting observation at the same instant has no verified value.
    unique.set(time, unique.has(time) && unique.get(time) !== value ? null : value)
  }
  return [...unique].filter(([, value]) => value !== null).sort(([a], [b]) => a - b)
}

export function normalizePortfolioHistory(raw, now = Date.now()) {
  const result = {}
  const seen = new Set()
  for (const row of Array.isArray(raw) ? raw : []) {
    if (!Array.isArray(row)) continue
    const period = periods.get(row[0])
    if (!period) continue
    if (seen.has(period)) {
      delete result[period]
      continue
    }
    seen.add(period)
    const equity = samples(row[1]?.accountValueHistory, now)
    const pnl = samples(row[1]?.pnlHistory, now)
    if (equity.length || pnl.length) result[period] = {equity, pnl}
  }
  return Object.keys(result).length ? {periods: result, fetchedAt: now} : null
}

const wallet = value => typeof value === 'string' && /^0x[a-f0-9]{40}$/i.test(value) ? value.toLowerCase() : null

function externalFlow(delta, address) {
  const usd = number(delta?.usdc)
  switch (delta?.type) {
    case 'accountClassTransfer':
      // Both spot and perps belong to this account-wide portfolio.
      return usd !== null && usd >= 0 && typeof delta.toPerp === 'boolean' ? {value: 0} : null
    case 'liquidation':
      return {value: 0}
    case 'deposit':
    case 'withdraw':
      return usd !== null && usd >= 0 ? {value: delta.type === 'deposit' ? usd : -usd} : null
    case 'internalTransfer':
    case 'subAccountTransfer':
    case 'spotTransfer':
    case 'send': {
      const sender = wallet(delta.user)
      const recipient = wallet(delta.destination)
      const amount = ['send', 'spotTransfer'].includes(delta.type) ? number(delta.usdcValue) : usd
      if (!sender || !recipient || (sender !== address && recipient !== address) || amount === null || amount < 0) return null
      return {value: sender === address ? -amount : amount, sender, recipient}
    }
    default:
      return null
  }
}

// 'complete' must come from a bounded, successful exchange ledger read; a
// truncated or unverified response may never certify a zero-flow period.
export function normalizePortfolioLedger(raw, {address, from, to, complete} = {}) {
  address = wallet(address)
  if (!address || complete !== true || !Array.isArray(raw) || !Number.isSafeInteger(from) || !Number.isSafeInteger(to) || from < 0 || to < from) return null
  const events = []
  const seen = new Set()
  for (const row of raw) {
    const time = row?.time
    if (!Number.isSafeInteger(time) || time < from || time > to) return null
    const hash = typeof row.hash === 'string' && /^0x[a-f0-9]{64}$/i.test(row.hash) ? row.hash.toLowerCase() : null
    const key = hash + '/' + time
    // Multiple entries with one transaction identity cannot be independently
    // verified as distinct events. Keep that interval explicitly unavailable.
    const flow = hash && !seen.has(key) ? externalFlow(row.delta, address) : null
    seen.add(key)
    events.push({time, flow})
  }
  return {address, from, to, events: events.sort((a, b) => a.time - b.time)}
}

function aligned(series) {
  if (series.some(rows => !rows?.length)) return []
  const [first, ...others] = series
  const maps = others.map(rows => new Map(rows))
  const result = []
  for (const [time, value] of first) {
    if (maps.some(map => !map.has(time))) continue
    const sum = maps.reduce((total, map) => total + map.get(time), value)
    if (Number.isFinite(sum)) result.push([time, sum])
  }
  return result
}

// PnL is sampled cumulative PnL. Use the last observed value in each UTC
// day and compare to the preceding day's close. The first bar can cover a
// partial day. A multi-day gap never becomes a single daily return.
function dailyChanges(pnl) {
  const daily = new Map()
  for (let i = 1; i < pnl.length; i++) {
    const [time, value] = pnl[i]
    const [previousTime, previousValue] = pnl[i - 1]
    if (time - previousTime > day) continue
    // An interval ending exactly at midnight closes the previous UTC day.
    const date = Math.floor((time - 1) / day) * day
    daily.set(date, (daily.get(date) ?? 0) + value - previousValue)
  }
  return [...daily]
}

function periodFlows(accounts, from, to) {
  const scope = new Set(accounts.map(a => wallet(a.address)))
  const flows = []
  for (const account of accounts) {
    const ledger = account.portfolioLedger
    if (!ledger || ledger.address !== wallet(account.address) || ledger.from > from || ledger.to < to) return null
    for (const {time, flow} of ledger.events) {
      if (time <= from || time > to) continue
      if (!flow) return null
      if (scope.has(flow.sender) && scope.has(flow.recipient)) continue
      if (flow.value) flows.push([time, flow.value])
    }
  }
  return flows.sort(([a], [b]) => a - b)
}

function dietz(equity, flows) {
  const [start, opening] = equity[0]
  const points = []
  let i = 0, net = 0, moment = 0, roi = null
  for (const [time, closing] of equity) {
    while (i < flows.length && flows[i][0] <= time) {
      const [at, amount] = flows[i++]
      net += amount
      moment += amount * (at - start)
    }
    const duration = time - start
    const capital = duration ? opening + net - moment / duration : opening
    const value = capital > 0 ? (closing - opening - net) / capital * 100 : null
    roi = Number.isFinite(value) ? value : null
    if (roi !== null) points.push([time, roi])
  }
  return {roi, points}
}

export function portfolioView(accounts, {period = '30d', complete = true, now = Date.now()} = {}) {
  const result = {
    period, status: 'missing', from: null, to: null, equity: null, netPnl: null,
    roi: null, roiMethod: null, cashflow: null, inflow: null, outflow: null, openingEquity: null, assetChange: null, series: {equity: [], pnl: [], daily: [], roi: []}
  }
  if (!complete || !accounts.length || accounts.some(a => a.provisional)) return result
  const addresses = accounts.map(a => wallet(a.address))
  if (addresses.includes(null) || new Set(addresses).size !== accounts.length) return result
  const windows = accounts.map(a => a.portfolioHistory?.periods[period])
  let equity = aligned(windows.map(w => w?.equity))
  let pnl = aligned(windows.map(w => w?.pnl))
  // The card's metrics, ledger, and share all refer to exactly one observed
  // interval. Independent holes within that interval do not change its ends.
  if (equity.length && pnl.length) {
    const times = new Set(pnl.map(([time]) => time))
    const shared = equity.filter(([time]) => times.has(time))
    if (shared.length >= 2) {
      const from = shared[0][0], to = shared.at(-1)[0]
      equity = equity.filter(([time]) => time >= from && time <= to)
      pnl = pnl.filter(([time]) => time >= from && time <= to)
    } else {
      pnl = []
    }
  }
  const source = equity.length ? equity : pnl
  if (!source.length) return result
  result.from = source[0][0]
  result.to = source.at(-1)[0]
  result.status = now - result.to > maxSampleAge[period] || accounts.some(a => a.portfolioError || now - a.portfolioHistory.fetchedAt > 5 * 60000) ? 'stale' : 'ready'
  result.series.equity = equity
  result.equity = equity.at(-1)?.[1] ?? null
  if (equity.length >= 2) { result.openingEquity = equity[0][1]; result.assetChange = result.equity - result.openingEquity }
  if (pnl.length > 1) {
    result.series.pnl = pnl.map(([time, value]) => [time, value - pnl[0][1]])
    result.netPnl = result.series.pnl.at(-1)[1]
    result.series.daily = dailyChanges(pnl)
  }
  if (result.to === result.from) return result
  const flows = periodFlows(accounts, result.from, result.to)
  if (flows === null) return result
  result.cashflow = flows.reduce((sum, [, value]) => sum + value, 0)
  result.inflow = flows.reduce((sum, [, value]) => sum + Math.max(0, value), 0)
  result.outflow = flows.reduce((sum, [, value]) => sum + Math.max(0, -value), 0)
  if (equity.length >= 2) {
    const {roi, points} = dietz(equity, flows)
    result.roi = roi
    if (roi !== null) {
      result.roiMethod = 'modified-dietz'
      result.series.roi = points
    }
  }
  return result
}
