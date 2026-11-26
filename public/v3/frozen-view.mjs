import {isSpotMarket} from '../market.mjs';
import {drawingOperand,drawingValue,periods} from './rules.mjs';
import {validFrozenDrawingList} from '../workspace.mjs';
const lineNames=new Set(['horizontalStraightLine','straightLine','rayLine','segment','horizontalRayLine','horizontalSegment']);
export function freezeChartView(view,coins){
 if(view===null||view===undefined)return null;
 if(!view||typeof view!=='object'||Object.keys(view).some(k=>!['coin','period','drawings'].includes(k))||!Array.isArray(coins)||coins.length!==1||coins[0]!==view.coin||!(isSpotMarket(view.coin)||/^[A-Za-z0-9._:-]{1,30}$/.test(view.coin))||!Object.hasOwn(periods,view.period)||!Array.isArray(view.drawings)||view.drawings.length>64||!validFrozenDrawingList(view.drawings)||new TextEncoder().encode(JSON.stringify(view)).length>12000)throw Error('invalid_frozen_chart_view');
 return structuredClone(view);
}
export function snapshotOverlays(rule,coin,period){
 const view=rule.view?.coin===coin&&rule.view.period===period?rule.view:null;
 const drawings=(view?.drawings??[]).filter(d=>d.visible!==false),lines=[],annotations=[],unsupported=[];
 const seen=new Map();
 for(const d of drawings){
  if(lineNames.has(d.name)){
   try{lines.push({...drawingOperand(d,period).geometry,color:d.color,width:d.width,lineType:d.lineType});seen.set(d.id,JSON.stringify(drawingOperand(d,period).geometry))}catch{unsupported.push(d.name)}
  }else if(['simpleAnnotation','simpleTag'].includes(d.name)&&typeof d.label==='string'&&d.points.length===1){
   annotations.push({id:d.id,label:d.label,point:d.points[0],color:d.color,...(d.name==='simpleAnnotation'?{fontSize:d.fontSize??16,offsetX:d.offsetX??0,rotation:d.rotation??0}:{})});
  }else unsupported.push(d.name);
 }
 function visit(n){if(n.children)n.children.forEach(visit);else for(const o of [n.left,n.right])if(o?.kind==='drawing'&&o.period===period&&seen.get(o.geometry.id)!==JSON.stringify(o.geometry)){lines.push(o.geometry);seen.set(o.geometry.id,JSON.stringify(o.geometry))}}
 visit(rule.expression);
 return {lines,annotations,unsupported:[...new Set(unsupported)],captured:view?.drawings.length??0};
}
export function overlayValues(overlays,rows,period){
 if(!rows.length)return [];
 const start=rows[0].timestamp,end=rows.at(-1).timestamp+periods[period];
 return [...overlays.lines.flatMap(g=>rows.map(r=>drawingValue(g,r.timestamp)).filter(Number.isFinite)),...overlays.annotations.filter(a=>a.point.timestamp>=start&&a.point.timestamp<end).map(a=>a.point.value)];
}
