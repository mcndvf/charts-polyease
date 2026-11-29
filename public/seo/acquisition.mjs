// First-party, coarse acquisition attribution. Never transmit URLs, query text, or referrer paths.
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
 if(['/tradingview-alternative/','/compare/tradingview/','/hyperliquid-charts/','/pine-script/','/tradingview-migration/','/features/'].includes(path))return path
 if(/^\/(?:pro|v3|pine|markets|data|macro|portfolio|fundamentals|ai|reference-history)\/$/.test(path))return path
 if(/^\/(?:en|zh-Hans|zh-Hant|es|ko|pt-BR|tr|de|ja|fr|vi|id|ru|th|hi|ar|uk)\/(?:[a-z0-9-]+\/){0,3}$/.test(path))return path
 return '/other/'
}
const key='charts.acquisition.first.v1',visitorKey='charts.growth.visitor',maxAge=90*86400000
function context(){
 try{
  let visitor=localStorage.getItem(visitorKey)
  if(!/^[a-f0-9]{32}$/.test(visitor??'')){visitor=Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('');localStorage.setItem(visitorKey,visitor)}
  let first=null;try{first=JSON.parse(localStorage.getItem(key))}catch{}
  if(!first||first.visitor!==visitor||!Number.isFinite(first.at)||Date.now()-first.at>maxAge){
   if(location.pathname.startsWith('/account/'))return null
   first={visitor,at:Date.now(),source:classifySource(document.referrer,location.href)??'unknown',landing:publicLanding(location.pathname)}
   localStorage.setItem(key,JSON.stringify(first))
  }
  return {visitor,source:first.source,landing:first.landing}
 }catch{return null}
}
let inFlight=false,pending=false
async function submit(){
 if(inFlight){pending=true;return}
 const body=context();if(!body)return
 inFlight=true
 try{await fetch('/account/api/acquisition',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),keepalive:true,signal:AbortSignal.timeout(5000)})}catch{}
 finally{inFlight=false;if(pending){pending=false;void submit()}}
}
if(typeof window!=='undefined'){
 void submit()
 window.addEventListener('charts:acquisition-session',()=>void submit())
 window.addEventListener('pageshow',e=>{if(e.persisted)void submit()})
}
