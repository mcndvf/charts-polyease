import { test } from 'node:test'
import assert from 'node:assert/strict'
import { alignTimeRange, cursorPosition, mountDrawings, visibleTimes } from '../public/chart-behavior.mjs'
import {
  candleState, containingIndex, importCandidates, market, mergeHistory, normalizeHistory, summarizeBars,
} from '../public/market.mjs'

const minute = 60_000
const candles = [0, 1, 2, 3, 4].map(i => ({ timestamp: i * minute }))
const spec = { coin: 'ETH', period: '1m' }
const raw = (i, fields) => ({ t: i * minute, T: (i + 1) * minute - 1, s: 'ETH', i: '1m',
  o: '5.5', h: '6', l: '5', c: '5.7', v: '0', ...fields })

test('symbol imports preserve canonical identity and present explicit alias choices', () => {
  const known = new Set(['ETH', 'ETHUSD', 'xyz:ABC', 'abc', 'Abc'])
  assert.deepEqual(importCandidates('HYPERLIQUID:PERP:xyz:ABC:USD:TRADE', known),
    [{ coin: 'xyz:ABC', match: 'canonical' }])
  assert.deepEqual(importCandidates('HYPERLIQUID:PERP:XYZ:ABC:USD:TRADE', known), [])
  assert.deepEqual(importCandidates('HYPERLIQUID:PERP:ETH:USD:MARK', known), [])
  assert.deepEqual(importCandidates('ETHUSD', known), [
    { coin: 'ETHUSD', match: 'symbol' }, { coin: 'ETH', match: 'alias' },
  ])
  assert.deepEqual(importCandidates('BINANCE:ETHUSDT.P', known), [{ coin: 'ETH', match: 'alias' }])
  assert.equal(importCandidates('ABC', known).length, 2)
  assert.equal(market('ETH').priceType, 'TRADE')
})

test('candle normalization rejects wrong market, interval, out-of-range OHLC and malformed values', () => {
  const { rows, rejected, duplicates } = normalizeHistory([
    raw(3), raw(0), raw(3, { c: '5.9' }), raw(1, { i: '5m' }), raw(1, { s: 'BTC' }),
    raw(1, { l: '6' }), raw(1, { v: null }), raw(1, { T: null }),
  ], spec)
  assert.deepEqual(rows.map(row => [row.timestamp, row.close, row.volume]), [[0, 5.7, 0], [3 * minute, 5.9, 0]])
  assert.equal(rejected, 5)
  assert.equal(duplicates, 1)
  assert.equal(candleState(rows[0], minute - 1), 'open')
  assert.equal(candleState(rows[0], minute), 'elapsed')
  assert.deepEqual(summarizeBars(rows, minute), [{ expected: minute, actual: 3 * minute, missing: 2 }])
  assert.deepEqual(summarizeBars([rows[0], { timestamp: minute + 1 }], minute),
    [{ expected: minute, actual: minute + 1, missing: null }])
})

test('live rows arriving during snapshot load replace duplicates and fill gaps', () => {
  const { rows } = normalizeHistory([raw(0), raw(2)], spec)
  const live = normalizeHistory([raw(1), raw(2, { c: '5.8' }), raw(3)], spec).rows
  assert.deepEqual(mergeHistory(rows, live).map(row => row.close), [5.7, 5.7, 5.8, 5.7])
  assert.equal(rows.length, 2)
})

function fakeDrawingChart() {
  const actions = new Map()
  const overlays = new Map()
  const chart = {
    rows: [],
    getDataList: () => chart.rows,
    subscribeAction: (type, callback) => actions.set(type, callback),
    unsubscribeAction: type => actions.delete(type),
    getOverlayById: id => overlays.get(id),
    createOverlay(options) {
      const overlay = { ...options, isDrawing: () => !overlay.complete, complete: !!options.points }
      overlays.set(options.id, overlay)
      return options.id
    },
    removeOverlay() {
      for (const overlay of overlays.values()) overlay.onRemoved()
      overlays.clear()
    },
    dataReady() { actions.get('onDataReady')?.() },
  }
  return chart
}

