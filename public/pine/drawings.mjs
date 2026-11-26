// Render only validated worker drawing records. Coordinates are actual chart
// indices relative to the dataset's first timestamp, never fabricated bars.
export function drawPineVisuals({ctx,kLineDataList,indicator,visibleRange,bounding,xAxis,yAxis}){
 const data=indicator.extendData
 if(!data||Array.isArray(data))return false
 const {plots=[],drawings=[],fills=[]}=data
 const indices=new Map(kLineDataList.map((r,i)=>[r.timestamp,i]))
 const point=(index,value)=>({x:xAxis.convertToPixel(index),y:yAxis.convertToPixel(value)})
 const valid=p=>Number.isFinite(p.x)&&Number.isFinite(p.y)
 ctx.save()
 try{
  ctx.beginPath();ctx.rect(0,0,bounding.width,bounding.height);ctx.clip()
  for(const f of fills){
   const a=new Map((plots[f.a]?.points??[]).map(p=>[p.timestamp,p.value])),b=new Map((plots[f.b]?.points??[]).map(p=>[p.timestamp,p.value]))
   let previous=null
   ctx.fillStyle=f.color
   for(let i=Math.max(0,visibleRange.from-1);i<Math.min(kLineDataList.length,visibleRange.to+1);i++){
    const t=kLineDataList[i].timestamp,v=a.get(t),w=b.get(t)
    if(!Number.isFinite(v)||!Number.isFinite(w)){previous=null;continue}
    const p=point(i,v),q=point(i,w)
    if(!valid(p)||!valid(q)){previous=null;continue}
    if(previous){
     const [u,z]=previous;ctx.beginPath();ctx.moveTo(u.x,u.y);ctx.lineTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.lineTo(z.x,z.y);ctx.closePath();ctx.fill()
    }
    previous=[p,q]
   }
  }
  for(const d of drawings){
   if(d.kind==='table'){
    const width=Math.min(100,Math.floor(bounding.width/d.cols)),height=23,w=width*d.cols,h=height*d.rows
    const x=d.position.endsWith('left')?4:d.position.endsWith('right')?bounding.width-w-4:(bounding.width-w)/2
    const y=d.position.startsWith('top')?4:d.position.startsWith('bottom')?bounding.height-h-4:(bounding.height-h)/2
    ctx.font='12px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle'
    for(const c of d.cells){
     const m=d.merges.find(m=>c.col>=m.col&&c.col<=m.endCol&&c.row>=m.row&&c.row<=m.endRow)
     if(m&&(c.col!==m.col||c.row!==m.row))continue
     const cw=width*(m?m.endCol-m.col+1:1),ch=height*(m?m.endRow-m.row+1:1),cx=x+c.col*width,cy=y+c.row*height
     ctx.fillStyle=c.background;ctx.fillRect(cx,cy,cw,ch);ctx.strokeStyle='#787B86';ctx.lineWidth=1;ctx.setLineDash([]);ctx.strokeRect(cx,cy,cw,ch)
     ctx.fillStyle=c.color;ctx.fillText(c.text,cx+cw/2,cy+ch/2,Math.max(1,cw-6))
    }
    continue
   }
   const base=indices.get(d.anchor)
   if(base===undefined&&d.xloc!=='bar_time')continue
   const xIndex=x=>d.xloc==='bar_time'?indices.get(x):base+x
   const first=xIndex(d.coords[0]);if(first===undefined)continue
   const p=point(first,d.coords[1])
   if(!valid(p))continue
   ctx.strokeStyle=d.color??'transparent';ctx.fillStyle=d.color??'transparent';ctx.lineWidth=d.width;ctx.setLineDash(d.dash??[])
   if(d.kind==='label'){
    ctx.font='12px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle'
    const w=Math.min(200,ctx.measureText(d.text).width+12),h=20
    ctx.fillRect(p.x-w/2,p.y-h-5,w,h)
    ctx.beginPath();ctx.moveTo(p.x-4,p.y-5);ctx.lineTo(p.x+4,p.y-5);ctx.lineTo(p.x,p.y);ctx.closePath();ctx.fill()
    ctx.fillStyle=d.textColor??'transparent';ctx.fillText(d.text,p.x,p.y-h/2-5,Math.max(1,w-8));continue
   }
   const second=xIndex(d.coords[2]);if(second===undefined)continue
   const q=point(second,d.coords[3]);if(!valid(q))continue
   if(d.kind==='line'){const [l,r]=p.x<=q.x?[p,q]:[q,p],slope=(r.y-l.y)/(r.x-l.x);const a=['left','both'].includes(d.extend)&&Number.isFinite(slope)?{x:0,y:l.y-l.x*slope}:l,b=['right','both'].includes(d.extend)&&Number.isFinite(slope)?{x:bounding.width,y:r.y+(bounding.width-r.x)*slope}:r;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()}
   else if(d.kind==='box'){const x=Math.min(p.x,q.x),y=Math.min(p.y,q.y),w=Math.abs(p.x-q.x),h=Math.abs(p.y-q.y);ctx.fillStyle=d.background??'transparent';ctx.fillRect(x,y,w,h);ctx.strokeRect(x,y,w,h)}
  }
 }finally{ctx.restore()}
 return false // keep native numeric lines visible
}
