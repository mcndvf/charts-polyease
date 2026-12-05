// Keep the crawlable English source, but honor the application language on entry.
import {locale} from '../i18n/runtime.mjs'
if(locale!=='en'){
 const table=(await import('./guide-locales/'+locale+'.mjs?v=20261204')).default
 const walk=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentElement?.closest('script,style,pre,code,[lang]')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT})
 while(walk.nextNode()){const n=walk.currentNode,k=n.nodeValue.trim();if(Object.hasOwn(table,k))n.nodeValue=n.nodeValue.replace(k,()=>table[k])}
 for(const el of document.querySelectorAll('[title],[aria-label],[alt],[placeholder]'))for(const a of ['title','aria-label','alt','placeholder']){const k=el.getAttribute(a);if(k&&Object.hasOwn(table,k.trim()))el.setAttribute(a,table[k.trim()])}
 for(const a of document.querySelectorAll('a[href]')){const u=new URL(a.href,location.href);if(u.origin!==location.origin)continue;if(u.searchParams.get('app-lang')==='en'){u.searchParams.set('app-lang',locale);a.href=u.pathname+u.search+u.hash}else if(u.pathname.startsWith('/en/help/'))a.href='/'+locale+'/help/'+u.search+u.hash}
 for(const img of document.querySelectorAll('img[src^="/seo/help-screens/en-"]'))img.src=img.getAttribute('src').replace('/en-','/'+locale+'-')
 document.documentElement.lang=locale;document.documentElement.dir=locale==='ar'?'rtl':'ltr'
 const heading=document.querySelector('h1');if(heading)document.title=heading.textContent+' | PolyEase Charts'
}
