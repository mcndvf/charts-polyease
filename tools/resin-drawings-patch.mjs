// Real drawing handles in the pinned guest, with rollback-journal writes.
export function patchDrawings(source){
 const a='    currentSink.drawingLog.push({ kind, id: h.id, bar: currentSink.idx, state: h.state });'
 if(source.split(a).length!==2)throw Error('Pinned drawing allocation mismatch')
 const constructors=[
 'return { time: time ?? null, index: index ?? null, price: price ?? null };',
 'return { time: null, index, price };',
 'return { time, index: null, price };',
 'return { time: time ?? null, index: index ?? null, price };',
 'return { time: null, index: null, price: null };',
 'return { time: point.time, index: point.index, price: point.price };'
 ];
 for(const c of constructors){if(source.split(c).length!==2)throw Error('Pinned chart point constructor mismatch');source=source.replace(c,c.replace('return {','return peChartPoint({').replace(' };',' });'))}
 const signature='bgcolor?: unknown): undefined {'
 const startCell=source.indexOf('export function tableCell('),sig=source.indexOf(signature,startCell)
 if(startCell<0||sig<0)throw Error('Pinned table signature mismatch')
 source=source.slice(0,sig)+source.slice(sig).replace(signature,'bgcolor?: unknown, tooltip?: unknown, fontFamily?: unknown, formatting?: unknown): undefined {')
 const begin=source.indexOf('  if (typeof textColor === "string") writeField(handle,',source.indexOf('export function tableCell(')),end=source.indexOf('  return undefined;',begin)
 if(begin<0||end<0)throw Error('Pinned table cell attributes mismatch')
 source=source.slice(0,begin)+`
  for(const [field,value] of Object.entries({text_color:textColor,bgcolor,text_halign:_halign,text_valign:_valign,text_size:_size,width:_width,height:_height,tooltip,text_font_family:fontFamily,text_formatting:formatting})){
    if(field==="width"||field==="height"){if(value!==undefined&&value!==null&&!(typeof value==="number"&&Number.isNaN(value))&&!(typeof value==="number"&&Number.isFinite(value)&&value>=0&&value<=100))throw Error("Unsupported table cell dimension");}
    writeField(handle,key+":"+field,typeof value==="string"||typeof value==="number"&&Number.isFinite(value)?value:null);
  }
`+source.slice(end)
 const registry='const handles = new WeakSet<object>();'
 if(source.split(registry).length!==2)throw Error('Pinned drawing registry mismatch')
 source=source.replace(registry,registry+`
const peHandlesByState = new WeakMap<object,DrawingHandle>();
// Preserve the original log and deletion/rollback semantics. Only index
// active records, avoiding a full historical-log scan per new drawing.
const peActiveByLog=new WeakMap<DrawingRecord[],Map<string,Map<object,DrawingRecord>>>();
const peOwnerByState=new WeakMap<object,{log:DrawingRecord[],kind:string}>();
function peActive(log:DrawingRecord[],kind:string):Map<object,DrawingRecord>{
 let kinds=peActiveByLog.get(log);
 if(!kinds){
  kinds=new Map();
  for(const r of log){
   peOwnerByState.set(r.state,{log,kind:r.kind});
   if(r.state.deleted===1)continue;
   let set=kinds.get(r.kind);if(!set){set=new Map();kinds.set(r.kind,set);}
   set.set(r.state,r);
  }
  peActiveByLog.set(log,kinds);
 }
 let set=kinds.get(kind);if(!set){set=new Map();kinds.set(kind,set);}
 return set;
}
`)
 const rollback='  log.length = journalLogMark;'
 const deleted='  h.state[field] = value;'
 if(source.split(rollback).length!==2||source.split(deleted).length!==2)throw Error('Pinned active drawing index mismatch')
 source=source.replace(rollback,rollback+'\n  peActiveByLog.delete(log);').replace(deleted,deleted+`
  if(field==="deleted"&&value===1){
    const owner=peOwnerByState.get(h.state);
    if(owner)peActiveByLog.get(owner.log)?.get(owner.kind)?.delete(h.state);
  }
`)
 const register='  handles.add(h);'
 if(source.split(register).length!==2)throw Error('Pinned drawing handle mismatch')
 source=source.replace(register,register+'\n  peHandlesByState.set(h.state,h);')
 source+='\nfunction peChartPoint(p:ChartPoint):ChartPoint{(globalThis as any).__peChartPoints?.add(p);return p;}\n';
 return source.replace(a,a+`
    const limit=(globalThis as any).__peDrawingLimits?.[kind];
    if(limit!==undefined){
      const log=currentSink.drawingLog,record=log[log.length-1]!;
      const active=peActive(log,kind);
      peOwnerByState.set(h.state,{log,kind});active.set(h.state,record);
      while(active.size>limit){
        const first=active.values().next().value!;
        writeField({state:first.state} as DrawingHandle,"deleted",1);
      }
    }`)+`
export function drawingAll(kind:string):DrawingHandle[]{
 if(!currentSink)return [];
 // Limited drawing kinds already maintain the exact insertion-ordered
 // active index. Rebuild lazily after rollback. Unlimited kinds retain
 // the full-log path because their allocation does not update that index.
 if((globalThis as any).__peDrawingLimits?.[kind]!==undefined)
  return Array.from(peActive(currentSink.drawingLog,kind).values(),d=>peHandlesByState.get(d.state)!);
 return currentSink.drawingLog.filter(d=>d.kind===kind&&d.state.deleted!==1).map(d=>peHandlesByState.get(d.state)!);
}
export function drawingCopy(h:unknown):DrawingHandle|null{
 if(!isHandle(h)||!handles.has(h)||h.state.deleted===1)return null;
 const copy=newHandle(h.kind);
 for(const [k,v] of Object.entries(h.state))if(k!=="deleted")writeField(copy,k,v);
 return copy;
}
function tableHandle(h:unknown):DrawingHandle{
 if(!isHandle(h)||!handles.has(h)||h.kind!=="table"||h.state.deleted===1)throw Error("Invalid table handle");
 return h;
}
function cellKey(h:DrawingHandle,c:unknown,r:unknown):string{
 if(!Number.isInteger(c)||!Number.isInteger(r)||(c as number)<0||(r as number)<0||(c as number)>=Number(h.state.columns)||(r as number)>=Number(h.state.rows))throw Error("Table cell outside bounds");
 return "cell:"+c+":"+r;
}
export function tableSetCell(field:string){
 return (h:unknown,c:unknown,r:unknown,v:unknown)=>{const t=tableHandle(h);const key=cellKey(t,c,r);if((field==="width"||field==="height")&&!(typeof v==="number"&&Number.isFinite(v)&&v>=0&&v<=100))throw Error("Unsupported table cell dimension");writeField(t,key+":"+field,typeof v==="string"||typeof v==="number"?v:null);};
}
export function tableMerge(h:unknown,c:unknown,r:unknown,ec:unknown,er:unknown){
 const t=tableHandle(h),key=cellKey(t,c,r);cellKey(t,ec,er);
 if(Number(ec)<Number(c)||Number(er)<Number(r))throw Error("Invalid table merge");
 for(const [k,v] of Object.entries(t.state))if(k.startsWith("merge:")&&v===1){
  const [x,y,xx,yy]=k.slice(6).split(":").map(Number);
  if(Number(c)<=xx!&&Number(ec)>=x!&&Number(r)<=yy!&&Number(er)>=y!)throw Error("Overlapping table merge");
 }
 writeField(t,"merge:"+c+":"+r+":"+ec+":"+er,1);
}
export function tableClear(h:unknown,c:unknown,r:unknown,ec:unknown=c,er:unknown=r){
 const t=tableHandle(h);cellKey(t,c,r);cellKey(t,ec,er);
 if(Number(ec)<Number(c)||Number(er)<Number(r))throw Error("Invalid clear range");
 for(let x=Number(c);x<=Number(ec);x++)for(let y=Number(r);y<=Number(er);y++){
  const key=cellKey(t,x,y);
  for(const k of Object.keys(t.state))if(k.startsWith(key+":"))writeField(t,k,null);
 }
}
export function newPolyline(points:unknown,curved=false,closed=false,xloc="bar_index",lineColor="#2196F3",fillColor=null,style="solid",width=1){
 if(typeof curved!=="boolean"||typeof closed!=="boolean")throw Error("Invalid polyline geometry flags");
 if(!Array.isArray(points)||points.length<2||points.length>128||!["bar_index","bar_time"].includes(xloc)||!["solid","dashed","dotted"].includes(style))throw Error("Unsupported polyline geometry");
 const coords=points.flatMap(p=>{
  if(!isChartPoint(p))throw Error("Invalid polyline point");
  const x=xloc==="bar_time"?p.time:p.index,y=p.price;
  if(!Number.isSafeInteger(x)||typeof y!=="number"||!Number.isFinite(y))throw Error("Invalid polyline coordinate");
  return [x,y];
 });
 const h=newHandle("polyline");
 for(const [k,v] of Object.entries({coords:JSON.stringify(coords),xloc,curved:curved?1:0,closed:closed?1:0,color:lineColor,fill:fillColor,style,width}))writeField(h,k,v as any);
 return h;
}
const fillLines=new WeakMap<object,[DrawingHandle,DrawingHandle]>();
export function newLinefill(a:unknown,b:unknown,color:unknown){
 if(!isHandle(a)||!isHandle(b)||!handles.has(a)||!handles.has(b)||a.kind!=="line"||b.kind!=="line"||a===b||a.state.deleted===1||b.state.deleted===1)throw Error("Invalid linefill lines");
 // One fill per unordered line pair. Keep the original handles for getters.
 for(const d of currentSink?.drawingLog??[])if(d.kind==="linefill"&&d.state.deleted!==1&&((d.state.a===a.id&&d.state.b===b.id)||(d.state.a===b.id&&d.state.b===a.id)))writeField({state:d.state} as DrawingHandle,"deleted",1);
 const h=newHandle("linefill");fillLines.set(h,[a,b]);writeField(h,"a",a.id);writeField(h,"b",b.id);writeField(h,"color",typeof color==="string"?color:null);return h;
}
export function linefillGet(h:unknown,n:number){return typeof h==="object"&&h!==null?fillLines.get(h)?.[n]??null:null;}
`
}
export function patchDrawingRT(source){
 const a='  setDisplayField,'
 if(source.split(a).length!==2)throw Error('Pinned drawing imports mismatch')
 let s=source.replace(a,a+'\n  drawingAll, drawingCopy, tableSetCell, tableMerge, tableClear, newPolyline, newLinefill, linefillGet,')
 s=s.replaceAll('copy: drawingNoop,','copy: drawingCopy,')
 const start=s.indexOf('  table: {'),end=s.indexOf('  // chart.point.',start)
 if(start<0||end<0)throw Error('Pinned table runtime mismatch')
 const chunk=s.slice(start,end)
 let out=chunk
 for(const k of ['bgcolor','border_color','border_width','position','frame_color','frame_width'])out=out.replace('set_'+k+': drawingNoop,','set_'+k+': setDisplayField("'+k+'"),')
 for(const k of ['text','bgcolor','text_color','text_size','text_halign','text_valign','width','height','tooltip','text_font_family'])out=out.replace('cell_set_'+k+': drawingNoop,','cell_set_'+k+': tableSetCell("'+k+'"),')
 out=out.replace('merge_cells: drawingNoop,','merge_cells: tableMerge,').replace('clear: drawingNoop,','clear: tableClear,')
 out=out.replace('polyline: {\n    new: drawingNoop,\n    delete: drawingNoop,','polyline: {\n    new: newPolyline,\n    delete: drawingDelete,')
 out=out.replace('linefill: {\n    new: drawingNoop,\n    delete: drawingNoop,\n    set_color: drawingNoop,\n    get_line1: drawingNoop,\n    get_line2: drawingNoop,','linefill: {\n    new: newLinefill,\n    delete: drawingDelete,\n    set_color: setDisplayField("color"),\n    get_line1: (h:unknown)=>linefillGet(h,0),\n    get_line2: (h:unknown)=>linefillGet(h,1),')
 s=s.slice(0,start)+out+s.slice(end)
 const rt='export const rt = {'
 if(s.split(rt).length!==2)throw Error('Pinned drawing collection export mismatch')
 return s.replace(rt,rt+'\n  drawingAll,')
}
