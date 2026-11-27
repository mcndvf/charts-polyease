import {normalizeFiniteSelector,expandNamedFiniteSelectors,normalizeRequestArguments} from '../public/pine/finite-selector.mjs'
import {expandDynamicInheritance} from '../services/pine/resin-dynamic-inherit.mjs'
import {build} from 'esbuild'
import {patchDrawings,patchDrawingRT} from './resin-drawings-patch.mjs'
import {patchMagnifiedStrategy,patchMagnifiedContext} from './resin-magnified-recalc-patch.mjs'
import {patchNetOrders} from './resin-net-orders-patch.mjs'
import {readFile,writeFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
const root=fileURLToPath(new URL('../',import.meta.url)),check=process.argv.includes('--check'),auditAt=process.argv.indexOf('--audit-output'),auditPath=auditAt<0?null:process.argv[auditAt+1]
if(auditAt>=0&&(!auditPath?.startsWith('/tmp/')||!auditPath.endsWith('.mjs')||check))throw Error('Audit bundle must be an explicit /tmp/*.mjs path')
const strictTimezones={name:'resin-guest-timezone-boundary',setup(b){b.onLoad({filter:/\/runtime\/datetime\.ts$/},async({path})=>{if(!path.includes('/@nullarch/resin/'))return;const source=await readFile(path,'utf8'),needle='  if (fmt === null) return ms;';if(source.split(needle).length!==2)throw Error('Pinned Resin timezone patch no longer matches');return {contents:source.replace(needle,'  if (fmt === null) throw new Error(\"Unsupported timezone in Resin guest: \" + timezone);'),loader:'ts'}})}}
// The pinned upstream discards alert arguments. Emit them at the actual AST
// call site, including inside UDF/method/conditional statements. No text rewriting
// of the submitted Pine and no evaluation in the browser host.
const alertCodegen={name:'resin-historical-alert-calls',setup(b){
 b.onLoad({filter:/\/transpiler\/codegen\.ts$/},async({path})=>{
  if(!path.includes('/@nullarch/resin/'))return
  let source=await readFile(path,'utf8')
  const stmt='        const nestedPlotArgs = [...stmt.expr.args, ...stmt.expr.kwargs.map((kw) => kw.value)].filter('
  const expr='  if (program.noopStmtCalls.has(expr)) {'
  if(source.split(stmt).length!==2||source.split(expr).length!==2)throw Error('Pinned Resin alert patch mismatch')
  source=source.replace(stmt,'        if (stmt.expr.callee.kind === "Identifier" && ["alert","alertcondition"].includes(stmt.expr.callee.name)) return genCallExpr(stmt.expr, program, funcCtx)+";";\n'+stmt)
  const code=`  if (program.noopStmtCalls.has(expr) && expr.callee.kind === "Identifier" && ["alert","alertcondition"].includes(expr.callee.name)) {
    if (secCtx !== null) throw new Error("Alert in security context is unsupported");
    const name=expr.callee.name;
    const keys=name==="alert"?["message","freq"]:["condition","title","message"];
    if(expr.args.length>keys.length || expr.kwargs.some((kw,i)=>!keys.includes(kw.name)||keys.indexOf(kw.name)<expr.args.length||expr.kwargs.slice(0,i).some(k=>k.name===kw.name)))throw new Error("Invalid historical alert arguments");
    const values=keys.map((key,i)=>expr.args[i]??expr.kwargs.find(kw=>kw.name===key)?.value);
    if(!values[0])throw new Error("Missing historical alert argument");
    const constText=v=>v.kind==="StringLiteral"||v.kind==="Identifier"||v.kind==="BinOp"&&v.op==="+"&&constText(v.left)&&constText(v.right);
    if(name==="alertcondition"&&values.slice(1).some(v=>v&&!constText(v)))throw new Error("alertcondition title/message must be a constant string in historical mode");
    const args=values.map((v,i)=>v?genExpr(v,program,funcCtx):name==="alert"&&i===1?JSON.stringify("freq_once_per_bar"):JSON.stringify(""));
    return \`$.peHistoricalAlert(\${JSON.stringify(name)},\${expr.line},\${expr.col},\${args.join(",")})\`;
  }
`;
  source=source.replace(expr,code+expr)
  const varip='  // From v6 on, strategy.exit() weighs both levels'
  if(source.split(varip).length!==2)throw Error('Pinned Resin varip patch mismatch')
  source=source.replace(varip,'  if (!program.isStrategy && (program.varipSlots.length || program.varipFnVarSlots.length)) lines.push(`$.setIntrabarSlots([${program.varipSlots.join(", ")}], [${program.varipFnVarSlots.join(", ")}]);`);\n'+varip)
  const udt="  return `function ${stmt.name}(${params.join(\", \")}) {\\n  return { ${fieldEntries.join(\", \")} };\\n}`;"
  if(source.split(udt).length!==2)throw Error('Pinned UDT factory mismatch')
  source=source.replace(udt,"  const persistentFields=stmt.fields.filter(f=>(f as any).intrabar).map(f=>f.name);\n  return `function ${stmt.name}(${params.join(\", \")}) {\\n  return $.peTypeObject({ ${fieldEntries.join(\", \")} }, ${JSON.stringify(persistentFields)});\\n}`;")
  const fieldStart=source.indexOf('function genFieldAssignment('),fieldEnd=source.indexOf('\n}',fieldStart)
  if(fieldStart<0||fieldEnd<0)throw Error('Pinned point field codegen mismatch')
  const chunk=source.slice(fieldStart,fieldEnd)
  const pointAnchor='  const typeInfo = program.udtTypes.get(typeName)!;'
  if(chunk.split(pointAnchor).length!==2)throw Error('Pinned point field codegen anchor mismatch')
  const pointCode=`  if(typeName===CHART_POINT_FIELD_TYPE){
    if(isControlFlowExpr(stmt.value))throw Error("Point field control flow not supported");
    const pre:string[]=[];hoistLazyStatefulCalls(stmt.value,program,funcCtx,pre);
    const obj=genExpr(stmt.object,program,funcCtx),value=genExpr(stmt.value,program,funcCtx);
    return withLazyPrelude(pre,\`$.peAssignPoint(\${obj},\${JSON.stringify(stmt.field)},\${value});\`);
  }
`
  source=source.slice(0,fieldStart)+chunk.replace(pointAnchor,pointCode+pointAnchor)+source.slice(fieldEnd)
  const all='      if (program.builtinArrayConstants.has(expr)) return "[]";'
  if(source.split(all).length!==2)throw Error('Pinned drawing collection codegen mismatch')
  source=source.replace(all,'      if (program.builtinArrayConstants.has(expr)) return expr.obj.kind==="Identifier"&&expr.attr==="all"&&["line","label","box","table","polyline","linefill"].includes(expr.obj.name)? `rt.drawingAll(${JSON.stringify(expr.obj.name)})` : "[]";')
  const count='args.push("$.barCount", secCtx === null ? "$.idx" : secCtx.loopVar);'
  if(source.split(count).length!==4)throw Error('Pinned dynamic history capacity mismatch')
  source=source.replaceAll(count,'args.push("($.peCapacity ?? $.barCount)", secCtx === null ? "$.idx" : secCtx.loopVar);')
  const confirmedHtf='  if (securityExprCall !== undefined) {'
  // Only the guest-approved scalar prior-field calls may take this route.
  // The second occurrence is genCallExpr, not the chart-history index path.
  const historyAt=source.indexOf(confirmedHtf)
  if(historyAt<0||historyAt===source.lastIndexOf(confirmedHtf))throw Error('Pinned confirmed HTF history codegen mismatch')
  source=source.slice(0,historyAt)+source.slice(historyAt).replace(confirmedHtf,confirmedHtf+'\n      if(securityExprCall.lookahead)throw Error("Unsupported outer history reference to confirmed HTF request");')
  const confirmedAt=source.lastIndexOf(confirmedHtf)
  if(confirmedAt<0)throw Error('Pinned confirmed HTF codegen mismatch')
  source=source.slice(0,confirmedAt)+source.slice(confirmedAt).replace(confirmedHtf,confirmedHtf+`
    if(securityExprCall.lookahead){
      const e=expr.args[2];
      if(e?.kind!=="IndexAccess"||e.obj.kind!=="Identifier"||!["open","high","low","close","volume"].includes(e.obj.name)||e.index.kind!=="NumberLiteral"||!Number.isSafeInteger(e.index.value)||e.index.value<1||e.index.value>2000||secCtx!==null)throw Error("Unsupported confirmed HTF expression");
      return \`$.peConfirmedHtf(\${securityExprCall.slot},\${JSON.stringify(e.obj.name)},\${e.index.value},\${securityExprCall.gaps})\`;
    }`)
  const lower='    if (builtinName === "request.security_lower_tf") {'
  const tuple='    const reads = names.map((n, i) => `${n} = [${elemCodes[i]}]`);'
  if(source.split(lower).length!==2||source.split(tuple).length!==2)throw Error('Pinned lower timeframe patch mismatch')
  source=source.replace(lower,lower+'\n      const field=expr.args[2]; if(secCtx!==null||!field)throw new Error("Unsupported lower expression"); return `$.peLower(${genExpr(expr.args[0]!,program,funcCtx)},${genExpr(expr.args[1]!,program,funcCtx)},${JSON.stringify(field)})`;')
  source=source.replace(tuple,'    const call=stmt.value as any; const reads=names.map((n,i)=>{const field=securityLowerTfTupleElems[i];if(!field)throw new Error("Unsupported lower tuple expression");return `${n} = $.peLower(${genExpr(call.args[0],program,funcCtx)},${genExpr(call.args[1],program,funcCtx)},${JSON.stringify(field)})`;});')
  return {contents:source,loader:'ts'}
 })
}}
const lowerSurface={name:'resin-exact-lower-feed',setup(b){b.onLoad({filter:/\/transpiler\/surface\.ts$/},async({path})=>{if(!path.includes('/@nullarch/resin/'))return;const source=await readFile(path,'utf8'),a='name: "request.security_lower_tf",\n    use: "call",\n    tier: "stub",';if(source.split(a).length!==2)throw Error('Pinned lower surface patch mismatch');return {contents:source.replace(a,a.replace('"stub"','"approximated"')),loader:'ts'}})}}
const explicitEmptyChar={name:'resin-explicit-empty-char',setup(b){b.onLoad({filter:/\/analyzer\/call-expr\.ts$/},async({path})=>{if(!path.includes('/@nullarch/resin/'))return;const source=await readFile(path,'utf8'),needle='ch.kind === "StringLiteral" && ch.value !== "" ? ch.value : "★"';if(source.split(needle).length!==2)throw Error('Pinned Resin char patch mismatch');const extra={
 'polyline.new':['points','curved','closed','xloc','line_color','fill_color','line_style','line_width'],
 'linefill.new':['line1','line2','color'],
 'table.merge_cells':['table_id','start_column','start_row','end_column','end_row'],
 'table.clear':['table_id','start_column','start_row','end_column','end_row']
 };for(const k of ['bgcolor','border_color','border_width','position','frame_color','frame_width'])extra['table.set_'+k]=['table_id',k];for(const k of ['text','bgcolor','text_color','text_size','text_halign','text_valign','width','height','tooltip','text_font_family'])extra['table.cell_set_'+k]=['table_id','column','row',k];
 const anchor='export const DRAWING_STATE_PARAM_NAMES: Readonly<Record<string, readonly string[]>> = {'
 if(source.split(anchor).length!==2)throw Error('Pinned drawing signatures mismatch')
 return {contents:source.replace(needle,'ch.kind === "StringLiteral" ? ch.value : "★"').replace(anchor,anchor+'\n  ...'+JSON.stringify(extra)+','),loader:'ts'}})}}
const observedReplay={name:'resin-observed-update-replay',setup(b){
 b.onLoad({filter:/\/transpiler\/analyzer\.ts$/},async({path})=>{
  if(!path.includes('/@nullarch/resin/'))return
  let source=await readFile(path,'utf8')
  const start=source.indexOf('export const BARSTATE_PROPS:'),end=source.indexOf(']);',start)
  if(start<0||end<0)throw Error('Pinned Resin barstate patch mismatch')
  const old=source.slice(start,end),next=old.replace(/\["(is\w+)", "[^"]+"\]/g,(_,key)=>'["'+key+'", "$.peBarState(\\"'+key+'\\", $.idx)"]')
  if(old===next||!next.includes('peBarState'))throw Error('Pinned Resin barstate patch mismatch')
  return {contents:source.slice(0,start)+next+source.slice(end),loader:'ts'}
 })
 b.onLoad({filter:/\/runtime\/engine\.ts$/},async({path})=>{
  if(!path.includes('/@nullarch/resin/'))return
  let source=await readFile(path,'utf8')
  const a='    const ctx = Context.from(r, varSlotsOrData as OHLCVData, opts);'
  const z='    ctx.advance();\n    barFn();\n    const snap: BarSnapshot = {};'
  if(source.split(a).length!==2||source.split(z).length!==2)throw Error('Pinned Resin replay patch mismatch')
  source=source.replace('import { Context, type ContextOptions, type OHLCVData } from "./context";','import { Context, type ContextOptions, type OHLCVData } from "./context";\nimport { BarState } from "./rollback";\nimport { closeDrawingJournal } from "./drawing";')
  source=source.replace(a,'    const {peUpdates, ...ordinaryOpts} = opts as any;\n    const ctx = Context.from(r, varSlotsOrData as OHLCVData, ordinaryOpts);\n    if(peUpdates) ctx.peReplay = peUpdates;')
  const code=`    ctx.advance();
    const updates = ctx.peReplay?.groups.get(i);
    if (!updates) barFn();
    else {
      const state = new BarState(ctx);
      try {
        for (let j=0;j<updates.length;j++) {
          if (j) state.restore();
          const u=updates[j];
          ctx.peUpdate={...u,first:j===0};
          ctx.high.setCurrent(u.high);ctx.low.setCurrent(u.low);ctx.close.setCurrent(u.close);ctx.volume.setCurrent(u.volume);
          ctx.stepsLeft=ctx.limits.maxStepsPerBar;
          for (const p of ctx.plots) p.setCurrent(NaN);
          for (const c of ctx.plotColors) c[i]=null;
          for (const v of ctx.vizSeries) v[i]=NaN;
          barFn();
          const persistent = new Set();
          const scalar = v=>v==null||["number","string","boolean"].includes(typeof v);
          function persistCollection(v,depth=0) {
            if(scalar(v))return;
            if(depth>2||v==null||typeof v!=="object")throw new Error("Unsupported varip collection content");
            if(persistent.has(v))return;
            persistent.add(v);
            if(globalThis.__peChartPoints?.has(v)){if(Object.keys(v).some(k=>!["time","index","price"].includes(k))||Object.values(v).some(x=>x!==null&&typeof x!=="number"))throw new Error("Invalid chart point");return;}
            if(Array.isArray(v)){for(const x of v)persistCollection(x,depth+1);}
            else if(v instanceof Map){for(const [k,x] of v){if(!scalar(k))throw new Error("Unsupported varip map key");if(!scalar(x)&&!globalThis.__peChartPoints?.has(x))throw new Error("Unsupported varip map content");persistCollection(x,depth+1);}}
            else throw new Error("Observed replay supports primitive collections only");
          }
          state.peCheckUdtBindings();
          for (const v of [...[...ctx.intrabarVarSlots].map(k=>ctx.vars[k]),...[...ctx.intrabarFnVarSlots].map(k=>ctx.fnVars[k])])if(!globalThis.__peIntrabarFields?.has(v))persistCollection(v);
          // Field-level persistence is independent of the variable holding the
          // UDT. Find the marked fields before checking ordinary aliases.
          const roots=[...ctx.vars,...ctx.fnVars,...ctx.taSlots],visited=new Set();
          function scanFields(v){
            if(v==null||typeof v!=="object"||visited.has(v)||ArrayBuffer.isView(v))return;
            visited.add(v);
            if(v instanceof Map){for(const [k,x] of v){scanFields(k);scanFields(x)}return;}
            if(v instanceof Set){for(const x of v)scanFields(x);return;}
            const fields=globalThis.__peIntrabarFields?.get(v);
            for(const [k,x] of Object.entries(v)){if(fields?.has(k))persistCollection(x);else scanFields(x);}
          }
          roots.forEach(scanFields);
          const seen=new Set();
          function checkAlias(v) {
            if(v==null||typeof v!=="object"||seen.has(v))return;
            if(persistent.has(v)){ctx.peReplay.mixedAlias=true;return;}
            seen.add(v);
            if(ArrayBuffer.isView(v))return;
            if(v instanceof Map){for(const [k,x] of v){checkAlias(k);checkAlias(x)}}
            else if(v instanceof Set){for(const x of v)checkAlias(x);}
            else {const fields=globalThis.__peIntrabarFields?.get(v);for(const [k,x] of Object.entries(v))if(!fields?.has(k))checkAlias(x);}
          }
          ctx.vars.forEach((v,k)=>{if(!ctx.intrabarVarSlots.has(k)||globalThis.__peIntrabarFields?.has(v))checkAlias(v)});
          ctx.fnVars.forEach((v,k)=>{if(!ctx.intrabarFnVarSlots.has(k)||globalThis.__peIntrabarFields?.has(v))checkAlias(v)});
          ctx.taSlots.forEach(checkAlias);
          ctx.peReplay.trace.push({bar:i,observedAt:u.observedAt,confirmed:u.confirmed,values:ctx.plots.map(p=>p.get(0))});
        }
      } finally { closeDrawingJournal(); }
      ctx.peUpdate=undefined;
    }
    const snap: BarSnapshot = {};`
  const vizStart=source.indexOf('    base.viz = {'),vizEnd=source.indexOf('    return base;',vizStart)
  if(vizStart<0||vizEnd<0)throw Error('Pinned visual assembly mismatch')
  const vizCode=source.slice(vizStart,vizEnd)
  source=source.slice(0,vizStart)+'    peAssembleVisuals(r,ctx,base);\n'+source.slice(vizEnd)
  source+='\nfunction peAssembleVisuals(r:any,ctx:any,base:any){\n'+vizCode+'}\n'
  const applyStart=code.indexOf('          ctx.peUpdate='),applyEnd=code.indexOf('          ctx.peReplay.trace.push')
  if(applyStart<0||applyEnd<0)throw Error('Observed step extraction mismatch')
  const lineEnd=code.indexOf('\n',applyEnd),apply=code.slice(applyStart,lineEnd).replace('first:j===0','first')
  const shared='function peApplyObserved(ctx:any,barFn:()=>void,state:BarState,u:any,first:boolean){const i=ctx.idx;\n'+apply+'\n}\n'
  const batch=code.slice(0,applyStart)+'          peApplyObserved(ctx,barFn,state,u,j===0);'+code.slice(lineEnd)
  // One retained context, one compiled per-bar body, one rollback snapshot
  // for the currently observed bar. The original batch and stream share it.
  const stream=`
(globalThis as any).__peStartStream=function(result:any,data:any,opts:any,replay:any,capacity:number){
 const ctx=Context.from(result,data,opts) as any;
 ctx.peReplay=replay;
 ctx.peLogicalCount=data.close.length;
 ctx.peCapacity=capacity;
 const series=[ctx.open,ctx.high,ctx.low,ctx.close,ctx.volume,...ctx.plots,...ctx.histSlots,...ctx.refHistSlots,...ctx.condCallHistSlots,...ctx.condCallRefHistSlots];
 for(const s of series)s.peReserve(capacity);
 const barFn=compile(result.code)(ctx);
 let state:BarState|null=null,previous:any=null,applied=0,barExecutions=0,initializing=true;
 function apply(u:any){
   ctx.limits.deadlineMs=Date.now()+3500;
   const first=!previous||u.timestamp!==previous.timestamp;
   if(first){
     if(previous&&!previous.confirmed)throw Error("Missing previous confirmation");
     if(!initializing){
       const next=ctx.peLogicalCount;
       if(next>=capacity)throw Error("Incremental bar capacity reached");
       if(u.timestamp!==ctx.time[next-1]+ctx.peIntervalMs)throw Error("Incremental bar discontinuity");
       for(const [key,channel] of [["open",ctx.open],["high",ctx.high],["low",ctx.low],["close",ctx.close],["volume",ctx.volume]] as const){channel.peSetAt(next,u[key]);data[key].push(u[key]);}
       ctx.time.push(u.timestamp);ctx.peLogicalCount++;
       for(const c of ctx.plotColors)c.push(null);
       for(const v of ctx.vizSeries)v.push(NaN);
     }
     ctx.advance();state=new BarState(ctx);
   }else{
     if(!state||previous.confirmed)throw Error("Confirmed incremental bar is immutable");
     state.restore();
   }
   const i=ctx.idx,group=ctx.peReplay.groups.get(i)??[];
   if(!initializing){if(group.length===0)group.push(u);else if(group.length===1)group.push(u);else group[1]=u;ctx.peReplay.groups.set(i,group);}
   peApplyObserved(ctx,barFn,state!,u,first);
   previous=u;applied++;barExecutions++;
   if(u.confirmed){closeDrawingJournal();state=null;}
   ctx.peUpdate=undefined;
   const trace=ctx.peReplay.trace.splice(0);
   if(trace.length!==1)throw Error("Incremental trace mismatch");
   if(ctx.diagnostics.messages.length)throw Error(ctx.diagnostics.messages.join("; "));
   return {trace:trace[0],applied,barExecutions,compilations:1,barCount:ctx.barCount};
 }
 const initial=[];
 try{
   for(let i=0;i<replay.first;i++){ctx.advance();barFn();barExecutions++;}
   for(const group of replay.groups.values())for(const u of group)initial.push(apply(u));
   initializing=false;
   return {initial,apply,snapshot:()=>{
     const base={plots:result.plotTitles.map((title:string,i:number)=>({title,values:ctx.plots[i].toArray().slice(0,ctx.barCount)}))};
     peAssembleVisuals(result,ctx,base);
     return base;
   }};

 }catch(e){closeDrawingJournal();throw e;}
};
`
  return {contents:source.replace(z,batch)+'\n'+shared+stream,loader:'ts'}
 })
}}
const emptyArraySum={name:'resin-empty-array-sum',setup(b){b.onLoad({filter:/\/runtime\/array\.ts$/},async({path})=>{if(!path.includes('/@nullarch/resin/'))return;const source=await readFile(path,'utf8'),a='return valid === 0 && arr.length > 0 ? NaN : total;';if(source.split(a).length!==2)throw Error('Pinned array sum patch mismatch');return {contents:source.replace(a,'return valid === 0 ? NaN : total;'),loader:'ts'}})}}
const udtRollback={name:'resin-field-intrabar',setup(b){
 b.onLoad({filter:/\/transpiler\/parser\.ts$/},async({path})=>{
  if(!path.includes('/@nullarch/resin/'))return
  let source=await readFile(path,'utf8'),i=source.indexOf('  private parseTypeField(): TypeField {'),j=source.indexOf('  private inferFieldTypeHintFromDefault',i)
  if(i<0||j<0)throw Error('Pinned UDT parser mismatch')
  const old=source.slice(i,j),next=old.replace('    if (this.check("VAR") || this.check("VARIP")) this.advance();','    const intrabar=this.check("VARIP");\n    if (this.check("VAR") || intrabar) this.advance();').replaceAll('kind: "TypeField",','kind: "TypeField", intrabar,')
  if(next===old)throw Error('Pinned UDT parser mismatch')
  return {contents:source.slice(0,i)+next+source.slice(j),loader:'ts'}
 })
 b.onLoad({filter:/\/runtime\/rollback\.ts$/},async({path})=>{
  if(!path.includes('/@nullarch/resin/'))return
  let source=await readFile(path,'utf8')
  const save='for (const k of Object.keys(o)) node.content.push(k, save(o[k], seen));',restore='for (const k of Object.keys(o)) if (!keys.has(k)) delete o[k];'
  if(source.split(save).length!==2||source.split(restore).length!==2)throw Error('Pinned UDT rollback mismatch')
  source=source.replace(save,'for (const k of Object.keys(o)) if(!(globalThis as any).__peIntrabarFields?.get(o)?.has(k)) node.content.push(k, save(o[k], seen));').replace(restore,'for (const k of Object.keys(o)) if (!keys.has(k) && !(globalThis as any).__peIntrabarFields?.get(o)?.has(k)) delete o[k];')
  const slotA='skipVars.has(i) ? undefined : save(v, seen)',slotB='skipFnVars.has(i) ? undefined : save(v, seen)'
  if(source.split(slotA).length!==2||source.split(slotB).length!==2)throw Error('Pinned UDT slot snapshot mismatch')
  source=source.replace(slotA,'skipVars.has(i) && !(globalThis as any).__peIntrabarFields?.has(v) ? undefined : save(v, seen)').replace(slotB,'skipFnVars.has(i) && !(globalThis as any).__peIntrabarFields?.has(v) ? undefined : save(v, seen)')
  const validate='  // Puts the saved state back; the drawings'
  if(source.split(validate).length!==2)throw Error('Pinned UDT binding validation mismatch')
  source=source.replace(validate,`  private peNewUdtSnapshots=new Map<object,Saved>();
  peCheckUdtBindings():void{
    const seen=new Map<object,Saved>();
    // Existing objects keep their original bar-start snapshots. Merge new
    // constructor graphs by identity, not by copying the live references.
    const visit=(v:unknown)=>{
      if(!(v instanceof Saved)||seen.has(v.obj))return;
      seen.set(v.obj,v);for(const c of v.content)visit(c);
    };
    [...this.vars,...this.fnVars,...this.taSlots,...this.peNewUdtSnapshots.values()].forEach(visit);
    const merge=(v:unknown):unknown=>{
      if(!(v instanceof Saved))return v;
      const prior=seen.get(v.obj);if(prior)return prior;
      const node=new Saved(v.obj,v.kind,[]);seen.set(v.obj,node);
      for(const c of v.content)node.content.push(merge(c));
      return node;
    };
    for(const [slots,current] of [[this.ctx.intrabarVarSlots,this.ctx.vars],[this.ctx.intrabarFnVarSlots,this.ctx.fnVars]] as const){
      for(const i of slots){
        const v=current[i];
        if(!(globalThis as any).__peIntrabarFields?.has(v)||seen.has(v as object))continue;
        const birth=(globalThis as any).__peUdtBirth?.get(v);
        if(!(birth instanceof Saved))throw Error("Missing UDT constructor snapshot");
        this.peNewUdtSnapshots.set(v as object,merge(birth) as Saved);
      }
    }
  }
`+validate)
  source=source.replace('if (!skipVars.has(i)) ctx.vars[i] = restore(this.vars[i], done) as Context["vars"][number];','if (!skipVars.has(i)) ctx.vars[i] = restore(this.vars[i], done) as Context["vars"][number]; else if(this.vars[i] instanceof Saved)restore(this.vars[i],done);').replace('if (!skipFnVars.has(i)) ctx.fnVars[i] = restore(this.fnVars[i], done) as Context["fnVars"][number];','if (!skipFnVars.has(i)) ctx.fnVars[i] = restore(this.fnVars[i], done) as Context["fnVars"][number]; else if(this.fnVars[i] instanceof Saved)restore(this.fnVars[i],done);')
  const birth='    openDrawingJournal(ctx.drawingLog);'
  if(source.split(birth).length!==2)throw Error('Pinned UDT birth capture mismatch')
  source=source.replace(birth,'    if((ctx as any).peReplay){(globalThis as any).__peCaptureUdtBirth=(o:object)=>save(o,new Map());}\n'+birth)
  const ta='    for (const s of this.taSlots) restore(s, done);'
  if(source.split(ta).length!==2)throw Error('Pinned UDT birth rollback mismatch')
  source=source.replace(ta,ta+'\n    for(const s of this.peNewUdtSnapshots.values())restore(s,done);')
  return {contents:source,loader:'ts'}
 })
}}
const finiteDynamic={name:'resin-finite-dynamic-security',setup(b){b.onLoad({filter:/\/transpiler\/pipeline\.ts$/},async({path})=>{
 if(!path.includes('/@nullarch/resin/'))return
 const source=await readFile(path,'utf8'),a='  const analyzed = hoist(analyze(renameShadowingDecls(script), options));'
 if(source.split(a).length!==2)throw Error('Pinned finite dynamic patch mismatch')
 // Expand only the request selector ternaries before upstream analysis.
 // All branch contexts are declared/validated by the guest first.
 const rewrite=`  let expansionBudget=64;
  const expand=(n:any):any=>{
   if(!n||typeof n!=="object")return n;
   if(Array.isArray(n))return n.map(expand);
   for(const key of Object.keys(n))if(typeof n[key]==="object"&&n[key]!==null)n[key]=expand(n[key]);
   if(n.kind==="CallExpr"&&n.callee?.kind==="DotAccess"&&n.callee.obj?.name==="request"&&n.callee.attr==="security"){
    const idx=n.args.slice(0,2).findIndex((x:any)=>x.kind==="TernaryOp");
    if(idx>=0){
     if(--expansionBudget<0)throw Error("Dynamic context expansion limit");
     const x=n.args[idx],branch=(v:any)=>{const c=JSON.parse(JSON.stringify(n));c.args[idx]=v;return expand(c)};
     return {...x,trueExpr:branch(x.trueExpr),falseExpr:branch(x.falseExpr)};
    }
   }
   return n;
  };
  script=expand((${expandDynamicInheritance.toString()})(script,()=>{},(${normalizeFiniteSelector.toString()}),(${expandNamedFiniteSelectors.toString()}),(${normalizeRequestArguments.toString()}),[options?.syminfo?.prefix?options.syminfo.prefix+":"+options.syminfo.ticker:options?.syminfo?.ticker,options?.chartTf]));
`;
 return {contents:source.replace(a,rewrite+a),loader:'ts'}
})}}
const netOrderBook={name:'resin-net-order-book',setup(b){b.onLoad({filter:/\/runtime\/strategy\.ts$/},async({path})=>{if(!path.includes('/@nullarch/resin/'))return;return {contents:patchMagnifiedStrategy(patchNetOrders(await readFile(path,'utf8'))),loader:'ts'}})}}
const drawingRuntime={name:'resin-drawing-lifecycle',setup(b){
 for(const [filter,patch] of [[/\/runtime\/drawing\.ts$/,patchDrawings],[/\/runtime\/rt\.ts$/,patchDrawingRT]])b.onLoad({filter},async({path})=>{if(!path.includes('/@nullarch/resin/'))return;return {contents:patch(await readFile(path,'utf8')),loader:'ts'}})
}}
const magnifiedContext={name:'resin-magnified-recalc',setup(b){b.onLoad({filter:/\/runtime\/context\.ts$/},async({path})=>{if(!path.includes('/@nullarch/resin/'))return;return {contents:patchMagnifiedContext(await readFile(path,'utf8')),loader:'ts'}})}}
const pointFields={name:'resin-chart-point-fields',setup(b){b.onLoad({filter:/\/analyzer\/udt-decls\.ts$/},async({path})=>{
 if(!path.includes('/@nullarch/resin/'))return
 const source=await readFile(path,'utf8'),a="    prog.errors.push(`'chart.point' field-level reassignment is not supported (reassign the whole value): (L${stmt.line}:${stmt.col})`);"
 if(source.split(a).length!==2)throw Error('Pinned chart point analyzer mismatch')
 return {contents:source.replace(a,'    if(!["time","index","price"].includes(stmt.field))prog.errors.push("Invalid chart.point field");'),loader:'ts'}
})}}
const persistentSeries={name:'resin-persistent-series-capacity',setup(b){b.onLoad({filter:/\/runtime\/series\.ts$/},async({path})=>{
 if(!path.includes('/@nullarch/resin/'))return
 let source=await readFile(path,'utf8')
 const a='  get length(): number {'
 if(source.split(a).length!==3)throw Error('Pinned series capacity mismatch')
 const numeric=`  peReserve(n:number):void{
   if(n<this.data.length)throw Error("Cannot truncate active series");
   const data=new Float64Array(n).fill(NaN);data.set(this.data);this.data=data;
 }
 peSetAt(i:number,value:number):void{if(i<0||i>=this.data.length)throw Error("Series capacity");this.data[i]=value;}
`
 const ref=`  peReserve(n:number):void{while(this.data.length<n)this.data.push(null);}
`
 const i=source.indexOf(a),j=source.indexOf(a,i+a.length)
 source=source.slice(0,j)+ref+source.slice(j)
 source=source.slice(0,i)+numeric+source.slice(i)
 return {contents:source,loader:'ts'}
})}}
const guest=await build({plugins:[strictTimezones,alertCodegen,explicitEmptyChar,observedReplay,lowerSurface,emptyArraySum,udtRollback,finiteDynamic,netOrderBook,drawingRuntime,magnifiedContext,pointFields,persistentSeries],absWorkingDir:root,entryPoints:['services/pine/resin-guest.mjs'],bundle:true,write:false,format:'iife',platform:'browser',target:'es2020',minify:true,legalComments:'inline',metafile:true,define:{__PE_ORACLE_AUDIT__:auditPath?'true':'false'}})
if(Object.keys(guest.metafile.inputs).some(x=>!x.startsWith('node_modules/@nullarch/resin/')&&!x.startsWith('node_modules/moment-timezone/')&&!x.startsWith('node_modules/moment/')&&!['services/pine/resin-guest.mjs','services/pine/resin-timezones.mjs','services/pine/resin-lower-expression.mjs','services/pine/resin-dynamic-inherit.mjs','public/pine/observed-updates.mjs','public/pine/finite-selector.mjs','public/pine/runtime-limits.mjs'].includes(x)))throw Error('Unexpected guest dependency')
const license=await readFile(new URL('../node_modules/@nullarch/resin/LICENSE',import.meta.url),'utf8')
const qlicenses=await Promise.all(['quickjs-emscripten-core','@jitl/quickjs-singlefile-browser-release-sync','@jitl/quickjs-ffi-types','moment-timezone','moment'].map(x=>readFile(new URL('../node_modules/'+x+'/LICENSE',import.meta.url),'utf8')))
if(!license.includes('Apache License')||!license.includes('Version 2.0'))throw Error('Resin license mismatch')
const banner='/*! Resin 0.4.0 — pinned 62268ab46629aefa6e71334b54d7446cf5803a54\n'+license+'\n'+qlicenses.join('\n')+' */'
if(banner.slice(0,-2).includes('*/'))throw Error('Unsafe license banner')
const out=await build({absWorkingDir:root,entryPoints:['public/pine/resin-worker.mjs'],bundle:true,write:false,format:'esm',platform:'browser',target:'es2022',minify:true,legalComments:'inline',metafile:true,banner:{js:banner},define:{__RESIN_GUEST__:JSON.stringify(guest.outputFiles[0].text)}})
if(Object.keys(out.metafile.inputs).some(x=>x.includes('/pinets/')||x.includes('/@nullarch/resin/')))throw Error('Resin or PineTS must not execute in host worker')
const bytes=Buffer.from(out.outputFiles[0].contents),path=new URL('../services/pine/resin-runner.bundle.mjs',import.meta.url)
if(auditPath){await writeFile(auditPath,bytes);console.log('Audit-only isolated worker',auditPath);process.exit(0)}
if(check){if(!bytes.equals(await readFile(path)))throw Error('Resin worker stale')}else await writeFile(path,bytes)
console.log('Resin guest and isolated worker',bytes.length,'bytes')
