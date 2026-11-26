import {registerTextAnnotation} from '../text-annotation.mjs';
import {chartPalette} from '../chart-palette.mjs';
import {periods} from './rules.mjs';
import {registerExtraDrawings} from '../drawing-shapes.mjs';
import {tradeDrawing} from '../drawing-catalog.mjs';
import {mountDrawings} from '../chart-behavior.mjs';
export function nativeSnapshotRecords(rule,coin,period,rows){
 const v=rule.view?.coin===coin&&rule.view.period===period?rule.view:null,records=[],unavailable=[],ids=new Set();
 for(const d of v?.drawings??[]){
  if(d.visible===false)continue;
  if(tradeDrawing(d.name)){unavailable.push(d.name+': observed trades required');continue}
  if(['PE_Regression','PE_BarsPattern'].includes(d.name)){
   const first=Math.min(...d.points.map(p=>p.timestamp)),last=Math.max(...d.points.map(p=>p.timestamp)),step=periods[period];
   if(!rows.length||first<rows[0].timestamp||last>rows.at(-1).timestamp+step-1||rows.some((r,i)=>i>0&&r.timestamp-rows[i-1].timestamp!==step)){
    unavailable.push(d.name+': complete source candles required');continue;
   }
  }
  records.push({...structuredClone(d),lock:true});ids.add(d.id);
 }
 function visit(n){if(n.children)n.children.forEach(visit);else for(const o of [n.left,n.right])if(o?.kind==='drawing'&&o.period===period){
  const g=o.geometry,existing=records.find(x=>x.id===g.id);
  if(existing&&existing.name===g.name&&JSON.stringify(existing.points)===JSON.stringify(g.points))continue;
  let id=g.id||'rule-line';while(ids.has(id))id+='-rule';ids.add(id);records.push({...structuredClone(g),id,lock:true});
 }}
 visit(rule.expression);return {records,unavailable,captured:v?.drawings.length??0};
}
let registered=false;
export function mountNativeSnapshot(host,{rule,coin,period,rows,theme,k=globalThis.klinecharts}){
 if(!k||!rows.length)throw Error('Native chart unavailable');
 if(!registered){registerExtraDrawings(k);registerTextAnnotation(k,()=>chartPalette());registered=true}
 const {records,unavailable,captured}=nativeSnapshotRecords(rule,coin,period,rows);
 const chart=k.init(host,{timezone:'UTC',styles:theme??(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')});
 if(!chart)throw Error('Native chart unavailable');
 let manager;
 try{
  const data=rows.map(r=>({timestamp:r.timestamp,open:r.open,high:r.high,low:r.low,close:r.close,...(Number.isFinite(r.volume)?{volume:r.volume}:{})}));
  manager=mountDrawings(chart,records,periods[period],()=>{},()=>({trades:[],rows:data}));
  chart.applyNewData(data);
  // Read-only chart: lock original drawing geometry; no edits to account or live workspace.
  const observer=new ResizeObserver(()=>chart.resize());observer.observe(host);
  return {captured,unavailable,records,rendered:()=>records.filter(r=>chart.getOverlayById(r.id)).map(r=>r.id),dispose(){observer.disconnect();manager.dispose();k.dispose(host)}};
 }catch(e){manager?.dispose();k.dispose(host);throw e}
}
