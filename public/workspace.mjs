import {isFinancial,financialPeriod} from './financial-symbols.mjs'
import {LAYOUT_COUNTS,validGeometry,validGroupSettings} from './multilayout.mjs'
import {t as uiText,tr as uiFormat} from "./i18n/runtime.mjs"
import {validDrawingParameters} from './drawing-catalog.mjs'
import {validPineSetting} from './workspace-pine.mjs'
import {vixIndicatorIds,isVixIndicator} from './vix-indicator-ids.mjs'
import {EXTRA_DRAWINGS} from './drawing-shapes.mjs'
import {validCustomMinutes} from './custom-period.mjs'
import {isObserved,validEventSettings} from './observed-view.mjs'
import {MAX_COMPARISONS} from './chart-compare.mjs'
import {validChartSpec} from './chart-types.mjs'
import { intervals, market, isSpotMarket } from './market.mjs'
import {extensionDefinitions,validExtensionParams} from './indicator-extension.mjs'
import {validJournal} from './trade-journal.mjs'

export const workspaceKey = 'charts-v1'
export const workspaceLimit = 256 * 1024

const indicators = new Set([
  'HMA', 'SUPERTREND', 'ICHIMOKU', 'KELTNER', 'MFI', 'ADX', 'AO', 'ATR', 'AVP', 'BBI', 'BIAS', 'BOLL', 'BRAR', 'CCI', 'CR', 'DMA', 'DMI',
  'EMA', 'EMV', 'KDJ', 'KLINE_SMA', 'MA', 'MACD', 'MTM', 'OBV', 'PSY', 'PVT',
  'WMA', 'DONCHIAN', 'STOCH', 'VWAP', 'ROC', 'RSI', 'SAR', 'SMA', 'TRIX', 'VOL', 'VR', 'WR', 'SMC',
  ...Object.keys(extensionDefinitions),
])
export const DRAWING_TOOLS=Object.freeze({
 segment:uiText('趋势线'),straightLine:uiText('直线'),rayLine:uiText('射线'),horizontalStraightLine:uiText('水平线'),
 horizontalRayLine:uiText('水平射线'),horizontalSegment:uiText('水平线段'),verticalStraightLine:uiText('垂直线'),
 verticalRayLine:uiText('垂直射线'),verticalSegment:uiText('垂直线段'),parallelStraightLine:uiText('平行通道'),
 priceChannelLine:uiText('价格通道'),priceLine:uiText('价格标记'),fibonacciLine:uiText('斐波那契回撤'),
 simpleAnnotation:uiText('文字标注'),simpleTag:uiText('价格标签'),...EXTRA_DRAWINGS
})
const overlays = new Set(Object.keys(DRAWING_TOOLS))
const syncKeys = ['syncSymbol', 'syncPeriod', 'syncCursor', 'syncRange','syncDrawings']

const record = value => value !== null && typeof value === 'object' && !Array.isArray(value)
const fields = (value, keys) => record(value) && Object.keys(value).every(key => keys.includes(key))
const list = (value, max, valid) => Array.isArray(value) && value.length <= max && value.every(valid)
const symbol = value => typeof value === 'string' && (isSpotMarket(value)||/^[\p{L}\p{N}_.:/-]{1,64}$/u.test(value))

function marketId(id) {
  if(isFinancial(id))return true
  if(/^BINANCE:(SPOT|PERP):[\p{L}\p{N}]{2,30}:TRADE$/u.test(id))return market(id.slice(0,-6).replace('BINANCE:PERP:','BINANCE:USDM:')).id===id
  const coin = /^HYPERLIQUID:PERP:(.+):USD:TRADE$/.exec(id)?.[1]??/^HYPERLIQUID:SPOT:(.+):TRADE$/.exec(id)?.[1]
  return symbol(coin) && market(coin).id === id
}

