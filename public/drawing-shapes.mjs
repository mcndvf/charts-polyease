import {chartPalette} from './chart-palette.mjs'
import {t as uiText,tr as uiFormat} from "./i18n/runtime.mjs"
import {TECHNICAL_DRAWINGS,technicalSteps,technicalFigures} from './drawing-catalog.mjs'
import {fixedRangeVolumeProfile} from './supercharts-trades.mjs'
// Geometry and measurements in real chart coordinates; position plans are
// annotations only and never route orders.
export const EXTRA_DRAWINGS=Object.freeze({
 PE_Rectangle:uiText('矩形'),PE_Ellipse:uiText('椭圆'),PE_Triangle:uiText('三角形'),
 PE_PriceRange:uiText('价格测量'),PE_TimeRange:uiText('时间测量'),PE_DatePriceRange:uiText('时间/价格测量'),
 PE_LongPlan:uiText('多头交易计划'),PE_ShortPlan:uiText('空头交易计划'),PE_FibExtension:uiText('斐波那契扩展'),PE_VolumeProfile:uiText('固定范围成交量轮廓（逐笔）'),...TECHNICAL_DRAWINGS
})
export const extraSteps=name=>technicalSteps(name)??(['PE_Triangle','PE_LongPlan','PE_ShortPlan','PE_FibExtension'].includes(name)?3:2)
const fmt=x=>Number.isFinite(x)?Number(x.toPrecision(8)).toString():'—'
const L=(points,styles)=>({type:'line',attrs:{coordinates:points},...(styles?{styles}:{})})
const T=(x,y,text)=>({type:'text',attrs:{x,y,text,align:'left',baseline:'bottom'},ignoreEvent:true})
const rect=(a,b)=>[a,{x:b.x,y:a.y},b,{x:a.x,y:b.y},a]
export function positionPlan(name,entry,stop,target){
 const sign=name==='PE_LongPlan'?1:-1,risk=sign*(entry-stop),reward=sign*(target-entry)
 return risk>0&&reward>0?{risk,reward,ratio:reward/risk}:null
}
export function shapeFigures(name,coordinates,points=[],bounding={width:0,height:0},context={}){
 const pal=context.palette??chartPalette()
 const [a,b0,c]=coordinates
 const b=name==='PE_AnchoredProfile'&&a?{x:bounding.width,y:a.y}:b0
 if(name!=='PE_AnchoredProfile'&&Object.hasOwn(TECHNICAL_DRAWINGS,name))return technicalFigures(name,coordinates,points,bounding,context)
 if(!a||!b)return []
 const [p,q,r]=points
 const result=[]
 if(name==='PE_VolumeProfile'||name==='PE_AnchoredProfile'){
  const {trades=[],interval=0,width=1,yAxis}=context
  const start=name==='PE_AnchoredProfile'?p?.timestamp:Math.min(p?.timestamp,q?.timestamp),end=name==='PE_AnchoredProfile'?trades.at(-1)?.time:Math.max(p?.timestamp,q?.timestamp)+Math.max(0,interval-1)
  if(!Number.isSafeInteger(start)||!yAxis)return []
  if(!Number.isSafeInteger(end)||end<start)return [T(a.x+3,18,uiText('无观察成交 · 不推算成交量'))]
  let profile
  try{profile=fixedRangeVolumeProfile(trades,{start,end,width,valueAreaFraction:(context.parameters?.valueArea??70)/100})}catch(e){return [T(Math.min(a.x,b.x)+3,18,e.message)]}
  const left=Math.min(a.x,b.x),right=Math.max(a.x,b.x),w=Math.max(20,right-left)
  if(!profile.tradeCount)return [T(left+3,18,uiText('无观察成交 · 不推算成交量'))]
  const max=Math.max(...profile.levels.map(x=>x.volume))
  for(const bin of profile.levels){if(!bin.volume)continue
   const y=yAxis.convertToPixel((bin.low+bin.high)/2)
   if(!Number.isFinite(y))continue
   result.push(L([{x:left,y},{x:left+w*bin.volume/max,y}],{color:pal.volume,size:Math.max(1,Math.min(8,Math.abs(yAxis.convertToPixel(bin.high)-yAxis.convertToPixel(bin.low))))}))
  }
  const va=profile.volumeArea
  for(const [price,color,isPoc] of [[va.poc+width/2,pal.poc,true],[va.val,pal.va,false],[va.vah,pal.va,false]]){
   const y=yAxis.convertToPixel(price);result.push(L([{x:left,y},{x:right,y}],{color,size:isPoc?2:1,style:isPoc?'solid':'dashed',dashedValue:[4,3]}))
  }
  result.push(T(left+3,18,uiText('观察量 ')+fmt(va.total)+' · '+profile.tradeCount+uiText(' 笔 · POC ')+fmt(va.poc)+uiText(' · 不代表完整覆盖')))
  return result
 }
 if(name==='PE_Rectangle')return [L(rect(a,b))]
 if(name==='PE_Ellipse'){
  const cx=(a.x+b.x)/2,cy=(a.y+b.y)/2,rx=Math.abs(b.x-a.x)/2,ry=Math.abs(b.y-a.y)/2
  return [L(Array.from({length:49},(_,i)=>({x:cx+rx*Math.cos(i*Math.PI/24),y:cy+ry*Math.sin(i*Math.PI/24)})))]
 }
 if(name==='PE_Triangle')return [L(c?[a,b,c,a]:[a,b])]
 if(name==='PE_FibExtension'){
  if(!c)return [L([a,b])]
  for(const f of context.parameters?.ratios??[0,.618,1,1.272,1.618,2,2.618]){
   const price=r?.value+(q?.value-p?.value)*f
   const y=context.yAxis&&Number.isFinite(price)?context.yAxis.convertToPixel(price):c.y+(b.y-a.y)*f
   result.push(L([{x:c.x,y},{x:bounding.width,y}]),T(c.x+3,y,fmt(f)))
  }
  return result
 }
 if(name==='PE_LongPlan'||name==='PE_ShortPlan'){
  if(!c)return [L([a,b])]
  const end=Math.max(a.x,b.x,c.x),right=end===a.x?end+30:end
  result.push(L([{x:a.x,y:a.y},{x:right,y:a.y}]),L(rect(a,{x:right,y:b.y}),{color:pal.risk,style:'dashed',dashedValue:[4,3]}),L(rect(a,{x:right,y:c.y}),{color:pal.reward}))
  const plan=positionPlan(name,p?.value,q?.value,r?.value)
  result.push(T(a.x+4,a.y,plan?'R:R '+fmt(plan.ratio)+uiText(' · 风险 ')+fmt(plan.risk)+uiText(' · 收益 ')+fmt(plan.reward):uiText('无效止损/目标方向')))
  return result
 }
 const price=Number.isFinite(p?.value)&&Number.isFinite(q?.value)?q.value-p.value:null
 const percent=price!==null&&p.value!==0?100*price/p.value:null
 const duration=Number.isFinite(p?.timestamp)&&Number.isFinite(q?.timestamp)?Math.abs(q.timestamp-p.timestamp):null
 const priceLabel='Δ '+fmt(price)+' ('+fmt(percent)+'%)'
 const timeLabel=duration===null?uiText('时间 —'):duration>=86400000?fmt(duration/86400000)+uiText(' 日'):duration>=3600000?fmt(duration/3600000)+uiText(' 小时'):fmt(duration/60000)+uiText(' 分钟')
 if(name==='PE_PriceRange')return [L([a,{x:a.x,y:b.y},b]),T(a.x+4,(a.y+b.y)/2,priceLabel)]
 if(name==='PE_TimeRange')return [L([a,{x:b.x,y:a.y},b]),T((a.x+b.x)/2,a.y,timeLabel)]
 if(name==='PE_DatePriceRange')return [L(rect(a,b)),T(a.x+4,a.y,priceLabel+' · '+timeLabel)]
 return []
}
export function registerExtraDrawings(k,palette=()=>chartPalette()){
 for(const name of Object.keys(EXTRA_DRAWINGS))k.registerOverlay({name,totalStep:extraSteps(name)+1,
  needDefaultPointFigure:true,needDefaultXAxisFigure:true,needDefaultYAxisFigure:true,
  createPointFigures:({coordinates,overlay,bounding,yAxis,xAxis})=>shapeFigures(name,coordinates,overlay.points,bounding,{...(typeof overlay.extendData==='object'?overlay.extendData:{label:overlay.extendData}),yAxis,xAxis,color:overlay.styles?.line?.color,palette:palette()}).map(f=>overlay.isDrawing()?{...f,ignoreEvent:true}:f)})
}
