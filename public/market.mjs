import {financialSymbol} from './financial-symbols.mjs'
export const intervals = Object.freeze({
  '1m': 60_000, '5m': 300_000, '15m': 900_000, '1h': 3_600_000,
  '4h': 14_400_000, '1d': 86_400_000, '1w': 604_800_000,
})

export const seedCoins = Object.freeze(['BTC', 'ETH', 'SOL', 'HYPE'])
export const seedMarkets = Object.freeze(['xyz:XYZ100', 'xyz:SP500', 'xyz:NVDA', 'xyz:GOLD', 'xyz:CL'])
// First-visit watchlist: ten native crypto markets by volume plus the listed seed markets.
export function seedWatchlist(entries){
 const rows=entries.filter(e=>e&&e.source!=='spot'&&Number(e.volume)>0),listed=new Set(rows.map(e=>e.coin))
 const native=rows.filter(e=>!e.dex&&!binanceMarket(e.coin)&&!financialSymbol(e.coin)).sort((a,b)=>b.volume-a.volume).map(e=>e.coin)
 return [...new Set([...seedCoins,...native])].slice(0,10).concat(seedMarkets.filter(c=>listed.has(c)))
}

export const isSpotMarket=coin=>typeof coin==='string'&&(/^@\d{1,12}$/.test(coin)||coin==='PURR/USDC')
export const binanceMarket=coin=>typeof coin==='string'&&/^BINANCE:(SPOT|USDM):[\p{L}\p{N}]{2,30}$/u.test(coin)
export function market(coin) {
  const reference=financialSymbol(coin);if(reference)return {id:coin,coin,venue:reference.source,type:"REFERENCE",quote:null,priceType:reference.kind==='scalar'?'OBSERVATION':"INDEX",tradable:false}
  if(binanceMarket(coin)){const [,kind,symbol]=coin.split(':');return {id:`BINANCE:${kind==='USDM'?'PERP':kind}:${symbol}:TRADE`,coin,venue:'Binance',type:kind==='SPOT'?'SPOT':'PERP',quote:null,priceType:'TRADE'}}
  if(isSpotMarket(coin))return {id:`HYPERLIQUID:SPOT:${coin}:TRADE`,coin,venue:'Hyperliquid',type:'SPOT',quote:coin.includes('/')?coin.split('/')[1]:null,priceType:'TRADE'}
  return { id: `HYPERLIQUID:PERP:${coin}:USD:TRADE`, coin, venue: 'Hyperliquid',
    type: 'PERP', quote: 'USD', priceType: 'TRADE' }
}

// Hyperliquid's native weekly candles open Thursday 00:00 UTC. Charts, Pine and
// the closed-history archive use Monday-anchored UTC weeks (as TradingView and
// Binance do), so Hyperliquid weeks are built from its daily candles.
export const WEEK_MS=604800000,MONDAY_ORIGIN=345600000
export const mondayWeekStart=t=>Math.floor((t-MONDAY_ORIGIN)/WEEK_MS)*WEEK_MS+MONDAY_ORIGIN
// Request to send for a Hyperliquid candleSnapshot; a weekly request reads days.
export function hyperliquidCandleRequest(req){
 return req?.interval==='1w'?{...req,interval:'1d',startTime:mondayWeekStart(Number(req.startTime))}:req
}
// Raw Hyperliquid daily candles -> raw Monday-anchored weekly candles (same wire shape).
export function hyperliquidWeeksFromDays(raw,now=Date.now()){
 if(!Array.isArray(raw))return raw
 const groups=new Map()
 for(const d of raw){const t=Number(d?.t);if(!Number.isSafeInteger(t)||t%86400000!==0||!normalizeCandle(d,{coin:d.s,period:'1d'}))continue;const w=mondayWeekStart(t);if(!groups.has(w))groups.set(w,new Map());groups.get(w).set(t,d)}
 return [...groups].sort((a,b)=>a[0]-b[0]).flatMap(([t,g])=>{
  const days=[...g.values()].sort((a,b)=>Number(a.t)-Number(b.t)),num=k=>days.map(d=>Number(d[k]))
  if(days.some((d,i)=>Number(d.t)!==t+i*86400000)||t+WEEK_MS<=now&&days.length!==7)return []
  return [{t,T:t+WEEK_MS-1,s:days[0].s,i:'1w',o:days[0].o,c:days.at(-1).c,h:String(Math.max(...num('h'))),l:String(Math.min(...num('l'))),v:String(num('v').reduce((a,b)=>a+b,0)),n:num('n').reduce((a,b)=>a+(Number.isFinite(b)?b:0),0)}]
 })
}

