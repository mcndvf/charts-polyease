import {guideFor,guideText as t,guideNames,guideGroups,groupLabel,guideQuestions,guideSets,searchGuide,guidePreview,currentReading} from './indicator-guide.mjs'
import {indicatorDefinitions} from './indicators.mjs'
import {createParameterEditor,parameterText} from './indicator-parameters.mjs'
import {baseLocale,locale,translate} from './i18n/runtime.mjs'
const node=(tag,cls,text)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el}
const button=(cls,text,run)=>{const b=node('button',cls,text);b.type='button';b.onclick=run;return b}
const svgNS='http://www.w3.org/2000/svg',svg=(tag,attrs)=>{const e=document.createElementNS(svgNS,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));return e}
const finite=Number.isFinite,fmt=v=>finite(v)?Math.abs(v)>1e7||Math.abs(v)>0&&Math.abs(v)<1e-5?v.toExponential(3):Number(v.toPrecision(6)).toLocaleString(undefined,{maximumFractionDigits:8}):'—'
const previewColors=['#569aff','#e2a14d','#aa83f4','#20b5a6','#e46c97','#7ca857','#cf8a61','#8fa6be','#a4c2dd']
export function makeIndicatorPreview(name,params){
 const wrap=node('div','ic-preview'),caption=node('div','ic-caption',t('preview'));wrap.append(caption)
 let sample;try{sample=guidePreview(name,params)}catch{wrap.append(node('p','ic-muted',t('noPreview')));return wrap}
 const {rows,values,fields,types}=sample,g=guideFor(name),plotFields=fields.filter((_,i)=>types[i]!=='none'),main=g.main
 let start=Math.max(0,rows.length-64)
 if(!values.slice(start).some(r=>plotFields.some(k=>finite(r[k])))){const idx=values.findLastIndex(r=>plotFields.some(k=>finite(r[k])));if(idx>=0)start=Math.max(0,idx-63)}
 const end=Math.min(rows.length,start+64),bars=rows.slice(start,end),out=values.slice(start,end),shown=plotFields.some(k=>out.some(r=>finite(r[k])))
 const s=svg('svg',{viewBox:'0 0 370 170',role:'img','aria-label':g.label+' · '+t('preview')})
 const vals=out.flatMap(r=>plotFields.map(k=>r[k]).filter(finite))
 const scale=(v,a,b,y,h)=>y+h-(v-a)/(b-a||1)*h,x=i=>12+(i+.5)*294/bars.length
 const lo=Math.min(...bars.map(r=>r.low),...(main?vals:[])),hi=Math.max(...bars.map(r=>r.high),...(main?vals:[])),priceY=main?10:7,priceH=main?145:55
 const pad=Math.max((hi-lo)*.07,.001),pY=v=>scale(v,lo-pad,hi+pad,priceY,priceH)
 for(let j=0;j<=3;j++){const y=priceY+j*priceH/3;s.append(svg('line',{x1:10,x2:307,y1:y,y2:y,stroke:'currentColor','stroke-opacity':'.12','stroke-dasharray':'3 4'}))}
 for(let i=0;i<bars.length;i++){const r=bars[i],c=r.close>=r.open?'var(--ic-up)':'var(--ic-down)',w=Math.max(1,294/bars.length*.56)
  s.append(svg('line',{x1:x(i),x2:x(i),y1:pY(r.high),y2:pY(r.low),stroke:c,'stroke-width':1}))
  s.append(svg('rect',{x:x(i)-w/2,y:Math.min(pY(r.open),pY(r.close)),width:w,height:Math.max(1,Math.abs(pY(r.open)-pY(r.close))),fill:c,opacity:.8}))
 }
 const isRsi=name==='RSI'||name==='MFI'||name==='STOCH';let min=vals.length?Math.min(...vals):0,max=vals.length?Math.max(...vals):1
 if(isRsi){min=Math.min(0,min);max=Math.max(100,max)}
 if(g.group==='patterns'||types.includes('bar')||name==='MACD'||name==='VOL'){min=Math.min(0,min);max=Math.max(0,max)}
 const extra=Math.max((max-min)*.08,Math.abs(max)*.005,1e-10),a=main?lo-pad:min-extra,b=main?hi+pad:max+extra,y=main?priceY:82,h=main?priceH:78
 const yv=v=>scale(v,a,b,y,h)
 if(!main){s.append(svg('line',{x1:10,x2:307,y1:73,y2:73,stroke:'currentColor','stroke-opacity':'.2'}));for(const v of isRsi?[30,50,70]:[min,(min+max)/2,max]){const yy=yv(v);s.append(svg('line',{x1:10,x2:307,y1:yy,y2:yy,stroke:'currentColor','stroke-opacity':'.16','stroke-dasharray':'4 4'}));const label=svg('text',{x:313,y:yy+3,fill:'currentColor','font-size':9,opacity:.75});label.textContent=fmt(v);s.append(label)}}
 if(shown)for(let j=0;j<plotFields.length;j++){const k=plotFields[j],type=types[fields.indexOf(k)]??(g.group==='patterns'||name==='MACD'&&k==='histogram'||name==='VOL'&&k==='volume'?'bar':'line'),color=previewColors[j%previewColors.length]
  if(type==='bar'){for(let i=0;i<out.length;i++){const v=out[i][k];if(!finite(v))continue;const z=yv(0),p=yv(v);s.append(svg('rect',{x:x(i)-1.5,y:Math.min(p,z),width:3,height:Math.max(.7,Math.abs(z-p)),fill:v<0?'var(--ic-down)':color,opacity:.86}))}}
  else if(type==='circle'){for(let i=0;i<out.length;i++)if(finite(out[i][k]))s.append(svg('circle',{cx:x(i),cy:yv(out[i][k]),r:2,fill:color}))}
  else{let d='',prior=false;for(let i=0;i<out.length;i++){const v=out[i][k];if(!finite(v)){prior=false;continue}d+=(prior?'L':'M')+x(i).toFixed(2)+' '+yv(v).toFixed(2)+' ';prior=true}s.append(svg('path',{d,fill:'none',stroke:color,'stroke-width':1.7,'stroke-linejoin':'round','stroke-linecap':'round'}))}
 }
 wrap.append(s)
 if(!shown)wrap.append(node('div','ic-muted',t('noPreview')))
 else if(g.group==='patterns'&&vals.every(v=>v===0))wrap.append(node('div','ic-muted',t('noSignals')))
 const legend=node('div','ic-legend');plotFields.forEach((k,i)=>{const e=node('span','',k==='p0'?g.code:k),mark=node('i');mark.style.background=previewColors[i%previewColors.length];e.prepend(mark);legend.append(e)});wrap.append(legend)
 return wrap
}
function detailContent(g,values,{params=g.params,currentParams,showPreview=true,previewCache,withCurrent=true,parameterEditor,previewHost}={}){
 const box=node('div','ic-details')
 const h=node('h3','',g.label+' · '+g.code),english=node('div','ic-english',g.english!==g.label&&baseLocale(locale)==='en'?g.english:'')
 box.append(h,english,node('div','ic-meta',t(g.level)+' · '+groupLabel(g.group)+' · '+t(g.main?'main':'sub')))
 if(showPreview&&previewHost)box.append(previewHost)
 if(parameterEditor)box.append(parameterEditor)
 for(const [k,v] of [['what',g.detail],[g.specific?'how':'categoryRead',g.how],['caution',g.caution]]){const section=node('section','ic-explain');section.append(node('h4','',t(k)),node('p','',v));box.append(section)}
 if(withCurrent){const sec=node('section','ic-live');sec.append(node('h4','',t('current')));if(currentParams)sec.append(node('p','ic-muted',t('currentParams')+': '+(currentParams.length?currentParams.join(' / '):t('noParams'))))
  const entries=Object.entries(values??{}).filter(([,v])=>finite(v))
  if(entries.length){const list=node('div','ic-values');for(const [k,v] of entries){const field=node('div');field.append(node('small','',k==='p0'?g.code:k),node('strong','',fmt(v)));list.append(field)}sec.append(list);const text=currentReading(g.name,values);if(text)sec.append(node('p','',text));sec.append(node('p','ic-muted',t('currentNote')))}
  else sec.append(node('p','ic-muted',t('noCurrent')))
  box.append(sec)
 }
 box.append(node('p','ic-muted ic-disclaimer',t('disclaimer')),node('p','ic-muted',t('source')+': '+translate(g.source)))
 return box
}
export function createIndicatorCenter({favorites=[],recent=[],present=[],focusName,coin='',period='',getCurrent=()=>null,add,saveFavorites}){
 const root=node('div','indicator-center'),head=node('div','ic-head'),search=node('input','ic-search'),tabs=node('nav','ic-tabs'),body=node('div','ic-body'),left=node('div','ic-left'),detail=node('aside','ic-right'),questions=node('div','ic-questions'),results=node('div','ic-results'),count=node('div','ic-count'),list=node('div','ic-list'),more=button('ic-more',t('more'),()=>{limit+=40;paintList(false)})
 const selected=new Set(favorites),previewCache=new Map(),presentSet=new Set(present),drafts=new Map();let previewTimer
 let group=focusName?'all':'start',preferred=[],focus=focusName??'EMA',limit=40,mobileDetail=!!focusName
 const labelFor=k=>['start','all','favorites','recent','presets'].includes(k)?t(k):groupLabel(k)
 search.type='search';search.placeholder=t('search');search.setAttribute('aria-label',t('search'));search.id='indicator-center-search';search.autocomplete='off'
 const subtitle=node('p','ic-intro',t('intro')),target=node('span','ic-target',[coin,period].filter(Boolean).join(' · '))
 const info=node('div','ic-headerline');info.append(subtitle,target);head.append(info,search,tabs)
 for(const key of ['start','all','favorites','recent','presets',...guideGroups]){
  const b=button('ic-tab',labelFor(key),()=>{group=key;preferred=[];search.value='';limit=40;mobileDetail=false;paint()});b.dataset.indicatorGroup=key;tabs.append(b)
 }
 const questionTitle=node('summary','',t('questions'));const questionFold=node('details','ic-question-fold');questionFold.append(questionTitle);questions.append(questionFold)
 const cards=node('div','ic-question-grid');for(const q of guideQuestions()){
  const b=button('ic-question','',()=>{group=q.group;preferred=q.names;search.value='';limit=40;focus=q.names[0];mobileDetail=false;paint()})
  b.append(node('strong','',q.label),node('small','',q.names.slice(0,3).map(n=>guideFor(n).code).join(' · ')));cards.append(b)
 }questionFold.append(cards)
 results.append(count,list,more);left.append(questions,results);body.append(left,detail);root.append(head,body)
 function persistFav(){saveFavorites([...selected])}
 function handleAdd(names,isSet=false,params){persistFav();add(names,isSet,params)}
 function showDetail(name,mobile=true){
  focus=name;mobileDetail=mobile;root.classList.toggle('ic-mobile-detail',mobileDetail)
  for(const b of list.querySelectorAll('[data-indicator-name]'))b.setAttribute('aria-current',String(b.dataset.indicatorName===name))
  const g=guideFor(name);detail.replaceChildren();if(!g)return
  const back=button('ic-back','‹ '+t('back'),()=>{mobileDetail=false;root.classList.remove('ic-mobile-detail');list.querySelector('[data-indicator-name="'+name+'"]')?.focus()})
  clearTimeout(previewTimer)
  if(g.pine){
   const action=button('primary ic-use',t('use'),()=>handleAdd([name]));action.dataset.indicatorUse=name
   detail.append(back,detailContent(g,null,{showPreview:false,withCurrent:false}),action)
   detail.scrollTop=0;return
  }
  const values=getCurrent(name),previewHost=node('div','ip-preview-host')
  const action=button('primary ic-use',t('use'),()=>{const p=editor.read();if(p)handleAdd([name],false,p)});action.dataset.indicatorUse=name
  function preview(p){const key=name+':'+JSON.stringify(p);let chart=previewCache.get(key);if(!chart){chart=makeIndicatorPreview(name,p);if(previewCache.size>=12)previewCache.delete(previewCache.keys().next().value);previewCache.set(key,chart)}previewHost.replaceChildren(chart)}
  const initial=drafts.get(name)??(focusName===name?values?.params:undefined)??g.params
  const editor=createParameterEditor(name,initial,{onChange:p=>{
   clearTimeout(previewTimer);action.disabled=p===null
   if(!p){previewHost.replaceChildren(node('p','ic-muted',parameterText('previewWait')));return}
   drafts.set(name,p);if(!previewHost.firstChild)preview(p);else previewTimer=setTimeout(()=>{if(previewHost.isConnected)preview(p)},120)
  }})
  detail.append(back,detailContent(g,values?.value??values,{params:g.params,currentParams:values?.params,withCurrent:presentSet.has(name),parameterEditor:editor.root,previewHost}),action)
  detail.scrollTop=0
 }
 function paintList(reset=true){
  if(group==='presets'&&!search.value.trim()){
   list.replaceChildren();count.textContent=t('presets');more.hidden=true
   for(const set of guideSets()){const e=node('article','ic-set');e.append(node('h4','',set.label),node('p','',set.detail));const chips=node('div','ic-set-chips');for(const name of set.names)chips.append(node('span','',guideFor(name).code));e.append(chips,node('p','ic-muted',t('setHint')),button('primary ic-set-apply',t('applySet'),()=>handleAdd(set.names,true)));e.lastElementChild.dataset.indicatorSet=set.id;list.append(e)}
   detail.replaceChildren(node('div','ic-set-info',t('setHint')));return
  }
  let rows=searchGuide(search.value,group,{favorites:[...selected],recent,preferred})
  if(group!=='start'&&preferred.length&&!search.value.trim()){const additions=searchGuide('',group).filter(x=>!rows.some(r=>r.name===x.name));rows=[...rows,...additions]}
  count.textContent=(group==='start'&&!search.value.trim()?t('recommended')+' · ':search.value.trim()?t('searchAll')+' · ':'')+rows.length+' '+t('results')
  const oldScroll=list.parentElement.scrollTop;list.replaceChildren()
  if(!rows.length){list.append(node('p','ic-empty',group==='favorites'&&!search.value?t('emptyFav'):group==='recent'&&!search.value?t('emptyRecent'):t('noResults')));detail.replaceChildren();more.hidden=true;return}
  if(!rows.some(g=>g.name===focus))focus=rows[0].name
  for(const g of rows.slice(0,limit)){
   const row=node('div','ic-row'),open=button('ic-row-open','',()=>showDetail(g.name,true));open.dataset.indicatorName=g.name;open.setAttribute('aria-current',String(focus===g.name))
   const title=node('span','ic-row-title');title.append(node('strong','',g.label),node('span','ic-code',g.code));open.append(title,...(g.english!==g.label&&baseLocale(locale)==='en'?[node('small','',g.english)]:[]),node('span','ic-row-description',g.detail))
   if(presentSet.has(g.name))open.append(node('span','ic-present',t('present')))
   const star=button('ic-star',selected.has(g.name)?'★':'☆',()=>{const chosen=!selected.has(g.name);chosen?selected.add(g.name):selected.delete(g.name);star.textContent=chosen?'★':'☆';star.setAttribute('aria-pressed',String(chosen));star.title=t(chosen?'unstar':'star')+' · '+g.label;star.setAttribute('aria-label',star.title);if(group==='favorites'&&!search.value)paintList(false)})
   star.title=t(selected.has(g.name)?'unstar':'star')+' · '+g.label;star.setAttribute('aria-label',star.title);star.setAttribute('aria-pressed',String(selected.has(g.name)));star.dataset.indicatorStar=g.name
   const a=button('ic-row-add','+',()=>handleAdd([g.name]));a.title=t('use')+' · '+g.label;a.setAttribute('aria-label',a.title);a.dataset.indicatorAdd=g.name
   row.append(open,star,a);list.append(row)
  }
  more.hidden=rows.length<=limit
  if(reset){left.scrollTop=0;if(!matchMedia('(max-width:760px), (max-width:900px) and (pointer:coarse)').matches||mobileDetail)showDetail(focus,mobileDetail);else detail.replaceChildren()}else left.scrollTop=oldScroll
 }
 function paint(){for(const b of tabs.children)b.setAttribute('aria-pressed',String(b.dataset.indicatorGroup===group&&!search.value));questions.hidden=group!=='start'||!!search.value.trim();root.classList.toggle('ic-mobile-detail',mobileDetail);paintList()}
 search.oninput=()=>{limit=40;mobileDetail=false;paint()}
 search.onkeydown=e=>{if(e.isComposing)return;if(e.key==='Enter'&&search.value.trim()){e.preventDefault();const first=list.querySelector('[data-indicator-add]');if(first)first.click()}else if(e.key==='Escape'){e.preventDefault();e.stopPropagation();persistFav();root.closest('dialog')?.close('cancel')}}
 paint()
 if(focusName){const selectedRow=list.querySelector('[data-indicator-name="'+focusName+'"]');if(!selectedRow){search.value=focusName;paint();showDetail(focusName,true)}}
 return {root,saveFavorites:persistFav}
}
