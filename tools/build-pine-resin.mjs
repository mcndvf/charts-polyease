import {lowerClockRoutes} from '../services/pine/resin-clock-route.mjs'
import {expandLowerSeries,lowerExpression} from '../services/pine/resin-lower-expression.mjs'
import {specializeClockHelpers} from '../services/pine/resin-clock-specialize.mjs'
import {patchTuplePlanner,patchTupleAnalyzer,patchTupleCodegen} from './resin-tuple-context-patch.mjs'
import {pruneUnavailableHistoryTails} from './resin-history-reduction-patch.mjs'
import {normalizeFiniteSelector,expandNamedFiniteSelectors,normalizeRequestArguments,foldStaticMinuteSelectors} from '../public/pine/finite-selector.mjs'
import {inlineSameClockRequests,uncalledMainFunctions} from '../services/pine/resin-same-clock.mjs'
import {expandDynamicInheritance} from '../services/pine/resin-dynamic-inherit.mjs'
import {build} from 'esbuild'
import {patchDrawings,patchDrawingRT} from './resin-drawings-patch.mjs'
import {patchMagnifiedStrategy,patchMagnifiedContext} from './resin-magnified-recalc-patch.mjs'
import {patchNetOrders} from './resin-net-orders-patch.mjs'
import {readFile,writeFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
const root=fileURLToPath(new URL('../',import.meta.url)),check=process.argv.includes('--check'),auditAt=process.argv.indexOf('--audit-output'),auditPath=auditAt<0?null:process.argv[auditAt+1]
if(auditAt>=0&&(!auditPath?.startsWith('/tmp/')||!auditPath.endsWith('.mjs')||check))throw Error('Audit bundle must be an explicit /tmp/*.mjs path')
// Keep the Pine version of each linked compilation unit. Linker line ranges
// identify the original unit; never replace a library's declared version.
const versionHelper=(prefix)=>'import {peVersionAt} from "'+prefix+'passes/libraries";\n'
function patchVersionedCodegen(source){
 const replace=(a,b,count=1)=>{if(source.split(a).length!==count+1)throw Error('Pinned version codegen mismatch: '+a);source=source.replaceAll(a,b)}
 replace('function lazyBoolOps(program: AnalyzedProgram): boolean {\n  return (program.script.version ?? 1) >= 6;','function lazyBoolOps(program: AnalyzedProgram, line:number): boolean {\n  return peVersionAt(program.script,line) >= 6;')
 replace('lazyBoolOps(program)','lazyBoolOps(program,expr.line)',3)
 replace('function boolMayBeNa(program: AnalyzedProgram): boolean {\n  return (program.script.version ?? 1) < 6;','function boolMayBeNa(program: AnalyzedProgram,line:number): boolean {\n  return peVersionAt(program.script,line) < 6;')
 replace('boolMayBeNa(program)','boolMayBeNa(program,expr.line)')
 replace('function dynamicForEnd(program: AnalyzedProgram): boolean {\n  return (program.script.version ?? 1) >= 6;','function dynamicForEnd(program: AnalyzedProgram,line:number): boolean {\n  return peVersionAt(program.script,line) >= 6;')
 replace('endCode: string, program: AnalyzedProgram): string {\n  return dynamicForEnd(program)','endCode: string, program: AnalyzedProgram,line:number): string {\n  return dynamicForEnd(program,line)')
 replace('endCode, program)})','endCode, program,stmt.line)})',4)
 replace('resolveCloseAllSlots(expr, program.script.version ?? 1)','resolveCloseAllSlots(expr, peVersionAt(program.script,expr.line))')
 return versionHelper('./')+source
}
function patchVersionedAnalyzer(source){
 const a='(prog.script.version ?? 1) < 6 &&',b='  if ((prog.script.version ?? 1) >= 6) {'
 if(source.split(a).length!==2||source.split(b).length!==2)throw Error('Pinned version analyzer mismatch')
 const arrayAlias='(stmt.typeHint !== null ? arrayUdtElemType(stmt.typeHint, prog) : null) ?? arrayUdtConstructorElemType(stmt.value, prog, scope);'
 if(source.split(arrayAlias).length!==4)throw Error('Pinned array UDT alias inference mismatch')
 const ternary='    const trueKind = resolveContainerExprKind(target.trueExpr, prog, scope);'
 if(source.split(ternary).length!==2)throw Error('Pinned nullable collection inference mismatch')
 return versionHelper('./')+source.replaceAll(arrayAlias,arrayAlias.slice(0,-1)+' ?? resolveArrayElemUdtType(stmt.value,prog,scope);').replace(a,'peVersionAt(prog.script,expr.line) < 6 &&').replace(b,'  if (peVersionAt(prog.script,stmt.line) >= 6) {').replace(ternary,`    if(target.trueExpr.kind==="NaLiteral")return resolveContainerExprKind(target.falseExpr,prog,scope);
    if(target.falseExpr.kind==="NaLiteral")return resolveContainerExprKind(target.trueExpr,prog,scope);
`+ternary)
}
const mixedLibraryVersions={name:'resin-mixed-library-versions',setup(b){
 b.onLoad({filter:/\/transpiler\/passes\/libraries\.ts$/},async({path})=>{
  if(!path.includes('/@nullarch/resin/'))return
  let source=await readFile(path,'utf8')
  const anchor='  const mainV6 = (script.version ?? 1) >= 6;'
  const gate='    if ((lib.version ?? 1) >= 6 !== mainV6) {'
  const result='return { script: { ...script, body: dropUnreached(merged, new Set(libraryBody)) }, errors, missing, linked };'
  if([anchor,gate,result].some(a=>source.split(a).length!==2))throw Error('Pinned mixed library linker mismatch')
  source=source.replace(anchor,`  // Mixed versions are limited to v5 numerical/visual libraries in a v6
  // script. Cross-context execution has separate clock semantics and is not
  // enabled here. All version-sensitive compiler paths use the unit's line.
  const hasRequest=(n:any):boolean=>{
    if(!n||typeof n!=="object")return false;
    if(n.kind==="CallExpr"&&n.callee?.kind==="DotAccess"&&n.callee.obj?.kind==="Identifier"&&n.callee.obj.name==="request")return true;
    return Object.values(n).some(v=>Array.isArray(v)?v.some(hasRequest):hasRequest(v));
  };
  const mixedSupported=script.version===6&&!hasRequest(script.body)&&order.every(l=>!hasRequest(l.body));
  const versions=Object.fromEntries(order.map(l=>[MAX_LIBRARIES-linked.indexOf(l.path),l.version??1]));
`+anchor).replace(gate,'    if ((lib.version ?? 1) >= 6 !== mainV6 && !(mixedSupported&&lib.version===5)) {')
  source=source.replace(result,'return { script: { ...script, body: dropUnreached(merged, new Set(libraryBody)), peLibraryVersions:versions } as Script, errors, missing, linked };')
  source+='\nexport function peVersionAt(script:Script,line:number):number{return (line<0?(script as any).peLibraryVersions?.[Math.ceil(-line/LINE_SPAN)]:undefined)??script.version??1;}\n'
  return {contents:source,loader:'ts'}
 })
 b.onLoad({filter:/\/transpiler\/analyzer\/arg-dup\.ts$/},async({path})=>{
  if(!path.includes('/@nullarch/resin/'))return
  const source=await readFile(path,'utf8'),a='(prog.script.version ?? 1) < 6'
  if(source.split(a).length!==2)throw Error('Pinned version arg mismatch')
  return {contents:versionHelper('../')+source.replace(a,'peVersionAt(prog.script,call.line) < 6'),loader:'ts'}
 })
 b.onLoad({filter:/\/transpiler\/builtins\/check\.ts$/},async({path})=>{
  if(!path.includes('/@nullarch/resin/'))return
  const source=await readFile(path,'utf8'),a='  const v6 = script.version === 6;',z='if (!v6 && removedInV6(name, kw))'
  if(source.split(a).length!==2||source.split(z).length!==2)throw Error('Pinned version signatures mismatch')
  return {contents:versionHelper('../')+source.replace(a,'').replace(z,'if (peVersionAt(script,line)<6 && removedInV6(name, kw))'),loader:'ts'}
 })
}}
const tuplePlanner={name:'resin-tuple-context-plan',setup(b){b.onLoad({filter:/\/analyzer\/security-script\.ts$/},async({path})=>{if(!path.includes('/@nullarch/resin/'))return;return {contents:patchTuplePlanner(await readFile(path,'utf8')),loader:'ts'}})}}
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
  const enumString='    if (builtinName === "tostring" && (expr.kwargs.length > 0 || program.tostringIntArgCalls.has(expr))) {'
  if(source.split(enumString).length!==2)throw Error('Pinned enum string codegen mismatch')
  source=source.replace(enumString,`    if(builtinName==="tostring"&&(program as any).peEnumStringCalls?.has(expr)){
      const a=expr.args[0]??expr.kwargs.find(k=>k.name==="value")?.value;
      return \`$.peEnumTitle(\${genExpr(a!,program,funcCtx,secCtx)},\${JSON.stringify((program as any).peEnumStringCalls.get(expr))})\`;
    }
`+enumString)
  const limitVerify='  // strategy(commission_type=, commission_value=):'
  if(source.split(limitVerify).length!==2)throw Error('Pinned limit verify codegen mismatch')
  source=source.replace(limitVerify,`  if(program.isStrategy){
    const declaration=program.script.body.find(s=>s.kind==="ExprStmt"&&s.expr.kind==="CallExpr"&&s.expr.callee.kind==="Identifier"&&s.expr.callee.name==="strategy");
    if(declaration?.kind==="ExprStmt"&&declaration.expr.kind==="CallExpr"){
      const v=declaration.expr.kwargs.find(k=>k.name==="backtest_fill_limits_assumption")?.value;
      if(v?.kind==="NumberLiteral"&&Number.isSafeInteger(v.value)&&v.value>=0&&v.value<=1000000)
        lines.push(\`$.strategy.peVerifyExitTicks = \${v.value};\`);
    }
  }
`+limitVerify)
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
      const prior=e?.kind==="IndexAccess"&&e.obj.kind==="Identifier"&&["open","high","low","close","volume"].includes(e.obj.name)&&e.index.kind==="NumberLiteral"&&Number.isSafeInteger(e.index.value)&&e.index.value>=1&&e.index.value<=2000;
      if(prior){if(secCtx!==null)throw Error("Unsupported confirmed HTF expression");
      return \`$.peConfirmedHtf(\${securityExprCall.slot},\${JSON.stringify(e.obj.name)},\${e.index.value},\${securityExprCall.gaps})\`; }
    }`)
  const lower='    if (builtinName === "request.security_lower_tf") {'
  const tuple='    const reads = names.map((n, i) => `${n} = [${elemCodes[i]}]`);'
  if(source.split(lower).length!==2||source.split(tuple).length!==2)throw Error('Pinned lower timeframe patch mismatch')
  source=source.replace(lower,lower+'\n      const field=expr.args[2]; if(secCtx!==null||!field)throw new Error("Unsupported lower expression"); return `$.peLower(${genExpr(expr.args[0]!,program,funcCtx)},${genExpr(expr.args[1]!,program,funcCtx)},${JSON.stringify(field)})`;')
  source=source.replace(tuple,'    const call=stmt.value as any; const reads=names.map((n,i)=>{const field=securityLowerTfTupleElems[i];if(!field)throw new Error("Unsupported lower tuple expression");return `${n} = $.peLower(${genExpr(call.args[0],program,funcCtx)},${genExpr(call.args[1],program,funcCtx)},${JSON.stringify(field)})`;});')
  return {contents:patchTupleCodegen(patchVersionedCodegen(source)),loader:'ts'}
 })
}}
const lowerSurface={name:'resin-exact-lower-feed',setup(b){b.onLoad({filter:/\/transpiler\/surface\.ts$/},async({path})=>{if(!path.includes('/@nullarch/resin/'))return;const source=await readFile(path,'utf8'),a='name: "request.security_lower_tf",\n    use: "call",\n    tier: "stub",';if(source.split(a).length!==2)throw Error('Pinned lower surface patch mismatch');const anchor='  const reportIgnoredStrategyParams = (kwargs:';
 if(source.split(anchor).length!==2)throw Error('Pinned strategy option surface mismatch');
 const proof=`  // Permit actual take-profit verification only for market-entry,
  // ordinary historical strategies, not entry limit/stop orders or
  // ambiguous combined intrabar execution modes.
  const unsupportedVerifiedExit=(n:any):boolean=>{
    if(!n||typeof n!=="object")return false;
    if(n.kind==="CallExpr"){
      const name=dottedName(n.callee);
      if(name==="strategy.entry"||name==="strategy.order"){
        if(n.args.length>3||n.kwargs.some((k:any)=>["limit","stop"].includes(k.name)))return true;
      }else if(name==="strategy"){
        if(n.args.length>6||n.kwargs.some((k:any)=>(["calc_on_order_fills","use_bar_magnifier"].includes(k.name)&&!(k.value.kind==="BoolLiteral"&&k.value.value===false)||k.name==="calc_on_every_tick"&&k.value.kind!=="BoolLiteral")))return true;
      }else if(name==="strategy.exit"){
        if(n.args.length>8||n.kwargs.some((k:any)=>["trail_price","trail_points","trail_offset"].includes(k.name)))return true;
      }
    }
    return Object.values(n).some(v=>Array.isArray(v)?v.some(unsupportedVerifiedExit):unsupportedVerifiedExit(v));
  };
  const mayPlaceLimit=(n:any):boolean=>{
    if(!n||typeof n!=="object")return false;
    if(n.kind==="CallExpr"){
      const name=dottedName(n.callee);
      if((name==="strategy.entry"||name==="strategy.order")&&(n.args.length>3||n.kwargs.some((k:any)=>k.name==="limit")))return true;
      if(name==="strategy.exit"&&(n.args.length>4||n.kwargs.some((k:any)=>k.name==="limit"||k.name==="profit")))return true;
    }
    return Object.values(n).some(v=>Array.isArray(v)?v.some(mayPlaceLimit):mayPlaceLimit(v));
  };
  const hasLimit=mayPlaceLimit(script.body),verifiedExits=!unsupportedVerifiedExit(script.body);
`;
 const option='      if (literal === implemented) continue;';
 if(source.split(option).length!==2)throw Error('Pinned limit assumption warning mismatch');
 const surfaceVisit='      if (entry !== undefined && name !== null) report(entry, name, n.line ?? 0);'
 const visitRoot='  visit(script.body, false);'
 if(source.split(surfaceVisit).length!==3||source.split(visitRoot).length!==2)throw Error('Pinned uncalled request surface mismatch')
 // Keep signature/type/ordinary analyzer validation. Only suppress degraded
 // ticker and security diagnostics in functions proven never to execute.
 const dead=`  const uncalled=(${uncalledMainFunctions.toString()})(script);
  const inactive=new Set<any>();
  const mark=(n:any)=>{if(!n||typeof n!=="object")return;if(n.kind==="CallExpr"&&dottedName(n.callee)==="request.security"&&n.args[2]?.kind!=="TupleExpr"){
    const m=(x:any)=>{if(!x||typeof x!=="object")return;inactive.add(x);for(const v of Object.values(x))if(Array.isArray(v))v.forEach(m);else m(v);};m(n);return;
  }for(const v of Object.values(n))if(Array.isArray(v))v.forEach(mark);else mark(v);};
  for(const f of script.body)if(f.kind==="FuncDecl"&&f.line>=0&&uncalled.has(f.name))mark(f);
`
 return {contents:source.replace(a,a.replace('"stub"','"approximated"')).replace(anchor,dead+proof+anchor).replace(surfaceVisit,'      if (entry !== undefined && name !== null && !(inactive.has(n)&&(name==="request.security"||name.startsWith("ticker.")))) report(entry, name, n.line ?? 0);').replace(option,option+'\n      if(param==="backtest_fill_limits_assumption"&&(!hasLimit||verifiedExits)&&v.kind==="NumberLiteral"&&typeof v.value==="number"&&Number.isSafeInteger(v.value)&&v.value>=0&&v.value<=1000000)continue;'),loader:'ts'}})}}
