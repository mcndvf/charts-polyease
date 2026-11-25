import {t as uiText,tr as uiFormat} from "./i18n/runtime.mjs"
// Independent technical drawing conventions. Coordinates are screen geometry
// except labels/price levels that explicitly use the raw anchor prices.
// Names refer to analytical tool classes, not proprietary source or parity.
const tools={
 PE_InfoLine:[uiText('信息线'),2,'trend'],PE_TrendAngle:[uiText('趋势角度（屏幕角）'),2,'trend'],PE_Crossline:[uiText('十字线标记'),1,'trend'],
 PE_Regression:[uiText('线性回归通道'),2,'trend'],PE_FlatChannel:[uiText('水平顶底通道'),3,'trend'],PE_Disjoint:[uiText('非平行通道'),4,'trend'],
 PE_Pitchfork:[uiText('安德鲁斯干草叉'),3,'trend'],PE_InsideFork:[uiText('内侧干草叉'),3,'trend'],PE_Schiff:[uiText('Schiff 干草叉'),3,'trend'],PE_ModSchiff:[uiText('修正 Schiff 干草叉'),3,'trend'],
 PE_FibChannel:[uiText('斐波那契通道'),3,'fib'],PE_FibTime:[uiText('斐波那契时间区间'),2,'fib'],PE_FibFan:[uiText('斐波那契速度扇'),2,'fib'],PE_FibTrendTime:[uiText('趋势斐波那契时间'),3,'fib'],PE_FibCircles:[uiText('斐波那契圆'),2,'fib'],PE_FibSpiral:[uiText('斐波那契螺旋'),2,'fib'],PE_FibArcs:[uiText('斐波那契速度弧'),2,'fib'],PE_FibWedge:[uiText('斐波那契楔形'),3,'fib'],PE_Pitchfan:[uiText('干草叉扇'),3,'fib'],
 PE_GannBox:[uiText('江恩箱'),2,'fib'],PE_GannSquareFixed:[uiText('江恩固定正方形（屏幕比例）'),2,'fib'],PE_GannSquare:[uiText('江恩正方形'),2,'fib'],PE_GannFan:[uiText('江恩扇（锚点比例）'),2,'fib'],
 PE_XABCD:[uiText('XABCD 形态'),5,'pattern'],PE_Cypher:[uiText('Cypher 形态'),5,'pattern'],PE_HeadShoulders:[uiText('头肩形态'),5,'pattern'],PE_ABCD:[uiText('ABCD 形态'),4,'pattern'],PE_TrianglePattern:[uiText('三角形态'),4,'pattern'],PE_ThreeDrives:[uiText('三推进形态'),7,'pattern'],
 PE_ElliottImpulse:[uiText('艾略特推动浪'),6,'pattern'],PE_ElliottCorrective:[uiText('艾略特调整浪'),4,'pattern'],PE_ElliottTriangle:[uiText('艾略特三角调整浪'),6,'pattern'],PE_ElliottDouble:[uiText('艾略特双重调整浪'),4,'pattern'],PE_ElliottTriple:[uiText('艾略特三重调整浪'),6,'pattern'],
 PE_Cyclic:[uiText('周期线'),2,'pattern'],PE_TimeCycles:[uiText('时间周期弧'),2,'pattern'],PE_Sine:[uiText('正弦线'),3,'pattern'],
 PE_Forecast:[uiText('价格预测标注'),2,'measure'],PE_BarsPattern:[uiText('历史柱形投影'),3,'measure'],PE_Ghost:[uiText('虚拟路径标注'),5,'measure'],PE_Sector:[uiText('扇形'),3,'measure'],PE_AnchoredVWAP:[uiText('锚定 VWAP（实际逐笔）'),1,'measure'],PE_AnchoredProfile:[uiText('锚定成交量轮廓（逐笔）'),1,'measure'],
 PE_RotatedRect:[uiText('旋转矩形'),3,'shape'],PE_Path:[uiText('路径（自由点）'),2,'shape'],PE_Circle:[uiText('圆'),2,'shape'],PE_Polyline:[uiText('多段线（自由点）'),2,'shape'],PE_Arc:[uiText('圆弧'),3,'shape'],PE_Curve:[uiText('贝塞尔曲线'),3,'shape'],PE_DoubleCurve:[uiText('双贝塞尔曲线'),5,'shape'],PE_Brush:[uiText('画笔'),2,'shape'],PE_Highlighter:[uiText('高亮笔'),2,'shape'],PE_Arrow:[uiText('箭头'),2,'shape'],PE_ArrowMarker:[uiText('箭头标记'),2,'shape'],PE_ArrowUp:[uiText('向上箭头'),1,'shape'],PE_ArrowDown:[uiText('向下箭头'),1,'shape'],
 PE_Note:[uiText('注释'),2,'annotation'],PE_PriceNote:[uiText('价格注释'),2,'annotation'],PE_Pin:[uiText('图钉'),1,'annotation'],PE_Callout:[uiText('标注框'),2,'annotation'],PE_Comment:[uiText('评论'),2,'annotation'],PE_Signpost:[uiText('路标'),2,'annotation'],PE_Table:[uiText('文字表格（分号分行）'),2,'annotation'],PE_Icon:[uiText('图标文字'),1,'annotation']
}
export const TECHNICAL_DRAWINGS=Object.freeze(Object.fromEntries(Object.entries(tools).map(([name,[label]])=>[name,label])))
export const technicalSteps=name=>tools[name]?.[1]
export const drawingGroup=name=>['simpleAnnotation','simpleTag'].includes(name)?'annotation':tools[name]?.[2]
export const textDrawing=name=>tools[name]?.[2]==='annotation'
export const freeDrawing=name=>['PE_Brush','PE_Highlighter','PE_Path','PE_Polyline'].includes(name)
export const tradeDrawing=name=>['PE_VolumeProfile','PE_AnchoredProfile','PE_AnchoredVWAP'].includes(name)
const defaultRatios=[0,.236,.382,.5,.618,.786,1,1.618,2.618]
const fibRatioNames=new Set(['PE_FibChannel','PE_FibFan','PE_FibCircles','PE_FibArcs','PE_FibWedge','PE_FibExtension'])
export function drawingParameterKind(name){return fibRatioNames.has(name)?'ratios':name==='PE_Regression'?'sigma':['PE_VolumeProfile','PE_AnchoredProfile'].includes(name)?'valueArea':null}
export function validDrawingParameters(name,params){
 if(!params||typeof params!=='object'||Array.isArray(params))return false
 const kind=drawingParameterKind(name)
 if(!kind||Object.keys(params).length!==1||!Object.hasOwn(params,kind))return false
 const v=params[kind]
 return kind==='ratios'?Array.isArray(v)&&v.length>=1&&v.length<=20&&v.every(x=>Number.isFinite(x)&&x>=0&&x<=100)&&new Set(v).size===v.length:kind==='sigma'?Number.isFinite(v)&&v>0&&v<=20:Number.isFinite(v)&&v>0&&v<=100
}
export function defaultDrawingParameter(name){const k=drawingParameterKind(name);return k==='ratios'?name==='PE_FibExtension'?[0,.618,1,1.272,1.618,2,2.618]:[...defaultRatios]:k==='sigma'?2:k==='valueArea'?70:null}

