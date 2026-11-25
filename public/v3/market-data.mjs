import {normalizeHistory,market} from '../market.mjs';
import {periods} from './rules.mjs';
export const endpoint='https://api.hyperliquid.xyz/info';
export async function info(body,fetcher=fetch){
 const r=await fetcher(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(20000)});
 if(!r.ok)throw Error('Hyperliquid HTTP '+r.status);return r.json();
}
export async function universe(fetcher=fetch){
 const raw=await info({type:'metaAndAssetCtxs'},fetcher);
 if(!Array.isArray(raw?.[0]?.universe)||!Array.isArray(raw[1])||raw[0].universe.length!==raw[1].length)throw Error('Invalid universe');
 const observedAt=Date.now();
 return raw[0].universe.filter(x=>!x.isDelisted).map(x=>{
 const i=raw[0].universe.indexOf(x),ctx=raw[1][i],v=ctx?.funding;
 const numeric=x=>typeof x==='string'&&x.trim()&&Number.isFinite(Number(x))?Number(x):null;
 return {market:market(x.name),funding:numeric(v),openInterest:numeric(ctx?.openInterest),markPx:numeric(ctx?.markPx),oraclePx:numeric(ctx?.oraclePx),observedAt};
 });
}
export function requiredPeriods(expression,reference=null){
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
   const availableAt=Date.now(),history=normalizeHistory(raw,{coin:entry.market.coin,period});
   bars[period]=history.rows.filter(x=>x.timestamp+interval<=endTime).map(x=>({...x,confirmed:true,availableAt,source:'Hyperliquid candleSnapshot'}));
   if(rule.evaluationMode==='provisional'){
    const live=history.rows.find(x=>x.timestamp===Math.floor(availableAt/interval)*interval&&x.timestamp<=endTime&&endTime<x.timestamp+interval);
    if(live)provisionalBars[period]={...live,confirmed:false,availableAt,source:'Hyperliquid candleSnapshot (forming)'};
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
 const obs=(value,source)=>[{time:entry.observedAt,availableAt:entry.observedAt,value,source}];
 return {bars,coverage,errors,references,provisionalBars,openInterest:obs(entry.openInterest??null,'Hyperliquid metaAndAssetCtxs (base units)'),basis:obs(entry.markPx>0&&entry.oraclePx>0?entry.markPx/entry.oraclePx-1:null,'Hyperliquid mark/oracle observed basis'),funding:[{time:entry.observedAt,availableAt:entry.observedAt,value:entry.funding,source:'Hyperliquid metaAndAssetCtxs (observed current rate)'}]};
}