export function seriesKey({ coin, period }) {
  return `${market(coin).id}|${period}`
}

export function importCandidates(token, known, catalog=[]) {
  if(/^BINANCE:(SPOT|PERP):[\p{L}\p{N}]{2,30}:TRADE$/u.test(token)){const coin=token.slice(0,-6).replace('BINANCE:PERP:','BINANCE:USDM:');return known.has(coin)?[{coin,match:'canonical'}]:[]}
  // Canonical IDs preserve the exchange symbol, including a possible namespace.
  if (/^HYPERLIQUID:SPOT:.*:TRADE$/i.test(token)) {
    const exact=token.slice('HYPERLIQUID:SPOT:'.length,-':TRADE'.length)
    return isSpotMarket(exact)&&known.has(exact)?[{coin:exact,match:'canonical'}]:[]
  }
  if (/^HYPERLIQUID:PERP:.*:USD:TRADE$/i.test(token)) {
    const exact = token.slice('HYPERLIQUID:PERP:'.length, -':USD:TRADE'.length)
    return !isSpotMarket(exact)&&known.has(exact) ? [{ coin: exact, match: 'canonical' }] : []
  }

  const suggestions = new Map()
  const add = (symbol, match) => {
    for (const coin of known) {
      if (coin.toUpperCase() === symbol.toUpperCase() && !suggestions.has(coin)) {
        suggestions.set(coin, { coin, match })
      }
    }
  }
  add(token, 'symbol')
  for(const entry of catalog)if(isSpotMarket(entry.coin)&&known.has(entry.coin)&&entry.pair?.toUpperCase()===token.toUpperCase())suggestions.set(entry.coin,{coin:entry.coin,match:'canonical'})
  if(token.includes('/')&&!/(?:\.P|-PERP)$/i.test(token))return [...suggestions.values()]
  const alias = token.slice(token.lastIndexOf(':') + 1).replace(/(?:\.P|-PERP)$/i, '')
  if (alias !== token) add(alias, 'alias')
  const base = alias.match(/^(.+?)[-_/]?(?:USDT|USDC|USD)$/i)
  if (base) add(base[1], 'alias')
  return [...suggestions.values()]
}

function numeric(value) {
  if ((typeof value !== 'number' && typeof value !== 'string') || String(value).trim() === '') return NaN
  return Number(value)
}

export function validBar({ timestamp, open, high, low, close, volume, turnover }) {
  return Number.isSafeInteger(timestamp) && timestamp >= 0 && timestamp <= 8.64e15 &&
    [open, high, low, close, volume].every(Number.isFinite) &&
    low > 0 && low <= Math.min(open, close) && high >= Math.max(open, close) && volume >= 0 &&
    (turnover === undefined || (Number.isFinite(turnover) && turnover >= 0 && (volume > 0 || turnover === 0)))
}

export function normalizeCandle(raw, { coin, period }) {
  if (!raw || raw.s !== coin || raw.i !== period || !Object.hasOwn(intervals, period)) return null
  const row = {
    timestamp: numeric(raw.t), closeTime: numeric(raw.T),
    open: numeric(raw.o), high: numeric(raw.h), low: numeric(raw.l),
    close: numeric(raw.c), volume: numeric(raw.v),
  }
  if (raw.q !== undefined && binanceMarket(coin)) row.turnover = numeric(raw.q)
  // T is the inclusive end of the exchange's interval in Unix milliseconds.
  return validBar(row) && row.closeTime - row.timestamp === intervals[period] - 1 ? row : null
}

