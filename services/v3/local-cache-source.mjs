// Read-only adapter for the private, observed-minute archive. No market API
// fallback, no public entitlement implied by the existence of a local copy.
import {exportPrivateHistory,aggregateObservedMinutes} from './private-history.mjs'
import {minuteAssets,minuteSeries} from './minute-history.mjs'
import {DatabaseSync} from 'node:sqlite'
import {dirname,join} from 'node:path'
import {readPrivateLive} from './private-live-source.mjs'
import {requiredPeriods} from '../../public/v3/market-data.mjs'
import {candleOnly,periods} from '../../public/v3/rules.mjs'
import {market} from '../../public/market.mjs'
import {isPineAlert,validatePineAlert} from '../../public/v3/pine-alert-expression.mjs'
export function createLocalCacheAlertSource({database,now=Date.now,read=exportPrivateHistory,revision=read===exportPrivateHistory?archiveRevision:null,liveFile=join(dirname(database??''),'v3-forming.json'),readLive=readPrivateLive}={}){
 if(typeof database!=='string'||!database||database===':memory:')throw Error('private archive path required')
 let at=null,cycle=new Map(),live=null;const snapshots=new Map()
 async function loadUniverse(){
  at=now();cycle=new Map();live=null
  return minuteAssets.map(coin=>({market:market(coin)}))
 }
 async function minutes(coin){
  if(!minuteAssets.includes(coin)||at===null)throw Error('local cache market unavailable')
  if(!cycle.has(coin))cycle.set(coin,(async()=>{
   const key=revision?.(database,coin,at),prior=snapshots.get(coin)
   if(key!==undefined&&prior?.key===key&&at-prior.checked<60000)return prior.data
   const data=await read({database,coin,period:'1m',asOf:at,includeStability:false,includeTimeline:false})
   if(key!==undefined)snapshots.set(coin,{key,data,checked:at})
   return data
  })())
  const data=await cycle.get(coin)
  const conflicts=data.coverage.conflictTimestamps??[]
  if(data.coverage.revisionConflicts!==conflicts.length||!Array.isArray(conflicts)||conflicts.some(t=>!Number.isSafeInteger(t)||t%60000!==0))throw Error('local cache has conflicting observations without valid timestamps')
  return {rows:data.inputs.bars['1m'],conflicts}
 }
 async function loadBars(coin,requested,count=500){
  const {rows,conflicts}=await minutes(coin),bars={},coverage={}
  for(const p of requested){
   const interval=periods[p]
   if(!interval)throw Error('local cache timeframe unavailable')
   const complete=p==='1m'?rows:aggregateObservedMinutes(rows,p).bars
   // The existing evaluator handles warmup and history gaps. Never substitute
   // an old candle for the latest elapsed bucket or backdate its availability.
   const selected=complete.filter(r=>r.availableAt<=at&&r.timestamp+interval<=at).slice(-count)
   if(selected.at(-1)?.timestamp!==Math.floor(at/interval)*interval-interval)throw Error('local cache stale or missing latest candle')
   // Do not permanently poison an asset because of a conflicting minute outside
   // the exact input window. Any conflict in a selected bucket/window still
   // fails closed. Historical archives and first-observed values stay intact.
   if(conflicts.some(t=>t>=selected[0].timestamp&&t<selected.at(-1).timestamp+interval))throw Error('local cache has conflicting observations in required window')
   bars[p]=selected;coverage[p]={count:selected.length,archiveRevisionConflicts:conflicts.length,windowRevisionConflicts:0,first:selected[0].timestamp,last:selected.at(-1).timestamp,missing:(selected.at(-1).timestamp-selected[0].timestamp)/interval+1-selected.length}
  }
  return {asset:coin,bars,coverage,errors:[]}
 }
 async function loader(entry,rule){
  if(!['confirmed','provisional'].includes(rule.evaluationMode)||!(isPineAlert(rule.expression)?rule.evaluationMode==='confirmed':candleOnly(rule)))throw Error('local cache supports elapsed candle rules only, or explicitly selected forming candle rules')
  const ownPeriods=requiredPeriods(rule.expression),refs=requiredPeriods(rule.expression,'BTC')
  const count=isPineAlert(rule.expression)?validatePineAlert(rule.expression).lookback:500
  const own=await loadBars(entry.market.coin,ownPeriods,count),reference=refs.length?await loadBars('BTC',refs):null
  if(rule.evaluationMode==='provisional'){
   live??=readLive(liveFile,at)
   const feed=await live
   function addProvisional(out,coin,ps){
    out.provisionalBars={}
    for(const p of ps){const r=feed.get(coin+'|'+p);if(!r)throw Error('Private forming candle unavailable or stale');out.provisionalBars[p]=r}
   }
   addProvisional(own,entry.market.coin,ownPeriods)
   if(reference)addProvisional(reference,'BTC',refs)
  }
  return {...own,references:reference?{BTC:reference}:{}}
 }
 return {loadUniverse,loader,interval:2000}
}

// The immutable archive grows by insert only. Use the latest capture id and
// digest to avoid re-parsing the full archive on every 2-second tick. Never
// cache failures; a newly captured row invalidates the snapshot.
function archiveRevision(database,coin,at){
 const db=new DatabaseSync(database,{readOnly:true})
 try{const r=db.prepare('SELECT id,digest FROM history_captures WHERE series=? AND captured<=? ORDER BY captured DESC,id DESC LIMIT 1').get(minuteSeries(coin),at)
 return r?String(r.id)+':'+r.digest:'empty'
 }finally{db.close()}
}
