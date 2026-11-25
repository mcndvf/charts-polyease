import catalog from './catalog.mjs'
export const LOCALES=Object.freeze(['en','zh-Hans','zh-Hant'])
export const localeKey='charts.locale.v1'
export function resolveLocale(value){return LOCALES.includes(value)?value:'zh-Hans'}
let stored
try{if(typeof window!=='undefined')stored=window.localStorage.getItem(localeKey)}catch{}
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
 const label=document.createElement('label');label.className='locale-selector'
 const select=document.createElement('select');select.id='site-language';select.setAttribute('aria-label',t('语言'))
 for(const [value,name] of [['en','English'],['zh-Hans','简体中文'],['zh-Hant','繁體中文']])select.add(new Option(name,value))
 select.value=locale
 select.onchange=()=>{
  if(!LOCALES.includes(select.value)||select.value===locale)return
  if(!confirm(t('切换语言将重新加载页面，已保存工作区保留；本页未导出的研究和回放快照将清除。继续？'))){select.value=locale;return}
  try{localStorage.setItem(localeKey,select.value)}catch{select.value=locale;return}
  location.reload()
 }
 label.append(select);const header=document.querySelector('header');if(header)header.append(label);else (document.querySelector('main')??document.body).prepend(label)
}
export function configureChartLocale(k){
 if(locale==='zh-Hant')k.registerLocale('zh-TW',{time:'時間',open:'開盤',high:'最高',low:'最低',close:'收盤',volume:'成交量',change:'漲跌幅',turnover:'成交額'})
 return chartLocale
}
