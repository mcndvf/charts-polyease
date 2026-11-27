import {isBinance} from './binance-market.mjs'
import {t as uiText,tr as uiFormat} from "./i18n/runtime.mjs"
import {normalizeCondition,conditionSeries,conditionResults,conditionsHit} from './conditions.mjs'
import { candleState, intervals, market, summarizeBars, validBar, isSpotMarket } from './market.mjs'
import { calculateIndicator, INDICATOR_VERSION, indicatorDefinitions, indicatorFields, indicatorParams } from './indicators.mjs'

export const SNAPSHOT_VERSION = 1
export const BACKTEST_VERSION = '1.1.0'

function freeze(value) {
  if (value && typeof value === 'object') {
    Object.values(value).forEach(freeze)
    Object.freeze(value)
  }
  return value
}

export async function createSnapshot(spec, sourceRows, {
  capturedAt, source, retrievedAt = null, rejected = 0, duplicates = 0,
}) {
  if (typeof spec.coin !== 'string' || (!isSpotMarket(spec.coin)&&!isBinance(spec.coin)&&!/^[a-zA-Z0-9._:-]{1,120}$/.test(spec.coin)) ||
      !Object.hasOwn(intervals, spec.period)) throw new Error(uiText('快照市场或周期无效'))
  if (!Number.isSafeInteger(capturedAt) || !['browser', 'file'].includes(source)) {
    throw new Error(uiText('快照来源或捕获时间无效'))
  }
  const interval = intervals[spec.period]
  const bars = sourceRows.map(row => {
    if (!row || !validBar(row)) throw new Error(uiText('存在无效 OHLCV 记录'))
    const { timestamp, open, high, low, close, volume } = row
    const closeTime = timestamp + interval - 1
    if (closeTime > 8.64e15 || (row.closeTime !== undefined && row.closeTime !== closeTime)) {
      throw new Error(uiText('蜡烛结束毫秒与周期不符'))
    }
    if (timestamp > capturedAt) throw new Error(uiText('历史文件包含未来开盘记录'))
    return { timestamp, closeTime, open, high, low, close, volume, ...(row.turnover === undefined ? {} : {turnover:row.turnover}) }
  })
  bars.sort((a, b) => a.timestamp - b.timestamp)
  for (let i = 1; i < bars.length; i++) {
    if (bars[i].timestamp - bars[i - 1].timestamp < interval) throw new Error(uiText('蜡烛时间重复或区间重叠'))
  }
  const rows = bars.filter(row => candleState(row, capturedAt) === 'elapsed')
  if (!rows.length) throw new Error(uiText('没有已结束的蜡烛区间'))
  const metadata = {
    schemaVersion: SNAPSHOT_VERSION, indicatorVersion: INDICATOR_VERSION,
    market: market(spec.coin), period: spec.period, interval, timeZone: 'UTC',
    source, capturedAt, retrievedAt, rejected, duplicates,
    finality: 'interval-elapsed-at-capture', excludedOpenBars: bars.length - rows.length,
    firstOpen: rows[0].timestamp, lastClose: rows.at(-1).closeTime, rowCount: rows.length,
    gaps: summarizeBars(rows, interval),
  }
  const payload = new TextEncoder().encode(JSON.stringify({ metadata, rows }))
  const hash = await crypto.subtle.digest('SHA-256', payload)
  const id = Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, '0')).join('')
  return freeze({ id, metadata, rows })
}

export function screenSnapshots(snapshots) {
  return snapshots.map(snapshot => {
    const { interval, market, period, lastClose, gaps } = snapshot.metadata
    const rows = snapshot.rows
    return {
      id: snapshot.id, market: market.id, period, lastClose, gapCount: gaps.length,
      close: rows.at(-1).close,
      sma: calculateIndicator(rows, 'SMA', [20], interval).at(-1).p0,
      rsi: calculateIndicator(rows, 'RSI', [14], interval).at(-1).p0,
      volume: calculateIndicator(rows, 'VOL', [], interval).at(-1).volume,
    }
  }).sort((a, b) => (b.rsi ?? -1) - (a.rsi ?? -1) ||
    (a.market < b.market ? -1 : a.market > b.market ? 1 : 0) || b.lastClose - a.lastClose)
}

