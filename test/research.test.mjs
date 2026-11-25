import { test } from 'node:test'
import assert from 'node:assert/strict'
import { calculateIndicator, chartIndicator, registerSharedIndicators } from '../public/indicators.mjs'
import { createSnapshot, replaySeries, runBacktest, screenSnapshots } from '../public/research.mjs'

const minute = 60_000
const bars = closes => closes.map((close, i) => ({
  timestamp: i * minute, open: close, high: close + 1, low: close - 1, close, volume: i + 1,
}))
const values = (rows, name, params, field = 'p0') =>
  calculateIndicator(rows, name, params, minute).map(row => row[field])
const snapshot = (rows, capturedAt = 100 * minute) =>
  createSnapshot({ coin: 'BTC', period: '1m' }, rows, { source: 'file', capturedAt })

test('SMA, EMA and volume use seeded warm-up and deterministic history', () => {
  const rows = bars([10, 11, 13, 16])
  assert.deepEqual(values(rows, 'SMA', [2]), [undefined, 10.5, 12, 14.5])
  assert.deepEqual(values(rows, 'EMA', [2]), [undefined, 10.5, 12.166666666666666, 14.722222222222221])
  assert.deepEqual(values(rows, 'VOL', [], 'volume'), [1, 2, 3, 4])
  assert.deepEqual(values(rows, 'VOL', [2]), [undefined, 1.5, 2.5, 3.5])
})

test('Wilder RSI handles rising, falling, flat and mixed sequences', () => {
  assert.deepEqual(values(bars([10, 11, 12, 9, 10]), 'RSI', [2]), [undefined, undefined, 100, 25, 50])
  assert.equal(values(bars([12, 11, 10]), 'RSI', [2]).at(-1), 0)
  assert.equal(values(bars([10, 10, 10]), 'RSI', [2]).at(-1), 50)
})

test('Wilder ATR uses previous close for true range and resets at gaps', () => {
  const rows = bars([10, 15, 16, 30, 31])
  rows[3].timestamp += minute
  rows[4].timestamp += minute
  assert.deepEqual(values(rows, 'ATR', [2]), [undefined, 4, 3, undefined, 2])
  assert.deepEqual(values(rows, 'SMA', [2]), [undefined, 12.5, 15.5, undefined, 30.5])
})

test('MACD seeds its signal after the slow EMA and defines histogram as line minus signal', () => {
  const result = calculateIndicator(bars([10, 11, 12, 14, 15]), 'MACD', [2, 3, 2], minute)
  assert.equal(result[1].macd, undefined)
  assert.equal(result[2].macd, 0.5)
  assert.equal(result[2].signal, undefined)
  assert.equal(result[3].signal, (result[2].macd + result[3].macd) / 2)
  assert.equal(result[4].histogram, result[4].macd - result[4].signal)
  assert.throws(() => calculateIndicator([], 'MACD', [26, 12, 9], minute), /无效/)
})

test('chart custom indicator calculations match replay across every prefix including gaps', async () => {
  const registered = new Map()
  registerSharedIndicators({ registerIndicator: indicator => registered.set(indicator.name, indicator) })
  const rows = bars(Array.from({ length: 100 }, (_, i) => 10 + i % 8))
  for (const row of rows.slice(60)) row.timestamp += minute
  const replay = replaySeries(await snapshot(rows, 200 * minute))
  for (const [name, frames] of Object.entries(replay)) {
    const chart = chartIndicator({ name, interval: minute })
    const compute = registered.get(chart.name).calc
    for (let end = 1; end <= rows.length; end++) {
      assert.deepEqual(compute(rows.slice(0, end), chart).at(-1), frames[end - 1])
    }
  }
})

