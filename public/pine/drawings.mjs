// Render only validated worker drawing records. Coordinates are actual chart
// indices relative to the dataset's first timestamp, never fabricated bars.
// Fill polygons are calculated in screen space so interpolation agrees with
// the rendered axes (including logarithmic scaling). Clip to the viewport.
export function linefillPolygons(a,b,width){
 const line=l=>{
  const [p,q]=l.points[0].x<=l.points[1].x?l.points:[...l.points].reverse()
  if(p.x===q.x)return null
  const slope=(q.y-p.y)/(q.x-p.x)
  return {start:['left','both'].includes(l.extend)?0:p.x,end:['right','both'].includes(l.extend)?width:q.x,slope,y:x=>p.y+(x-p.x)*slope}
 }
 const x=line(a),y=line(b);if(!x||!y)return []
 const lo=Math.max(0,x.start,y.start),hi=Math.min(width,x.end,y.end)
 if(!(hi>lo))return []
 const d=x.y(lo)-y.y(lo),s=x.slope-y.slope,cross=s===0?NaN:lo-d/s
 const cuts=cross>lo&&cross<hi?[lo,cross,hi]:[lo,hi]
 return cuts.slice(1).map((r,i)=>{const l=cuts[i];return [{x:l,y:x.y(l)},{x:r,y:x.y(r)},{x:r,y:y.y(r)},{x:l,y:y.y(l)}]})
}
export function polylinePath(ctx,points,closed,curved){
 ctx.moveTo(points[0].x,points[0].y)
 if(!curved||points.length<3){for(const p of points.slice(1))ctx.lineTo(p.x,p.y)}
 else {
  // Catmull-Rom interpolation expressed as cubic Bezier segments; passes
  // through every supplied chart point. The vendor spline is unspecified.
  const n=points.length,at=i=>points[closed?(i+n)%n:Math.max(0,Math.min(n-1,i))]
  for(let i=0;i<(closed?n:n-1);i++){
   const p=at(i-1),q=at(i),r=at(i+1),s=at(i+2)
   ctx.bezierCurveTo(q.x+(r.x-p.x)/6,q.y+(r.y-p.y)/6,r.x-(s.x-q.x)/6,r.y-(s.y-q.y)/6,r.x,r.y)
  }
 }
 if(closed)ctx.closePath()
}
const tableHitRegions=new WeakMap()
const tableFont=c=>(c.formatting?.includes('italic')?'italic ':'')+(c.formatting?.includes('bold')?'bold ':'')+(c.fontSize??12)+'px '+(c.fontFamily==='monospace'?'monospace':'sans-serif')
export function pineTableTooltipAt(data,x,y,width,height){
 const layout=tableHitRegions.get(data)
 if(!layout||Math.abs(layout.width-width)>1||Math.abs(layout.height-height)>1)return ''
 for(const r of [...layout.regions].reverse())if(x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.h)return r.tooltip
 return ''
}
export function drawPineVisuals({ctx,kLineDataList,indicator,visibleRange,bounding,xAxis,yAxis}){
 const data=indicator.extendData
 if(!data||Array.isArray(data))return false
 const {plots=[],drawings=[],fills=[]}=data
 const regions=[];tableHitRegions.set(data,{width:bounding.width,height:bounding.height,regions})
 const indices=new Map(kLineDataList.map((r,i)=>[r.timestamp,i]))
 const point=(index,value)=>({x:index===undefined?NaN:xAxis.convertToPixel(index),y:yAxis.convertToPixel(value)})
 const valid=p=>Number.isFinite(p.x)&&Number.isFinite(p.y)
 ctx.save()
 try{
  ctx.beginPath();ctx.rect(0,0,bounding.width,bounding.height);ctx.clip()
  for(const f of fills){
   const a=new Map((plots[f.a]?.points??[]).map(p=>[p.timestamp,p.value])),b=new Map((plots[f.b]?.points??[]).map(p=>[p.timestamp,p.value]))
   let previous=null
   const colors=f.colors?new Map(f.colors.map(x=>[x.timestamp,x.color])):null
   ctx.fillStyle=f.color??'transparent'
   for(let i=Math.max(0,visibleRange.from-1);i<Math.min(kLineDataList.length,visibleRange.to+1);i++){
    const t=kLineDataList[i].timestamp,v=a.get(t),w=b.get(t)
    if(!Number.isFinite(v)||!Number.isFinite(w)){previous=null;continue}
    const p=point(i,v),q=point(i,w)
    if(!valid(p)||!valid(q)){previous=null;continue}
    if(previous&&(!colors||colors.get(t))){
     if(colors)ctx.fillStyle=colors.get(t)
     const [u,z]=previous;ctx.beginPath();ctx.moveTo(u.x,u.y);ctx.lineTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.lineTo(z.x,z.y);ctx.closePath();ctx.fill()
    }
    previous=[p,q]
   }
  }
  for(const d of drawings){
   if(d.kind==='plot-series'){
    const last=d.points.findLast(p=>Number.isFinite(p.value)),fg=p=>d.dynamic?p.color:d.color
    const visible=d.points.flatMap(p=>{const i=indices.get(p.timestamp);return i!==undefined&&i>=visibleRange.from-1&&i<=visibleRange.to+1?[{...p,i}]:[]})
    let previous=null
    for(const p of visible){
     const c=fg(p),q=point(p.i,p.value)
     if(!Number.isFinite(p.value)||!valid(q)||!c){if(['steplinebr','areabr'].includes(d.style)||!c)previous=null;continue}
     ctx.strokeStyle=c;ctx.fillStyle=c;ctx.lineWidth=d.width;ctx.setLineDash([])
     if(d.style==='cross'){const r=Math.max(2,d.width*1.5);ctx.beginPath();ctx.moveTo(q.x-r,q.y);ctx.lineTo(q.x+r,q.y);ctx.moveTo(q.x,q.y-r);ctx.lineTo(q.x,q.y+r);ctx.stroke()}
     if(d.style==='stepline_diamond'){const r=Math.max(2,d.width);ctx.beginPath();ctx.moveTo(q.x,q.y-r);ctx.lineTo(q.x+r,q.y);ctx.lineTo(q.x,q.y+r);ctx.lineTo(q.x-r,q.y);ctx.closePath();ctx.fill()}
     if(previous){
      const a=previous
      if(['stepline','steplinebr','stepline_diamond'].includes(d.style)){const x=(a.x+q.x)/2;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(x,a.y);ctx.lineTo(x,q.y);ctx.lineTo(q.x,q.y);ctx.stroke()}
      if(['area','areabr'].includes(d.style)){const y=yAxis.convertToPixel(d.base);if(Number.isFinite(y)){ctx.beginPath();ctx.moveTo(a.x,y);ctx.lineTo(a.x,a.y);ctx.lineTo(q.x,q.y);ctx.lineTo(q.x,y);ctx.closePath();ctx.fill();ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(q.x,q.y);ctx.stroke()}}
     }
     previous=q
    }
    if(d.track&&last&&fg(last)){const y=yAxis.convertToPixel(last.value);if(Number.isFinite(y)){ctx.strokeStyle=fg(last);ctx.lineWidth=d.width;ctx.setLineDash([2,3]);ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(bounding.width,y);ctx.stroke();ctx.setLineDash([])}}
    continue
   }
   if(d.kind==='background'){for(const shade of d.shades){const i=indices.get(shade.timestamp);if(i===undefined||i<visibleRange.from||i>visibleRange.to)continue;const x=xAxis.convertToPixel(i),a=xAxis.convertToPixel(i-1),b=xAxis.convertToPixel(i+1);if(![x,a,b].every(Number.isFinite))continue;ctx.fillStyle=shade.color;ctx.fillRect((a+x)/2,0,(b-a)/2,bounding.height)}continue}
   if(d.kind==='price-series'){
    for(const r of d.bars){
     const i=indices.get(r.timestamp);if(i===undefined||i<visibleRange.from||i>visibleRange.to)continue
     const x=xAxis.convertToPixel(i),o=yAxis.convertToPixel(r.open),h=yAxis.convertToPixel(r.high),l=yAxis.convertToPixel(r.low),c=yAxis.convertToPixel(r.close),next=xAxis.convertToPixel(i+1)
     if(![x,o,h,l,c,next].every(Number.isFinite))continue
     const w=Math.max(1,Math.min(40,Math.abs(next-x)*.65))
     ctx.lineWidth=1;ctx.setLineDash([]);ctx.strokeStyle=d.style==='candle'?r.wickColor:r.color;ctx.beginPath();ctx.moveTo(x,h);ctx.lineTo(x,l)
     if(d.style==='ohlc'){ctx.moveTo(x-w/2,o);ctx.lineTo(x,o);ctx.moveTo(x,c);ctx.lineTo(x+w/2,c)}
     ctx.stroke()
     if(d.style==='candle'){ctx.fillStyle=r.color;ctx.fillRect(x-w/2,Math.min(o,c),w,Math.max(1,Math.abs(c-o)));ctx.strokeStyle=r.borderColor;ctx.strokeRect(x-w/2,Math.min(o,c),w,Math.max(1,Math.abs(c-o)))}
    }
    continue
   }
   if(d.kind==='arrow'){
    const i=indices.get(d.timestamp);if(i===undefined||i<visibleRange.from||i>visibleRange.to)continue
    const row=kLineDataList[i],x=xAxis.convertToPixel(i),tip=yAxis.convertToPixel(d.up?row.low:row.high)+(d.up?3:-3),tail=tip+(d.up?d.height:-d.height),head=Math.min(6,d.height/2)
    if(![x,tip,tail].every(Number.isFinite))continue
    ctx.fillStyle=d.color;ctx.strokeStyle=d.color;ctx.lineWidth=1;ctx.setLineDash([]);ctx.beginPath();ctx.moveTo(x,tail);ctx.lineTo(x,tip);ctx.stroke()
    ctx.beginPath();ctx.moveTo(x,tip);ctx.lineTo(x-head/2,tip+(d.up?head:-head));ctx.lineTo(x+head/2,tip+(d.up?head:-head));ctx.closePath();ctx.fill();continue
   }
   if(d.kind==='shape'){
    const i=indices.get(d.timestamp);if(i===undefined||i<visibleRange.from||i>visibleRange.to)continue
    const x=xAxis.convertToPixel(i),row=kLineDataList[i],font=d.fontSize??12,y=d.location==='top'?font:d.location==='bottom'?bounding.height-font:d.location==='abovebar'?yAxis.convertToPixel(row.high)-font:d.location==='belowbar'?yAxis.convertToPixel(row.low)+font:yAxis.convertToPixel(d.value)
    if(![x,y].every(Number.isFinite))continue
    ctx.font=font+'px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=d.color;ctx.fillText(d.glyph,x,y)
    if(d.text){ctx.fillStyle=d.textColor;ctx.fillText(d.text,x,y+(d.location==='belowbar'||d.location==='bottom'?-1:1)*(font+2))}
    continue
   }
   if(d.kind==='marker'){const i=indices.get(d.timestamp);if(i===undefined||i<visibleRange.from||i>visibleRange.to)continue;const x=xAxis.convertToPixel(i);if(!Number.isFinite(x))continue;ctx.font=(d.fontSize??12)+'px sans-serif';ctx.textAlign='center';ctx.textBaseline=d.location==='top'?'top':'bottom';ctx.fillStyle=d.textColor;ctx.fillText(d.text,x,d.location==='top'?4:bounding.height-4);continue}
   if(d.kind==='table'){
    const widths=Array(d.cols).fill(0),heights=Array(d.rows).fill(0)
    const mergeOf=c=>d.merges.find(m=>c.col>=m.col&&c.col<=m.endCol&&c.row>=m.row&&c.row<=m.endRow)
    const demands=[]
    for(const c of d.cells){
     const m=mergeOf(c);if(m&&(c.col!==m.col||c.row!==m.row))continue
     const font=c.fontSize??12;ctx.font=tableFont(c)
     const width=c.width>0?bounding.width*c.width/100:ctx.measureText(c.text).width+8
     const height=c.height>0?bounding.height*c.height/100:font+8
     demands.push({c,m,width,height})
     if(!m||m.endCol===m.col)widths[c.col]=Math.max(widths[c.col],width)
     if(!m||m.endRow===m.row)heights[c.row]=Math.max(heights[c.row],height)
    }
    const span=(a,lo,hi)=>a.slice(lo,hi+1).reduce((n,x)=>n+x,0)
    for(const {c,m,width,height} of demands)if(m){
     for(const [a,lo,hi,need] of [[widths,c.col,m.endCol,width],[heights,c.row,m.endRow,height]]){
      const extra=Math.max(0,need-span(a,lo,hi))/(hi-lo+1);for(let j=lo;j<=hi;j++)a[j]+=extra
     }
    }
    const w=span(widths,0,d.cols-1),h=span(heights,0,d.rows-1)
    const x=d.position.endsWith('left')?4:d.position.endsWith('right')?bounding.width-w-4:(bounding.width-w)/2
    const y=d.position.startsWith('top')?4:d.position.startsWith('bottom')?bounding.height-h-4:(bounding.height-h)/2
    ctx.font='12px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle'
    for(const c of d.cells){
     const m=d.merges.find(m=>c.col>=m.col&&c.col<=m.endCol&&c.row>=m.row&&c.row<=m.endRow)
     if(m&&(c.col!==m.col||c.row!==m.row))continue
     const cw=span(widths,c.col,m?.endCol??c.col),ch=span(heights,c.row,m?.endRow??c.row),cx=x+span(widths,0,c.col-1),cy=y+span(heights,0,c.row-1)
     regions.push({x:cx,y:cy,w:cw,h:ch,tooltip:c.tooltip??""})
     ctx.fillStyle=c.background;ctx.fillRect(cx,cy,cw,ch);ctx.strokeStyle=d.borderColor??'#787B86';ctx.lineWidth=d.borderWidth??1;ctx.setLineDash([]);if(ctx.lineWidth>0&&d.borderWidth!==0)ctx.strokeRect(cx,cy,cw,ch)
     ctx.font=tableFont(c);ctx.textAlign=c.textHAlign??'center';ctx.textBaseline=c.textVAlign==='top'?'top':c.textVAlign==='bottom'?'bottom':'middle';ctx.fillStyle=c.color;ctx.save();ctx.beginPath();ctx.rect(cx,cy,cw,ch);ctx.clip();ctx.fillText(c.text,c.textHAlign==='left'?cx+3:c.textHAlign==='right'?cx+cw-3:cx+cw/2,c.textVAlign==='top'?cy+2:c.textVAlign==='bottom'?cy+ch-2:cy+ch/2);ctx.restore()
    }
    if(d.frameWidth>0){ctx.strokeStyle=d.frameColor;ctx.lineWidth=d.frameWidth;ctx.strokeRect(x,y,w,h)}
    continue
   }
   const base=indices.get(d.anchor)
   if(base===undefined&&d.xloc!=='bar_time')continue
   const xIndex=x=>d.xloc==='bar_time'?indices.get(x):base+x
   if(d.kind==='linefill'&&d.spans){
    const lines=d.spans.map(s=>({extend:s.extend,points:[point(xIndex(s.coords[0]),s.coords[1]),point(xIndex(s.coords[2]),s.coords[3])]}))
    if(lines.some(l=>!l.points.every(valid)))continue
    ctx.fillStyle=d.background
    for(const poly of linefillPolygons(lines[0],lines[1],bounding.width)){ctx.beginPath();polylinePath(ctx,poly,true,false);ctx.fill()}
    continue
   }
   if(d.kind==='polyline'||d.kind==='linefill'){
    const points=[];for(let k=0;k<d.coords.length;k+=2){const i=xIndex(d.coords[k]);if(i===undefined)break;points.push(point(i,d.coords[k+1]))}
    if(points.length!==d.coords.length/2||!points.every(valid))continue
    ctx.beginPath();polylinePath(ctx,points,d.closed,d.curved)
    if(d.background){ctx.fillStyle=d.background;ctx.fill()}
    if(d.kind==='polyline'){ctx.strokeStyle=d.color;ctx.lineWidth=d.width;ctx.setLineDash(d.dash??[]);ctx.stroke()}continue
   }
   const first=xIndex(d.coords[0]);if(first===undefined)continue
   const p=point(first,d.coords[1])
   if(!valid(p))continue
   ctx.strokeStyle=d.color??'transparent';ctx.fillStyle=d.color??'transparent';ctx.lineWidth=d.width;ctx.setLineDash(d.dash??[])
   if(d.kind==='label'){
    const font=d.fontSize??12;ctx.font=font+'px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle'
    const w=Math.min(200,ctx.measureText(d.text).width+12),h=font+8,style=d.labelStyle??'label_down'
    const x=style==='label_left'?p.x+5:style==='label_right'?p.x-w-5:p.x-w/2,y=style==='label_up'?p.y+5:style==='label_down'?p.y-h-5:p.y-h/2
    if(style!=='none'){
     ctx.fillRect(x,y,w,h)
     const tip=style==='label_left'?[[x,p.y-4],[x,p.y+4]]:style==='label_right'?[[x+w,p.y-4],[x+w,p.y+4]]:style==='label_up'?[[p.x-4,y],[p.x+4,y]]:[[p.x-4,y+h],[p.x+4,y+h]]
     ctx.beginPath();ctx.moveTo(...tip[0]);ctx.lineTo(...tip[1]);ctx.lineTo(p.x,p.y);ctx.closePath();ctx.fill()
    }
    ctx.fillStyle=d.textColor??'transparent';ctx.fillText(d.text,x+w/2,y+h/2,Math.max(1,w-8));continue
   }
   const second=xIndex(d.coords[2]);if(second===undefined)continue
   const q=point(second,d.coords[3]);if(!valid(q))continue
   if(d.kind==='line'){const [l,r]=p.x<=q.x?[p,q]:[q,p],slope=(r.y-l.y)/(r.x-l.x);const a=['left','both'].includes(d.extend)&&Number.isFinite(slope)?{x:0,y:l.y-l.x*slope}:l,b=['right','both'].includes(d.extend)&&Number.isFinite(slope)?{x:bounding.width,y:r.y+(bounding.width-r.x)*slope}:r;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()}
   else if(d.kind==='box'){const x=Math.min(p.x,q.x),y=Math.min(p.y,q.y),w=Math.abs(p.x-q.x),h=Math.abs(p.y-q.y);ctx.fillStyle=d.background??'transparent';ctx.fillRect(x,y,w,h);ctx.strokeRect(x,y,w,h);if(d.text&&w>4&&h>4){ctx.font=(d.fontSize??12)+'px sans-serif';ctx.fillStyle=d.textColor??'#000000';ctx.textAlign=d.textHAlign??'center';ctx.textBaseline=d.textVAlign==='top'?'top':d.textVAlign==='bottom'?'bottom':'middle';ctx.fillText(d.text,d.textHAlign==='left'?x+2:d.textHAlign==='right'?x+w-2:x+w/2,d.textVAlign==='top'?y+2:d.textVAlign==='bottom'?y+h-2:y+h/2,w-4)}}
  }
 }finally{ctx.restore()}
 return false // keep native numeric lines visible
}
