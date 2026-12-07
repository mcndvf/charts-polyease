import {isFinancial,isScalarFinancial,financialSymbol} from './financial-symbols.mjs'
import {readCatalog,readSpotCatalog,searchMarkets,marketCategories,describeMarket,marketSource,discoverPerpDexes,isEmptyHip3Catalog} from './market-catalog.mjs'
import {marketFetch,marketTransport,historyRetryDelay,CHART_HISTORY_TIMEOUT_MS} from './market-transport.mjs'
import {combinePerpCatalogs,readPerpContexts,settleCatalogSources,createCatalogRateGate} from './hl-catalog-batch.mjs'
import {seedCoins,isSpotMarket} from './market.mjs'
import {t} from './i18n/runtime.mjs'
export const typeLabel=coin=>t(financialSymbol(coin)?.category==='index'?'指数':isScalarFinancial(coin)?'经济数据':isFinancial(coin)?'指数':isSpotMarket(coin)?'Spot':'Perpetuals')
export const entryLabel=e=>(e.pair??e.coin)+' · '+typeLabel(e.coin)
export const categoryLabels={all:'全部',crypto:'加密货币',stock:'股票',index:'指数',etf:'ETF',commodity:'商品',forex:'外汇',economic:'经济数据',other:'其他'}
export async function fetchMarketCatalog(fetcher=fetch,{onVenue,getPerpSocket,reuseVenues}={}){
 const transport=await marketTransport()
 const rateGate=createCatalogRateGate()
 const {dexes,failed:discoveryFailed,rateLimit:discoveryLimit}=await discoverPerpDexes(()=>rateGate(async()=>{
  const res=await marketFetch(transport.info,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({type:'perpDexs'}),signal:AbortSignal.timeout(12000)},fetcher)
  if(!res.ok)throw Object.assign(Error('HTTP '+res.status),{status:res.status,retryAfter:res.headers.get('Retry-After')});return res.json()
 }))
 const allSources=['',...dexes,'spot'],reused=new Map(allSources.flatMap(dex=>{const entry=reuseVenues?.get(dex);return entry&&Date.now()-entry.at>=0&&Date.now()-entry.at<300000?[[dex,entry.rows]]:[]})),sources=allSources.filter(dex=>!reused.has(dex)),sourceLabel=dex=>dex==='spot'?'Spot':dex?dex.toUpperCase():'Hyperliquid'
 const decode=(raw,dex)=>{
  const entries=dex==='spot'?readSpotCatalog(raw):readCatalog(raw,dex)
  if(!entries.length&&!isEmptyHip3Catalog(raw,dex))throw Error('empty catalog')
  return entries
 }
 const fetchVenue=async (dex,raw)=>{
  let entries
  if(raw)try{entries=decode(raw,dex)}catch{/* Original REST fallback */}
  if(!entries){
   const q=dex==='spot'?{type:'spotMetaAndAssetCtxs'}:dex?{type:'metaAndAssetCtxs',dex}:{type:'metaAndAssetCtxs'}
   entries=await rateGate(async()=>{
    const res=await marketFetch(transport.info,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(q),signal:AbortSignal.timeout(CHART_HISTORY_TIMEOUT_MS)},fetcher,{module:'catalog',waitForRefund:true,waitForBudget:true})
    if(!res.ok)throw Object.assign(Error('HTTP '+res.status),{status:res.status,retryAfter:res.headers.get('Retry-After')})
    return decode(await res.json(),dex)
   })
  }
  onVenue?.(dex,entries)
  return entries
 }
 let combined=new Map(),spotJob=null,batchLimit=discoveryLimit??null
 // Only the workspace can supply its already-connected public market
 // socket. Standalone pickers and scanner evidence retain their REST path.
 const socket=getPerpSocket?.()
 if(!discoveryFailed&&sources.filter(d=>d!=='spot').length>1&&socket?.readyState===1){
  if(sources.includes('spot'))spotJob=fetchVenue('spot').then(value=>({status:'fulfilled',value}),reason=>({status:'rejected',reason}))
  try{
   const metas=await rateGate(()=>marketFetch(transport.info,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({type:'allPerpMetas'}),signal:AbortSignal.timeout(CHART_HISTORY_TIMEOUT_MS)},fetcher,{module:'catalog',waitForRefund:true,waitForBudget:true}).then(r=>{if(!r.ok)throw Object.assign(Error('HTTP '+r.status),{status:r.status,retryAfter:r.headers.get('Retry-After')});return r.json()}))
   const snapshot=await readPerpContexts(socket,{timeoutMs:4000})
   if(socket===getPerpSocket?.()&&socket.readyState===1)combined=combinePerpCatalogs(metas,snapshot,sources.filter(d=>d!=='spot'))
  }catch(e){if(e.status===429)batchLimit=e}
 }
 const results=await settleCatalogSources(sources,dex=>{if(discoveryLimit||batchLimit&&dex!=='spot'&&!combined.has(dex))throw batchLimit;return fetchVenue(dex,combined.get(dex))},spotJob)
 const completed=new Map(sources.flatMap((dex,i)=>results[i].status==='fulfilled'?[[dex,results[i].value]]:[]))
 const entries=allSources.flatMap(dex=>reused.get(dex)??completed.get(dex)??[])
 const retryMs=Math.max(discoveryLimit?historyRetryDelay(discoveryLimit)??0:0,...results.map(r=>r.status==='rejected'&&r.reason?.status===429?historyRetryDelay(r.reason)??0:0))
 return {entries,...(retryMs?{retryMs}:{}),failed:[...(discoveryFailed?['HIP-3']:[]),...results.flatMap((r,i)=>r.status==='rejected'?[sourceLabel(sources[i])]:[])]}
}
export function marketTypeControl(onChange){
 const el=document.createElement('select');el.setAttribute('aria-label',t('Market type'))
 for(const [v,label] of [['all','全部'],['spot','Spot'],['perp','Perpetuals']])el.add(new Option(t(label),v))
 el.onchange=()=>onChange(el.value)
 return el
}
// An existing select remains the source of the canonical exchange ID. Text
// fields (explicit lists/rules) are updated only by an explicit Add selection.
export function mountMarketPicker(target,{multiple=false,onPick=null,getPerpSocket}={}){
 const input=target.tagName==='INPUT',wrap=document.createElement('span'),search=document.createElement('input'),category=document.createElement('select'),status=document.createElement('small')
 
 search.type='search';search.placeholder=t('搜索市场');search.setAttribute('aria-label',t('搜索市场'));
 const select=input?document.createElement('select'):target
 const original=select.value
 let entries=seedCoins.map(c=>describeMarket(c)),loaded=false,job=null,retryAt=0
 const reuseVenues=new Map()
 const paint=()=>{
  const old=select.value,filtered=searchMarkets(entries,{query:search.value,type:kind.value,category:category.value})
  select.replaceChildren(...filtered.map(e=>new Option(entryLabel(e),e.coin)))
  if(!input&&select.disabled&&old&&!filtered.some(e=>e.coin===old)){select.add(new Option(old+' · '+typeLabel(old),old));select.value=old}
  else if(filtered.some(e=>e.coin===old))select.value=old
  else if(!input&&old&&!search.value&&kind.value==='all'&&category.value==='all'){select.add(new Option(old+' · '+typeLabel(old),old));select.value=old}
  if(!input&&select.value!==old)select.dispatchEvent(new Event('change'))
 }
 const kind=marketTypeControl(()=>{paint();void load()})
 category.setAttribute('aria-label',t('资产类别'));for(const key of marketCategories)category.add(new Option(t(categoryLabels[key]),key))
 category.onchange=()=>{paint();void load()}
 async function load(){
  if(loaded||job||Date.now()<retryAt)return job
  status.textContent=t('正在加载市场目录')
  job=fetchMarketCatalog(fetch,{getPerpSocket,reuseVenues,onVenue:(dex,data)=>{reuseVenues.set(dex,{rows:data,at:Date.now()});entries=[...entries.filter(e=>marketSource(e.coin)!==dex),...data];if(search.value.trim())paint()}}).then(({entries:data,failed,retryMs})=>{const merged=new Map(entries.filter(e=>failed.includes(marketSource(e.coin)==='spot'?'Spot':marketSource(e.coin)?marketSource(e.coin).toUpperCase():'Hyperliquid')||failed.includes('HIP-3')&&!!e.dex).map(e=>[e.coin,e]));for(const e of data)merged.set(e.coin,e);entries=[...merged.values()];loaded=!failed.length;if(!loaded)retryAt=Date.now()+Math.max(30000,retryMs??0);status.textContent=failed.length?t('部分市场目录不可用')+' '+failed.join(', '):'';paint()}).catch(e=>{retryAt=Date.now()+30000;status.textContent=e.message}).finally(()=>job=null)
  return job
 }
 wrap.className='shared-market-picker';target.before(wrap);wrap.append(search,kind,category,select,status)
 if(input){wrap.after(target);const button=document.createElement('button');button.type='button';button.textContent=t(multiple?'Add market':'Select market');button.onclick=()=>{if(!select.value)return;const next=multiple?[...new Set([...target.value.split(',').map(x=>x.trim()).filter(Boolean),select.value])].join(','):select.value;if(next.length>target.maxLength&&target.maxLength>0)return;target.value=next;target.dispatchEvent(new Event('change'));onPick?.(select.value)};wrap.insertBefore(button,status)}
 if(!input&&original)select.value=original
 search.oninput=()=>{paint();void load()};wrap.addEventListener('focusin',()=>void load());select.addEventListener('pointerdown',()=>void load())
 paint()
 return {load,entries:()=>entries,wrap,select}
}
