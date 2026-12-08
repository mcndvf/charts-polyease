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

// Hyperliquid samples each account on its own clock, and each live
// portfolio response has a different final timestamp. Pair real observations
// once, monotonically, within a bounded fraction of the period's sampling
// cadence. Never extrapolate or carry an old balance indefinitely.
const alignmentTolerance = {'24h':hour, '7d':hour, '30d':5*hour, all:12*hour}
function aligned(series, period) {
  const rows = [], matches = new Map()
  if (series.some(rows => !rows?.length)) return {rows,matches}
  const [first, ...others] = series
  const cursors = others.map(()=>-1)
  const append = group => {
    const times=group.map(p=>p[0]),time=Math.min(...times)
    const value=group.reduce((sum,p)=>sum+p[1],0)
    if(!Number.isFinite(value)||rows.length&&time<=rows.at(-1)[0])return false
    rows.push([time,value]);matches.set(time,times);return true
  }
  const latest=series.map(s=>s.at(-1))
  // Keep the latest jointly fresh observation for the actual equity snapshot.
  const pairedLatest=series.length>1&&Math.max(...latest.map(p=>p[0]))-Math.min(...latest.map(p=>p[0]))<=120000
  const stop=first.length-(pairedLatest?1:0)
  for(let i=0;i<stop;i++){
    const point=first[i],indices=[]
    for(let j=0;j<others.length;j++){
      const list=others[j],limit=list.length-(pairedLatest?1:0)
      let k=cursors[j]+1
      if(k>=limit)break
      while(k+1<limit&&Math.abs(list[k+1][0]-point[0])<=Math.abs(list[k][0]-point[0]))k++
      if(Math.abs(list[k][0]-point[0])>(alignmentTolerance[period]??0))break
      indices.push(k)
    }
    if(indices.length!==others.length)continue
    if(append([point,...others.map((list,j)=>list[indices[j]])]))indices.forEach((k,j)=>cursors[j]=k)
  }
  if(pairedLatest)append(latest)
  return {rows,matches}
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

function periodFlows(accounts, from, to, startTimes, endTimes) {
  const scope = new Map(accounts.map((a,i) => [wallet(a.address),i]))
  const flows = []
  for (let i=0;i<accounts.length;i++) {
    const account=accounts[i],ledger=account.portfolioLedger
    const begin=startTimes[i],end=endTimes[i]
    if (!ledger || ledger.address !== wallet(account.address) || ledger.from > begin || ledger.to < end) return null
    for (const {time, flow} of ledger.events) {
      if (time <= begin || time > end) continue
      if (!flow) return null
      if (scope.has(flow.sender) && scope.has(flow.recipient)) {
        // A transfer crossing only one account's sampled boundary cannot be
        // cancelled reliably. Do not certify ROI or flows in that case.
        const other=scope.get(flow.sender)===i?scope.get(flow.recipient):scope.get(flow.sender)
        if(time<=startTimes[other]||time>endTimes[other])return null
        continue
      }
      if (flow.value) {
        // Do not attribute a nonzero external flow within asynchronous
        // endpoint uncertainty to a common sampling interval.
        if(time>to||time<=Math.max(...startTimes))return null
        flows.push([time, flow.value])
      }
    }
  }
  return flows.sort(([a], [b]) => a - b)
}

// Some newly funded wallets return a zero allTime seed AFTER the first
// deposit. A longer period supplies an earlier observed empty account.
// Recover the funded opening only from a complete ledger and a reconciled
// first funded sample, not by treating the unexplained equity as profit.
const reconciles=(a,b)=>Math.abs(a-b)<=0.02
function fundedOpening(account,equity,pnl,period){
  if(period!=='all'||equity.length<2||pnl.length<2||equity[0][1]!==0||pnl[0][1]!==0)return null
  const seed=equity[0][0],first=equity[1],firstPnl=pnl[1]
  if(pnl[0][0]!==seed||first[1]<=0||firstPnl[0]!==first[0])return null
  const history=account.portfolioHistory?.periods,ledger=account.portfolioLedger
  if(!ledger||ledger.address!==wallet(account.address)||ledger.to<equity.at(-1)[0])return null
  const earlier=Object.values(history).flatMap(p=>p.equity.filter(([t,v])=>t<seed&&v===0&&p.pnl.some(([pt,pv])=>pt===t&&pv===0))).sort((a,b)=>b[0]-a[0]).find(([t])=>ledger.from<=t)
  if(!earlier)return null
  const entries=ledger.events.filter(e=>e.time>earlier[0]&&e.time<=first[0])
  if(entries.some(e=>!e.flow))return null
  const flows=entries.filter(e=>e.flow.value!==0)
  if(flows.length!==1||flows[0].time>=seed||flows[0].flow.value<=0)return null
  const {time,flow:{value}}=flows[0]
  if(!reconciles(first[1]-firstPnl[1],value))return null
  // The actual funded opening is derived from the confirmed transfer.
  // Retain every subsequent observed PnL and equity sample.
  const fundedEquity=[[time,value],...equity.filter(([t])=>t>=first[0])]
  const fundedPnl=[[time,0],...pnl.filter(([t])=>t>=first[0])]
  const later=periodFlows([account],time,fundedEquity.at(-1)[0],[time],[fundedEquity.at(-1)[0]])
  if(!later||!reconciles(fundedEquity.at(-1)[1]-value-later.reduce((n,[,v])=>n+v,0),fundedPnl.at(-1)[1]))return null
  return {equity:fundedEquity,pnl:fundedPnl}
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

function calculatePortfolioView(accounts, {period = '30d', complete = true, now = Date.now()} = {}) {
  const result = {
    period, status: 'missing', approximate: false, alignmentSkewMs: 0, from: null, to: null, equity: null, netPnl: null,
    roi: null, roiMethod: null, ledgerPending: false, openingFromFunding: false, fundingMismatch: false, cashflow: null, inflow: null, outflow: null, openingEquity: null, assetChange: null, series: {equity: [], pnl: [], daily: [], roi: []}
  }
  if (!complete || !accounts.length || accounts.some(a => a.provisional)) return result
  const addresses = accounts.map(a => wallet(a.address))
  if (addresses.includes(null) || new Set(addresses).size !== accounts.length) return result
  const windows = accounts.map(a => a.portfolioHistory?.periods[period])
  const equityAligned = aligned(windows.map(w => w?.equity),period)
  const pnlAligned = aligned(windows.map(w => w?.pnl),period)
  let equity=equityAligned.rows, pnl=pnlAligned.rows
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
  const corrected=accounts.length===1?fundedOpening(accounts[0],equity,pnl,period):null
  if(corrected){equity=corrected.equity;pnl=corrected.pnl;result.openingFromFunding=true}
  const source = equity.length ? equity : pnl
  if (!source.length) return result
  result.from = source[0][0]
  result.to = source.at(-1)[0]
  const selectedMatches=[...equity.map(([t])=>equityAligned.matches.get(t)),...pnl.map(([t])=>pnlAligned.matches.get(t))].filter(Boolean)
  result.alignmentSkewMs=selectedMatches.reduce((max,times)=>Math.max(max,Math.max(...times)-Math.min(...times)),0)
  result.approximate=result.alignmentSkewMs>0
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
  // Certify coverage against each account's actual sampled endpoints,
  // not the canonical timestamp of a different account's response.
  const startTimes=corrected?[result.from]:(equity.length?equityAligned:pnlAligned).matches.get(result.from)
  const endTimes=(equity.length?equityAligned:pnlAligned).matches.get(result.to)
  result.ledgerPending=accounts.some((a,i)=>!a.portfolioLedger||a.portfolioLedger.address!==wallet(a.address)||a.portfolioLedger.from>startTimes[i]||a.portfolioLedger.to<endTimes[i])
  const flows=periodFlows(accounts,result.from,result.to,startTimes,endTimes)
  if (flows === null) return result
  result.cashflow = flows.reduce((sum, [, value]) => sum + value, 0)
  result.inflow = flows.reduce((sum, [, value]) => sum + Math.max(0, value), 0)
  result.outflow = flows.reduce((sum, [, value]) => sum + Math.max(0, -value), 0)
  if (equity.length >= 2) {
    // A zero opening with a material unexplained equity/PnL difference
    // cannot certify a return. In particular, never count omitted funding
    // as trading profit if the recovered opening cannot be corroborated.
    if(equity[0][1]===0&&result.netPnl!==null&&!reconciles(result.assetChange-result.cashflow,result.netPnl)){result.fundingMismatch=true;return result}
    const {roi, points} = dietz(equity, flows)
    result.roi = roi
    if (roi !== null) {
      result.roiMethod = 'modified-dietz'
      result.series.roi = points
    }
  }
  return result
}

// During a history refresh, the newest exchange sample can be ahead of its
// verified cash-flow ledger. Retain a coherent earlier snapshot, never a
// previous ROI combined with a newer equity/PnL interval. The sidebar still
// reads the latest observations; only the portfolio/share view opts in.
export function portfolioView(accounts, options = {}) {
  const latest=calculatePortfolioView(accounts,options)
  if(!options.verifiedFallback||!latest.ledgerPending||!accounts.every(a=>a.portfolioCertified))return latest
  const verified=calculatePortfolioView(accounts.map(a=>({...a,portfolioHistory:a.portfolioCertified.history,portfolioLedger:a.portfolioCertified.ledger})),options)
  const now=options.now??Date.now()
  if(verified.roi===null||verified.to>latest.to||now-verified.to>maxSampleAge[latest.period])return latest
  return {...verified,status:'stale',ledgerPending:true}
}
