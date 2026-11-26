// Read-only adapter for the private, observed-minute archive. No market API
// fallback, no public entitlement implied by the existence of a local copy.
import {exportPrivateHistory,aggregateObservedMinutes} from './private-history.mjs'
import {minuteAssets} from './minute-history.mjs'
import {requiredPeriods} from '../../public/v3/market-data.mjs'
import {candleOnly,periods} from '../../public/v3/rules.mjs'
import {market} from '../../public/market.mjs'
export function createLocalCacheAlertSource({database,now=Date.now,read=exportPrivateHistory}={}){
 if(typeof database!=='string'||!database||database===':memory:')throw Error('private archive path required')
 let at=null,cycle=new Map()
 async function loadUniverse(){
  at=now();cycle=new Map()
  return minuteAssets.map(coin=>({market:market(coin)}))
 }
 async function minutes(coin){
  if(!minuteAssets.includes(coin)||at===null)throw Error('local cache market unavailable')
  if(!cycle.has(coin))cycle.set(coin,read({database,coin,period:'1m',asOf:at,includeStability:false,includeTimeline:false}))
  const data=await cycle.get(coin)
  if(data.coverage.revisionConflicts)throw Error('local cache has conflicting observations')
  return data.inputs.bars['1m']
 }
 async function loadBars(coin,requested){
  const rows=await minutes(coin),bars={},coverage={}
  for(const p of requested){
   const interval=periods[p]
   if(!interval)throw Error('local cache timeframe unavailable')
   const complete=p==='1m'?rows:aggregateObservedMinutes(rows,p).bars
   // The existing evaluator handles warmup and history gaps. Never substitute
   // an old candle for the latest elapsed bucket or backdate its availability.
   const selected=complete.filter(r=>r.availableAt<=at&&r.timestamp+interval<=at).slice(-500)
   if(selected.at(-1)?.timestamp!==Math.floor(at/interval)*interval-interval)throw Error('local cache stale or missing latest candle')
   bars[p]=selected;coverage[p]={count:selected.length,first:selected[0].timestamp,last:selected.at(-1).timestamp,missing:(selected.at(-1).timestamp-selected[0].timestamp)/interval+1-selected.length}
  }
  return {asset:coin,bars,coverage,errors:[]}
 }
 async function loader(entry,rule){
  if(rule.evaluationMode!=='confirmed'||!candleOnly(rule))throw Error('local cache supports elapsed candle rules only')
  const own=await loadBars(entry.market.coin,requiredPeriods(rule.expression))
  const refs=requiredPeriods(rule.expression,'BTC')
  return {...own,references:refs.length?{BTC:await loadBars('BTC',refs)}:{}}
 }
 return {loadUniverse,loader}
}