test('saved drawings restore after data, edits flush before disposal, and cleanup cannot delete saved records', () => {
  const records = [{ id: 'a', name: 'segment', points: [{ timestamp: 0, value: 3 }, { timestamp: minute, value: 4 }] }]
  const chart = fakeDrawingChart()
  const drawings = mountDrawings(chart, records, minute, () => {})
  chart.dataReady()
  assert.equal(chart.getOverlayById('a'), undefined)
  chart.rows = candles
  chart.dataReady()
  const overlay = chart.getOverlayById('a')
  chart.dataReady()
  assert.equal(chart.getOverlayById('a'), overlay)
  overlay.points[1] = { dataIndex: 2, value: 5 }
  assert.equal(records[0].points[1].value, 4)
  drawings.dispose()
  chart.removeOverlay()
  assert.deepEqual(records[0].points[1], { timestamp: 2 * minute, value: 5 })
})

test('drawing user removal persists and unfinished drafts are not flushed', () => {
  const records = []
  const chart = fakeDrawingChart()
  chart.rows = candles
  const drawings = mountDrawings(chart, records, minute, () => {})
  drawings.add({ name: 'horizontalStraightLine', id: 'new' })
  const overlay = chart.getOverlayById('new')
  overlay.points = [{ timestamp: 0, value: 3 }]
  drawings.flush()
  assert.equal(records.length, 0)
  overlay.complete = true
  overlay.onDrawEnd({ overlay })
  assert.equal(records.length, 1)
  chart.removeOverlay()
  assert.equal(records.length, 0)
})

test('time sync maps containing candles, skips gaps, and aligns overlapping ranges', () => {
  const rows = [candles[0], candles[1], candles[3], candles[4]]
  assert.equal(containingIndex(rows, minute + 1, minute), 1)
  assert.equal(containingIndex(rows, 2 * minute + 1, minute), -1)
  let space
  let distance
  const chart = {
    getDataList: () => rows,
    getVisibleRange: () => ({ from: 1, to: 3 }),
    getSize: () => ({ width: 120 }),
    setBarSpace: x => { space = x },
    convertToPixel: ({ dataIndex }) => ({ x: 10 + dataIndex * 10 }),
    scrollByDistance: dx => { distance = dx },
  }
  assert.deepEqual(visibleTimes(chart, minute), { start: minute, end: 4 * minute })
  assert.equal(alignTimeRange(chart, minute, { start: minute, end: 4 * minute }), true)
  assert.equal(space, 50)
  assert.equal(distance, 35)
  assert.equal(alignTimeRange(chart, minute, { start: 8 * minute, end: 9 * minute }), false)
  assert.equal(cursorPosition(chart, minute, minute + 1), 20)
  assert.equal(cursorPosition(chart, minute, 2 * minute + 1), null)
})

test('bounded repair retains observed bars, prefers returned and live rows, and never invents missing bars',async()=>{
 const {repairObservedHistory,shouldRepairGap}=await import('../public/market.mjs')
 const a=normalizeHistory([raw(0),raw(3)],spec).rows,b=normalizeHistory([raw(1),raw(3,{c:'5.8'})],spec).rows,l=normalizeHistory([raw(3,{c:'5.9'}),raw(4)],spec).rows
 const rows=repairObservedHistory(a,b,l)
 assert.deepEqual(rows.map(x=>[x.timestamp,x.close]),[[0,5.7],[minute,5.7],[3*minute,5.9],[4*minute,5.7]])
 assert.equal(summarizeBars(rows,minute)[0].missing,1)
 const f={gaps:summarizeBars(rows,minute),lastRepairAt:0}
 assert.equal(shouldRepairGap(f,59999,minute),false);assert.equal(shouldRepairGap(f,60000,minute),true);assert.equal(shouldRepairGap({...f,request:Promise.resolve()},60000,minute),false)
 assert.equal(shouldRepairGap({gaps:[{expected:0,actual:501*minute,missing:501}]},60000,minute),false)
 assert.deepEqual(repairObservedHistory(a,b,l,2),rows.slice(-2))
})

test('duplicate candle suppression compares every normalized market value',async()=>{
 const {sameCandle}=await import('../public/market.mjs')
 const a=normalizeHistory([raw(1)],spec).rows[0]
 assert.equal(sameCandle(a,{...a}),true)
 for(const field of ['timestamp','closeTime','open','high','low','close','volume','turnover'])assert.equal(sameCandle(a,{...a,[field]:(a[field]??0)+1}),false,field)
 assert.equal(sameCandle(null,a),false)
})
