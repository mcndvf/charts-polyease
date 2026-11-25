import {alignHistory} from '../portfolio/history.mjs';
import {runStudy} from './study.mjs';
import {INDICATOR_VERSION} from '../indicators.mjs';
export function correlations(study){
 const h=alignHistory(study.snapshots);
 if(h.length<4)throw Error('Need at least four common completed bars');
 const vectors=h.assets.map(a=>a.rows.slice(1).map((r,i)=>Math.log(r.close/a.rows[i].close)));
 if(vectors.some(v=>v.some(x=>!Number.isFinite(x))))throw Error('Invalid log return');
 const centered=vectors.map(v=>{const m=v.reduce((a,b)=>a+b,0)/v.length;return v.map(x=>x-m)});
 const sums=centered.map(v=>v.reduce((a,b)=>a+b*b,0));
 return {assets:h.assets.map(a=>a.coin),observations:h.length-1,firstOpen:h.assets[0].rows[0].timestamp,lastClose:h.assets[0].rows.at(-1).closeTime,matrix:centered.map((v,i)=>centered.map((w,j)=>sums[i]===0||sums[j]===0?null:Math.max(-1,Math.min(1,v.reduce((n,x,k)=>n+x*w[k],0)/Math.sqrt(sums[i]*sums[j]))))),method:'Pearson correlation of aligned completed-bar log returns; constant series unavailable'};
}
export function comprehensiveReport(study,{screen,backtest}){
 if(!study||!screen||!backtest)throw Error('Explicit screen and backtest settings required');
 const s=runStudy(study,'screen',screen),b=runStudy(study,'backtest',backtest),correlation=correlations(study);
 return {schema:'charts.ai.report.v1',availableFromMs:study.availableFromMs,rawSha256:study.hash,indicatorVersion:INDICATOR_VERSION,inputs:s.inputs,screen:s.result,backtest:b.result,correlation,settings:{screen,backtest},limitations:['Descriptive screening does not select historical assets for the backtest','Historical decision-time data availability and exchange provenance not established','No predictive or real trading claim']};
}
