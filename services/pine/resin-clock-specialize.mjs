// A request in an ordinary function is evaluated on its requested clock.
// Specialize only finite chart-scope call paths of v5 request helpers.
// Both guest validation and compilation operate on the same AST rewrite.
// Original line/column metadata and ordinary runtime arguments stay intact.
export function specializeClockHelpers(ast,chartKey,timeframe){
 if(ast.version!==5||!chartKey||!timeframe)return ast
 const member=n=>n?.kind==='DotAccess'&&n.obj?.kind==='Identifier'?n.obj.name+'.'+n.attr:null
 const request=n=>n?.kind==='CallExpr'&&member(n.callee)?.startsWith('request.')
 const funcs=new Map(),counts=new Map(),names=new Set(),globals=new Map(),edges=[],targets=new Set(),roots=[]
 let budget=65536,unsafe=false
 const add=n=>{if(typeof n==='string'){names.add(n);counts.set(n,(counts.get(n)??0)+1)}}
 for(const s of ast.body){
  if(s.kind==='ImportStmt'||s.kind==='ImportDecl'||s.kind==='MethodDecl')return ast
  if(s.kind==='FuncDecl'){if(funcs.has(s.name))return ast;funcs.set(s.name,s)}
  if(s.kind==='ExprStmt'&&s.expr?.callee?.name==='library')return ast
 }
 function scan(n,owner=null,inRequest=false,parent=null){
  if(!n||typeof n!=='object'||unsafe)return
  if(--budget<0){unsafe=true;return}
  if(n.kind==='FuncDecl')owner=n
  if(['Assignment','VarDecl','FuncDecl','MethodDecl'].includes(n.kind))add(n.name)
  if(n.kind==='TupleDestructure')for(const k of n.names??[])add(k)
  if(n.kind==='ForStmt'||n.kind==='ForInStmt')for(const k of [n.varName,n.indexName,n.valueName])add(k)
  if(n.kind==='FuncDecl')for(const p of n.params)add(p.name)
  if(n.kind==='Identifier'){
   names.add(n.name)
   if(funcs.has(n.name)&&!(parent?.kind==='CallExpr'&&parent.callee===n))unsafe=true
  }
  if(n.kind==='DotAccess'&&funcs.has(n.attr))unsafe=true
  if(n.kind==='CallExpr'&&n.callee?.kind==='Identifier'&&funcs.has(n.callee.name)){
   const edge={owner:owner?.name??null,target:n.callee.name,call:n,inRequest}
   edges.push(edge);if(!owner)roots.push(edge)
  }
  if(request(n)){
   const tf=n.args[1]
   if(owner&&member(n.callee)==='request.security'&&tf?.kind==='Identifier'&&owner.params.some(p=>p.name===tf.name))targets.add(owner.name)
   inRequest=true
  }
  for(const v of Object.values(n))if(Array.isArray(v))v.forEach(x=>scan(x,owner,inRequest,n));else if(v&&typeof v==='object')scan(v,owner,inRequest,n)
 }
 scan(ast)
 if(unsafe||!targets.size)return ast
 // Include callers, so nested forwarding sites are distinct when their
 // parent has multiple chart call paths.
 const affected=new Set(targets)
 for(let changed=true;changed;){changed=false;for(const e of edges)if(e.owner&&affected.has(e.target)&&!affected.has(e.owner)){affected.add(e.owner);changed=true}}
 if(!edges.some(e=>affected.has(e.target)&&e.owner)||edges.some(e=>affected.has(e.target)&&e.inRequest))return ast
 const input=n=>n?.kind==='CallExpr'&&(n.callee?.name==='input'||['input.string','input.timeframe','input.symbol'].includes(member(n.callee)))?(n.kwargs.find(k=>k.name==='defval')?.value??n.args[0]):null
 const staticVal=(n,env,depth=0)=>{
  if(!n||depth>8)return
  if(n.kind==='StringLiteral')return n.value
  if(member(n)==='timeframe.period')return timeframe
  if(member(n)==='syminfo.tickerid')return chartKey
  if(n.kind==='Identifier')return env.has(n.name)?env.get(n.name):globals.get(n.name)
  const v=input(n);if(v?.kind==='StringLiteral')return v.value
 }
 for(const s of ast.body)if(['Assignment','VarDecl'].includes(s.kind)&&counts.get(s.name)===1){
  const v=staticVal(s.value,new Map());if(typeof v==='string')globals.set(s.name,v)
 }
 // Do not change selector semantics of a mutated or shadowed parameter.
 for(const name of affected){
  const f=funcs.get(name),params=new Set(f.params.map(p=>p.name))
  if(f.params.some(p=>p.default!==null&&p.default!==undefined))return ast
  let bad=false
  const inspect=n=>{if(!n||typeof n!=='object')return
   if(['Assignment','VarDecl'].includes(n.kind)&&params.has(n.name)||n.kind==='TupleDestructure'&&n.names.some(k=>params.has(k))||['ForStmt','ForInStmt'].includes(n.kind)&&[n.varName,n.indexName,n.valueName].some(k=>params.has(k)))bad=true
   if(request(n)&&member(n.callee)!=='request.security')bad=true
   if(n.kind==='CallExpr'&&['alert','alertcondition'].includes(n.callee?.name))bad=true
   for(const v of Object.values(n))if(Array.isArray(v))v.forEach(inspect);else if(v&&typeof v==='object')inspect(v)
  }
  inspect(f.body);if(bad)return ast
 }
 const copy=JSON.parse(JSON.stringify(ast)),clones=new Map(),reached=new Set(),active=new Set()
 let serial=0,visits=0,ok=true
 const fresh=()=>{let n;do{n='peClockHelper'+serial++}while(names.has(n));names.add(n);return n}
 function specialize(call,env){
  const name=call.callee.name,original=funcs.get(name)
  if(active.has(name)||active.size>=8||serial>=48){ok=false;return}
  const bound=new Map(),used=new Set()
  if(call.args.length>original.params.length){ok=false;return}
  for(const [i,p] of original.params.entries()){
   const kw=call.kwargs.filter(k=>k.name===p.name),pos=call.args[i]
   if(kw.length>1||pos&&kw.length||!pos&&!kw.length){ok=false;return}
   const arg=pos??kw[0].value;used.add(p.name)
   bound.set(p.name,staticVal(arg,env))
  }
  if(call.kwargs.some(k=>!used.has(k.name))){ok=false;return}
  const f=JSON.parse(JSON.stringify(original));f.name=fresh();f.peClockSpecialized=true
  call.callee.name=f.name;reached.add(name);active.add(name)
  rewrite(f.body,bound,true)
  active.delete(name)
  const list=clones.get(name)??[];list.push(f);clones.set(name,list)
 }
 function rewrite(n,env,inFunction=false){
  if(!n||typeof n!=='object'||!ok)return
  if(++visits>65536){ok=false;return}
  if(request(n)&&inFunction){
   for(const i of [0,1]){
    const x=n.args[i]
    if(x?.kind==='Identifier'&&env.has(x.name)){
     const value=env.get(x.name)
     if(typeof value!=='string'){ok=false;return}
     n.args[i]={kind:'StringLiteral',value,line:x.line,col:x.col}
    }
   }
  }
  if(n.kind==='CallExpr'&&n.callee?.kind==='Identifier'&&affected.has(n.callee.name)){
   for(const a of n.args)rewrite(a,env,inFunction)
   for(const a of n.kwargs)rewrite(a.value,env,inFunction)
   specialize(n,env);return
  }
  for(const v of Object.values(n))if(Array.isArray(v))v.forEach(x=>rewrite(x,env,inFunction));else if(v&&typeof v==='object')rewrite(v,env,inFunction)
 }
 for(const s of copy.body)if(s.kind!=='FuncDecl')rewrite(s,new Map())
 if(!ok||!reached.size||edges.some(e=>reached.has(e.target)&&e.owner&&!reached.has(e.owner)))return ast
 // If any transformed definition still has an untransformed reference,
 // retain the entire original program rather than partially specializing.
 copy.body=copy.body.flatMap(s=>s.kind==='FuncDecl'&&reached.has(s.name)?clones.get(s.name):[s])
 // Isolate independent sibling requests by lifting an unconditional prefix
 // of chart-call statements. Each child still runs exactly once per bar.
 // Only a unique, direct top-level call and pure by-value arguments qualify.
 const defs=new Map(copy.body.filter(s=>s.kind==='FuncDecl').map(s=>[s.name,s]))
 const ref=(name,loc)=>({kind:'Identifier',name,line:loc.line,col:loc.col})
 const rootValues=new Set(['open','high','low','close','volume','hl2','hlc3','ohlc4'])
 let lifted=0
 for(let i=0;i<copy.body.length&&lifted<4;i++){
  const root=copy.body[i]
  if(root.kind==='Assignment'&&root.operator==='='||root.kind==='VarDecl')rootValues.add(root.name)
  else if(root.kind==='TupleDestructure')for(const k of root.names)rootValues.add(k)
  if(!['Assignment','TupleDestructure'].includes(root.kind)||root.kind==='Assignment'&&root.operator!=='=')continue
  const call=root.value,f=call?.kind==='CallExpr'&&call.callee?.kind==='Identifier'?defs.get(call.callee.name):null
  if(!f?.peClockSpecialized||call.kwargs.length||call.args.length!==f.params.length)continue
  const literal=n=>['StringLiteral','NumberLiteral','BoolLiteral'].includes(n?.kind)
  const bound=new Map(f.params.map((p,j)=>[p.name,call.args[j]]))
  const atomic=n=>literal(n)||n?.kind==='Identifier'&&rootValues.has(n.name)&&counts.get(n.name)===1||member(n)==='timeframe.period'||member(n)==='syminfo.tickerid'
  if(!call.args.every(atomic)||call.args.some(n=>n.kind==='Identifier'&&(root.name===n.name||root.names?.includes(n.name))))continue
  const prefix=[]
  for(const stmt of f.body){
   if(!['Assignment','TupleDestructure'].includes(stmt.kind)||stmt.kind==='Assignment'&&(stmt.operator!=='='||stmt.typeHint!==null))break
   const c=stmt.value,child=c?.kind==='CallExpr'&&c.callee?.kind==='Identifier'?defs.get(c.callee.name):null
   if(!child?.peClockSpecialized||c.kwargs.length||!c.args.every(n=>n.kind==='Identifier'&&bound.has(n.name)||atomic(n)))break
   const output=stmt.kind==='Assignment'?[stmt.name]:stmt.names
   if(output.some(k=>f.params.some(p=>p.name===k)))break
   prefix.push({stmt,c,output})
  }
  if(prefix.some((p,j)=>p.c.args.some(n=>n.kind==='Identifier'&&prefix.slice(0,j).some(q=>q.output.includes(n.name))))||prefix.length<2||prefix.length===f.body.length||new Set(prefix.map(p=>p.c.callee.name)).size!==prefix.length)continue
  // Remaining body must be free of requests, calls, assignments to existing
  // variables, conditional statements and persistent state. In particular it
  // cannot depend on the child calls' execution scope or local history.
  const pure=n=>{
   if(!n||typeof n!=='object')return true
   if(Array.isArray(n))return n.every(pure)
   if(!['Assignment','ExprStmt','TupleExpr','Identifier','NumberLiteral','BoolLiteral','StringLiteral','ColorLiteral','NaLiteral','TernaryOp','BinOp','UnaryOp'].includes(n.kind)||n.kind==='Assignment'&&n.operator!=='=')return false
   return Object.values(n).every(pure)
  }
  if(!f.body.slice(prefix.length).every(pure))continue
  const out=[],locals=[]
  for(const {stmt,c,output} of prefix){
   const temp=output.map(()=>fresh()),value=JSON.parse(JSON.stringify(c))
   value.args=value.args.map(n=>n.kind==='Identifier'&&bound.has(n.name)?JSON.parse(JSON.stringify(bound.get(n.name))):n)
   out.push(stmt.kind==='Assignment'?{...stmt,name:temp[0],value}:{...stmt,names:temp,value})
   for(const [j,k] of output.entries()){
    const parameter=fresh(),loc=stmt
    f.params.push({kind:'FuncParam',name:parameter,typeHint:null,default:null,line:loc.line,col:loc.col})
    call.args.push(ref(temp[j],loc))
    locals.push({kind:'Assignment',name:k,operator:'=',value:ref(parameter,loc),typeHint:null,line:loc.line,col:loc.col})
   }
  }
  f.body=[...locals,...f.body.slice(prefix.length)]
  copy.body.splice(i,0,...out);i+=out.length;lifted++
 }
 return copy
}
