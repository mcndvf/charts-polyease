import {createFinancialReferenceReader} from './financial-reference.mjs';
import {marketTransport,marketFetch,sourceObservedAt,CHART_HISTORY_TIMEOUT_MS} from '../market-transport.mjs';
import {readSpotCatalog,readCatalog,discoverPerpDexes,isEmptyHip3Catalog} from '../market-catalog.mjs';
import {normalizeHistory,market} from '../market.mjs';
import {periods} from './rules.mjs';
export const endpoint='https://api.hyperliquid.xyz/info';
export async function info(body,fetcher=fetch){
 const transport=await marketTransport();
 const candleWait=typeof window!=='undefined'&&body.type==='candleSnapshot';
 const r=await marketFetch(transport.info,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(candleWait?CHART_HISTORY_TIMEOUT_MS:20000)},fetcher,candleWait?{waitForBudget:true,waitForRefund:true,module:'chart-history'}:undefined);
 if(!r.ok)throw Error('Hyperliquid HTTP '+r.status);const raw=await r.json();if(raw&&typeof raw==='object')Object.defineProperty(raw,'sourceObservedAt',{value:sourceObservedAt(r),enumerable:false});return raw;
}
export async function universe(fetcher=fetch,{includeSpot=false,includeXYZ=false,includeHIP3=false,dexes=null}={}){
 const raw=await info({type:'metaAndAssetCtxs'},fetcher);
 if(!Array.isArray(raw?.[0]?.universe)||!Array.isArray(raw[1])||raw[0].universe.length!==raw[1].length)throw Error('Invalid universe');
 const availableAt=Date.now(),observedAt=raw.sourceObservedAt??availableAt;
 const native=raw[0].universe.flatMap((x,i)=>{
 if(x.isDelisted)return [];
 const ctx=raw[1][i],v=ctx?.funding;
 const numeric=x=>typeof x==='string'&&x.trim()&&Number.isFinite(Number(x))?Number(x):null;
 return [{market:market(x.name),funding:numeric(v),openInterest:numeric(ctx?.openInterest),markPx:numeric(ctx?.markPx),oraclePx:numeric(ctx?.oraclePx),observedAt,availableAt}];
 });
 const load=async dex=>{
  const raw=await info(dex==='spot'?{type:'spotMetaAndAssetCtxs'}:{type:'metaAndAssetCtxs',dex},fetcher)
  const list=dex==='spot'?readSpotCatalog(raw):readCatalog(raw,dex);if(!list.length&&!isEmptyHip3Catalog(raw,dex))throw Error('empty catalog');const observedAt=raw.sourceObservedAt??Date.now(),availableAt=Date.now()
  const contexts=new Map(dex==='spot'?raw[1].map(c=>[c.coin,c]):raw[0].universe.map((e,i)=>[e.name,raw[1][i]]))
  const number=x=>typeof x==='string'&&x.trim()&&Number.isFinite(Number(x))?Number(x):null
  return list.map(e=>{const c=contexts.get(e.coin);return {market:{...market(e.coin),label:e.pair??e.coin},funding:dex==='spot'?null:number(c?.funding),openInterest:dex==='spot'?null:number(c?.openInterest),markPx:dex==='spot'?null:number(c?.markPx),oraclePx:dex==='spot'?null:number(c?.oraclePx),observedAt,availableAt}})
 }
 // Spot is independent of HIP-3 discovery. Start it once after the
 // authoritative native read, keep its existing result order and errors.
 const spotJob=includeSpot?load('spot').then(value=>({status:'fulfilled',value}),reason=>({status:'rejected',reason})):null
 const discovery=includeHIP3?await discoverPerpDexes(()=>info({type:'perpDexs'},fetcher)):{dexes:dexes??(includeXYZ?['xyz']:[]),failed:false}
 const sources=[...(includeSpot?['spot']:[]),...discovery.dexes]
 const extra=await Promise.allSettled(discovery.dexes.map(load))
 if(spotJob)extra.unshift(await spotJob)
 const entries=native.concat(...extra.flatMap(r=>r.status==='fulfilled'?[r.value]:[]))
 Object.defineProperty(entries,'failedSources',{value:[...(discovery.failed?['HIP-3']:[]),...sources.filter((_,i)=>extra[i].status==='rejected')]})
 return entries
}
export function requiredPeriods(expression,reference=null){
 if(expression?.op==='pineAlert')return reference===null?[expression.period]:[];
 const result=new Set();
 function visit(n){if(n.children)n.children.forEach(visit);else for(const x of [n.left,n.right,n.upper])if(x?.period&&(x.market??null)===reference)result.add(x.period)}
 visit(expression);return [...result];
}
export async function loadInputs(entry,rule,fetcher=fetch,{count=500}={}){
 const bars={},coverage={},errors=[],references={},provisionalBars={};
 for(const period of requiredPeriods(rule.expression)){
  try{
   const interval=periods[period];if(!interval)throw Error('Unsupported period');
   const endTime=Date.now(),raw=await info({type:'candleSnapshot',req:{coin:entry.market.coin,interval:period,startTime:endTime-count*interval,endTime}},fetcher);
   const availableAt=Date.now(),observedAt=raw.sourceObservedAt??availableAt,history=normalizeHistory(raw,{coin:entry.market.coin,period}),sourceTimes=new Map(raw.map(r=>[Number(r.t),Number.isSafeInteger(r._marketObservedAt)?Math.min(r._marketObservedAt,availableAt):observedAt]));
   bars[period]=history.rows.filter(x=>x.timestamp+interval<=Math.min(endTime,sourceTimes.get(x.timestamp)??observedAt)).map(x=>({...x,confirmed:true,availableAt,source:'Hyperliquid candleSnapshot'}));
   if(rule.evaluationMode==='provisional'){
    const live=history.rows.find(x=>x.timestamp===Math.floor(availableAt/interval)*interval&&x.timestamp<=endTime&&endTime<x.timestamp+interval);
    if(live&&(sourceTimes.get(live.timestamp)??observedAt)>=live.timestamp&&availableAt-(sourceTimes.get(live.timestamp)??observedAt)<10000)provisionalBars[period]={...live,confirmed:false,availableAt,source:'Hyperliquid candleSnapshot (forming)'};
   }
   const rows=bars[period];coverage[period]={count:rows.length,first:rows[0]?.timestamp??null,last:rows.at(-1)?.timestamp??null,rejected:history.rejected,missing:rows.length?Math.max(0,(rows.at(-1).timestamp-rows[0].timestamp)/interval+1-rows.length):0};
  }catch(e){errors.push({period,error:e.message});bars[period]=[]}
 }
 const refPeriods=requiredPeriods(rule.expression,'BTC');
 if(refPeriods.length){
  const refRule={evaluationMode:rule.evaluationMode,expression:{op:'and',children:refPeriods.map(period=>({op:'gt',left:{kind:'close',period},right:{kind:'constant',value:0}}))}};
  const ref=await loadInputs({market:market('BTC'),observedAt:entry.observedAt},refRule,fetcher,{count});
  references.BTC={asset:'BTC',bars:ref.bars,coverage:ref.coverage,errors:ref.errors,provisionalBars:ref.provisionalBars};
 }
 const obs=(value,source)=>[{time:entry.observedAt,availableAt:entry.availableAt??entry.observedAt,value,source}];
 let financial={};try{financial=await createFinancialReferenceReader({fetcher})(rule.expression)}catch(e){errors.push({source:'financial',error:e.message})}
 return {bars,coverage,errors,references,provisionalBars,...(Object.keys(financial).length?{financial}:{}),openInterest:obs(entry.openInterest??null,'Hyperliquid metaAndAssetCtxs (base units)'),basis:obs(entry.markPx>0&&entry.oraclePx>0?entry.markPx/entry.oraclePx-1:null,'Hyperliquid mark/oracle observed basis'),funding:[{time:entry.observedAt,availableAt:entry.availableAt??entry.observedAt,value:entry.funding,source:'Hyperliquid metaAndAssetCtxs (observed current rate)'}]};
}
