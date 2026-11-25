// Fixed illustrative prices keep the chooser independent of market availability.
import {heikinRows} from './chart-types.mjs'

const sample=[
 [86,103,82,99,3],[99,116,94,111,8],[111,115,91,96,4],
 [96,122,93,117,6],[117,142,109,135,9],[135,139,114,120,5],
 [120,144,115,138,2],[138,158,132,150,7]
].map(([open,high,low,close,volume],timestamp)=>({open,high,low,close,volume,timestamp}))
const ns='http://www.w3.org/2000/svg'
function element(tag,attrs){
 const node=document.createElementNS(ns,tag)
 for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v)
 return node
}
export function chartSample(type,settings={}){
 const {axes=false,scale='normal',side='right',reverse=false,base=100,unit=1}=settings
 const svg=element('svg',{viewBox:axes?'0 0 360 108':'0 0 60 32','aria-hidden':'true',focusable:'false'})
 const up='var(--sample-up,var(--market-up))',down='var(--sample-down,var(--market-down))',line='var(--sample-line,var(--ux-accent))'
 const left=axes?(side==='left'?74:8):1, width=axes?278:58, top=axes?7:2, height=axes?92:28
 const X=n=>left+n*width/100
 const Y=n=>{
  const f=scale==='log'?Math.log(n/75)/Math.log(165/75):(n-75)/90
  return top+height*(reverse?f:1-f)
 }
 const add=(tag,attrs)=>{const node=element(tag,attrs);svg.append(node);return node}
 const path=(points,color,fill='none',sw=axes?1.8:1.35)=>add('path',{d:points.map(([x,y],i)=>(i?'L':'M')+X(x)+' '+Y(y)).join(' '),stroke:color,fill,'stroke-width':sw,'stroke-linejoin':'round'})
 const block=(x,a,b,w,c,hollow=false)=>add('rect',{x:X(x-w/2),y:Math.min(Y(a),Y(b)),width:w*width/100,height:Math.max(.8,Math.abs(Y(a)-Y(b))),fill:hollow?'var(--bg)':c,stroke:c,'stroke-width':1})
 const word=(x,y,str,c,size)=>{const t=add('text',{x,y,fill:c,'font-family':'system-ui,sans-serif','font-size':size,'text-anchor':'middle','dominant-baseline':'middle'});t.textContent=str}
 if(axes){
  const axis=side==='left'?left:left+width
  for(const price of [80,120,160]){
   path([[0,price],[100,price]],'var(--line)','none',.7)
   const value=price*unit
   const format=n=>Number(n.toPrecision(4)).toLocaleString(undefined,{maximumSignificantDigits:4})
   const label=scale==='percentage'?format((price/sample[0].close-1)*100)+'%':scale==='indexed100'?(base>0?format(value/base*100):'—'):format(value)
   word(axis+(side==='left'?-34:34),Y(price),label,'var(--muted)',10)
  }
  path([[side==='left'?0:100,75],[side==='left'?0:100,165]],'var(--line)','none',1)
 }
 const rows=type==='heikin'?heikinRows(sample,1):sample
 const points=rows.map((r,i)=>[7+i*12,r.close])
 if(['line','markers','step','area','baseline','hlcarea'].includes(type)){
  if(type==='hlcarea'){
   for(const [key,c] of [['high',up],['low',down]]){
    const edge=points.map(([x],i)=>[x,rows[i][key]])
    path([...edge,...[...points].reverse()], 'none',c).setAttribute('opacity','.22')
    path(edge,c)
   }
  }
  if(type==='area')path([...points,[91,75],[7,75]],'none',line).setAttribute('opacity','.24')
  if(type==='baseline'){
   const pos=settings.baselinePosition??50
   const f=reverse?1-pos/100:pos/100
   const level=settings.baselinePrice>0?settings.baselinePrice/unit:scale==='log'?75*(165/75)**f:75+90*f
   const cut=Math.min(165,Math.max(75,level))
   path([[0,cut],[100,cut]],line,'none',1)
   for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i],parts=[a,b]
    if((a[1]-level)*(b[1]-level)<0)parts.splice(1,0,[a[0]+(b[0]-a[0])*(Y(level)-Y(a[1]))/(Y(b[1])-Y(a[1])),level])
    for(let j=1;j<parts.length;j++){const p=parts[j-1],q=parts[j],c=(p[1]+q[1])/2>=level?up:down
     path([p,q,[q[0],cut],[p[0],cut]],'none',c).setAttribute('opacity','.24');path([p,q],c)}
   }
  }else path(type==='step'?points.flatMap((p,i)=>i?[[p[0],points[i-1][1]],p]:[p]):points,line)
  if(type==='markers')for(const [x,y] of points)add('circle',{cx:X(x),cy:Y(y),r:axes?2.7:1.6,fill:line})
 }else if(['tpo','footprint','svp','pnf'].includes(type)){
  const levels=[147,128,109,90],size=axes?13:7
  if(type==='pnf'){
   for(const [col,prices] of [[0,[90,109,128]],[1,[109,90]],[2,[109,128,147]]])
    for(const price of prices)word(X(24+col*24),Y(price),col===1?'O':'×',col===1?down:up,size+1)
  }else levels.forEach((price,i)=>{
   if(type==='footprint'){word(X(34),Y(price),['12','36','24','8'][i],down,size);word(X(66),Y(price),['28','42','19','6'][i],up,size)}
   if(type==='tpo'){const letters=['B','ABC','ABCD','AD'][i];[...letters].forEach((s,j)=>word(X(14+j*18),Y(price),s,line,size))}
   if(type==='svp'){const w=[32,72,89,48][i];block(3+w/2,price-5,price+5,w,line)}
  })
 }else if(type==='kagi'){
  path([[8,88],[8,118],[34,118],[34,101],[59,101],[59,118]],down)
  path([[59,118],[59,148],[86,148],[86,125]],up,'none',axes?4:2.7)
 }else if(type==='renko'||type==='linebreak'){
  const ends=type==='renko'?[88,100,112,124,136,112,100]:[86,103,110,134,143,99,88]
  for(let i=1;i<ends.length;i++){const b=ends[i],a=type==='renko'?b-Math.sign(b-ends[i-1])*12:ends[i-1];block(8+i*13,a,b,12,b>a?up:down)}
 }else{
  rows.forEach((r,i)=>{
   const x=points[i][0],c=r.close>=r.open?up:down
   const hi=type==='range'?Math.max(r.open,r.close)+3:r.high,lo=type==='range'?hi-26:r.low
   if(type==='columns')return block(x,75,r.close,8,r.close>=(rows[i-1]?.close??r.open)?up:down)
   if(type==='highlow')return block(x,lo,hi,7,c,true)
   path([[x,hi],[x,lo]],c,'none',1)
   if(type==='bars'){path([[x-5,r.open],[x,r.open]],c);path([[x,r.close],[x+5,r.close]],c)}
   else block(x,r.open,r.close,type==='volumecandles'?r.volume:6,c,type==='hollow'&&r.close>=r.open)
  })
  if(type==='tick')word(X(18),Y(153),'#N',line,axes?12:7)
 }
 return svg
}