const explicitEmptyChar={name:'resin-explicit-empty-char',setup(b){b.onLoad({filter:/\/analyzer\/call-expr\.ts$/},async({path})=>{if(!path.includes('/@nullarch/resin/'))return;const source=patchTupleAnalyzer(await readFile(path,'utf8')),needle='ch.kind === "StringLiteral" && ch.value !== "" ? ch.value : "★"';if(source.split(needle).length!==2)throw Error('Pinned Resin char patch mismatch');const extra={
 'polyline.new':['points','curved','closed','xloc','line_color','fill_color','line_style','line_width'],
 'linefill.new':['line1','line2','color'],
 'table.merge_cells':['table_id','start_column','start_row','end_column','end_row'],
 'table.clear':['table_id','start_column','start_row','end_column','end_row']
 };for(const k of ['bgcolor','border_color','border_width','position','frame_color','frame_width'])extra['table.set_'+k]=['table_id',k];for(const k of ['text','bgcolor','text_color','text_size','text_halign','text_valign','width','height','tooltip','text_font_family'])extra['table.cell_set_'+k]=['table_id','column','row',k];
 const anchor='export const DRAWING_STATE_PARAM_NAMES: Readonly<Record<string, readonly string[]>> = {'
 if(source.split(anchor).length!==2)throw Error('Pinned drawing signatures mismatch')
 const localHistory='callee.name === "max_bars_back" && scope.kind === "udf-body" && prog.stmtCalls.has(expr);'
 if(source.split(localHistory).length!==2)throw Error('Pinned local history declaration mismatch')
 const strCall='    analyzeStrCall(expr, method, prog, scope);'
 if(source.split(strCall).length!==2)throw Error('Pinned enum string analysis mismatch')
 const enumString=`    if(method==="tostring"){
      const a=expr.args[0]??expr.kwargs.find(k=>k.name==="value")?.value;
      const enumType=(n:any):string|undefined=>{
        if(!n)return undefined;
        if(n.kind==="DotAccess"&&n.obj?.kind==="Identifier"&&prog.enumTypes.get(n.obj.name)?.members.includes(n.attr))return n.obj.name;
        if(n.kind==="CallExpr"&&n.callee?.kind==="DotAccess"&&n.callee.obj?.name==="input"&&n.callee.attr==="enum")return enumType(n.args[0]??n.kwargs.find((k:any)=>k.name==="defval")?.value);
        return resolveEnumExprType(n,prog,scope);
      };
      const ty=enumType(a),info=ty===undefined?undefined:prog.enumTypes.get(ty);
      if(info){((prog as any).peEnumStringCalls??=new Map()).set(expr,[...info.titles].map(([name,title])=>[ty+"."+name,title]));}
    }
`;
 const inputSource='  source: ["defval", "title"],';if(source.split(inputSource).length!==2)throw Error('Pinned input.source signature mismatch');
 return {contents:versionHelper('../')+source.replace('(prog.script.version ?? 1) >= 6) return undefined','peVersionAt(prog.script,value.line) >= 6) return undefined').replace('resolveCloseAllSlots(expr, prog.script.version ?? 1)','resolveCloseAllSlots(expr, peVersionAt(prog.script,expr.line))').replace(localHistory,'callee.name === "max_bars_back" && prog.stmtCalls.has(expr);').replace(strCall,strCall+'\n'+enumString).replaceAll('["defval", "title", "minval", "maxval", "step", "tooltip"]','["defval", "title", "minval", "maxval", "step", "tooltip", "inline", "group"]').replace(inputSource,'  source: ["defval", "title", "tooltip", "inline", "group"],').replace(needle,'ch.kind === "StringLiteral" ? ch.value : "★"').replace(anchor,anchor+'\n  ...'+JSON.stringify(extra)+','),loader:'ts'}})}}
