// Chart coin -> one live PolyEase prediction market. Only coins with liquid crypto price markets are mapped;
// everything else returns null so the chart keeps the generic "browse" entry.
export const RELATED_QUERIES=Object.freeze({BTC:'bitcoin',ETH:'ethereum',SOL:'solana',XRP:'xrp',DOGE:'dogecoin',HYPE:'hyperliquid'})
export const SLUG=/^[a-z0-9][a-z0-9-]{2,180}$/
export function pickRelated(markets){
 if(!Array.isArray(markets))return null
 const live=markets.filter(m=>m&&m.tradingState==='OPEN'&&typeof m.slug==='string'&&SLUG.test(m.slug)&&typeof m.question==='string'&&Number.isFinite(m.volume24h)&&m.volume24h>0)
 live.sort((a,b)=>b.volume24h-a.volume24h)
 const m=live[0];if(!m)return null
 const p=Number(m.probability)
 return {slug:m.slug,question:m.question.slice(0,200),eventTitle:typeof m.eventTitle==='string'?m.eventTitle.slice(0,200):null,probability:Number.isFinite(p)&&p>=0&&p<=1?p:null}
}
export function createRelatedMarkets({fetcher=fetch,now=Date.now,ttl=5*60000,errorTtl=60000,base='https://polyease.app'}={}){
 const cache=new Map(),pending=new Map()
 async function get(coin){
  const q=RELATED_QUERIES[coin];if(!q)return null
  const hit=cache.get(coin);if(hit&&hit.until>now())return hit.value
  if(pending.has(coin))return pending.get(coin)
  const job=(async()=>{
   try{
    const r=await fetcher(base+'/api/v1/markets/search?q='+encodeURIComponent(q),{signal:AbortSignal.timeout(8000),headers:{accept:'application/json'}})
    if(!r.ok)throw Error('http_'+r.status)
    const value=pickRelated((await r.json())?.markets)
    cache.set(coin,{value,until:now()+ttl});return value
   }catch{cache.set(coin,{value:hit?.value??null,until:now()+errorTtl});return hit?.value??null}
   finally{pending.delete(coin)}
  })()
  pending.set(coin,job);return job
 }
 return {get}
}
