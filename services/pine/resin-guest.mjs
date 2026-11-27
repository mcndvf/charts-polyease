import {RETAINED_BAR_CAPACITY} from '../../public/pine/runtime-limits.mjs'
import {normalizeFiniteSelector,expandNamedFiniteSelectors,normalizeRequestArguments} from '../../public/pine/finite-selector.mjs'
import {expandDynamicInheritance} from './resin-dynamic-inherit.mjs'
// Executed only inside a fresh QuickJS guest, never in the host browser.
import {transpile,run,Context,compile,VERSION,parse} from '@nullarch/resin'
import {lowerExpression} from './resin-lower-expression.mjs'
import {observedUpdates} from '../../public/pine/observed-updates.mjs'
import {installResinTimezones,tzdataVersion} from './resin-timezones.mjs'
installResinTimezones()
// Exact prior higher-timeframe bar lookup. A forming HTF candle is not
// present in the validated feed; derive only its clock boundary, never prices.
Context.prototype.peConfirmedHtf=function(slot,field,offset,gaps){
 const cache=this.securityCache[slot],duration=({1:60000,5:300000,15:900000,30:1800000,60:3600000,240:14400000,D:86400000,'1D':86400000})[cache?.timeframe]
 if(!duration||!Number.isSafeInteger(offset)||offset<1)stop('Invalid confirmed HTF read')
 const bucket=Math.floor(this.time[this.idx]/duration)*duration
 if(gaps&&this.time[this.idx]!==bucket)return NaN
 const wanted=bucket-offset*duration,times=cache.timeOpen
 let lo=0,hi=times.length
 while(lo<hi){const m=(lo+hi)>>1;if(times[m]<wanted)lo=m+1;else hi=m}
 return times[lo]===wanted&&cache.timeClose[lo]<=this.time[this.idx]?cache[field][lo]:NaN
}
const MAX_ROWS=2000
let events=[],onceBar=-1,conditions=new Map()
// The UDT field metadata is guest-private; generated factories register it.
const drawingLimits=Object.create(null)
Object.defineProperty(globalThis,'__peDrawingLimits',{value:drawingLimits})
const chartPoints=new WeakSet()
Object.defineProperty(globalThis,'__peChartPoints',{value:chartPoints})
Context.prototype.peAssignPoint=function(p,key,value){
 if(!chartPoints.has(p)||!['time','index','price'].includes(key)||value!==null&&typeof value!=='number'||typeof value==='number'&&!Number.isNaN(value)&&(!Number.isFinite(value)||key!=='price'&&!Number.isSafeInteger(value)))stop('Invalid chart.point field assignment')
 p[key]=value
}
const intrabarFields=new WeakMap()
Object.defineProperty(globalThis,'__peIntrabarFields',{value:intrabarFields})
const udtBirth=new WeakMap()
Object.defineProperty(globalThis,'__peUdtBirth',{value:udtBirth})
Context.prototype.peTypeObject=function(object,fields){intrabarFields.set(object,new Set(fields));if(globalThis.__peCaptureUdtBirth)udtBirth.set(object,globalThis.__peCaptureUdtBirth(object));return object}