// Exact TradingView keyword bindings for existing numerical implementations.
const taNamedArguments={name:'resin-ta-named-arguments',setup(b){b.onLoad({filter:/\/analyzer\/ta\.ts$/},async({path})=>{
 if(!path.includes('/@nullarch/resin/'))return
 let source=await readFile(path,'utf8')
 const signatures={hma:['source','length'],linreg:['source','length','offset'],mom:['source','length'],roc:['source','length'],dev:['source','length'],variance:['source','length','biased'],bbw:['series','length','mult']}
 for(const [name,keys] of Object.entries(signatures)){
  const re=new RegExp('^(  '+name+': \u007b[^\n]+?)( \u007d,)$','m'),m=re.exec(source)
  if(!m||m[1].includes('kwargParamNames'))throw Error('Pinned TA named argument mismatch: '+name)
  source=source.replace(m[0],m[1]+', kwargParamNames: '+JSON.stringify(keys)+m[2])
 }
 return {contents:source,loader:'ts'}
})}}
// 'simple' and 'series' are qualifiers, but also legal names in an
// explicitly delimited exported/user function declaration.
function patchContextualFunctionNames(source){
 const keyword='(this.check("IDENTIFIER") || this.check("SERIES") || this.check("TYPE")) && this.peek(1).type === "ASSIGN"'
 if(source.split(keyword).length!==2)throw Error('Pinned contextual keyword argument mismatch')
 source=source.replace(keyword,'(this.check("IDENTIFIER") || this.check("SERIES") || this.check("TYPE") || this.check("SIMPLE") || this.check("METHOD")) && this.peek(1).type === "ASSIGN"')

 const needle='    if (this.check("IDENTIFIER") && this.isFuncDecl()) {'
 if(source.split(needle).length!==2)throw Error('Pinned contextual function parser mismatch')
 return source.replace(needle,`    if ((this.check("SIMPLE")||this.check("SERIES")) && this.peek(1).type==="LPAREN" && this.isBalancedParenThenFatArrowFrom(1)) {
      const nameTok=this.advance();
      const {params,body}=this.parseParamsAndBody();
      return {kind:"FuncDecl",name:nameTok.value,params,body,line:nameTok.line,col:nameTok.col};
    }
`+needle)
}

