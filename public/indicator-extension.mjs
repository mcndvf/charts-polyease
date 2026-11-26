// Independent, pinned MIT upstream. Only explicitly mapped, tested numerical
// indicators are exposed; utility functions, aliases and unimplemented methods
// are not catalog entries. Existing shared algorithms are not replaced.
import {mathDefinitions} from './indicator-math.mjs';
import {IndicatorsSync} from './vendor/ixjb94-indicators.mjs';
import {metadata as talibMetadata,functions as talibFunctions} from './vendor/ta-lib-6435b2ad.mjs';
const ta=new IndicatorsSync();
const int=(min=1,max=500)=>({min,max,integer:true});
const real=(min,max)=>({min,max,integer:false});
const P=int(),P2=int(2),F=real(0,1);
const entries={};
function add(name,title,method,inputs,params,lookback,{fields=['p0'],main=false,types=params.map(()=>P),ordered=false,category='Oscillators',valid=()=>true}={}){
 const kind=name.toLowerCase();
 entries[name]=Object.freeze({kind,title,method,inputs:Object.freeze(inputs.split(' ')),params:Object.freeze(params),min:params.length,max:params.length,lookback,fields:Object.freeze(fields),types:Object.freeze(types.map(Object.freeze)),ordered,valid,main,category,source:method==='trima'?'Independent triangular weighted mean':'@ixjb94/indicators@1.2.6'});
}
const n=p=>p[0], one=()=>1, two=()=>2;
const close='close',hl='high low',hlc='high low close',hlcv='high low close volume',cv='close volume',ohlc='open high low close';
const ma={main:true,category:'Moving averages'},vol={category:'Volume and flow'},stat={category:'Statistics'},trend={category:'Trend'},wave={category:'Volatility'},pair={ordered:true,types:[P,P2]};
add('ADL','Accumulation / Distribution Line','ad',hlcv,[],one,vol);
add('ADOSC','Chaikin Oscillator','adosc',hlcv,[3,10],p=>p[1],{...vol,...pair});
add('APO','Absolute Price Oscillator','apo',close,[12,26],two,pair);
add('AROON','Aroon','aroon',hl,[25],p=>n(p)+1,{...trend,fields:['down','up']});
add('AROONOSC','Aroon Oscillator','aroonosc',hl,[25],p=>n(p)+1,trend);
add('BOP','Balance of Power','bop',ohlc,[],one);
add('CVI','Chaikin Volatility','cvi',hl,[10],p=>2*n(p),wave);
add('DEMA','Double Exponential Moving Average','dema',close,[20],p=>2*n(p)-1,ma);
add('DPO','Detrended Price Oscillator (causal)','dpo',close,[20],n,{types:[P2]});
add('FISHER','Fisher Transform','fisher',hl,[10],n,{types:[P2],fields:['fisher','signal']});
add('FOSC','Forecast Oscillator','fosc',close,[14],p=>n(p)+1,{types:[P2]});
add('KAMA','Kaufman Adaptive Moving Average','kama',close,[10],n,{...ma,types:[P2]});
add('KVO','Klinger Volume Oscillator','kvo',hlcv,[34,55],two,{...vol,...pair});
add('LSMA','Least Squares Moving Average','linreg',close,[20],n,{...ma,types:[P2]});
add('LRSLOPE','Linear Regression Slope','linregslope',close,[20],n,{...stat,types:[P2]});
add('LRINTERCEPT','Linear Regression Intercept','linregintercept',close,[20],n,{...stat,types:[P2]});
add('MARKETFI','Market Facilitation Index','marketfi','high low volume',[],one,vol);
add('MASS','Mass Index','mass',hl,[25],p=>n(p)+16,wave);
add('NATR','Normalized ATR','natr',hlc,[14],n,wave);
add('NVI','Negative Volume Index','nvi',cv,[],one,vol);
add('PPO','Percentage Price Oscillator','ppo',close,[12,26],two,pair);
add('PVI','Positive Volume Index','pvi',cv,[],one,vol);
add('QSTICK','Qstick','qstick','open close',[10],n);
add('STDDEV','Population Standard Deviation','stddev',close,[20],n,stat);
add('STDERR','Standard Error (upstream convention)','stderr',close,[20],n,{...stat,types:[P2]});
add('STOCHRSI','Stochastic RSI (0–1)','stochrsi',close,[14],p=>2*n(p),{types:[P2]});
add('TEMA','Triple Exponential Moving Average','tema',close,[20],p=>3*n(p)-2,ma);
add('TRIMA','Triangular Moving Average','trima',close,[20],n,ma);
add('TSF','Time Series Forecast','tsf',close,[14],n,{...ma,types:[P2]});
add('ULTOSC','Ultimate Oscillator','ultosc',hlc,[7,14,28],p=>p[2]+1,{ordered:true,types:[P,P2,P2]});
add('VARIANCE','Population Variance','var',close,[20],n,stat);
add('VHF','Vertical Horizontal Filter','vhf',close,[28],p=>n(p)+1,{...trend,types:[P2]});
add('VOSC','Volume Oscillator','vosc','volume',[5,20],p=>p[1],{...vol,...pair});
add('VWMA','Volume Weighted Moving Average','vwma',cv,[20],n,ma);
add('WAD','Williams Accumulation / Distribution','wad',hlc,[],two,vol);
add('RMA','Wilder Moving Average','wilders',close,[14],n,ma);
add('ZLEMA','Zero Lag EMA (upstream convention)','zlema',close,[20],p=>Math.floor((n(p)-1)/2),{...ma,types:[int(3)]});
add('ABANDS','Acceleration Bands','abands',hlc,[20],n,{...ma,fields:['upper','lower','middle']});
add('ALMA','Arnaud Legoux Moving Average','alma',close,[9,.85,6],n,{...ma,types:[P2,F,real(.01,500)]});
add('CHANDELIER','Chandelier Exit','ce',hlc,[22,3],n,{...ma,fields:['long','short'],types:[P2,real(.01,500)]});
add('CMF','Chaikin Money Flow','cmf',hlcv,[20],n,vol);
add('EFI','Elder Force Index','fi',cv,[13],two,vol);
add('KST','Know Sure Thing (upstream convention)','kst',close,[10,15,20,30,10,10,10,15],p=>Math.max(...p.slice(0,4))+1,{fields:['kst','signal'],valid:p=>p[0]<p[1]&&p[1]<p[2]&&p[2]<p[3]});
add('PBANDS','Projection Bands','pbands',hlc,[20],n,{...ma,types:[P2],fields:['lower','upper']});
add('PFE','Polarized Fractal Efficiency','pfe',close,[10,5],p=>n(p)+1,{types:[P2,P]});
add('POSC','Projection Oscillator','posc',hlc,[14,3],n,{types:[P2,P]});
add('RMI','Relative Momentum Index','rmi',close,[14,5],p=>p[1]+1,{types:[P2,P]});
add('RVI_VOL','Relative Volatility Index (upstream convention)','rvi',close,[14,10],p=>p[1],{...wave,types:[P2,P2]});
add('SMI','Stochastic Momentum Index','smi',hlc,[13,25,2],n,{types:[P2,P,P]});
add('TSI','True Strength Index','tsi',close,[25,13],two,{types:[P,P]});
add('VIDYA','Variable Index Dynamic Average (volatility ratio)','vidya',close,[9,30,.2],p=>p[1]-1,{...ma,types:[P2,P2,F],valid:p=>p[0]<p[1]});
add('RMTA','Recursive Moving Trend Average','rmta',close,[20,.5],n,{...ma,types:[P2,F]});
function talibOptions(d,params){return Object.fromEntries(d.paramNames.map((name,i)=>[name,params[i]]))}
for(const m of talibMetadata){
 if(Object.hasOwn(entries,m.name))throw Error('Duplicate indicator '+m.name);
 const impl=talibFunctions[m.name],d={...m,official:true,source:'TA-Lib 0.8.4 / 6435b2ad',min:m.params.length,max:m.params.length,ordered:false};
 d.valid=p=>{try{return Number.isInteger(impl.lookback(talibOptions(d,p)))&&impl.lookback(talibOptions(d,p))>=0}catch{return false}};
 d.lookback=p=>impl.lookback(talibOptions(d,p))+1;
 for(const key of ['inputs','params','paramNames','fields','outputKeys','figureTypes'])Object.freeze(d[key]);
 for(const t of d.types){if(t.values)Object.freeze(t.values);Object.freeze(t)}Object.freeze(d.types);
 entries[m.name]=Object.freeze(d);
}
for(const d of mathDefinitions){if(Object.hasOwn(entries,d.name))throw Error('Duplicate indicator '+d.name);entries[d.name]=d}
export const extensionDefinitions=Object.freeze(entries);
const byKind=new Map(Object.values(entries).map(d=>[d.kind,d]));
export const extensionForKind=kind=>byKind.get(kind);
export function validExtensionParams(d,p){
 return Array.isArray(p)&&p.length===d.params.length&&p.every((v,i)=>{const t=d.types[i];return Number.isFinite(v)&&v>=t.min&&v<=t.max&&(!t.integer||Number.isInteger(v))&&(!t.values||t.values.includes(v))})&&(!d.ordered||p.every((v,i)=>!i||v>p[i-1]))&&d.valid(p);
}
export function extensionFigures(d){return d.fields.map((key,i)=>({key,title:key==='p0'?d.title+': ':key+': ',type:d.figureTypes?.[i]??'line',...(d.figureTypes?.[i]==='bar'?{baseValue:0}:{})}))}
export function calculateExtension(rows,d,params){
 const result=rows.map(()=>({}));
 function segment(start,end){
  const len=end-start;
  if(len<Math.max(1,d.lookback(params)))return;
  const input=d.inputs.map(field=>rows.slice(start,end).map(r=>r[field]));
  if(d.compute){
   const output=d.compute(...input,...params),series=d.fields.length===1?[output]:output;
   if(series.length!==d.fields.length||series.some(s=>!Array.isArray(s)||s.length!==len))throw Error('Invalid math output '+d.name);
   for(let j=0;j<series.length;j++)for(let i=0;i<len;i++)if(Number.isFinite(series[j][i]))result[start+i][d.fields[j]]=series[j][i];
   return;
  }
  if(d.official){
   const source=d.price?Object.fromEntries(d.inputs.map((field,i)=>[field,Float64Array.from(input[i])])):Float64Array.from(input[0]);
   const output=talibFunctions[d.name].calculate(source,talibOptions(d,params));
   const series=d.outputKeys.map(k=>output[k]);
   const offset=output.begIdx,count=series[0]?.length;
   if(!Number.isInteger(offset)||offset<0||!Number.isInteger(count)||offset+count>len||series.some(x=>!ArrayBuffer.isView(x)||x.length!==count))throw Error('Invalid TA-Lib output: '+d.name);
   for(let j=0;j<series.length;j++)for(let i=0;i<count;i++)if(Number.isFinite(series[j][i]))result[start+offset+i][d.fields[j]]=series[j][i];
   return;
  }
  // Upstream TRIMA uses fractional indices for odd periods and incorrect
  // weights. Use the mathematical triangular window, independently checked.
  let output;
  if(d.method==='trima'){
   const period=params[0],weights=Array.from({length:period},(_,i)=>Math.min(i+1,period-i)),den=weights.reduce((a,b)=>a+b,0);
   output=[];for(let i=period-1;i<len;i++)output.push(weights.reduce((sum,w,j)=>sum+w*input[0][i-period+1+j],0)/den);
  }else output=ta[d.method](...input,...params);
  const series=d.fields.length===1?[output]:output;
  if(!Array.isArray(series)||series.length!==d.fields.length||series.some(s=>!Array.isArray(s)||s.length>len))throw Error('Invalid upstream output: '+d.kind);
  for(let j=0;j<series.length;j++){
   const s=series[j],offset=end-s.length;
   for(let i=0;i<s.length;i++)if(Number.isFinite(s[i]))result[offset+i][d.fields[j]]=s[i];
  }
 }
 let start=0;
 for(let i=0;i<=rows.length;i++){
  if(i===rows.length||!d.inputs.every(k=>Number.isFinite(rows[i][k]))){segment(start,i);start=i+1;}
 }
 return result;
}
