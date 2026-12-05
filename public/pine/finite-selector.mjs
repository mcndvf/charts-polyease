// Normalize finite string expressions to literal/conditional trees before
// dependency enumeration and code generation. Same algorithm for both ASTs.
// No user code execution, no guessed market identity.
export function normalizeFiniteSelector(node){
 let budget=64
 const resin=typeof node?.kind==='string'&&typeof node?.type!=='string'
 const literal=n=>resin?n?.kind==='StringLiteral':n?.type==='Literal'&&typeof n.value==='string'
 const branch=n=>resin?n?.kind==='TernaryOp':n?.type==='ConditionalExpression'
 const concat=n=>resin?n?.kind==='BinOp'&&n.op==='+':n?.type==='BinaryExpression'&&n.operator==='+'
 const arms=n=>resin?[n.trueExpr,n.falseExpr]:[n.consequent,n.alternate]
 const withArms=(n,a,b)=>resin?{...n,trueExpr:a,falseExpr:b}:{...n,consequent:a,alternate:b}
 const charge=()=>{if(--budget<0)throw Error('Finite selector expansion limit')}
 function join(a,b,n){
  charge()
  if(branch(a)){const [x,y]=arms(a);return withArms(a,join(x,b,n),join(y,b,n))}
  if(branch(b)){const [x,y]=arms(b);return withArms(b,join(a,x,n),join(a,y,n))}
  if(!literal(a)||!literal(b))throw Error('Computed request selector requires finite string literals')
  const value=a.value+b.value
  if(value.length>160)throw Error('Finite selector string limit')
  return {...a,value}
 }
 function visit(n){
  charge()
  if(concat(n))return join(visit(n.left),visit(n.right),n)
  if(branch(n)){const [a,b]=arms(n);return withArms(n,visit(a),visit(b))}
  return n
 }
 return visit(node)
}

// Resolve a finite, immutable top-level string binding without substituting
// or re-evaluating its initializer. Runtime comparisons use the actual
// binding's value; the last branch is safe only because its domain is proven.
// Both parsers share this transformation. Local/shadowed/reassigned bindings,
// persistent declarations and selectors evaluated inside requested contexts are left to the original gate.
export function expandNamedFiniteSelectors(ast,normalize=normalizeFiniteSelector){
 const resin=!Array.isArray(ast),body=resin?ast.body:ast
 const kind=n=>resin?n?.kind:n?.type
 const decl=n=>resin?n?.kind==='Assignment'&&n.operator==='=':n?.type==='VariableDeclaration'&&n.kind==='let'
 const name=n=>resin?n.name:n.id?.name
 const init=n=>resin?n.value:n.init
 const id=n=>kind(n)==='Identifier'
 const member=n=>resin?n?.kind==='DotAccess'&&n.obj?.kind==='Identifier'?n.obj.name+'.'+n.attr:null:n?.type==='MemberExpression'&&!n.computed?n.object?.name+'.'+n.property?.name:null
 const request=n=>kind(n)===(resin?'CallExpr':'CallExpression')&&['request.security','request.security_lower_tf'].includes(member(n.callee))
 const args=n=>resin?n.args:n.arguments
 const counts=new Map()
 let visits=0
 function scan(n){
  if(!n||typeof n!=='object')return
  if(++visits>32768)throw Error('Named selector complexity limit')
  let key
  if(resin&&['Assignment','VarDecl','FuncDecl','MethodDecl'].includes(n.kind))key=n.name
  if(!resin&&n.type==='VariableDeclaration')key=n.id?.name
  if(!resin&&n.type==='AssignmentExpression'&&id(n.left))key=n.left.name
  if(key)counts.set(key,(counts.get(key)??0)+1)
  for(const v of Object.values(n))if(Array.isArray(v))v.forEach(scan);else if(v&&typeof v==='object')scan(v)
 }
 scan(body)
 const domains=new Map()
 function leaves(n){
  if(resin?n?.kind==='StringLiteral':n?.type==='Literal'&&typeof n.value==='string')return [n]
  if(kind(n)===(resin?'TernaryOp':'ConditionalExpression'))return [...leaves(resin?n.trueExpr:n.consequent),...leaves(resin?n.falseExpr:n.alternate)]
  if(id(n)&&domains.has(n.name))return domains.get(n.name)
  throw Error('Not a finite string domain')
 }
 function resolve(n){
  if(!id(n)||!domains.has(n.name))return n
  const values=domains.get(n.name)
  if(values.length===1)return {...values[0]}
  let result={...values.at(-1)}
  for(let i=values.length-2;i>=0;i--){
   const literal={...values[i]},condition=resin?{...n,kind:'BinOp',op:'==',left:{...n},right:literal,peFiniteBinding:true}:{type:'BinaryExpression',operator:'==',left:{...n},right:literal}
   result=resin?{...n,kind:'TernaryOp',condition,trueExpr:literal,falseExpr:result}:{type:'ConditionalExpression',test:condition,consequent:literal,alternate:result}
  }
  return result
 }
 function walk(n){
  if(!n||typeof n!=='object')return
  if(request(n)){
   const a=args(n)
   // This is a chart-scope request. The child expression is deliberately
   // not traversed: it executes on a different clock.
   a[0]=resolve(a[0]);a[1]=resolve(a[1])
   return
  }
  for(const v of Object.values(n))if(Array.isArray(v))v.forEach(walk);else if(v&&typeof v==='object')walk(v)
 }
 for(const stmt of body){
  const expr=resin?stmt.kind==='ExprStmt'?stmt.expr:['Assignment','VarDecl'].includes(stmt.kind)?stmt.value:null:stmt.type==='ExpressionStatement'?stmt.expression:stmt.type==='VariableDeclaration'?stmt.init:null
  if(expr)walk(expr)
  if(!decl(stmt)||counts.get(name(stmt))!==1)continue
  try{
   const values=[...new Map(leaves(normalize(init(stmt))).map(v=>[v.value,v])).values()]
   if(values.length&&values.length<=4&&values.every(v=>v.value.length<=160))domains.set(name(stmt),values)
  }catch{/* unknown domain is not expanded */}
 }
 return ast
}

