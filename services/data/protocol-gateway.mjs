import {PROTOCOLS,validateProtocolMetrics} from '../../public/asset-protocol.mjs'
const ttl=60*60000
const maxBytes=1024*1024
const metric=x=>typeof x==='number'&&Number.isFinite(x)&&x>=0?x:null
export function normalizeProtocolPart(raw,slug){
 const p=Object.hasOwn(PROTOCOLS,slug)?PROTOCOLS[slug]:null
 if(!p||raw?.id!==p.id||raw.slug!==slug||raw.name!==p.name)throw Error('Protocol identity mismatch')
 return {d7:metric(raw.total7d),d30:metric(raw.total30d)}
}
export function createProtocolGateway({fetcher=fetch,now=Date.now}={}){
 const cache=new Map(),pending=new Map(),attempts=new Map()
 async function json(url){
  const response=await fetcher(url,{headers:{'Accept':'application/json','User-Agent':'CHATS public protocol data reader'},signal:AbortSignal.timeout(10000),redirect:'error'})
  if(!response.ok||!response.body)throw Error('Protocol source unavailable')
  const reader=response.body.getReader();let size=0,parts=[]
  try{for(;;){const x=await reader.read();if(x.done)break;size+=x.value.byteLength;if(size>maxBytes){await reader.cancel();throw Error('Protocol response too large')}parts.push(Buffer.from(x.value))}}finally{reader.releaseLock()}
  return JSON.parse(new TextDecoder().decode(Buffer.concat(parts)))
 }
 async function load(slug){
  if(!Object.hasOwn(PROTOCOLS,slug))throw Error('Unsupported protocol')
  const cached=cache.get(slug),at=now()
  if(cached&&at-cached.retrievedAt<ttl)return cached
  if(pending.has(slug))return pending.get(slug)
  if(at-(attempts.get(slug)??-Infinity)<ttl){if(cached&&at-cached.retrievedAt<86400000)return cached;throw Error('Protocol source unavailable')}
  attempts.set(slug,at)
  const base='https://api.llama.fi/summary/fees/'+slug+'?excludeTotalDataChart=true&excludeTotalDataChartBreakdown=true&dataType='
  const task=(async()=>{
   const result=await Promise.allSettled([json('https://api.llama.fi/tvl/'+slug).then(metric),json(base+'dailyFees').then(x=>normalizeProtocolPart(x,slug)),json(base+'dailyRevenue').then(x=>normalizeProtocolPart(x,slug))])
   const [tvl,fees,revenue]=result.map(r=>r.status==='fulfilled'?r.value:null)
   const data=validateProtocolMetrics({source:'DefiLlama',slug,currency:'USD',retrievedAt:now(),tvl,fees7d:fees?.d7??null,fees30d:fees?.d30??null,revenue7d:revenue?.d7??null,revenue30d:revenue?.d30??null},slug,now())
   cache.set(slug,data);return data
  })().catch(e=>{if(cached&&now()-cached.retrievedAt<86400000)return cached;throw e}).finally(()=>pending.delete(slug))
  pending.set(slug,task);return task
 }
 return {load}
}
