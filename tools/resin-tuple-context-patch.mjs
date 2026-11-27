// Keep a whole primitive tuple on its requested clock. The upstream
// dependency slicer and isolated child context remain responsible for
// evaluating the UDF once per target bar, with independent state.
export function patchTuplePlanner(source){
 const a='  boundLate: boolean,\n): SecurityScriptPlanResult {'
 const b='  if (stmt.kind === "TupleDestructure" && stmt.value === call) return { ok: false, reason: "requesting a tuple value is not implemented" };'
 const c='  const values = requestedValueKind(prog, a.valueKind(expression), objectType);'
 if([a,b,c].some(x=>source.split(x).length!==2))throw Error('Pinned tuple planner mismatch')
 return source.replace(a,'  boundLate: boolean,\n  peTuple=false,\n): SecurityScriptPlanResult {').replace(b,b.replace('if (','if (!peTuple && ')).replace(c,'  const values = peTuple?{ok:true as const,strings:false,objects:true}:requestedValueKind(prog, a.valueKind(expression), objectType);')
}
export function patchTupleAnalyzer(source){
 const a='        } else if (bareUdfInner !== undefined) {'
 if(source.split(a).length!==2)throw Error('Pinned tuple call mismatch')
 return source.replace(a,a+`
          // Never use the old chart-clock passthrough for a requested UDF
          // tuple. Only fixed top-level v5 requests with primitive outputs.
          const info=bareUdfInner.callee.kind==="Identifier"?prog.funcs.get(bareUdfInner.callee.name):undefined;
          const tupleArity=info?.tupleArity;
          const kinds=info?.tupleElemNonNumericKinds;
          if(scope.func!==null||prog.script.version!==5||!kwargsOk||tfLiteral===undefined||tfSiteValues!==null||!symbol||!tupleArity||tupleArity>64||!kinds||kinds.some(k=>k!==null&&k!=="string"&&k!=="color")||info?.tupleElemContainerKinds?.some(k=>k!==null)||info?.tupleElemUdtTypes?.some(k=>k!==null)){
            prog.errors.push("Unsupported requested UDF tuple context");return;
          }
          const plan=planSecurityScript(prog,expr,bareUdfInner,symbol!==prog.syminfoStrings.get("tickerid"),null,false,true);
          if(!plan.ok){prog.errors.push("Requested UDF tuple: "+plan.reason);return;}
          const errors=prog.errors.length;
          analyzeExpr(bareUdfInner,prog,scope,false);
          analyzeExpr(symbolArg,prog,scope,false);analyzeExpr(tfArg,prog,scope,false);
          if(prog.errors.length>errors)return;
          const slot=pushCallTf();
          (plan.plan as any).peTuple=tupleArity;
          prog.securityExprCallSlots.set(expr,{slot,gaps,lookahead,bodyExpr:bareUdfInner,histReads:[],varSlice:null,script:plan.plan});
          return;
`)
}
export function patchTupleCodegen(source){
 const a='    out.push({ slot: info.slot, at, runs: runsOf(info.script.slice), expression: info.bodyExpr, call: false, strings, objects });'
 const b='  return values.objects ? "rt.security.scriptObject"'
 const c='  const valueSourceExpr = securityBareUdf ?? securityBareTa ?? stmt.value;'
 const d='  const securityExprCall = program.securityExprCallSlots.get(expr);'
 if([a,b,c].some(x=>source.split(x).length!==2)||source.split(d).length!==2)throw Error('Pinned tuple capture mismatch')
 source=source.replace(a,a.replace('strings, objects','strings, objects, peTuple:(info.script as any).peTuple')+'').replace('interface ScriptValues {','interface ScriptValues {\n  peTuple?:number;').replace(b,'  if(values.peTuple)return "$.peRecordTuple";\n'+b).replace(c,'  const valueSourceExpr = stmt.value.kind==="CallExpr"&&(program.securityExprCallSlots.get(stmt.value)?.script as any)?.peTuple?stmt.value:securityBareUdf ?? securityBareTa ?? stmt.value;')
 const i=source.lastIndexOf(d)
 return source.slice(0,i)+source.slice(i).replace(d,d+`
  if((securityExprCall?.script as any)?.peTuple){
    const slot=securityExprCall!.slot,arity=(securityExprCall!.script as any).peTuple;
    return \`$.peReadTuple(rt.security.getTextFromArray($.securityExprCache[\${slot}],$.securityCache[\${slot}],$.idx,\${securityExprCall!.gaps},\${securityExprCall!.lookahead}),\${arity},$.securityExprCache[\${slot}])\`;
  }
`)
}
