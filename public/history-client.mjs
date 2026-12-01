import {browserHistoryStore,createHistoryArchive,nativeHistoryAvailable,validateArchiveRows,historyRange,historyKey} from './history-archive.mjs'
import {binanceMarket} from './market.mjs'
import {checkEntitlement} from './data/registry.mjs'
const sharedAllowed=coin=>checkEntitlement(binanceMarket(coin)?coin.startsWith('BINANCE:SPOT:')?'binance-spot':'binance-usdm':'hyperliquid-rest','serverPublic').allowed
// Same-origin shared archive first. Missing/unavailable/unauthorized sources
// retain direct exchange access. No wallet or script is transmitted.
export function createHistoryClient({fetchPage,fetcher=fetch,store=browserHistoryStore(),now=Date.now,locks=globalThis.navigator?.locks,entitled=sharedAllowed}={}){
 const local=createHistoryArchive({store,fetchPage,now,canFetch:nativeHistoryAvailable,lock:locks?(key,fn)=>locks.request('charts-closed-history:'+key,fn):undefined})
 const unavailable=new Map(),pending=new Map()
 return {async get(spec,depth,t=now()){
  const {start,end}=historyRange(spec,t,depth),venue=binanceMarket(spec.coin)?spec.coin.split(':').slice(0,2).join(':'):'Hyperliquid'
  if(entitled(spec.coin)&&!(unavailable.get(venue)>now())){
   const q=new URLSearchParams({coin:spec.coin,period:spec.period,start:String(start),end:String(end)}),key=q.toString()
   // Only share the identical public HTTP read while it is outstanding.
   // Direct fallback keeps each caller's own priority and archive contract.
   let task=pending.get(key);const joined=!!task
   if(!task){
    task=(async()=>{
     try{
      const r=await fetcher('/history/api/candles?'+q,{signal:AbortSignal.timeout(45000),cache:'no-store',credentials:'omit'})
      if(r.ok){
       const body=await r.json(),rows=validateArchiveRows(body.rows,spec,start,end,now())
       if(rows.length)await store.put(historyKey(spec),rows)
       return rows
      }else if([403,404].includes(r.status))unavailable.set(venue,now()+300000)
      else throw Object.assign(Error('Shared historical data temporarily unavailable'),{status:r.status})
     }catch(e){if(e.status)throw e;unavailable.set(venue,now()+60000)}
     return null
    })().finally(()=>pending.delete(key));pending.set(key,task)
   }
   const rows=await task
   if(rows!==null)return joined?structuredClone(rows):rows
  }
  return (await local.get(spec,start,end)).rows
 }}
}
