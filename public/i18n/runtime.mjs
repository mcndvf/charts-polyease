import {askModal} from '../modal-policy.mjs'
import {recordSiteLanguage} from '../usage-transport.mjs'
import catalog from './catalog.mjs'
import {LOCALES,LOCALE_NAMES,LEGACY_LOCALES,isLocale,baseLocale,matchBrowserLocale} from './locales.mjs'
export {LOCALES,LOCALE_NAMES,baseLocale}
export const localeKey='charts.locale.v1'
export function resolveLocale(value){return isLocale(value)?value:'zh-Hans'}
// Localized document URLs are fixed-language documents, unlike application routes.
export function localizedPageDestination(path,value){
 const [,prefix,...rest]=String(path).split('/');if(!isLocale(prefix)||!isLocale(value))return null
 if(rest[0]==='assets'&&!['en','zh-Hans'].includes(value))return '/en/'+rest.join('/')+'?app-lang='+encodeURIComponent(value)
 return '/'+value+'/'+rest.join('/')
}
let stored
try{if(typeof window!=='undefined')stored=window.localStorage.getItem(localeKey)}catch{}
if(typeof window!=='undefined'){
 const params=new URLSearchParams(window.location.search),launch=params.get('app-lang'),pathLocale=window.location.pathname.split('/')[1]
 if(isLocale(pathLocale)){stored=pathLocale;try{window.localStorage.setItem(localeKey,pathLocale)}catch{}}
 if(params.getAll('app-lang').length===1&&isLocale(launch)){stored=launch;try{window.localStorage.setItem(localeKey,launch);if(!/^\/en\/assets\//.test(window.location.pathname)){params.delete('app-lang');window.history.replaceState(window.history.state,'',window.location.pathname+(params.size?'?'+params:'')+window.location.hash)}}catch{}}
 // First visit: follow the browser/system language; an unsupported language falls back to English.
 if(!isLocale(stored)){const langs=navigator.languages?.length?navigator.languages:[navigator.language].filter(Boolean);stored=langs.map(matchBrowserLocale).find(Boolean)??(langs.length?'en':undefined)}
}
export const locale=resolveLocale(stored)
if(typeof window!=='undefined')recordSiteLanguage(locale)
const localized=new Map(),englishIndex=new Map()
for(const [source,values] of Object.entries(catalog))if(!englishIndex.has(values[0]))englishIndex.set(values[0],source)
export async function loadLocale(language){
 if(!isLocale(language)||LEGACY_LOCALES.includes(language)||localized.has(language))return
 const url=typeof window==='undefined'?new URL('./locales/'+language+'.mjs',import.meta.url).href:'/i18n/locales/'+language+'.mjs?v=ux-audit-r2-20261212'
 const data=(await import(url)).default
 localized.set(language,data)
}
if(typeof window!=='undefined'&&!LEGACY_LOCALES.includes(locale)){
 try{await loadLocale(locale)}catch(e){console.warn('Locale catalog unavailable',locale,e)}
}
export const chartLocale=locale==='en'?'en-US':locale==='zh-Hant'?'zh-TW':locale==='zh-Hans'?'zh-CN':locale
export function translate(source,language=locale){
 if(typeof source!=='string')return source
 if(LEGACY_LOCALES.includes(language))return Object.hasOwn(catalog,source)?(catalog[source][language==='en'?0:language==='zh-Hant'?1:2]??source):source
 const key=Object.hasOwn(catalog,source)?source:englishIndex.get(source)??source
 const data=localized.get(language)
 if(data&&Object.hasOwn(data,source))return data[source]
 return (data&&Object.hasOwn(data,key)?data[key]:undefined)??catalog[key]?.[0]??source
}
export function translateEnglish(source,language=locale){
 return LEGACY_LOCALES.includes(language)?source:translate(source,language)
}
export const t=source=>translate(source)
export function formatTranslation(parts,values,language=locale){
 const key=parts.map((s,i)=>s+(i<values.length?'⟦'+i+'⟧':'')).join('')
 return translate(key,language).replace(/⟦(\d+)⟧/g,(_,i)=>String(values[Number(i)]))
}
export const tr=(parts,...values)=>formatTranslation(parts,values)
// Capture only authored initial UI nodes. Never retranslate user/runtime data.
function captureStaticLocaleUI(){
 const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,{acceptNode(n){return n.parentElement?.closest('script,style,pre,code,textarea,.ia-site-nav')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT}})
 const nodes=[],attrs=[];while(walker.nextNode()){const node=walker.currentNode,raw=node.nodeValue,clean=raw.trim();if(!clean)continue;const el=node.parentElement;if(el?.tagName==='OPTION'&&!el.hasAttribute('value'))el.setAttribute('value',el.value);nodes.push({node,raw,clean,last:raw})}
 for(const el of document.querySelectorAll('[title],[aria-label],[placeholder],[alt],optgroup[label]'))for(const attr of ['title','aria-label','placeholder','alt','label'])if(!el.closest('.ia-site-nav')&&el.hasAttribute(attr)){const raw=el.getAttribute(attr);attrs.push({el,attr,raw,last:raw})}
 const originalTitle=document.title;let lastTitle=originalTitle
 // Page descriptions are also shown in link previews and search snippets: keep them in the page language.
 const metas=[...document.querySelectorAll('meta[name="description"],meta[property="og:description"],meta[name="twitter:description"],meta[property="og:title"]')].map(el=>({el,raw:el.getAttribute('content')??'',last:el.getAttribute('content')??''}))
 return language=>{document.documentElement.lang=language;document.documentElement.dir=language==='ar'?'rtl':'ltr';for(const x of nodes)if(x.node.isConnected&&x.node.nodeValue===x.last){x.last=x.raw.replace(x.clean,()=>translate(x.clean,language));x.node.nodeValue=x.last}for(const x of attrs)if(x.el.isConnected&&x.el.getAttribute(x.attr)===x.last){x.last=translate(x.raw,language);x.el.setAttribute(x.attr,x.last)}for(const x of metas)if(x.raw&&x.el.getAttribute('content')===x.last){x.last=translate(x.raw,language);x.el.setAttribute('content',x.last)}if(document.title===lastTitle){const titleKey=Object.hasOwn(catalog,originalTitle)?originalTitle:originalTitle.replaceAll("&","&amp;");lastTitle=translate(Object.hasOwn(catalog,titleKey)?titleKey:originalTitle,language);document.title=lastTitle}}
}
// Save the signed-in account's notification language, not the Bot's client
// language. No wallet or Telegram identity is accepted from the browser.
let localeCooldown=new Map(),localePending=new Map()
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
 const key=JSON.stringify([binding,value]),blocked=localeCooldown.get(binding)??0
 if(Date.now()<blocked)throw Error('notification_language_unavailable')
 if(localePending.has(key))return localePending.get(key)
 const operation=(async()=>{
 const res=await fetch('/account/api/telegram',{method:'POST',headers:{'X-Charts-Session':binding,'Content-Type':'application/json'},body:JSON.stringify({action:'locale',locale:value}),cache:'no-store',signal:AbortSignal.timeout(5000)})
 if(res.status===429){const raw=res.headers.get('Retry-After'),n=raw===null?NaN:Number(raw),delay=Number.isFinite(n)?n*1000:raw?Date.parse(raw)-Date.now():900000;localeCooldown.clear();localeCooldown.set(binding,Date.now()+Math.max(1000,Number.isFinite(delay)?delay:900000))}
 if(!res.ok)throw Error('notification_language_unavailable')
 return true
 })().finally(()=>localePending.delete(key));localePending.set(key,operation);return operation
}
export function notificationLocaleError(language=locale){return translate('无法同步通知语言，请重试。',language)}
export const confirmUI=(message,opts={})=>askModal(message,{title:t('确认'),confirm:t('确认'),cancel:t('取消'),close:t('关闭弹窗'),...opts})
export function initLocaleUI({showMenu=true,translateStatic=true}={}){
 if(typeof document==='undefined')return
 const existing=document.querySelector('#site-language')
 if(existing){if(translateStatic&&existing.dataset.shellOnly==='true'){captureStaticLocaleUI()(locale);delete existing.dataset.shellOnly}return}
 const applyStaticLocale=translateStatic?captureStaticLocaleUI():()=>{};applyStaticLocale(locale)
 if(!showMenu)return applyStaticLocale
 const label=document.createElement('div');label.className='locale-selector'
 const toggle=document.createElement('button');toggle.type='button';toggle.id='site-language';toggle.value=locale
 if(!translateStatic)toggle.dataset.shellOnly='true';toggle.className='locale-toggle';toggle.title=t('语言');toggle.setAttribute('aria-label',t('语言'));toggle.setAttribute('aria-haspopup','menu');toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-controls','language-menu')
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
 for(const [value,name] of Object.entries(LOCALE_NAMES)){
  const item=document.createElement('button');item.type='button';item.dataset.locale=value;item.setAttribute('role','menuitemradio');item.setAttribute('aria-checked',String(value===locale));item.lang=value;item.textContent=name
  if(value===locale){const mark=document.createElement('span');mark.textContent='✓';mark.setAttribute('aria-hidden','true');item.append(mark)}
  item.onclick=async()=>{close(true);if(value===locale)return
   if(!await confirmUI(t('切换语言将重新加载页面，已保存工作区保留；本页未导出的研究和回放快照将清除。继续？')))return
   toggle.disabled=true
   try{await saveNotificationLocale(value)}catch{await confirmUI(notificationLocaleError(locale),{notice:true,title:t('提示')});toggle.disabled=false;return}
   try{localStorage.setItem(localeKey,value)}catch{toggle.disabled=false;return}
   const target=localizedPageDestination(location.pathname,value)
   if(target){const url=new URL(target,location.origin),params=new URLSearchParams(location.search);params.delete('app-lang');for(const [k,v] of params)if(!url.searchParams.has(k))url.searchParams.append(k,v);url.hash=location.hash;location.assign(url.href)}else location.reload()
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
 if(!LEGACY_LOCALES.includes(locale))k.registerLocale(chartLocale,{time:t('时间'),open:t('开盘'),high:t('最高'),low:t('最低'),close:t('收盘'),volume:t('成交量'),change:t('涨跌幅'),turnover:t('成交额')})
 if(locale==='zh-Hant')k.registerLocale('zh-TW',{time:'時間',open:'開盤',high:'最高',low:'最低',close:'收盤',volume:'成交量',change:'漲跌幅',turnover:'成交額'})
 return chartLocale
}
