// Same-feed, same-clock requests with default merge semantics evaluate the
// expression in the chart context. Only top-level pure expressions qualify.
export function inlineSameClockRequests(ast,chartKey,timeframe){
 const member=n=>n?.kind==='DotAccess'&&n.obj?.kind==='Identifier'?n.obj.name+'.'+n.attr:null
 const tf=x=>x==='D'?'1D':x
 const literal=(n,v)=>n?.kind==='StringLiteral'&&n.value===v
 const pure=n=>{
  if(!n||typeof n!=='object')return true
  if(Array.isArray(n))return n.every(pure)
  if(n.kind==='CallExpr'){
   const name=member(n.callee)
   if(!['ta.ema','ta.sma','ta.rma','ta.wma','ta.vwma','ta.highest','ta.lowest','ta.change','ta.stdev','ta.atr','ta.rsi','ta.macd','math.abs','math.max','math.min','math.pow','math.sqrt'].includes(name)&&!['nz','na','float','int'].includes(n.callee?.name))return false
   return n.args.every(pure)&&n.kwargs.every(k=>pure(k.value))
  }
  if(n.kind==='DotAccess'||n.kind==='TernaryOp'||n.kind==='IfStmt'||n.kind==='SwitchStmt'||n.kind==='IndexAccess'&&n.obj?.kind!=='Identifier')return false
  return Object.values(n).every(pure)
 }
 // Resolve only immutable top-level input.timeframe defaults. No input
 // overrides are supplied by the historical runner. Count all shadowing
 // declarations and mutations before admitting a binding.
 const counts=new Map(),bindings=new Map()
 const add=n=>{if(typeof n==='string')counts.set(n,(counts.get(n)??0)+1)}
 let visits=0
 function scan(n){
  if(!n||typeof n!=='object')return
  if(++visits>32768)throw Error('Same-clock selector complexity limit')
  if(['Assignment','VarDecl','FuncDecl','MethodDecl','ForStmt'].includes(n.kind))add(n.name)
  if(n.kind==='TupleDestructure')for(const name of n.names??[])add(name)
  if(['FuncDecl','MethodDecl'].includes(n.kind))for(const p of n.params??[])add(p.name)
  for(const v of Object.values(n))if(Array.isArray(v))v.forEach(scan);else if(v&&typeof v==='object')scan(v)
 }
 scan(ast)
 const resolve=n=>n?.kind==='Identifier'&&bindings.has(n.name)?bindings.get(n.name):n
 const chartSymbol=n=>{
  if(literal(n,chartKey)||literal(n,'')||member(n)==='syminfo.tickerid')return true
  if(n?.kind!=='CallExpr')return false
  const args=(i,name)=>n.args[i]??n.kwargs.find(k=>k.name===name)?.value
  if(member(n.callee)==='ticker.standard'&&n.args.length+n.kwargs.length===1)return chartSymbol(args(0,'symbol'))
  if(member(n.callee)==='ticker.new'&&n.args.length+n.kwargs.length===2)return member(args(0,'prefix'))==='syminfo.prefix'&&member(args(1,'ticker'))==='syminfo.ticker'
  return false
 }
 const rewrite=n=>{
  if(n?.kind!=='CallExpr'||member(n.callee)!=='request.security'||n.args.length!==3)return n
  const [rawSymbol,rawTf,e]=n.args,s=resolve(rawSymbol),t=resolve(rawTf)
  if(!chartSymbol(s)||!(t.kind==='StringLiteral'&&(t.value===''||tf(t.value)===tf(timeframe))||member(t)==='timeframe.period')||!n.kwargs.every(k=>k.name==='gaps'&&member(k.value)==='barmerge.gaps_off'||k.name==='lookahead'&&member(k.value)==='barmerge.lookahead_off')||new Set(n.kwargs.map(k=>k.name)).size!==n.kwargs.length||!pure(e))return n
  return e
 }
 for(const s of ast.body){
  if(['Assignment','VarDecl','TupleDestructure'].includes(s.kind)){
   s.value=rewrite(s.value)
   if(['Assignment','VarDecl'].includes(s.kind)&&counts.get(s.name)===1&&s.value?.kind==='CallExpr'&&member(s.value.callee)==='input.timeframe'){
    const v=s.value.kwargs.find(k=>k.name==='defval')?.value??s.value.args[0]
    if(v?.kind==='StringLiteral')bindings.set(s.name,v)
   }
   if(['Assignment','VarDecl'].includes(s.kind)&&counts.get(s.name)===1&&s.value?.kind!=='StringLiteral'&&chartSymbol(resolve(s.value)))bindings.set(s.name,resolve(s.value))
  }
  else if(s.kind==='ExprStmt'&&s.expr?.kind==='CallExpr'&&s.expr.callee?.kind==='Identifier'&&['plot','plotshape','plotchar'].includes(s.expr.callee.name)){if(s.expr.args.length)s.expr.args[0]=rewrite(s.expr.args[0]);for(const k of s.expr.kwargs)if(['series','value'].includes(k.name))k.value=rewrite(k.value)}
 }
 return ast
}

// Main-script ordinary functions cannot escape as values in Pine. Count
// identifier references conservatively, including method and library bodies,
// and follow dependencies from every non-function statement. Do not classify
// any library declaration (or a name shared with a method) as unreachable.
export function uncalledMainFunctions(ast){
 const body=ast.body??[],ordinary=new Set(),methods=new Set()
 for(const s of body){
  if(s.kind==='FuncDecl'&&s.line>=0)ordinary.add(s.name)
  if(s.kind==='MethodDecl'||s.kind==='FuncDecl'&&s.line<0)methods.add(s.name)
  if(s.kind==='ExprStmt'&&s.expr?.kind==='CallExpr'&&s.expr.callee?.name==='library')return new Set()
 }
 for(const name of methods)ordinary.delete(name)
 const refs=new Map(),roots=new Set()
 let visits=0
 const collect=(n,out)=>{
  if(!n||typeof n!=='object')return
  if(++visits>65536)throw Error('Function reachability complexity limit')
  if(n.kind==='Identifier'&&ordinary.has(n.name))out.add(n.name)
  // Treat attribute references to a same-named function as reachable too.
  if(n.kind==='DotAccess'&&ordinary.has(n.attr))out.add(n.attr)
  for(const v of Object.values(n))if(Array.isArray(v))v.forEach(x=>collect(x,out));else if(v&&typeof v==='object')collect(v,out)
 }
 for(const s of body){
  if(s.kind==='FuncDecl'&&ordinary.has(s.name)){
   const out=refs.get(s.name)??new Set();collect(s,out);refs.set(s.name,out)
  }else collect(s,roots)
 }
 const queue=[...roots]
 for(let i=0;i<queue.length;i++)for(const name of refs.get(queue[i])??[])if(!roots.has(name)){roots.add(name);queue.push(name)}
 return new Set([...ordinary].filter(name=>!roots.has(name)))
}
