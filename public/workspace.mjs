import {isObserved,validEventSettings} from './observed-view.mjs'
import {validChartSpec} from './chart-types.mjs'
import { intervals, market } from './market.mjs'

export const workspaceKey = 'charts-v1'
export const workspaceLimit = 256 * 1024

const indicators = new Set([
  'HMA', 'SUPERTREND', 'ICHIMOKU', 'KELTNER', 'MFI', 'ADX', 'AO', 'ATR', 'AVP', 'BBI', 'BIAS', 'BOLL', 'BRAR', 'CCI', 'CR', 'DMA', 'DMI',
  'EMA', 'EMV', 'KDJ', 'KLINE_SMA', 'MA', 'MACD', 'MTM', 'OBV', 'PSY', 'PVT',
  'WMA', 'DONCHIAN', 'STOCH', 'VWAP', 'ROC', 'RSI', 'SAR', 'SMA', 'TRIX', 'VOL', 'VR', 'WR',
])
export const DRAWING_TOOLS=Object.freeze({
 segment:'趋势线',straightLine:'直线',rayLine:'射线',horizontalStraightLine:'水平线',
 horizontalRayLine:'水平射线',horizontalSegment:'水平线段',verticalStraightLine:'垂直线',
 verticalRayLine:'垂直射线',verticalSegment:'垂直线段',parallelStraightLine:'平行通道',
 priceChannelLine:'价格通道',priceLine:'价格标记',fibonacciLine:'斐波那契回撤',
 simpleAnnotation:'文字标注',simpleTag:'价格标签'
})
const overlays = new Set(Object.keys(DRAWING_TOOLS))
const syncKeys = ['syncSymbol', 'syncPeriod', 'syncCursor', 'syncRange']

const record = value => value !== null && typeof value === 'object' && !Array.isArray(value)
const fields = (value, keys) => record(value) && Object.keys(value).every(key => keys.includes(key))
const list = (value, max, valid) => Array.isArray(value) && value.length <= max && value.every(valid)
const symbol = value => typeof value === 'string' && /^[\p{L}\p{N}_.:/-]{1,64}$/u.test(value)

function marketId(id) {
  const coin = /^HYPERLIQUID:PERP:(.+):USD:TRADE$/.exec(id)?.[1]
  return symbol(coin) && market(coin).id === id
}

function drawingList(value, legacy = false,event = false) {
  return list(value, 4096, drawing =>
    fields(drawing, ['id', 'name', 'points','lock','visible','mode','color','width','lineType','label']) &&
    (!Object.hasOwn(drawing,'lock')||typeof drawing.lock==='boolean') &&
    (!Object.hasOwn(drawing,'visible')||typeof drawing.visible==='boolean') &&
    (!Object.hasOwn(drawing,'mode')||['normal','weak_magnet','strong_magnet'].includes(drawing.mode)) &&
    (!Object.hasOwn(drawing,'color')||/^#[0-9a-f]{6}$/i.test(drawing.color)) &&
    (!Object.hasOwn(drawing,'width')||[1,2,3,4].includes(drawing.width)) &&
    (!Object.hasOwn(drawing,'lineType')||['solid','dashed'].includes(drawing.lineType)) &&
    (!Object.hasOwn(drawing,'label')||(typeof drawing.label==='string'&&drawing.label.length<=120)) &&
    typeof drawing.id === 'string' && /^[A-Za-z0-9_-]{1,80}$/.test(drawing.id) &&
    overlays.has(drawing.name) && drawing.points?.length > 0 &&
    list(drawing.points, 3, point =>
      fields(point, event?['timestamp','value','eventId']:['timestamp','value']) &&
      (!event||(typeof point.eventId==='string'&&point.eventId.length>0&&point.eventId.length<=320)) &&
      (Number.isFinite(point.timestamp) || (legacy && !Object.hasOwn(point, 'timestamp'))) &&
      (Number.isFinite(point.value) || (legacy && !Object.hasOwn(point, 'value'))) &&
      Object.keys(point).length > 0))
}

function paneSchema(pane) {
  if (!fields(pane, ['coin', 'period', 'indicators', 'drawings', 'drawingsByMarket','chart','syncGroup','eventDrawings']) ||
      (Object.hasOwn(pane,'syncGroup')&&!['A','B','C','D','none'].includes(pane.syncGroup)) || (Object.hasOwn(pane,'chart')&&!validChartSpec(pane.chart)) || !symbol(pane.coin) || typeof pane.period !== 'string' || !Object.hasOwn(intervals, pane.period) ||
      !list(pane.indicators, indicators.size, indicator =>
        fields(indicator, ['name', 'calcParams']) && indicators.has(indicator.name) &&
        (!Object.hasOwn(indicator, 'calcParams') || list(indicator.calcParams, 32,
          value => Number.isFinite(value) && value > 0 && value <= 10_000)))) return false

  if(Object.hasOwn(pane,'eventDrawings')){
    if(!record(pane.eventDrawings)||!Object.entries(pane.eventDrawings).every(([key,drawings])=>{
      try{const [id,type,params]=JSON.parse(key);return key.length<1024&&marketId(id)&&isObserved({type})&&validEventSettings(params)&&drawingList(drawings,false,true)}
      catch{return false}
    }))return false
  }
  if (Object.hasOwn(pane, 'drawings')) {
    return !Object.hasOwn(pane, 'drawingsByMarket') && drawingList(pane.drawings, true)
  }
  return record(pane.drawingsByMarket) && Object.entries(pane.drawingsByMarket)
    .every(([id, drawings]) => marketId(id) && drawingList(drawings, true))
}

export function validWorkspace(value) {
  return fields(value, ['layout', 'watch', 'panes', 'theme', ...syncKeys]) &&
    [1, 2, 4, 8, 16].includes(value.layout) && list(value.watch, 4096, symbol) &&
    list(value.panes, 16, paneSchema) && value.panes.length >= value.layout &&
    ['dark', 'light'].includes(value.theme) &&
    syncKeys.every(key => {
      if ((key === 'syncCursor' || key === 'syncRange') && !Object.hasOwn(value, key)) return true
      return typeof value[key] === 'boolean'
    })
}

export function workspaceJSON(value) {
  if (!validWorkspace(value)) throw new Error('invalid_workspace')
  const json = JSON.stringify(value)
  if (new TextEncoder().encode(json).length > workspaceLimit) throw new Error('workspace_too_large')
  return json
}

// Legacy layouts are one group. Independent panes never propagate changes.
export function sameSyncGroup(a,b) {
 const left=a.syncGroup??'A',right=b.syncGroup??'A'
 return left!=='none'&&left===right
}
