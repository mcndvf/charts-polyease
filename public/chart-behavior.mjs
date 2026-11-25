import { containingIndex, lowerBound } from './market.mjs'

const candle = { paneId: 'candle_pane' }

function drawingRecord(overlay, rows, interval) {
  if (!overlay?.points?.length || overlay.isDrawing()) return null
  const points = overlay.points.map(point => {
    const { timestamp, value } = point
    let anchor = timestamp
    if (!Number.isFinite(anchor) && Number.isInteger(point.dataIndex) && rows.length) {
      anchor = rows[point.dataIndex]?.timestamp ??
        (point.dataIndex < 0
          ? rows[0].timestamp + point.dataIndex * interval
          : rows.at(-1).timestamp + (point.dataIndex - rows.length + 1) * interval)
    }
    return { timestamp: anchor, value }
  })
  if (points.some(point => !Number.isFinite(point.value) || !Number.isFinite(point.timestamp))) return null
  return { id: overlay.id, name: overlay.name, points }
}

export function mountDrawings(chart, records, interval, persist) {
  const overlays = new Set()
  let restored = false
  let disposing = false
  const record = ({ overlay }) => {
    if (disposing) return
    const data = drawingRecord(overlay, chart.getDataList(), interval)
    if (!data) return
    const index = records.findIndex(drawing => drawing.id === data.id)
    if (index < 0) records.push(data)
    else records[index] = data
    persist()
  }
  function add(drawing) {
    const id = drawing.id || crypto.randomUUID()
    const created = chart.createOverlay({
      ...drawing, id, points: drawing.points?.map(point => ({ ...point })),
      onDrawEnd: record,
      onPressedMoveEnd: record,
      onRemoved: () => {
        overlays.delete(id)
        if (disposing) return
        const index = records.findIndex(item => item.id === id)
        if (index >= 0) {
          records.splice(index, 1)
          persist()
        }
      },
    }, candle.paneId)
    if (created) overlays.add(id)
  }
  function restore() {
    if (restored || disposing || !chart.getDataList().length) return
    restored = true
    for (const drawing of [...records]) add(drawing)
  }
  chart.subscribeAction('onDataReady', restore)
  function flush() {
    for (const id of overlays) record({ overlay: chart.getOverlayById(id) })
  }
  return {
    add,
    flush,
    clear() {
      chart.removeOverlay()
      records.length = 0
      persist()
    },
    dispose() {
      flush()
      disposing = true
      chart.unsubscribeAction('onDataReady', restore)
    },
  }
}

export function visibleTimes(chart, interval) {
  const rows = chart.getDataList()
  const { from, to } = chart.getVisibleRange()
  if (from >= to || !rows[from] || !rows[to - 1]) return null
  return { start: rows[from].timestamp, end: rows[to - 1].timestamp + interval }
}

export function alignTimeRange(chart, interval, { start, end }) {
  const rows = chart.getDataList()
  const containing = containingIndex(rows, start, interval)
  const from = containing >= 0 ? containing : lowerBound(rows, start)
  const to = lowerBound(rows, end)
  const width = chart.getSize(candle.paneId, 'main')?.width
  if (from >= to || !width) return false

  // KLineChart 9.8.12 clamps bar space to [1, 50]. Align the center of the
  // available time overlap and let the library enforce its scroll limits.
  chart.setBarSpace(Math.max(1, Math.min(50, width / (to - from))))
  const first = chart.convertToPixel({ dataIndex: from }, candle).x
  const last = chart.convertToPixel({ dataIndex: to - 1 }, candle).x
  chart.scrollByDistance((width - first - last) / 2)
  return true
}

export function cursorPosition(chart, interval, timestamp) {
  const index = containingIndex(chart.getDataList(), timestamp, interval)
  if (index < 0) return null
  const x = chart.convertToPixel({ dataIndex: index }, candle).x
  const width = chart.getSize(candle.paneId, 'main')?.width
  return x >= 0 && x < width ? x : null
}
