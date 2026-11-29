import {readCatalog,readSpotCatalog,searchMarkets,marketCategories,describeMarket,marketSource,discoverPerpDexes,isEmptyHip3Catalog} from './market-catalog.mjs'
import {marketFetch,marketTransport} from './market-transport.mjs'
import {seedCoins,isSpotMarket} from './market.mjs'
import {t} from './i18n/runtime.mjs'
export const typeLabel=coin=>t(isSpotMarket(coin)?'Spot':'Perpetuals')
export const entryLabel=e=>(e.pair??e.coin)+' · '+typeLabel(e.coin)
export const categoryLabels={all:'全部',crypto:'加密货币',stock:'股票',index:'指数',etf:'ETF',commodity:'商品',forex:'外汇',other:'其他'}
export async function fetchMarketCatalog(fetcher=fetch,{onVenue}={}){
 const transport=await marketTransport()
 const {dexes,failed:discoveryFailed}=await discoverPerpDexes(async()=>{
  const res=await marketFetch(transport.info,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({type:'perpDexs'}),signal:AbortSignal.timeout(12000)},fetcher)
  if(!res.ok)throw Error('HTTP '+res.status);return res.json()
 })
 const sources=['',...dexes,'spot'],sourceLabel=dex=>dex==='spot'?'Spot':dex?dex.toUpperCase():'Hyperliquid'
 const fetchVenue=async dex=>{
  const q=dex==='spot'?{type:'spotMetaAndAssetCtxs'}:dex?{type:'metaAndAssetCtxs',dex}:{type:'metaAndAssetCtxs'}
  const res=await marketFetch(transport.info,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(q),signal:AbortSignal.timeout(12000)},fetcher)
  if(!res.ok)throw Error('HTTP '+res.status)
  const raw=await res.json()
  const entries=dex==='spot'?readSpotCatalog(raw):readCatalog(raw,dex)
  if(!entries.length&&!isEmptyHip3Catalog(raw,dex))throw Error('empty catalog')
  onVenue?.(dex,entries)
  return entries
 }
 const results=[]
 for(let i=0;i<sources.length;i+=2)results.push(...await Promise.allSettled(sources.slice(i,i+2).map(fetchVenue)))
 const entries=results.flatMap(r=>r.status==='fulfilled'?r.value:[])
 return {entries,failed:[...(discoveryFailed?['HIP-3']:[]),...results.flatMap((r,i)=>r.status==='rejected'?[sourceLabel(sources[i])]:[])]}
}
export function marketTypeControl(onChange){
 const el=document.createElement('select');el.setAttribute('aria-label',t('Market type'))
 for(const [v,label] of [['all','全部'],['spot','Spot'],['perp','Perpetuals']])el.add(new Option(t(label),v))
 el.onchange=()=>onChange(el.value)
 return el
}
// An existing select remains the source of the canonical exchange ID. Text
// fields (explicit lists/rules) are updated only by an explicit Add selection.
export function mountMarketPicker(target,{multiple=false,onPick=null}={}){
 const input=target.tagName==='INPUT',wrap=document.createElement('span'),search=document.createElement('input'),category=document.createElement('select'),status=document.createElement('small')
 
 search.type='search';search.placeholder=t('搜索市场');search.setAttribute('aria-label',t('搜索市场'));
 const select=input?document.createElement('select'):target
 const original=select.value
 let entries=seedCoins.map(c=>describeMarket(c)),loaded=false,job=null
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
  if(loaded||job)return job
  status.textContent=t('正在加载市场目录')
  job=fetchMarketCatalog(fetch,{onVenue:(dex,data)=>{entries=[...entries.filter(e=>marketSource(e.coin)!==dex),...data];if(search.value.trim())paint()}}).then(({entries:data,failed})=>{const merged=new Map(entries.filter(e=>failed.includes(marketSource(e.coin)==='spot'?'Spot':marketSource(e.coin)?marketSource(e.coin).toUpperCase():'Hyperliquid')||failed.includes('HIP-3')&&!!e.dex).map(e=>[e.coin,e]));for(const e of data)merged.set(e.coin,e);entries=[...merged.values()];loaded=!failed.length;status.textContent=failed.length?t('部分市场目录不可用')+' '+failed.join(', '):'';paint()}).catch(e=>status.textContent=e.message).finally(()=>job=null)
  return job
 }
 wrap.className='shared-market-picker';target.before(wrap);wrap.append(search,kind,category,select,status)
 if(input){wrap.after(target);const button=document.createElement('button');button.type='button';button.textContent=t(multiple?'Add market':'Select market');button.onclick=()=>{if(!select.value)return;const next=multiple?[...new Set([...target.value.split(',').map(x=>x.trim()).filter(Boolean),select.value])].join(','):select.value;if(next.length>target.maxLength&&target.maxLength>0)return;target.value=next;target.dispatchEvent(new Event('change'));onPick?.(select.value)};wrap.insertBefore(button,status)}
 if(!input&&original)select.value=original
 search.oninput=()=>{paint();void load()};wrap.addEventListener('focusin',()=>void load());select.addEventListener('pointerdown',()=>void load())
 paint()
 return {load,entries:()=>entries,wrap,select}
}