function drawingList(value, legacy = false,event = false) {
  return list(value, 4096, drawing =>
    fields(drawing, ['id', 'name', 'points','lock','visible','mode','color','width','lineType','label','fontSize','offsetX','rotation','profileWidth','parameters']) &&
    (!Object.hasOwn(drawing,'fontSize')||drawing.name==='simpleAnnotation'&&Number.isInteger(drawing.fontSize)&&drawing.fontSize>=8&&drawing.fontSize<=96) &&
    (!Object.hasOwn(drawing,'offsetX')||drawing.name==='simpleAnnotation'&&Number.isFinite(drawing.offsetX)&&Math.abs(drawing.offsetX)<=2048) &&
    (!Object.hasOwn(drawing,'rotation')||drawing.name==='simpleAnnotation'&&Number.isInteger(drawing.rotation)&&drawing.rotation>=-180&&drawing.rotation<180) &&
    (!Object.hasOwn(drawing,'lock')||typeof drawing.lock==='boolean') &&
    (!Object.hasOwn(drawing,'visible')||typeof drawing.visible==='boolean') &&
    (!Object.hasOwn(drawing,'mode')||['normal','weak_magnet','strong_magnet'].includes(drawing.mode)) &&
    (!Object.hasOwn(drawing,'color')||/^#[0-9a-f]{6}$/i.test(drawing.color)) &&
    (!Object.hasOwn(drawing,'width')||[1,2,3,4].includes(drawing.width)) &&
    (!Object.hasOwn(drawing,'lineType')||['solid','dashed'].includes(drawing.lineType)) &&
    (!Object.hasOwn(drawing,'profileWidth')||Number.isFinite(drawing.profileWidth)&&drawing.profileWidth>0&&drawing.profileWidth<=1e12) &&
    (!Object.hasOwn(drawing,'parameters')||validDrawingParameters(drawing.name,drawing.parameters)) &&
    (!Object.hasOwn(drawing,'label')||(typeof drawing.label==='string'&&drawing.label.length<=120)) &&
    typeof drawing.id === 'string' && /^[A-Za-z0-9_-]{1,80}$/.test(drawing.id) &&
    overlays.has(drawing.name) && drawing.points?.length > 0 &&
    list(drawing.points, 128, point =>
      fields(point, event?['timestamp','value','eventId','segmentAnchor']:['timestamp','value']) &&
      (!event||(typeof point.eventId==='string'&&point.eventId.length>0&&point.eventId.length<=320&&(!Object.hasOwn(point,'segmentAnchor')||typeof point.segmentAnchor==='string'&&point.segmentAnchor.length>0&&point.segmentAnchor.length<=320))) &&
      (Number.isFinite(point.timestamp) || (legacy && !Object.hasOwn(point, 'timestamp'))) &&
      (Number.isFinite(point.value) || (legacy && !Object.hasOwn(point, 'value'))) &&
      Object.keys(point).length > 0))
}

export const validFrozenDrawingList=value=>drawingList(value);

function paneSchema(pane) {
  if (!fields(pane, ['coin', 'period', 'indicators', 'drawings', 'drawingsByMarket','chart','syncGroup','eventDrawings','compares','comparisonView','customMinutes','pine','positionTagLocations','subplotHeights']) ||
      (Object.hasOwn(pane,'syncGroup')&&!['A','B','C','D','none'].includes(pane.syncGroup)) || (Object.hasOwn(pane,'chart')&&!validChartSpec(pane.chart)) || !symbol(pane.coin) || typeof pane.period !== 'string' || !(isFinancial(pane.coin)?financialPeriod(pane.coin,pane.period):Object.hasOwn(intervals,pane.period)) ||
      !validIndicatorTemplate(pane.indicators)) return false

  if(pane.positionTagLocations!==undefined&&(!list(pane.positionTagLocations,64,x=>fields(x,['coin','x','y'])&&symbol(x.coin)&&[x.x,x.y].every(v=>Number.isFinite(v)&&v>=0&&v<=1))||new Set(pane.positionTagLocations.map(x=>x.coin)).size!==pane.positionTagLocations.length))return false
  if(pane.subplotHeights!==undefined&&(!list(pane.subplotHeights,64,x=>fields(x,['key','height'])&&typeof x.key==='string'&&x.key.length>0&&x.key.length<=100&&Number.isInteger(x.height)&&x.height>=1&&x.height<=4000)||new Set(pane.subplotHeights.map(x=>x.key)).size!==pane.subplotHeights.length))return false
  if(Object.hasOwn(pane,'pine')&&(!list(pane.pine,8,validPineSetting)||new Set(pane.pine.map(x=>x.name)).size!==pane.pine.length))return false
  if(Object.hasOwn(pane,'customMinutes')&&(!validCustomMinutes(pane.customMinutes)||pane.period!=='1m'))return false
  if(Object.hasOwn(pane,'compares')&&(!list(pane.compares,MAX_COMPARISONS,c=>fields(c,['coin','mode','anchor','color','localId','alignment','anchorPrices','visible','width','lineType'])&&(c.visible===undefined||typeof c.visible==='boolean')&&(c.width===undefined||Number.isInteger(c.width)&&c.width>=1&&c.width<=4)&&(c.lineType===undefined||['solid','dashed'].includes(c.lineType))&&symbol(c.coin)&&(c.localId===undefined||/^[a-f0-9]{64}$/.test(c.localId))&&(c.alignment===undefined||['exact','within'].includes(c.alignment))&&(c.anchorPrices===undefined||fields(c.anchorPrices,['timestamp','primary','secondary'])&&c.anchorPrices.timestamp===c.anchor&&[c.anchorPrices.primary,c.anchorPrices.secondary].every(v=>Number.isFinite(v)&&v>0))&&['return','price','axis'].includes(c.mode)&&(c.anchor===null||Number.isSafeInteger(c.anchor)&&c.anchor>=0)&&/^#[0-9a-f]{6}$/i.test(c.color))||new Set(pane.compares.map(c=>c.coin)).size!==pane.compares.length))return false
  if(Object.hasOwn(pane,'comparisonView')){
    const v=pane.comparisonView
    if(!fields(v,['format','basis','anchor','prices'])||!['percentage','index'].includes(v.format)||!['visible','fixed'].includes(v.basis)||!(v.anchor===null||Number.isSafeInteger(v.anchor)&&v.anchor>=0)||v.basis==='visible'&&(v.anchor!==null||v.prices!==undefined)||v.prices!==undefined&&(!list(v.prices,MAX_COMPARISONS+1,x=>fields(x,['coin','price'])&&symbol(x.coin)&&Number.isFinite(x.price)&&x.price>0)||new Set(v.prices.map(x=>x.coin)).size!==v.prices.length||v.anchor===null))return false
  }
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

function validCore(value) {
  return fields(value, ['layout', 'watch', 'panes', 'theme','layoutGeometry','syncGroups', ...syncKeys]) &&
    LAYOUT_COUNTS.includes(value.layout) && (value.layoutGeometry===undefined||validGeometry(value.layout,value.layoutGeometry)) && (value.syncGroups===undefined||validGroupSettings(value.syncGroups)) && list(value.watch, 4096, symbol) &&
    list(value.panes, 16, paneSchema) && value.panes.length >= value.layout &&
    ['dark', 'light'].includes(value.theme) &&
    syncKeys.every(key => {
      if ((key === 'syncCursor' || key === 'syncRange'||key==='syncDrawings') && !Object.hasOwn(value, key)) return true
      return typeof value[key] === 'boolean'
    })
}

export function validIndicatorTemplate(items){
 return list(items,39,i=>fields(i,['name','calcParams','visible','color','source','placement'])&&indicators.has(i.name)&&
 (!Object.hasOwn(i,'calcParams')||(Object.hasOwn(extensionDefinitions,i.name)?validExtensionParams(extensionDefinitions[i.name],i.calcParams):list(i.calcParams,32,v=>Number.isFinite(v)&&v>0&&v<=10000)))&&
 (!Object.hasOwn(i,'visible')||typeof i.visible==='boolean')&&(!Object.hasOwn(i,'color')||/^#[0-9a-f]{6}$/i.test(i.color))&&
 (!Object.hasOwn(i,'source')||['raw','displayed'].includes(i.source))&&(!Object.hasOwn(i,'placement')||['auto','main','separate'].includes(i.placement)))
}
const named=(value,max,validator)=>list(value,max,x=>fields(x,['name','value'])&&typeof x.name==='string'&&x.name.trim()===x.name&&x.name.length>0&&x.name.length<=64&&validator(x.value))&&new Set(value.map(x=>x.name)).size===value.length
export function validWorkspace(value){
 if(!record(value))return false
 const {savedLayouts,chartTemplates,indicatorTemplates,indicatorFavorites,tradeJournal,...core}=value
 return validCore(core)&&
 (tradeJournal===undefined||validJournal(tradeJournal,drawingList))&&
 (indicatorFavorites===undefined||list(indicatorFavorites,indicators.size+vixIndicatorIds.length,x=>indicators.has(x)||isVixIndicator(x))&&new Set(indicatorFavorites).size===indicatorFavorites.length)&&
 (savedLayouts===undefined||named(savedLayouts,16,validCore))&&
 (chartTemplates===undefined||named(chartTemplates,32,validChartSpec))&&
 (indicatorTemplates===undefined||named(indicatorTemplates,32,validIndicatorTemplate))
}
// Layout-only coordinates: no account balances, position sizes or order data.
export function positionTagLocation(pane){return pane?.positionTagLocations?.find(x=>x.coin===pane.coin)??null}
export function storePositionTagLocation(pane,pos){
 if(!pane||![pos?.x,pos?.y].every(v=>Number.isFinite(v)&&v>=0&&v<=1))return false
 pane.positionTagLocations=[...(pane.positionTagLocations??[]).filter(x=>x.coin!==pane.coin),{coin:pane.coin,x:pos.x,y:pos.y}].slice(-64);return true
}
export function subplotKey(pane,setting,kind='indicator'){
 if(kind==='pine')return 'pine:'+setting.name
 const at=pane.indicators.indexOf(setting);return at<0?null:'indicator:'+setting.name+':'+pane.indicators.slice(0,at).filter(x=>x.name===setting.name).length
}
export function subplotHeight(pane,key){return pane?.subplotHeights?.find(x=>x.key===key)?.height}
export function storeSubplotHeight(pane,key,height){
 if(!key||!Number.isFinite(height)||height<1||height>4000)return false
 pane.subplotHeights=[...(pane.subplotHeights??[]).filter(x=>x.key!==key),{key,height:Math.round(height)}].slice(-64);return true
}
export function coreWorkspace(value){
 const {savedLayouts,chartTemplates,indicatorTemplates,indicatorFavorites,tradeJournal,...core}=value
 if(!validCore(core))throw Error('invalid_workspace')
 return structuredClone(core)
}
// Chart layout is local to a verified wallet; the browser-wide workspace remains
// the compatibility mirror for the other pages and signed-out chart use.
const walletLayoutFields=['layout','layoutGeometry','panes','syncGroups',...syncKeys]
export function walletLayoutKey(address){
 return typeof address==='string'&&/^0x[0-9a-f]{40}$/i.test(address)?'charts.wallet-layout.v1:'+address.toLowerCase():null
}
export function walletLayoutSnapshot(value){
 return Object.fromEntries(walletLayoutFields.filter(k=>Object.hasOwn(value,k)).map(k=>[k,value[k]]))
}
export function readWalletLayout(storage,address){
 const key=walletLayoutKey(address);if(!key)return null
 try{const value=JSON.parse(storage.getItem(key)??'null');return fields(value,walletLayoutFields)&&validCore({...value,watch:[],theme:'dark'})?value:null}catch{return null}
}
export function writeWalletLayout(storage,address,value){
 const key=walletLayoutKey(address);if(!key)return false
 const snapshot=walletLayoutSnapshot(value),json=JSON.stringify(snapshot)
 if(storage.getItem(key)!==json)storage.setItem(key,json)
 return true
}
export function applyWalletLayout(state,layout){
 for(const k of walletLayoutFields)delete state[k]
 Object.assign(state,structuredClone(layout))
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