// Canonicalize the three required arguments of both request APIs. This
// makes the browser and guest validate identical call shapes. Unknown
// options stay present and are rejected by their existing option gates.
export function normalizeRequestArguments(ast){
 const resin=!Array.isArray(ast),names=['symbol','timeframe','expression']
 let visits=0
 function walk(n){
  if(!n||typeof n!=='object')return
  if(++visits>32768)throw Error('Request argument complexity limit')
  const c=n.callee,fn=resin?c?.kind==='DotAccess'&&c.obj?.name==='request'&&c.attr:c?.type==='MemberExpression'&&!c.computed&&c.object?.name==='request'&&c.property?.name
  if((resin?n.kind==='CallExpr':n.type==='CallExpression')&&['security','security_lower_tf'].includes(fn)){
   const positional=resin?n.args:n.arguments.filter(a=>a.type!=='AssignmentExpression')
   const named=resin?n.kwargs:n.arguments.filter(a=>a.type==='AssignmentExpression').map(a=>{if(a.operator!=='='||a.left?.type!=='Identifier')throw Error('Invalid request keyword');return {name:a.left.name,value:a.right,original:a}})
   // Options after the three required arguments follow TradingView's signature order.
   const optionNames=fn==='security_lower_tf'?['ignore_invalid_symbol','currency','ignore_invalid_timeframe','calc_bars_count']:['gaps','lookahead','ignore_invalid_symbol','currency','calc_bars_count']
   if(positional.length>3+optionNames.length)throw Error('Unsupported positional request options')
   const options=positional.slice(3).map((value,i)=>({name:optionNames[i],value,original:resin?undefined:{type:'AssignmentExpression',operator:'=',left:{type:'Identifier',name:optionNames[i]},right:value}}))
   const slots=positional.slice(0,3),extra=[],seen=new Set()
   for(const k of [...named,...options]){
    if(seen.has(k.name))throw Error('Duplicate request keyword: '+k.name)
    seen.add(k.name)
    const i=names.indexOf(k.name)
    if(i<0){extra.push(k);continue}
    if(slots[i]!==undefined)throw Error('Duplicate request argument: '+k.name)
    slots[i]=k.value
   }
   if(names.some((_,i)=>!slots[i]))throw Error('Missing required request argument')
   if(resin){n.args=slots;n.kwargs=extra}
   else n.arguments=[...slots,...extra.map(k=>k.original)]
  }
  for(const v of Object.values(n))if(Array.isArray(v))v.forEach(walk);else if(v&&typeof v==='object')walk(v)
 }
 walk(ast)
 return ast
}


