import {indicatorParams,indicatorFields,calculateIndicator} from './indicators.mjs';
export function normalizeCondition(c,{maxPeriod=500,allowAll=false}={}){
 if(!c||!['gte','lte','crossUp','crossDown',...(allowAll?['all']:[])].includes(c.op)||(c.op!=='all'&&!Number.isFinite(c.threshold)))throw Error('Invalid condition');
 const params=c.indicator==='close'?[]:[...indicatorParams(c.indicator,c.params)];
 if(params.some(n=>n>maxPeriod))throw Error('Condition period exceeds limit');
 const field=c.indicator==='close'?'close':c.field;
 if(!indicatorFields(c.indicator,params).includes(field))throw Error('Invalid field');
 return {indicator:c.indicator,params,field,op:c.op,threshold:c.op==='all'?null:c.threshold};
}
export function conditionSeries(rows,conditions,interval,calculate=calculateIndicator){
 return conditions.map(c=>c.indicator==='close'?rows.map(r=>({close:r.close})):calculate(rows,c.indicator,c.params,interval));
}
export function conditionResults(rows,conditions,series,i,interval){
 const contiguous=i>0&&rows[i].timestamp-rows[i-1].timestamp===interval;
 return conditions.map((c,j)=>{
  const v=series[j][i]?.[c.field],p=contiguous?series[j][i-1]?.[c.field]:undefined;
  const value=Number.isFinite(v)?v:null,previousValue=Number.isFinite(p)?p:null;
  const hit=c.op==='all'?true:value===null?null:c.op==='gte'?value>=c.threshold:c.op==='lte'?value<=c.threshold:previousValue===null?null:c.op==='crossUp'?previousValue<c.threshold&&value>=c.threshold:previousValue>c.threshold&&value<=c.threshold;
  return {value,previousValue,hit};
 });
}
export function conditionsHit(results,mode){
 if(mode!=='all'&&mode!=='any')throw Error('Invalid condition combination');
 return mode==='all'?results.every(r=>r.hit===true):results.some(r=>r.hit===true);
}
