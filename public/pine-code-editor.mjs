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
 new ResizeObserver(sync).observe(textarea)
 refresh()
 return textarea
}
