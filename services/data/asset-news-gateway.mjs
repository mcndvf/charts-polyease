import {NEWS_SOURCES,safeNewsUrl,validateNews} from '../../public/asset-news.mjs'
const ttl=15*60000,limit=2*1024*1024
const decode=s=>String(s??'').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,'$1').replace(/<[^>]*>/g,' ').replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos|nbsp);/gi,(m,k)=>{const known={amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' '};if(k[0]==='#'){const n=k[1].toLowerCase()==='x'?parseInt(k.slice(2),16):parseInt(k.slice(1),10);return n>0&&n<=0x10ffff&&!(n>=0xd800&&n<=0xdfff)?String.fromCodePoint(n):''}return known[k.toLowerCase()]??m}).replace(/\s+/g,' ').trim()
const tag=(s,t)=>s.match(new RegExp('<'+t+'(?:\\s[^>]*)?>([\\s\\S]*?)<\\/'+t+'>','i'))?.[1]
function dateOnly(raw){
 const match=decode(raw).match(/^(January|February|March|April|May|June|July|August|September|October|November|December) (\d{1,2}), (\d{4})$/)
 if(!match)return null
 const n=Date.parse(match[0]+' UTC')
 return Number.isFinite(n)?new Date(n).toISOString().slice(0,10):null
}
export function parseOfficialNews(raw,source,now=Date.now()){
 const spec=Object.hasOwn(NEWS_SOURCES,source)?NEWS_SOURCES[source]:null;if(!spec||typeof raw!=='string'||raw.length>limit)throw Error('Invalid official news response')
 let rows=[],recognized=false
 if(spec.kind==='rss'){
  recognized=/<rss\b/i.test(raw)&&/<channel\b/i.test(raw)
  for(const m of raw.matchAll(/<item(?:\s[^>]*)?>([\s\S]*?)<\/item>/gi)){
   const r=m[1],title=decode(tag(r,'title')),url=decode(tag(r,'link')??tag(r,'guid')),time=Date.parse(decode(tag(r,'pubDate')))
   if(title&&Number.isFinite(time))rows.push({title,url,time})
  }
 }else if(spec.kind==='atom'){
  recognized=/<feed\b/i.test(raw)
  for(const m of raw.matchAll(/<entry(?:\s[^>]*)?>([\s\S]*?)<\/entry>/gi)){
   const r=m[1],title=decode(tag(r,'title')),link=[...r.matchAll(/<link\b[^>]*>/gi)].find(x=>/\brel="alternate"/.test(x[0]))?.[0],url=decode(link?.match(/\bhref="([^"]+)"/)?.[1]),published=Date.parse(decode(tag(r,'published'))),updated=Date.parse(decode(tag(r,'updated')))
   if(title&&url&&Number.isFinite(published))rows.push({title,url,time:published})
   else if(title&&url&&Number.isFinite(updated))rows.push({title,url,date:new Date(updated).toISOString().slice(0,10)})
  }
 }else if(spec.kind==='telegram'){
  recognized=raw.includes('Hyperliquid Announcements')&&raw.includes('tgme_widget_message')
  const posts=[...raw.matchAll(/data-post="hyperliquid_announcements\/(\d+)"/g)]
  for(const [i,m] of posts.entries()){
   const r=raw.slice(m.index,posts[i+1]?.index??raw.length),body=r.match(/<div\b[^>]*class="[^"]*tgme_widget_message_text[^"]*"[^>]*>([\s\S]*?)<\/div>/)?.[1],time=Date.parse(r.match(/<time\b[^>]*datetime="([^"]+)"/)?.[1])
   const excerpt=decode(body);if(!excerpt||!Number.isFinite(time))continue
   // Official source excerpt, not a generated headline. Ignore promotional giveaways and social-only posts.
   if(!/upgrade|network|validator|protocol|market|trading|fee|governance|vault|HIP[- ]?3|security|liquidat/i.test(excerpt))continue
   rows.push({title:excerpt.length>230?excerpt.slice(0,227)+'…':excerpt,url:'https://t.me/hyperliquid_announcements/'+m[1],time})
  }
  rows.reverse()
 }else if(spec.kind==='nebius'){
  recognized=raw.includes('Nebius Newsroom')&&raw.includes('pc-basic-card')
  for(const m of raw.matchAll(/<a\b[^>]*\bhref="(\/newsroom\/[a-zA-Z0-9-]+)"[^>]*>([\s\S]*?)<\/a>/g)){
   const r=m[2],title=decode(tag(r,'h2')),date=dateOnly(r.match(/<span\b[^>]*class="[^"]*yfm[^"]*"[^>]*>([\s\S]*?)<\/span>/)?.[1])
   if(title&&date)rows.push({title,url:m[1],date})
  }
 }else if(spec.kind==='gold'){
  recognized=raw.includes('wgc-card-content')&&raw.includes('m-card__published')
  for(const m of raw.matchAll(/<a\b[^>]*\bhref="(\/news-and-events\/press-releases\/[a-zA-Z0-9-]+)"[^>]*>([\s\S]*?)<\/a>/g)){
   const title=decode(tag(m[2],'h3')),date=m[2].match(/<time\b[^>]*datetime="(\d{4}-\d{2}-\d{2})T[^"]+"/)?.[1]
   if(title&&date)rows.push({title,url:m[1],date})
  }
 }
 if(!recognized||!rows.length)throw Error('Official news format unavailable')
 rows=rows.flatMap(r=>{const url=safeNewsUrl(r.url,source);return url&&r.title.length<=240?[{...r,url}]:[]})
 return validateNews({source,retrievedAt:now,rows:rows.sort((a,b)=>(b.time??Date.parse(b.date))-(a.time??Date.parse(a.date))).slice(0,12)},source,now)
}
export function createOfficialNewsGateway({fetcher=fetch,now=Date.now}={}){
 const cache=new Map(),pending=new Map(),attempts=new Map()
 async function load(source){
  if(!Object.hasOwn(NEWS_SOURCES,source))throw Error('Unsupported news source')
  const cached=cache.get(source)
  if(cached&&now()-cached.retrievedAt<ttl)return cached
  if(pending.has(source))return pending.get(source)
  if(now()-(attempts.get(source)??-Infinity)<ttl){if(cached&&now()-cached.retrievedAt<86400000)return cached;throw Error('Official news unavailable')}
  attempts.set(source,now())
  const task=(async()=>{
   const spec=NEWS_SOURCES[source],response=await fetcher(spec.url,{headers:{'User-Agent':'CHATS public news reader','Accept':['rss','atom'].includes(spec.kind)?'application/rss+xml,application/atom+xml,application/xml,text/xml':'text/html'},redirect:'error',signal:AbortSignal.timeout(12000)})
   if(!response.ok||!response.body)throw Error('Official news unavailable')
   const reader=response.body.getReader();let size=0,parts=[]
   try{for(;;){const x=await reader.read();if(x.done)break;size+=x.value.byteLength;if(size>limit){await reader.cancel();throw Error('News response too large')}parts.push(Buffer.from(x.value))}}finally{reader.releaseLock()}
   const data=parseOfficialNews(new TextDecoder().decode(Buffer.concat(parts)),source,now())
   cache.set(source,data);return data
  })().catch(error=>{if(cached&&now()-cached.retrievedAt<86400000)return cached;throw error}).finally(()=>pending.delete(source))
  pending.set(source,task);return task
 }
 return {load}
}
