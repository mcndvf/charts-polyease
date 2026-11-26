import catalog from './catalog.mjs'
export const LOCALES=Object.freeze(['en','zh-Hans','zh-Hant'])
export const localeKey='charts.locale.v1'
export function resolveLocale(value){return LOCALES.includes(value)?value:'zh-Hans'}
let stored
try{if(typeof window!=='undefined')stored=window.localStorage.getItem(localeKey)}catch{}
if(!LOCALES.includes(stored)&&typeof window!=='undefined'&&window.location?.pathname==='/')stored=new URLSearchParams(window.location.search).get('app-lang')
export const locale=resolveLocale(stored)
export const chartLocale=locale==='en'?'en-US':locale==='zh-Hant'?'zh-TW':'zh-CN'
export function translate(source,language=locale){
 if(typeof source!=='string')return source
 return Object.hasOwn(catalog,source)?(catalog[source][language==='en'?0:language==='zh-Hant'?1:2]??source):source
}
export const t=source=>translate(source)
export function formatTranslation(parts,values,language=locale){
 const key=parts.map((s,i)=>s+(i<values.length?'⟦'+i+'⟧':'')).join('')
 return translate(key,language).replace(/⟦(\d+)⟧/g,(_,i)=>String(values[Number(i)]))
}
export const tr=(parts,...values)=>formatTranslation(parts,values)
function translateNode(node){
 const raw=node.nodeValue,clean=raw.trim()
 if(!clean)return
 const replacement=t(clean)
 if(replacement!==clean)node.nodeValue=raw.replace(clean,()=>replacement)
}
// Save the signed-in account's notification language, not the Bot's client
// language. No wallet or Telegram identity is accepted from the browser.
export async function saveNotificationLocale(value,binding){
 if(!LOCALES.includes(value))throw Error('invalid_locale')
 // Offline-only pages intentionally forbid networking; sync on the next
 // authenticated account or alert page instead of relaxing their CSP.
 const policy=document.querySelector('meta[http-equiv="Content-Security-Policy"]')?.content??''
 if(/(?:^|;)\s*connect-src\s+'none'\s*(?:;|$)/i.test(policy))return false
 if(!binding){
  const session=await fetch('/account/api/session',{cache:'no-store',signal:AbortSignal.timeout(5000)})
  if(session.status===401)return false
  if(!session.ok)throw Error('notification_language_unavailable')
  binding=(await session.json()).binding
 }
 const res=await fetch('/account/api/telegram',{method:'POST',headers:{'X-Charts-Session':binding,'Content-Type':'application/json'},body:JSON.stringify({action:'locale',locale:value}),cache:'no-store',signal:AbortSignal.timeout(5000)})
 if(!res.ok)throw Error('notification_language_unavailable')
 return true
}
export function initLocaleUI(){
 if(typeof document==='undefined'||document.querySelector('#site-language'))return
 document.documentElement.lang=locale
 // Only initial static UI; no observation or mutation of user-supplied data.
 const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,{acceptNode(n){return n.parentElement?.closest('script,style,pre,code,textarea')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT}})
 const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode)
 for(const node of nodes){
  const el=node.parentElement
  if(el?.tagName==='OPTION'&&!el.hasAttribute('value'))el.setAttribute('value',el.value)
  translateNode(node)
 }
 for(const el of document.querySelectorAll('[title],[aria-label],[placeholder],[alt],optgroup[label]'))for(const attr of ['title','aria-label','placeholder','alt','label'])if(el.hasAttribute(attr))el.setAttribute(attr,t(el.getAttribute(attr)))
 document.title=t(document.title)
 const label=document.createElement('div');label.className='locale-selector'
 const toggle=document.createElement('button');toggle.type='button';toggle.id='site-language';toggle.value=locale
 toggle.className='locale-toggle';toggle.title=t('语言');toggle.setAttribute('aria-label',t('语言'));toggle.setAttribute('aria-haspopup','menu');toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-controls','language-menu')
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg')
 svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('width','20');svg.setAttribute('height','20');svg.setAttribute('fill','none');svg.setAttribute('stroke','currentColor');svg.setAttribute('stroke-width','1.7');svg.setAttribute('stroke-linecap','round');svg.setAttribute('aria-hidden','true')
 const globe=document.createElementNS(ns,'circle');globe.setAttribute('cx','12');globe.setAttribute('cy','12');globe.setAttribute('r','9')
 const meridian=document.createElementNS(ns,'ellipse');meridian.setAttribute('cx','12');meridian.setAttribute('cy','12');meridian.setAttribute('rx','4');meridian.setAttribute('ry','9')
 const equator=document.createElementNS(ns,'path');equator.setAttribute('d','M3 12h18');svg.append(globe,meridian,equator);toggle.append(svg)
 const menu=document.createElement('div');menu.id='language-menu';menu.className='locale-menu';menu.setAttribute('role','menu');menu.setAttribute('aria-label',t('语言'));menu.hidden=true
 function close(restore=false){menu.hidden=true;toggle.setAttribute('aria-expanded','false');if(restore)toggle.focus()}
 function open(){
  menu.hidden=false;toggle.setAttribute('aria-expanded','true')
  const rect=toggle.getBoundingClientRect(),width=menu.offsetWidth,height=menu.offsetHeight
  menu.style.left=Math.max(6,Math.min(rect.right-width,innerWidth-width-6))+'px'
  menu.style.top=(rect.bottom+height+8<=innerHeight?rect.bottom+6:Math.max(6,rect.top-height-6))+'px'
  menu.querySelector('[aria-checked=true]')?.focus()
 }
 for(const [value,name] of [['en','English'],['zh-Hans','简体中文'],['zh-Hant','繁體中文']]){
  const item=document.createElement('button');item.type='button';item.dataset.locale=value;item.setAttribute('role','menuitemradio');item.setAttribute('aria-checked',String(value===locale));item.lang=value;item.textContent=name
  if(value===locale){const mark=document.createElement('span');mark.textContent='✓';mark.setAttribute('aria-hidden','true');item.append(mark)}
  item.onclick=async()=>{close(true);if(value===locale)return
   if(!confirm(t('切换语言将重新加载页面，已保存工作区保留；本页未导出的研究和回放快照将清除。继续？')))return
   try{localStorage.setItem(localeKey,value)}catch{return}
   try{await saveNotificationLocale(value)}catch{/* Retry when the account/alert page opens. */}
   location.reload()
  }
  menu.append(item)
 }
 toggle.onclick=()=>menu.hidden?open():close(true)
 label.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!menu.hidden){e.preventDefault();e.stopPropagation();close(true);return}
  if(e.key==='Tab'){close();return}
  if(!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return
  e.preventDefault();if(menu.hidden){open();return}
  const items=[...menu.querySelectorAll('button')],i=items.indexOf(document.activeElement)
  items[e.key==='Home'?0:e.key==='End'?items.length-1:(i+(e.key==='ArrowDown'?1:-1)+items.length)%items.length].focus()
 })
 document.addEventListener('pointerdown',e=>{if(!label.contains(e.target))close()})
 window.addEventListener('resize',()=>close())
 label.append(toggle,menu);const header=document.querySelector('header');if(header)header.append(label);else (document.querySelector('main')??document.body).prepend(label)
}
export function configureChartLocale(k){
 if(locale==='zh-Hant')k.registerLocale('zh-TW',{time:'時間',open:'開盤',high:'最高',low:'最低',close:'收盤',volume:'成交量',change:'漲跌幅',turnover:'成交額'})
 return chartLocale
}
