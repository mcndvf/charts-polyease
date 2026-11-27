// KLineChart 9.x: the desktop native path only pans Y after auto-scale is
// disabled; the touch path never pans Y. Extend the existing event dispatcher
// rather than capture DOM input away from drawing, pinch or time-axis tools.
export function installVerticalPan(chart,{allowed=()=>true,onChange=()=>{}}={}){
 const handler=chart._chartEvent
 if(!handler?._findWidgetByEvent||!chart.adjustPaneViewport)return false
 const wrap=(name,fn)=>{const native=handler[name];if(typeof native!=='function')return;handler[name]=function(e,...rest){return fn(native.bind(this),e,...rest)}}
 let gesture=null
 const overlays=()=>chart.getChartStore().getOverlayStore()
 const free=()=>allowed()&&!overlays().isDrawing()&&!overlays().getPressedInstanceInfo()?.instance
 function start(native,e){
  gesture=null
  const result=native(e),{pane,widget}=handler._findWidgetByEvent(e)
  if(!free()||pane?.getId()!=='candle_pane'||widget?.getName()!=='main'||!chart.getDataList().length)return result
  const axis=pane.getAxisComponent(),r=axis.getRange(),h=widget.getBounding().height
  if(axis.getScrollZoomEnabled()&&h>0&&r.range>0&&[r.from,r.to,r.range].every(Number.isFinite)){
   gesture={axis,range:{...r},height:h,x:e.x,y:e.y,direction:null}
  }
  return result
 }
 function move(native,e){
  const g=gesture
  if(!g||!free()){gesture=null;return native(e)}
  const dx=e.x-g.x,dy=e.y-g.y
  if(!g.direction){
   if(Math.hypot(dx,dy)<6)return native(e)
   g.direction=Math.abs(dy)>Math.abs(dx)*1.15?'vertical':'horizontal'
  }
  if(g.direction!=='vertical')return native(e)
  const shift=g.range.range*dy/g.height*(g.axis.isReverse()?-1:1)
  const from=g.range.from+shift,to=g.range.to+shift
  const realFrom=g.axis.convertToRealValue(from),realTo=g.axis.convertToRealValue(to)
  if(![from,to,realFrom,realTo].every(Number.isFinite)||to<=from||realTo<=realFrom)return true
  e.preventDefault?.()
  // A vertical drag must not start native horizontal scrolling or a fling.
  handler._startScrollCoordinate=null
  handler._touchCoordinate=null
  handler._touchCancelCrosshair=true
  g.axis.setRange({from,to,range:to-from,realFrom,realTo,realRange:realTo-realFrom})
  chart.getChartStore().getTooltipStore().setCrosshair(undefined,{notInvalidate:true})
  chart.adjustPaneViewport(false,true,true,true)
  onChange()
  return true
 }
 for(const n of ['mouseDownEvent','touchStartEvent'])wrap(n,start)
 for(const n of ['pressedMouseMoveEvent','touchMoveEvent'])wrap(n,move)
 for(const n of ['mouseUpEvent','touchEndEvent','pinchStartEvent'])wrap(n,(native,e,...rest)=>{gesture=null;return native(e,...rest)})
 return true
}
export function resetPriceAxis(chart){
 const axis=chart.getDrawPaneById?.('candle_pane')?.getAxisComponent()
 if(!axis||axis.getAutoCalcTickFlag())return false
 axis.setAutoCalcTickFlag(true);chart.adjustPaneViewport(false,true,true,true,true);return true
}
