import {normalizeFiniteSelector,expandNamedFiniteSelectors,normalizeRequestArguments} from './finite-selector.mjs'
import {strictSubset} from './mit-syntax.mjs'
import {splitPineImports} from './libraries.mjs'
import {market,intervals} from '../market.mjs'
const frames={'1':'1m','5':'5m','15':'15m','60':'1h','240':'4h','D':'1d','1D':'1d'}
const member=n=>n?.type==='MemberExpression'&&!n.computed?n.object?.name+'.'+n.property?.name:null
// Static dependency discovery does not execute source. Dynamic selectors can
// choose only from their statically known literal leaves or input defaults.
export function pineContextSpecs(source,known,baseCoin,baseInterval,options={}){
 try{return exactContextSpecs(source,known,baseCoin,baseInterval,options)}
 catch(e){
  // Resin parses far more Pine than the standard-engine subset used above.
  // When exact discovery cannot read a Resin script, supply the chart
  // symbol's higher periods the source names; the Resin guest still checks
  // every request against exactly what it needs and ignores the rest.
  // Only a script the subset parser cannot read falls back; every selector,
  // option and availability rejection of a parsed script still stands.
  if(!options.resin||!/Unsupported or invalid Pine subset syntax|Invalid Pine source size/.test(e.message))throw e
  return candidateContextSpecs(source,baseCoin,baseInterval)
 }
}
const tfLiteral=/^(?:1|5|15|30|60|240|D|1D)$/
export function candidateContextSpecs(source,baseCoin,baseInterval){
 const code=String(source??'').replace(/\/\/[^\n]*/g,''),seen=new Set(),out=[]
 // Prefer periods written inside request.security(...) and input.timeframe defaults.
 const strings=[...code.matchAll(/request\s*\.\s*security\s*\(([^\n]*)|input\s*\.\s*timeframe\s*\(\s*(?:defval\s*=\s*)?(["'][^"']*["'])|["']([^"'\n]{1,3})["']/g)]
  .flatMap(m=>m[1]!==undefined?[...m[1].matchAll(/["']([^"'\n]{1,3})["']/g)].map(x=>x[1]):m[2]!==undefined?[m[2].slice(1,-1)]:[m[3]])
 for(const tf of strings){
  if(!tfLiteral.test(tf))continue
  const frame=tf==='D'?'1D':tf,period=frames[frame],interval=intervals[period]
  if(!interval||interval<=baseInterval||interval%baseInterval||seen.has(period))continue
  seen.add(period);out.push({symbol:market(baseCoin).id,coin:baseCoin,period,interval})
  if(out.length===4)break
 }
 return out
}
function exactContextSpecs(source,known,baseCoin,baseInterval,{resin=false}={}){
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
   if(n.arguments.length!==3&&(!resin||member(n.callee)!=='request.security'||n.arguments.length<3||n.arguments.slice(3).some(a=>a.type!=='AssignmentExpression'||!(['gaps'].includes(a.left?.name)&&['barmerge.gaps_on','barmerge.gaps_off'].includes(member(a.right))||a.left?.name==='lookahead'&&['barmerge.lookahead_off','barmerge.lookahead_on'].includes(member(a.right))))))throw Error('Unsupported Pine request options')
   const confirmedLookahead=resin&&n.arguments.slice(3).some(a=>a.left?.name==='lookahead'&&member(a.right)==='barmerge.lookahead_on')
   if(confirmedLookahead){
    const e=n.arguments[2]
    if(parent||e?.type!=='MemberExpression'||!e.computed||e.object?.type!=='Identifier'||!['open','high','low','close','volume'].includes(e.object.name)||e.property?.type!=='Literal'||!Number.isSafeInteger(e.property.value)||e.property.value<1||e.property.value>2000)throw Error('lookahead_on requires an explicit prior HTF OHLCV field, e.g. close[1]')
   }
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
    if(confirmedLookahead&&!(target>baseInterval))throw Error('lookahead_on requires a strictly higher timeframe')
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
  if(stmt.type==='VariableDeclaration'&&['input.symbol','input.timeframe'].includes(fn)&&typeof stmt.init.arguments[0]?.value==='string'){const v=stmt.init.arguments[0].value;inputs.set(stmt.id.name,{kind:fn.slice(6),value:resin&&v===''?(fn==='input.symbol'?null:baseFrame):v})}
  walk(stmt)
 }
 return [...specs.values()]
}
