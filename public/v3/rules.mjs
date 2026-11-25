import {stabilityValue} from './stability.mjs';
import {calculateIndicator,indicatorFields,indicatorParams} from '../indicators.mjs';
export const ENGINE_VERSION='3.0.0-alpha.5';
export const periods=Object.freeze({'1m':60000,'5m':300000,'15m':900000,'1h':3600000,'4h':14400000,'1d':86400000});
const finite=Number.isFinite;
export function drawingOperand(drawing,period){
 if(!Object.hasOwn(periods,period)||!drawing||!['horizontalStraightLine','straightLine','rayLine','segment','horizontalRayLine','horizontalSegment'].includes(drawing.name))throw Error('Unsupported drawing');
 const count=drawing.name==='horizontalStraightLine'?1:2;
 const points=drawing.points?.slice(0,count).map(p=>({timestamp:p.timestamp,value:p.value}));
 if(points?.length!==count||points.some(p=>!Number.isSafeInteger(p.timestamp)||!finite(p.value)||p.value<=0)||(count===2&&points[0].timestamp===points[1].timestamp))throw Error('Invalid drawing geometry');
 return {kind:'drawing',period,geometry:{id:String(drawing.id??''),name:drawing.name,points}};
}
export function drawingValue(geometry,t){
 const [a,b]=geometry.points;
 if(geometry.name==='horizontalStraightLine')return a.value;
 const delta=b.timestamp-a.timestamp,ratio=(t-a.timestamp)/delta;
 if(['segment','horizontalSegment'].includes(geometry.name)&&(ratio<0||ratio>1))return null;
 if(['rayLine','horizontalRayLine'].includes(geometry.name)&&ratio<0)return null;
 const v=geometry.name.startsWith('horizontal')?a.value:a.value+(b.value-a.value)*ratio;
 return finite(v)&&v>0?v:null;
}
export function combine(op,values){
 if(op==='not'){if(values.length!==1)throw Error('NOT arity');return values[0]===null?null:!values[0]}
 if(!values.length)throw Error('Empty expression');
 if(op==='and')return values.includes(false)?false:values.includes(null)?null:true;
 if(op==='or')return values.includes(true)?true:values.includes(null)?null:false;
 throw Error('Invalid expression');
}
function compare(op,a,b,p,q){
 if(!finite(a)||!finite(b))return null;
 switch(op){
 case 'gt':return a>b;case 'gte':return a>=b;case 'lt':return a<b;case 'lte':return a<=b;
 case 'crossUp':return finite(p)&&finite(q)?p<=q&&a>b:null;
 case 'crossDown':return finite(p)&&finite(q)?p>=q&&a<b:null;
 default:throw Error('Invalid comparator');
 }
}
function field(ref,inputs,t,previous=false,availableAt=t){
 if(ref.market!==undefined){
  if(ref.market!=='BTC'||!['close','volume','indicator'].includes(ref.kind))throw Error('Unsupported reference market');
  const {market,...operand}=ref,source=inputs.references?.[market];
  if(!source||source.asset!==market)return {value:null,time:null,market};
  return {...field(operand,source,t,previous,availableAt),market};
 }
 if(ref.kind==='stability')return previous?{value:null}:stabilityValue(ref,inputs,t);
 if(ref.kind==='constant'){if(!finite(ref.value))throw Error('Invalid constant');return {value:ref.value,unit:ref.unit??null}}
 if(['funding','openInterest','basis'].includes(ref.kind)){
  if(!finite(ref.maxAge)||ref.maxAge<=0)throw Error('Funding maxAge required');
  const r=(inputs[ref.kind]??[]).filter(x=>finite(x.time)&&finite(x.availableAt)&&x.time<=t&&x.availableAt<=t).sort((a,b)=>a.time-b.time).at(previous?-2:-1);
  return {value:r&&t-r.time<=ref.maxAge&&finite(r.value)?r.value:null,time:r?.time??null,unit:ref.kind==='openInterest'?'base-units':'fraction',source:r?.source??null};
 }
 const interval=periods[ref.period];if(!interval)throw Error('Unsupported period');
 const rows=(inputs.bars?.[ref.period]??[]).filter(r=>r.confirmed===true&&finite(r.availableAt)&&r.availableAt<=availableAt&&r.timestamp+interval<=t).sort((a,b)=>a.timestamp-b.timestamp);
 const latest=rows.at(-1),expected=Math.floor(t/interval)*interval-interval;
 const i=rows.length-(previous?2:1),row=rows[i];
 if(!row||latest.timestamp!==expected||(previous&&latest.timestamp-row.timestamp!==interval))return {value:null,time:null};
 let value;
 if(ref.kind==='close'||ref.kind==='volume')value=row[ref.kind];
 else if(ref.kind==='drawing')value=drawingValue(drawingOperand(ref.geometry,ref.period).geometry,row.timestamp);
 else if(ref.kind==='indicator'){
  const params=indicatorParams(ref.name,ref.params);
  if(!indicatorFields(ref.name,params).includes(ref.field))throw Error('Invalid indicator field');
  value=calculateIndicator(rows.slice(0,i+1),ref.name,params,interval).at(-1)?.[ref.field];
 }else throw Error('Invalid operand');
 const scale=ref.scale??1;if(!finite(scale)||scale<=0)throw Error('Invalid scale');
 return {value:finite(value)?value*scale:null,rawValue:finite(value)?value:null,scale,time:row.timestamp+interval,availableAt:row.availableAt,source:row.source??null,...(ref.kind==='drawing'?{geometry:ref.geometry}:{})};
}
function evaluate(rule,inputs,t,availableAt=t){
 if(rule.evaluationMode!=='confirmed'||!finite(t))throw Error('Only confirmed mode supported');
 function visit(n){
  if(['and','or','not'].includes(n.op)){
   const children=n.children.map(visit);return {op:n.op,children,hit:combine(n.op,children.map(c=>c.hit))};
  }
  const left=field(n.left,inputs,t,false,availableAt),right=field(n.right,inputs,t,false,availableAt);
  const cross=['crossUp','crossDown'].includes(n.op);
  if(cross&&n.right.kind!=='constant'&&(n.left.period!==n.right.period||n.left.market!==n.right.market))throw Error('Cross requires same timeframe or constant');
  const priorLeft=cross?field(n.left,inputs,t,true,availableAt):null,priorRight=cross?field(n.right,inputs,t,true,availableAt):null;
  return {op:n.op,left,right,priorLeft,priorRight,hit:compare(n.op,left.value,right.value,priorLeft?.value,priorRight?.value)};
 }
 const evidence=visit(rule.expression);
 return {ruleId:rule.id,revision:rule.revision,engineVersion:ENGINE_VERSION,time:t,hit:evidence.hit,evidence};
}
export function evaluateRule(rule,inputs,t){return evaluate(rule,inputs,t)}
// Separate from normal as-of replay: only elapsed candle operands are reconstructible.
export function candleOnly(rule){
 let hasBars=false;
 function visit(n){if(n.children)return n.children.every(visit);
  return [n.left,n.right].every(o=>{if(o.kind==='constant')return true;if(!['close','volume','indicator','drawing'].includes(o.kind)||!periods[o.period])return false;hasBars=true;return true});
 }
 return visit(rule.expression)&&hasBars;
}
export function reconstructClosedRule(rule,inputs,marketTime,detectedAt){
 if(!candleOnly(rule)||!Number.isSafeInteger(marketTime)||!Number.isSafeInteger(detectedAt)||marketTime>=detectedAt)throw Error('unsupported_reconstruction');
 return {...evaluate(rule,inputs,marketTime,detectedAt),reconstructedAt:detectedAt};
}
export function transition(previous,current){
 if(current===null)return 'unknown';
 if(previous===null||previous===undefined)return current?'initial-match':'not-matched';
 return current?(previous?'continuing':'entered'):(previous?'exited':'not-matched');
}
