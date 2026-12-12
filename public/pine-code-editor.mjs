// Lightweight Pine editor: line numbers, syntax colouring, Tab indent and auto-indent over
// the existing <textarea>, which stays the source of truth (form logic, maxLength, paste
// diagnostics and saving keep working unchanged). No third-party editor is loaded.
const KEYWORDS=new Set(['if','else','for','to','by','in','while','switch','var','varip','import','export','method','type','enum','return','break','continue','and','or','not','true','false','na','series','simple','const','int','float','bool','string','color','line','label','box','table','array','matrix','map'])
const NAMESPACES=new Set(['ta','math','str','array','matrix','map','request','strategy','input','color','line','label','box','table','chart','syminfo','timeframe','barstate','session','ticker','runtime','log','polyline','plot','hline','fill','location','shape','size','position','text','font','xloc','yloc','extend','display','format','scale','order','currency','dividends','earnings','splits','adjustment','backadjustment','settlement_as_close','alert','dayofweek'])
const escape=s=>s.replace(/[&<>]/g,c=>c==='&'?'&amp;':c==='<'?'&lt;':'&gt;')
const TOKEN=/(\/\/[^\n]*)|("(?:[^"\\\n]|\\.)*"?|'(?:[^'\\\n]|\\.)*'?)|(#[0-9a-fA-F]{6,8}\b)|(\b\d+(?:\.\d+)?(?:[eE][+-]?\d+)?\b)|(\b[A-Za-z_]\w*\b)(\s*\()?|(@version=\d+)/g
export function highlightPine(source){
 let out='',last=0
 for(const m of source.matchAll(TOKEN)){
  out+=escape(source.slice(last,m.index));last=m.index+m[0].length
  const [all,comment,string,hex,number,word,call]=m
  if(comment)out+='<span class="pc-comment">'+escape(comment)+'</span>'
  else if(string)out+='<span class="pc-string">'+escape(string)+'</span>'
  else if(hex)out+='<span class="pc-number">'+hex+'</span>'
  else if(number)out+='<span class="pc-number">'+number+'</span>'
  else if(word){
   const cls=KEYWORDS.has(word)?'pc-keyword':NAMESPACES.has(word)&&source[last]==='.'?'pc-namespace':call?'pc-call':null
   out+=(cls?'<span class="'+cls+'">'+word+'</span>':word)+(call??'')
  }else out+=escape(all)
 }
 return out+escape(source.slice(last))+'\n'
}
// Curated Pine v5/v6 built-ins for completion (namespace members and common globals).
const NS_MEMBERS={
 ta:'sma ema rma wma vwma hma alma swma linreg rsi macd stoch cci mfi mom roc atr tr bb bbw kc kcw dmi adx supertrend sar vwap obv accdist wad wvad pvt nvi pvi cmo cog tsi stdev variance dev median mode percentile_linear_interpolation percentile_nearest_rank percentrank range highest lowest highestbars lowestbars crossover crossunder cross rising falling change cum barssince valuewhen pivothigh pivotlow correlation'.split(' '),
 math:'abs ceil floor round round_to_mintick max min avg sum sqrt pow exp log log10 sign sin cos tan asin acos atan random todegrees toradians pi e phi rphi'.split(' '),
 str:'tostring tonumber format format_time length contains startswith endswith pos replace replace_all split substring lower upper trim repeat match'.split(' '),
 input:'int float bool string color source timeframe symbol session time price text_area enum'.split(' '),
 strategy:'entry exit close close_all order cancel cancel_all long short position_size position_avg_price equity netprofit openprofit closedtrades opentrades wintrades losstrades initial_capital commission fixed percent_of_equity cash'.split(' '),
 request:'security security_lower_tf financial quandl dividends earnings splits economic seed currency_rate'.split(' '),
 color:'new rgb r g b t from_gradient red green blue orange yellow purple white black gray silver aqua lime maroon navy olive teal fuchsia'.split(' '),
 array:'new_float new_int new_bool new_string from push pop shift unshift get set size clear sum avg max min sort reverse slice includes indexof'.split(' '),
 line:'new delete set_xy1 set_xy2 set_color set_width set_style get_price'.split(' '),
 label:'new delete set_text set_xy set_color set_textcolor set_style'.split(' '),
 box:'new delete set_lefttop set_rightbottom set_bgcolor set_border_color'.split(' '),
 table:'new cell cell_set_text cell_set_bgcolor delete'.split(' '),
 timeframe:'period multiplier isintraday isdaily isweekly ismonthly in_seconds from_seconds'.split(' '),
 syminfo:'ticker tickerid mintick pointvalue currency basecurrency type session timezone'.split(' '),
 barstate:'isfirst islast isrealtime isnew isconfirmed ishistory'.split(' '),
 shape:'triangleup triangledown circle cross xcross diamond square flag labelup labeldown arrowup arrowdown'.split(' '),
 location:'abovebar belowbar top bottom absolute'.split(' '),
 plot:'style_line style_linebr style_stepline style_histogram style_columns style_circles style_area style_cross'.split(' '),
 size:'auto tiny small normal large huge'.split(' ')
}
const GLOBALS='indicator strategy library plot plotshape plotchar plotcandle plotbar plotarrow hline fill bgcolor barcolor alert alertcondition open high low close volume hl2 hlc3 ohlc4 hlcc4 time time_close bar_index last_bar_index na nz fixnan timenow year month dayofmonth dayofweek hour minute second true false var varip if else for while switch import export method type ta math str input strategy request color array line label box table timeframe syminfo barstate shape location size'.split(' ')
export function pineCompletions(source,caret){
 const before=source.slice(0,caret),m=before.match(/([A-Za-z_]\w*)\.([A-Za-z_]\w*)?$|([A-Za-z_]\w*)$/)
 if(!m||/\/\/[^\n]*$/.test(before)||/"[^"\n]*$/.test(before))return null
 const [all,ns,member,word]=m
 if(ns!==undefined){const list=NS_MEMBERS[ns];if(!list)return null;const prefix=member??'';const items=[...new Set(list)].filter(x=>x.startsWith(prefix)&&x!==prefix).slice(0,12);return items.length?{start:caret-prefix.length,prefix,items:items.map(x=>({label:ns+'.'+x,insert:x}))}:null}
 if(word.length<2)return null
 const items=GLOBALS.filter(x=>x.startsWith(word)&&x!==word).slice(0,12)
 return items.length?{start:caret-word.length,prefix:word,items:items.map(x=>({label:x,insert:x}))}:null
}
export function pineErrorLine(text){const m=String(text).match(/\(L(\d+):(\d+)\)/);return m?{line:Number(m[1]),column:Number(m[2])}:null}
export function enhancePineEditor(textarea){
 if(!textarea||textarea.dataset.pineEditor)return textarea
 textarea.dataset.pineEditor='1';textarea.wrap='off';textarea.spellcheck=false
 const doc=textarea.ownerDocument
 const shell=doc.createElement('div'),gutter=doc.createElement('div'),area=doc.createElement('div'),layer=doc.createElement('pre')
 shell.className='pine-code-shell';gutter.className='pine-code-gutter';area.className='pine-code-area';layer.className='pine-code-highlight'
 gutter.setAttribute('aria-hidden','true');layer.setAttribute('aria-hidden','true')
 textarea.replaceWith(shell);area.append(layer,textarea);shell.append(gutter,area)
 let lines=0
 const sync=()=>{layer.scrollTop=textarea.scrollTop;layer.scrollLeft=textarea.scrollLeft;gutter.scrollTop=textarea.scrollTop}
 const refresh=()=>{
  const value=textarea.value
  layer.innerHTML=highlightPine(value)
  const count=value.split('\n').length
  if(count!==lines){lines=count;gutter.textContent=Array.from({length:count},(_,i)=>i+1).join('\n')+'\n'}
  sync()
 }
 // Programmatic loads (examples, saved scripts, imports) set .value without an input event.
 const proto=Object.getOwnPropertyDescriptor(Object.getPrototypeOf(textarea),'value')
 Object.defineProperty(textarea,'value',{configurable:true,get(){return proto.get.call(this)},set(v){proto.set.call(this,v);refresh()}})
 textarea.addEventListener('input',refresh)
 textarea.addEventListener('scroll',sync)
 textarea.addEventListener('keydown',e=>{
  if(e.isComposing||e.altKey||e.ctrlKey||e.metaKey)return
  const {selectionStart:start,selectionEnd:end,value}=textarea
  if(e.key==='Tab'){
   e.preventDefault()
   const lineStart=value.lastIndexOf('\n',start-1)+1
   if(e.shiftKey){const remove=value.slice(lineStart).match(/^ {1,4}/)?.[0].length??0;if(remove)textarea.setRangeText('',lineStart,lineStart+remove,'preserve')}
   else textarea.setRangeText('    ',start,end,'end')
   refresh();textarea.dispatchEvent(new Event('input',{bubbles:true}))
  }else if(e.key==='Enter'&&start===end){
   const lineStart=value.lastIndexOf('\n',start-1)+1,line=value.slice(lineStart,start)
   const indent=line.match(/^\s*/)[0]+(/(=>|\b(?:if|else|for|while|switch)\b.*)\s*$/.test(line.replace(/\/\/.*$/,''))?'    ':'')
   if(!indent)return
   e.preventDefault();textarea.setRangeText('\n'+indent,start,end,'end')
   refresh();textarea.dispatchEvent(new Event('input',{bubbles:true}))
  }
 })
 // Completion list
 const menu=doc.createElement('ul');menu.className='pine-complete';menu.setAttribute('role','listbox');menu.hidden=true;area.append(menu)
 let complete=null,pick=0
 const lineHeight=()=>parseFloat(getComputedStyle(textarea).lineHeight)||20
 const charWidth=(()=>{let w=0;return()=>{if(w)return w;const c=doc.createElement('canvas').getContext('2d');c.font=getComputedStyle(textarea).font;return w=c.measureText('M').width||7.8}})()
 const closeMenu=()=>{complete=null;menu.hidden=true}
 const paintMenu=()=>{menu.replaceChildren(...complete.items.map((x,i)=>{const li=doc.createElement('li');li.textContent=x.label;li.setAttribute('role','option');li.setAttribute('aria-selected',String(i===pick));li.onmousedown=e=>{e.preventDefault();pick=i;accept()};return li}))}
 const accept=()=>{if(!complete)return false;const item=complete.items[pick];textarea.setRangeText(item.insert,complete.start,textarea.selectionStart,'end');closeMenu();refresh();textarea.dispatchEvent(new Event('input',{bubbles:true}));return true}
 const openMenu=()=>{
  if(textarea.selectionStart!==textarea.selectionEnd){closeMenu();return}
  const next=pineCompletions(textarea.value,textarea.selectionStart);if(!next){closeMenu();return}
  complete=next;pick=0;paintMenu()
  const before=textarea.value.slice(0,textarea.selectionStart),row=before.split('\n').length,col=before.length-before.lastIndexOf('\n')-1
  const pad=parseFloat(getComputedStyle(textarea).paddingLeft)||10
  menu.style.top=Math.max(0,row*lineHeight()+8-textarea.scrollTop)+'px';menu.style.left=Math.max(0,pad+(col-next.prefix.length)*charWidth()-textarea.scrollLeft)+'px';menu.hidden=false
 }
 textarea.addEventListener('input',e=>{if(e.isTrusted)openMenu()})
 textarea.addEventListener('blur',()=>setTimeout(closeMenu,120))
 textarea.addEventListener('keydown',e=>{
  if(!complete||menu.hidden)return
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();e.stopImmediatePropagation();pick=(pick+(e.key==='ArrowDown'?1:-1)+complete.items.length)%complete.items.length;paintMenu()}
  else if(e.key==='Enter'||e.key==='Tab'){e.preventDefault();e.stopImmediatePropagation();accept()}
  else if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();closeMenu()}
 },true)
 // Compile errors end with "(L4:1)": mark that line and let the message jump to it.
 const marker=doc.createElement('div');marker.className='pine-error-line';marker.hidden=true;area.append(marker)
 let errorAt=null
 const placeMarker=()=>{if(!errorAt){marker.hidden=true;return}marker.hidden=false;marker.style.top=((errorAt.line-1)*lineHeight()+8-textarea.scrollTop)+'px'}
 textarea.addEventListener('scroll',placeMarker)
 const jump=at=>{const lines=textarea.value.split('\n'),line=Math.min(Math.max(1,at.line),lines.length);let pos=0;for(let i=0;i<line-1;i++)pos+=lines[i].length+1;pos+=Math.min(Math.max(0,at.column-1),lines[line-1].length);textarea.focus();textarea.setSelectionRange(pos,pos+Math.max(1,lines[line-1].length-at.column+1));textarea.scrollTop=Math.max(0,(line-3)*lineHeight());placeMarker()}
 const scan=()=>{
  const root=textarea.closest('dialog')??doc.body
  let found=null
  for(const el of root.querySelectorAll('p,div,span,pre,li')){
   if(el.children.length||shell.contains(el)||el.dataset.pineJump)continue
   const at=pineErrorLine(el.textContent);if(!at)continue
   el.dataset.pineJump='1';el.classList.add('pine-error-jump');el.tabIndex=0;el.title=(doc.documentElement.lang||'').startsWith('zh')?'跳到第 '+at.line+' 行':'Go to line '+at.line
   el.onclick=()=>jump(at);el.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();jump(at)}}
   found=at
  }
  if(found){errorAt=found;placeMarker()}
 }
 const root=textarea.closest('dialog')??doc.body
 new MutationObserver(scan).observe(root,{subtree:true,childList:true,characterData:true})
 textarea.addEventListener('input',()=>{if(errorAt){errorAt=null;placeMarker()}})
 new ResizeObserver(sync).observe(textarea)
 refresh()
 return textarea
}