// Resolve only proven immutable historical minute selectors. The browser
// dependency planner and isolated compiler use the same AST transformation.
// Never fold a chart-clock calculation inside a request's target expression,
// a mutable binding, a shadowed namespace, or an unverified input override.
export function foldStaticMinuteSelectors(ast,chartFrame){
 const resin=!Array.isArray(ast),body=resin?ast.body:ast
 if(!Array.isArray(body)||resin&&ast.imports?.length)return ast
 const kind=n=>resin?n?.kind:n?.type
 const member=n=>resin?n?.kind==='DotAccess'&&n.obj?.kind==='Identifier'?n.obj.name+'.'+n.attr:null:n?.type==='MemberExpression'&&!n.computed?n.object?.name+'.'+n.property?.name:null
 const id=n=>kind(n)==='Identifier'
 const decl=n=>resin?n?.kind==='Assignment'&&n.operator==='='&&[null,undefined,'int','string'].includes(n.typeHint):n?.type==='VariableDeclaration'&&n.kind==='let'
 const name=n=>resin?n.name:n.id?.name
 const init=n=>resin?n.value:n.init
 const call=n=>kind(n)===(resin?'CallExpr':'CallExpression')
 const args=n=>resin?n.args:n.arguments
 const literal=n=>resin?['StringLiteral','NumberLiteral'].includes(n?.kind):n?.type==='Literal'
 const count=new Map();let visits=0
 const add=k=>{if(typeof k==='string')count.set(k,(count.get(k)??0)+1)}
 function scan(n){
  if(!n||typeof n!=='object')return
  if(++visits>32768)throw Error('Static minute selector complexity limit')
  if(resin&&['Assignment','VarDecl','FuncDecl','MethodDecl','TypeDecl'].includes(n.kind))add(n.name)
  if(resin&&n.kind==='TupleDestructure')n.names.forEach(add)
  if(resin&&['ForStmt','ForInStmt'].includes(n.kind))[n.varName,n.indexName,n.valueName,n.name].forEach(add)
  if(resin&&['FuncDecl','MethodDecl'].includes(n.kind))n.params.forEach(p=>add(p.name))
  if(!resin&&['VariableDeclaration','FunctionDeclaration'].includes(n.type))add(n.id?.name)
  if(!resin&&n.type==='FunctionDeclaration')n.params.forEach(p=>add(p.name??p.id?.name))
  if(!resin&&n.type==='AssignmentExpression'&&id(n.left))add(n.left.name)
  if(!resin&&n.type==='UpdateExpression'&&id(n.argument))add(n.argument.name)
  if(n.alias) add(n.alias)
  for(const v of Object.values(n))if(Array.isArray(v))v.forEach(scan);else if(v&&typeof v==='object')scan(v)
 }
 scan(ast)
 if(['request','str','timeframe','input'].some(k=>count.has(k)))return ast
 const minute=/^\d+$/.test(chartFrame??'')?Number(chartFrame):undefined
 const positive=n=>Number.isSafeInteger(n)&&n>0&&n<=1440
 function value(n,env,clock,depth=0){
  if(!n||depth>8)return
  if(literal(n))return n.value
  if(id(n))return env.get(n.name)
  if(clock&&member(n)==='timeframe.multiplier'&&positive(minute))return minute
  if(kind(n)===(resin?'BinOp':'BinaryExpression')&&(resin?n.op:n.operator)==='*'){
   const a=value(n.left,env,clock,depth+1),b=value(n.right,env,clock,depth+1)
   if(positive(a)&&positive(b)&&positive(a*b))return a*b
  }
  // Exact whole-minute conversions only; do not guess the rounding rules
  // for seconds, days, weeks, or nonconstant series.
  if(call(n)&&member(n.callee)==='timeframe.from_seconds'&&args(n).length===1&&(!resin||!n.kwargs.length)){
   const seconds=(x,d=0)=>{
    if(!x||d>8)return
    if(call(x)&&member(x.callee)==='timeframe.in_seconds'&&!args(x).length&&(!resin||!x.kwargs.length)&&clock&&positive(minute))return minute*60
    if(kind(x)===(resin?'BinOp':'BinaryExpression')&&(resin?x.op:x.operator)==='*'){
     const a=seconds(x.left,d+1),b=seconds(x.right,d+1)
     if(Number.isSafeInteger(a)&&Number.isSafeInteger(b)&&a>0&&b>0&&a*b<86400)return a*b
    }
    if(literal(x)&&Number.isSafeInteger(x.value)&&x.value>0&&x.value<86400)return x.value
    if(id(x)&&positive(env.get(x.name)))return env.get(x.name)
   }
   const v=seconds(args(n)[0])
   if(Number.isSafeInteger(v)&&v>=60&&v<86400&&v%60===0)return String(v/60)
  }
  if(call(n)&&member(n.callee)==='str.tostring'&&args(n).length===1&&(!resin||!n.kwargs.length)){
   const v=value(args(n)[0],env,clock,depth+1)
   if(positive(v))return String(v)
  }
 }
 const globals=new Map()
 const inputInt=n=>{
  if(!call(n)||member(n.callee)!=='input.int')return
  const first=args(n)[0],kw=resin?n.kwargs.find(k=>k.name==='defval')?.value:args(n).find(k=>k.type==='AssignmentExpression'&&k.left?.name==='defval')?.right
  const v=kw??first
  if(literal(v)&&positive(v.value))return v.value
 }
 const replacement=(n,v)=>resin?{kind:'StringLiteral',value:v,line:n.line,col:n.col}:{type:'Literal',value:v,kind:'string'}
 function rewrite(n,env,clock){
  if(!n||typeof n!=='object')return
  if(call(n)&&['request.security','request.security_lower_tf'].includes(member(n.callee))){
   const a=args(n),v=value(a[1],env,clock)
   // Do not touch a request expression that is evaluated on the target clock.
   if(typeof v==='string'&&v!==''&&(!literal(a[1])))a[1]=replacement(a[1],v)
   return
  }
  if(['FuncDecl','MethodDecl','FunctionDeclaration','ForStmt','ForInStmt','ForStatement','WhileStmt','WhileStatement','IfStmt','IfStatement','SwitchStmt','SwitchStatement'].includes(kind(n)))return
  for(const v of Object.values(n))if(Array.isArray(v))v.forEach(x=>rewrite(x,env,clock));else if(v&&typeof v==='object')rewrite(v,env,clock)
 }
 function block(stmts,env,clock,top){
  for(const s of stmts){
   if(top&&kind(s)===(resin?'FuncDecl':'FunctionDeclaration')){
    // A function may be called on another clock. Only its own immutable
    // literal local period is foldable; never import a chart-clock value.
    block(resin?s.body:s.body?.body??[],new Map(),false,false);continue
   }
   const expr=decl(s)?init(s):kind(s)===(resin?'ExprStmt':'ExpressionStatement')?(resin?s.expr:s.expression):null
   if(expr)rewrite(expr,env,clock)
   if(!decl(s)||count.get(name(s))!==1)continue
   const e=init(s),v=top?(inputInt(e)??value(e,env,clock)):literal(e)&&typeof e.value==='string'?e.value:undefined
   if(typeof v==='string'&&v.length<=160||positive(v))env.set(name(s),v)
  }
 }
 block(body,globals,true,true)
 return ast
}
