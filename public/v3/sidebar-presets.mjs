import {t} from '../i18n/runtime.mjs'
import {validateExpression,periods} from './rules.mjs'
export function sidebarPresets(period='1h'){
 if(!Object.hasOwn(periods,period))period='1h'
 const indicator=(name,params,input)=>({kind:'indicator',name,params,field:'p0',period,...(input?{input}:{})}),constant=value=>({kind:'constant',value})
 const entries=[
  ['rsi-low','RSI (14) < 30',{op:'lt',left:indicator('RSI',[14]),right:constant(30)}],
  ['rsi-high','RSI (14) > 70',{op:'gt',left:indicator('RSI',[14]),right:constant(70)}],
  ['ema-cross-up',t('收盘价')+' ↑ EMA (20)',{op:'crossUp',left:{kind:'close',period},right:indicator('EMA',[20])}],
  ['ema-cross-down',t('收盘价')+' ↓ EMA (20)',{op:'crossDown',left:{kind:'close',period},right:indicator('EMA',[20])}],
  ['volume-spike',t('成交量')+' > 2 × SMA (20)',{op:'gt',left:{kind:'volume',period},right:{...indicator('SMA',[20],{kind:'volume',period}),scale:2}}],
  ['funding-high',t('资金费率')+' > 0.01%',{op:'gt',left:{kind:'funding',maxAge:360000},right:constant(.0001)}],
  ['funding-low',t('资金费率')+' < -0.01%',{op:'lt',left:{kind:'funding',maxAge:360000},right:constant(-.0001)}]
 ]
 return entries.map(([id,label,expression])=>({id:'preset:'+id,revision:1,label,expression:validateExpression(expression)}))
}
export function evidenceLines(expression,evidence,format=x=>String(x)){
 if(!expression||!evidence)return []
 if(evidence.children)return evidence.children.flatMap((child,i)=>evidenceLines(expression.children?.[i]??expression.children?.[0],child,format)).slice(0,5)
 if(!evidence.left||!evidence.right)return []
 const label=x=>x?.kind==='indicator'?x.name+' ('+(x.params??[]).join(', ')+')':x?.kind==='constant'?'':x?.kind==='close'?t('收盘价'):x?.kind==='volume'?t('成交量'):x?.kind==='funding'?t('资金费率'):x?.kind==='openInterest'?t('未平仓量'):x?.kind??''
 const field=(x,r)=>[label(x),Number.isFinite(r?.value)?format(r.value):'—'].filter(Boolean).join(' ')
 const op={gt:'>',gte:'≥',lt:'<',lte:'≤',crossUp:'↑',crossDown:'↓',between:'…'}[expression.op]??expression.op
 return [field(expression.left,evidence.left)+' '+op+' '+field(expression.right,evidence.right)+(expression.op==='between'?' – '+field(expression.upper,evidence.upper):'')]
}
