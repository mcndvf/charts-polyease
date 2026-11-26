// Historical engine may calculate more than the existing chart renderer can
// represent. Never silently render an unsupported visual as a normal line.
const finite=Number.isFinite
const color=x=>typeof x==='string'&&/^#[a-f0-9]{6}(?:[a-f0-9]{2})?$/i.test(x)?x:undefined
export function resinChartResult(result){
 if(result.execution!=='passed'||result.compatibility!=='resin_historical_execution_only')return result
 const viz=result.visuals??{},plots=[],drawings=[],fills=[],warnings=new Set(),index=new Map()
 const times=result.plots?.[0]?.points?.map(p=>p.timestamp)??[]
 for(const [i,p] of (viz.plots??[]).entries()){
  if(p.display==='none')continue
  if(!['line','histogram','columns','circles'].includes(p.style)||p.offset!==0||p.histbase!==0||p.trackprice||p.forceOverlay||!Number.isInteger(p.linewidth)||p.linewidth<1||p.linewidth>4||p.color!==null&&!color(p.color)||p.colors&&p.colors.some(c=>c!==null&&!color(c))){
   warnings.add('Unsupported plot visual: '+p.title);continue
  }
  const src=result.plots[i]
  if(!src||src.points.length!==times.length){warnings.add('Missing plot values');continue}
  const visual={size:p.linewidth,...(color(p.color)?{color:p.color}:{}),...(p.style==='line'?{}:{figure:p.style==='circles'?'circle':'bar'})}
  index.set('plot:'+i,plots.length)
  plots.push({title:src.title,visual,points:src.points.map((v,j)=>({...v,...(p.colors?{color:p.colors[j]??null}:{})}))})
 }
 for(const [i,p] of (viz.hlines??[]).entries()){
  if(!times.length||!finite(p.price)||!['solid','dashed','dotted'].includes(p.linestyle)||p.color!==null&&!color(p.color)||!Number.isInteger(p.linewidth)||p.linewidth<1||p.linewidth>4){warnings.add('Unsupported hline visual');continue}
  index.set('hline:'+i,plots.length)
  plots.push({title:p.title??'Horizontal line',visual:{size:p.linewidth,...(color(p.color)?{color:p.color}:{}),style:p.linestyle==='solid'?'solid':'dashed',...(p.linestyle!=='solid'?{dashedValue:p.linestyle==='dotted'?[1,3]:[4,4]}:{})},points:times.map(timestamp=>({timestamp,value:p.price}))})
 }
 for(const f of viz.fills??[]){
  const a=index.get(f.a?.kind+':'+f.a?.index),b=index.get(f.b?.kind+':'+f.b?.index),c=f.color??(f.colors?.every(x=>x===f.colors[0])?f.colors[0]:null)
  if(a===undefined||b===undefined||!color(c)){warnings.add('Unsupported fill visual');continue}
  fills.push({a,b,color:c})
 }
 for(const d of viz.drawings??[]){
  const s=d.state??{},anchor=result.data?.firstOpen,kind=d.kind,xloc=s.xloc??'bar_index'
  if(!Number.isSafeInteger(anchor)||!['bar_index','bar_time'].includes(xloc)){warnings.add('Unsupported drawing coordinates');continue}
  let coords,extra,allowed
  if(kind==='line'){
   allowed=['x1','y1','x2','y2','xloc','extend','style','width','color']
   coords=[s.x1,s.y1,s.x2,s.y2]
   if(!['solid','dashed','dotted'].includes(s.style??'solid')||!['none','left','right','both'].includes(s.extend??'none')){warnings.add('Unsupported line style');continue}
   extra={color:color(s.color)??'#2196F3',width:s.width??1,extend:s.extend??'none',dash:s.style==='dashed'?[4,4]:s.style==='dotted'?[1,3]:[]}
  }else if(kind==='box'){
   allowed=['left','top','right','bottom','xloc','border_color','border_width','bgcolor']
   coords=[s.left,s.top,s.right,s.bottom]
   extra={color:color(s.border_color)??'#2196F3',width:s.border_width??1,background:color(s.bgcolor)??'#2196F333'}
  }else if(kind==='label'){
   allowed=['x','y','xloc','text','color','textcolor','style']
   coords=[s.x,s.y]
   if(s.style!==undefined&&s.style!=='label_down'||typeof s.text!=='string'||s.text.length>120){warnings.add('Unsupported label visual');continue}
   extra={color:color(s.color)??'#2196F3',width:1,text:s.text,textColor:color(s.textcolor)??'#FFFFFF'}
  }else{warnings.add('Raw drawing not rendered: '+kind);continue}
  if(Object.keys(s).some(k=>!allowed.includes(k))||!coords.every(finite)||coords.some((v,i)=>i%2===0&&!Number.isSafeInteger(v))||!Number.isInteger(extra.width)||extra.width<1||extra.width>4){warnings.add('Unsupported drawing state: '+kind);continue}
  drawings.push({kind,anchor,xloc,coords,...extra})
 }
 for(const key of ['bgcolors','barcolors','shapes','chars','arrows','candles','plotbars'])if(viz[key]?.length)warnings.add('Raw visual not rendered: '+key)
 return {...result,plots,drawings,fills,chartWarnings:[...warnings],rawPlots:result.plots}
}
