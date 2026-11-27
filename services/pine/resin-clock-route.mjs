// A restricted partial evaluator for v5's chart-clock routing helpers.
// Only pure immutable top-level direct calls are lowered. All runtime price
// expressions remain Pine expressions evaluated by the requested feed.
export function lowerClockRoutes(ast,chartKey,timeframe,render){
 if(ast.version!==5||!chartKey||!/^\d+$/.test(timeframe))return ast
 const declaration=ast.body.find(s=>s.kind==='ExprStmt'&&['indicator','strategy'].includes(s.expr?.callee?.name))?.expr
 if(!declaration||declaration.kwargs.some(k=>k.name==='dynamic_requests'&&!(k.value.kind==='BoolLiteral'&&k.value.value===false)))return ast
 const body=ast.body,member=n=>n?.kind==='DotAccess'&&n.obj?.kind==='Identifier'?n.obj.name+'.'+n.attr:null,id=n=>n?.kind==='Identifier'?n.name:null
 const funcs=new Map(),counts=new Map(),refs=new Map(),names=new Set(),bindings=new Map()
 let budget=65536,bad=false
 const add=(m,k)=>{if(typeof k==='string'){m.set(k,(m.get(k)??0)+1);names.add(k)}}
 for(const s of body){if(['ImportStmt','ImportDecl','MethodDecl'].includes(s.kind))return ast;if(s.kind==='FuncDecl'){if(funcs.has(s.name))return ast;funcs.set(s.name,s)}}
 function scan(n){
  if(!n||typeof n!=='object'||bad)return
  if(--budget<0){bad=true;return}
  if(n.kind==='Identifier')add(refs,n.name)
  if(['Assignment','VarDecl','FuncDecl','MethodDecl','TypeDecl'].includes(n.kind))add(counts,n.name)
  if(n.kind==='TupleDestructure')n.names.forEach(k=>add(counts,k))
  if(['ForStmt','ForInStmt'].includes(n.kind))[n.varName,n.indexName,n.valueName].forEach(k=>add(counts,k))
  if(n.kind==='FuncDecl')n.params.forEach(p=>add(counts,p.name))
  for(const v of Object.values(n))if(Array.isArray(v))v.forEach(scan);else if(v&&typeof v==='object')scan(v)
 }
 scan(ast)
 if(bad||['request','syminfo','array','str','ta','math','na','nz','open','high','low','close','volume','hlc3','hl2','ohlc4'].some(k=>counts.has(k)))return ast
 if(counts.has('timeframe')&&!(counts.get('timeframe')===1&&body.some(s=>s.name==='timeframe'&&s.kind==='Assignment'&&s.operator==='='&&member(s.value?.callee)==='input.timeframe')))return ast
 const fail=()=>{throw Error('Not a finite chart-clock route')}
 function evaluate(n,env,depth=0){
  if(!n||depth>16)fail()
  const e=x=>evaluate(x,env,depth+1),m=member(n)
  if(['StringLiteral','BoolLiteral','NumberLiteral'].includes(n.kind))return n.value
  if(n.kind==='NaLiteral')return NaN
  if(n.kind==='Identifier'&&env.has(n.name))return env.get(n.name)
  if(m==='timeframe.multiplier')return Number(timeframe)
  if(m==='timeframe.period')return timeframe
  if(m==='timeframe.isminutes'||m==='timeframe.isintraday')return true
  if(['timeframe.isseconds','timeframe.isdaily','timeframe.isweekly','timeframe.ismonthly'].includes(m))return false
  if(n.kind==='TernaryOp'){const c=e(n.condition);if(typeof c!=='boolean')fail();return e(c?n.trueExpr:n.falseExpr)}
  if(n.kind==='UnaryOp'&&n.op==='not'){const a=e(n.operand);if(typeof a!=='boolean')fail();return !a}
  if(n.kind==='BinOp'){
   const a=e(n.left),b=e(n.right)
   if(n.op==='and'||n.op==='or'){if(typeof a!=='boolean'||typeof b!=='boolean')fail();return n.op==='and'?a&&b:a||b}
   if(n.op==='=='||n.op==='!=')return n.op==='=='?a===b:a!==b
   if(n.op==='+'&&typeof a==='string'&&typeof b==='string')return a+b
   if(typeof a!=='number'||typeof b!=='number'||!Number.isFinite(a)||!Number.isFinite(b))fail()
   if(n.op==='>')return a>b;if(n.op==='<')return a<b;if(n.op==='>=')return a>=b;if(n.op==='<=')return a<=b
   if(n.op==='*')return a*b
   // No division folding: v5 integer qualifiers can affect its result.
   fail()
  }
  if(n.kind==='CallExpr'&&!n.kwargs.length){
   const f=member(n.callee)
   if(f==='str.tonumber'&&n.args.length===1){const a=e(n.args[0]);if(typeof a!=='string'||!/^\d+$/.test(a))fail();return Number(a)}
   if(f==='str.tostring'&&n.args.length===1){const a=e(n.args[0]);if(!Number.isSafeInteger(a))fail();return String(a)}
   const fn=funcs.get(id(n.callee))
   if(!fn||counts.get(fn.name)!==1||fn.params.length!==n.args.length||fn.params.some(p=>p.typeHint||p.default)||fn.body.length!==1)fail()
   const s=fn.body[0],values=new Map(fn.params.map((p,i)=>[p.name,e(n.args[i])]))
   if(s.kind==='ExprStmt')return evaluate(s.expr,values,depth+1)
   if(s.kind==='Assignment'&&s.operator==='='&&(!s.typeHint||s.typeHint==='float'))return evaluate(s.value,values,depth+1)
  }
  fail()
 }
 const call=(n,f,arity)=>n?.kind==='CallExpr'&&member(n.callee)===f&&n.args.length===arity&&!n.kwargs.length
 const req=(n,f)=>n?.kind==='CallExpr'&&member(n.callee)===f&&n.args.length===3
 const assigned=(s,name,op)=>s?.kind==='Assignment'&&s.name===name&&s.operator===op
 const ands=n=>n?.kind==='BinOp'&&n.op==='and'?[...ands(n.left),...ands(n.right)]:[n]
 const candidates=new Map()
 for(const [name,f] of funcs){
  if(counts.get(name)!==1||f.params.length!==3||f.params.some(p=>p.typeHint||p.default)||f.body.length!==7)continue
  const [sym,tf,src]=f.params.map(p=>p.name),[init,eq,hi,low,iff,clear,ret]=f.body,b=init.name,a=low.name
  if(new Set([sym,tf,src,b,a]).size!==5||!assigned(init,b,'=')||init.typeHint!=='bool'||init.value?.kind!=='NaLiteral'||!assigned(eq,b,':=')||!assigned(hi,b,':=')||!assigned(low,a,'=')||low.typeHint||eq.value?.kind!=='TernaryOp'||hi.value?.kind!=='TernaryOp')continue
  const h=hi.value.trueExpr,l=low.value
  if(id(eq.value.trueExpr)!==src||id(eq.value.falseExpr)!==b||id(hi.value.falseExpr)!==b||!req(h,'request.security')||id(h.args[0])!==sym||id(h.args[1])!==tf||id(h.args[2])!==src||h.kwargs.length!==2||!h.kwargs.some(k=>k.name==='lookahead'&&member(k.value)==='barmerge.lookahead_on')||!h.kwargs.some(k=>k.name==='gaps'&&member(k.value)==='barmerge.gaps_off')||!req(l,'request.security_lower_tf')||l.kwargs.length||member(l.args[0])!=='syminfo.tickerid'||id(l.args[2])!==src)continue
  if(iff.kind!=='IfStmt'||iff.thenBody.length!==1||iff.elifClauses.length||iff.elseBody||!assigned(iff.thenBody[0],b,':=')||!call(iff.thenBody[0].value,'array.pop',1)||id(iff.thenBody[0].value.args[0])!==a||clear.kind!=='ExprStmt'||!call(clear.expr,'array.clear',1)||id(clear.expr.args[0])!==a||ret.kind!=='ExprStmt'||id(ret.expr)!==b)continue
  const cond=ands(iff.condition),size=cond[0]
  if(cond.length!==3||size?.kind!=='BinOp'||size.op!=='>'||!call(size.left,'array.size',1)||id(size.left.args[0])!==a||size.right.kind!=='NumberLiteral'||size.right.value!==1)continue
  candidates.set(name,{f,sym,tf,src,init,eq,hi,low,iff,clear,ret})
 }
 // A single-request forwarding function has no independent state to
 // preserve. The prior-bar OHLCV argument must be a literal field offset,
 // not a precomputed chart value or a mutable input.
 const priorHelpers=new Map()
 for(const [name,f] of funcs){
  if(counts.get(name)!==1||f.params.length!==3||f.params.some(p=>p.typeHint||p.default)||f.body.length!==1||f.body[0].kind!=='ExprStmt')continue
  const [sym,tf,src]=f.params.map(p=>p.name),h=f.body[0].expr
  if(req(h,'request.security')&&id(h.args[0])===sym&&id(h.args[1])===tf&&id(h.args[2])===src&&h.kwargs.length===2&&h.kwargs.some(k=>k.name==='lookahead'&&member(k.value)==='barmerge.lookahead_on')&&h.kwargs.some(k=>k.name==='gaps'&&member(k.value)==='barmerge.gaps_off'))priorHelpers.set(name,h)
 }
 const priorPlans=new Map(),priorUses=new Map()
 for(const stmt of body){
  const c=stmt.value,h=priorHelpers.get(id(c?.callee))
  if(!h||stmt.kind!=='Assignment'||stmt.operator!=='='||stmt.typeHint||c.kwargs.length||c.args.length!==3)continue
  const [s,t,v]=c.args
  if(member(s)!=='syminfo.tickerid'||t.kind!=='StringLiteral'||!['D','1D','W','1W'].includes(t.value)||v.kind!=='IndexAccess'||!['open','high','low','close','volume'].includes(id(v.obj))||v.index?.kind!=='NumberLiteral'||!Number.isSafeInteger(v.index.value)||v.index.value<1||v.index.value>2000)continue
  priorPlans.set(stmt,{h,c});add(priorUses,id(c.callee))
 }
 const priorEligible=new Set([...priorHelpers.keys()].filter(k=>priorUses.get(k)>0&&priorUses.get(k)===refs.get(k)))
 if(!candidates.size&&!priorEligible.size)return ast
 // Only unconditional top-level calls are transformed, and only when ALL
 // references to that helper have been accounted for.
 const plans=new Map(),uses=new Map(),dmi=new Map()
 for(const stmt of body){
  const c=stmt.value,p=c?.kind==='CallExpr'?candidates.get(id(c.callee)):undefined
  if(p&&stmt.kind==='Assignment'&&stmt.operator==='='&&!stmt.typeHint&&!c.kwargs.length&&c.args.length===3){
   try{
    const [s,t,v]=c.args
    if(member(s)!=='syminfo.tickerid'||t.kind!=='StringLiteral'||!/^\d+$/.test(t.value)||!id(v)||!bindings.has(v.name))fail()
    // Use only a pure named series. Keep its original identifier for HTF
    // evaluation, and independently recompute it on the lower clock.
    let expansionBudget=128
    const expand=(x,at,depth=0)=>{
     if(depth>12||--expansionBudget<0)fail()
     if(x.kind==='Identifier'&&bindings.has(x.name)){const d=bindings.get(x.name);if(d.line>=at)fail();return expand(d.value,d.line,depth+1)}
     if(x.kind==='BinOp')return {...x,left:expand(x.left,at,depth+1),right:expand(x.right,at,depth+1)}
     if(x.kind==='UnaryOp')return {...x,operand:expand(x.operand,at,depth+1)}
     if(x.kind==='CallExpr'&&!x.kwargs.length)return {...x,args:x.args.map(y=>expand(y,at,depth+1))}
     return x
    }
    let expr=expand(v,stmt.line),dmiSource=false
    try{render(expr)}catch{
     // For a higher-timeframe request, let the dependency slicer execute
     // the original immutable DMI tuple and comparison in its child context.
     const d=bindings.get(v.name)?.value
     if(d?.kind!=='BinOp'||!['>','>=','<','<='].includes(d.op)||d.right?.kind!=='NumberLiteral'||!dmi.has(id(d.left)))fail()
     dmiSource=true;expr=v
    }
    const env=new Map([[p.tf,t.value]]),eq=evaluate(p.eq.value.condition,env),hi=evaluate(p.hi.value.condition,env)
    if(eq!==(Number(t.value)===Number(timeframe))||hi!==(Number(t.value)>Number(timeframe))||dmiSource&&!eq&&!hi)fail()
    const lower=evaluate(p.low.value.args[1],env)
    if(typeof lower!=='string'||lower!==(hi?timeframe:t.value))fail()
    const cond=ands(p.iff.condition)
    if(evaluate(cond[1],env)!==!eq||evaluate(cond[2],env)!==!hi)fail()
    plans.set(stmt,{p,c,expr,eq,hi,lower})
    add(uses,p.f.name)
   }catch{}
  }
  if(stmt.kind==='Assignment'&&stmt.operator==='='&&!stmt.typeHint&&counts.get(stmt.name)===1)bindings.set(stmt.name,stmt)
  if(stmt.kind==='TupleDestructure'&&stmt.names.length===3&&call(stmt.value,'ta.dmi',2)&&stmt.names.every(k=>counts.get(k)===1)&&stmt.value.args.every(n=>n.kind==='NumberLiteral'&&Number.isSafeInteger(n.value)&&n.value>0&&n.value<=500))dmi.set(stmt.names[2],stmt)
 }
 const eligible=new Set([...candidates.keys()].filter(k=>uses.get(k)>0&&uses.get(k)===refs.get(k)))
 if(!eligible.size&&!priorEligible.size)return ast
 const clone=x=>JSON.parse(JSON.stringify(x))
 const literal=(v,loc)=>({kind:'StringLiteral',value:v,line:loc.line,col:loc.col})
 const ref=(name,loc)=>({kind:'Identifier',name,line:loc.line,col:loc.col})
 let serial=0
 const fresh=()=>{let k;do{k='peClockRoute'+serial++}while(names.has(k));names.add(k);return k}
 const output=[]
 for(const stmt of body){
  if(stmt.kind==='FuncDecl'&&(eligible.has(stmt.name)||priorEligible.has(stmt.name)))continue
  const prior=priorPlans.get(stmt)
  if(prior&&priorEligible.has(id(prior.c.callee))){
   output.push({...stmt,value:{...clone(prior.h),args:prior.c.args.map(clone)}});continue
  }
  const plan=plans.get(stmt)
  if(!plan||!eligible.has(plan.p.f.name)){output.push(stmt);continue}
  const {p,c,expr,eq,hi,lower}=plan,loc=c.args[1]
  if(eq){output.push({...stmt,value:clone(c.args[2]),typeHint:'bool'});continue}
  if(hi){
   const value=clone(p.hi.value.trueExpr);value.args=[literal(chartKey,loc),literal(c.args[1].value,loc),clone(expr)]
   output.push({...stmt,value,typeHint:'bool'});continue
  }
  // Preserve the original array-size guard and pop, including NA for
  // zero/one available intrabar. The array is local to this call site.
  const a=fresh(),value=clone(p.low.value)
  value.args=[literal(chartKey,loc),literal(lower,loc),clone(expr)]
  output.push({...p.low,name:a,value,line:stmt.line,col:stmt.col})
  output.push({...stmt,value:clone(p.init.value),typeHint:'bool'})
  const iff=clone(p.iff)
  iff.condition=clone(ands(iff.condition)[0]);iff.condition.left.args=[ref(a,loc)]
  iff.thenBody[0].name=stmt.name;iff.thenBody[0].value.args=[ref(a,loc)]
  output.push(iff)
  const clear=clone(p.clear);clear.expr.args=[ref(a,loc)];output.push(clear)
 }
 return {...ast,body:output}
}
