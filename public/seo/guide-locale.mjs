import {mountIANavigation} from '../ia-navigation.mjs?v=site-i18n-20261207'
// Keep the crawlable English source, but honor the application language on entry.
import {locale,translate} from '../i18n/runtime.mjs?v=site-i18n-20261207'
if(locale!=='en'){
 const table=(await import('./guide-locales/'+locale+'.mjs?v=site-i18n-20261207')).default
 const walk=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentElement?.closest('script,style,pre,code,body [lang]')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT})
 while(walk.nextNode()){const n=walk.currentNode,k=n.nodeValue.trim();if(Object.hasOwn(table,k))n.nodeValue=n.nodeValue.replace(k,()=>table[k])}
 // Descriptions feed link previews; keep them in the visitor's language too.
 for(const m of document.querySelectorAll('meta[name="description"],meta[property="og:description"],meta[name="twitter:description"]')){const k=(m.getAttribute('content')??'').trim();const v=Object.hasOwn(table,k)?table[k]:translate(k);if(k&&v&&v!==k)m.setAttribute('content',v)}
 for(const el of document.querySelectorAll('[title],[aria-label],[alt],[placeholder]'))for(const a of ['title','aria-label','alt','placeholder']){const k=el.getAttribute(a);if(k&&Object.hasOwn(table,k.trim()))el.setAttribute(a,table[k.trim()])}
 for(const a of document.querySelectorAll('a[href]')){const u=new URL(a.href,location.href);if(u.origin!==location.origin)continue;if(u.searchParams.get('app-lang')==='en'){u.searchParams.set('app-lang',locale);a.href=u.pathname+u.search+u.hash}else if(u.pathname.startsWith('/en/help/')||u.pathname.startsWith('/en/wallet-research/'))a.href='/'+locale+u.pathname.slice(3)+u.search+u.hash;else if(u.pathname.startsWith('/en/assets/')){if(locale==='zh-Hans')u.pathname='/zh-Hans'+u.pathname.slice(3);else u.searchParams.set('app-lang',locale);a.href=u.pathname+u.search+u.hash}}
 for(const img of document.querySelectorAll('img[src^="/seo/help-screens/en-"]'))img.src=img.getAttribute('src').replace('/en-','/'+locale+'-')
 document.documentElement.lang=locale;document.documentElement.dir=locale==='ar'?'rtl':'ltr'
 const heading=document.querySelector('h1');if(heading)document.title=table[document.title]||heading.textContent+' | PolyEase Charts'
}

{
 const main=document.querySelector('main'),headings=[...document.querySelectorAll('main h2')];
 if(main&&headings.length>2){const d=document.createElement('details'),summary=document.createElement('summary'),list=document.createElement('nav');d.className='guide-contents';summary.textContent=translate('页面目录',locale);d.append(summary,list);headings.forEach((heading,i)=>{if(!heading.id)heading.id='guide-section-'+(i+1);const a=document.createElement('a');a.href='#'+heading.id;a.textContent=heading.textContent;list.append(a)});const first=headings[0];const section=first.closest('section');const title=main.querySelector('h1');const intro=title?.nextElementSibling;if(intro?.matches('p,.intro'))intro.after(d);else if(title)title.after(d);else if(section&&section.parentElement===main)section.before(d);else main.prepend(d);d.open=false}
}

mountIANavigation()