// Optional screening over exactly the captured closed rows, without new data requests.
export function screenByIndicator(snapshots,{indicator='RSI',params=[14],field='p0',op='all',threshold=null,direction='desc'}={}){
  if(!['all','gte','lte'].includes(op)||!['asc','desc'].includes(direction)||
     (op!=='all'&&!Number.isFinite(threshold)))throw Error(uiText('无效筛选条件'))
  if(indicator!=='close')indicatorParams(indicator,params)
  if(!indicatorFields(indicator,params).includes(field))throw Error(uiText('无效指标字段'))
  const results=snapshots.map(snapshot=>{
    const {rows,metadata}=snapshot
    const value=indicator==='close'?rows.at(-1).close:calculateIndicator(rows,indicator,params,metadata.interval).at(-1)?.[field]
    return {id:snapshot.id,value:Number.isFinite(value)?value:null,market:metadata.market.id,period:metadata.period,lastClose:metadata.lastClose}
  })
  const missing=results.filter(r=>r.value===null).length
  const matches=results.filter(r=>op==='all'||(r.value!==null&&(op==='gte'?r.value>=threshold:r.value<=threshold)))
  matches.sort((a,b)=>{
    if(a.value===null||b.value===null){if(a.value!==b.value)return a.value===null?1:-1}
    else if(a.value!==b.value)return direction==='asc'?a.value-b.value:b.value-a.value
    return a.market.localeCompare(b.market)||b.lastClose-a.lastClose||a.id.localeCompare(b.id)
  })
  return {matches,missing,total:results.length,engineVersion:INDICATOR_VERSION}
}

export function screenCombined(snapshots,primary,extras=[],mode='all'){
 if(!Array.isArray(extras)||extras.length>4||!['all','any'].includes(mode))throw Error(uiText('无效组合条件'));
 const first=normalizeCondition(primary,{maxPeriod:10000,allowAll:true});
 if(!extras.length)return screenByIndicator(snapshots,primary);
 if(first.op==='all'&&mode==='any')throw Error(uiText('任一模式要求主条件为实际阈值'));
 const conditions=[first,...extras.map(c=>normalizeCondition(c,{maxPeriod:10000}))];
 const ranked=screenByIndicator(snapshots,{...primary,op:'all'});
 const evidence=new Map(snapshots.map(s=>[s.id,conditionResults(s.rows,conditions,conditionSeries(s.rows,conditions,s.metadata.interval),s.rows.length-1,s.metadata.interval)]));
 const matches=ranked.matches.filter(r=>conditionsHit(evidence.get(r.id),mode)).map(r=>({...r,conditions:evidence.get(r.id)}));
 return {...ranked,matches,coverage:conditions.map((c,j)=>({condition:c,missing:[...evidence.values()].filter(r=>r[j].value===null).length})),mode};
}

export function replaySeries(snapshot) {
  const { rows, metadata } = snapshot
  return Object.fromEntries(Object.keys(indicatorDefinitions).filter(n=>n!=='MA').map(name =>
    [name, calculateIndicator(rows, name, undefined, metadata.interval)]))
}

export function strategySignal(strategy, previous, current, row) {
  if (!previous) return {enter:false,exit:false}
    let enter=false, exit=false
    if (strategy==='RSI') {
      if (![previous.p0,current.p0].every(Number.isFinite)) return {enter:false,exit:false}
      enter=previous.p0<=30&&current.p0>30
      exit=previous.p0>=70&&current.p0<70
    } else if (strategy==='DONCHIAN') {
      // Prior channel, excluding the signal candle itself.
      if (![previous.upper,previous.lower].every(Number.isFinite)) return {enter:false,exit:false}
      enter=row.close>previous.upper
      exit=row.close<previous.lower
    } else {
      if (![previous.p0,previous.p1,current.p0,current.p1].every(Number.isFinite)) return {enter:false,exit:false}
      enter=previous.p0<=previous.p1&&current.p0>current.p1
      exit=previous.p0>=previous.p1&&current.p0<current.p1
    }
  return {enter,exit}
}

