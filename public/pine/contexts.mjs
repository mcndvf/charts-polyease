import {normalizeFiniteSelector,expandNamedFiniteSelectors,normalizeRequestArguments} from './finite-selector.mjs'
import {strictSubset} from './mit-syntax.mjs'
import {splitPineImports} from './libraries.mjs'
import {market,intervals} from '../market.mjs'
const frames={'1':'1m','5':'5m','15':'15m','60':'1h','240':'4h','D':'1d','1D':'1d'}
const member=n=>n?.type==='MemberExpression'&&!n.computed?n.object?.name+'.'+n.property?.name:null
// Static dependency discovery does not execute source. Dynamic selectors can
// choose only from their statically known literal leaves or input defaults.
export function pineContextSpecs(source,known,baseCoin,baseInterval,{resin=false}={}){
 let visits=0
 const baseFrame=baseInterval===1800000?'30':Object.keys(frames).find(tf=>intervals[frames[tf]]===baseInterval)
 const parsed=strictSubset(splitPineImports(source).code),body=resin?expandNamedFiniteSelectors(normalizeRequestArguments(parsed)):parsed,inputs=new Map(),specs=new Map()
 const read=(n,kind,depth=0)=>{
  if(!n||depth>12)throw Error('Unsupported Pine context selector')
  if(kind==='symbol'&&member(n)==='syminfo.tickerid')return [null]
  if(resin&&kind==='timeframe'&&member(n)==='timeframe.period')return [baseFrame]
  if(n.type==='Literal'&&typeof n.value==='string')return [resin&&n.value===''?(kind==='symbol'?null:baseFrame):n.value]
  if(n.type==='Identifier'&&inputs.get(n.name)?.kind===kind)return [inputs.get(n.name).value]
  if(n.type==='ConditionalExpression')return [...new Set([...read(n.consequent,kind,depth+1),...read(n.alternate,kind,depth+1)])]
  throw Error('Unsupported Pine context selector')
 }
 function walk(n,parent=null){
  if(!n||typeof n!=='object')return
  if(++visits>32768)throw Error('Pine dependency discovery complexity limit')
  if(n.type==='CallExpression'&&['request.security','request.security_lower_tf'].includes(member(n.callee))){
   if(n.arguments.length!==3&&(!resin||member(n.callee)!=='request.security'||n.arguments.length<3||n.arguments.slice(3).some(a=>a.type!=='AssignmentExpression'||!(['gaps'].includes(a.left?.name)&&['barmerge.gaps_on','barmerge.gaps_off'].includes(member(a.right))||a.left?.name==='lookahead'&&member(a.right)==='barmerge.lookahead_off'))))throw Error('Unsupported Pine request options')
   const inherited=(node,kind)=>{
    if(resin&&parent&&(node.type==='Literal'&&node.value===''||member(node)===(kind==='symbol'?'syminfo.tickerid':'timeframe.period'))){
     if(!parent[kind])throw Error('Inherited nested selector requires explicit outer context')
     return [parent[kind]]
    }
    return read(node,kind)
   }
   const symbolNode=resin?normalizeFiniteSelector(n.arguments[0]):n.arguments[0],frameNode=resin?normalizeFiniteSelector(n.arguments[1]):n.arguments[1]
   const symbols=inherited(symbolNode,'symbol'),periods=inherited(frameNode,'timeframe')
   for(const symbol of symbols)for(const frame of periods){
    const resolved=symbol??market(baseCoin).id,period=frames[frame],coin=known.has(resolved)?resolved:[...known].find(c=>market(c).id===resolved),target=intervals[period]
    // A supported synthetic chart period is already supplied by pineDataset.
    // It needs no native feed. Other markets still require a real native feed.
    if(resin&&coin===baseCoin&&frame==='30'&&baseInterval===1800000&&member(n.callee)==='request.security')continue
    if(!period||!coin||Math.max(target,baseInterval)%Math.min(target,baseInterval)||member(n.callee)==='request.security_lower_tf'&&target>=baseInterval)throw Error('Pine context unavailable: '+resolved+' '+frame)
    const identity=resin&&coin===baseCoin?market(baseCoin).id:resolved
    if(identity===market(baseCoin).id&&(resin?target===baseInterval:target>=baseInterval))continue
    const key=JSON.stringify([identity,period])
    specs.set(key,{symbol:identity,coin,period,interval:target})
    if(specs.size>4)throw Error('Pine context limit: four external datasets')
   }
   if(resin&&member(n.callee)==='request.security'){
    // Enumerate finite branches of an explicit outer selector; inherit
    // the individual branch identity rather than the chart identity.
    const explicit=(node,kind)=>node.type==='Literal'&&typeof node.value==='string'&&node.value!==''||node.type==='ConditionalExpression'&&explicit(node.consequent,kind)&&explicit(node.alternate,kind)||parent&&(node.type==='Literal'&&node.value===''||member(node)===(kind==='symbol'?'syminfo.tickerid':'timeframe.period'))
    const exactSymbol=explicit(symbolNode,'symbol')||!parent&&(symbolNode.type==='Literal'&&symbolNode.value===''||member(symbolNode)==='syminfo.tickerid'),exactFrame=explicit(frameNode,'timeframe')||!parent&&(frameNode.type==='Literal'&&frameNode.value===''||member(frameNode)==='timeframe.period')
    for(const symbol of symbols)for(const timeframe of periods)walk(n.arguments[2],{symbol:exactSymbol?(symbol??market(baseCoin).id):null,timeframe:exactFrame?timeframe:null})
    return
   }
  }
  for(const v of Object.values(n))if(Array.isArray(v))v.forEach(x=>walk(x,parent));else if(v&&typeof v==='object')walk(v,parent)
 }
 for(const stmt of body){
  const fn=member(stmt.init?.callee)
  if(stmt.type==='VariableDeclaration'&&['input.symbol','input.timeframe'].includes(fn)&&typeof stmt.init.arguments[0]?.value==='string')inputs.set(stmt.id.name,{kind:fn.slice(6),value:stmt.init.arguments[0].value})
  walk(stmt)
 }
 return [...specs.values()]
}