export function normalizeHistory(raw, spec) {
  if (!Array.isArray(raw)) throw new Error('无有效历史行情')
  const byTime = new Map()
  let rejected = 0
  let duplicates = 0
  for (const item of raw) {
    const row = normalizeCandle(item, spec)
    if (!row) {
      rejected++
      continue
    }
    if (byTime.has(row.timestamp)) duplicates++
    byTime.set(row.timestamp, row)
  }
  return { rows: [...byTime.values()].sort((a, b) => a.timestamp - b.timestamp), rejected, duplicates }
}

export function summarizeBars(rows, interval) {
  const gaps = []
  for (let i = 1; i < rows.length; i++) {
    const expected = rows[i - 1].timestamp + interval
    const actual = rows[i].timestamp
    if (actual !== expected) {
      // A shifted boundary and an integer number of skipped bars are different anomalies.
      gaps.push({ expected, actual, missing: (actual - expected) % interval === 0
        ? Math.max(0, (actual - expected) / interval) : null })
    }
  }
  return gaps
}

export function candleState(row, now) {
  return now > row.closeTime ? 'elapsed' : 'open'
}

// Replay and backtest exclude running candles at capture time. Indicators reset
// across an observed gap so their lookback never crosses missing observations.
export function lowerBound(rows, timestamp) {
  let lo = 0
  let hi = rows.length
  while (lo < hi) {
    const mid = (lo + hi) >>> 1
    if (rows[mid].timestamp < timestamp) lo = mid + 1
    else hi = mid
  }
  return lo
}

export function containingIndex(rows, timestamp, interval) {
  const next = lowerBound(rows, timestamp)
  if (rows[next]?.timestamp === timestamp) return next
  return next > 0 && timestamp < (Number.isFinite(rows[next - 1].closeTime)?rows[next - 1].closeTime+1:rows[next - 1].timestamp + interval) ? next - 1 : -1
}

export function mergeHistory(rows, live) {
  const byTime = new Map(rows.map(row => [row.timestamp, row]))
  for (const row of live) byTime.set(row.timestamp, row)
  return [...byTime.values()].sort((a, b) => a.timestamp - b.timestamp)
}

// A repair keeps observed rows, overlays authoritative returned bars, then
// overlays messages received during the request. No synthetic candle filling.
export function repairObservedHistory(previous,returned,live,maxRows=600){
  if(!Number.isSafeInteger(maxRows)||maxRows<1||maxRows>5000)throw Error('Invalid repair limit')
  return mergeHistory(mergeHistory(previous,returned),live).slice(-maxRows)
}
export function shouldRepairGap(feed,now,interval){
  return !feed.request&&feed.gaps.some(g=>Number.isInteger(g.missing)&&g.missing>0&&g.actual-g.expected<=500*interval)&&
    now-(feed.lastRepairAt??-Infinity)>=60000
}

// Equality is on the normalized candle fields; changes to volume, turnover,
// or the inclusive end time must never be skipped.
export function sameCandle(a,b){
 return !!a&&!!b&&['timestamp','closeTime','open','high','low','close','volume','turnover'].every(k=>a[k]===b[k])
}

// Request strictly older bars; never overwrite an already observed candle with a
// response to an older-page request. Keep real gaps visible.
export function prependObservedHistory(current, older, limit=5000) {
  if (!Number.isSafeInteger(limit)||limit<1||limit>5000) throw Error('Invalid history limit')
  if (!current.length) return []
  const first=current[0].timestamp
  const eligible=older.filter(row=>row.timestamp<first)
  return mergeHistory(eligible,current).slice(-limit)
}
