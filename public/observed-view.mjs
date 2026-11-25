import {chartPalette} from './chart-palette.mjs'
import {t as uiText,tr as uiFormat} from "./i18n/runtime.mjs"
import {tradeDrawing} from './drawing-catalog.mjs'
import {EXTRA_DRAWINGS,extraSteps,shapeFigures} from './drawing-shapes.mjs'
import {validSessionZone} from './profile-session.mjs'
// Interactive event-index chart, independent of KLineChart's timestamp index.
// All x positions use unique event identities, never invented market times.
import {adaptiveEventBars,candleEventBars,observedProfiles,EVENT_CHART_VERSION,PROFILE_VERSION,LEGACY_PROFILE_VERSION,LEGACY_CIVIL_PROFILE_VERSION} from './supercharts-trades.mjs'
export const EVENT_TYPES=Object.freeze(['tick','renko','range','kagi','pnf','linebreak','footprint','tpo','svp'])
import {textBox,resizedFont,rotatedAngle,textContains,paintAnnotation} from './text-annotation.mjs'
export const OBSERVED_DRAWINGS=new Set(['segment','horizontalStraightLine','verticalStraightLine','simpleAnnotation',...Object.keys(EXTRA_DRAWINGS).filter(n=>!['PE_AnchoredVWAP','PE_Regression','PE_BarsPattern'].includes(n))])
export const PROFILE_TYPES=new Set(['footprint','tpo','svp'])
export const isObserved=spec=>EVENT_TYPES.includes(spec.type)
export const candleProjection=spec=>['renko','range','kagi','pnf','linebreak'].includes(spec.type)&&['close','ohlc-hl','ohlc-lh'].includes(spec.event?.sourceMode)
export const DEFAULT_EVENT=Object.freeze({count:100,box:1,tickSize:0.00000001,reversal:3,lineCount:3,width:1,subperiodMinutes:30,sessionOffsetMinutes:0,valueArea:70,imbalanceRatio:3,stackedCount:3,boxMethod:'fixed',boxPercent:1,atrPeriod:14,atrFrameMinutes:1,sessionZone:'UTC',sessionMergeDays:1,sessionSplitMinutes:0,initialBalancePeriods:2,sourceMode:'trades'})
export const eventSettings=spec=>({...DEFAULT_EVENT,...spec.event})
export function validEventSettings(x){
 return !!x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).every(k=>Object.hasOwn(DEFAULT_EVENT,k))&&!(x.sessionMergeDays>1&&x.sessionSplitMinutes>0)&&
 Object.entries(x).every(([k,v])=>k==='sourceMode'?['trades','close','ohlc-hl','ohlc-lh'].includes(v):k==='boxMethod'?['fixed','percent','atr'].includes(v):k==='sessionZone'?validSessionZone(v):typeof v==='number'&&Number.isFinite(v)&&(
 ['count','reversal','lineCount','subperiodMinutes','sessionOffsetMinutes','stackedCount','atrPeriod','atrFrameMinutes','sessionMergeDays','sessionSplitMinutes','initialBalancePeriods'].includes(k)?Number.isInteger(v)&&(
 k==='count'?v>=1&&v<=10000:k==='sessionOffsetMinutes'?v>=-1439&&v<=1439:k==='subperiodMinutes'?v>=1&&v<=1440&&1440%v===0:k==='stackedCount'?v>=1&&v<=20:k==='atrFrameMinutes'?v>=1&&v<=60:k==='sessionMergeDays'?v>=1&&v<=7:k==='sessionSplitMinutes'?v>=0&&v<1440:v>=1&&v<=100):
 k==='valueArea'?v>0&&v<=100:k==='imbalanceRatio'?v>=1&&v<=1000:v>0&&v<=1e12))
}
export const observedKey=(marketId,spec)=>{
 const opts=eventSettings(spec),legacy=new Set(['count','box','tickSize','reversal','lineCount','width','subperiodMinutes','sessionOffsetMinutes','valueArea','imbalanceRatio','stackedCount'])
 const key=Object.fromEntries(Object.entries(opts).filter(([k,v])=>legacy.has(k)||v!==DEFAULT_EVENT[k]))
 return JSON.stringify([marketId,spec.type,key])
}
const fmt=n=>n==null?'—':Number(n).toLocaleString('en-US',{maximumFractionDigits:8})
const utc=t=>Number.isFinite(t)?new Date(t).toISOString():'—'
const clip=(n,a,b)=>Math.max(a,Math.min(b,n))
export function observedSeries(trades,spec,interval,{legacyImbalance=false}={}){
 const opts=eventSettings(spec)
 if(!PROFILE_TYPES.has(spec.type))return adaptiveEventBars(trades,{mode:spec.type,...opts})
 // Frames remain aligned to the specified fixed UTC session. If the selected
 // candle interval exceeds a day, use one frame per session; no fake periods.
 const frameMs=Math.min(interval,86400000)
 // Last session frame may be shorter; only observed trades are counted.
 const sessions=observedProfiles(trades,{width:opts.width,frameMs,subperiodMs:opts.subperiodMinutes*60000,sessionOffsetMs:opts.sessionOffsetMinutes*60000,valueAreaFraction:opts.valueArea/100,imbalanceRatio:opts.imbalanceRatio,stackedCount:opts.stackedCount,sessionZone:opts.sessionZone,sessionMergeDays:opts.sessionMergeDays,sessionSplitMinutes:opts.sessionSplitMinutes,initialBalancePeriods:opts.initialBalancePeriods,legacyImbalance})
 if(spec.type==='footprint')return sessions.flatMap(s=>s.frames.map(f=>({...f,session:s.timestamp,algorithmVersion:s.algorithmVersion})))
 return sessions
}
function bounds(row){
 if(row.levels?.length)return [row.levels[0].low,row.levels.at(-1).high]
 return [row.low,row.high]
}
function line(ctx,x1,y1,x2,y2,color,width=1,dash=[]){
 if(![x1,y1,x2,y2].every(Number.isFinite))return
 ctx.beginPath();ctx.strokeStyle=color;ctx.lineWidth=width;ctx.setLineDash(dash);ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();ctx.setLineDash([])
}
function text(ctx,s,x,y,color,align='left',font='11px system-ui'){
 ctx.font=font;ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(s,x,y)
}
export class ObservedView{
 constructor(root,spec,interval,theme,changed){
  this.root=root;this.spec=spec;this.interval=interval;this.theme=theme;this.changed=changed;this.observed=true
  this.rows=[];this.trades=[];this.coverage={};this.actions=new Map();this.overlays=new Map();this.hover=null;this.selection=null;this.end=0
  this.space=PROFILE_TYPES.has(spec.type)?(spec.type==='footprint'?100:180):18
  this.canvas=document.createElement('canvas');this.canvas.className='observed-canvas';this.canvas.tabIndex=0;this.canvas.setAttribute('aria-label',uiText('逐笔事件图：拖动平移，滚轮缩放，十字线查看数据'))
  root.append(this.canvas)
  this.ctx=this.canvas.getContext('2d')
  this.canvas.addEventListener('wheel',e=>{
   e.preventDefault()
   const rect=this.canvas.getBoundingClientRect(),x=e.clientX-rect.left
   const index=this.indexAt(x),fraction=(x-this.left)/Math.max(1,this.plotWidth)
   this.space=clip(this.space*Math.exp(-e.deltaY*.002),PROFILE_TYPES.has(this.spec.type)?24:4,300)
   this.end=clip(Math.round(index+(1-fraction)*this.capacity()),1,Math.max(1,this.rows.length))
   this.paint();this.emit('onZoom');this.emit('onVisibleRangeChange')
  },{passive:false})
  // Touch uses the same viewport as mouse-wheel zoom; two fingers never drag an overlay.
  const touches=new Map();let pinch=null,blocked=false
  const draft=()=>[...this.overlays.values()].some(o=>o.isDrawing())
  const distance=()=>{const [a,b]=touches.values();return Math.hypot(a.x-b.x,a.y-b.y)}
  const middle=()=>{const [a,b]=touches.values();return (a.x+b.x)/2-this.canvas.getBoundingClientRect().left}
  this.canvas.addEventListener('pointerdown',e=>{
   if(e.pointerType!=='touch'){this.pointerDown(e);return}
   touches.set(e.pointerId,{x:e.clientX,y:e.clientY})
   if(touches.size===1&&!blocked){this.pointerDown(e);return}
   this.canvas.setPointerCapture(e.pointerId);blocked=true
   if(this.drag?.overlay){this.drag.overlay.onPressedMoveEnd?.({overlay:this.drag.overlay})}
   this.drag=null
   if(touches.size===2&&!draft()){const x=middle();pinch={distance:Math.max(1,distance()),space:this.space,index:this.getVisibleRange().from+(x-this.left)/this.space}}
  })
  this.canvas.addEventListener('pointermove',e=>{
   if(e.pointerType!=='touch'){this.pointerMove(e);return}
   if(!touches.has(e.pointerId))return
   touches.set(e.pointerId,{x:e.clientX,y:e.clientY})
   if(pinch&&touches.size===2){
    const x=middle(),fraction=(x-this.left)/Math.max(1,this.plotWidth)
    this.space=clip(pinch.space*distance()/pinch.distance,PROFILE_TYPES.has(this.spec.type)?24:4,300)
    this.end=clip(Math.round(pinch.index+(1-fraction)*this.capacity()),1,Math.max(1,this.rows.length));this.paint();this.emit('onZoom');this.emit('onVisibleRangeChange');return
   }
   if(!blocked)this.pointerMove(e)
  })
  const release=e=>{
   if(e.pointerType!=='touch'){if(e.type==='pointercancel')this.drag=null;else this.pointerUp();return}
   touches.delete(e.pointerId);if(blocked){pinch=null;if(!touches.size)blocked=false;this.drag=null;this.paint()}else if(e.type==='pointercancel')this.drag=null;else this.pointerUp()
  }
  this.canvas.addEventListener('pointerup',release)
  this.canvas.addEventListener('pointercancel',release)
  this.canvas.addEventListener('contextmenu',e=>{
   const rect=this.canvas.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top
   const distance=(a,b)=>{const dx=b.x-a.x,dy=b.y-a.y,f=clip(((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy||1),0,1);return Math.hypot(x-a.x-f*dx,y-a.y-f*dy)}
   for(const o of [...this.overlays.values()].reverse()){
    if(!o.complete||o.visible===false||!o.onRightClick)continue
    const points=o.points.map(p=>this.overlayPoint(p));if(!points.length||points.some(p=>!p))continue
    // Exact anchors; native simple-line shapes also support their visible stroke.
    const hit=(o.name==='simpleAnnotation'&&this.textHit(o,points[0],x,y))||points.some(p=>Math.hypot(x-p.x,y-p.y)<10)||o.name==='horizontalStraightLine'&&Math.abs(y-points[0].y)<7||o.name==='verticalStraightLine'&&Math.abs(x-points[0].x)<7||o.name==='segment'&&points.length===2&&distance(points[0],points[1])<7
    if(hit){e.preventDefault();e.stopPropagation();o.onRightClick({overlay:o,pageX:e.pageX,pageY:e.pageY});return}
   }
  })
  this.canvas.addEventListener('pointerleave',()=>{if(!this.drag){this.hover=null;this.paint();this.changed?.()}})
  this.canvas.addEventListener('keydown',e=>{
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();this.scrollByDistance(e.key==='ArrowLeft'?this.space:-this.space)}
  })
  this.resize()
 }
 subscribeAction(name,fn){if(!this.actions.has(name))this.actions.set(name,new Set());this.actions.get(name).add(fn)}
 unsubscribeAction(name,fn){this.actions.get(name)?.delete(fn)}
 emit(name,data){for(const fn of this.actions.get(name)??[])fn(data)}
 getDataList(){return this.rows}
 getDom(){return this.canvas}
 getSize(){return {width:this.plotWidth,height:this.plotHeight}}
 getBarSpace(){return this.space}
 setBarSpace(space){this.space=clip(space,PROFILE_TYPES.has(this.spec.type)?24:4,300);this.paint()}
 capacity(){return Math.max(1,Math.floor(this.plotWidth/this.space))}
 getVisibleRange(){const to=Math.min(this.rows.length,Math.max(0,this.end));return {from:Math.max(0,to-this.capacity()),to}}
 indexAt(x){return this.getVisibleRange().from+Math.floor((x-this.left)/this.space)}
 scrollToRealTime(){this.end=this.rows.length;this.paint();this.emit('onScroll')}
 scrollToDataIndex(index){this.end=clip(Math.round(index+this.capacity()/2),1,Math.max(1,this.rows.length));this.paint();this.emit('onScroll')}
 scrollByDistance(dx){this.end=clip(Math.round(this.end-dx/this.space),1,Math.max(1,this.rows.length));this.paint();this.emit('onScroll')}
 convertToPixel({dataIndex,value}){return {x:this.left+(dataIndex-this.getVisibleRange().from+.5)*this.space,y:value===undefined?undefined:this.y(value)}}
 setTheme(theme,direction=this.direction??'standard'){this.theme=theme;this.direction=direction;this.paint()}
 resize(){
  const w=Math.max(1,this.root.clientWidth),h=Math.max(1,this.root.clientHeight),dpr=Math.min(2,devicePixelRatio||1)
  this.width=w;this.height=h;this.left=this.spec.side==='left'?70:4;this.plotWidth=Math.max(1,w-74);this.plotHeight=Math.max(1,h-27)
  this.canvas.width=Math.round(w*dpr);this.canvas.height=Math.round(h*dpr);this.canvas.style.width=w+'px';this.canvas.style.height=h+'px'
  this.ctx.setTransform(dpr,0,0,dpr,0,0);this.paint()
 }
 setTrades(trades,coverage={}){
  const wasTail=this.end>=this.rows.length,old=this.rows[this.getVisibleRange().from]?.id
  this.trades=trades;this.candles=null;this.coverage=coverage;this.error=null;this.segmentAnchor=trades.length?JSON.stringify([trades[0].coin,trades[0].time,trades[0].tid]):null
  try{this.rows=observedSeries(trades,this.spec,this.interval,{legacyImbalance:coverage.profileVersion===LEGACY_PROFILE_VERSION})}catch(e){this.rows=[];this.error=e.message}
  if(wasTail||!old)this.end=this.rows.length
  else{const i=this.rows.findIndex(x=>x.id===old);this.end=i<0?Math.min(this.end,this.rows.length):Math.min(this.rows.length,i+this.capacity())}
  this.paint();this.emit('onDataReady');this.changed?.()
 }
 setCandles(rows,coverage={}){
  const tail=this.end>=this.rows.length,old=this.rows[this.getVisibleRange().from]?.id
  this.trades=[];this.candles=rows;this.coverage=coverage;this.error=null
  this.segmentAnchor=rows.length?(coverage.projectionAnchor??JSON.stringify(['candle',coverage.coin,rows[0].timestamp])):null
  try{this.rows=candleEventBars(rows,{...eventSettings(this.spec),mode:this.spec.type,interval:this.interval,coin:coverage.coin,now:coverage.capturedAt})}catch(e){this.rows=[];this.error=e.message}
  if(tail||!old)this.end=this.rows.length
  else{const i=this.rows.findIndex(r=>r.id===old);this.end=i<0?Math.min(this.end,this.rows.length):Math.min(this.rows.length,i+this.capacity())}
  this.paint();this.emit('onDataReady');this.changed?.()
 }
 transform(p){return this.spec.scale==='log'?Math.log(p):p}
 inverse(p){return this.spec.scale==='log'?Math.exp(p):p}
 y(p){const frac=(this.transform(p)-this.min)/(this.max-this.min||1);return (this.spec.reverse?frac:1-frac)*this.plotHeight}
 priceAt(y){const frac=this.spec.reverse?y/this.plotHeight:1-y/this.plotHeight;return this.inverse(this.min+frac*(this.max-this.min))}
 axisLabel(p){
  const first=this.rows[0],base=this.spec.indexBase??first?.close??first?.levels?.[0]?.low
  return this.spec.scale==='indexed100'&&base>0?fmt(p/base*100):this.spec.scale==='percentage'&&base>0?fmt((p/base-1)*100)+'%':fmt(p)
 }
 palette(){const p=chartPalette(this.theme,this.direction);return {...p,fg:p.text}}
 paint(){
  const c=this.ctx;if(!c||!this.width)return
  const pal=this.palette(),up=this.spec.up??pal.up,down=this.spec.down??pal.down,{from,to}=this.getVisibleRange(),rows=this.rows.slice(from,to)
  c.clearRect(0,0,this.width,this.height);c.fillStyle=pal.bg;c.fillRect(0,0,this.width,this.height)
  if(!rows.length){text(c,this.error??(candleProjection(this.spec)?uiText('等待已结束蜡烛 · 投影非真实成交'):uiText('等待真实逐笔成交 · 不生成缺失行情')),this.width/2,this.height/2,pal.muted,'center');return}
  const lows=rows.map(r=>bounds(r)[0]).filter(Number.isFinite),highs=rows.map(r=>bounds(r)[1]).filter(Number.isFinite)
  if(!lows.length||!highs.length)return
  const low=Math.min(...lows),high=Math.max(...highs)
  let min=this.transform(low),max=this.transform(high),padding=(max-min||Math.max(Math.abs(max)*.01,.00000001))*.08
  this.min=min-padding;this.max=max+padding
  if(this.spec.scale==='log'&&!Number.isFinite(this.min)){this.error=uiText('对数轴要求正价格');return}
  for(let i=0;i<=5;i++){
   const y=i*this.plotHeight/5,p=this.priceAt(y)
   line(c,this.left,y,this.left+this.plotWidth,y,pal.grid)
   text(c,this.axisLabel(p),this.spec.side==='left'?this.left-4:this.left+this.plotWidth+4,y,pal.muted,this.spec.side==='left'?'right':'left')
  }
  c.save();c.beginPath();c.rect(this.left,0,this.plotWidth,this.plotHeight);c.clip()
  for(const [i,row] of rows.entries()){
   const x=this.left+(i+.5)*this.space
   if(PROFILE_TYPES.has(this.spec.type))this.drawProfile(c,row,x,pal,up,down)
   else{
    const col=row.close>=row.open?up:down,y1=this.y(row.open),y2=this.y(row.close),bw=Math.max(2,this.space*.68)
    c.globalAlpha=row.confirmed?1:.5
    if(this.spec.type==='kagi'){
     const prev=rows[i-1];if(prev)line(c,x-this.space,this.y(prev.close),x,y1,col,1)
     line(c,x,y1,x,y2,col,row.direction===1?3:1.5)
    }else if(this.spec.type==='pnf'){
     const box=row.boxSize??eventSettings(this.spec).box,levels=Math.round((row.high-row.low)/box)+1
     if(levels<2000)for(let j=0;j<levels;j++){
      const y=this.y(row.low+j*box),sz=Math.min(bw/2,Math.abs(this.y(row.low+box)-this.y(row.low))*.35)
      if(row.direction>0){line(c,x-sz,y-sz,x+sz,y+sz,col,1.5);line(c,x-sz,y+sz,x+sz,y-sz,col,1.5)}
      else{c.beginPath();c.strokeStyle=col;c.lineWidth=1.5;c.arc(x,y,Math.max(1,sz),0,Math.PI*2);c.stroke()}
     }
    }else{
     line(c,x,this.y(row.high),x,this.y(row.low),col)
     c.fillStyle=col;c.fillRect(x-bw/2,Math.min(y1,y2),bw,Math.max(1,Math.abs(y2-y1)))
    }
    c.globalAlpha=1
   }
  }
  this.paintOverlays(c,pal)
  if(this.hover&&this.hover.index>=from&&this.hover.index<to){
   const x=this.convertToPixel({dataIndex:this.hover.index}).x
   line(c,x,0,x,this.plotHeight,pal.muted,1,[3,4]);line(c,this.left,this.hover.y,this.left+this.plotWidth,this.hover.y,pal.muted,1,[3,4])
  }
  c.restore()
  for(let i=0;i<rows.length;i+=Math.max(1,Math.ceil(112/this.space))){
   const r=rows[i],x=this.left+(i+.5)*this.space
   text(c,utc(r.timestamp).slice(5,19).replace('T',' '),x,this.plotHeight+12,pal.muted,'center','10px system-ui')
  }
  if(this.hover&&this.hover.index>=from&&this.hover.index<to){
   const row=this.rows[this.hover.index]
   const summary=row.levels?(uiText('观察量 ')+fmt(row.volume??row.volumeArea?.total)+' · '+(row.delta===null?uiText('完整 Delta 未知'):uiText('已知 Delta ')+fmt(row.knownDelta))):('O '+fmt(row.open)+' H '+fmt(row.high)+' L '+fmt(row.low)+' C '+fmt(row.close)+(row.confirmed?uiText(' · 已确认'):uiText(' · 形成中')))
   c.fillStyle=pal.bg;c.fillRect(this.left+2,2,Math.min(this.plotWidth-2,c.measureText(summary).width+20),18);text(c,summary,this.left+6,11,pal.fg)
  }
 }
 drawProfile(c,row,x,pal,up,down){
  const opts=eventSettings(this.spec),foot=this.spec.type==='footprint',key=this.spec.type==='tpo'?'tpo':'volume'
  const max=Math.max(1,...row.levels.map(b=>b[key])),width=this.space*.85
  for(const b of row.levels){
   const y1=this.y(b.low),y2=this.y(b.high),y=Math.min(y1,y2),h=Math.max(1,Math.abs(y2-y1))
   if(!b.sourceRefs.length)continue
   if(foot){
    const cellWidth=width/2;c.globalAlpha=.06+.18*b.volume/max;c.fillStyle=b.unknown>0||b.knownDelta===0?pal.unknown:b.knownDelta>0?up:down;c.fillRect(x-width/2,y,width,h);c.globalAlpha=1;const edge=b.unknown>0?pal.unknown:b.knownDelta>0?up:b.knownDelta<0?down:pal.muted;c.fillStyle=edge;c.fillRect(b.knownDelta>0?x+width/2-2:x-width/2,y,2,h)
    if(this.space>=70&&h>=11){text(c,'−'+fmt(b.sell),x-cellWidth/2,y+h/2,pal.fg,'center','10px system-ui');text(c,'+'+fmt(b.buy)+(b.unknown?' ?':''),x+cellWidth/2,y+h/2,pal.fg,'center','10px system-ui')}
    if(b.buyStacked||b.sellStacked)line(c,x-width/2,y,x+width/2,y,b.buyStacked?up:down,2)
   }else{
    c.fillStyle=(this.spec.type==='tpo'?pal.tpo:pal.volume)+'40';c.fillRect(x-width/2,y,Math.max(1,width*b[key]/max),h)
    if(this.space>90&&h>=12){const label=this.spec.type==='tpo'?b.subperiods.map(t=>{const i=Math.floor((t-row.timestamp)/(opts.subperiodMinutes*60000));return i<26?String.fromCharCode(65+i):i<52?String.fromCharCode(97+i-26):String(i+1)}).join(' '):fmt(b[key]);c.save();c.beginPath();c.rect(x-width/2,y,width,h);c.clip();text(c,label,x-width/2+4,y+h/2,pal.fg,'left','10px system-ui');c.restore()}
   }
  }
  const area=foot?row.volumeArea:this.spec.type==='tpo'?row.tpoArea:row.volumeArea
  if(area){line(c,x-width/2,this.y(area.poc+opts.width/2),x+width/2,this.y(area.poc+opts.width/2),pal.poc,2);for(const level of [area.val,area.vah])line(c,x-width/2,this.y(level),x+width/2,this.y(level),pal.va,1,[3,2])}
 }
 hovered(){
  const row=this.rows.find(r=>r.id===this.selection?.id);if(!row)return null
  if(!row.levels)return row
  const price=this.selection.price,bin=row.levels.find(b=>price>=b.low&&price<b.high)
  return {...row,hoverBin:bin??null}
 }
 pointAt(e){
  const r=this.canvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,index=this.indexAt(x),row=this.rows[index]
  if(!row||x<this.left||x>this.left+this.plotWidth||y<0||y>this.plotHeight)return null
  let value=this.priceAt(y)
  const draft=this.drag?.overlay??[...this.overlays.values()].find(o=>o.isDrawing())
  if(draft?.mode&&draft.mode!=='normal'&&(Number.isFinite(row.close)||row.levels?.length)){
   const values=Number.isFinite(row.close)?[row.open,row.high,row.low,row.close]:row.levels.filter(b=>b.sourceRefs.length).flatMap(b=>[b.low,b.high]);if(!values.length)return null;const nearest=values.reduce((a,b)=>Math.abs(b-value)<Math.abs(a-value)?b:a)
   if(draft.mode==='strong_magnet'||Math.abs(this.y(nearest)-y)<8)value=nearest
  }
  return {dataIndex:index,eventId:row.id,segmentAnchor:this.segmentAnchor,timestamp:row.timestamp,value,x,y}
 }
 textHit(o,anchor,x,y){
  if(!anchor)return null
  const b=textBox(anchor,o.extendData)
  if(!o.lock&&Math.abs(x-b.hx)<=8&&Math.abs(y-b.hy)<=8)return 'resize'
  if(!o.lock&&Math.hypot(x-b.rx,y-b.ry)<=10)return 'rotate'
  if(textContains(b,x,y))return 'move'
  return null
 }
 pointerDown(e){
  if(e.button!==0)return
  this.canvas.focus();this.canvas.setPointerCapture(e.pointerId)
  const point=this.pointAt(e),draft=[...this.overlays.values()].find(o=>o.isDrawing())
  if(draft&&point){
   const {eventId,segmentAnchor,timestamp,value}=point;draft.points.push({eventId,segmentAnchor,timestamp,value});draft.preview=null
   if(draft.points.length>=draft.required){draft.complete=true;draft.onDrawEnd?.({overlay:draft,x:point.x})}
   this.paint();return
  }
  // Drag a selected anchor only when it is visible and unlocked.
  const rect=this.canvas.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top
  for(const o of [...this.overlays.values()].reverse()){
   if(o.lock||o.visible===false||!o.complete)continue
   if(o.name==='simpleAnnotation'){
    const a=this.overlayPoint(o.points[0]),hit=this.textHit(o,a,x,y)
    if(hit){const b=textBox(a,o.extendData);this.drag={overlay:o,index:0,hit,start:{...b,pivotX:b.x,pivotY:b.y,x,y},dx:x-b.x,dy:y-b.y};return}
   }
   const index=o.points.findIndex(p=>{const q=this.overlayPoint(p);return q&&Math.hypot(q.x-x,q.y-y)<9})
   if(index>=0){this.drag={overlay:o,index};return}
  }
  this.drag={x:e.clientX,end:this.end}
 }
 pointerMove(e){
  const p=this.pointAt(e),draft=[...this.overlays.values()].find(o=>o.isDrawing())
  if(this.drag?.hit==='rotate'){
   const r=this.canvas.getBoundingClientRect();this.drag.overlay.extendData.rotation=rotatedAngle(this.drag.start,e.clientX-r.left,e.clientY-r.top)
  }else if(this.drag?.hit==='resize'){
   const r=this.canvas.getBoundingClientRect()
   this.drag.overlay.extendData.fontSize=resizedFont(this.drag.start,e.clientX-r.left,e.clientY-r.top)
  }else if(this.drag?.hit==='move'){
   const target=this.pointAt({clientX:e.clientX-this.drag.dx,clientY:e.clientY-this.drag.dy})
   if(target){const {eventId,segmentAnchor,timestamp,value}=target,o=this.drag.overlay;o.points[0]={eventId,segmentAnchor,timestamp,value};o.extendData.offsetX=target.x-this.overlayPoint(o.points[0]).x}
  }else if(this.drag?.overlay&&p){const {eventId,segmentAnchor,timestamp,value}=p;this.drag.overlay.points[this.drag.index]={eventId,segmentAnchor,timestamp,value}}
  else if(this.drag&&Number.isFinite(this.drag.x)){this.end=clip(Math.round(this.drag.end-(e.clientX-this.drag.x)/this.space),1,Math.max(1,this.rows.length));this.emit('onScroll')}
  else if(draft)draft.preview=p
  this.hover=p?{index:p.dataIndex,y:p.y}:null;if(p)this.selection={id:p.eventId,price:p.value};this.paint()
  if(p)this.emit('onCrosshairChange',{realDataIndex:p.dataIndex})
  this.changed?.()
 }
 pointerUp(){if(this.drag?.overlay)this.drag.overlay.onPressedMoveEnd?.({overlay:this.drag.overlay});this.drag=null;this.paint()}
 overlayPoint(p){if(p.segmentAnchor&&p.segmentAnchor!==this.segmentAnchor)return null;const index=this.rows.findIndex(r=>r.id===p.eventId);return index<0?null:this.convertToPixel({dataIndex:index,value:p.value})}
 paintOverlays(c,pal){
  for(const o of this.overlays.values()){
   if(o.visible===false)continue
   const points=o.points.map(p=>this.overlayPoint(p))
   if(o.preview)points.push({x:o.preview.x,y:o.preview.y})
   if(!points.length||points.some(p=>!p))continue
   const col=o.styles?.line?.color??pal.drawing,width=o.styles?.line?.size??1,dash=o.styles?.line?.style==='dashed'?[4,3]:[]
   if(o.name==='horizontalStraightLine')line(c,this.left,points[0].y,this.left+this.plotWidth,points[0].y,col,width,dash)
   else if(o.name==='verticalStraightLine')line(c,points[0].x,0,points[0].x,this.plotHeight,col,width,dash)
   else if(o.name==='simpleAnnotation'){const b=textBox(points[0],o.extendData);paintAnnotation(c,b,o.styles?.text?.color??col)
    if(!o.lock&&o.complete){c.save();c.strokeStyle=col;c.lineWidth=1;c.strokeRect(b.hx-5,b.hy-5,10,10);c.beginPath();c.moveTo(b.sx,b.sy);c.lineTo(b.rx,b.ry);c.stroke();c.beginPath();c.arc(b.rx,b.ry,7,0,2*Math.PI);c.stroke();c.restore()}}
   else if(Object.hasOwn(EXTRA_DRAWINGS,o.name)){
    const values=o.preview?[...o.points,o.preview]:o.points
    for(const f of shapeFigures(o.name,points,values,{width:this.left+this.plotWidth,height:this.plotHeight},{trades:this.trades,width:o.extendData?.width??1,parameters:o.extendData?.parameters,color:col,palette:pal,interval:0,label:typeof o.extendData==='string'?o.extendData:o.extendData?.label,yAxis:{convertToPixel:v=>this.y(v)}})){
     if(f.type==='line')for(let j=1;j<f.attrs.coordinates.length;j++){const a=f.attrs.coordinates[j-1],b=f.attrs.coordinates[j];line(c,a.x,a.y,b.x,b.y,f.styles?.color??col,f.styles?.size??width,f.styles?.style==='dashed'?(f.styles.dashedValue??[4,3]):f.styles?.style==='solid'?[]:dash)}
     if(f.type==='text')text(c,f.attrs.text,f.attrs.x,f.attrs.y,o.styles?.text?.color??pal.fg)
    }
   }else if(points.length>1)line(c,points[0].x,points[0].y,points[1].x,points[1].y,col,width,dash)
   if(!o.lock&&o.name!=='simpleAnnotation')for(const p of points){c.fillStyle=col;c.beginPath();c.arc(p.x,p.y,3,0,2*Math.PI);c.fill()}
  }
 }
 createOverlay(options){
  if(!OBSERVED_DRAWINGS.has(options.name))return null
  const o={...options,points:options.points??[],required:Object.hasOwn(EXTRA_DRAWINGS,options.name)?extraSteps(options.name):options.name==='segment'?2:1,complete:!!options.points,visible:options.visible??true,lock:options.lock??false}
  o.isDrawing=()=>!o.complete;this.overlays.set(o.id,o);this.paint();return o.id
 }
 getOverlayById(id){return this.overlays.get(id)}
 overrideOverlay(options){const o=this.overlays.get(options.id);if(o)Object.assign(o,options);this.paint()}
 removeOverlay(options){
  const id=typeof options==='string'?options:options?.id
  for(const [key,o] of [...this.overlays])if(!id||key===id){this.overlays.delete(key);o.onRemoved?.({overlay:o})}
  this.paint()
 }
 dispose(){this.actions.clear();this.overlays.clear();this.canvas.remove()}
}

export function verifyObservedSelection(trades,spec,interval,selected){
 if(selected===null||selected===undefined)return true
 const {hoverBin,...actual}=selected
 const legacyImbalance=[LEGACY_PROFILE_VERSION,LEGACY_CIVIL_PROFILE_VERSION].includes(actual.algorithmVersion)
 const row=observedSeries(trades,spec,interval,{legacyImbalance}).find(r=>r.id===actual.id)
 if(!row||JSON.stringify(row)!==JSON.stringify(actual))throw Error('Selected output does not match recomputed input')
 if(hoverBin!==undefined&&hoverBin!==null&&!row.levels?.some(b=>JSON.stringify(b)===JSON.stringify(hoverBin)))throw Error('Selected price bin does not match recomputed input')
 return true
}
