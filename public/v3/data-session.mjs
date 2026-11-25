// Private browser/worker cache. Rate budgets are deliberately below the exchange IP limit.
// No request is made on cache hits; no historical availability is backdated.
import {normalizeHistory,sameCandle} from '../market.mjs';
import {periods} from './rules.mjs';
import {info,universe,requiredPeriods} from './market-data.mjs';
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
export function createWeightedFetcher({fetcher=fetch,budget=600,windowMs=60000,now=Date.now,sleep=wait}={}){
 if(!Number.isInteger(budget)||budget<30||budget>1200)throw Error('Invalid request budget');
 let reservations=[],tail=Promise.resolve(),blockedUntil=0;
 const stats={requests:0,reservedWeight:0,limited:0};
 async function limited(url,options){
  const body=JSON.parse(options.body),r=body.req,interval=periods[r?.interval];
  const weight=body.type==='candleSnapshot'&&interval?20+Math.ceil((Math.ceil((r.endTime-r.startTime)/interval)+2)/60):20;
  if(weight>budget)throw Error('Request exceeds rate budget');
  const reserve=tail.then(async()=>{
   while(true){
    if(options.signal?.aborted)throw Error('Request canceled');
    const t=now();reservations=reservations.filter(x=>t-x.at<windowMs);
    const total=reservations.reduce((s,x)=>s+x.weight,0);
    if(t>=blockedUntil&&total+weight<=budget){reservations.push({at:t,weight});stats.requests++;stats.reservedWeight+=weight;return}
    const until=Math.max(blockedUntil,reservations[0]?reservations[0].at+windowMs:t);
    await sleep(Math.max(1,Math.min(1000,until-t)));
   }
  });
  tail=reserve.catch(()=>{});await reserve;
  // Start the network timeout after admission, not during the rate-limit wait.
  const response=await fetcher(url,{...options,signal:options.signal?AbortSignal.any([options.signal,AbortSignal.timeout(20000)]):AbortSignal.timeout(20000)});
  if(response.status===429){stats.limited++;blockedUntil=Math.max(blockedUntil,now()+windowMs)}
  return response;
 }
 return {fetcher:limited,stats};
}
export function createDataSession({fetcher=fetch,now=Date.now,count=500,budget=600,sleep=wait,cacheLimit=1000}={}){
 const rate=createWeightedFetcher({fetcher,now,budget,sleep}),series=new Map(),inflight=new Map();
 let contexts=null,contextRequest=null;
 const stats={cacheHits:0,fullLoads:0,incrementalLoads:0,revisions:0};
 async function markets(force=false,signal){
  if(!force&&contexts&&now()-contexts.at<120000)return contexts.entries;
  if(!contextRequest)contextRequest=universe((url,opts)=>rate.fetcher(url,{...opts,signal})).then(entries=>{contexts={at:now(),entries};return entries}).finally(()=>{contextRequest=null});
  return contextRequest;
 }
 async function candles(coin,period,{signal}={}){
  const interval=periods[period];if(!interval)throw Error('Unsupported period');
  const key=coin+'|'+period,old=series.get(key),end=now(),expected=Math.floor(end/interval)*interval-interval;
  if(old?.rows.at(-1)?.timestamp===expected&&end-old.checked<interval){
   stats.cacheHits++;return old;
  }
  if(inflight.has(key))return inflight.get(key);
  const run=(async()=>{
   const incremental=old?.rows.length&&expected-old.rows.at(-1).timestamp<=Math.min(120,count)*interval;
   const start=incremental?Math.max(end-count*interval,old.rows.at(-1).timestamp-interval):end-count*interval;
   stats[incremental?'incrementalLoads':'fullLoads']++;
   const raw=await info({type:'candleSnapshot',req:{coin,interval:period,startTime:start,endTime:end}},(url,opts)=>rate.fetcher(url,{...opts,signal})),availableAt=now();
   const history=normalizeHistory(raw,{coin,period}),map=new Map((incremental?old.rows:[]).map(r=>[r.timestamp,r]));
   for(const r of history.rows.filter(x=>x.timestamp+interval<=end)){
    const prior=map.get(r.timestamp);if(prior&&sameCandle(prior,r))continue;
    if(prior)stats.revisions++;
    map.set(r.timestamp,{...r,confirmed:true,availableAt,source:'Hyperliquid candleSnapshot'});
   }
   const rows=[...map.values()].sort((a,b)=>a.timestamp-b.timestamp).slice(-count);
   const result={checked:availableAt,rows,coverage:{count:rows.length,first:rows[0]?.timestamp??null,last:rows.at(-1)?.timestamp??null,rejected:history.rejected,missing:rows.length?Math.max(0,(rows.at(-1).timestamp-rows[0].timestamp)/interval+1-rows.length):0}};
   series.delete(key);series.set(key,result);while(series.size>cacheLimit)series.delete(series.keys().next().value);return result;
  })().finally(()=>inflight.delete(key));
  inflight.set(key,run);return run;
 }
 async function load(entry,rule,{signal}={}){
  const bars={},coverage={},errors=[],references={};
  // Parallel within one market; the same global session budget applies to every request.
  const referenceBars={},referenceCoverage={},referenceErrors=[];
  await Promise.all([...requiredPeriods(rule.expression).map(period=>({coin:entry.market.coin,period,reference:false})),...requiredPeriods(rule.expression,'BTC').map(period=>({coin:'BTC',period,reference:true}))].map(async ({coin,period,reference})=>{
   const target=reference?referenceBars:bars,cover=reference?referenceCoverage:coverage,fail=reference?referenceErrors:errors;
   try{const data=await candles(coin,period,{signal});target[period]=data.rows;cover[period]=data.coverage}
   catch(e){fail.push({period,error:e.message});target[period]=[]}
  }));
  if(Object.keys(referenceBars).length)references.BTC={asset:'BTC',bars:referenceBars,coverage:referenceCoverage,errors:referenceErrors};
  if(signal?.aborted)throw Error('Scan canceled');
  let current;
  try{current=(await markets(false,signal)).find(x=>x.market.id===entry.market.id)}catch(e){errors.push({source:'context',error:e.message})}
  const obs=(value,source)=>current?[{time:current.observedAt,availableAt:current.observedAt,value,source}]:[];
  return {bars,coverage,errors,references,funding:obs(current?.funding??null,'Hyperliquid metaAndAssetCtxs (observed current rate)'),openInterest:obs(current?.openInterest??null,'Hyperliquid metaAndAssetCtxs (base units)'),basis:obs(current?.markPx>0&&current?.oraclePx>0?current.markPx/current.oraclePx-1:null,'Hyperliquid mark/oracle observed basis')};
 }
 return {markets,candles,load,stats,rateStats:rate.stats};
}
