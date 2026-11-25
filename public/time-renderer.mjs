// Presentation only: original exchange OHLCV, axes, indicators and drawing anchors stay intact.
export const TIME_PRESENTATIONS=new Set(['markers','step','hlcarea','baseline','highlow','volumecandles','columns'])
export function paintTime({ctx,kLineDataList,visibleRange,bounding,barSpace,xAxis,yAxis,indicator}){
 const spec=indicator.extendData??{},type=spec.type,up=spec.up??'#26a69a',down=spec.down??'#ef5350',color=spec.line??'#548bf5'
 const from=Math.max(0,Math.floor(visibleRange.from)-1),to=Math.min(kLineDataList.length,Math.ceil(visibleRange.to)+1)
 const rows=kLineDataList.slice(from,to).map((r,i)=>({...r,x:xAxis.convertToPixel(from+i)})),y=v=>yAxis.convertToPixel(v)
 if(!rows.length)return true
 const width=Math.max(1,barSpace.bar??6),H=bounding.height
 const stroke=(points,c=color)=>{if(!points.length)return;ctx.beginPath();ctx.moveTo(...points[0]);for(const p of points.slice(1))ctx.lineTo(...p);ctx.strokeStyle=c;ctx.lineWidth=1.5;ctx.stroke()}
 const area=(a,b,c)=>{if(!a.length)return;ctx.beginPath();ctx.moveTo(...a[0]);for(const p of a.slice(1))ctx.lineTo(...p);for(const p of [...b].reverse())ctx.lineTo(...p);ctx.closePath();ctx.fillStyle=c;ctx.fill()}
 ctx.save()
 try{
  const close=rows.map(r=>[r.x,y(r.close)])
  if(type==='markers'||type==='step'){
   const pts=type==='step'?close.flatMap((p,i)=>i?[[p[0],close[i-1][1]],p]:[p]):close
   stroke(pts);if(type==='markers')for(const [x,cy] of close){ctx.beginPath();ctx.arc(x,cy,2,0,2*Math.PI);ctx.fillStyle=color;ctx.fill()}
  }else if(type==='hlcarea'){
   const hi=rows.map(r=>[r.x,y(r.high)]),lo=rows.map(r=>[r.x,y(r.low)])
   area(hi,close,up+'33');area(close,lo,down+'33');stroke(hi,up);stroke(lo,down);stroke(close)
  }else if(type==='baseline'){
   const base=Number.isFinite(spec.baselinePrice)?y(spec.baselinePrice):H*(100-(spec.baselinePosition??50))/100
   for(let i=1;i<close.length;i++){
    const a=close[i-1],b=close[i],segments=(a[1]-base)*(b[1]-base)<0?[a,[a[0]+(b[0]-a[0])*(base-a[1])/(b[1]-a[1]),base],b]:[a,b]
    for(let j=1;j<segments.length;j++){const p=segments[j-1],q=segments[j],c=((p[1]+q[1])/2<=base)!==!!spec.reverse?up:down;area([p,q],[[p[0],base],[q[0],base]],c+'33');stroke([p,q],c)}
   }
   stroke([[0,base],[bounding.width,base]],color)
  }else{
   const max=Math.max(0,...rows.map(r=>r.volume??0))
   for(let i=0;i<rows.length;i++){
    const r=rows[i],prev=kLineDataList[from+i-1],c=r.close>=(type==='columns'?(prev?.close??r.open):r.open)?up:down
    ctx.fillStyle=c
    if(type==='columns'){const cy=y(r.close);ctx.fillRect(r.x-width*.4,Math.min(cy,H),width*.8,Math.max(1,Math.abs(H-cy)));continue}
    const w=type==='volumecandles'?Math.max(1,width*.9*(max?(r.volume??0)/max:0)):width*.65
    const hi=y(r.high),lo=y(r.low)
    if(type==='highlow'){ctx.strokeStyle=c;ctx.strokeRect(r.x-w/2,Math.min(hi,lo),w,Math.max(1,Math.abs(lo-hi)));continue}
    stroke([[r.x,hi],[r.x,lo]],c);const o=y(r.open),cl=y(r.close);ctx.fillRect(r.x-w/2,Math.min(o,cl),w,Math.max(1,Math.abs(cl-o)))
   }
  }
 }finally{ctx.restore()}
 return true
}
export function registerTimePresentation(k){
 k.registerIndicator({name:'PE_TIME_PRESENTATION',shortName:'',series:'price',figures:[],calc:()=>[],draw:paintTime,createTooltipDataSource:()=>({name:'',calcParamsText:'',values:[]})})
}