export function runBacktest(snapshot, settings) {
  const { fast, slow, feeBps, slippageBps, stopPct, targetPct, ambiguity, strategy = 'SMA' } = settings
  if (!['SMA','EMA','RSI','DONCHIAN'].includes(strategy) || !Number.isInteger(fast) || !Number.isInteger(slow) || fast < 1 || slow <= fast || slow > 10_000 ||
      ![feeBps, slippageBps].every(value => Number.isFinite(value) && value >= 0 && value <= 1000) ||
      ![stopPct, targetPct].every(value => Number.isFinite(value) && value >= 0 && value < 100) ||
      !['reject', 'stop-first', 'target-first'].includes(ambiguity)) {
    throw new Error(uiText('回测参数无效'))
  }
  if (snapshot.metadata.gaps.length) throw new Error(uiText('快照含时间缺口，无法回测'))
  const rows = snapshot.rows
  if (rows.length < slow + 2) throw new Error(uiFormat`至少需要 ${slow + 2} 根已结束蜡烛`)
  // For RSI and Donchian use fixed, explicit thresholds/period conventions.
  // Every signal uses only the current and earlier closed candles.
  const averages = calculateIndicator(rows, strategy, ['SMA','EMA'].includes(strategy) ? [fast, slow] : [slow], snapshot.metadata.interval)
  const feeRate = feeBps / 10_000
  const slippage = slippageBps / 10_000
  const trades = []
  let position
  let pending
  let ambiguousBars = 0

  function close(price, row, reason) {
    const exit = price * (1 - slippage)
    const exitFee = exit * feeRate
    trades.push({
      ...position, exitTime: row.timestamp, exit, exitFee, reason, net: exit - position.entry - position.entryFee - exitFee,
    })
    position = undefined
  }
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i]
    if (pending === 'exit') close(row.open, row, 'cross')
    if (pending === 'entry') {
      const entry = row.open * (1 + slippage)
      position = { entry, entryTime: row.timestamp, entryFee: entry * feeRate }
    }
    pending = undefined
    if (position) {
      const stop = stopPct ? position.entry * (1 - stopPct / 100) : -Infinity
      const target = targetPct ? position.entry * (1 + targetPct / 100) : Infinity
      if (row.open <= stop) close(row.open, row, 'stop-open')
      else if (row.open >= target) close(row.open, row, 'target-open')
      else if (row.low <= stop && row.high >= target) {
        ambiguousBars++
        if (ambiguity === 'reject') throw new Error(uiFormat`同根蜡烛同时触及止损与止盈 · ${new Date(row.timestamp).toISOString()}`)
        if (ambiguity === 'stop-first') close(stop, row, 'stop-first')
        else close(target, row, 'target-first')
      } else if (row.low <= stop) close(stop, row, 'stop')
      else if (row.high >= target) close(target, row, 'target')
    }
    const previous = averages[i - 1]
    const current = averages[i]
    const {enter,exit}=strategySignal(strategy,previous,current,row)
    if (!position && enter) pending='entry'
    if (position && exit) pending='exit'
  }
  return freeze({
    metadata: { backtestVersion: BACKTEST_VERSION, indicatorVersion: INDICATOR_VERSION,
      snapshotId: snapshot.id, settings: { strategy, fast, slow, feeBps, slippageBps, stopPct, targetPct, ambiguity } },
    trades, ambiguousBars, realized: trades.reduce((sum, trade) => sum + trade.net, 0),
    openPosition: position ? { ...position, markedAt: rows.at(-1).closeTime, mark: rows.at(-1).close,
      unrealized: rows.at(-1).close - position.entry - position.entryFee } : null,
    pendingAtEnd: pending ?? null,
  })
}
