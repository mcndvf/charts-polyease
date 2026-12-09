import {createFinancialReferenceReader} from './financial-reference.mjs';
// Private browser/worker cache. Rate budgets are deliberately below the exchange IP limit.
// No request is made on cache hits; no historical availability is backdated.
import {normalizeHistory,normalizeCandle,sameCandle} from '../market.mjs';
import {periods} from './rules.mjs';
import {infoFetch,historyRetryDelay,CHART_HISTORY_TIMEOUT_MS} from '../market-transport.mjs';
import {info,universe,requiredPeriods} from './market-data.mjs';
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
export function createWeightedFetcher({fetcher=fetch,budget=600,windowMs=60000,now=Date.now,sleep=wait,sharedGateway=false}={}){
 if(!Number.isInteger(budget)||budget<30||budget>1200)throw Error('Invalid request budget');
 let reservations=[],tail=Promise.resolve(),blockedUntil=0;
 const stats={requests:0,reservedWeight:0,limited:0};
 async function limited(url,options){
  if(sharedGateway||url==='/gateway/market/info')return fetcher(url,options);
  const body=JSON.parse(options.body),r=body.req,interval=periods[r?.interval];
  const sharedCandleWait=typeof window!=='undefined'&&fetcher===globalThis.fetch&&body.type==='candleSnapshot'
  const weight=body.type==='candleSnapshot'&&interval?20+Math.ceil((Math.ceil((r.endTime-r.startTime)/interval)+2)/60):20;
  if(weight>budget)throw Error('Request exceeds rate budget');
  const reserve=tail.then(async()=>{
   while(true){
    if(options.signal?.aborted)throw Error('Request canceled');
    const t=now();reservations=reservations.filter(x=>x.pending||t-x.at<windowMs);
    const total=reservations.reduce((s,x)=>s+x.weight,0);
    if(t>=blockedUntil&&total+weight<=budget){const debit={at:t,weight,pending:sharedCandleWait};reservations.push(debit);stats.requests++;stats.reservedWeight+=weight;return debit}
    const expires=reservations.filter(x=>!x.pending).map(x=>x.at+windowMs);
    const until=Math.max(blockedUntil,expires.length?Math.min(...expires):t+1000);
    await sleep(Math.max(1,Math.min(1000,until-t)));
   }
  });
  tail=reserve.catch(()=>{});const debit=await reserve;
  // Start the network timeout after admission, not during the rate-limit wait.
  // The scanner owns its 600-weight lane, but the shared browser ledger also
  // protects positions and trading. Wait for admission there, rather than
  // repeatedly failing each candle at the same local limit. Keep the scanner
  // debit live while waiting so a long wait cannot free its own quota early.
  let response;
  try{
   const timeout=AbortSignal.timeout(sharedCandleWait?CHART_HISTORY_TIMEOUT_MS:20000);
   response=await infoFetch(url,{...options,signal:options.signal?AbortSignal.any([options.signal,timeout]):timeout},fetcher,sharedCandleWait?{waitForBudget:true,waitForRefund:true,module:'chart-history'}:undefined);
  }finally{if(sharedCandleWait){debit.at=now();debit.pending=false}}
  if(response.status===429){
   stats.limited++;
   const delay=historyRetryDelay({status:429,retryAfter:response.headers.get('Retry-After')},1,now());
   if(response.headers.get('X-Charts-Rate-Limit')==='local'){
    // The shared browser quota rejected admission before any upstream call.
    debit.weight=0;blockedUntil=Math.max(blockedUntil,now()+delay);
   }else blockedUntil=Math.max(blockedUntil,now()+windowMs,now()+delay);
  }else if(response.ok&&body.type==='candleSnapshot'&&interval){
   // Refund only validated successful response-dependent weight, never
   // timeouts/errors or ambiguous data. Keep the admission ceiling unchanged.
   try{
    const rows=await response.clone().json();
    if(Array.isArray(rows)&&rows.length<=5001&&rows.every(x=>normalizeCandle(x,{coin:r.coin,period:r.interval})))debit.weight=20+Math.ceil(rows.length/60);
   }catch{}
  }
  return response;
 }
 return {fetcher:limited,stats};
}
export function createDataSession({fetcher=fetch,now=Date.now,count=500,budget=600,sleep=wait,cacheLimit=1000,sharedGateway=false,includeSpot=false,includeXYZ=false,includeHIP3=false,dexes=null,financialReader,sharedRate}={}){
 const readFinancial=financialReader??createFinancialReferenceReader({fetcher,now});
 const rate=sharedRate??createWeightedFetcher({fetcher,now,budget,sleep,sharedGateway}),series=new Map(),inflight=new Map();
 let contexts=null,contextRequest=null;
 const stats={cacheHits:0,fullLoads:0,incrementalLoads:0,revisions:0,streamElapsed:0,streamForming:0,streamRejected:0};
 async function markets(force=false,signal){
  if(!force&&contexts&&now()-contexts.at<120000)return contexts.entries;
  if(!contextRequest)contextRequest=universe((url,opts)=>rate.fetcher(url,{...opts,signal}),{includeSpot,includeXYZ,includeHIP3,dexes}).then(entries=>{const byId=new Map();for(const e of entries)if(!byId.has(e.market.id))byId.set(e.market.id,e);contexts={at:now(),entries,byId};return entries}).finally(()=>{contextRequest=null});
  return contextRequest;
 }
 async function candles(coin,period,{signal,includeProvisional=false}={}){
  const interval=periods[period];if(!interval)throw Error('Unsupported period');
  const key=coin+'|'+period,old=series.get(key),end=now(),expected=Math.floor(end/interval)*interval-interval;
  if(old?.rows.at(-1)?.timestamp===expected&&end-old.checked<interval&&(!includeProvisional||old.provisional?.timestamp===expected+interval&&end-old.provisional.availableAt<10000)){
   stats.cacheHits++;return old;
  }
  if(inflight.has(key))return inflight.get(key);
  const run=(async()=>{
   const incremental=old?.rows.length&&expected-old.rows.at(-1).timestamp<=Math.min(120,count)*interval;
   const start=incremental?Math.max(end-count*interval,old.rows.at(-1).timestamp-interval):end-count*interval;
   stats[incremental?'incrementalLoads':'fullLoads']++;
   const raw=await info({type:'candleSnapshot',req:{coin,interval:period,startTime:start,endTime:end}},(url,opts)=>rate.fetcher(url,{...opts,signal:signal&&opts.signal?AbortSignal.any([signal,opts.signal]):signal??opts.signal})),availableAt=now(),observedAt=raw.sourceObservedAt??availableAt;
   const sourceTimes=new Map(raw.map(r=>[Number(r.t),Number.isSafeInteger(r._marketObservedAt)?Math.min(r._marketObservedAt,availableAt):observedAt]));
   const history=normalizeHistory(raw,{coin,period}),map=new Map((incremental?old.rows:[]).map(r=>[r.timestamp,r]));
   for(const r of history.rows.filter(x=>x.timestamp+interval<=Math.min(end,sourceTimes.get(x.timestamp)??observedAt))){
    const prior=map.get(r.timestamp);if(prior&&sameCandle(prior,r))continue;
    if(prior)stats.revisions++;
    map.set(r.timestamp,{...r,confirmed:true,availableAt,source:'Hyperliquid candleSnapshot'});
   }
   const rows=[...map.values()].sort((a,b)=>a.timestamp-b.timestamp).slice(-count);
   const forming=history.rows.find(x=>x.timestamp===Math.floor(availableAt/interval)*interval&&x.timestamp<=end&&end<x.timestamp+interval);
   const formingAt=sourceTimes.get(forming?.timestamp)??observedAt;
   const provisional=forming&&formingAt>=forming.timestamp&&availableAt-formingAt<10000?{...forming,confirmed:false,availableAt,source:'Hyperliquid candleSnapshot (forming)'}:null;
   const result={checked:availableAt,rows,provisional,coverage:{count:rows.length,first:rows[0]?.timestamp??null,last:rows.at(-1)?.timestamp??null,rejected:history.rejected,missing:rows.length?Math.max(0,(rows.at(-1).timestamp-rows[0].timestamp)/interval+1-rows.length):0}};
   series.delete(key);series.set(key,result);while(series.size>cacheLimit)series.delete(series.keys().next().value);return result;
  })().finally(()=>inflight.delete(key));
  inflight.set(key,run);return run;
 }
 async function load(entry,rule,{signal}={}){
  const bars={},coverage={},errors=[],references={},provisionalBars={},referenceProvisional={};
  const includeProvisional=rule.evaluationMode==='provisional';
  // Parallel within one market; the same global session budget applies to every request.
  const referenceBars={},referenceCoverage={},referenceErrors=[];
  await Promise.all([...requiredPeriods(rule.expression).map(period=>({coin:entry.market.coin,period,reference:false})),...requiredPeriods(rule.expression,'BTC').map(period=>({coin:'BTC',period,reference:true}))].map(async ({coin,period,reference})=>{
   const target=reference?referenceBars:bars,cover=reference?referenceCoverage:coverage,fail=reference?referenceErrors:errors;
   try{const data=await candles(coin,period,{signal,includeProvisional});target[period]=data.rows;cover[period]=data.coverage;if(includeProvisional)(reference?referenceProvisional:provisionalBars)[period]=data.provisional}
   catch(e){fail.push({period,error:e.message});target[period]=[]}
  }));
  if(Object.keys(referenceBars).length)references.BTC={asset:'BTC',bars:referenceBars,coverage:referenceCoverage,errors:referenceErrors,...(includeProvisional?{provisionalBars:referenceProvisional}:{})};
  if(signal?.aborted)throw Error('Scan canceled');
  let financial={};
  try{financial=await readFinancial(rule.expression)}catch(e){errors.push({source:'financial',error:e.message})}
  let current;
  try{const entries=await markets(false,signal);current=contexts?.entries===entries?contexts.byId.get(entry.market.id):entries.find(x=>x.market.id===entry.market.id)}catch(e){errors.push({source:'context',error:e.message})}
  const obs=(value,source)=>current?[{time:current.observedAt,availableAt:current.availableAt??current.observedAt,value,source}]:[];
  return {bars,coverage,errors,references,...(Object.keys(financial).length?{financial}:{}),...(includeProvisional?{provisionalBars}:{}),funding:obs(current?.funding??null,'Hyperliquid metaAndAssetCtxs (observed current rate)'),openInterest:obs(current?.openInterest??null,'Hyperliquid metaAndAssetCtxs (base units)'),basis:obs(current?.markPx>0&&current?.oraclePx>0?current.markPx/current.oraclePx-1:null,'Hyperliquid mark/oracle observed basis')};
 }
 // Only update already seeded series. A pre-close observation never becomes elapsed merely
 // because the clock crossed the boundary. The exchange must deliver an elapsed observation.
 function observeCandle(raw,receivedAt=now(),sourceAt=receivedAt){
  const coin=raw?.s,period=raw?.i,interval=periods[period],key=coin+'|'+period,old=series.get(key);
  if(!interval||!old||inflight.has(key)||!Number.isSafeInteger(receivedAt)||!Number.isSafeInteger(sourceAt)||sourceAt>receivedAt)return false;
  const row=normalizeCandle(raw,{coin,period});
  if(!row||row.timestamp%interval||row.timestamp>sourceAt){stats.streamRejected++;return false}
  if(row.timestamp+interval>sourceAt){
   if(receivedAt-sourceAt>=10000||row.timestamp+interval<=receivedAt){stats.streamRejected++;return false}
   if(old.provisional?.availableAt>receivedAt)return false;
   series.set(key,{...old,provisional:{...row,confirmed:false,availableAt:receivedAt,source:'Hyperliquid WebSocket (forming)'}});stats.streamForming++;return true
  }
  const last=old.rows.at(-1);
  if(!last||row.timestamp>last.timestamp+interval){series.set(key,{...old,checked:0});stats.streamRejected++;return false}
  if(row.timestamp<old.rows[0].timestamp)return false;
  const prior=old.rows.find(r=>r.timestamp===row.timestamp);
  if(prior?.availableAt>receivedAt)return false;
  const replacement=prior&&sameCandle(prior,row)?prior:{...row,confirmed:true,availableAt:receivedAt,source:'Hyperliquid WebSocket (observed after interval end; exchange finality unverified)'};
  const rows=[...old.rows.filter(r=>r.timestamp!==row.timestamp),replacement].sort((a,b)=>a.timestamp-b.timestamp).slice(-count);
  const missing=rows.length?Math.max(0,(rows.at(-1).timestamp-rows[0].timestamp)/interval+1-rows.length):0;
  // A disconnected/gapped series must still be reconciled by HTTP; a lone update does not prove continuity.
  const checked=old.checked===0||missing?0:receivedAt;
  series.set(key,{...old,rows,checked,coverage:{...old.coverage,count:rows.length,first:rows[0]?.timestamp??null,last:rows.at(-1)?.timestamp??null,missing}});
  if(prior&&prior!==replacement)stats.revisions++;
  stats.streamElapsed++;return true
 }
 function invalidateStream(keys){for(const key of keys){const old=series.get(key);if(old)series.set(key,{...old,checked:0,provisional:null})}}
 return {markets,candles,load,observeCandle,invalidateStream,stats,rateStats:rate.stats};
}
