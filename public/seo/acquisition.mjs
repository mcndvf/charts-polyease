// First-party, coarse acquisition attribution. Never transmit URLs, query text, or referrer paths.
import {SHARE_TYPES,readShareType} from '../share-link.mjs'
export function classifySource(referrer,locationHref){
 const u=new URL(locationHref),utm=(u.searchParams.get('utm_source')??'').toLowerCase().trim()
 let host='';try{host=new URL(referrer).hostname.toLowerCase()}catch{}
 const matches=(h,domain)=>h===domain||h.endsWith('.'+domain)
 if(host===u.hostname)return null
 const ai=[
  ['chatgpt',['chatgpt.com','chat.openai.com'],['chatgpt','chatgpt.com','chat.openai.com']],
  ['gemini',['gemini.google.com'],['gemini','gemini.google.com']],
  ['claude',['claude.ai'],['claude','claude.ai']],
  ['perplexity',['perplexity.ai'],['perplexity','perplexity.ai']],
  ['grok',['grok.com'],['grok','grok.com']],
  ['copilot',['copilot.microsoft.com'],['copilot','copilot.microsoft.com']],
  ['deepseek',['chat.deepseek.com'],['deepseek','chat.deepseek.com']],
  ['other_ai',['poe.com','kimi.com','you.com','meta.ai','mistral.ai'],['poe','kimi','you.com','meta.ai','mistral.ai','charts-mcp']]
 ]
 for(const [name,domains,tags] of ai)if(tags.includes(utm)||domains.some(d=>matches(host,d)))return name
 if(['x','twitter','t.co'].includes(utm)||matches(host,'x.com')||matches(host,'twitter.com')||host==='t.co')return 'x'
 if(['telegram','tg'].includes(utm)||matches(host,'t.me')||matches(host,'telegram.org'))return 'telegram'
 if(utm==='reddit'||matches(host,'reddit.com'))return 'reddit'
 if(utm==='google'||/^([a-z0-9-]+\.)?google\.(com|ca|[a-z]{2}|co\.[a-z]{2}|com\.[a-z]{2})$/.test(host))return 'google'
 if(utm==='bing'||matches(host,'bing.com'))return 'bing'
 if(['duckduckgo','yahoo','baidu','yandex'].some(x=>utm===x||matches(host,x+'.com')||matches(host,x+'.ru')))return 'other_search'
 if(['polyease','polyease.app'].includes(utm)||matches(host,'polyease.app'))return 'polyease'
 if(utm||host)return 'referral'
 return 'direct'
}
export function publicLanding(path){
 if(path==='/')return '/'
 if(/^(?:\/(?:en|zh-Hans|zh-Hant|es|ko|pt-BR|tr|de|ja|fr|vi|id|ru|th|hi|ar|uk))?\/wallet-research\/$/.test(path))return '/wallet-research/'
 if(/^(?:\/(?:en|zh-Hans|zh-Hant|es|ko|pt-BR|tr|de|ja|fr|vi|id|ru|th|hi|ar|uk))?\/wallet-research\/0x[0-9a-f]{40}\/$/i.test(path))return '/wallet-research/detail/'
 if(['/tradingview-alternative/','/compare/tradingview/','/hyperliquid-charts/','/pine-script/','/tradingview-migration/','/features/'].includes(path))return path
 if(/^\/(?:pro|v3|pine|market-map|markets|data|macro|portfolio|fundamentals|ai|reference-history)\/$/.test(path))return path
 if(/^\/(?:en|zh-Hans|zh-Hant|es|ko|pt-BR|tr|de|ja|fr|vi|id|ru|th|hi|ar|uk)\/(?:[a-z0-9-]+\/){0,3}$/.test(path))return path
 return '/other/'
}
// Explicit campaign codes only. Ordinary AI referrals are unknown at question level.
export function classifyEntry(href){
 const u=new URL(href),values=u.searchParams.getAll('entry'),v=values.length===1?values[0].toUpperCase():''
 return /^Q(?:0[1-9]|1[0-6])$/.test(v)?v:null
}
const campaigns=new Set(['wallet_activity','wallet_study','wallet_loss','wallet_consensus','wallet_weekly','wallet_share'])
export function classifyContent(href,source){
 if(!['x','telegram'].includes(source))return {}
 const u=new URL(href),c=u.searchParams.getAll('utm_campaign'),v=u.searchParams.getAll('utm_content')
 return c.length===1&&v.length===1&&campaigns.has(c[0])&&/^\d{8}_[a-f0-9]{12}$/.test(v[0])?{campaign:c[0],content:v[0]}:{}
}
export function firstTouch(href,referrer){
 const url=new URL(href),source=classifySource(referrer,href)??'unknown'
 const shareType=readShareType(url.searchParams)
 return {source,landing:publicLanding(url.pathname),entry:classifyEntry(href),...(shareType?{shareType}:classifyContent(href,source))}
}
const key='charts.acquisition.first.v1',visitorKey='charts.growth.visitor',maxAge=90*86400000
function context(){
 try{
  let visitor=localStorage.getItem(visitorKey)
  if(!/^[a-f0-9]{32}$/.test(visitor??'')){visitor=Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('');localStorage.setItem(visitorKey,visitor)}
  let first=null;try{first=JSON.parse(localStorage.getItem(key))}catch{}
  if(!first||first.visitor!==visitor||!Number.isFinite(first.at)||Date.now()-first.at>maxAge){
   if(location.pathname.startsWith('/account/'))return null
   first={visitor,at:Date.now(),...firstTouch(location.href,document.referrer)}
   localStorage.setItem(key,JSON.stringify(first))
  }
  const tags=SHARE_TYPES.includes(first.shareType)?{shareType:first.shareType}
   :campaigns.has(first.campaign)&&/^\d{8}_[a-f0-9]{12}$/.test(first.content??'')&&['x','telegram'].includes(first.source)?{campaign:first.campaign,content:first.content}:{}
  return {visitor,source:first.source,landing:first.landing,...(/^Q(?:0[1-9]|1[0-6])$/.test(first.entry??'')?{entry:first.entry}:{}),...tags}
 }catch{return null}
}
// A daily visit is already unique in the database. Keep only acknowledged
// receipts; a newly authenticated binding still submits independently.
export function createAcquisitionSender({fetcher=fetch,storage,sessionStorage,now=Date.now}={}){
 const receiptKey='charts.acquisition.ack.v1',sessionKey='charts.acquisition.session-ack.v1',cooldownKey='charts.acquisition.retry.v1'
 let tail=Promise.resolve(),cooldown=0
 const get=(store,key)=>{try{return store?.getItem(key)}catch{return null}}
 const set=(store,key,v)=>{try{store?.setItem(key,v)}catch{}}
 return function send(body,{binding=null,fingerprint=null}={}){
  if(!body)return Promise.resolve(false)
  const task=tail.catch(()=>{}).then(async()=>{
   const t=now(),day=new Date(t).toISOString().slice(0,10),receipt=body.visitor+'|'+day
   const bound=binding&&fingerprint?receipt+'|'+fingerprint:null
   if(bound?get(sessionStorage,sessionKey)===bound:!binding&&get(storage,receiptKey)===receipt)return true
   if(t<Math.max(cooldown,Number(get(storage,cooldownKey))||0))return false
   const r=await fetcher('/account/api/acquisition',{method:'POST',headers:{'Content-Type':'application/json',...(binding?{'X-Charts-Session':binding}:{})},body:JSON.stringify(body),keepalive:true,signal:AbortSignal.timeout(5000)})
   if(r.status===429){
    const raw=r.headers.get('Retry-After'),n=raw===null?NaN:Number(raw),delay=Number.isFinite(n)?n*1000:raw?Date.parse(raw)-now():60000
    cooldown=now()+Math.max(1000,Number.isFinite(delay)?delay:60000);set(storage,cooldownKey,String(cooldown));return false
   }
   if(!r.ok)return false
   set(storage,receiptKey,receipt);if(bound)set(sessionStorage,sessionKey,bound)
   return true
  }).catch(()=>false)
  tail=task;return task
 }
}
if(typeof window!=='undefined'){
 if(document.querySelector('link[href*="/seo/guide.css"]')||/^\/[a-z]{2}(?:-[A-Za-z]+)?\/(?:assets|wallet-research)\//.test(location.pathname))void import('/ia-navigation.mjs?v=site-i18n-20261207').then(({mountIANavigation})=>mountIANavigation()).catch(()=>{});
 let local=null,session=null
 try{local=window.localStorage;session=window.sessionStorage}catch{}
 const send=createAcquisitionSender({storage:local,sessionStorage:session})
 let binding=null,generation=0
 async function submit(){
  const expected=binding,gen=generation,body=context()
  let fingerprint=null
  if(expected)try{fingerprint=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(expected))),x=>x.toString(16).padStart(2,'0')).join('')}catch{}
  if(gen!==generation)return
  void send(body,{binding:expected,fingerprint})
 }
 void submit()
 window.addEventListener('charts:acquisition-session',e=>{binding=e.detail?.binding??null;++generation;void submit()})
 window.addEventListener('pageshow',e=>{if(e.persisted)void submit()})
}
