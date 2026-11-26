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
