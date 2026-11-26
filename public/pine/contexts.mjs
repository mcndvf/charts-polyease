import {strictSubset} from './mit-syntax.mjs'
import {splitPineImports} from './libraries.mjs'
import {market,intervals} from '../market.mjs'
const frames={'1':'1m','5':'5m','15':'15m','60':'1h','240':'4h','D':'1d','1D':'1d'}
const member=n=>n?.type==='MemberExpression'&&!n.computed?n.object?.name+'.'+n.property?.name:null
// Static dependency discovery does not execute source. Dynamic selectors can
// choose only from their statically known literal leaves or input defaults.
export function pineContextSpecs(source,known,baseCoin,baseInterval,{resin=false}={}){
 const body=strictSubset(splitPineImports(source).code),inputs=new Map(),specs=new Map()
 const read=(n,kind,depth=0)=>{
  if(!n||depth>12)throw Error('Unsupported Pine context selector')
  if(kind==='symbol'&&member(n)==='syminfo.tickerid')return [null]
  if(n.type==='Literal'&&typeof n.value==='string')return [n.value]
  if(n.type==='Identifier'&&inputs.get(n.name)?.kind===kind)return [inputs.get(n.name).value]
  if(n.type==='ConditionalExpression')return [...new Set([...read(n.consequent,kind,depth+1),...read(n.alternate,kind,depth+1)])]
  throw Error('Unsupported Pine context selector')
 }
 function walk(n){
  if(!n||typeof n!=='object')return
  if(n.type==='CallExpression'&&['request.security','request.security_lower_tf'].includes(member(n.callee))){
   if(n.arguments.length!==3&&(!resin||member(n.callee)!=='request.security'||n.arguments.length<3||n.arguments.slice(3).some(a=>a.type!=='AssignmentExpression'||!(['gaps'].includes(a.left?.name)&&['barmerge.gaps_on','barmerge.gaps_off'].includes(member(a.right))||a.left?.name==='lookahead'&&member(a.right)==='barmerge.lookahead_off'))))throw Error('Unsupported Pine request options')
   if(resin&&n.arguments.slice(0,2).some(a=>a.type==='ConditionalExpression'))throw Error('Resin historical requests do not support changing selectors')
   for(const symbol of read(n.arguments[0],'symbol'))for(const frame of read(n.arguments[1],'timeframe')){
    const resolved=symbol??market(baseCoin).id,period=frames[frame],coin=known.has(resolved)?resolved:[...known].find(c=>market(c).id===resolved),target=intervals[period]
    if(!period||!coin||Math.max(target,baseInterval)%Math.min(target,baseInterval)||member(n.callee)==='request.security_lower_tf'&&target>=baseInterval)throw Error('Pine context unavailable: '+resolved+' '+frame)
    const identity=resin&&coin===baseCoin?market(baseCoin).id:resolved
    if(identity===market(baseCoin).id&&(resin?target===baseInterval:target>=baseInterval))continue
    const key=JSON.stringify([identity,period])
    specs.set(key,{symbol:identity,coin,period,interval:target})
    if(specs.size>4)throw Error('Pine context limit: four external datasets')
   }
  }
  for(const v of Object.values(n))if(Array.isArray(v))v.forEach(walk);else if(v&&typeof v==='object')walk(v)
 }
 for(const stmt of body){
  const fn=member(stmt.init?.callee)
  if(stmt.type==='VariableDeclaration'&&['input.symbol','input.timeframe'].includes(fn)&&typeof stmt.init.arguments[0]?.value==='string')inputs.set(stmt.id.name,{kind:fn.slice(6),value:stmt.init.arguments[0].value})
  walk(stmt)
 }
 return [...specs.values()]
}
