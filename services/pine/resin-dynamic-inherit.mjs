import {normalizeFiniteSelector,expandNamedFiniteSelectors,normalizeRequestArguments} from '../../public/pine/finite-selector.mjs'
// Expand finite explicit outer contexts before binding inherited child selectors.
// This function is also embedded in the pinned compiler patch; no evaluation of
// user expressions takes place here.
export function expandDynamicInheritance(ast,validate=()=>{},normalize=normalizeFiniteSelector,named=expandNamedFiniteSelectors,canonicalize=normalizeRequestArguments,chart=null){
 let budget=64
 const member=n=>n?.kind==='DotAccess'&&n.obj?.kind==='Identifier'?n.obj.name+'.'+n.attr:null
 const request=n=>n?.kind==='CallExpr'&&member(n.callee)==='request.security'&&n.args.length===3
 const inherited=(n,i)=>n?.kind==='StringLiteral'&&n.value===''||member(n)===(i===0?'syminfo.tickerid':'timeframe.period')
 const containsInherited=n=>!!n&&typeof n==='object'&&(request(n)&&n.args.slice(0,2).some(inherited)||Object.values(n).some(v=>Array.isArray(v)?v.some(containsInherited):containsInherited(v)))
 const literal=n=>n?.kind==='StringLiteral'&&n.value? n.value:null
 const clone=n=>JSON.parse(JSON.stringify(n))
 function visit(n,parent=null,inFunction=false){
  if(!n||typeof n!=='object')return n
  if(Array.isArray(n))return n.map(v=>visit(v,parent,inFunction))
  if(['FuncDecl','MethodDecl'].includes(n.kind))inFunction=true
  if(request(n)||n.kind==='CallExpr'&&member(n.callee)==='request.security_lower_tf'&&n.args.length===3){
   n.args[0]=normalize(n.args[0]);n.args[1]=normalize(n.args[1]);
   // Resolve direct chart defaults or the enclosing request identity.
   // A function can execute under a different clock, so don't fold its
   // implicit defaults to the chart. Existing unsupported cases fail closed.
   const scope=parent??(!inFunction?chart:null)
   const bind=(x,i)=>{
    if(x.kind==='TernaryOp')return {...x,trueExpr:bind(x.trueExpr,i),falseExpr:bind(x.falseExpr,i)}
    if(inherited(x,i)&&scope){
     if(!scope[i])throw Error('Inherited nested selector requires explicit outer context')
     return {kind:'StringLiteral',value:scope[i],line:x.line,col:x.col}
    }
    return x
   }
   n.args[0]=bind(n.args[0],0);n.args[1]=bind(n.args[1],1)

   const idx=n.args.slice(0,2).findIndex(x=>x.kind==='TernaryOp')
   if(idx>=0&&containsInherited(n.args[2])){
    validate(n)
    const explicit=x=>literal(x)!==null||x?.kind==='TernaryOp'&&explicit(x.trueExpr)&&explicit(x.falseExpr)
    if(!n.args.slice(0,2).every(explicit)||--budget<0)throw Error('Dynamic inherited context limit or nonliteral branch')
    const x=n.args[idx],branch=v=>{const c=clone(n);c.args[idx]=clone(v);return visit(c,parent,inFunction)}
    return {...x,trueExpr:branch(x.trueExpr),falseExpr:branch(x.falseExpr)}
   }
   n.args[2]=visit(n.args[2],n.args.slice(0,2).map(literal),inFunction)
   return n
  }
  for(const k of Object.keys(n))if(n[k]&&typeof n[k]==='object')n[k]=visit(n[k],parent,inFunction)
  return n
 }
 return visit(named(canonicalize(ast),normalize))
}
