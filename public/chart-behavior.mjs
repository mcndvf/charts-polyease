import {textBox,resizedFont,rotatedAngle} from './text-annotation.mjs'
import {tradeDrawing} from './drawing-catalog.mjs'
import { containingIndex, lowerBound } from './market.mjs'

const candle = { paneId: 'candle_pane' }

function drawingRecord(overlay, rows, interval, observed=false) {
  if (!overlay?.points?.length || overlay.isDrawing()) return null
  const points = overlay.points.map(point => {
    const { timestamp, value } = point
    if(observed){
      const row=rows[point.dataIndex],eventId=point.eventId??row?.id
      const time=Number.isFinite(timestamp)?timestamp:row?.timestamp
      return {timestamp:time,value,eventId,...(typeof point.segmentAnchor==='string'?{segmentAnchor:point.segmentAnchor}:{})}
    }
    let anchor = timestamp
    if (!Number.isFinite(anchor) && Number.isInteger(point.dataIndex) && rows.length) {
      anchor = rows[point.dataIndex]?.timestamp ??
        (point.dataIndex < 0
          ? rows[0].timestamp + point.dataIndex * interval
          : rows.at(-1).timestamp + (point.dataIndex - rows.length + 1) * interval)
    }
    return { timestamp: anchor, value }
  })
  if (points.some(point => !Number.isFinite(point.value) || !Number.isFinite(point.timestamp)||(observed&&typeof point.eventId!=='string'))) return null
  return { id: overlay.id, name: overlay.name, points }
}

