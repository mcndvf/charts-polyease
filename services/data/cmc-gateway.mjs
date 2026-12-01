import {CMC_IDS} from '../../public/asset-research.mjs'
const identities=new Map(Object.entries(CMC_IDS).map(([symbol,id])=>[id,symbol]))
const ttl=15*60*1000
const numeric=x=>typeof x==='number'&&Number.isFinite(x)&&x>=0?x:null
export function normalizeCmc(raw,now=Date.now()){
 const code=raw?.status?.error_code
 if((code!==0&&code!=='0')||!Array.isArray(raw.data)){
  const error=Error('Invalid CMC response')
  error.cmcSchema={rootType:raw===null?'null':Array.isArray(raw)?'array':typeof raw,statusCodeType:typeof raw?.status?.error_code,statusCode:Number.isInteger(raw?.status?.error_code)?raw.status.error_code:null,statusCodeIsZeroString:raw?.status?.error_code==='0',dataType:Array.isArray(raw?.data)?'array':raw?.data===null?'null':typeof raw?.data,numericDataKeys:raw?.data&&typeof raw.data==='object'?Object.keys(raw.data).filter(k=>/^\d+$/.test(k)).length:null,dataValueTypes:raw?.data&&typeof raw.data==='object'?[...new Set(Object.values(raw.data).slice(0,3).map(v=>Array.isArray(v)?'array':typeof v))]:null}
  throw error
 }
 const out=new Map()
 for(const x of raw.data){
  if(identities.get(x.id)!==x.symbol||x.is_active!==1||x.is_fiat!==0)continue
  const q=Array.isArray(x.quote)?x.quote.find(y=>y.symbol==='USD'&&y.id===2781):null
  const asOf=Date.parse(q?.last_updated)
  if(!q||!Number.isFinite(asOf)||asOf>now+60000||now-asOf>3600000)continue
  out.set(x.id,{id:x.id,symbol:x.symbol,asOf,rank:numeric(x.cmc_rank),circulating:numeric(x.circulating_supply),total:numeric(x.total_supply),max:numeric(x.max_supply),marketCap:numeric(q.market_cap),fdv:numeric(q.fully_diluted_market_cap),volume:numeric(q.volume_24h),dominance:numeric(q.market_cap_dominance)})
 }
 if(!out.size)throw Error('No verified CMC data')
 return out
}
export function createCmcGateway({key,fetcher=fetch,now=Date.now}={}){
 let cache=new Map(),last=-Infinity,pending=null
 async function load(id){
  if(!key||!identities.has(id))throw Error('CMC unavailable')
  if(now()-last>=ttl&&!pending){
   last=now()
   pending=(async()=>{
    const r=await fetcher('https://pro-api.coinmarketcap.com/v3/cryptocurrency/quotes/latest?id='+[...identities.keys()].join(',')+'&convert=USD',{headers:{'X-CMC_PRO_API_KEY':key,'Accept':'application/json'},redirect:'error',signal:AbortSignal.timeout(15000)})
    if(!r.ok){const error=Error('CMC unavailable');error.cmcHttpStatus=r.status;throw error}
    const raw=await r.text()
    if(raw.length>1024*1024)throw Error('CMC response too large')
    cache=normalizeCmc(JSON.parse(raw),now())
   })().catch(error=>{console.warn('CMC refresh failed',JSON.stringify({httpStatus:Number.isInteger(error?.cmcHttpStatus)?error.cmcHttpStatus:null,stage:error?.message==='Invalid CMC response'?'response_schema':error?.message==='No verified CMC data'?'identity_or_timestamp':error?.message==='CMC response too large'?'response_size':error?.name==='SyntaxError'?'json_parse':error?.name==='TimeoutError'?'timeout':error?.cmcHttpStatus?'upstream_http':'transport_or_runtime',schema:error?.cmcSchema??null,transportCode:typeof error?.cause?.code==='string'&&/^[A-Z0-9_]{1,80}$/.test(error.cause.code)?error.cause.code:null}));throw error}).finally(()=>{pending=null})
  }
  if(pending)await pending
  const x=cache.get(id)
  if(!x||now()-x.asOf>3600000)throw Error('CMC unavailable')
  return x
 }
 return {load}
}
