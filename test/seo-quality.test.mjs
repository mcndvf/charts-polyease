import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync,existsSync} from 'node:fs'
const pub=new URL('../public/',import.meta.url),read=p=>readFileSync(new URL(p,pub),'utf8')
const study=JSON.parse(read('wallet-research/study.json')).wallets
const strong=a=>study[a]?.complete===true&&(study[a]?.metrics?.closed??0)>=10

test('only wallets with a complete study of at least 10 closed cycles are indexable or listed',()=>{
 const sitemap=read('sitemap.xml')
 const listed=new Set([...sitemap.matchAll(/wallet-research\/(0x[0-9a-f]{40})\//g)].map(m=>m[1]))
 for(const a of listed)assert.ok(strong(a),a)
 for(const lang of ['en','zh-Hans','zh-Hant']){
  for(const a of readdirSync(new URL(lang+'/wallet-research/',pub)).filter(x=>/^0x[0-9a-f]{40}$/.test(x))){
   const html=read(lang+'/wallet-research/'+a+'/index.html')
   if(strong(a)){assert.match(html,/<meta name="robots" content="index,follow[^"]*">/);assert.match(html,/hreflang="x-default"/)}
   else{assert.match(html,/<meta name="robots" content="noindex,follow" data-quality="thin">/,lang+' '+a);assert.doesNotMatch(html,/rel="alternate" hreflang/)}
  }
 }
})

test('interactive wallet detail pages defer to the localized research pages for search',()=>{
 const a=readdirSync(new URL('wallet-research/',pub)).find(x=>/^0x[0-9a-f]{40}$/.test(x))
 assert.match(read('wallet-research/'+a+'/index.html'),/<meta name="robots" content="noindex,follow">/)
 assert.match(read('wallet-research/index.html'),/<meta name="robots" content="index,follow/)
})

test('homepage carries server-rendered product copy and a matching FAQ',()=>{
 const html=read('index.html')
 assert.match(html,/<section class="seo-about"/)
 const ld=[...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map(m=>JSON.parse(m[1]))
 const faq=ld.find(x=>x['@type']==='FAQPage');assert.ok(faq)
 for(const q of faq.mainEntity){assert.ok(html.includes('<dt>'+q.name+'</dt>'),q.name);assert.ok(html.includes('<dd>'+q.acceptedAnswer.text+'</dd>'))}
})