// Public Pine source exports sometimes insert whitespace before @version.
const spacedVersionDirective={name:'resin-spaced-version-directive',setup(b){b.onLoad({filter:/\/transpiler\/lexer\.ts$/},async({path})=>{
 if(!path.includes('/@nullarch/resin/'))return
 let source=await readFile(path,'utf8')
 const continuation='  "WALRUS",\n  "COMMA",'
 if(source.split(continuation).length!==2)throw Error('Pinned compound continuation mismatch')
 source=source.replace(continuation,'  "WALRUS",\n  "PLUS_ASSIGN",\n  "MINUS_ASSIGN",\n  "STAR_ASSIGN",\n  "SLASH_ASSIGN",\n  "PERCENT_ASSIGN",\n  "COMMA",')
 const annotation='    if (stripped.startsWith("//@")) {'
 if(source.split(annotation).length!==2)throw Error('Pinned expression annotation mismatch')
 source=source.replace(annotation,`    // Documentation annotations are comments, not expression tokens.
    // Never suppress the version directive.
    if (/^\\/\\/@(?:variable|param|returns|function|type|field|description|strategy_alert_message)\\b/.test(stripped) &&
        (this.parenDepth!==0 || this.bracketDepth!==0 || this.lineContinuation)) return;
`+annotation)
 const indent='    const firstWord = /^[A-Za-z_][A-Za-z0-9_]*/.exec(stripped)?.[0] ?? "";'
 if(source.split(indent).length!==2)throw Error('Pinned comma dedent mismatch')
 source=source.replace(indent,`    // A comma between statements may continue the same block; it must not
    // swallow the end of an indented block. Delimited lists are unaffected.
    if(this.lineContinuation&&this.parenDepth===0&&this.bracketDepth===0&&this.tokens.at(-1)?.type==="COMMA"){
      const [width]=this.measureIndent(line);
      if(width<this.indentStack[this.indentStack.length-1]!){
        const comma=this.tokens.pop()!;
        this.tokens.push({type:"NEWLINE",value:"\\n",line:comma.line,col:comma.col});
        this.lineContinuation=false;
      }
    }
`+indent)
 const needle='    if (stripped.startsWith("//@")) {'
 if(source.split(needle).length!==2)throw Error('Pinned version directive lexer mismatch')
 return {contents:source.replace(needle,`    if (/^\\/\\/[ \\t]+@version\\s*=\\s*\\d+\\s*$/.test(stripped)) {
      this.tokens.push({type:"ANNOTATION",value:stripped.replace(/^\\/\\/[ \\t]+@/,"//@"),line:this.line,col:1});
      return;
    }
`+needle),loader:'ts'}
})}}
const enumOverloadTypes={name:'resin-enum-overload-type',setup(b){b.onLoad({filter:/\/analyzer\/func-overloads\.ts$/},async({path})=>{
 if(!path.includes('/@nullarch/resin/'))return
 const source=await readFile(path,'utf8'),needle='        case "input":\n          return INPUT_TYPES[method] ?? null;'
 if(source.split(needle).length!==2)throw Error('Pinned enum overload inference mismatch')
 const methodStart='  const funcDecls = new Map<string, FuncDecl[]>();'
 const methodWalk='        if (expr.callee.kind === "Identifier" && overloadSets.has(expr.callee.name)) resolveCall(expr, scope);'
 const insertBefore='  const typeOfCall = (call: CallExpr, scope: TyScope): Ty => {'
 if([methodStart,methodWalk,insertBefore].some(a=>source.split(a).length!==2))throw Error('Pinned linked method overload mismatch')
 const lowerMethods=`  // Lower only linked-library methods that have overlapping signatures
  // on the same receiver. Reuse the typed ordinary overload pass; no
  // dynamic method-name guess or change to library calculations.
  const groups=new Map<string,MethodDecl[]>(),ordinary=new Set<string>(),lowered=new Map<string,string>();
  for(const s of script.body){
    if(s.kind==="FuncDecl")ordinary.add(s.name);
    if(s.kind==="MethodDecl"){const g=groups.get(s.name)??[];g.push(s);groups.set(s.name,g);}
  }
  for(const [name,g] of groups){
    if(g.some(m=>m.line>=0||!m.params[0]?.typeHint)||Object.keys(BUILTIN_SIGNATURES).some(k=>k.endsWith("."+name)))continue;
    if(!g.some((m,i)=>g.slice(i+1).some(n=>normType(m.params[0]!.typeHint)===normType(n.params[0]!.typeHint)&&arityRange(m as any)[1]>=arityRange(n as any)[0]&&arityRange(n as any)[1]>=arityRange(m as any)[0])))continue;
    if(!isValidOverloadSet(g as any,g.map(m=>arityRange(m as any))))continue;
    const alias=name+"$peMethod";
    lowered.set(name,alias);
    for(const m of g){(m as any).kind="FuncDecl";m.name=alias;}
  }
`;
 const methodRewrite=`  const lowerMethodCall=(call:CallExpr,scope:TyScope):void=>{
    const c=call.callee,name=c.kind==="Identifier"?c.name:c.attr,alias=lowered.get(name);
    if(!alias||c.kind==="Identifier"&&call.line>=0&&ordinary.has(name))return;
    const receiver=c.kind==="Identifier"?call.args[0]:c.obj;
    if(!receiver)return;
    const ty=typeOf(receiver,scope),defs=funcDecls.get(alias);
    if(ty===null||!defs?.some(d=>fit(ty,normType(d.params[0]!.typeHint))==="exact"))return;
    if(c.kind==="DotAccess")call.args.unshift(receiver);
    call.callee={kind:"Identifier",name:alias,line:c.line,col:c.col};
  };
`;
 const methodEntry=insertBefore+'\n    lowerMethodCall(call,scope);'
 const distinguish='      if (!disjoint && !distinguishable(decls[i]!, ranges[i]!, decls[j]!, ranges[j]!)) return false;'
 const typeAlias='  return stripParamQualifierPrefix(hint).replace(/\\s+/g, "");'
 const candidate='      return total >= min && total <= max;'
 if([distinguish,typeAlias,candidate].some(a=>source.split(a).length!==2))throw Error('Pinned overload defaults mismatch')
 const bound=`      if(total<min||total>max||call.args.length>d.params.length)return false;
      if(callee.name.endsWith("$peMethod")&&fit(typeOf(call.args[0]!,scope),normType(d.params[0]!.typeHint))!=="exact")return false;
      const used=new Set(d.params.slice(0,call.args.length).map(p=>p.name));
      for(const k of call.kwargs){if(used.has(k.name)||!d.params.some(p=>p.name===k.name))return false;used.add(k.name);}
      return d.params.every(p=>p.default!==null||used.has(p.name));`
 return {contents:'import {BUILTIN_SIGNATURES} from "../builtins/signatures";\n'+source.replace(methodStart,lowerMethods+methodStart).replace(insertBefore,methodRewrite+methodEntry).replace(methodWalk,'        lowerMethodCall(expr,scope);\n'+methodWalk).replace(distinguish,'      if (!disjoint && decls[i]!.params.filter(p=>p.default===null).length===decls[j]!.params.filter(p=>p.default===null).length && !distinguishable(decls[i]!, ranges[i]!, decls[j]!, ranges[j]!)) return false;').replace(typeAlias,`  const base=stripParamQualifierPrefix(hint).replace(/\\s+/g,"");
  return base.endsWith("[]")?"array<"+base.slice(0,-2)+">":base;`).replace(candidate,bound).replace(needle,`        case "input":
          if(method==="enum"){
            const defval=arg0??call.kwargs.find(k=>k.name==="defval")?.value;
            const ty=defval===undefined?null:typeOf(defval,scope);
            return ty!==null&&enumNames.has(ty)?ty:null;
          }
          return INPUT_TYPES[method] ?? null;`),loader:'ts'}
})}}
const udtSwitchTypes={name:'resin-udt-switch-type',setup(b){b.onLoad({filter:/\/analyzer\/constructors\.ts$/},async({path})=>{
 if(!path.includes('/@nullarch/resin/'))return
 const source=await readFile(path,'utf8'),needle='  if (scope !== undefined && value.kind === "TernaryOp") {'
 if(source.split(needle).length!==2)throw Error('Pinned UDT switch inference mismatch')
 return {contents:source.replace(needle,`  if(scope!==undefined&&value.kind==="SwitchStmt"){
    const types=value.cases.map(c=>{
      // Only single-expression arms: there are no branch-local declarations
      // whose type could be incorrectly looked up in the enclosing scope.
      if(c.body.length!==1||c.body[0].kind!=="ExprStmt")return null;
      const e=c.body[0].expr;
      return isUdtConstructorCall(e,prog,scope)??resolveUdtObjectType(e,prog,scope)??null;
    });
    if(types.length&&types[0]!==null&&types.every(t=>t===types[0]))return types[0]!;
  }
`+needle),loader:'ts'}
})}}
const observedReplay={name:'resin-observed-update-replay',setup(b){
 b.onLoad({filter:/\/transpiler\/analyzer\.ts$/},async({path})=>{
  if(!path.includes('/@nullarch/resin/'))return
  let source=await readFile(path,'utf8')
  const start=source.indexOf('export const BARSTATE_PROPS:'),end=source.indexOf(']);',start)
  if(start<0||end<0)throw Error('Pinned Resin barstate patch mismatch')
  const old=source.slice(start,end),next=old.replace(/\["(is\w+)", "[^"]+"\]/g,(_,key)=>'["'+key+'", "$.peBarState(\\"'+key+'\\", $.idx)"]')
  if(old===next||!next.includes('peBarState'))throw Error('Pinned Resin barstate patch mismatch')
  const drawingInference='  visitStmts(script.body, new Set());'
  if(source.split(drawingInference).length!==2)throw Error('Pinned drawing parameter prepass mismatch')
  const infer=`  // Untyped drawing parameters receiving only explicitly typed handles,
  // including handles declared in a caller's local block.
  const names=new Map<string,number>(),typedDrawings=new Map<string,DrawingKind>();
  const addName=(name:unknown)=>{if(typeof name==="string")names.set(name,(names.get(name)??0)+1);};
  const calls=new Map<string,CallExpr[]>();
  const collect=(n:any):void=>{
    if(!n||typeof n!=="object")return;
    if(n.kind==="VarDecl"||n.kind==="Assignment"&&n.operator==="="){
      addName(n.name);
      const kind=drawingKindFromTypeHint(n.typeHint??null);
      if(kind!==null)typedDrawings.set(n.name,kind);
    }else if(n.kind==="FuncDecl"||n.kind==="MethodDecl"){
      addName(n.name);for(const p of n.params)addName(p.name);
    }else if(n.kind==="TupleDestructure"){for(const name of n.names)addName(name);}
    else if(n.kind==="ForStmt"||n.kind==="ForInStmt"){addName(n.varName);addName(n.indexName);}
    if(n.kind==="CallExpr"&&n.callee.kind==="Identifier"){
      const list=calls.get(n.callee.name)??[];list.push(n);calls.set(n.callee.name,list);
    }
    for(const v of Object.values(n))if(Array.isArray(v))v.forEach(collect);else if(v&&typeof v==="object")collect(v);
  };
  collect(script);
  for(const [name,sites] of calls){
    const info=prog.funcs.get(name),decl=funcDeclsByName.get(name);
    if(!info||!decl||names.get(name)!==1)continue;
    for(const [i,param] of info.paramNames.entries()){
      if(info.paramTypeHints.get(param)!==null)continue;
      const values=sites.map(call=>{
        const a=call.args[i]??call.kwargs.find(k=>k.name===param)?.value;
        if(a?.kind==="Identifier"&&names.get(a.name)===1)return typedDrawings.get(a.name)??null;
        return null;
      });
      const kind=values[0];
      if(kind&&values.every(v=>v===kind)){
        const slots=drawingParamCandidates.get(name)??info.paramNames.map(()=>undefined);
        mergeSlot(slots,i,kind);drawingParamCandidates.set(name,slots);
      }
    }
  }
`;
  return {contents:patchVersionedAnalyzer((source.slice(0,start)+next+source.slice(end)).replace(drawingInference,drawingInference+'\n'+infer)),loader:'ts'}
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
  return {contents:patchContextualFunctionNames(source.slice(0,i)+next+source.slice(j)),loader:'ts'}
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
 // Pine's math.min/max/avg variadic arguments have the documented number0,
 // number1... names. Bind only a contiguous, in-order suffix. Preserve
 // evaluation order and leave all invalid/ambiguous calls for strict validation.
 const namedExtrema=`  const peExtrema=(root:any)=>{
   let shadowed=false,visits=0;
   const walk=(n:any,visit:(node:any)=>void)=>{
    if(!n||typeof n!=="object")return;
    if(++visits>65536)throw Error("Named extrema complexity limit");
    visit(n);
    for(const v of Object.values(n))if(Array.isArray(v))v.forEach(x=>walk(x,visit));else if(v&&typeof v==="object")walk(v,visit);
   };
   walk(root,n=>{if((n.kind!=="Identifier"&&n.name==="math")||n.alias==="math"||Array.isArray(n.names)&&n.names.includes("math"))shadowed=true});
   if(shadowed)return root;
   visits=0;
   walk(root,n=>{
    const c=n.callee;
    if(n.kind!=="CallExpr"||c?.kind!=="DotAccess"||c.obj?.kind!=="Identifier"||c.obj.name!=="math"||!["max","min","avg"].includes(c.attr)||!n.kwargs.length)return;
    if(n.kwargs.every((k:any,i:number)=>k.name==="number"+(n.args.length+i))){
     n.args=[...n.args,...n.kwargs.map((k:any)=>k.value)];n.kwargs=[];
    }
   });
   return root;
  };script=peExtrema(script);\n`;
 const link='  const link = linkLibraries(script, source, options?.libraries, limit);'
 if(source.split(link).length!==2)throw Error('Pinned same-clock request patch mismatch')
 const staticMinutes=`  if((options as any)?.peClockSpecialize)script=(${foldStaticMinuteSelectors.toString()})( (${normalizeRequestArguments.toString()})(script),options?.chartTf);\n`
 const route=`  if((options as any)?.peClockRoute)script=(${lowerClockRoutes.toString()})( (${normalizeRequestArguments.toString()})(script),options?.syminfo?.prefix?options.syminfo.prefix+":"+options.syminfo.ticker:options?.syminfo?.ticker,options?.chartTf,(${lowerExpression.toString()}));\n`
 const specialize=`  if((options as any)?.peClockSpecialize)script=(${specializeClockHelpers.toString()})( (${normalizeRequestArguments.toString()})(script), options?.syminfo?.prefix?options.syminfo.prefix+":"+options.syminfo.ticker:options?.syminfo?.ticker,options?.chartTf);\n`
 const lowerSeries=`  if((options as any)?.peClockSpecialize)script=(${expandLowerSeries.toString()})(script,(${lowerExpression.toString()}));\n`
 const identity=`  script=(${inlineSameClockRequests.toString()})( (${normalizeRequestArguments.toString()})(script), options?.syminfo?.prefix?options.syminfo.prefix+":"+options.syminfo.ticker:options?.syminfo?.ticker,options?.chartTf);\n`
 return {contents:source.replace('"maxSourceBytes", "libraries"];','"maxSourceBytes", "libraries", "peClockSpecialize", "peClockRoute"];').replace(link,namedExtrema+staticMinutes+route+specialize+lowerSeries+identity+link).replace(a,rewrite+`
  let peHistoryProof:ReturnType<typeof analyze>|undefined;
  const proveHistory=(left:any,right:any,series:string):boolean=>{
   // Match against a separately analyzed, untouched clone. The proof must
   // show actual numeric history reads, not array subscripts or references.
   peHistoryProof??=analyze(renameShadowingDecls(JSON.parse(JSON.stringify(script))),options);
   if(peHistoryProof.errors.length||!peHistoryProof.localHistorySlots.has(series))return false;
   return [left,right].every(x=>[...peHistoryProof!.dynamicHistoryOffsets].filter(y=>y.line===x.line&&y.col===x.col&&y.obj.kind==="Identifier"&&y.obj.name===series&&!peHistoryProof!.arrayIndexReads.has(y)).length===1);
  };
  script=(${pruneUnavailableHistoryTails.toString()})(script,parse,proveHistory);
`+a),loader:'ts'}
})}}
function patchVerifiedExitLimits(source){
 const replace=(a,b)=>{if(source.split(a).length!==2)throw Error('Pinned verified exit mismatch: '+a);source=source.replace(a,b)}
 const walk='  private walkLeg(l: ExitLeg, seg: number, first: number): number {'
 replace(walk,'  peVerifyExitTicks=0;\n'+walk)
 replace('    const lim = dir * this.exitLimitLevel(l, isLong, base);','    const orderLimit=dir * this.exitLimitLevel(l, isLong, base);\n    const lim = orderLimit + this.peVerifyExitTicks*this.mintick;')
 replace('    return dir * hit;','    return dir * (kind==="profit"&&this.peVerifyExitTicks>0?orderLimit:hit);')
 replace('      else if (isLong ? closePrice >= limit : closePrice <= limit) l.fillKind = "profit";','      else if (isLong ? closePrice >= limit+this.peVerifyExitTicks*this.mintick : closePrice <= limit-this.peVerifyExitTicks*this.mintick) l.fillKind = "profit";')
 replace('      this.executeLeg(l, closePrice, barIndex, barTimeMs);','      this.executeLeg(l,l.fillKind==="profit"&&this.peVerifyExitTicks>0?limit:closePrice,barIndex,barTimeMs);')
 return source
}
const netOrderBook={name:'resin-net-order-book',setup(b){b.onLoad({filter:/\/runtime\/strategy\.ts$/},async({path})=>{if(!path.includes('/@nullarch/resin/'))return;return {contents:patchVerifiedExitLimits(patchMagnifiedStrategy(patchNetOrders(await readFile(path,'utf8')))),loader:'ts'}})}}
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
const guest=await build({plugins:[tuplePlanner,mixedLibraryVersions,strictTimezones,alertCodegen,explicitEmptyChar,taNamedArguments,spacedVersionDirective,enumOverloadTypes,udtSwitchTypes,observedReplay,lowerSurface,emptyArraySum,udtRollback,finiteDynamic,netOrderBook,drawingRuntime,magnifiedContext,pointFields,persistentSeries],absWorkingDir:root,entryPoints:['services/pine/resin-guest.mjs'],bundle:true,write:false,format:'iife',platform:'browser',target:'es2020',minify:true,legalComments:'inline',metafile:true,define:{__PE_ORACLE_AUDIT__:auditPath?'true':'false'}})
if(Object.keys(guest.metafile.inputs).some(x=>!x.startsWith('node_modules/@nullarch/resin/')&&!x.startsWith('node_modules/moment-timezone/')&&!x.startsWith('node_modules/moment/')&&!['services/pine/resin-guest.mjs','services/pine/resin-timezones.mjs','services/pine/resin-lower-expression.mjs','services/pine/resin-dynamic-inherit.mjs','services/pine/resin-same-clock.mjs','services/pine/resin-clock-specialize.mjs','services/pine/resin-clock-route.mjs','public/pine/observed-updates.mjs','public/pine/finite-selector.mjs','public/pine/runtime-limits.mjs'].includes(x)))throw Error('Unexpected guest dependency')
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
