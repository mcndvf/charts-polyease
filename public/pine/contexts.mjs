import {isFinancial,isScalarFinancial,isDailyScalarFinancial,financialPeriod,referenceFrameInterval,ECONOMIC_FIELDS} from '../financial-symbols.mjs'
import {normalizeFiniteSelector,expandNamedFiniteSelectors,normalizeRequestArguments,foldStaticMinuteSelectors} from './finite-selector.mjs'
import {strictSubset} from './mit-syntax.mjs'
import {splitPineImports} from './libraries.mjs'
import {market,intervals} from '../market.mjs'
const frames={'1':'1m','5':'5m','15':'15m','60':'1h','240':'4h','D':'1d','1D':'1d','W':'1w','1W':'1w'}
const derivedFrames={'2':'1m','3':'1m','10':'5m','30':'15m','120':'1h','480':'4h','720':'4h','1440':'4h'}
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
  if(!options.resin||!(/Unsupported or invalid Pine subset syntax|Invalid Pine source size/.test(e.message)||options.historicalLookahead&&e.message==='Unsupported Pine context selector'))throw e
  // Historical-only discovery may be unable to resolve a function's
  // selector parameter. The guest must still resolve and validate every
  // exact symbol/period; candidate data never substitutes for a missing feed.
  return candidateContextSpecs(source,baseCoin,baseInterval,{historicalLookahead:options.historicalLookahead===true})
 }
}
const tfLiteral=/^(?:1|5|15|30|60|240|D|1D|W|1W)$/
export function candidateContextSpecs(source,baseCoin,baseInterval,{historicalLookahead=false}={}){
 const code=String(source??'').replace(/\/\/[^\n]*/g,''),seen=new Set(),out=[]
 // Prefer periods written inside request.security(...) and input.timeframe defaults.
 // An explicitly requested lower timeframe is just as necessary as a higher
 // one. Restrict lower-period discovery to the request's actual second
 // argument (literal or named input default), not arbitrary numeric strings.
 const lower=new Set(),namedFrames=new Map()
 for(const m of code.matchAll(/^\s*(?:string\s+)?([A-Za-z_]\w*)\s*=\s*input\s*\.\s*timeframe\s*\(\s*(?:defval\s*=\s*)?["'](1|2|3|5|10|15|30|60|120|240|480|720|1440|D|1D|W|1W)["']/gm)){
  if(namedFrames.has(m[1]))namedFrames.set(m[1],null);else namedFrames.set(m[1],m[2])
 }
 const arg=/request\s*\.\s*security(?:_lower_tf)?\s*\(\s*(?:symbol\s*=\s*)?(?:syminfo\s*\.\s*tickerid|ticker\s*\.\s*(?:heikinashi|standard)\s*\(\s*syminfo\s*\.\s*tickerid\s*\)|["']{2})\s*,\s*(?:timeframe\s*=\s*)?(?:["'](1|2|3|5|10|15|30|60|120|240|480|720|1440|D|1D|W|1W)["']|([A-Za-z_]\w*))\s*,/g
 for(const m of code.matchAll(arg)){
  const tf=m[1]??namedFrames.get(m[2]);if(tf)lower.add(tf)
 }
 // Named standard-ticker bindings may hide a lower-period dependency.
 const standardNames=new Set([...code.matchAll(/^\s*([A-Za-z_]\w*)\s*=\s*ticker\s*\.\s*standard\s*\(\s*syminfo\s*\.\s*tickerid\s*\)/gm)].map(m=>m[1]))
 for(const m of code.matchAll(/request\s*\.\s*security\s*\(\s*([A-Za-z_]\w*)\s*,\s*(?:["'](1|2|3|5|10|15|30|60|120|240|480|720|1440|D|1D|W|1W)["']|([A-Za-z_]\w*))\s*,/g)){
  if(standardNames.has(m[1])){const tf=m[2]??namedFrames.get(m[3]);if(tf)lower.add(tf)}
 }
 // Candidate-only discovery of direct helper call-site timeframes.
 // The guest independently proves the helper's exact request semantics.
 if(historicalLookahead){
  const helpers=new Set()
  for(const m of code.matchAll(/^([A-Za-z_]\w*)\([^\n]*?\)\s*=>[^\n]*(?:\n[ \t]+[^\n]*)*/gm))if(/request\s*\.\s*security_lower_tf\s*\(/.test(m[0]))helpers.add(m[1])
  for(const m of code.matchAll(/\b([A-Za-z_]\w*)\s*\(\s*syminfo\s*\.\s*tickerid\s*,\s*["'](\d{1,4})["']\s*,/g))if(helpers.has(m[1]))lower.add(m[2])
 }
 const strings=[...lower,...[...code.matchAll(/request\s*\.\s*security\s*\(([^\n]*)|input\s*\.\s*timeframe\s*\(\s*(?:defval\s*=\s*)?(["'][^"']*["'])|["']([^"'\n]{1,3})["']/g)]
  .flatMap(m=>m[1]!==undefined?[...m[1].matchAll(/["']([^"'\n]{1,3})["']/g)].map(x=>x[1]):m[2]!==undefined?[m[2].slice(1,-1)]:[m[3]])]
 for(const tf of strings){
  if(!tfLiteral.test(tf)&&!(historicalLookahead&&Object.hasOwn(derivedFrames,tf)))continue
  const frame=tf==='D'?'1D':tf,period=historicalLookahead&&Object.hasOwn(derivedFrames,frame)?derivedFrames[frame]:frames[frame],interval=intervals[period]
  if(!interval||interval===baseInterval||Number(frame)*60000===baseInterval||interval<baseInterval&&!lower.has(tf)||Math.max(interval,baseInterval)%Math.min(interval,baseInterval)||seen.has(period))continue
  seen.add(period);out.push({symbol:market(baseCoin).id,coin:baseCoin,period,interval})
  if(out.length===4)break
 }
 return out
}
function exactContextSpecs(source,known,baseCoin,baseInterval,{resin=false,historicalLookahead=false}={}){
 let visits=0
 const baseFrame=baseInterval===1800000?'30':Object.keys(frames).find(tf=>intervals[frames[tf]]===baseInterval)
 const parsed=strictSubset(splitPineImports(source).code),body=resin?expandNamedFiniteSelectors(historicalLookahead?foldStaticMinuteSelectors(normalizeRequestArguments(parsed),baseFrame):normalizeRequestArguments(parsed)):parsed,inputs=new Map(),specs=new Map()
 const read=(n,kind,depth=0)=>{
  if(!n||depth>12)throw Error('Unsupported Pine context selector')
  if(kind==='symbol'&&member(n)==='syminfo.tickerid')return [null]
  if(resin&&historicalLookahead&&kind==='symbol'&&n.type==='CallExpression'&&member(n.callee)==='ticker.heikinashi'&&n.arguments.length===1&&member(n.arguments[0])==='syminfo.tickerid')return [null]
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
   if(confirmedLookahead&&!historicalLookahead){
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
    const resolved=symbol??market(baseCoin).id,derived=Object.hasOwn(derivedFrames,frame)&&resin&&historicalLookahead,period=derived?derivedFrames[frame]:isFinancial(resolved)&&['M','1M'].includes(frame)?'1M':frames[frame],coin=known.has(resolved)?resolved:[...known].find(c=>market(c).id===resolved),target=derived?Number(frame)*60000:isFinancial(coin)?referenceFrameInterval(frame):intervals[period]
    if(isScalarFinancial(coin)&&(!isDailyScalarFinancial(coin)||period!=='1d'))throw Error('Scalar economic data requires an economic request; daily reference series support D only');
    if(isFinancial(coin)&&(!financialPeriod(coin,period)||!target||resin||member(n.callee)==='request.security_lower_tf'))throw Error('Financial Pine supports standard indicator contexts only')
    if(derived&&(coin!==baseCoin||parent||frame==='720'&&(baseInterval>target||member(n.callee)!=='request.security')))throw Error('Unsupported derived period context')
    if(confirmedLookahead&&!(historicalLookahead?target>=baseInterval:target>baseInterval))throw Error('lookahead_on requires a strictly higher timeframe')
    // A supported synthetic chart period is already supplied by pineDataset.
    // It needs no native feed. Other markets still require a real native feed.
    if(resin&&coin===baseCoin&&frame==='30'&&baseInterval===1800000&&member(n.callee)==='request.security')continue
    if((!resin&&!isFinancial(coin)&&(frame==='W'||frame==='1W'))||!period||!coin||!isFinancial(coin)&&Math.max(target,baseInterval)%Math.min(target,baseInterval)||member(n.callee)==='request.security_lower_tf'&&target>=baseInterval&&!(resin&&historicalLookahead&&coin===baseCoin&&target===baseInterval&&!parent))throw Error('Pine context unavailable: '+resolved+' '+frame)
    const identity=resin&&coin===baseCoin?market(baseCoin).id:resolved
    if(identity===market(baseCoin).id&&(isFinancial(coin)?target===baseInterval:resin?target===baseInterval||derived&&baseInterval===intervals[period]:target>=baseInterval))continue
    const key=JSON.stringify([identity,period])
    specs.set(key,{symbol:identity,coin,period,interval:derived?intervals[period]:target})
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

// Statically discover the supported literal economic requests. No guessed
// aliases, remote URLs, or reconstruction of release dates.
export function economicContextFields(source){
 // Ignore documentation and string values: only an actual call needs the
 // standard economic parser (which deliberately retains its 16 KiB limit).
 const code=String(source??'').replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\/\/[^\n]*/g,x=>x.replace(/[^\n]/g,' '))
 if(!/request\s*\.\s*economic\s*\(/.test(code))return [];
 const fields=new Set(),body=strictSubset(splitPineImports(source).code);
 function visit(n){
  if(!n||typeof n!=='object')return;
  if(n.type==='CallExpression'&&member(n.callee)==='request.economic'){
   if(n.arguments.length!==2||n.arguments.some(a=>a.type!=='Literal'||typeof a.value!=='string'))throw Error('Economic requests require literal country and field with default gaps');
   const field=n.arguments.map(a=>a.value).join(':');
   if(!Object.hasOwn(ECONOMIC_FIELDS,field))throw Error('Unsupported economic field: '+field);
   fields.add(field);
  }
  for(const x of Object.values(n))if(Array.isArray(x))x.forEach(visit);else if(x&&typeof x==='object')visit(x);
 }
 body.forEach(visit);return [...fields];
}
