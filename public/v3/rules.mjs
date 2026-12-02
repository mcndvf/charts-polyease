import {isFinancial} from '../financial-symbols.mjs';
import {financialMaxAge} from './financial-reference.mjs';
import {stabilityValue,stabilityFields} from './stability.mjs';
import {calculateIndicator,indicatorFields,indicatorParams} from '../indicators.mjs';
export const ENGINE_VERSION='3.0.0-alpha.6';
export const periods=Object.freeze({'1m':60000,'5m':300000,'15m':900000,'1h':3600000,'4h':14400000,'1d':86400000});
const finite=Number.isFinite;
// Only scalar-series indicators can consume another indicator output. No synthetic OHLC.
const scalarIndicators=new Set(['MA','SMA','EMA','WMA','RSI','ROC','BIAS','HMA']);
const keys=(obj,allowed)=>obj&&typeof obj==='object'&&!Array.isArray(obj)&&Object.keys(obj).every(k=>allowed.includes(k));
export function requiresPerpetual(expression){
 if(!expression||typeof expression!=='object')return false
 if(expression.children)return expression.children.some(requiresPerpetual)
 return [expression.left,expression.right,expression.upper].some(x=>['funding','openInterest','basis'].includes(x?.kind))
}
export function validateExpression(expression,{localContext=true}={}){
 let expressionNodes=0,operandNodes=0;const stack=new Set();
 function enter(x,depth,allowed){
  if(!keys(x,allowed)||depth>5||stack.has(x))throw Error('invalid_expression_fields_or_depth');
  stack.add(x)
 }
 function operand(x,depth,parent=null){
  const byKind={financial:['series'],constant:['value','unit'],close:['period','market','scale'],volume:['period','market','scale'],indicator:['period','market','scale','name','params','field','input'],drawing:['period','geometry','scale'],funding:['maxAge'],openInterest:['maxAge'],basis:['maxAge'],stability:['field','maxAge']};
  if(++operandNodes>120||!x||!Object.hasOwn(byKind,x.kind))throw Error('invalid_operand');
  enter(x,depth,['kind',...byKind[x.kind]]);
  try{
   if(parent&&(!['indicator','close','volume'].includes(x.kind)||x.period!==parent.period||(x.market??null)!==(parent.market??null)))throw Error('nested_source_requires_same_series');
   if(x.market!==undefined&&x.market!=='BTC')throw Error('invalid_reference_market');
   if(x.kind==='financial'){if(!isFinancial(x.series))throw Error('invalid_financial_series');return}
   if(x.kind==='constant'){if(!finite(x.value)||x.unit!==undefined&&x.unit!==null&&typeof x.unit!=='string')throw Error('invalid_constant');return}
   if(x.kind==='stability'){if(!localContext||!Object.hasOwn(stabilityFields,x.field)||!finite(x.maxAge)||x.maxAge<1000||x.maxAge>86400000)throw Error('private_context_not_supported');return}
   if(['funding','openInterest','basis'].includes(x.kind)){if(!finite(x.maxAge)||x.maxAge<=0||x.maxAge>3600000)throw Error('invalid_context_age');return}
   if(!Object.hasOwn(periods,x.period))throw Error('invalid_period');
   if(x.scale!==undefined&&(!finite(x.scale)||x.scale<=0||x.scale>10000))throw Error('invalid_scale');
   if(x.kind==='drawing')drawingOperand(x.geometry,x.period);
   if(x.kind==='indicator'){
    const p=indicatorParams(x.name,x.params);
    if(p.some(v=>v>500)||!indicatorFields(x.name,p).includes(x.field))throw Error('invalid_indicator');
    if(Object.hasOwn(x,'input')){if(!scalarIndicators.has(x.name))throw Error('unsupported_nested_indicator');operand(x.input,depth+1,x)}
   }
  }finally{stack.delete(x)}
 }
 function visit(n,depth){
  if(!n||++expressionNodes>30)throw Error('invalid_expression');
  const group=['and','or','not','consecutive','timeWindow'].includes(n.op);
  enter(n,depth,group?['op','children',...(n.op==='consecutive'?['count','period']:n.op==='timeWindow'?['start','end']:[])]:['op','left','right',...(n.op==='between'?['upper']:[])]);
  try{
   if(group){
    if(!Array.isArray(n.children)||!n.children.length||(['not','consecutive','timeWindow'].includes(n.op)&&n.children.length!==1))throw Error('invalid_children');
    n.children.forEach(x=>visit(x,depth+1));
    if(n.op==='consecutive'){
     if(!Object.hasOwn(periods,n.period)||!Number.isSafeInteger(n.count)||n.count<2||n.count>120)throw Error('invalid_consecutive');
     // A candle condition on this period only; no historical reconstruction of live context.
     function samePeriod(a){return a.children?['and','or','not'].includes(a.op)&&a.children.every(samePeriod):[a.left,a.right,...(a.op==='between'?[a.upper]:[])].every(x=>x?.kind==='constant'||['close','volume','indicator','drawing'].includes(x?.kind)&&x.period===n.period)}
     if(!samePeriod(n.children[0]))throw Error('consecutive_requires_same_period_candles');
    }
    if(n.op==='timeWindow'){
     const valid=x=>typeof x==='string'&&/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(x);
     if(!valid(n.start)||!valid(n.end)||n.start===n.end)throw Error('invalid_utc_window')
    }
    return
   }
   if(!['gt','gte','lt','lte','crossUp','crossDown','between'].includes(n.op))throw Error('invalid_operator');
   operand(n.left,0);operand(n.right,0);if(n.op==='between')operand(n.upper,0);
   if(n.op.startsWith('cross')&&(!n.left.period||!(n.right.kind==='constant'||(n.left.period===n.right.period&&n.left.market===n.right.market))))throw Error('invalid_cross')
  }finally{stack.delete(n)}
 }
 visit(expression,0);return expression
}
export function confirmedBarsAsOf(rows,interval,t,availableAt=t){
 const versions=new Map();
 for(const r of rows??[]){
  if(r.confirmed!==true||!Number.isSafeInteger(r.timestamp)||r.timestamp%interval||!finite(r.availableAt)||r.availableAt<r.timestamp+interval||r.availableAt>availableAt||r.timestamp+interval>t)continue;
  const prior=versions.get(r.timestamp);
  if(!prior||r.availableAt>prior.availableAt)versions.set(r.timestamp,r);
  else if(r.availableAt===prior.availableAt&&['open','high','low','close','volume'].some(k=>r[k]!==prior[k]))throw Error('conflicting_bar_revision');
 }
 return [...versions.values()].sort((a,b)=>a.timestamp-b.timestamp)
}
function indicatorSeries(ref,rows,interval){
 const params=indicatorParams(ref.name,ref.params);
 if(!ref.input)return calculateIndicator(rows,ref.name,params,interval).map(x=>finite(x?.[ref.field])?x[ref.field]:undefined);
 const source=ref.input,scale=source.scale??1;
 const values=source.kind==='indicator'?indicatorSeries(source,rows,interval):rows.map(r=>r[source.kind]);
 // Keep original timestamps; undefined runs split warmup, rather than padding zero or inventing candles.
 const result=Array(rows.length).fill(undefined);let segment=[],indices=[];
 function flush(){if(segment.length){const out=calculateIndicator(segment,ref.name,params,interval);out.forEach((x,i)=>{const v=x?.[ref.field];if(finite(v))result[indices[i]]=v})}segment=[];indices=[]}
 for(let i=0;i<rows.length;i++){const v=values[i];if(!finite(v)){flush();continue}
  if(segment.length&&rows[i].timestamp-segment.at(-1).timestamp!==interval)flush();
  segment.push({timestamp:rows[i].timestamp,close:v*scale});indices.push(i)
 }
 flush();return result
}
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
function field(ref,inputs,t,previous=false,availableAt=t,mode="confirmed"){
 if(ref.market!==undefined){
  if(ref.market!=='BTC'||!['close','volume','indicator'].includes(ref.kind))throw Error('Unsupported reference market');
  const {market,...operand}=ref,source=inputs.references?.[market];
  if(!source||source.asset!==market)return {value:null,time:null,market};
  return {...field(operand,source,t,previous,availableAt,mode),market};
 }
 if(ref.kind==='financial'){
  const row=inputs.financial?.[ref.series];
  if(previous||mode!=='confirmed'||!row||row.series!==ref.series||!finite(row.value)||!Number.isSafeInteger(row.availableAt)||row.availableAt>t||t-row.availableAt>financialMaxAge(ref.series))return {value:null,series:ref.series};
  return {...row,time:row.availableAt};
 }
 if(ref.kind==='stability')return previous?{value:null}:stabilityValue(ref,inputs,t);
 if(ref.kind==='constant'){if(!finite(ref.value))throw Error('Invalid constant');return {value:ref.value,unit:ref.unit??null}}
 if(['funding','openInterest','basis'].includes(ref.kind)){
  if(!finite(ref.maxAge)||ref.maxAge<=0)throw Error('Funding maxAge required');
  const r=(inputs[ref.kind]??[]).filter(x=>finite(x.time)&&finite(x.availableAt)&&x.time<=t&&x.availableAt<=t).sort((a,b)=>a.time-b.time).at(previous?-2:-1);
  return {value:r&&t-r.time<=ref.maxAge&&finite(r.value)?r.value:null,time:r?.time??null,unit:ref.kind==='openInterest'?'base-units':'fraction',source:r?.source??null};
 }
 const interval=periods[ref.period];if(!interval)throw Error('Unsupported period');
 const rows=confirmedBarsAsOf(inputs.bars?.[ref.period],interval,t,availableAt);
 let expected=Math.floor(t/interval)*interval-interval;
 if(mode==='provisional'){
  expected+=interval;
  const live=inputs.provisionalBars?.[ref.period];
  // A currently forming observation is not a confirmed historical bar. Do not substitute an older close.
  if(!live||live.confirmed!==false||live.timestamp!==expected||!finite(live.availableAt)||live.availableAt<expected||live.availableAt>t||t-live.availableAt>15000)return {value:null,time:null,provisional:true};
  rows.push(live);
 }
 const latest=rows.at(-1);
 const i=rows.length-(previous?2:1),row=rows[i];
 if(!row||latest.timestamp!==expected||(previous&&latest.timestamp-row.timestamp!==interval))return {value:null,time:null};
 let value;
 if(ref.kind==='close'||ref.kind==='volume')value=row[ref.kind];
 else if(ref.kind==='drawing')value=drawingValue(drawingOperand(ref.geometry,ref.period).geometry,row.timestamp);
 else if(ref.kind==='indicator'){
  const params=indicatorParams(ref.name,ref.params);
  if(!indicatorFields(ref.name,params).includes(ref.field))throw Error('Invalid indicator field');
  value=indicatorSeries(ref,rows.slice(0,i+1),interval).at(-1);
 }else throw Error('Invalid operand');
 const scale=ref.scale??1;if(!finite(scale)||scale<=0)throw Error('Invalid scale');
 return {value:finite(value)?value*scale:null,rawValue:finite(value)?value:null,scale,time:row.confirmed===false?row.availableAt:row.timestamp+interval,availableAt:row.availableAt,...(row.confirmed===false?{provisional:true,scheduledClose:row.timestamp+interval}:{}),source:row.source??null,...(ref.input?{input:structuredClone(ref.input)}:{}),...(ref.kind==='drawing'?{geometry:ref.geometry}:{})};
}
function evaluate(rule,inputs,t,availableAt=t){
 if(!['confirmed','provisional'].includes(rule.evaluationMode)||!finite(t))throw Error('Unsupported evaluation mode');
 const mode=rule.evaluationMode;
 validateExpression(rule.expression);
 function visit(n,at=t){
  if(['and','or','not'].includes(n.op)){
   const children=n.children.map(c=>visit(c,at));return {op:n.op,children,hit:combine(n.op,children.map(c=>c.hit))};
  }
  if(n.op==='consecutive'){
   if(mode==='provisional')throw Error('consecutive_requires_confirmed_mode');
   const step=periods[n.period],end=Math.floor(at/step)*step;
   const children=Array.from({length:n.count},(_,i)=>{const time=end-(n.count-1-i)*step;return {...visit(n.children[0],time),marketTime:time}});
   return {op:n.op,period:n.period,count:n.count,children,hit:combine('and',children.map(c=>c.hit))}
  }
  if(n.op==='timeWindow'){
   const utc=new Date(at).toISOString().slice(11,16),inside=n.start<n.end?utc>=n.start&&utc<n.end:utc>=n.start||utc<n.end;
   const children=[visit(n.children[0],at)];return {op:n.op,start:n.start,end:n.end,utc,inside,children,hit:inside?children[0].hit:false}
  }
  const left=field(n.left,inputs,at,false,availableAt,mode),right=field(n.right,inputs,at,false,availableAt,mode);
  if(n.op==='between'){const upper=field(n.upper,inputs,at,false,availableAt,mode);
   return {op:n.op,left,right,upper,hit:![left.value,right.value,upper.value].every(finite)||right.value>upper.value?null:left.value>=right.value&&left.value<=upper.value}
  }
  const cross=['crossUp','crossDown'].includes(n.op);
  const priorLeft=cross?field(n.left,inputs,at,true,availableAt,mode):null,priorRight=cross?field(n.right,inputs,at,true,availableAt,mode):null;
  return {op:n.op,left,right,priorLeft,priorRight,hit:compare(n.op,left.value,right.value,priorLeft?.value,priorRight?.value)};
 }
 const evidence=visit(rule.expression);
 return {ruleId:rule.id,revision:rule.revision,engineVersion:ENGINE_VERSION,evaluationMode:mode,time:t,hit:evidence.hit,evidence};
}
export function evaluateRule(rule,inputs,t){return evaluate(rule,inputs,t)}
// Separate from normal as-of replay: only elapsed candle operands are reconstructible.
export function candleOnly(rule){
 let hasBars=false;
 function visit(n){if(n.op==='timeWindow')return false;if(n.children)return n.children.every(visit);
  return [n.left,n.right,...(n.op==='between'?[n.upper]:[])].every(o=>{if(o.kind==='constant')return true;if(!['close','volume','indicator','drawing'].includes(o.kind)||!periods[o.period])return false;hasBars=true;return true});
 }
 return visit(rule.expression)&&hasBars;
}
export function reconstructClosedRule(rule,inputs,marketTime,detectedAt){
 if(rule.evaluationMode!=='confirmed'||!candleOnly(rule)||!Number.isSafeInteger(marketTime)||!Number.isSafeInteger(detectedAt)||marketTime>=detectedAt)throw Error('unsupported_reconstruction');
 return {...evaluate(rule,inputs,marketTime,detectedAt),reconstructedAt:detectedAt};
}
export function transition(previous,current){
 if(current===null)return 'unknown';
 if(previous===null||previous===undefined)return current?'initial-match':'not-matched';
 return current?(previous?'continuing':'entered'):(previous?'exited':'not-matched');
}
