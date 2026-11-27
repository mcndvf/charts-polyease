// The sub-context is compiled from a finite, pure numeric expression subset.
// No user source fragments, mutable chart bindings, external requests or UDFs.
export function lowerExpression(node){
 const fields=new Set(['open','high','low','close','volume','time','hl2','hlc3','ohlc4','bar_index'])
 const binary=new Set(['+','-','*','/','%','==','!=','<','>','<=','>=','and','or'])
 const calls=new Set(['ta.sma','ta.ema','ta.rma','ta.wma','ta.rsi','ta.highest','ta.lowest','ta.stdev','ta.roc','ta.change','ta.atr','ta.cci','ta.cum','ta.mom','ta.vwma','math.abs','math.min','math.max','math.sqrt','math.pow','nz','na'])

 let budget=128
 function render(n,depth=0){
  if(!n||depth>16||--budget<0)throw Error('Lower expression complexity limit')
  const r=x=>render(x,depth+1)
  if(n.kind==='Identifier'&&fields.has(n.name))return n.name
  if(n.kind==='NumberLiteral'&&Number.isFinite(n.value))return typeof n.raw==='string'&&/^(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(n.raw)&&Number(n.raw)===n.value?n.raw:String(n.value)
  if(n.kind==='BoolLiteral')return String(n.value)
  if(n.kind==='BinOp'&&binary.has(n.op))return '('+r(n.left)+' '+n.op+' '+r(n.right)+')'
  if(n.kind==='UnaryOp'&&['+','-','not'].includes(n.op))return '('+n.op+' '+r(n.operand)+')'
  if(n.kind==='TernaryOp')return '('+r(n.condition)+' ? '+r(n.trueExpr)+' : '+r(n.falseExpr)+')'
  if(n.kind==='IndexAccess'&&n.index?.kind==='NumberLiteral'&&Number.isInteger(n.index.value)&&n.index.value>=0&&n.index.value<=500&&n.obj?.kind==='Identifier'&&fields.has(n.obj.name))return n.obj.name+'['+n.index.value+']'
  if(n.kind==='CallExpr'&&!n.kwargs.length&&n.args.length<=4){
   const c=n.callee,fn=c.kind==='Identifier'?c.name:c.kind==='DotAccess'&&c.obj?.kind==='Identifier'?c.obj.name+'.'+c.attr:''
   if(calls.has(fn))return fn+'('+n.args.map(r).join(',')+')'
  }
  throw Error('Unsupported lower-context expression: '+n.kind)
 }
 return render(node)
}

// An immutable top-level numeric series passed directly to a historical
// lower-timeframe request is recomputed on that request's own feed.
// Do not substitute mutable, typed/coerced, conditional or local bindings.
export function expandLowerSeries(ast,render){
 if(![5,6].includes(ast.version))return ast
 const counts=new Map(),bindings=new Map(),base=new Set(['open','high','low','close','volume','time','hl2','hlc3','ohlc4','bar_index'])
 const add=k=>{if(typeof k==='string')counts.set(k,(counts.get(k)??0)+1)}
 const member=n=>n?.kind==='DotAccess'&&n.obj?.kind==='Identifier'?n.obj.name+'.'+n.attr:null
 let visits=0,unsafe=false
 function scan(n){
  if(!n||typeof n!=='object'||unsafe)return
  if(++visits>65536){unsafe=true;return}
  if(['Assignment','VarDecl','FuncDecl','MethodDecl','TypeDecl'].includes(n.kind))add(n.name)
  if(n.kind==='TupleDestructure')n.names.forEach(add)
  if(['ForStmt','ForInStmt'].includes(n.kind))[n.varName,n.indexName,n.valueName].forEach(add)
  if(['FuncDecl','MethodDecl'].includes(n.kind))n.params.forEach(p=>add(p.name))
  if(['ImportStmt','ImportDecl'].includes(n.kind))unsafe=true
  for(const v of Object.values(n))if(Array.isArray(v))v.forEach(scan);else if(v&&typeof v==='object')scan(v)
 }
 scan(ast)
 if(unsafe||['ta','math','nz','na',...base].some(k=>counts.has(k)))return ast
 function expand(n,at,depth=0,budget={left:128}){
  if(!n||depth>12||--budget.left<0)throw Error('Lower series expansion limit')
  const sub=x=>expand(x,at,depth+1,budget)
  if(n.kind==='Identifier'){
   if(base.has(n.name))return {...n}
   const def=bindings.get(n.name)
   if(!def||def.line>=at)throw Error('Unresolved lower series')
   return expand(def.value,def.line,depth+1,budget)
  }
  if(['NumberLiteral','BoolLiteral'].includes(n.kind))return {...n}
  if(n.kind==='BinOp'&&!['and','or'].includes(n.op))return {...n,left:sub(n.left),right:sub(n.right)}
  if(n.kind==='UnaryOp')return {...n,operand:sub(n.operand)}
  if(n.kind==='IndexAccess'&&n.obj?.kind==='Identifier'&&base.has(n.obj.name)&&n.index?.kind==='NumberLiteral')return {...n,obj:{...n.obj},index:{...n.index}}
  if(n.kind==='CallExpr'&&!n.kwargs.length&&n.args.length<=4)return {...n,args:n.args.map(sub)}
  throw Error('Unsupported lower series dependency')
 }
 function rewrite(call){
  if(call?.kind!=='CallExpr'||member(call.callee)!=='request.security_lower_tf'||call.args.length!==3)return
  const e=call.args[2]
  const one=x=>{
   if(x.kind!=='Identifier'||!bindings.has(x.name))return x
   try{const value=expand(x,call.line);render(value);return value}catch{return x}
  }
  call.args[2]=e.kind==='TupleExpr'?{...e,elements:e.elements.map(one)}:one(e)
 }
 for(const stmt of ast.body){
  if(['Assignment','VarDecl','TupleDestructure'].includes(stmt.kind))rewrite(stmt.value)
  if(stmt.kind==='Assignment'&&stmt.operator==='='&&stmt.typeHint===null&&counts.get(stmt.name)===1)bindings.set(stmt.name,stmt)
 }
 return ast
}
