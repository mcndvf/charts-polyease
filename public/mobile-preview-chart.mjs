// Local-only mobile overview rendering. No transport, subscriptions or chart-engine instances.
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n))
const valid=r=>r?.scalar===true?Number.isFinite(r.close)&&Number.isFinite(r.timestamp):[r?.open,r?.high,r?.low,r?.close,r?.timestamp].every(Number.isFinite)&&r.high>=Math.max(r.open,r.close)&&r.low<=Math.min(r.open,r.close)
const number=n=>Number.isFinite(n)?String(Number(n.toPrecision(8))):'—'
const compact=new Intl.NumberFormat('en',{notation:'compact',maximumSignificantDigits:4})
const axisNumber=(n,narrow)=>narrow&&Math.abs(n)>=1000?compact.format(n):number(n)
export function mobilePreviewGeometry(rows,width,height,count,axisWidth=54){
 const axis=clamp(axisWidth,30,Math.max(30,width*.46)),plot=Math.max(1,width-axis-3)
 const density=count<=2?60:count<=4?42:30
 const limit=clamp(Math.floor(plot/(count<=2?5:4)),8,density)
 const data=rows.slice(-limit).filter(valid)
 if(!data.length||width<50||height<42)return null
 const scalar=data.every(r=>r.scalar===true),lo=Math.min(...data.map(r=>scalar?r.close:r.low)),hi=Math.max(...data.map(r=>scalar?r.close:r.high))
 const pad=Math.max((hi-lo)*.045,Math.abs(hi)*.000002,1e-12)
 const min=lo-pad,max=hi+pad
 const volume=count<=2&&height>=110&&data.some(r=>Number.isFinite(r.volume)&&r.volume>=0)
 const top=5,bottom=height-17,priceBottom=volume?bottom-Math.min(38,Math.round(height*.19))-3:bottom
 const step=plot/data.length,body=Math.max(1,step*.62)
 const x=i=>3+(i+.5)*step,y=v=>top+(max-v)/(max-min)*Math.max(1,priceBottom-top)
 const tickCount=height>=200?5:height>=110?4:2
 const raw=(max-min)/Math.max(1,tickCount-1),mag=10**Math.floor(Math.log10(raw))
 const tickStep=([1,2,2.5,5,10].find(k=>k*mag>=raw)??10)*mag
 const ticks=[]
 for(let t=Math.ceil(min/tickStep)*tickStep;t<=max&&ticks.length<8;t+=tickStep)ticks.push(t)
 if(ticks.length<2){ticks.length=0;ticks.push(min+(max-min)*.2,min+(max-min)*.8)}
 return {data,scalar,axis,plot:plot+3,top,bottom,priceBottom,min,max,step,body,x,y,ticks,volume,volumeMax:volume?Math.max(...data.map(r=>Number.isFinite(r.volume)?Math.max(0,r.volume):0)):0}
}
export function mobilePreviewEntries(positions){
 // Separate long/short weighted averages: never net opposite directions.
 const sides=new Map()
 for(const p of positions){if(!Number.isFinite(p.size)||!p.size)continue
  const side=p.size>0?'L':'S',size=Math.abs(p.size),old=sides.get(side)??{size:0,cost:0,complete:true}
  const known=Number.isFinite(p.entryPx)&&p.entryPx>0
  sides.set(side,{size:old.size+size,cost:old.cost+(known?size*p.entryPx:0),complete:old.complete&&known})
 }
 return [...sides].filter(([,p])=>p.complete&&Number.isFinite(p.cost/p.size)).map(([side,p])=>({side,price:p.cost/p.size}))
}
export function mobilePreviewCountdown(row,interval,now){
 const end=Number.isFinite(row?.closeTime)&&row.closeTime>=row.timestamp?row.closeTime+1:row?.timestamp+interval
 if(!Number.isFinite(end)||!Number.isFinite(interval)||end<=now||end-now>interval+1000)return ''
 const sec=Math.ceil((end-now)/1000),h=Math.floor(sec/3600),m=Math.floor(sec/60)%60,s=sec%60
 return (h?h+':':'')+String(m).padStart(2,'0')+':'+String(s).padStart(2,'0')
}
const fmtTime=(t,interval,full=false,withDate=false)=>{
 const s=new Date(t).toISOString()
 return full?s.slice(0,16).replace('T',' ')+' UTC':interval>=86400000?s.slice(5,10):withDate?s.slice(5,10)+' '+s.slice(11,16):s.slice(11,16)
}
function draw(ctx,g,w,h,p,interval,entries,cursor){
 const {data,plot,top,bottom,priceBottom,body,x,y,ticks,volume,volumeMax,min,max}=g
 const last=data.at(-1),actualY=y(last.close),lastY=clamp(actualY,top+7,priceBottom-7),narrow=w<210
 ctx.clearRect(0,0,w,h);ctx.font='10px system-ui,sans-serif';ctx.textBaseline='middle'
 const line=(x1,y1,x2,y2,color,dashed=false)=>{ctx.beginPath();ctx.strokeStyle=color;ctx.lineWidth=1;ctx.setLineDash(dashed?[3,3]:[]);ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();ctx.setLineDash([])}
 ctx.fillStyle=p.muted;ctx.textAlign='right'
 for(const t of ticks){const yy=y(t);line(3,yy,plot,yy,p.grid);if(Math.abs(yy-lastY)>13)ctx.fillText(axisNumber(t,narrow),w-1,yy,g.axis-3)}
 const times=Math.max(2,Math.min(4,Math.floor(plot/75))),used=new Set()
 for(let j=0;j<times;j++){
  const i=Math.round(j*(data.length-1)/(times-1));if(used.has(i))continue;used.add(i)
  const xx=x(i);line(xx,top,xx,bottom,p.grid);ctx.textAlign=j===0?'left':j===times-1?'right':'center';ctx.fillStyle=p.muted
  ctx.fillText(fmtTime(data[i].timestamp,interval,false,plot>=260&&data.at(-1).timestamp-data[0].timestamp>=86400000),clamp(xx,3,plot-1),h-7,Math.max(23,plot/times-2))
 }
 line(plot,top,plot,bottom,p.border);line(3,bottom,plot,bottom,p.border);ctx.textAlign='right';ctx.fillStyle=p.muted;ctx.fillText('UTC',w-2,h-7,g.axis-3)
 if(volume){line(3,priceBottom+2,plot,priceBottom+2,p.grid);ctx.textAlign='left';ctx.fillStyle=p.muted;ctx.fillText('VOL',4,priceBottom+9)}
 if(g.scalar){
  ctx.beginPath();ctx.strokeStyle=p.up;ctx.lineWidth=1.5;
  for(const [i,r] of data.entries()){if(!i)ctx.moveTo(x(i),y(r.close));else ctx.lineTo(x(i),y(r.close))}
  ctx.stroke();
 }else
 // Batch wicks by colour; no per-candle DOM nodes or individual stroke operations.
 for(const up of [true,false]){
  const col=up?p.up:p.down;ctx.beginPath();ctx.strokeStyle=col;ctx.fillStyle=col;ctx.lineWidth=1
  for(const [i,r] of data.entries()){if((r.close>=r.open)!==up)continue;const xx=x(i);ctx.moveTo(xx,y(r.high));ctx.lineTo(xx,y(r.low))}
  ctx.stroke()
  for(const [i,r] of data.entries()){
   if((r.close>=r.open)!==up)continue
   const xx=x(i),yy=y(Math.max(r.open,r.close))
   ctx.fillRect(xx-body/2,yy,body,Math.max(1,Math.abs(y(r.open)-y(r.close))))
   if(volume&&volumeMax>0&&Number.isFinite(r.volume)&&r.volume>0){const v=Math.max(1,r.volume/volumeMax*(bottom-priceBottom-5));ctx.globalAlpha=.48;ctx.fillRect(xx-body/2,bottom-v,body,v);ctx.globalAlpha=1}
  }
 }
 // Position averages use existing account state; out-of-range levels are indicated at the edge.
 if(w>=145&&h>=70)for(const [i,e] of entries.entries()){
  const yy=clamp(y(e.price),top+8+i*12,priceBottom-8),col=e.side==='L'?p.up:p.down
  if(e.price>=min&&e.price<=max)line(3,y(e.price),plot,y(e.price),col,true)
  const label=e.side+(e.price>max?' ↑':e.price<min?' ↓':'')+' '+axisNumber(e.price,narrow)
  ctx.textAlign='left';ctx.fillStyle=p.bg;ctx.fillRect(3,yy-6,Math.min(plot-4,ctx.measureText(label).width+5),12);ctx.fillStyle=col;ctx.fillText(label,5,yy,plot-6)
 }
 const col=g.scalar?p.up:last.close>=last.open?p.up:p.down
 line(3,actualY,plot,actualY,col,true);ctx.fillStyle=col;ctx.fillRect(plot,lastY-7,g.axis,14);ctx.textAlign='center';ctx.fillStyle=p.label;ctx.fillText(axisNumber(last.close,narrow),plot+g.axis/2,lastY,g.axis-3)
 if(cursor){const i=clamp(Math.floor((cursor.x-3)/g.step),0,data.length-1),r=data[i],yy=clamp(cursor.y,top,priceBottom)
  line(x(i),top,x(i),bottom,p.muted,true);line(3,yy,plot,yy,p.muted,true);return r
 }
 return null
}
const controllers=new WeakMap()
let resizeObserver,intersectionObserver
function observe(canvas,controller){
 controllers.set(canvas,controller)
 resizeObserver??=new ResizeObserver(entries=>{for(const e of entries)controllers.get(e.target)?.resize(e.contentRect)})
 if(typeof IntersectionObserver!=='undefined')intersectionObserver??=new IntersectionObserver(entries=>{for(const e of entries)controllers.get(e.target)?.visibility(e.isIntersecting)})
 resizeObserver.observe(canvas);intersectionObserver?.observe(canvas)
}
export function mountMobilePreviewChart(canvas,readout){
 let input=null,size={width:0,height:0},visible=typeof IntersectionObserver==='undefined',frame=0,signature='',g=null,press=null,cursor=null,suppressUntil=0,observing=false,disposed=false
 function schedule(){if(disposed||frame||!visible||!input||!size.width||!size.height)return;frame=requestAnimationFrame(paint)}
 function paint(){
  frame=0;if(!visible||!input||!canvas.isConnected||canvas.closest('.mobile-pane-preview')?.hidden)return
  const w=Math.floor(size.width),h=Math.floor(size.height);if(w<50||h<42)return
  const {rows,count,colors,interval,entries,key}=input,ctx=canvas.getContext('2d');if(!ctx)return
  const data=rows.slice(-60),sig=JSON.stringify([key,w,h,count,colors,interval,entries,data.map(r=>[r.timestamp,r.open,r.high,r.low,r.close,r.volume]),cursor])
  if(sig===signature)return;signature=sig
  const dpr=Math.min(2,window.devicePixelRatio||1),dw=Math.round(w*dpr),dh=Math.round(h*dpr)
  if(canvas.width!==dw||canvas.height!==dh){canvas.width=dw;canvas.height=dh}
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.font='10px system-ui,sans-serif'
  const labels=data.filter(valid).flatMap(r=>r.scalar?[r.close]:[r.high,r.low]),maxLabel=labels.length?Math.max(ctx.measureText(axisNumber(Math.min(...labels),w<210)).width,ctx.measureText(axisNumber(Math.max(...labels),w<210)).width):0
  g=mobilePreviewGeometry(data,w,h,count,Math.ceil(maxLabel)+9)
  if(!g){ctx.clearRect(0,0,w,h);readout.hidden=true;return}
  const selected=draw(ctx,g,w,h,colors,interval,entries,cursor)
  readout.hidden=!selected
  if(selected)readout.textContent=selected.scalar?new Date(selected.timestamp).toISOString().slice(0,interval===31*86400000?7:10)+' · '+number(selected.close):fmtTime(selected.timestamp,interval,true)+' · O '+number(selected.open)+' H '+number(selected.high)+' L '+number(selected.low)+' C '+number(selected.close)+' VOL '+number(selected.volume)
 }
 function clearPress(){if(press)clearTimeout(press.timer);press=null;if(cursor){cursor=null;readout.hidden=true;schedule()}}
 function point(e){const r=canvas.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top}}
 canvas.addEventListener('pointerdown',e=>{if(e.button!==0||!g)return;clearPress();suppressUntil=0;const p=point(e);press={...p,id:e.pointerId,timer:setTimeout(()=>{if(!press)return;cursor={x:press.x,y:press.y};suppressUntil=Date.now()+1000;schedule()},420)}})
 canvas.addEventListener('pointermove',e=>{if(!press||press.id!==e.pointerId)return;const p=point(e);if(cursor){cursor=p;schedule()}else if(Math.hypot(p.x-press.x,p.y-press.y)>9)clearPress()})
 for(const type of ['pointerup','pointercancel','pointerleave'])canvas.addEventListener(type,()=>{if(cursor)suppressUntil=Date.now()+650;clearPress()})
 canvas.addEventListener('contextmenu',e=>{if(press||cursor||Date.now()<suppressUntil)e.preventDefault()})
 const controller={
  update(next){if(input?.key!==next.key){clearPress();signature='';g=null}input=next;if(!observing){observing=true;observe(canvas,controller)}schedule()},
  resize(next){size=next;signature='';schedule()},
  visibility(next){visible=next;if(!next)clearPress();else schedule()},
  consumeClick(){if(Date.now()<suppressUntil){suppressUntil=0;return true}return false},
  dispose(){disposed=true;clearPress();if(frame)cancelAnimationFrame(frame);resizeObserver?.unobserve(canvas);intersectionObserver?.unobserve(canvas);controllers.delete(canvas)}
 }
 return controller
}
