import {normalizeFiniteSelector,expandNamedFiniteSelectors} from '../../public/pine/finite-selector.mjs'
// Expand finite explicit outer contexts before binding inherited child selectors.
// This function is also embedded in the pinned compiler patch; no evaluation of
// user expressions takes place here.
export function expandDynamicInheritance(ast,validate=()=>{},normalize=normalizeFiniteSelector,named=expandNamedFiniteSelectors){
 let budget=64
 const member=n=>n?.kind==='DotAccess'&&n.obj?.kind==='Identifier'?n.obj.name+'.'+n.attr:null
 const request=n=>n?.kind==='CallExpr'&&member(n.callee)==='request.security'&&n.args.length===3
 const inherited=(n,i)=>n?.kind==='StringLiteral'&&n.value===''||member(n)===(i===0?'syminfo.tickerid':'timeframe.period')
 const containsInherited=n=>!!n&&typeof n==='object'&&(request(n)&&n.args.slice(0,2).some(inherited)||Object.values(n).some(v=>Array.isArray(v)?v.some(containsInherited):containsInherited(v)))
 const literal=n=>n?.kind==='StringLiteral'&&n.value? n.value:null
 const clone=n=>JSON.parse(JSON.stringify(n))
 function visit(n,parent=null){
  if(!n||typeof n!=='object')return n
  if(Array.isArray(n))return n.map(v=>visit(v,parent))
  if(request(n)){
   n.args[0]=normalize(n.args[0]);n.args[1]=normalize(n.args[1]);
   if(parent)for(let i=0;i<2;i++)if(inherited(n.args[i],i)){
    if(!parent[i])throw Error('Inherited nested selector requires explicit outer context')
    n.args[i]={...n.args[i],kind:'StringLiteral',value:parent[i]}
   }
   const idx=n.args.slice(0,2).findIndex(x=>x.kind==='TernaryOp')
   if(idx>=0&&containsInherited(n.args[2])){
    validate(n)
    const explicit=x=>literal(x)!==null||x?.kind==='TernaryOp'&&explicit(x.trueExpr)&&explicit(x.falseExpr)
    if(!n.args.slice(0,2).every(explicit)||--budget<0)throw Error('Dynamic inherited context limit or nonliteral branch')
    const x=n.args[idx],branch=v=>{const c=clone(n);c.args[idx]=clone(v);return visit(c,parent)}
    return {...x,trueExpr:branch(x.trueExpr),falseExpr:branch(x.falseExpr)}
   }
   n.args[2]=visit(n.args[2],n.args.slice(0,2).map(literal))
   return n
  }
  for(const k of Object.keys(n))if(n[k]&&typeof n[k]==='object')n[k]=visit(n[k],parent)
  return n
 }
 return visit(named(ast,normalize))
}