const fmt=v=>Number.isFinite(v)?Number(v.toPrecision(7)).toString():'—'
const P=(x,y)=>({x,y}),L=(coordinates,styles)=>({type:'line',attrs:{coordinates},...(styles?{styles}:{})}),T=(x,y,text)=>({type:'text',attrs:{x,y,text,align:'left',baseline:'bottom'},ignoreEvent:true})
const add=(a,b)=>P(a.x+b.x,a.y+b.y),sub=(a,b)=>P(a.x-b.x,a.y-b.y),mul=(a,k)=>P(a.x*k,a.y*k),mid=(a,b)=>mul(add(a,b),.5)
const box=(a,b)=>[a,P(b.x,a.y),b,P(a.x,b.y),a]
const curve=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n))
const length=a=>Math.hypot(a.x,a.y)
const bez=(a,b,c)=>curve(40,t=>add(add(mul(a,(1-t)**2),mul(b,2*t*(1-t))),mul(c,t*t)))
function ray(a,d,bounds){
 if(length(d)<1e-9)return [a,a]
 const t=Math.max(1,(bounds.width+bounds.height+Math.abs(a.x)+Math.abs(a.y))/length(d)*2)
 return [a,add(a,mul(d,t))]
}
function arrow(a,b,styles){
 const d=sub(a,b),n=length(d);if(n===0)return [L([a,b],styles)]
 const unit=mul(d,Math.min(14,n*.4)/n),perp=P(-unit.y*.48,unit.x*.48)
 return [L([a,b],styles),L([add(add(b,unit),perp),b,sub(add(b,unit),perp)],styles)]
}
export function linearRegression(rows){
 if(rows.length<2)return null
 const n=rows.length,x=(n-1)/2,y=rows.reduce((s,v)=>s+v,0)/n
 const slope=rows.reduce((s,v,i)=>s+(i-x)*(v-y),0)/rows.reduce((s,v,i)=>s+(i-x)**2,0)
 const intercept=y-slope*x,sigma=Math.sqrt(rows.reduce((s,v,i)=>s+(v-intercept-slope*i)**2,0)/n)
 return {slope,intercept,sigma}
}
export function technicalFigures(name,coords,points,bounds,ctx={}){
 const [a,b,c,d]=coords,[p,q,r]=points,W=bounds.width,H=bounds.height
 if(!a)return []
 const label=ctx.label??'',ratios=ctx.parameters?.ratios??defaultRatios
 if(name==='PE_Crossline')return [L([P(0,a.y),P(W,a.y)]),L([P(a.x,0),P(a.x,H)])]
 if(name==='PE_Pin'||name==='PE_Icon')return [L([a,P(a.x,a.y-18)]),T(a.x+4,a.y-14,label||(name==='PE_Pin'?'●':'★'))]
 if(name==='PE_ArrowUp'||name==='PE_ArrowDown')return arrow(P(a.x,a.y+(name==='PE_ArrowUp'?18:-18)),a)
 if(name==='PE_AnchoredVWAP'){
  if(!Number.isSafeInteger(p?.timestamp)||!ctx.yAxis||!ctx.xAxis||!ctx.rows?.length)return []
  let v=0,pv=0,i=0;const coords=[]
  // Trades only. Map a trade to its containing real observed candle, never
  // use synthetic OHLC or estimated turnover as exact VWAP.
  const rows=ctx.rows,ts=ctx.trades??[]
  let j=0;while(j<ts.length&&ts[j].time<p.timestamp)j++
  for(;i<rows.length;i++){
   const row=rows[i],end=row.closeTime??row.timestamp+(ctx.interval??0)-1
   if(row.timestamp<p.timestamp)continue
   while(j<ts.length&&ts[j].time<row.timestamp)j++
   const before=v
   while(j<ts.length&&ts[j].time<=end){const t=ts[j++];v+=t.size;pv+=t.size*t.price}
   if(v>before)coords.push(P(ctx.xAxis.convertToPixel(i),ctx.yAxis.convertToPixel(pv/v)))
   else if(coords.length&&coords.at(-1)!==null)coords.push(null)
  }
  const segments=[];let seg=[]
  for(const pt of coords){if(pt)seg.push(pt);else if(seg.length){segments.push(seg);seg=[]}}
  if(seg.length)segments.push(seg)
  return [...segments.filter(s=>s.length>1).map(s=>L(s)),T(a.x+4,18,v?uiText('逐笔锚定 VWAP ')+fmt(pv/v)+uiText(' · 观察量 ')+fmt(v):uiText('无观察成交；不估算'))]
 }
 if(!b)return []
 const delta=sub(b,a)
 if(name==='PE_InfoLine'||name==='PE_TrendAngle'||name==='PE_Forecast'){
  const change=q?.value-p?.value,pct=p?.value?100*change/p.value:NaN,dt=q?.timestamp-p?.timestamp
  return [...(name==='PE_Forecast'?arrow(a,b):[L([a,b])]),T(b.x,b.y,name==='PE_TrendAngle'?uiText('屏幕角 ')+fmt(Math.atan2(-delta.y,delta.x)*180/Math.PI)+'°':'Δ '+fmt(change)+' ('+fmt(pct)+'%) · '+fmt(dt/3600000)+'h')]
 }
 if(name==='PE_Regression'){
  const selected=(ctx.rows??[]).filter(x=>x.timestamp>=Math.min(p?.timestamp,q?.timestamp)&&x.timestamp<=Math.max(p?.timestamp,q?.timestamp)),f=linearRegression(selected.map(x=>x.close))
  if(!f||!ctx.yAxis)return [T(a.x,a.y,uiText('至少2根真实蜡烛'))]
  const [left,right]=[a,b].sort((x,y)=>x.x-y.x),out=[]
  const sigma=ctx.parameters?.sigma??2
  for(const k of [-sigma,0,sigma])out.push(L([P(left.x,ctx.yAxis.convertToPixel(f.intercept+k*f.sigma)),P(right.x,ctx.yAxis.convertToPixel(f.intercept+f.slope*(selected.length-1)+k*f.sigma))]))
  return [...out,T(left.x,left.y,'OLS ±'+sigma+'σ · '+selected.length+uiText('根'))]
 }
 if(name==='PE_FlatChannel')return c?[L([P(a.x,a.y),P(b.x,a.y)]),L([P(a.x,c.y),P(b.x,c.y)]),L([P(a.x,(a.y+c.y)/2),P(b.x,(a.y+c.y)/2)])]:[L([a,b])]
 if(name==='PE_Disjoint')return c?[L([a,b]),L(d?[c,d]:[c,add(c,delta)])]:[L([a,b])]
 if(['PE_Pitchfork','PE_InsideFork','PE_Schiff','PE_ModSchiff','PE_Pitchfan'].includes(name)){
  if(!c)return [L([a,b])]
  const center=mid(b,c),origin=name==='PE_InsideFork'?mid(a,b):name==='PE_Schiff'?P(a.x,(a.y+b.y)/2):name==='PE_ModSchiff'?mid(a,b):a
  const vector=sub(center,origin)
  return [L([b,c]),L(ray(origin,vector,bounds)),L(ray(b,name==='PE_Pitchfan'?sub(b,origin):vector,bounds)),L(ray(c,name==='PE_Pitchfan'?sub(c,origin):vector,bounds))]
 }
 if(name==='PE_FibChannel'){
  if(!c)return [L([a,b])]
  const dx=delta.x,dy=delta.y,n=dx*dx+dy*dy
  if(!n)return []
  const offset=sub(sub(c,a),mul(delta,(sub(c,a).x*dx+sub(c,a).y*dy)/n))
  return ratios.flatMap(k=>{const start=add(a,mul(offset,k));return [L(ray(start,delta,bounds)),T(start.x,start.y,fmt(k))]})
 }
 if(name==='PE_FibTime'||name==='PE_FibTrendTime'||name==='PE_Cyclic'||name==='PE_TimeCycles'){
  const start=name==='PE_FibTrendTime'?(c??b).x:a.x,dx=delta.x
  if(Math.abs(dx)<1)return []
  const levels=name==='PE_Cyclic'||name==='PE_TimeCycles'?Array.from({length:16},(_,i)=>i):[0,1,2,3,5,8,13,21,34,55]
  return levels.filter(k=>Math.abs(start+dx*k)<W*3).flatMap(k=>{
   const x=start+dx*k
   if(name==='PE_TimeCycles')return [L(curve(32,t=>P(x+dx*t,a.y-Math.abs(dx)/2*Math.sin(Math.PI*t))))]
   return [L([P(x,0),P(x,H)]),T(x+2,14,fmt(k))]
  })
 }
 if(name==='PE_FibFan'||name==='PE_GannFan'){
  const levels=name==='PE_GannFan'?[.125,.25,1/3,.5,1,2,3,4,8]:ratios.filter(k=>k>0)
  return levels.map(k=>L(ray(a,P(delta.x,delta.y*k),bounds)))
 }
 if(name==='PE_FibCircles'||name==='PE_FibArcs'||name==='PE_FibSpiral'||name==='PE_Circle'){
  const radius=length(delta),angle=Math.atan2(delta.y,delta.x)
  if(name==='PE_FibSpiral')return [L(curve(160,t=>{const theta=angle+t*Math.PI*4,r=radius*Math.pow(1.618,(theta-angle)/(Math.PI/2)-8);return P(a.x+r*Math.cos(theta),a.y+r*Math.sin(theta))}))]
  const levels=name==='PE_Circle'?[1]:ratios.filter(k=>k>0)
  return levels.map(k=>L(curve(64,t=>{const theta=angle+(name==='PE_FibArcs'?Math.PI:2*Math.PI)*t;return P(a.x+radius*k*Math.cos(theta),a.y+radius*k*Math.sin(theta))})))
 }
 if(name==='PE_FibWedge'){
  if(!c)return [L([a,b])]
  const angle=Math.atan2(delta.y,delta.x),end=Math.atan2(c.y-a.y,c.x-a.x),radius=length(delta)
  return [L([a,b]),L([a,c]),...ratios.filter(k=>k>0).map(k=>L(curve(40,t=>P(a.x+radius*k*Math.cos(angle+(end-angle)*t),a.y+radius*k*Math.sin(angle+(end-angle)*t)))))]
 }
 if(name==='PE_GannBox'||name==='PE_GannSquare'||name==='PE_GannSquareFixed'){
  const end=name==='PE_GannSquareFixed'?P(b.x,a.y+Math.sign(delta.y||1)*Math.abs(delta.x)):b
  const out=[L(box(a,end)),L([a,end]),L([P(a.x,end.y),P(end.x,a.y)])]
  for(const k of [.125,.25,.375,.5,.625,.75,.875]){const x=a.x+(end.x-a.x)*k,y=a.y+(end.y-a.y)*k;out.push(L([P(x,a.y),P(x,end.y)]),L([P(a.x,y),P(end.x,y)]))}
  return out
 }
 const labels={PE_XABCD:'X A B C D',PE_Cypher:'X A B C D',PE_HeadShoulders:uiText('左肩 颈线 头 颈线 右肩'),PE_ABCD:'A B C D',PE_TrianglePattern:'A B C D',PE_ThreeDrives:'0 A 1 B 2 C 3',PE_ElliottImpulse:'0 1 2 3 4 5',PE_ElliottCorrective:'0 A B C',PE_ElliottTriangle:'0 A B C D E',PE_ElliottDouble:'0 W X Y',PE_ElliottTriple:'0 W X Y X Z'}
 if(labels[name]){
  const names=name==='PE_HeadShoulders'?uiText('左肩|颈线|头|颈线|右肩').split('|'):labels[name].split(' '),out=[L(coords)]
  if(name==='PE_HeadShoulders'&&d)out.push(L([b,d]))
  if(name==='PE_TrianglePattern'&&d)out.push(L([a,c]),L([b,d]))
  for(let i=0;i<coords.length;i++)out.push(T(coords[i].x+3,coords[i].y-4,names[i]??''))
  if(['PE_XABCD','PE_Cypher','PE_ABCD','PE_ThreeDrives'].includes(name))for(let i=2;i<points.length;i++){
   const denom=points[i-1].value-points[i-2].value,num=points[i].value-points[i-1].value
   if(denom)out.push(T(coords[i].x+3,coords[i].y+14,'|'+fmt(Math.abs(num/denom))+'|'))
  }
  return out
 }
 if(name==='PE_Sine'){
  if(!c||!delta.x)return [L([a,b])]
  return [L(curve(120,t=>P(a.x+(c.x-a.x)*t,a.y+delta.y*Math.sin((c.x-a.x)*t/delta.x*Math.PI/2))))]
 }
 if(name==='PE_Sector'){
  if(!c)return [L([a,b])]
  const r=length(delta),t0=Math.atan2(delta.y,delta.x),t1=Math.atan2(c.y-a.y,c.x-a.x)
  return [L([a,...curve(48,t=>P(a.x+r*Math.cos(t0+(t1-t0)*t),a.y+r*Math.sin(t0+(t1-t0)*t))),a])]
 }
 if(name==='PE_BarsPattern'){
  if(!c||!ctx.rows||!ctx.yAxis||!ctx.xAxis)return [L([a,b])]
  const source=ctx.rows.filter(x=>x.timestamp>=Math.min(p?.timestamp,q?.timestamp)&&x.timestamp<=Math.max(p?.timestamp,q?.timestamp))
  if(!source.length)return [T(c.x,c.y,uiText('无源柱'))]
  const first=source[0].open,base=r?.value,out=[],targetIndex=ctx.rows.findIndex(x=>x.timestamp===r?.timestamp)
  if(!Number.isFinite(base)||targetIndex<0)return [T(c.x,c.y,uiText('目标需真实柱锚点'))]
  for(let i=0;i<Math.min(500,source.length);i++){
   const bar=source[i],x=ctx.xAxis.convertToPixel(targetIndex+i),y=v=>ctx.yAxis.convertToPixel(base+v-first)
   out.push(L([P(x,y(bar.low)),P(x,y(bar.high))]),L(box(P(x-2,y(bar.open)),P(x+2,y(bar.close)))))
  }
  return [...out,T(c.x,c.y,uiText('历史形状投影（非行情）'))]
 }
 if(name==='PE_RotatedRect'){
  if(!c)return [L([a,b])]
  const n=length(delta);if(!n)return []
  const normal=P(-delta.y/n,delta.x/n),off=mul(normal,sub(c,b).x*normal.x+sub(c,b).y*normal.y)
  return [L([a,b,add(b,off),add(a,off),a])]
 }
 if(name==='PE_Arc'){
  if(!c)return [L([a,b])]
  // Circle through three anchors; choose the sweep that passes through b.
  const D=2*(a.x*(b.y-c.y)+b.x*(c.y-a.y)+c.x*(a.y-b.y))
  if(Math.abs(D)<1e-9)return [L([a,b,c])]
  const aa=a.x*a.x+a.y*a.y,bb=b.x*b.x+b.y*b.y,cc=c.x*c.x+c.y*c.y
  const o=P((aa*(b.y-c.y)+bb*(c.y-a.y)+cc*(a.y-b.y))/D,(aa*(c.x-b.x)+bb*(a.x-c.x)+cc*(b.x-a.x))/D)
  const rad=length(sub(a,o)),angle=v=>Math.atan2(v.y-o.y,v.x-o.x),mod=v=>(v+Math.PI*4)%(2*Math.PI)
  const s=angle(a),e=mod(angle(c)-s),m=mod(angle(b)-s),sweep=m<=e?e:e-2*Math.PI
  return [L(curve(64,t=>P(o.x+rad*Math.cos(s+sweep*t),o.y+rad*Math.sin(s+sweep*t))))]
 }
 if(name==='PE_Curve')return [L(c?bez(a,b,c):[a,b])]
 if(name==='PE_DoubleCurve')return [L(c?bez(a,b,c):[a,b]),...(coords[4]?[L(bez(c,d,coords[4]))]:d?[L([c,d])]:[])]
 if(name==='PE_Arrow'||name==='PE_ArrowMarker')return arrow(a,b,name==='PE_ArrowMarker'?{size:3}:undefined)
 if(['PE_Path','PE_Polyline','PE_Ghost','PE_Brush','PE_Highlighter'].includes(name))return [L(coords,name==='PE_Highlighter'?{size:8,color:(ctx.color??'#548bf5')+'66'}:undefined),...(name==='PE_Ghost'?[T(a.x,a.y,uiText('手工假设路径'))]:[])]
 if(textDrawing(name)){
  const text=name==='PE_PriceNote'?(label+' '+fmt(p?.value)):label
  if(name==='PE_Table'){
   const rows=text.split(';').slice(0,8).map(x=>x.split('|').slice(0,6)),cols=Math.max(...rows.map(x=>x.length)),w=Math.max(100,Math.abs(b.x-a.x)),h=Math.max(rows.length*18,Math.abs(b.y-a.y)),left=Math.min(a.x,b.x),top=Math.min(a.y,b.y)
   const out=[L(box(P(left,top),P(left+w,top+h)))]
   for(let j=1;j<cols;j++)out.push(L([P(left+w*j/cols,top),P(left+w*j/cols,top+h)]))
   rows.forEach((row,i)=>{if(i)out.push(L([P(left,top+h*i/rows.length),P(left+w,top+h*i/rows.length)]));row.forEach((v,j)=>out.push(T(left+w*j/cols+3,top+h*(i+.85)/rows.length,v)))})
   return out
  }
  return [L([a,b]),T(b.x+4,b.y,text||uiText('注释'))]
 }
 return []
}