Context.prototype.peBarState=function(key,i){
 const replay=this.peReplay,u=this.peUpdate,group=replay?.groups.get(i),real=!!group
 switch(key){
  case 'isfirst':return i===0
  case 'islast':return replay?real:i===this.barCount-1
  case 'ishistory':return !real
  case 'isrealtime':return real
  case 'isnew':return !real||(i===this.idx&&u?u.first:group.length===1)
  case 'isconfirmed':return !real||(i===this.idx&&u?u.confirmed:group.at(-1).confirmed)
  case 'islastconfirmedhistory':return i===(replay?replay.first-1:this.barCount-2)
  default:stop('Unknown barstate')
 }
}
Context.prototype.peHistoricalAlert=function(kind,line,column,value,second,third){
 if(kind==='alertcondition'){
  if(typeof second!=='string'||typeof third!=='string'||second.length>120||third.length>4096)stop('Invalid alertcondition declaration')
  conditions.set(line+':'+column,{id:line+':'+column,title:second,message:third})
  if(conditions.size>128)stop('Alert condition limit')
 }

 if(this.peReplay&&(!this.peUpdate||kind==='alertcondition'&&!this.peUpdate.confirmed||kind==='alert'&&second==='freq_once_per_bar_close'&&!this.peUpdate.confirmed))return
 if(kind==='alertcondition'){if(value!==true&&!(typeof value==='number'&&Number.isFinite(value)&&value!==0))return; if(typeof second!=='string'||typeof third!=='string')stop('Invalid alertcondition text')}
 else {if(typeof value!=='string'||!['freq_all','freq_once_per_bar','freq_once_per_bar_close'].includes(second))stop('Invalid alert message or frequency');if(second==='freq_once_per_bar'){if(onceBar===this.idx)return;onceBar=this.idx}}
 if(events.length>=4096)stop('Historical alert event limit')
 const message=kind==='alert'?value:third,title=kind==='alertcondition'?second:null
 if(message.length>4096||title!==null&&title.length>120)stop('Historical alert text limit')
 events.push({kind,line,column,bar:this.idx,timestamp:this.time[this.idx],message,title,frequency:kind==='alert'?second:null,...(this.peUpdate?{observedAt:this.peUpdate.observedAt}:{} )})
}
const dataOf=rows=>Object.fromEntries(['open','high','low','close','volume','time'].map(k=>[k,rows.map(r=>k==='time'?r.openTime:r[k])]))
const stop=x=>{throw Error(x)}
const number=x=>typeof x==='number'&&Number.isFinite(x)?x:null
const text=(x,n=120)=>typeof x==='string'?x.slice(0,n):null
function trade(t,closed){
 const a={entry_id:text(t.entryId),entry_time:number(t.entryTime),entry_price:number(t.entryPrice),size:number(t.size),commission:number(t.commission)}
 if(closed)Object.assign(a,{exit_id:text(t.exitId),exit_time:number(t.exitTime),exit_price:number(t.exitPrice),profit:number(t.profit)})
 return a
}
function execute(input){
 let source=input.source
 const {rows,timeframe,tickSize,symbol,libraries=[],contexts=[],updates,now}=input
 if(typeof source!=='string'||source.length>65536||!Array.isArray(rows)||!rows.length||rows.length>MAX_ROWS)stop('Invalid historical source or data size')
 const sources=[source,...libraries.map(p=>p.source)]
 // No implicit vendor feed or timezone fallback. IANA data is pinned in the guest.
 // A caller-declared, validated base-symbol price grid can supply these three
 // properties. Never guess a grid, lot size, point value, or external context grid.
 if(sources.some(s=>/\bsyminfo\s*\.\s*(?:mincontract|pointvalue)\b/.test(s)))stop('Unsupported Resin lot or point-value builtins')
 if(sources.some(s=>/\bsyminfo\s*\.\s*(?:mintick|pricescale|minmove)\b/.test(s))){
  if(updates!==undefined||contexts.length)stop('Unsupported Resin price grid in observed or external contexts')
  if(tickSize===undefined)stop('Explicit tickSize required for Resin symbol price grid')
 }
 const canonical=/^HYPERLIQUID:PERP:(.+):USD:TRADE$/.exec(symbol)
 // Keep Binance spot/perpetual namespaces distinct; never resolve one to the
 // other or to a Hyperliquid ticker. The full canonical dataset ID is retained
 // for feed binding, while Resin exposes the venue/type prefix and real ticker.
 const symbolInfo=id=>{
  const bn=/^BINANCE:(SPOT|PERP):([\p{L}\p{N}]{2,30}):TRADE$/u.exec(id)
  if(bn)return {prefix:'BINANCE_'+bn[1],ticker:bn[2]}
  const hl=/^HYPERLIQUID:PERP:(.+):USD:TRADE$/.exec(id),parts=(hl?hl[1]:id).split(':')
  if(parts.length>2)stop('Unsupported Resin symbol identity')
  return {prefix:parts.length>1?parts[0]:hl?'HYPERLIQUID':'',ticker:parts.at(-1)}
 }
 const opts={chartTf:timeframe,strict:true,libraries:Object.fromEntries(libraries.map(p=>[p.id,p.source])),syminfo:{timezone:'UTC+0',type:'crypto',...symbolInfo(symbol)}}
 // Do not invent a tradable tick grid for a script using price-sensitive broker options.
 if(tickSize!==undefined){const scale=1/tickSize;if(!Number.isSafeInteger(scale)||scale<1)stop('Resin candidate requires a reciprocal-integer tick grid');opts.syminfo.mintick=tickSize;opts.syminfo.minmove=1;opts.syminfo.pricescale=scale}
 const frames={'1':60000,'5':300000,'15':900000,'30':1800000,'60':3600000,'240':14400000,'D':86400000,'1D':86400000},baseInterval=frames[timeframe],chartKey=opts.syminfo.prefix?opts.syminfo.prefix+':'+opts.syminfo.ticker:opts.syminfo.ticker
 const replay=updates===undefined?undefined:observedUpdates(updates,rows,baseInterval,now)
 const normalize=tf=>tf==='D'?'1D':tf
 const member=n=>n?.kind==='DotAccess'&&n.obj?.kind==='Identifier'?n.obj.name+'.'+n.attr:null
 const requested=new Set(),lowerRequested=new Map(),defaults=new Map(),reassigned=new Set()
 let wantsMagnifier=false,orderFillRecalc=false,netOrder=false
 const selectorReplacements=[];let scanningMain=true
 const inputDefault=n=>n?.kind==='CallExpr'&&['input.symbol','input.timeframe'].includes(member(n.callee))?(n.args[0]??n.kwargs.find(k=>k.name==='defval')?.value):null
 // "" is TradingView's "chart symbol/timeframe"; timeframe.period is the chart timeframe.
 const staticString=(n,kind)=>{const v=staticValue(n);return v===''?(kind==='timeframe'?timeframe:chartKey):v}
 // Expressions that name the chart's own symbol or timeframe.
 const kwArg=(call,i,name)=>call.kwargs.find(k=>k.name===name)?.value??call.args[i]
 const chartValue=n=>{
  const m=member(n)
  if(m==='syminfo.tickerid')return chartKey
  if(m==='timeframe.period')return timeframe
  if(n?.kind==='CallExpr'){
   const f=member(n.callee)
   if(f==='ticker.standard'&&n.args.length+n.kwargs.length===1&&chartValue(kwArg(n,0,'symbol'))===chartKey)return chartKey
   if(f==='ticker.new'&&n.args.length+n.kwargs.length===2&&member(kwArg(n,0,'prefix'))==='syminfo.prefix'&&member(kwArg(n,1,'ticker'))==='syminfo.ticker')return chartKey
  }
 }
 const staticValue=n=>n?.kind==='StringLiteral'?n.value:chartValue(n)!==undefined?chartValue(n):n?.kind==='Identifier'&&!reassigned.has(n.name)?(defaults.get(n.name)?.line<n.line?defaults.get(n.name).value:undefined):inputDefault(n)?.value
 const primitive='(?:int|float|bool|string|color)',builtInValue='(?:int|float|bool|string|color|chart\\.point)',intrabarType=new RegExp('^(?:'+builtInValue+'|(?:array|matrix)<'+builtInValue+'>|map<'+primitive+', *'+builtInValue+'>)$')
 // Use the same AST transformation in validation and compilation. Preserve
 // dynamic-request and pure-condition gates before expanding branch selectors.
 // Only AST nodes produced by the finite-domain transformer carry this flag.
 const selectorCondition=n=>{if(n?.peFiniteBinding===true&&n.kind==='BinOp'&&n.op==='=='&&n.left?.kind==='Identifier'&&n.right?.kind==='StringLiteral')return;lowerExpression(n)}
 const asts=sources.map((s,i)=>expandDynamicInheritance(parse(s),n=>{
  if(i!==0||!/^\s*\/\/@version\s*=\s*6\b/m.test(source)||/dynamic_requests\s*=\s*false/.test(source))stop('Dynamic inheritance requires v6 dynamic requests')
  const check=x=>{if(x.kind==='TernaryOp'){selectorCondition(x.condition);check(x.trueExpr);check(x.falseExpr)}}
  n.args.slice(0,2).forEach(check)
  const pure=x=>{
   if(!x||typeof x!=='object')return x
   if(x.kind==='CallExpr'&&member(x.callee)==='request.security'){lowerExpression(pure(x.args[2]));return {kind:'NumberLiteral',value:0}}
   if(Array.isArray(x))return x.map(pure)
   return Object.fromEntries(Object.entries(x).map(([k,v])=>[k,pure(v)]))
  }
  lowerExpression(pure(n.args[2]))
 },normalizeFiniteSelector,expandNamedFiniteSelectors,normalizeRequestArguments,[chartKey,timeframe]))
 const typeDecls=asts.flatMap(a=>a.body.filter(n=>n.kind==='TypeDecl'))
 const supportedUDTs=new Set(typeDecls.map(n=>n.name))
 // Greatest fixed point: ordinary recursive fields may form cycles, but
 // every reachable declared type must remain in the supported subset.
 for(let pass=0;pass<=typeDecls.length;pass++){
  let changed=false
  for(const n of typeDecls)if(supportedUDTs.has(n.name)&&!n.fields.every(f=>intrabarType.test(f.typeHint)||!f.intrabar&&supportedUDTs.has(f.typeHint))){supportedUDTs.delete(n.name);changed=true}
  if(!changed)break
 }

 Object.assign(drawingLimits,{line:50,box:50,label:50,polyline:50})
 const declaration=asts[0].body.find(n=>n.kind==='ExprStmt'&&['indicator','strategy'].includes(n.expr?.callee?.name))?.expr
 for(const k of declaration?.kwargs??[]){
  const kind=({max_lines_count:'line',max_boxes_count:'box',max_labels_count:'label',max_polylines_count:'polyline'})[k.name]
  if(kind){const v=k.value;if(v.kind!=='NumberLiteral'||!Number.isInteger(v.value)||v.value<1||v.value>(kind==='polyline'?100:500))stop('Invalid explicit drawing limit');drawingLimits[kind]=v.value}
 }


 for(const stmt of asts[0].body){
  if(!['Assignment','VarDecl'].includes(stmt.kind))continue
  const v=inputDefault(stmt.value),chart=chartValue(stmt.value)
  if(v?.kind==='StringLiteral')defaults.set(stmt.name,{value:v.value,line:stmt.line})
  else if(chart!==undefined)defaults.set(stmt.name,{value:chart,line:stmt.line})
 }
 function mutations(n){if(!n||typeof n!=='object')return;if(n.kind==='Assignment'&&n.operator===':='||['VarDecl','Assignment'].includes(n.kind)&&defaults.has(n.name)&&!asts[0].body.includes(n)||['FuncDecl','MethodDecl'].includes(n.kind)) {if(n.name)reassigned.add(n.name);if(['FuncDecl','MethodDecl'].includes(n.kind))for(const p of n.params??[])if(defaults.has(p.name))reassigned.add(p.name)};for(const v of Object.values(n))if(Array.isArray(v))v.forEach(mutations);else if(v&&typeof v==='object')mutations(v)}
 asts.forEach(mutations)
 for(const key of defaults.keys())if(asts[0].body.filter(n=>['VarDecl','Assignment'].includes(n.kind)&&n.name===key).length!==1)reassigned.add(key)
 // Inspect real Pine ASTs, not substrings. Refuse selectors whose exact
 // dataset cannot be established; upstream otherwise silently reads the chart.
 // Call sites of main-script functions, each with its enclosing function, so a
 // selector passed in as a parameter resolves when every call passes the same
 // static value. A function that is never called reads the chart.
 const functions=new Map(asts[0].body.filter(x=>x.kind==='FuncDecl').map(f=>[f.name,f])),callSites=new Map()
 ;(function index(n,owner=null){if(!n||typeof n!=='object')return;if(n.kind==='FuncDecl')owner=n;if(n.kind==='CallExpr'&&n.callee?.kind==='Identifier'&&functions.has(n.callee.name)){const list=callSites.get(n.callee.name)??[];list.push({call:n,owner});callSites.set(n.callee.name,list)}for(const v of Object.values(n))if(Array.isArray(v))v.forEach(x=>index(x,owner));else if(v&&typeof v==='object')index(v,owner)})(asts[0])
 // The certified prior-field read must never reinterpret a shadowed OHLCV
 // variable as an exchange candle field.
 const shadowedFields=new Set()
 ;(function fields(n){if(!n||typeof n!=='object')return;if(['Assignment','VarDecl','FuncDecl','MethodDecl','ForStmt'].includes(n.kind)&&n.name)shadowedFields.add(n.name);if(n.kind==='TupleDestructure')for(const name of n.names??[])shadowedFields.add(name);for(const v of Object.values(n))if(Array.isArray(v))v.forEach(fields);else if(v&&typeof v==='object')fields(v)})(asts[0])
 const ownerStack=[]
 // Booleans fixed by literals or input defaults (selectors already use input
 // defaults), so a ternary selector with such a condition is not dynamic.
 const boolLiteral=n=>['BoolLiteral','BooleanLiteral'].includes(n?.kind)?n.value:undefined
 const boolInput=n=>n?.kind==='CallExpr'&&(member(n.callee)==='input.bool'||n.callee?.kind==='Identifier'&&n.callee.name==='input')?boolLiteral(n.kwargs.find(k=>k.name==='defval')?.value??n.args[0]):undefined
 const boolDefaults=new Map()
 for(const stmt of asts[0].body)if(['Assignment','VarDecl'].includes(stmt.kind)){const v=boolLiteral(stmt.value)??boolInput(stmt.value);if(v!==undefined&&asts[0].body.filter(x=>['VarDecl','Assignment'].includes(x.kind)&&x.name===stmt.name).length===1)boolDefaults.set(stmt.name,v)}
 const staticBool=(n,owner,depth=0)=>{
  if(depth>4||!n)return
  const lit=boolLiteral(n);if(lit!==undefined)return lit
  if(n.kind==='UnaryOp'&&n.op==='not'){const v=staticBool(n.operand,owner,depth+1);return v===undefined?undefined:!v}
  if(n.kind!=='Identifier')return
  const fn=owner?.params.some(p=>p.name===n.name)?owner:null
  if(!fn)return reassigned.has(n.name)?undefined:boolDefaults.get(n.name)
  const i=fn.params.findIndex(p=>p.name===n.name),sites=callSites.get(fn.name)??[],values=new Set()
  for(const {call,owner:o} of sites){const v=staticBool(call.kwargs.find(k=>k.name===n.name)?.value??call.args[i]??fn.params[i].default,o,depth+1);if(v===undefined)return;values.add(v)}
  return values.size===1?[...values][0]:undefined
 }
 // Source text of one call argument starting at a node (ends at the next
 // top-level comma or closing bracket on that line).
 const srcLines=source.replace(/\r\n?/g,'\n').split('\n')
 const argText=n=>{const l=srcLines[n.line-1]??'';let d=0,q=null;for(let i=n.col-1;i<l.length;i++){const c=l[i];if(q){if(c==='\\')i++;else if(c===q)q=null;continue}if(c==='"'||c==="'")q=c;else if('([{'.includes(c))d++;else if(')]}'.includes(c)){if(!d)return l.slice(n.col-1,i).trimEnd();d--}else if(c===','&&!d)return l.slice(n.col-1,i).trimEnd()}}
 const resolveSelector=(node,kind)=>{const owner=ownerStack.at(-1);return node.kind==='Identifier'&&scanningMain&&owner?.params.some(p=>p.name===node.name)?paramValue(owner,node.name,kind):staticString(node,kind)}
 const foldSelector=(node,kind)=>{
  if(node?.kind!=='TernaryOp'||!scanningMain)return node
  const c=staticBool(node.condition,ownerStack.at(-1));if(c===undefined)return node
  const branch=c?node.trueExpr:node.falseExpr,value=resolveSelector(branch,kind),text=argText(node.condition)
  if(!value||!text||!/\?[^:]*:/.test(text))return node
  selectorReplacements.push({line:node.condition.line,col:node.condition.col,name:text,value})
  return {kind:'StringLiteral',value,line:node.condition.line,col:node.condition.col}
 }
 const paramValue=(fn,name,kind,depth=0)=>{
  if(depth>4)return
  const params=fn.params,i=params.findIndex(p=>p.name===name),sites=callSites.get(fn.name)??[]
  if(i<0)return
  if(!sites.length)return kind==='timeframe'?timeframe:chartKey
  const values=new Set()
  for(const {call,owner} of sites){
   const arg=call.kwargs.find(k=>k.name===name)?.value??call.args[i]??params[i].default
   let v
   if(arg?.kind==='Identifier'&&owner?.params.some(p=>p.name===arg.name))v=paramValue(owner,arg.name,kind,depth+1)
   else if(arg)v=staticString(arg,kind)
   if(!v)return
   values.add(v)
  }
  return values.size===1?[...values][0]:undefined
 }
 function walk(n){
  if(!n||typeof n!=='object')return
  if(n.kind==='FuncDecl'&&functions.get(n.name)===n){ownerStack.push(n);try{for(const v of Object.values(n))if(Array.isArray(v))v.forEach(walk);else if(v&&typeof v==='object')walk(v)}finally{ownerStack.pop()}return}
  if(replay&&n.kind==='TypeField'&&n.intrabar&&!intrabarType.test(n.typeHint))stop('Observed replay supports primitive or primitive-collection varip UDT fields only')
  if(replay&&n.kind==='VarDecl'&&n.intrabar&&n.typeHint&&!intrabarType.test(n.typeHint)&&!supportedUDTs.has(n.typeHint))stop('Observed replay supports scalar, primitive collection or known primitive-field UDT varip only')
  const fn=member(n.callee)
  if(n.kind==='CallExpr'&&fn==='polyline.new'&&n.kwargs.some(k=>!['points','curved','closed','xloc','line_color','fill_color','line_style','line_width'].includes(k.name)))stop('Unsupported polyline option')

  if(n.kind==='CallExpr'&&n.callee?.kind==='Identifier'&&n.callee.name==='strategy'){
   for(const k of n.kwargs){if(k.name==='use_bar_magnifier'||k.name==='calc_on_order_fills'||k.name==='calc_on_every_tick'){
    if(k.value.kind!=='BoolLiteral'&&k.value.kind!=='BooleanLiteral')stop('Explicit boolean strategy execution option required')
    if(k.name==='use_bar_magnifier')wantsMagnifier=k.value.value===true
    if(k.name==='calc_on_order_fills')orderFillRecalc=k.value.value===true
    if(k.name==='calc_on_every_tick'&&k.value.value===true)stop('Historical data cannot simulate real every-tick strategy')
   }}
  }
  if(n.kind==='CallExpr'&&fn==='strategy.order')netOrder=true
  if(n.kind==='CallExpr'&&fn?.startsWith('request.')){
   if(!['request.security','request.security_lower_tf'].includes(fn)||n.args.length!==3||n.kwargs.some(k=>!(k.name==='gaps'&&['barmerge.gaps_on','barmerge.gaps_off'].includes(member(k.value))||k.name==='lookahead'&&['barmerge.lookahead_off','barmerge.lookahead_on'].includes(member(k.value))))||new Set(n.kwargs.map(k=>k.name)).size!==n.kwargs.length)stop('Resin context requires static request.security and confirmed lookahead-off options')
   const confirmedLookahead=n.kwargs.some(k=>k.name==='lookahead'&&member(k.value)==='barmerge.lookahead_on')
   if(confirmedLookahead){
    const e=n.args[2]
    if(fn!=='request.security'||!scanningMain||ownerStack.length||e.kind!=='IndexAccess'||e.obj?.kind!=='Identifier'||!['open','high','low','close','volume'].includes(e.obj.name)||shadowedFields.has(e.obj.name)||e.index?.kind!=='NumberLiteral'||!Number.isSafeInteger(e.index.value)||e.index.value<1||e.index.value>2000)stop('lookahead_on requires an explicit prior HTF OHLCV field, e.g. close[1]')
   }
   n.args[0]=foldSelector(n.args[0],'symbol');n.args[1]=foldSelector(n.args[1],'timeframe')
   const [s,t]=n.args,isLower=fn==='request.security_lower_tf'
   const choices=(node,kind,depth=0)=>{
    if(depth>6)stop('Request selector complexity limit')
    if(node.kind==='TernaryOp'){
     if(!/^\s*\/\/@version\s*=\s*6\b/m.test(source)||/dynamic_requests\s*=\s*false/.test(source))stop('Dynamic selectors require v6 dynamic requests')
     return [...new Set([...choices(node.trueExpr,kind,depth+1),...choices(node.falseExpr,kind,depth+1)])]
    }
    const value=resolveSelector(node,kind)
    if(!value)stop('Resin context requires explicit static symbol and aligned timeframe')
    if(node.kind==='Identifier'){if(!scanningMain)stop('Library selectors must be literal');selectorReplacements.push({line:node.line,col:node.col,name:node.name,value})}
    else if(node.kind==='CallExpr')stop('Declare request input defaults as named variables')
    return [value]
   }
   if(!isLower&&[s,t].some(x=>x.kind==='TernaryOp')){
    // Validate pure numeric expressions, treating separately validated
    // nested security calls as scalar leaves of the outer expression.
    const pure=n=>{
     if(!n||typeof n!=='object')return n
     if(n.kind==='CallExpr'&&member(n.callee)==='request.security'){lowerExpression(pure(n.args[2]));return {kind:'NumberLiteral',value:0}}
     if(Array.isArray(n))return n.map(pure)
     return Object.fromEntries(Object.entries(n).map(([k,v])=>[k,pure(v)]))
    }
    lowerExpression(pure(n.args[2]))
   }
   const fields=isLower?(n.args[2].kind==='TupleExpr'?n.args[2].elements:[n.args[2]]):[]
   if(isLower&&(n.kwargs.length||fields.length>8))stop('Unsupported lower request options')
   const expressions=fields.map(lowerExpression)
   for(const sym of choices(s,'symbol'))for(const tf of choices(t,'timeframe')){
    if(!Object.hasOwn(frames,tf)||Math.max(baseInterval,frames[tf])%Math.min(baseInterval,frames[tf])||isLower&&frames[tf]>=baseInterval)stop('Unaligned request timeframe')
    if(confirmedLookahead&&frames[tf]<=baseInterval)stop('lookahead_on requires a strictly higher timeframe')
    const key=JSON.stringify([sym,normalize(tf)])
    if(isLower){const values=lowerRequested.get(key)??new Set();expressions.forEach(x=>values.add(x));lowerRequested.set(key,values);if(lowerRequested.size>4)stop('Lower context limit')}
    else requested.add(key)
   }
  }
  for(const v of Object.values(n))if(Array.isArray(v))v.forEach(walk);else if(v&&typeof v==='object')walk(v)
 }
 asts.forEach((a,i)=>{scanningMain=i===0;walk(a)})
 // Nested requests have a different clock and symbol identity from the chart.
 // Certify explicit finite nested requests on their actual consumer clock.
 // Inherited selectors were resolved earlier on the enclosing context.
 const descendingPairs=[]
 const nestedRequest=n=>n?.kind==='CallExpr'&&['request.security','request.security_lower_tf'].includes(member(n.callee))
 function checkNested(n,parents=[]){
  if(!n||typeof n!=='object')return
  if(nestedRequest(n)){
   if((parents.length||n.args[2]?.kind!=='IndexAccess')&&n.kwargs.some(k=>k.name==='lookahead'&&member(k.value)==='barmerge.lookahead_on'))stop('Nested lookahead_on is unsupported')
   if(parents.length){
    const chain=[...parents,n]
    if(chain.length>4||chain.some(r=>member(r.callee)!=='request.security'))stop('Nested context requires security selectors')
    const leaves=(n,depth=0)=>{
     if(depth>6)stop('Nested selector complexity limit')
     if(n.kind==='StringLiteral'&&n.value)return [n.value]
     if(n.kind==='TernaryOp'){selectorCondition(n.condition);return [...new Set([...leaves(n.trueExpr,depth+1),...leaves(n.falseExpr,depth+1)])]}
     stop('Nested context requires finite explicit security selectors')
    }
    const version=Number(/\/\/@version\s*=\s*([56])/.exec(source)?.[1]??6)
    const dynamic=declaration?.kwargs?.find(k=>k.name==='dynamic_requests')?.value
    if(dynamic?.value===false||version===5&&dynamic?.value!==true)stop('Nested context requires dynamic requests')
    let prior=[[chartKey,timeframe]]
    for(const [i,r] of chain.entries()){
     const next=leaves(r.args[0]).flatMap(sym=>leaves(r.args[1]).map(tf=>[sym,tf]))
     if(next.length>4)stop('Nested context limit')
     for(const outer of prior)for(const inner of next){
      const interval=frames[outer[1]],target=frames[inner[1]]
      if(!target||Math.max(target,interval)%Math.min(target,interval))stop('Nested context requires aligned timeframes')
      if(i&&target<interval)descendingPairs.push({outer,inner})
     }
     prior=next
    }
   }
   n.args.forEach((v,i)=>checkNested(v,i===2?[...parents,n]:parents))
   return
  }
  for(const v of Object.values(n))if(Array.isArray(v))v.forEach(x=>checkNested(x,parents));else if(v&&typeof v==='object')checkNested(v,parents)
 }
 asts.forEach(a=>checkNested(a))

 const lines=source.replace(/\r\n?/g,'\n').split('\n')
 // Fold only validated immutable input references at the parsed call sites.
 for(const r of [...new Map(selectorReplacements.map(r=>[r.line+':'+r.col,r])).values()].sort((a,b)=>b.line-a.line||b.col-a.col)){const i=r.line-1,j=r.col-1,l=lines[i];if(l?.slice(j,j+r.name.length)!==r.name)stop('Static selector location mismatch');lines[i]=l.slice(0,j)+JSON.stringify(r.value)+l.slice(j+r.name.length)}
 const result=transpile(lines.join('\n'),opts)
 if(!result.ok)stop(result.errors.join('; ').slice(0,500))
 // Use the actual compiled options to detect positional or constant aliases;
 // only the explicit literal combination is admitted to the tested branch.
 if(result.isStrategy&&result.code.includes('$.strategy.useBarMagnifier = true;')&&result.code.includes('$.strategy.calcOnOrderFills = true;')&&!(wantsMagnifier&&orderFillRecalc))stop('Declare combined magnifier options explicitly')

 if(replay&&(result.isStrategy||requested.size||lowerRequested.size||contexts.length))stop('Observed replay currently supports indicators without external requests only')
 if(replay&&updates.length*result.plotTitles.length>32768)stop('Observed plot trace exceeds limit')
 const alertWarnings=result.warnings.filter(w=>w.kind==='noop'&&['alert','alertcondition'].includes(w.name))
 const security=Object.create(null)
 for(let i=0;i<result.securityTfs.length;i++){
  const tf=result.securityTfs[i],sym=result.securitySymbols[i],target=frames[tf]
  if(!sym||!target||!requested.has(JSON.stringify([sym,normalize(tf)])))stop('Resin context not statically resolved')
  const actual=sym===chartKey||canonical&&sym===canonical[1]?symbol:sym
  let feedRows,feedTimeframe
  if(actual===symbol&&target===baseInterval){feedRows=rows;feedTimeframe=timeframe}
  else {
   const matching=contexts.filter(c=>c.symbol===actual&&c.interval===target)
   if(matching.length!==1)stop('Missing exact observed context: '+actual+' '+tf)
   feedRows=matching[0].candles;feedTimeframe=matching[0].identity.timeframe
  }
  if(feedRows.some(r=>r.openTime%target))stop('Unaligned context bars')
  security[sym+':'+tf]={...dataOf(feedRows),timeframe:feedTimeframe,syminfo:{timezone:'UTC+0',type:'crypto'}}
 }
 // For descending nested requests, only certify complete intrabar
 // coverage. Otherwise the upstream last-confirmed lookup can carry an
 // earlier outer bar's value into an empty period.
 const feedFor=([sym,tf])=>{
  const actual=sym===chartKey||canonical&&sym===canonical[1]?symbol:sym
  return actual===symbol&&frames[tf]===baseInterval?rows:contexts.find(c=>c.symbol===actual&&c.interval===frames[tf])?.candles
 }
 for(const p of descendingPairs){
  const outer=feedFor(p.outer),inner=feedFor(p.inner),step=frames[p.inner[1]],duration=frames[p.outer[1]]
  if(!outer||!inner)stop('Missing descending nested context')
  const available=new Set(inner.map(r=>r.openTime))
  for(const r of outer)for(let t=r.openTime;t<r.openTime+duration;t+=step)if(!available.has(t))stop('Descending nested context requires complete intrabar coverage')
 }
 if(lowerRequested.size&&rows.some(r=>r.openTime%baseInterval))stop('Unaligned lower request base bars')
 const lowerFeeds=Object.create(null)
 for(const [key,expressions] of lowerRequested){
  const [sym,tf]=JSON.parse(key),actual=sym===chartKey||canonical&&sym===canonical[1]?symbol:sym,c=contexts.find(c=>c.symbol===actual&&c.interval===frames[tf])
  if(!c||c.candles.some(r=>r.openTime%c.interval))stop('Missing exact lower context: '+actual+' '+tf)
  if(expressions.size>16)stop('Lower expression limit')
  const fields=[...expressions],targetInfo=symbolInfo(actual)
  const subSource='//@version=6\nindicator("Lower context")\n'+fields.map(f=>'plot('+f+')').join('\n')
  const sub=transpile(subSource,{chartTf:tf,strict:true,syminfo:{timezone:'UTC+0',type:'crypto',...targetInfo}})
  if(!sub.ok||sub.warnings.length)stop('Unsupported lower expression compilation')
  const values=run(sub,dataOf(c.candles),{limits:{maxStepsPerBar:20000,maxCollectionLength:4096,deadlineMs:Date.now()+3000}})
  if(values.warnings.length||values.plots.length!==fields.length)stop('Unsupported lower expression result: '+values.warnings.join('; ')+' plots '+values.plots.length+'/'+fields.length)
  const groups=new Map()
  for(const [i,r] of c.candles.entries()){
   const t=Math.floor(r.openTime/baseInterval)*baseInterval,g=groups.get(t)??fields.map(()=>[])
   fields.forEach((_,j)=>g[j].push(values.plots[j].values[i]));groups.set(t,g)
  }
  lowerFeeds[key]={groups,fields}
 }
 Context.prototype.peLower=function(sym,tf,field){
  const key=JSON.stringify([sym,normalize(tf)]),g=lowerFeeds[key],expression=lowerExpression(field)
  if(!g||!g.fields.includes(expression))stop('Unresolved lower timeframe request')
  return (g.groups.get(this.time[this.idx])?.[g.fields.indexOf(expression)]??[]).slice()
 }
 const remaining=result.warnings.filter(w=>!alertWarnings.includes(w)&&!(w.kind==='noop'&&['polyline.new','polyline.delete','linefill.new','linefill.delete','linefill.set_color','linefill.get_line1','linefill.get_line2'].includes(w.name))&&!(w.name==='request.security'&&w.kind==='approximated'&&result.securityTfs.length>0)&&!(w.name==='request.security_lower_tf'&&w.kind==='approximated'&&lowerRequested.size>0))
 if(lowerRequested.size&&requested.size){
  const containsRequest=n=>!!n&&typeof n==='object'&&(n.kind==='CallExpr'&&member(n.callee)?.startsWith('request.')||Object.values(n).some(v=>Array.isArray(v)?v.some(containsRequest):containsRequest(v)))
  function checkIndependent(n){
   if(!n||typeof n!=='object')return
   if(['FuncDecl','MethodDecl'].includes(n.kind)&&containsRequest(n)||n.kind==='CallExpr'&&member(n.callee)?.startsWith('request.')&&n.args.some(containsRequest))stop('Mixed contexts require independent requests outside functions')
   if(n.kind==='CallExpr'&&member(n.callee)==='request.security')lowerExpression(n.args[2])
   for(const v of Object.values(n))if(Array.isArray(v))v.forEach(checkIndependent);else if(v&&typeof v==='object')checkIndependent(v)
  }
  asts.forEach(checkIndependent)
 }
 if(requested.size&&!result.securityTfs.length)stop('Unresolved request context')
 if(result.isStrategy&&alertWarnings.length)stop('Strategy alert replay not supported')
 if(remaining.length)stop('Resin semantic warnings: '+remaining.map(w=>w.kind+': '+w.message).join('; ').slice(0,420))
 if(result.isStrategy&&tickSize===undefined)stop('Explicit tickSize required for Resin historical strategies')
 // Use only complete, matching lower bars. Never fall back to chart OHLC
 // for missing magnifier intervals. A feed must reconcile all five channels.
 let magnifier
 if(wantsMagnifier){
  if(orderFillRecalc){
   // Certified subset: market or stop entry/market close and fixed bracket exits. Reject
   // unverified order types, risk callbacks, external or intrabar-volume use.
   if(libraries.length||requested.size||lowerRequested.size)stop('Magnified fill recalculation requires a self-contained strategy')
   const fullName=n=>n?.kind==='Identifier'?n.name:n?.kind==='DotAccess'?fullName(n.obj)+'.'+n.attr:''
   function checkCombined(n){
    if(!n||typeof n!=='object')return
    const fn=fullName(n.callee),name=fullName(n)
    if(name==='volume'||['ta.vwap','ta.vwma','ta.obv','ta.mfi','ta.pvt','ta.accdist','ta.nvi','ta.pvi','ta.wad','ta.wvad','ta.iii'].includes(name))stop('Magnified fill recalculation has no exact intrabar volume')
    if(n.kind==='CallExpr'&&fn?.startsWith('strategy.')){
     if(!['strategy.entry','strategy.close','strategy.close_all','strategy.exit','strategy.cancel','strategy.cancel_all'].includes(fn))stop('Unsupported magnified fill-recalculation order')
     if(fn==='strategy.entry'&&(n.args.length>3||n.kwargs.some(k=>!['id','direction','qty','comment','stop','limit'].includes(k.name))))stop('Unsupported magnified fill-recalculation entry options')
     if(fn==='strategy.entry'&&n.kwargs.some(k=>k.name==='limit')&&n.kwargs.some(k=>k.name==='stop'))stop('Combined magnifier stop-limit entry unverified')
     if(fn==='strategy.exit'&&(n.args.length>2||n.kwargs.some(k=>!['id','from_entry','qty','qty_percent','stop','limit','profit','loss','comment'].includes(k.name))))stop('Magnified fill recalculation supports fixed bracket exits only')
     if(n.kwargs.some(k=>k.name==='immediately'))stop('Immediate close with magnified recalculation is unverified')
    }
    if(n.kind==='CallExpr'&&n.callee?.name==='strategy'&&(n.args.length>1||n.kwargs.some(k=>k.name==='process_orders_on_close'&&k.value.value!==false)))stop('Close processing with magnified recalculation is unverified')
    if(n.intrabar&&(!n.typeHint||!/^(int|float|bool|string|color)$/.test(n.typeHint)))stop('Magnified recalculation supports scalar varip only')
    for(const v of Object.values(n))if(Array.isArray(v))v.forEach(checkCombined);else if(v&&typeof v==='object')checkCombined(v)
   }
   asts.forEach(checkCombined)
  }
  const matches=contexts.filter(c=>c.symbol===symbol&&c.interval<baseInterval&&baseInterval%c.interval===0)
  if(matches.length!==1)stop('Bar magnifier requires exactly one lower same-symbol dataset')
  const c=matches[0],n=baseInterval/c.interval,byTime=new Map(c.candles.map(r=>[r.openTime,r]))
  const bars=[]
  const near=(a,b)=>Math.abs(a-b)<=1e-8*Math.max(1,Math.abs(a),Math.abs(b))
  for(const r of rows){
   const sub=Array.from({length:n},(_,i)=>byTime.get(r.openTime+i*c.interval))
   if(sub.some(x=>!x)||!near(sub[0].open,r.open)||!near(sub.at(-1).close,r.close)||!near(Math.max(...sub.map(x=>x.high)),r.high)||!near(Math.min(...sub.map(x=>x.low)),r.low)||!near(sub.reduce((a,x)=>a+x.volume,0),r.volume))stop('Magnifier OHLCV mismatch or incomplete coverage')
   bars.push(...sub)
  }
  magnifier=dataOf(bars)
 }
 const limits={maxStepsPerBar:20000,maxCollectionLength:4096,deadlineMs:Date.now()+3500},data=dataOf(rows)
 if(result.varSlots.length>1024||result.plotTitles.length>64)stop('Resin output complexity limit')
 events=[];onceBar=-1;conditions=new Map()
 if(input.stream===true){
  if(!replay||result.isStrategy||alertWarnings.length||contexts.length||libraries.length||requested.size||lowerRequested.size||/\b(?:last_bar_index|last_bar_time|timenow|session\.islastbar|chart\.(?:left_visible_bar_time|right_visible_bar_time))\b/.test(source))stop('Incremental candidate requires self-contained observed indicator without alerts or final-dataset-dependent values')
  if(input.capacity!==RETAINED_BAR_CAPACITY)stop('Invalid incremental capacity')
  const stream=globalThis.__peStartStream(result,data,{limits,security},replay,input.capacity)
  globalThis.__peStreamPush=u=>JSON.stringify(stream.apply(u))
  globalThis.__peStreamSnapshot=()=>JSON.stringify(stream.snapshot())

  return JSON.stringify({mode:'incremental_observed_candidate',initial:stream.initial,compilations:1})
 }
 const out=run(result,data,{limits,security,...(magnifier?{magnifier}:{}),...(replay?{peUpdates:replay}:{})})
 if(out.warnings.length)stop('Resin data warnings: '+out.warnings.join('; ').slice(0,420))
 const viz=out.viz,plots=out.plots.map((p,i)=>({title:text(p.title)??'Plot '+(i+1),points:p.values.map((value,j)=>({timestamp:rows[j].openTime,value:number(value)}))}))
 const response={version:Number(/\/\/@version\s*=\s*([56])/.exec(source)?.[1]??6),engine:'Resin '+VERSION+' (QuickJS historical candidate)',compatibility:'resin_historical_execution_only',externalParity:'unverified',plots,visuals:viz??null,limitations:['Historical bars only; no realtime tick or alert delivery','Raw visual metadata; not certified for chart-renderer parity','Only explicit exact historical request.security feeds; IANA tzdata '+tzdataVersion,'Independent numerical parity unverified']}
 // The separate local audit bundle exposes scalar snapshots of the
 // original script, never appended plots or executable host code.
 if(typeof __PE_ORACLE_AUDIT__!=='undefined'&&__PE_ORACLE_AUDIT__){
  response.auditBars=out.bars.map(b=>Object.fromEntries(Object.entries(b).filter(([,v])=>v===null||['number','string','boolean'].includes(typeof v)).map(([k,v])=>[k,typeof v==='number'&&!Number.isFinite(v)?String(v):v])))
 }
 if(alertWarnings.length)response.alertReplay={mode:'historical_close_only',events,conditions:[...conditions.values()],delivered:false,limitations:['Historical close executions, not actual realtime alerts; alertcondition message placeholders are not expanded']}
 if(replay){response.observedReplay={mode:'recorded_updates',trace:replay.trace,delivered:false};response.engine='Resin '+VERSION+' (QuickJS observed replay candidate)';response.limitations=['Recorded OHLCV revisions only; no reconstructed ticks or live delivery','Scalar/primitive collection and existing UDT binding varip; primitive or primitive-collection UDT field varip; indicators without external requests','Independent numerical parity unverified'];if(replay.mixedAlias)response.limitations.push('Shared validated ordinary/varip collection or chart point: ordinary object snapshot wins when reachable at bar start; transient aliases follow saved binding identity, PyneCore candidate semantics; TradingView parity unverified');if(response.alertReplay){response.alertReplay.mode='observed_updates';response.alertReplay.limitations=['Recorded observation events only; no live delivery or placeholder expansion']}}
 if(result.isStrategy){
  // Public streaming API, with identical validated data, no host access.
  const ctx=Context.from(result,data,{limits,security,...(magnifier?{magnifier}:{})}),step=compile(result.code)(ctx)
  for(let i=0;i<rows.length;i++){ctx.advance();step()}
  ctx.reportUnusedInputs()
  if(ctx.diagnostics.messages.length)stop('Resin strategy data warnings: '+ctx.diagnostics.messages.join('; ').slice(0,420))
  const s=ctx.strategy
  if(s.closedTradeRecords.length>10000||s.openTrades.length>10000)stop('Strategy result limit')
  if(!!s.useBarMagnifier!==!!magnifier)stop('Magnifier option requires explicit validated feed')
  response.strategy={...(magnifier?{magnifier:{rows:magnifier.close.length,coverage:'complete_reconciled',...(orderFillRecalc?{fillRecalculation:'bounded_subbar_path_candidate'}:{})}}:{}),engine:'Resin '+VERSION,trades:s.closedTradeRecords.map(t=>trade(t,true)),openTrades:s.openTrades.map(t=>trade(t,false)),netProfit:number(s.realizedPnl),positionSize:number(s.posSize),pendingCounts:{entries:s.pendingEntries.length,closes:s.pendingCloses.length,exits:s.exitLegs.length,netOrder:!!s.orderPending},configuration:{initialCapital:s.initialCapital,pyramiding:s.pyramiding,commissionType:s.commissionType,commissionValue:s.commissionValue},limitations:response.limitations}
  const closed=response.strategy.trades,profit=closed.reduce((n,t)=>n+t.profit,0),size=response.strategy.openTrades.reduce((n,t)=>n+t.size,0)
  if(closed.some(t=>[t.entry_price,t.exit_price,t.entry_time,t.exit_time,t.size,t.commission,t.profit].some(x=>x===null))||Math.abs(profit-s.realizedPnl)>1e-7*Math.max(1,Math.abs(profit))||Math.abs(size-s.posSize)>1e-8*Math.max(1,Math.abs(size)))stop('Strategy accounting mismatch')
 }
 return JSON.stringify(response)
}
globalThis.__peResinRun=execute