test('snapshot canonicalizes rows, excludes open intervals, freezes metadata and hashes contents', async () => {
  const rows = bars([10, 11, 12])
  const first = await snapshot(rows, 2 * minute)
  const second = await snapshot([...rows].reverse(), 2 * minute)
  assert.equal(first.id, second.id)
  assert.equal(first.rows.length, 2)
  assert.equal(first.metadata.excludedOpenBars, 1)
  assert.equal(first.metadata.lastClose, 2 * minute - 1)
  assert.equal(first.metadata.timeZone, 'UTC')
  assert.equal(first.metadata.market.id, 'HYPERLIQUID:PERP:BTC:USD:TRADE')
  assert.throws(() => { first.metadata.market.coin = 'ETH' }, TypeError)
  rows[0].close = 10.5
  assert.equal(first.rows[0].close, 10)
  assert.notEqual((await snapshot(rows, 2 * minute)).id, first.id)
  await assert.rejects(snapshot([rows[0], rows[0]]), /重复/)
  await assert.rejects(snapshot(rows, minute), /未来/)
})

test('screener consumes shared indicator results and reports last close and gaps', async () => {
  const rows = bars(Array.from({ length: 26 }, (_, i) => 10 + i))
  const result = screenSnapshots([await snapshot(rows)])[0]
  assert.equal(result.sma, values(rows, 'SMA', [20]).at(-1))
  assert.equal(result.rsi, 100)
  assert.equal(result.volume, 26)
  assert.equal(result.lastClose, 26 * minute - 1)
})

const settings = { fast: 1, slow: 2, feeBps: 10, slippageBps: 20, stopPct: 0, targetPct: 0, ambiguity: 'reject' }

test('backtest uses next open fills, adverse slippage and both fill fees', async () => {
  const rows = bars([10, 9, 10, 12, 9, 7])
  const result = runBacktest(await snapshot(rows), settings)
  assert.equal(result.trades.length, 1)
  const trade = result.trades[0]
  assert.equal(trade.entryTime, 3 * minute)
  assert.equal(trade.exitTime, 5 * minute)
  assert.equal(trade.entry, 12 * 1.002)
  assert.equal(trade.exit, 7 * 0.998)
  assert.equal(result.realized, trade.exit - trade.entry - trade.entryFee - trade.exitFee)
  assert.throws(() => { result.metadata.settings.fast = 99 }, TypeError)
})

test('backtest distinguishes ambiguous OHLC from known opening gaps and rejects missing bars', async () => {
  const rows = bars([10, 9, 10, 12, 9, 7])
  rows[3].low = 10
  rows[3].high = 14
  const data = await snapshot(rows)
  const protective = { ...settings, feeBps: 0, slippageBps: 0, stopPct: 10, targetPct: 10 }
  assert.throws(() => runBacktest(data, protective), /同时触及/)
  const stop = runBacktest(data, { ...protective, ambiguity: 'stop-first' })
  const target = runBacktest(data, { ...protective, ambiguity: 'target-first' })
  assert.equal(stop.trades[0].reason, 'stop-first')
  assert.equal(target.trades[0].reason, 'target-first')
  assert.equal(target.ambiguousBars, 1)
  assert.ok(stop.realized < 0 && target.realized > 0)
  rows[3].low = 11.5
  rows[3].high = 12.5
  rows[4].high = 14
  const gap = runBacktest(await snapshot(rows), protective)
  assert.equal(gap.trades[0].reason, 'stop-open')
  assert.equal(gap.trades[0].exit, 9)
  const incomplete = await snapshot(rows.filter((_, i) => i !== 4))
  assert.throws(() => runBacktest(incomplete, settings), /时间缺口/)
})

test('backtest marks remaining exposure and leaves the last signal unfilled', async () => {
  const result = runBacktest(await snapshot(bars([10, 9, 10, 11, 12])), settings)
  assert.equal(result.trades.length, 0)
  assert.equal(result.openPosition.mark, 12)
  assert.ok(result.openPosition.unrealized > 0)
  const pending = runBacktest(await snapshot(bars([11, 10, 9, 12])), settings)
  assert.equal(pending.pendingAtEnd, 'entry')
  assert.equal(pending.openPosition, null)
})
