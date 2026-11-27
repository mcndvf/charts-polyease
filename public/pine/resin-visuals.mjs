// Historical engine may calculate more than the existing chart renderer can
// represent. Never silently render an unsupported visual as a normal line.
const finite=Number.isFinite
const color=x=>typeof x==='string'&&/^#[a-f0-9]{6}(?:[a-f0-9]{2})?$/i.test(x)?x:undefined
export function resinChartResult(result){
 if(result.execution!=='passed'||result.compatibility!=='resin_historical_execution_only')return result
 const viz=result.visuals??{},plots=[],drawings=[],fills=[],warnings=new Set(),index=new Map()
 const interval={'1':60000,'5':300000,'15':900000,'30':1800000,'60':3600000,'240':14400000,'1D':86400000,'1W':604800000}[result.data?.timeframe]
 const times=result.plots?.[0]?.points?.map(p=>p.timestamp)??(Number.isSafeInteger(result.data?.firstOpen)&&Number.isInteger(result.data?.rows)&&interval?Array.from({length:result.data.rows},(_,i)=>result.data.firstOpen+i*interval):[])
 const sizes={tiny:9,small:10,normal:12,large:15,huge:18,auto:12}
 for(const [i,p] of (viz.plots??[]).entries()){
  if(p.display==='none')continue
  const native=['line','linebr','histogram','columns','circles'],custom=['stepline','steplinebr','stepline_diamond','area','areabr','cross']
  if(![...native,...custom].includes(p.style)||!Number.isInteger(p.offset)||Math.abs(p.offset)>2000||!finite(p.histbase)||p.forceOverlay||!Number.isInteger(p.linewidth)||p.linewidth<1||p.linewidth>4||p.color!==null&&!color(p.color)||p.colors&&(!Array.isArray(p.colors)||p.colors.length!==times.length||p.colors.some(c=>c!==null&&!color(c)))){
   warnings.add('Unsupported plot visual: '+p.title);continue
  }
  const src=result.plots[i]
  if(!src||src.points.length!==times.length){warnings.add('Missing plot values');continue}
  const points=src.points.flatMap((v,j)=>{const k=j+p.offset;return k>=0&&k<times.length?[{...v,timestamp:times[k],...(p.colors?{color:p.colors[j]??null}:{})}]:[]})
  if(p.offset!==0)warnings.add('Plot offset clipped to observed chart timestamps: '+p.title)
  const useCustom=custom.includes(p.style),bar=['histogram','columns'].includes(p.style)
  const visual={size:p.linewidth,...(useCustom?{color:'transparent'}:color(p.color)?{color:p.color}:{}),...(bar?{figure:'bar',baseValue:p.histbase}:p.style==='circles'?{figure:'circle'}:{})}
  index.set('plot:'+i,plots.length)
  plots.push({title:src.title,visual,points:useCustom?points.map(({color:_,...v})=>v):points})
  if(useCustom||p.trackprice)drawings.push({kind:'plot-series',style:useCustom?p.style:null,points,base:p.histbase,width:p.linewidth,color:color(p.color)??'#2196F3',dynamic:!!p.colors,track:!!p.trackprice})
 }
 for(const [i,p] of (viz.hlines??[]).entries()){
  if(!times.length||!finite(p.price)||!['solid','dashed','dotted'].includes(p.linestyle)||p.color!==null&&!color(p.color)||!Number.isInteger(p.linewidth)||p.linewidth<1||p.linewidth>4){warnings.add('Unsupported hline visual');continue}
  index.set('hline:'+i,plots.length)
  plots.push({title:p.title??'Horizontal line',visual:{size:p.linewidth,...(color(p.color)?{color:p.color}:{}),style:p.linestyle==='solid'?'solid':'dashed',...(p.linestyle!=='solid'?{dashedValue:p.linestyle==='dotted'?[1,3]:[4,4]}:{})},points:times.map(timestamp=>({timestamp,value:p.price}))})
 }
 for(const f of viz.fills??[]){
  const a=index.get(f.a?.kind+':'+f.a?.index),b=index.get(f.b?.kind+':'+f.b?.index),c=f.color??(f.colors?.every(x=>x===f.colors[0])?f.colors[0]:null)
  const dynamic=Array.isArray(f.colors)&&f.colors.length===times.length&&f.colors.every(x=>x===null||color(x))
  if(a===undefined||b===undefined||!color(c)&&!dynamic){warnings.add('Unsupported fill visual');continue}
  fills.push({a,b,...(dynamic?{colors:times.map((timestamp,i)=>({timestamp,color:f.colors[i]}))}:{color:c})})
 }
 const linesById=new Map((viz.drawings??[]).filter(d=>d.kind==='line').map(d=>[d.id,d.state]))
 for(const d of viz.drawings??[]){
  const s=d.state??{},anchor=result.data?.firstOpen,kind=d.kind,xloc=s.xloc??'bar_index'
  if(!Number.isSafeInteger(anchor)||!['bar_index','bar_time'].includes(xloc)){warnings.add('Unsupported drawing coordinates');continue}
  if(kind==='polyline'){
   let coords;try{coords=JSON.parse(s.coords)}catch{warnings.add('Invalid polyline coordinates');continue}
   if(!Array.isArray(coords)||coords.length<4||coords.length>256||coords.length%2||coords.some((v,i)=>!finite(v)||i%2===0&&!Number.isSafeInteger(v))||!['solid','dashed','dotted'].includes(s.style)||!Number.isInteger(s.width)||s.width<1||s.width>4||!color(s.color)){warnings.add('Unsupported polyline state');continue}
   if(s.curved===1)warnings.add('Curved polyline uses local interpolating spline; TradingView pixel parity unverified')
   drawings.push({kind,anchor,xloc,coords,curved:s.curved===1,closed:s.closed===1,color:s.color,background:color(s.fill),width:s.width,dash:s.style==='dashed'?[4,4]:s.style==='dotted'?[1,3]:[]});continue
  }
  if(kind==='linefill'){
   const a=linesById.get(s.a),b=linesById.get(s.b)
   if(!a||!b)continue // deleted/collected source line removes visible fill
   const ax=a.xloc??'bar_index',bx=b.xloc??'bar_index'
   if(ax!==bx||!['bar_index','bar_time'].includes(ax)||[a,b].some(l=>!['none','left','right','both'].includes(l.extend??'none'))||!color(s.color)){warnings.add('Unsupported linefill geometry');continue}
   const coords=[a.x1,a.y1,a.x2,a.y2,b.x2,b.y2,b.x1,b.y1]
   if(coords.some((v,i)=>!finite(v)||i%2===0&&!Number.isSafeInteger(v))||a.x1===a.x2||b.x1===b.x2){warnings.add('Unsupported linefill coordinates');continue}
   // Each line is evaluated from its current geometry at render time. The
   // renderer splits at an intersection, avoiding a self-crossing polygon.
   const spans=[a,b].map(l=>({coords:[l.x1,l.y1,l.x2,l.y2],extend:l.extend??'none'}))
   if(Math.min(a.x1,a.x2)!==Math.min(b.x1,b.x2)||Math.max(a.x1,a.x2)!==Math.max(b.x1,b.x2))warnings.add('Unequal-span linefill uses common horizontal domain; TradingView visual parity unverified')
   drawings.unshift({kind:'linefill',anchor,xloc:ax,coords,spans,closed:true,background:s.color,color:'transparent',width:1});continue
  }
  if(kind==='table'){
   const cols=s.columns,rows=s.rows,position=s.position
   if(!Number.isInteger(cols)||!Number.isInteger(rows)||cols<1||rows<1||cols*rows>128||!['top','middle','bottom'].some(y=>['left','center','right'].some(x=>position===y+'_'+x))||Object.keys(s).some(k=>!['position','columns','rows','bgcolor','frame_color','frame_width','border_color','border_width'].includes(k)&&!/^cell:\d+:\d+:(text|text_color|bgcolor|text_size|text_halign|text_valign|width|height|tooltip|text_font_family|text_formatting)$/.test(k)&&!/^merge:\d+:\d+:\d+:\d+$/.test(k))){warnings.add('Unsupported table state');continue}
   const cells=[],merges=Object.entries(s).filter(([k,v])=>k.startsWith('merge:')&&v===1).map(([k])=>{const [col,row,endCol,endRow]=k.slice(6).split(':').map(Number);return {col,row,endCol,endRow}})
   if(merges.some(m=>m.col<0||m.row<0||m.endCol>=cols||m.endRow>=rows||m.endCol<m.col||m.endRow<m.row)){warnings.add('Invalid table merge');continue}
   for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
    const k='cell:'+col+':'+row,txt=s[k+':text']
    if(typeof txt==='string'&&txt.length<=120)cells.push({row,col,text:txt,width:Number.isFinite(s[k+':width'])?s[k+':width']:0,height:Number.isFinite(s[k+':height'])?s[k+':height']:0,color:color(s[k+':text_color'])??'#000000',background:color(s[k+':bgcolor'])??color(s.bgcolor)??'transparent',fontSize:sizes[s[k+':text_size']]??12,fontFamily:s[k+':text_font_family']==='monospace'?'monospace':'sans-serif',formatting:['bold','italic','bolditalic','italicbold'].includes(s[k+':text_formatting'])?s[k+':text_formatting']:'',tooltip:typeof s[k+':tooltip']==='string'?s[k+':tooltip'].slice(0,512):'',textHAlign:['left','center','right'].includes(s[k+':text_halign'])?s[k+':text_halign']:'center',textVAlign:['top','center','bottom'].includes(s[k+':text_valign'])?s[k+':text_valign']:'center'})
   }
   if(cells.length)drawings.push({kind:'table',position,cols,rows,cells,merges,borderColor:color(s.border_color)??'transparent',borderWidth:s.border_width??0,frameColor:color(s.frame_color)??'transparent',frameWidth:s.frame_width??0})
   continue
  }
  let coords,extra,allowed
  if(kind==='line'){
   allowed=['x1','y1','x2','y2','xloc','extend','style','width','color']
   coords=[s.x1,s.y1,s.x2,s.y2]
   if(!['solid','dashed','dotted'].includes(s.style??'solid')||!['none','left','right','both'].includes(s.extend??'none')){warnings.add('Unsupported line style');continue}
   extra={color:color(s.color)??'#2196F3',width:s.width??1,extend:s.extend??'none',dash:s.style==='dashed'?[4,4]:s.style==='dotted'?[1,3]:[]}
  }else if(kind==='box'){
   allowed=['left','top','right','bottom','xloc','border_color','border_width','bgcolor','text','text_color','text_size','text_halign','text_valign']
   coords=[s.left,s.top,s.right,s.bottom]
   if(s.text!==undefined&&(typeof s.text!=='string'||s.text.length>120)||s.text_size!==undefined&&!Object.hasOwn(sizes,s.text_size)||s.text_halign!==undefined&&!['left','center','right'].includes(s.text_halign)||s.text_valign!==undefined&&!['top','center','bottom'].includes(s.text_valign)){warnings.add('Unsupported box text');continue}
   extra={color:color(s.border_color)??'#2196F3',width:s.border_width??1,background:color(s.bgcolor)??'#2196F333',...(s.text!==undefined?{text:s.text,textColor:color(s.text_color)??'#000000',fontSize:sizes[s.text_size??'normal'],textHAlign:s.text_halign??'center',textVAlign:s.text_valign??'center'}:{})}
  }else if(kind==='label'){
   allowed=['x','y','xloc','text','color','textcolor','style','size']
   coords=[s.x,s.y]
   if(s.style!==undefined&&!['label_down','label_up','label_left','label_right','none'].includes(s.style)||s.size!==undefined&&!Object.hasOwn(sizes,s.size)||typeof s.text!=='string'||s.text.length>120){warnings.add('Unsupported label visual');continue}
   extra={color:color(s.color)??'#2196F3',width:1,text:s.text,textColor:color(s.textcolor)??'#FFFFFF',labelStyle:s.style??'label_down',fontSize:sizes[s.size??'normal']}
  }else{warnings.add('Raw drawing not rendered: '+kind);continue}
  if(Object.keys(s).some(k=>!allowed.includes(k))||!coords.every(finite)||coords.some((v,i)=>i%2===0&&!Number.isSafeInteger(v))||!Number.isInteger(extra.width)||extra.width<1||extra.width>4){warnings.add('Unsupported drawing state: '+kind);continue}
  drawings.push({kind,anchor,xloc,coords,...extra})
 }
 for(const c of viz.chars??[]){
  if(!['top','bottom','abovebar','belowbar','absolute'].includes(c.location)||c.offset!==0||c.forceOverlay||!Array.isArray(c.condition)||c.condition.length!==times.length||typeof c.char!=='string'||c.char.length>8||c.text!==null&&(typeof c.text!=='string'||c.text.length>120)){warnings.add('Raw char visual not rendered');continue}
  const fontSize=sizes[c.size??'normal']??12
  for(let i=0;i<times.length;i++)if(c.condition[i]){
   const value=c.location==='absolute'?c.values?.[i]:undefined,fg=c.colors?color(c.colors[i]):color(c.color)??'#787B86'
   if(c.location==='absolute'&&!finite(value)||!fg)continue
   if(['top','bottom'].includes(c.location)){
    const t=(c.char+(c.text?' '+c.text:'')).trim()
    if(t)drawings.push({kind:'marker',timestamp:times[i],location:c.location,text:t,textColor:color(c.textcolor)??fg,fontSize})
   }else drawings.push({kind:'shape',timestamp:times[i],location:c.location,value,glyph:c.char,text:c.text??'',color:fg,textColor:color(c.textcolor)??fg,fontSize})
  }
 }
 for(const bg of viz.bgcolors??[]){
  if(bg.offset!==0||bg.forceOverlay||bg.color!==null&&!color(bg.color)||bg.colors&&(!Array.isArray(bg.colors)||bg.colors.length!==times.length||bg.colors.some(c=>c!==null&&!color(c)))){warnings.add('Unsupported background visual');continue}
  const shades=times.flatMap((timestamp,i)=>{const c=bg.colors?bg.colors[i]:bg.color;return color(c)?[{timestamp,color:c}]:[]})
  if(shades.length)drawings.unshift({kind:'background',shades})
 }
 const shapeGlyphs={triangleup:'▲',triangledown:'▼',arrowup:'↑',arrowdown:'↓',circle:'●',square:'■',diamond:'◆',cross:'+',xcross:'×',flag:'⚑',labelup:'▲',labeldown:'▼'}
 for(const m of viz.shapes??[]){
  if(!['top','bottom','abovebar','belowbar','absolute'].includes(m.location)||m.offset!==0||m.forceOverlay||!Object.hasOwn(shapeGlyphs,m.style)||!Array.isArray(m.condition)||m.condition.length!==times.length){warnings.add('Raw shape visual not rendered');continue}
  for(let i=0;i<times.length;i++)if(m.condition[i]){
   const c=color(m.colors?.[i]??m.color),value=m.location==='absolute'?m.values?.[i]:undefined
   if(!c||m.location==='absolute'&&!finite(value))continue
   drawings.push({kind:'shape',timestamp:times[i],location:m.location,value,glyph:shapeGlyphs[m.style],text:m.text??'',color:c,textColor:color(m.textcolor)??c,fontSize:sizes[m.size??'normal']??12})
  }
 }
 for(const a of viz.arrows??[]){
  if(a.offset!==0||a.forceOverlay||!Array.isArray(a.values)||a.values.length!==times.length||!Number.isInteger(a.minheight)||!Number.isInteger(a.maxheight)||a.minheight<1||a.maxheight<a.minheight||a.maxheight>200||a.colorup!==null&&!color(a.colorup)||a.colordown!==null&&!color(a.colordown)){warnings.add('Unsupported arrow visual');continue}
  const max=Math.max(0,...a.values.filter(finite).map(Math.abs))
  if(!max)continue
  warnings.add('Arrow height uses local proportional scaling; TradingView pixel parity unverified')
  for(const [i,value] of a.values.entries())if(finite(value)&&value!==0)drawings.push({kind:'arrow',timestamp:times[i],up:value>0,height:a.minheight+(a.maxheight-a.minheight)*Math.abs(value)/max,color:value>0?color(a.colorup)??'#4CAF50':color(a.colordown)??'#FF5252'})
 }
 for(const [kind,series] of [['candles',viz.candles??[]],['plotbars',viz.plotbars??[]]])for(const [j,p] of series.entries()){
  const channels=[p.open,p.high,p.low,p.close]
  if(p.forceOverlay||channels.some(x=>!Array.isArray(x)||x.length!==times.length)||p.colors&&(!Array.isArray(p.colors)||p.colors.length!==times.length||p.colors.some(x=>x!==null&&!color(x)))||[p.color,p.wickcolor,p.bordercolor].some(x=>x!==null&&!color(x))){warnings.add('Unsupported '+kind+' visual');continue}
  const bars=[]
  for(let i=0;i<times.length;i++){
   const [o,h,l,c]=channels.map(x=>x[i])
   if(![o,h,l,c].every(finite))continue
   const fill=p.colors?color(p.colors[i]):color(p.color)
   if(!fill&&!color(p.wickcolor)&&!color(p.bordercolor))continue
   bars.push({timestamp:times[i],open:o,high:Math.max(o,h,l,c),low:Math.min(o,h,l,c),close:c,color:fill??'transparent',wickColor:color(p.wickcolor)??fill??'transparent',borderColor:color(p.bordercolor)??fill??'transparent'})
  }
  if(bars.length){
   drawings.push({kind:'price-series',style:kind==='candles'?'candle':'ohlc',bars})
   // Transparent native range carriers let the separate pane scale to the
   // actual custom high/low values without displaying false numeric lines.
   for(const field of ['high','low'])plots.push({title:(p.title??kind+' '+(j+1))+' '+field,visual:{color:'transparent',size:1},rangeCarrier:true,points:bars.map(b=>({timestamp:b.timestamp,value:b[field]}))})
  }
 }
 const nativeBarColors=new Map()
 for(const b of viz.barcolors??[]){
  if(!Number.isInteger(b.offset)||Math.abs(b.offset)>2000||b.color!==null&&!color(b.color)||b.colors&&(!Array.isArray(b.colors)||b.colors.length!==times.length||b.colors.some(c=>c!==null&&!color(c)))){warnings.add('Unsupported native barcolor');continue}
  for(let i=0;i<times.length;i++){const j=i+b.offset,c=b.colors?b.colors[i]:b.color;if(j>=0&&j<times.length&&color(c))nativeBarColors.set(times[j],c)}
 }

 return {...result,plots,drawings,fills,nativeBarColors:[...nativeBarColors].map(([timestamp,color])=>({timestamp,color})),chartWarnings:[...warnings],rawPlots:result.plots}
}