// Undo/redo is transient and isolated by the pane+market record array.
const histories = new WeakMap()
function overlaySettings(drawing) {
  const line={}
  if(drawing.color)line.color=drawing.color
  if(drawing.width)line.size=drawing.width
  if(drawing.lineType)line.style=drawing.lineType
  return {
    ...(drawing.lock===undefined?{}:{lock:drawing.lock}),
    ...(drawing.visible===undefined?{}:{visible:drawing.visible}),
    ...(drawing.mode===undefined?{}:{mode:drawing.mode}),
    ...(drawing.name==='simpleAnnotation'?{extendData:{label:drawing.label??'',fontSize:drawing.fontSize??16,offsetX:drawing.offsetX??0,rotation:drawing.rotation??0}}:drawing.parameters?{extendData:{parameters:drawing.parameters,label:drawing.label??''}}:drawing.label===undefined?{}:{extendData:drawing.label}),
    ...(Object.keys(line).length?{styles:{line,...(drawing.color?{text:{color:drawing.color}}:{})}}:{})
  }
}
export function mountDrawings(chart, records, interval, persist, profileSource=()=>({trades:[]}),onContext=null) {
  const overlays = new Set()
  const history=histories.get(records)??{undo:[],redo:[]}
  histories.set(records,history)
  let restored = false
  let disposing = false
  let replacing = false
  const copy=()=>structuredClone(records)
  function checkpoint(){
    history.undo.push(copy());if(history.undo.length>40)history.undo.shift()
    history.redo.length=0
  }
  const record = ({ overlay }) => {
    if (disposing||replacing) return
    const data = drawingRecord(overlay, chart.getDataList(), interval,chart.observed)
    if (!data) return
    const index = records.findIndex(drawing => drawing.id === data.id)
    const next=index<0?data:{...records[index],...data}
    // New native overlays can have explicit settings prior to first completion.
    const pending=options.get(data.id)
    if(pending)Object.assign(next,pending)
    if(overlay.name==='simpleAnnotation'&&overlay.extendData){
      next.fontSize=overlay.extendData.fontSize;next.offsetX=overlay.extendData.offsetX
      if(overlay.extendData.rotation||Object.hasOwn(next,'rotation'))next.rotation=overlay.extendData.rotation??0
    }
    if(index>=0&&JSON.stringify(next)===JSON.stringify(records[index]))return
    checkpoint()
    if (index < 0) records.push(next)
    else records[index] = next
    persist()
  }
  const options=new Map()
  function add(drawing) {
    const id = drawing.id || crypto.randomUUID()
    const {name,points}=drawing
    const extras=Object.fromEntries(['lock','visible','mode','color','width','lineType','label','fontSize','offsetX','rotation','profileWidth','parameters'].filter(k=>Object.hasOwn(drawing,k)).map(k=>[k,drawing[k]]))
    options.set(id,extras)
    let resizeStart,rotateStart
    const created = chart.createOverlay({
      name, id, points: points?.map(point => ({ ...point })),...overlaySettings(drawing),...(tradeDrawing(name)||['PE_Regression','PE_BarsPattern'].includes(name)?{extendData:{...profileSource(),rows:profileSource().rows??chart.getDataList().map(r=>r.rawCandle??r),width:drawing.profileWidth??1,parameters:drawing.parameters,interval:chart.observed?0:interval}}:{}),
      ...(onContext?{onRightClick:event=>{onContext(event);return true}}:{}),
      onDrawEnd: event=>{
        const o=event.overlay
        if(name==='simpleAnnotation'&&Number.isFinite(event.x)){
          const a=chart.observed?chart.overlayPoint(o.points[0]):chart.convertToPixel(o.points,candle)[0]
          if(a)o.extendData.offsetX=event.x-a.x
        }
        record(event)
      },
      ...(name==='simpleAnnotation'&&!chart.observed?{
        onPressedMoveStart:e=>{
          resizeStart=e.figureKey==='resize-text'?{...textBox({x:0,y:0},e.overlay.extendData),x:e.x,y:e.y}:null
          rotateStart=null
          if(e.figureKey==='rotate-text'){
            const a=chart.convertToPixel(e.overlay.points,candle)[0],b=textBox(a,e.overlay.extendData)
            rotateStart={pivotX:b.x,pivotY:b.y,x:e.x,y:e.y,rotation:b.rotation}
          }
        },
        onPressedMoving:e=>{
          if(rotateStart){chart.overrideOverlay({id,extendData:{...e.overlay.extendData,rotation:rotatedAngle(rotateStart,e.x,e.y)}});return true}
          if(!resizeStart)return false
          chart.overrideOverlay({id,extendData:{...e.overlay.extendData,fontSize:resizedFont(resizeStart,e.x,e.y)}})
          return true
        }
      }:{}),
      onPressedMoveEnd: record,
      onRemoved: () => {
        overlays.delete(id);options.delete(id)
        if (disposing||replacing) return
        const index = records.findIndex(item => item.id === id)
        if (index >= 0) {
          checkpoint();records.splice(index, 1)
          persist()
        }
      },
    }, candle.paneId)
    if (created){overlays.add(id);if(drawing.points&&!records.some(r=>r.id===id)&&!replacing)record({overlay:chart.getOverlayById(id)})}
    else options.delete(id)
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
  function replace(next){
    replacing=true
    try{
      chart.removeOverlay()
      overlays.clear();options.clear()
      records.splice(0,records.length,...structuredClone(next))
      if(chart.getDataList().length){restored=true;for(const drawing of records)add(drawing)}
      else restored=false
    }finally{replacing=false}
    persist()
  }
  return {
    add,flush,
    hasDraft:()=>[...overlays].some(id=>chart.getOverlayById(id)?.isDrawing()),
    cancelDraft(){for(const id of [...overlays])if(chart.getOverlayById(id)?.isDrawing())chart.removeOverlay({id})},
    refreshProfiles(){for(const id of overlays){const o=chart.getOverlayById(id);if(o&&tradeDrawing(o.name))chart.overrideOverlay({id,extendData:{...profileSource(),rows:profileSource().rows??chart.getDataList().map(r=>r.rawCandle??r),width:options.get(id)?.profileWidth??1,parameters:options.get(id)?.parameters,interval:chart.observed?0:interval}})}},
    refreshSourceRows(){for(const id of overlays){const o=chart.getOverlayById(id);if(o&&['PE_Regression','PE_BarsPattern'].includes(o.name))chart.overrideOverlay({id,extendData:{rows:profileSource().rows??chart.getDataList().map(r=>r.rawCandle??r),parameters:options.get(id)?.parameters,interval}})}},
    hasProfiles(){return [...overlays].some(id=>tradeDrawing(chart.getOverlayById(id)?.name))||records.some(r=>tradeDrawing(r.name))},

    replaceSynced(next){if(JSON.stringify(next)!==JSON.stringify(records)){history.undo.length=0;history.redo.length=0;replace(next)}},
    list:()=>copy(),
    update(id,patch){
      const index=records.findIndex(x=>x.id===id)
      if(index<0)return false
      const next={...records[index],...patch}
      if(patch.points&&next.points.length>1){
        // The native horizontal/vertical overlay constrains both endpoints.
        // Keep the edited first anchor authoritative, including after redo/restore.
        if(['horizontalRayLine','horizontalSegment'].includes(next.name))next.points=next.points.map(p=>({...p,value:next.points[0].value}))
        if(['verticalRayLine','verticalSegment'].includes(next.name))next.points=next.points.map(p=>({...p,timestamp:next.points[0].timestamp}))
      }
      if(JSON.stringify(next)===JSON.stringify(records[index]))return false
      checkpoint()
      records[index]=next;options.set(id,Object.fromEntries(['lock','visible','mode','color','width','lineType','label','fontSize','offsetX','rotation','profileWidth','parameters'].filter(k=>Object.hasOwn(next,k)).map(k=>[k,next[k]])))
      chart.overrideOverlay({id,...(patch.points?{points:structuredClone(next.points)}:{}),...overlaySettings(next),...(tradeDrawing(next.name)||['PE_Regression','PE_BarsPattern'].includes(next.name)?{extendData:{...profileSource(),rows:profileSource().rows??chart.getDataList().map(r=>r.rawCandle??r),width:next.profileWidth??1,parameters:next.parameters,interval:chart.observed?0:interval}}:{})})
      persist();return true
    },
    remove(id){chart.removeOverlay({id})},
    undo(){flush();if(!history.undo.length)return false;history.redo.push(copy());replace(history.undo.pop());return true},
    redo(){flush();if(!history.redo.length)return false;history.undo.push(copy());replace(history.redo.pop());return true},
    clear() {
      if(records.length)checkpoint()
      replace([])
    },
    dispose() {
      flush()
      disposing = true
      chart.unsubscribeAction('onDataReady', restore)
    }
  }
}

export function visibleTimes(chart, interval) {
  const rows = chart.getDataList()
  const { from, to } = chart.getVisibleRange()
  if (from >= to || !rows[from] || !rows[to - 1]) return null
  return { start: rows[from].timestamp, end: chart.observed?(rows[to-1].endTime??rows[to-1].end??rows[to-1].timestamp)+1:Number.isFinite(rows[to-1].closeTime)?rows[to-1].closeTime+1:rows[to - 1].timestamp + interval }
}

export function alignTimeRange(chart, interval, { start, end }) {
  const rows = chart.getDataList()
  const containing = chart.observed?-1:containingIndex(rows, start, interval)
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
  const rows=chart.getDataList()
  const index = chart.observed?rows.findIndex(r=>r.timestamp===timestamp||(r.endTime!==undefined&&timestamp>=r.timestamp&&timestamp<=r.endTime)):containingIndex(rows, timestamp, interval)
  if (index < 0) return null
  const x = chart.convertToPixel({ dataIndex: index }, candle).x
  const width = chart.getSize(candle.paneId, 'main')?.width
  return x >= (chart.observed?chart.left:0) && x < width+(chart.observed?chart.left:0) ? x : null
}
