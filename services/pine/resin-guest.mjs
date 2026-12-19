import {lowerClockRoutes} from './resin-clock-route.mjs'
import {specializeClockHelpers} from './resin-clock-specialize.mjs'
import {RETAINED_BAR_CAPACITY,WORKSPACE_HISTORY_ROWS} from '../../public/pine/runtime-limits.mjs'
import {normalizeFiniteSelector,expandNamedFiniteSelectors,normalizeRequestArguments,foldStaticMinuteSelectors} from '../../public/pine/finite-selector.mjs'
import {expandDynamicInheritance} from './resin-dynamic-inherit.mjs'
import {inlineSameClockRequests,uncalledMainFunctions} from './resin-same-clock.mjs'
// Executed only inside a fresh QuickJS guest, never in the host browser.
import {transpile,run,Context,compile,VERSION,parse} from '@nullarch/resin'
import {lowerExpression,expandLowerSeries} from './resin-lower-expression.mjs'
import {observedUpdates} from '../../public/pine/observed-updates.mjs'
import {installResinTimezones,tzdataVersion} from './resin-timezones.mjs'
installResinTimezones()
// Exact prior higher-timeframe bar lookup. A forming HTF candle is not
// present in the validated feed; derive only its clock boundary, never prices.
Context.prototype.peConfirmedHtf=function(slot,field,offset,gaps){
 const cache=this.securityCache[slot],duration=({1:60000,5:300000,15:900000,30:1800000,60:3600000,240:14400000,720:43200000,D:86400000,'1D':86400000,W:604800000,'1W':604800000})[cache?.timeframe]
 if(!duration||!Number.isSafeInteger(offset)||offset<1)stop('Invalid confirmed HTF read')
 const origin=duration===604800000?345600000:0,bucket=Math.floor((this.time[this.idx]-origin)/duration)*duration+origin
 if(gaps&&this.time[this.idx]!==bucket)return NaN
 const wanted=bucket-offset*duration,times=cache.timeOpen
 let lo=0,hi=times.length
 while(lo<hi){const m=(lo+hi)>>1;if(times[m]<wanted)lo=m+1;else hi=m}
 return times[lo]===wanted&&cache.timeClose[lo]<=this.time[this.idx]?cache[field][lo]:NaN
}
// Pine enums retain distinct qualified identities internally. Only a
// statically typed enum tostring call receives its declared member titles.
Context.prototype.peEnumTitle=function(value,titles){
 const item=titles.find(x=>x[0]===value)
 if(item)return item[1]
 if(value==null)return 'NaN'
 stop('Unknown enum value in str.tostring')
}
Context.prototype.peRecordTuple=function(value){
 if(!Array.isArray(value)||value.length>64||!value.length||value.some(v=>v!==null&&typeof v!=='boolean'&&typeof v!=='number'&&typeof v!=='string'))stop('Requested UDF tuple requires primitive values')
 return value.slice()
}
Context.prototype.peReadTuple=function(value,arity,series){
 if(value!==null){if(!Array.isArray(value)||value.length!==arity)stop('Requested tuple arity mismatch');return value}
 // v5 permits NA boolean history; text/color NA is null. Infer only
 // the representation of missing data, never a substitute price.
 return Array.from({length:arity},(_,i)=>series.some(v=>typeof v?.[i]==='string')?null:NaN)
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
 else {if(value===null||value===undefined||typeof value==='number'&&Number.isNaN(value))value='' // Pine renders an na string as empty text.
  if(second===null||second===undefined||typeof second==='number'&&Number.isNaN(second))second='freq_once_per_bar'
  if(typeof value!=='string'||!['freq_all','freq_once_per_bar','freq_once_per_bar_close'].includes(second))stop('Invalid alert message or frequency');if(second==='freq_once_per_bar'){if(onceBar===this.idx)return;onceBar=this.idx}}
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
 if(typeof source!=='string'||source.length>65536||!Array.isArray(rows)||!rows.length||rows.length>(input.workspaceHistory===true?WORKSPACE_HISTORY_ROWS:MAX_ROWS))stop('Invalid historical source or data size')
 const sources=[source,...libraries.map(p=>p.source)]
 // No implicit vendor feed or timezone fallback. IANA data is pinned in the guest.
 // A caller-declared, validated base-symbol price grid can supply these three
 // properties. Never guess a grid, lot size, point value, or external context grid.
 if(sources.some(s=>/\bsyminfo\s*\.\s*(?:mincontract|pointvalue)\b/.test(s)))stop('Unsupported Resin lot or point-value builtins')
 if(sources.some(s=>/\bsyminfo\s*\.\s*(?:mintick|pricescale|minmove)\b/.test(s))){
  // Resin folds numeric syminfo constants at compile time. An external
  // context is safe only when its independently supplied grid is identical.
  if(updates!==undefined||contexts.some(c=>c.symbol!==symbol&&(tickSize===undefined||c.identity?.tickSize!==tickSize)))stop('Unsupported Resin price grid in observed or external contexts')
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
 const opts={chartTf:timeframe,strict:true,peClockSpecialize:input.historicalLookahead===true&&updates===undefined,peClockRoute:input.historicalLookahead===true&&updates===undefined&&input.datasetSource!=='workspace displayed OHLCV',libraries:Object.fromEntries(libraries.map(p=>[p.id,p.source])),syminfo:{timezone:'UTC+0',type:'crypto',...symbolInfo(symbol)}}
 // Do not invent a tradable tick grid for a script using price-sensitive broker options.
 if(tickSize!==undefined){const scale=Math.round(1/tickSize);if(!Number.isSafeInteger(scale)||scale<1||Math.abs(scale*tickSize-1)>1e-9)stop('Resin candidate requires a reciprocal-integer tick grid');opts.syminfo.mintick=tickSize;opts.syminfo.minmove=1;opts.syminfo.pricescale=scale}
 const derivedFrames={'2':60000,'3':60000,'10':300000,'30':900000,'120':3600000,'480':14400000,'720':14400000,'1440':14400000}
 const frames={'1':60000,'2':120000,'3':180000,'5':300000,'10':600000,'15':900000,'30':1800000,'60':3600000,'120':7200000,'240':14400000,'480':28800000,'720':43200000,'1440':86400000,'D':86400000,'1D':86400000,'W':604800000,'1W':604800000},baseInterval=frames[timeframe],chartKey=opts.syminfo.prefix?opts.syminfo.prefix+':'+opts.syminfo.ticker:opts.syminfo.ticker
 const replay=updates===undefined?undefined:observedUpdates(updates,rows,baseInterval,now)
 const normalize=tf=>tf==='D'?'1D':tf==='W'?'1W':tf
 const aligned=(t,span)=>(t-(span===604800000?345600000:0))%span===0
 const member=n=>n?.kind==='DotAccess'&&n.obj?.kind==='Identifier'?n.obj.name+'.'+n.attr:null
 const requested=new Set(),lowerRequested=new Map(),defaults=new Map(),reassigned=new Set()
 let dailyPrior=false,dailyNonPrior=false
 const haSymbol='PE_HA:'+chartKey,haFields=new Set(['open','high','low','close','volume']);let usesHA=false
 let wantsMagnifier=false,orderFillRecalc=false,netOrder=false,historicalLookaheadUsed=false,realtimeTickOption=false
 const selectorReplacements=[],clockFunctions=new Map();let scanningMain=true
 const inputDefault=n=>n?.kind==='CallExpr'&&(['input.symbol','input.timeframe','input.string'].includes(member(n.callee))||n.callee?.kind==='Identifier'&&n.callee.name==='input')?(n.args[0]??n.kwargs.find(k=>k.name==='defval')?.value):null
 // "" is TradingView's "chart symbol/timeframe"; timeframe.period is the chart timeframe.
 const staticString=(n,kind)=>{const v=staticValue(n);return v===''?(kind==='timeframe'?timeframe:chartKey):v}
 // Expressions that name the chart's own symbol or timeframe.
 const kwArg=(call,i,name)=>call.kwargs.find(k=>k.name===name)?.value??call.args[i]
 // Evaluate a pure zero-argument selector on the chart clock only.
 // No bar values, user code evaluation or dynamic context are involved.
 const clockSelector=(n,depth=0)=>{
  if(!n||depth>8)return
  if(n.kind==='StringLiteral'||n.kind==='NumberLiteral'||n.kind==='BoolLiteral')return n.value
  if(member(n)==='timeframe.multiplier')return /^[0-9]+$/.test(timeframe)?Number(timeframe):1
  if(n.kind==='BinOp'){
   const a=clockSelector(n.left,depth+1),b=clockSelector(n.right,depth+1)
   if(typeof a!=='number'||typeof b!=='number')return
   if(n.op==='<=')return a<=b
   if(n.op==='<')return a<b
   if(n.op==='>=')return a>=b
   if(n.op==='>')return a>b
   if(n.op==='==')return a===b
   if(n.op==='!=')return a!==b
  }
  if(n.kind==='TernaryOp'){const c=clockSelector(n.condition,depth+1);if(typeof c==='boolean')return clockSelector(c?n.trueExpr:n.falseExpr,depth+1)}
 }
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
 const staticValue=(n,depth=0)=>{
  if(depth>12||!n)return
  if(n.kind==='StringLiteral')return n.value
  const chart=chartValue(n);if(chart!==undefined)return chart
  if(n.kind==='Identifier'&&!reassigned.has(n.name)){
   const binding=defaults.get(n.name)
   if(binding?.line<n.line)return binding.alias?staticValue(binding.alias,depth+1):binding.value
   return
  }
  return inputDefault(n)?.value
 }
 const primitive='(?:int|float|bool|string|color)',builtInValue='(?:int|float|bool|string|color|chart\\.point)',intrabarType=new RegExp('^(?:'+builtInValue+'|(?:array|matrix)<'+builtInValue+'>|map<'+primitive+', *'+builtInValue+'>)$')
 // Use the same AST transformation in validation and compilation. Preserve
 // dynamic-request and pure-condition gates before expanding branch selectors.
 // Only AST nodes produced by the finite-domain transformer carry this flag.
 const selectorCondition=n=>{if(n?.peFiniteBinding===true&&n.kind==='BinOp'&&n.op==='=='&&n.left?.kind==='Identifier'&&n.right?.kind==='StringLiteral')return;lowerExpression(n)}
 const asts=sources.map((s,i)=>expandDynamicInheritance(i===0&&!replay?inlineSameClockRequests(opts.peClockSpecialize?expandLowerSeries(specializeClockHelpers(lowerClockRoutes(foldStaticMinuteSelectors(normalizeRequestArguments(parse(s)),timeframe),opts.peClockRoute?chartKey:null,timeframe,lowerExpression),chartKey,timeframe),lowerExpression):normalizeRequestArguments(parse(s)),chartKey,timeframe):parse(s),n=>{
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
  if(stmt.kind==='FuncDecl'&&stmt.params.length===0&&stmt.body.length===1&&stmt.body[0].kind==='ExprStmt'&&asts[0].body.filter(n=>n.name===stmt.name).length===1){
   const v=clockSelector(stmt.body[0].expr);if(typeof v==='string')clockFunctions.set(stmt.name,v)
  }
 }
 for(const stmt of asts[0].body){
  if(!['Assignment','VarDecl'].includes(stmt.kind))continue
  const v=stmt.value?.kind==='StringLiteral'?stmt.value:inputDefault(stmt.value),chart=chartValue(stmt.value)??(stmt.value?.kind==='CallExpr'&&stmt.value.callee?.kind==='Identifier'&&!stmt.value.args.length&&!stmt.value.kwargs.length?clockFunctions.get(stmt.value.callee.name):undefined)
  if(v?.kind==='StringLiteral')defaults.set(stmt.name,{value:v.value,line:stmt.line})
  else if(chart!==undefined)defaults.set(stmt.name,{value:chart,line:stmt.line})
  else if(stmt.value?.kind==='Identifier')defaults.set(stmt.name,{alias:stmt.value,line:stmt.line})
 }
 function mutations(n){if(!n||typeof n!=='object')return;if(n.kind==='Assignment'&&n.operator===':='||['VarDecl','Assignment'].includes(n.kind)&&defaults.has(n.name)&&!asts[0].body.includes(n)||['FuncDecl','MethodDecl'].includes(n.kind)) {if(n.name)reassigned.add(n.name);if(['FuncDecl','MethodDecl'].includes(n.kind))for(const p of n.params??[])if(defaults.has(p.name))reassigned.add(p.name)};for(const v of Object.values(n))if(Array.isArray(v))v.forEach(mutations);else if(v&&typeof v==='object')mutations(v)}
 asts.forEach(mutations)
 for(const key of defaults.keys())if(asts[0].body.filter(n=>['VarDecl','Assignment'].includes(n.kind)&&n.name===key).length!==1)reassigned.add(key)
 // Inspect real Pine ASTs, not substrings. Refuse selectors whose exact
 // dataset cannot be established; upstream otherwise silently reads the chart.
 // Call sites of main-script functions, each with its enclosing function, so a
 // selector passed in as a parameter resolves when every call passes the same
 // static value. A function that is never called reads the chart.
 const uncalled=uncalledMainFunctions(asts[0])
 const functions=new Map(asts[0].body.filter(x=>x.kind==='FuncDecl').map(f=>[f.name,f])),callSites=new Map()
 ;(function index(n,owner=null,insideRequest=false){if(!n||typeof n!=='object')return;if(n.kind==='FuncDecl'||n.kind==='MethodDecl')owner=n;insideRequest=insideRequest||n.kind==='CallExpr'&&member(n.callee)?.startsWith('request.');if(n.kind==='CallExpr'&&n.callee?.kind==='Identifier'&&functions.has(n.callee.name)){const list=callSites.get(n.callee.name)??[];list.push({call:n,owner,insideRequest});callSites.set(n.callee.name,list)}for(const v of Object.values(n))if(Array.isArray(v))v.forEach(x=>index(x,owner,insideRequest));else if(v&&typeof v==='object')index(v,owner,insideRequest)})(asts[0])
 // The certified prior-field read must never reinterpret a shadowed OHLCV
 // variable as an exchange candle field.
 const shadowedFields=new Set()
 ;(function fields(n){if(!n||typeof n!=='object')return;if(['Assignment','VarDecl','FuncDecl','MethodDecl','ForStmt'].includes(n.kind)&&n.name)shadowedFields.add(n.name);if(n.kind==='TupleDestructure')for(const name of n.names??[])shadowedFields.add(name);if(['FuncDecl','MethodDecl'].includes(n.kind))for(const p of n.params??[])shadowedFields.add(p.name);for(const v of Object.values(n))if(Array.isArray(v))v.forEach(fields);else if(v&&typeof v==='object')fields(v)})(asts[0])
 // A named series admitted for historical HA reads must be an unambiguous
 // binding. The compiler still certifies its dependency slice.
 const seriesDeclCounts=new Map()
 ;(function count(n){if(!n||typeof n!=='object')return;const add=k=>{if(typeof k==='string')seriesDeclCounts.set(k,(seriesDeclCounts.get(k)??0)+1)};if(['Assignment','VarDecl','FuncDecl','MethodDecl'].includes(n.kind))add(n.name);if(n.kind==='TupleDestructure')n.names.forEach(add);if(['ForStmt','ForInStmt'].includes(n.kind))[n.varName,n.indexName,n.valueName].forEach(add);if(['FuncDecl','MethodDecl'].includes(n.kind))n.params.forEach(p=>add(p.name));for(const v of Object.values(n))if(Array.isArray(v))v.forEach(count);else if(v&&typeof v==='object')count(v)})(asts[0])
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
 // Fixed HA selectors can be bound to a named variable. Replace only an
 // immutable, top-level binding used exclusively as request.security's symbol.
 // No synthetic identity is exposed to unrelated user calculations.
 const haAliases=new Map()
 if(input.historicalLookahead===true&&!replay&&input.datasetSource!=='workspace displayed OHLCV'){
  const uses=new Map(),symbols=new Map(),blockedAliases=new Set()
  const add=(m,k)=>m.set(k,(m.get(k)??0)+1)
  ;(function count(n,inside=false){if(!n||typeof n!=='object')return;inside=inside||['FuncDecl','MethodDecl','ForStmt','ForInStmt'].includes(n.kind);if(n.kind==='Identifier')add(uses,n.name);if(n.kind==='CallExpr'&&member(n.callee)==='request.security'&&n.args[0]?.kind==='Identifier'){add(symbols,n.args[0].name);if(inside)blockedAliases.add(n.args[0].name)}for(const v of Object.values(n))if(Array.isArray(v))v.forEach(x=>count(x,inside));else if(v&&typeof v==='object')count(v,inside)})(asts[0])
  const isHa=n=>n?.kind==='CallExpr'&&member(n.callee)==='ticker.heikinashi'&&n.args.length+n.kwargs.length===1&&chartValue(kwArg(n,0,'symbol'))===chartKey
  for(const stmt of asts[0].body){
   if(!['Assignment','VarDecl'].includes(stmt.kind)||reassigned.has(stmt.name)||asts[0].body.filter(n=>['Assignment','VarDecl'].includes(n.kind)&&n.name===stmt.name).length!==1||blockedAliases.has(stmt.name)||!symbols.get(stmt.name)||uses.get(stmt.name)!==symbols.get(stmt.name))continue
   const e=stmt.value,conditional=e?.kind==='TernaryOp',c=conditional?staticBool(e.condition,null):undefined
   if(conditional&&(c===undefined||!isHa(e.trueExpr)||chartValue(e.falseExpr)!==chartKey))continue
   if(!conditional&&!isHa(e))continue
   const selected=conditional&&!c?chartKey:haSymbol
   // Only single-line standalone initializers, avoiding ambiguous token spans.
   const raw=srcLines[stmt.line-1]??'',m=/^\s*(?:string\s+)?([A-Za-z_]\w*)\s*=\s*(.+?)\s*$/.exec(raw)
   if(!m||m[1]!==stmt.name||m[2].includes('//'))continue
   const expected=conditional?/^[A-Za-z_]\w*\s*\?\s*ticker\.heikinashi\(syminfo\.tickerid\)\s*:\s*syminfo\.tickerid$/:/^ticker\.heikinashi\(syminfo\.tickerid\)$/
   if(!expected.test(m[2]))continue
   haAliases.set(stmt.name,{value:selected,line:stmt.line})
   selectorReplacements.push({line:stmt.line,col:raw.indexOf(m[2])+1,name:m[2],value:selected})
  }
 }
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
  const params=fn.params,i=params.findIndex(p=>p.name===name),sites=(callSites.get(fn.name)??[]).filter(x=>!uncalled.has(x.owner?.name))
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
 // A fixed field request in a simple ordinary helper can use the pinned
 // compiler's per-callsite timeframe slots. Do not fold a multi-site
 // parameter to a single literal. Only direct chart-scope calls qualify.
 const directSites=fn=>{
  const sites=callSites.get(fn?.name)??[]
  return sites.length>0&&sites.length<=16&&sites.every(x=>!x.owner&&!x.insideRequest)&&asts[0].body.filter(s=>s.name===fn.name).length===1
 }
 const directFieldHelper=(n,fn)=>{
  if(!fn||!fn.peClockSpecialized&&(!directSites(fn)||fn.body.length!==1||fn.body[0].kind!=='ExprStmt'||fn.body[0].expr!==n))return false
  return n.args[2]?.kind==='Identifier'&&haFields.has(n.args[2].name)&&!shadowedFields.has(n.args[2].name)&&!fn.params.some(p=>p.name===n.args[2].name)
 }
 // A direct chart-scope helper can evaluate a closed,
 // pure numeric request expression on its exact target clock. Never admit
 // mutable bindings, local series, nested requests or shadowed built-ins.
 const directPureHelper=(n,owner)=>{
  if(!directSites(owner)||owner.body.length!==1||owner.body[0].kind!=='ExprStmt'||owner.body[0].expr!==n)return false
  if(['ta','math','nz','na','open','high','low','close','volume','time','hl2','hlc3','ohlc4','bar_index'].some(k=>shadowedFields.has(k)))return false
  const e=n.args[2],tf=n.args[1]
  if(tf?.kind!=='StringLiteral'||!Object.hasOwn(frames,tf.value)||!directSites(owner))return false
  const fields=new Set(['open','high','low','close','volume','hl2','hlc3','ohlc4'])
  const pureField=x=>x?.kind==='Identifier'&&fields.has(x.name)
  if(pureField(e))return true
  if(e.kind==='BinOp'&&['+','-','*','/'].includes(e.op)&&pureField(e.left)&&pureField(e.right))return true
  if(e.kind==='TupleExpr'&&e.elements.length<=8&&e.elements.every(pureField))return true
  return e.kind==='CallExpr'&&['ta.sma','ta.ema','ta.rsi'].includes(member(e.callee))&&!e.kwargs.length&&e.args.length===2&&e.args[0].kind==='Identifier'&&fields.has(e.args[0].name)&&e.args[1].kind==='NumberLiteral'&&Number.isSafeInteger(e.args[1].value)&&e.args[1].value>=1&&e.args[1].value<=2000
 }
 const haPriceFields=new Set([...haFields,'hl2','hlc3','ohlc4'])
 const directHAValue=e=>{
  if(e.kind==='Identifier')return haPriceFields.has(e.name)&&!shadowedFields.has(e.name)
  if(e.kind==='IndexAccess')return e.obj?.kind==='Identifier'&&haPriceFields.has(e.obj.name)&&!shadowedFields.has(e.obj.name)&&e.index?.kind==='NumberLiteral'&&Number.isSafeInteger(e.index.value)&&e.index.value>=0&&e.index.value<=2000
  if(e.kind==='TupleExpr')return e.elements.length<=8&&e.elements.every(x=>x.kind!=='TupleExpr'&&directHAValue(x))
  return false
 }
 const directFrames=(owner,node)=>{
  if(node.kind!=='Identifier'||!directSites(owner))return
  const i=owner.params.findIndex(p=>p.name===node.name);if(i<0)return
  // Literal or immutable string input defaults only. The upstream compiler
  // sees these same call sites and assigns a separate slot to each.
  const values=[]
  for(const {call} of callSites.get(owner.name)){
   const v=call.kwargs.find(k=>k.name===node.name)?.value??call.args[i]
   if(!v)return
   const tf=staticString(v,'timeframe')
   if(!tf||!Object.hasOwn(frames,tf))return
   values.push(tf)
  }
  return [...new Set(values)]
 }
 function walk(n){
  if(!n||typeof n!=='object')return
  if(n.kind==='FuncDecl'&&functions.get(n.name)===n){ownerStack.push(n);try{for(const v of Object.values(n))if(Array.isArray(v))v.forEach(walk);else if(v&&typeof v==='object')walk(v)}finally{ownerStack.pop()}return}
  if(replay&&n.kind==='TypeField'&&n.intrabar&&!intrabarType.test(n.typeHint))stop('Observed replay supports primitive or primitive-collection varip UDT fields only')
  if(replay&&n.kind==='VarDecl'&&n.intrabar&&n.typeHint&&!intrabarType.test(n.typeHint)&&!supportedUDTs.has(n.typeHint))stop('Observed replay supports scalar, primitive collection or known primitive-field UDT varip only')
  const fn=member(n.callee)
  if(n.kind==='CallExpr'&&fn==='polyline.new'&&n.kwargs.some(k=>!['points','curved','closed','xloc','line_color','fill_color','line_style','line_width'].includes(k.name)))stop('Unsupported polyline option')

  if(n.kind==='CallExpr'&&n.callee?.kind==='Identifier'&&n.callee.name==='strategy'){
   const tickPos=n.args[8];if(tickPos){if(n.kwargs.some(k=>k.name==='calc_on_every_tick')||tickPos.kind!=='BoolLiteral')stop('Explicit boolean strategy execution option required');if(tickPos.value===true){if(replay)stop('Observed replay cannot execute every-tick strategies');realtimeTickOption=true}}
   for(const k of n.kwargs){if(k.name==='use_bar_magnifier'||k.name==='calc_on_order_fills'||k.name==='calc_on_every_tick'){
    if(k.value.kind!=='BoolLiteral'&&k.value.kind!=='BooleanLiteral')stop('Explicit boolean strategy execution option required')
    if(k.name==='use_bar_magnifier')wantsMagnifier=k.value.value===true
    if(k.name==='calc_on_order_fills')orderFillRecalc=k.value.value===true
    if(k.name==='calc_on_every_tick'&&k.value.value===true){if(replay)stop('Observed replay cannot execute every-tick strategies');realtimeTickOption=true}
   }}
  }
  if(n.kind==='CallExpr'&&fn==='strategy.order')netOrder=true
  if(n.kind==='CallExpr'&&fn?.startsWith('request.')){
   if(scanningMain&&uncalled.has(ownerStack.at(-1)?.name)&&fn==='request.security'&&n.args[2]?.kind!=='TupleExpr')return
   if(!['request.security','request.security_lower_tf'].includes(fn)||n.args.length!==3||n.kwargs.some(k=>!(k.name==='gaps'&&['barmerge.gaps_on','barmerge.gaps_off'].includes(member(k.value))||k.name==='lookahead'&&['barmerge.lookahead_off','barmerge.lookahead_on'].includes(member(k.value))))||new Set(n.kwargs.map(k=>k.name)).size!==n.kwargs.length)stop('Resin context requires static request.security and confirmed lookahead-off options')
   const lookaheadOn=n.kwargs.some(k=>k.name==='lookahead'&&member(k.value)==='barmerge.lookahead_on')
   const e=n.args[2]
   const owner=ownerStack.at(-1),fieldHelper=scanningMain&&directFieldHelper(n,owner),pureHelper=scanningMain&&owner&&directPureHelper(n,owner)
   // Static v5 helpers may read a previously calculated immutable chart
   // series on the requested clock. The compiler's dependency planner
   // evaluates it separately and pairs the existing request by time.
   const plainDecl=asts[0].body.find(s=>s.name===e.name&&['Assignment','VarDecl'].includes(s.kind))
   const staticSeriesHelper=scanningMain&&owner?.peClockSpecialized===true&&e.kind==='Identifier'&&plainDecl&&plainDecl.line<owner.line&&seriesDeclCounts.get(e.name)===1&&!reassigned.has(e.name)&&!owner.params.some(p=>p.name===e.name)&&!owner.body.some(s=>s.name===e.name||s.names?.includes(e.name))

   const confirmedLookahead=lookaheadOn&&fn==='request.security'&&scanningMain&&!ownerStack.length&&e.kind==='IndexAccess'&&e.obj?.kind==='Identifier'&&['open','high','low','close','volume'].includes(e.obj.name)&&!shadowedFields.has(e.obj.name)&&e.index?.kind==='NumberLiteral'&&Number.isSafeInteger(e.index.value)&&e.index.value>=1&&e.index.value<=2000
   if(lookaheadOn&&!confirmedLookahead){
    if(e.kind==='IndexAccess'&&e.obj?.kind==='Identifier'&&['open','high','low','close','volume'].includes(e.obj.name)&&e.index?.kind==='NumberLiteral'&&e.index.value>=1&&e.index.value<=2000)stop('Unsupported confirmed HTF expression or shadowed price field')
    if(input.historicalLookahead!==true||replay||fn!=='request.security'||!scanningMain||ownerStack.length&&!fieldHelper&&!staticSeriesHelper&&!pureHelper)stop('lookahead_on requires an explicit prior HTF OHLCV field, e.g. close[1]')
    // The historical compatibility path is intentionally isolated from
    // recorded/realtime execution and private alerts. Never rewrite it to off.
    historicalLookaheadUsed=true
   }
   // Synthetic candle requests are isolated from ordinary feed identities.
   // Only bounded chart-symbol OHLCV reads in manual historical
   // execution qualify. Never delegate ticker.heikinashi to the upstream
   // passthrough stub or synthesize from displayed transformed chart bars.
   const ha=n.args[0],alias=ha?.kind==='Identifier'?haAliases.get(ha.name):undefined,haCall=ha?.kind==='CallExpr'&&member(ha.callee)==='ticker.heikinashi'||alias?.value===haSymbol
   if(haCall){
    if(input.historicalLookahead!==true||replay||!scanningMain||ownerStack.length&&!fieldHelper&&!staticSeriesHelper||fn!=='request.security'||input.datasetSource==='workspace displayed OHLCV'||(!alias&&(ha.args.length+ha.kwargs.length!==1||chartValue(kwArg(ha,0,'symbol'))!==chartKey))||alias&&alias.line>=ha.line)stop('Heikin Ashi requires a direct historical chart-symbol OHLCV request')
    if(!(staticSeriesHelper||directHAValue(e)))stop('Unsupported Heikin Ashi expression')
    const loc=alias?ha:ha.callee.obj,name=alias?ha.name:argText(loc);if(!name||!alias&&!/^ticker\s*\.\s*heikinashi\s*\(/.test(name))stop('Unsupported Heikin Ashi selector location')
    selectorReplacements.push({line:loc.line,col:loc.col,name,value:haSymbol})
    n.args[0]={kind:'StringLiteral',value:haSymbol,line:ha.line,col:ha.col,peSyntheticHA:true,peHAlias:!!alias};usesHA=true
   }
   if(alias?.value===chartKey){if(alias.line>=ha.line||ownerStack.length)stop('Invalid HA alias declaration scope');n.args[0]={kind:'StringLiteral',value:chartKey,line:ha.line,col:ha.col,peHAlias:true}}
   n.args[0]=foldSelector(n.args[0],'symbol');n.args[1]=foldSelector(n.args[1],'timeframe')
   const [s,t]=n.args,isLower=fn==='request.security_lower_tf'
   const choices=(node,kind,depth=0)=>{
    if(depth>6)stop('Request selector complexity limit')
    if(node.kind==='TernaryOp'){
     if(!/^\s*\/\/@version\s*=\s*6\b/m.test(source)||/dynamic_requests\s*=\s*false/.test(source))stop('Dynamic selectors require v6 dynamic requests')
     return [...new Set([...choices(node.trueExpr,kind,depth+1),...choices(node.falseExpr,kind,depth+1)])]
    }
    if(input.historicalLookahead===true&&!replay&&fieldHelper&&kind==='timeframe'){const values=directFrames(owner,node);if(values?.length>1)return values}
    const value=resolveSelector(node,kind)
    if(!value)stop('Resin context requires explicit static symbol and aligned timeframe')
    if(kind==='symbol'&&value.startsWith('PE_HA:')&&!node.peSyntheticHA)stop('Reserved synthetic ticker identity')
    if(node.kind==='Identifier'){if(!scanningMain)stop('Library selectors must be literal');selectorReplacements.push({line:node.line,col:node.col,name:node.name,value})}
    else if(node.kind==='CallExpr'){
     if(kind!=='symbol'||!scanningMain||replay||input.historicalLookahead!==true||input.datasetSource==='workspace displayed OHLCV'||chartValue(node)!==chartKey||member(node.callee)!=='ticker.standard'||shadowedFields.has('ticker')||shadowedFields.has('syminfo'))stop('Declare request input defaults as named variables')
     const loc=node.callee.obj,name=argText(loc);if(!name||!/^ticker\s*\.\s*standard\s*\(/.test(name))stop('Unsupported standard ticker location')
     selectorReplacements.push({line:loc.line,col:loc.col,name,value:chartKey})
    }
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
   if(isLower){
    const checkLower=n=>{
     if(!n||typeof n!=='object')return
     if(n.kind==='Identifier'&&shadowedFields.has(n.name))stop('Shadowed lower-context identifier: '+n.name)
     for(const v of Object.values(n))if(Array.isArray(v))v.forEach(checkLower);else if(v&&typeof v==='object')checkLower(v)
    }
    fields.forEach(checkLower)
   }
   const expressions=fields.map(lowerExpression)
   for(const sym of choices(s,'symbol'))for(const tf of choices(t,'timeframe')){
    if(tf==='720'&&(input.historicalLookahead!==true||replay||isLower||baseInterval>43200000||![chartKey,haSymbol].includes(sym)||input.datasetSource==='workspace displayed OHLCV'))stop('12-hour context requires manual raw same-symbol historical input')
    if(Object.hasOwn(derivedFrames,tf)&&tf!=='30'&&tf!=='720'&&(input.historicalLookahead!==true||replay||!scanningMain||![chartKey,haSymbol].includes(sym)||input.datasetSource==='workspace displayed OHLCV'))stop('Derived period requires manual raw same-symbol historical input')
    const equalLower=isLower&&frames[tf]===baseInterval&&sym===chartKey&&input.historicalLookahead===true&&!replay&&scanningMain&&!ownerStack.length&&input.datasetSource!=='workspace displayed OHLCV'
    if(!Object.hasOwn(frames,tf)||Math.max(baseInterval,frames[tf])%Math.min(baseInterval,frames[tf])||isLower&&frames[tf]>=baseInterval&&!equalLower)stop('Unaligned request timeframe')
    if(confirmedLookahead&&frames[tf]<=baseInterval)stop('lookahead_on requires a strictly higher timeframe')
    if(lookaheadOn&&!confirmedLookahead&&frames[tf]<baseInterval)stop('Historical lookahead_on requires same or higher timeframe; lower intrabar selection not certified')
    if(['D','1D'].includes(tf)){if(confirmedLookahead&&sym===chartKey&&!isLower)dailyPrior=true;else dailyNonPrior=true}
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
  if(n.kind==='FuncDecl'&&n.line>=0&&uncalled.has(n.name))return
  if(nestedRequest(n)){
   if(parents.length&&(Object.hasOwn(derivedFrames,n.args[1]?.value)&&(n.args[1].value!=='30'||baseInterval!==frames['30']&&!contexts.some(c=>c.interval===frames['30']))||parents.some(p=>Object.hasOwn(derivedFrames,p.args[1]?.value)&&(p.args[1].value!=='30'||baseInterval!==frames['30']&&!contexts.some(c=>c.interval===frames['30'])))))stop('Nested derived period requests are unsupported')
   if(parents.length&&(n.args[0]?.peSyntheticHA||n.args[0]?.peHAlias||parents.some(p=>p.args[0]?.peSyntheticHA||p.args[0]?.peHAlias)))stop('Nested Heikin Ashi requests are unsupported')
   if(parents.length&&n.kwargs.some(k=>k.name==='lookahead'&&member(k.value)==='barmerge.lookahead_on'))stop('Nested lookahead_on is unsupported')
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
 // Reuse explicit raw OHLCV only. A derived clock is admitted solely
 // for elapsed, aligned, complete integer buckets; no filling of gaps or
 // reinterpretation of partial main-chart candles as target candles.
 const aggregateContext=(actual,tf)=>{
   // UTC daily aggregation is certified only for the explicit Hyperliquid
  // perpetual identity, where daily bars share the UTC 24-hour clock.
  const daily=['D','1D'].includes(tf)&&canonical&&dailyPrior&&!dailyNonPrior
  if(input.historicalLookahead!==true||replay||actual!==symbol||input.datasetSource==='workspace displayed OHLCV'||!daily&&!Object.hasOwn(derivedFrames,tf))return null
  const target=frames[tf],step=daily?14400000:derivedFrames[tf],ratio=target/step
  const matching=contexts.filter(c=>c.symbol===symbol&&c.interval===step&&c.identity.source!=='workspace displayed OHLCV')
  const raw=baseInterval===step?rows:matching.length===1?matching[0].candles:null
  if(!raw||raw.some(r=>!aligned(r.openTime,step)))return null
  const candles=[]
  for(let i=0;i+ratio<=raw.length;i++){
   const first=raw[i];if(first.openTime%target)continue
   const group=raw.slice(i,i+ratio)
   if(group.some((r,j)=>r.openTime!==first.openTime+j*step))continue
   const r={openTime:first.openTime,open:first.open,high:Math.max(...group.map(x=>x.high)),low:Math.min(...group.map(x=>x.low)),close:group.at(-1).close,volume:group.reduce((n,x)=>n+x.volume,0)}
   if(!Number.isFinite(r.volume))stop('Invalid aggregated context volume')
   candles.push(r);i+=ratio-1
  }
  if(!candles.length)return null
  return {candles,interval:target,identity:{timeframe:tf}}
 }
 const security=Object.create(null)
 for(let i=0;i<result.securityTfs.length;i++){
  const tf=result.securityTfs[i],sym=result.securitySymbols[i],target=frames[tf]
  if(!sym||!target||!requested.has(JSON.stringify([sym,normalize(tf)])))stop('Resin context not statically resolved')
  const synthetic=sym===haSymbol&&usesHA,actual=synthetic||sym===chartKey||canonical&&sym===canonical[1]?symbol:sym
  let feedRows,feedTimeframe
  if(tf==='720'){
   const step=14400000,matching=contexts.filter(c=>c.symbol===symbol&&c.interval===step&&c.identity.source!=='workspace displayed OHLCV')
   const raw=baseInterval===step?rows:matching.length===1?matching[0].candles:null
   if(actual!==symbol||!raw||raw.some(r=>!aligned(r.openTime,step)))stop('Missing exact 4-hour source for 12-hour context')
   feedRows=[]
   for(let i=0;i+2<raw.length;i++){
    const a=raw[i],b=raw[i+1],c=raw[i+2]
    if(a.openTime%target||b.openTime!==a.openTime+step||c.openTime!==a.openTime+2*step)continue
    feedRows.push({openTime:a.openTime,open:a.open,high:Math.max(a.high,b.high,c.high),low:Math.min(a.low,b.low,c.low),close:c.close,volume:a.volume+b.volume+c.volume});i+=2
   }
   if(!feedRows.length||feedRows.some(r=>!Number.isFinite(r.volume)))stop('Missing complete 12-hour candle from 4-hour source')
   feedTimeframe='720'
  }
  else if(actual===symbol&&target===baseInterval){feedRows=rows;feedTimeframe=timeframe}
  else {
   const matching=contexts.filter(c=>c.symbol===actual&&c.interval===target)
   const data=matching.length===1?matching[0]:aggregateContext(actual,tf)
   if(!data)stop('Missing exact observed context: '+actual+' '+tf)
   feedRows=data.candles;feedTimeframe=Object.hasOwn(derivedFrames,tf)&&tf!=='30'?tf:data.identity.timeframe
  }
  if(feedRows.some(r=>!aligned(r.openTime,target)))stop('Unaligned context bars')
  if(synthetic){
   // Start from the first supplied elapsed candle. This explicit finite
   // warmup is not assumed to equal a vendor's hidden earlier history.
   let previousOpen,previousClose
   feedRows=feedRows.map(r=>{
    const close=(r.open+r.high+r.low+r.close)/4,open=previousOpen===undefined?(r.open+r.close)/2:(previousOpen+previousClose)/2
    previousOpen=open;previousClose=close
    return {...r,open,close,high:Math.max(r.high,open,close),low:Math.min(r.low,open,close)}
   })
  }
  security[sym+':'+tf]={...dataOf(feedRows),timeframe:feedTimeframe,syminfo:{timezone:'UTC+0',type:'crypto',...(tickSize!==undefined&&(actual===symbol||contexts.some(c=>c.symbol===actual&&c.identity?.tickSize===tickSize))?{mintick:opts.syminfo.mintick,minmove:opts.syminfo.minmove,pricescale:opts.syminfo.pricescale}:{})}}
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
 if(lowerRequested.size&&rows.some(r=>!aligned(r.openTime,baseInterval)))stop('Unaligned lower request base bars')
 const lowerFeeds=Object.create(null)
 for(const [key,expressions] of lowerRequested){
  const [sym,tf]=JSON.parse(key),actual=sym===chartKey||canonical&&sym===canonical[1]?symbol:sym,c=actual===symbol&&frames[tf]===baseInterval?{candles:rows,interval:baseInterval}:contexts.find(c=>c.symbol===actual&&c.interval===frames[tf])??aggregateContext(actual,tf)
  if(!c||c.candles.some(r=>!aligned(r.openTime,c.interval)))stop('Missing exact lower context: '+actual+' '+tf)
  if(expressions.size>16)stop('Lower expression limit')
  const fields=[...expressions],targetInfo=symbolInfo(actual)
  const subSource='//@version='+asts[0].version+'\nindicator("Lower context")\n'+fields.map(f=>'plot('+f+')').join('\n')
  const sub=transpile(subSource,{chartTf:tf,strict:true,syminfo:{timezone:'UTC+0',type:'crypto',...targetInfo,...(tickSize!==undefined&&(actual===symbol||contexts.some(c=>c.symbol===actual&&c.identity?.tickSize===tickSize))?{mintick:opts.syminfo.mintick,minmove:opts.syminfo.minmove,pricescale:opts.syminfo.pricescale}:{})}})
  if(!sub.ok||sub.warnings.length)stop('Unsupported lower expression compilation')
  const values=run(sub,dataOf(c.candles),{limits:{maxStepsPerBar:20000,maxCollectionLength:4096,deadlineMs:Date.now()+3000}})
  if(values.warnings.length||values.plots.length!==fields.length)stop('Unsupported lower expression result: '+values.warnings.join('; ')+' plots '+values.plots.length+'/'+fields.length)
  const groups=new Map()
  for(const [i,r] of c.candles.entries()){
   const origin=baseInterval===604800000?345600000:0,t=Math.floor((r.openTime-origin)/baseInterval)*baseInterval+origin,g=groups.get(t)??fields.map(()=>[])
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
 if(usesHA){response.heikinAshiHistory=true;response.limitations.push('Heikin Ashi uses supplied elapsed OHLCV, seeded at the first supplied candle. Earlier vendor history and realtime synthetic candles are not reproduced.') }
 if(realtimeTickOption){response.realtimeTickOption=true;response.limitations.push('calc_on_every_tick applies to realtime bars only. This historical report evaluates elapsed bars and does not reproduce realtime tick orders or their performance.') }
 if(historicalLookaheadUsed){response.historicalLookahead=true;response.limitations.push('Historical lookahead_on may expose future higher-timeframe prices and repaint; not valid for trading signals or causal backtest evaluation. Only supplied elapsed context bars are available.') }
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
  const closed=response.strategy.trades,open=response.strategy.openTrades,profit=closed.reduce((n,t)=>n+t.profit,0),openCommission=open.reduce((n,t)=>n+t.commission,0),size=open.reduce((n,t)=>n+t.size,0)
  // Resin books the remaining entry commissions at fill time. Net profit
  // therefore equals closed trade profit minus still-open entry fees.
  response.strategy.openCommission=number(openCommission)
  if(closed.some(t=>[t.entry_price,t.exit_price,t.entry_time,t.exit_time,t.size,t.commission,t.profit].some(x=>x===null))||open.some(t=>[t.entry_price,t.entry_time,t.size,t.commission].some(x=>x===null))||!Number.isFinite(openCommission)||!Number.isFinite(s.realizedPnl)||Math.abs(openCommission-s.openCommission)>1e-7*Math.max(1,Math.abs(openCommission))||Math.abs(profit-openCommission-s.realizedPnl)>1e-7*Math.max(1,Math.abs(profit),Math.abs(openCommission))||Math.abs(size-s.posSize)>1e-8*Math.max(1,Math.abs(size)))stop('Strategy accounting mismatch')
 }
 return JSON.stringify(response)
}
globalThis.__peResinRun=execute
