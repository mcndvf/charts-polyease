import {candleOnly,periods,reconstructClosedRule,transition} from '../../public/v3/rules.mjs';
import {requiredPeriods} from '../../public/v3/market-data.mjs';
export function fullyKnown(e){return e.children?e.children.every(fullyKnown):e.left?.value!=null&&e.right?.value!=null&&(e.op!=='between'||e.upper?.value!=null)&&(!e.op.startsWith('cross')||(e.priorLeft?.value!=null&&e.priorRight?.value!=null))}
export function recoverClosedWindows(rule,inputs,checkpoint,detectedAt){
 if(!checkpoint||!candleOnly(rule))return {reason:'context_or_baseline_unavailable',windows:[]};
 const own=requiredPeriods(rule.expression),reference=requiredPeriods(rule.expression,'BTC'),step=Math.min(...[...own,...reference].map(p=>periods[p]));
 const base=Math.floor(checkpoint.checked/step)*step,end=Math.floor(detectedAt/step)*step,count=(end-base)/step-1;
 if(count<1)return {reason:'no_missed_closed_window',windows:[]};
 if(count>120)return {reason:'recovery_limit',windows:[],missed:count};
 // Require each relevant market and period's complete sequence, not merely a boolean short circuit.
 for(const [series,ps] of [[inputs.bars,own],[inputs.references?.BTC?.asset==='BTC'?inputs.references.BTC.bars:null,reference]]){
  for(const p of ps){
   const interval=periods[p],rows=new Set((series?.[p]??[]).filter(r=>r.confirmed===true&&Number.isFinite(r.availableAt)&&r.availableAt<=detectedAt&&r.availableAt>=r.timestamp+interval).map(r=>r.timestamp));
   for(let t=Math.floor(base/interval)*interval-interval;t<Math.floor(end/interval)*interval;t+=interval)if(!rows.has(t))return {reason:'incomplete_history',windows:[],missed:count};
  }
 }
 const baseline=reconstructClosedRule(rule,inputs,base,detectedAt);
 if(!fullyKnown(baseline.evidence)||baseline.hit!==Boolean(checkpoint.hit))return {reason:'baseline_mismatch',windows:[],missed:count};
 const windows=[];let previous=baseline.hit;
 for(let t=base+step;t<end;t+=step){
  const e=reconstructClosedRule(rule,inputs,t,detectedAt);
  if(e.hit===null||!fullyKnown(e.evidence))return {reason:'incomplete_evaluation',windows:[],missed:count};
  windows.push({evaluation:e,state:transition(previous,e.hit)});previous=e.hit;
 }
 return {reason:'reconstructed',windows,previous,missed:count};
}
export function freezeRecoveryInputs(inputs,marketTime,detectedAt){
 function bars(series){return Object.fromEntries(Object.entries(series??{}).filter(([p])=>Object.hasOwn(periods,p)).map(([p,rows])=>[p,rows.filter(r=>r.confirmed===true&&r.timestamp+periods[p]<=marketTime&&r.availableAt<=detectedAt)]))}
 return {asset:inputs.asset,bars:bars(inputs.bars),references:Object.fromEntries(Object.entries(inputs.references??{}).map(([k,v])=>[k,{asset:v.asset,bars:bars(v.bars)}])),coverage:{kind:'reconstructed elapsed bars through marketTime',marketTime,detectedAt}};
}
