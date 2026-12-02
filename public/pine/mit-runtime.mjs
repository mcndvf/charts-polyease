import {isFinancial,isDailyScalarFinancial,ECONOMIC_FIELDS,referencePeriodFromInterval,referencePeriodStart,referencePeriodEnd,referenceFrameInterval} from '../financial-symbols.mjs'
import {WORKSPACE_HISTORY_ROWS} from './runtime-limits.mjs'
// Independent, bounded numeric indicator interpreter. The MIT dependency is
// used for AST parsing only. No generated JS, eval, PineTS or network access.
import {parse} from '@opus-aether-ai/pine-transpiler'
import {assertExactAst,canonicalPineVersion} from './mit-syntax.mjs'
import {splitPineImports,validPineLibraries,libraryBody} from './libraries.mjs'
const finite=Number.isFinite
const fields=['open','high','low','close','volume']
const fail=msg=>{throw Error(msg)}
const name=n=>n?.type==='Identifier'?n.name:null
const member=n=>n?.type==='MemberExpression'&&!n.computed?name(n.object)+'.'+name(n.property):null
const callable=n=>name(n)||member(n)
const literal=n=>n?.type==='Literal'?n.value:fail('Literal argument required')
const numeric=x=>finite(x)?x:NaN
const scalarTypes=['float','int','bool','string']
const scalarValid=(kind,x)=>kind==='float'?typeof x==='number':kind==='int'?typeof x==='number'&&(Number.isNaN(x)||Number.isSafeInteger(x)):kind==='bool'?typeof x==='boolean':kind==='string'?typeof x==='string'&&x.length<=120:false
const nums=(a,b)=>finite(a)&&finite(b)
const operators={
 '+':(a,b)=>nums(a,b)?a+b:typeof a==='string'&&typeof b==='string'&&(a+b).length<=120?a+b:NaN,'-':(a,b)=>nums(a,b)?a-b:NaN,'*':(a,b)=>nums(a,b)?a*b:NaN,'/':(a,b)=>nums(a,b)&&b!==0?a/b:NaN,'%':(a,b)=>nums(a,b)&&b!==0?a%b:NaN,
 '>':(a,b)=>nums(a,b)&&a>b,'<':(a,b)=>nums(a,b)&&a<b,'>=':(a,b)=>nums(a,b)&&a>=b,'<=':(a,b)=>nums(a,b)&&a<=b,'==':(a,b)=>nums(a,b)?a===b:((typeof a==='boolean'&&typeof b==='boolean')||(typeof a==='string'&&typeof b==='string'))&&a===b,'!=':(a,b)=>nums(a,b)?a!==b:((typeof a==='boolean'&&typeof b==='boolean')||(typeof a==='string'&&typeof b==='string'))&&a!==b,
 'and':(a,b)=>bool(a)&&bool(b),'or':(a,b)=>bool(a)||bool(b)
}
function bool(v){if(typeof v!=='boolean')fail('Boolean condition required');return v}
function period(x){if(!Number.isInteger(x)||x<1||x>500)fail('Length must be an integer between 1 and 500');return x}
function smooth(values,n,kind){
 const out=[],window=[];let prev=NaN
 for(const v of values){
  if(finite(v)){window.push(v);if(window.length>n)window.shift()
   if(kind==='ema'&&finite(prev))prev+=(2/(n+1))*(v-prev)
   else if(kind==='rma'&&finite(prev))prev+=(v-prev)/n
   else if(window.length===n){
    const mean=window.reduce((s,x)=>s+x,0)/n
    if(['sma','rma','ema'].includes(kind))prev=mean
    if(kind==='wma')prev=window.reduce((s,x,i)=>s+x*(i+1),0)/(n*(n+1)/2)
    if(kind==='stdev')prev=Math.sqrt(window.reduce((s,x)=>s+(x-mean)**2,0)/n)
   }
  }
  out.push(prev)
 }
 return out
}
const versionPattern=/^\/\/@version=(5|6)[ \t]*\n/
export function evaluateMitIndicator(source,candles,{interval,now=Date.now(),alertReplay=false,contexts=[],economicContexts=[],symbol:baseSymbol,libraries=[],workspaceHistory=false}={}){
 const maxRows=workspaceHistory?WORKSPACE_HISTORY_ROWS:2000
 if(typeof source!=='string'||source.length>16384||!Array.isArray(candles)||candles.length<1||candles.length>maxRows)fail('Invalid input size')
 if(!validPineLibraries(libraries))fail('Invalid Pine library source pack')
 const prepared=canonicalPineVersion(source).trimStart().replace(/^(?:(?:[ \t]*\/\/(?![ \t]*@version\b)[^\n]*|[ \t]*)\n)+/,'')
 const {code,imports}=splitPineImports(prepared),version=versionPattern.exec(code)
 if(!version||/^\s*\/\/\s*@version\b/m.test(code.slice(version[0].length)))fail('Pine v5 or v6 required')
 const ast=parse(code)
 assertExactAst(code,ast)
 if(ast?.type!=='Program'||!ast.body?.length||ast.body.length>128)fail('Invalid program')
 const declaration=ast.body[0]?.expression
 if(declaration?.type!=='CallExpression'||name(declaration.callee)!=='indicator')fail('Only indicator declarations are supported')
 // Positional (title, shorttitle, overlay) or named arguments in any order,
 // as TradingView accepts. Display-only options are validated and returned;
 // they never change the calculation.
 let dynamicRequests=version[1]==='6',precision=null;const declarationOptions=new Set(),drawingLimits={line:50,box:50,label:50}
 const positional=['title','shorttitle','overlay']
 for(const [index,arg] of declaration.arguments.entries()){
  const named=arg.type==='AssignmentExpression'&&arg.operator==='='
  if(!named&&index>=positional.length)fail('Unsupported indicator option')
  const k=named?name(arg.left):positional[index]
  if(!k||declarationOptions.has(k))fail('Unsupported indicator option')
  const v=literal(named?arg.right:arg),limit=/^max_(lines|boxes|labels)_count$/.exec(k)
  if(limit){if(!Number.isSafeInteger(v)||v<1||v>500)fail('Drawing count limit');drawingLimits[{lines:'line',boxes:'box',labels:'label'}[limit[1]]]=v}
  else if(k==='title'||k==='shorttitle'){if(typeof v!=='string'||v.length>120)fail('Unsupported indicator option')}
  else if(k==='precision'){if(!Number.isSafeInteger(v)||v<0||v>16)fail('Unsupported indicator option');precision=v}
  else if(!['overlay','dynamic_requests'].includes(k)||typeof v!=='boolean')fail('Unsupported indicator option')
  declarationOptions.add(k);if(k==='dynamic_requests')dynamicRequests=v
 }
 if(!declarationOptions.has('title'))fail('Only indicator declarations are supported')
 const N=candles.length,constant=v=>Array(N).fill(v),vars=new Map()
 for(const f of fields)vars.set(f,candles.map(r=>numeric(r[f])))
 vars.set('hl2',candles.map(r=>(r.high+r.low)/2))
 vars.set('hlc3',candles.map(r=>(r.high+r.low+r.close)/3))
 vars.set('ohlc4',candles.map(r=>(r.open+r.high+r.low+r.close)/4))
 vars.set('bar_index',candles.map((_,i)=>i))
 vars.set('time',candles.map(r=>r.openTime))
 const trueRange=handleNa=>candles.map((r,i)=>i?Math.max(r.high-r.low,Math.abs(r.high-candles[i-1].close),Math.abs(r.low-candles[i-1].close)):handleNa?r.high-r.low:NaN)
 // Session-anchored VWAP. Charts data is 24x7 crypto in UTC, so the session
 // starts at 00:00 UTC; Resin uses the same session.isfirstbar anchor. Until
 // the first anchor the value is NA; an NA source leaves the sums unchanged.
 const sessionStart=candles.map(r=>Number.isSafeInteger(r.openTime)&&r.openTime%86400000===0)
 function vwapSeries(src,anchor=sessionStart){
  let pv=NaN,vol=NaN,anchored=false
  return src.map((s,i)=>{
   const x=numeric(s),v=numeric(candles[i].volume),a=anchor[i]
   if(Number.isNaN(x))return NaN
   if(a===true||typeof a==='number'&&finite(a)&&a!==0){pv=x*v;vol=v;anchored=true}
   else if(anchored){pv+=x*v;vol+=v}
   else return NaN
   return numeric(pv/vol)
  })
 }
 const higher=new Map(),events=[],conditions=[],functions=new Map(),arrays=new Map(),collections=new Map(),types=new Map(),objects=new Map(),methods=new Map(),contextInputs=new Map()
 let arrayCells=0
 const numericDefinitions=new Map()
 // Recompute the supported expression in the higher-timeframe context,
 // rather than calculating an indicator on repeated lower-timeframe values.
 function higherExpression(n,depth=0,budget={left:512}){
  if(!n||depth>24||--budget.left<0)fail('Context expression exceeds limit')
  const sub=x=>higherExpression(x,depth+1,budget)
  if(n.type==='Identifier'&&[...fields,'hl2','hlc3','ohlc4','bar_index'].includes(n.name))return n.name
  if(n.type==='Identifier'&&numericDefinitions.has(n.name))return '('+sub(numericDefinitions.get(n.name))+')'
  if(n.type==='Literal'&&finite(n.value)&&typeof n.value==='number')return String(n.value)
  if(n.type==='UnaryExpression'&&['+','-'].includes(n.operator))return '('+n.operator+sub(n.argument)+')'
  if(n.type==='BinaryExpression'&&['+','-','*','/','%'].includes(n.operator))return '('+sub(n.left)+n.operator+sub(n.right)+')'
  if(n.type==='MemberExpression'&&n.computed&&Number.isInteger(literal(n.property))&&n.property.value>=0&&n.property.value<=2000)return '('+sub(n.object)+')['+n.property.value+']'
  if(n.type==='CallExpression'&&['ta.sma','ta.ema','ta.rma','ta.wma','ta.stdev','ta.rsi','ta.change','ta.atr','ta.roc','ta.cci','ta.highest','ta.lowest','ta.stoch','ta.vwma','ta.variance','ta.dev','ta.linreg','ta.mom','ta.cum','math.sum','math.abs','math.sqrt','math.log','math.min','math.max','math.avg','math.pow','nz'].includes(callable(n.callee)))return callable(n.callee)+'('+n.arguments.map(sub).join(',')+')'
  fail('Unsupported higher timeframe expression; use numeric OHLCV and supported TA')
 }
 function higherSeries(target,expression){
  if(!Number.isSafeInteger(interval)||interval<=0||target<=interval||target%interval||candles.some((r,i)=>r.openTime%interval||i&&r.openTime!==candles[i-1].openTime+interval))fail('Higher timeframe requires aligned continuous base bars and a larger divisible interval')
  const code=higherExpression(expression),key=target+':'+code
  if(higher.has(key))return higher.get(key)
  let current=null
  const buckets=[],indices=[]
  for(const r of candles){
   const t=r.openTime,bucket=Math.floor(t/target)*target
   if(!current||current.openTime!==bucket)current={openTime:bucket,first:t,open:r.open,high:r.high,low:r.low,close:r.close,volume:r.volume}
   else{current.high=Math.max(current.high,r.high);current.low=Math.min(current.low,r.low);current.close=r.close;current.volume+=r.volume}
   if(current.first===bucket&&t+interval===bucket+target&&t+interval<=now)buckets.push({...current})
   indices.push(buckets.length-1)
  }
  // No complete higher bucket yet means every output is unavailable.
  const values=buckets.length?evaluateMitIndicator('//@version='+version[1]+'\nindicator("Higher context")\nplot('+code+')',buckets,{interval:target,now}).plots[0].points.map(p=>p.value===null?NaN:p.value):[]
  const out=indices.map(i=>i<0?NaN:values[i])
  higher.set(key,out);return out
 }

 // Explicit offline external datasets only. Map the last fully available
 // context bar to the base bar's closing timestamp; never fetch data.
 function externalSeries(symbol,target,expression){
  const matches=contexts.filter(c=>c.symbol===symbol&&c.interval===target)
  if(matches.length!==1)fail('External market context not supplied')
  const rows=matches[0].candles,period=referencePeriodFromInterval(target),reference=matches[0].reference===true&&isFinancial(symbol)&&!!period,scalar=matches[0].scalar===true&&isDailyScalarFinancial(symbol)
  if(!Number.isSafeInteger(interval)||interval<=0||!reference&&(target<interval||target%interval||candles.some(r=>r.openTime%interval)))fail('Unsupported external timeframe alignment')
  if(!Array.isArray(rows)||!rows.length||rows.length>maxRows||rows.some((r,i)=>!Number.isSafeInteger(r.openTime)||(reference?referencePeriodStart(r.openTime,period)!==r.openTime:r.openTime%target)||i&&(reference?r.openTime<=rows[i-1].openTime:r.openTime!==rows[i-1].openTime+target)||(scalar?[]:reference?fields.filter(f=>f!=='volume'):fields).some(f=>!finite(r[f]))))fail('Invalid external market context')
  const code=higherExpression(expression),key='external:'+JSON.stringify([symbol,target,code])
  if(higher.has(key))return higher.get(key)
  const endOf=r=>reference?referencePeriodEnd(r.openTime,period):r.openTime+target
  const elapsed=rows.filter(r=>endOf(r)<=now)
  const values=elapsed.length?evaluateMitIndicator('//@version='+version[1]+'\nindicator("External context")\nplot('+code+')',elapsed,{interval:target,now}).plots[0].points.map(p=>p.value===null?NaN:p.value):[]
  let j=-1
  const out=candles.map(r=>{
   const end=Math.min(now,r.endExclusive??r.openTime+interval)
   while(j+1<elapsed.length&&endOf(elapsed[j+1])<=end)j++
   if(j<0||!reference&&end>=elapsed[j].openTime+2*target)return NaN
   return values[j]
  })
  higher.set(key,out);return out
 }

 // Explicit lower-period context. No synthetic intrabars or use of a
 // candle which was not yet closed at the base bar's observation boundary.
 function lowerSeries(symbol,target,expression){
  if(!Number.isSafeInteger(interval)||!Number.isSafeInteger(target)||target>=interval||interval%target||candles.some(r=>r.openTime%interval))fail('Invalid lower timeframe alignment')
  const matches=contexts.filter(c=>c.symbol===symbol&&c.interval===target)
  if(matches.length!==1)fail('Lower timeframe context not supplied')
  const rows=matches[0].candles
  if(!Array.isArray(rows)||!rows.length||rows.length>maxRows||rows.some((r,i)=>!Number.isSafeInteger(r.openTime)||r.openTime%target||i&&r.openTime!==rows[i-1].openTime+target||fields.some(f=>!finite(r[f]))))fail('Invalid lower timeframe context')
  const code=higherExpression(expression),key='lower:'+JSON.stringify([symbol,target,code])
  if(higher.has(key))return higher.get(key)
  const elapsed=rows.filter(r=>r.openTime+target<=now)
  const values=elapsed.length?evaluateMitIndicator('//@version='+version[1]+'\nindicator("Lower context")\nplot('+code+')',elapsed,{interval:target,now}).plots[0].points.map(p=>p.value===null?NaN:p.value):[]
  let j=0
  const snapshots=candles.map(r=>{
   const end=Math.min(now,r.openTime+interval),a=[]
   while(j<elapsed.length&&elapsed[j].openTime<r.openTime)j++
   while(j<elapsed.length&&elapsed[j].openTime+target<=end){a.push(values[j++]);if(a.length>2000)fail('Intrabar capacity exceeded')}
   return a
  })
  arrayCells+=snapshots.reduce((n,a)=>n+a.length,0)
  if(arrayCells>262144)fail('Collection history budget exceeded')
  higher.set(key,snapshots);return snapshots
 }
 const requestFrames={'1':60000,'5':300000,'15':900000,'30':1800000,'60':3600000,'240':14400000,'D':86400000,'1D':86400000}
 function lowerRequest(args,expression){
  if(args.length!==3)fail('Only explicit lower timeframe requests supported')
  const symbols=contextSelector(args[0],'symbol'),timeframes=contextSelector(args[1],'timeframe'),cache=new Map()
  return symbols.map((s,i)=>{
   const symbol=s??baseSymbol,frame=timeframes[i],target=requestFrames[frame],key=JSON.stringify([symbol,target])
   if(!symbol||!Object.hasOwn(requestFrames,frame))fail('Unknown lower timeframe context')
   if(!cache.has(key)){if(cache.size>=4)fail('Context selector exceeds four contexts');cache.set(key,lowerSeries(symbol,target,expression))}
   return cache.get(key)[i]
  })
 }
 function contextSelector(n,kind,depth=0){
  if(depth>12||!n)fail('Context selector complexity exceeded')
  if(kind==='symbol'&&member(n)==='syminfo.tickerid')return constant(null)
  if(n.type==='Literal'&&typeof n.value==='string'&&n.value.length<=120&&n.value)return constant(n.value)
  if(n.type==='Identifier'&&contextInputs.has(n.name)){
   const input=contextInputs.get(n.name);if(input.kind!==kind)fail('Wrong context input type')
   return constant(input.value)
  }
  if(n.type==='ConditionalExpression'&&dynamicRequests){
   const cond=expr(n.test,{stateful:false}),a=contextSelector(n.consequent,kind,depth+1),b=contextSelector(n.alternate,kind,depth+1)
   return cond.map((v,i)=>bool(v)?a[i]:b[i])
  }
  fail('Unsupported context selector')
 }

 let nodes=0
 function expr(n,{stateful=true,depth=0,scope=vars,funcs=functions,active=null}={}){
  if(!n||++nodes>512||depth>32)fail('Unsupported expression complexity')
  const child=(a,allow=stateful,mask=active)=>expr(a,{stateful:allow,depth:depth+1,scope,funcs,active:mask})
  if(n.type==='Literal'){
   if(n.kind==='na')return constant(NaN)
   if(typeof n.value==='number'&&finite(n.value)||typeof n.value==='boolean'||typeof n.value==='string'&&n.value.length<=120)return constant(n.value)
   fail('Unsupported literal')
  }
  if(n.type==='Identifier'){if(!scope.has(n.name))fail('Unknown identifier: '+n.name);return scope.get(n.name)}
  if(n.type==='MemberExpression'&&!n.computed){
   const object=objects.get(name(n.object))
   if(object&&scope===vars){
    const series=object.fields.get(name(n.property));if(!series)fail('Unknown object field');return series
   }
   const value=scope.get(name(n.object)+'.'+name(n.property))
   if(value)return value
  }
  if(member(n)==='ta.vwap'){
   if(!stateful)fail('Conditionally evaluated TA unsupported')
   return vwapSeries(vars.get('hlc3'))
  }
  if(member(n)==='ta.tr'){
   if(!stateful)fail('Conditionally evaluated TA unsupported')
   return trueRange(false)
  }
  if(n.type==='MemberExpression'&&n.computed){
   const k=literal(n.property);if(!Number.isInteger(k)||k<0||k>2000)fail('Only literal history offsets supported')
   const a=child(n.object,stateful,null);return a.map((_,i)=>i>=k?a[i-k]:NaN)
  }
  if(n.type==='UnaryExpression'){
   const a=child(n.argument)
   if(n.operator==='-')return a.map(x=>-numeric(x))
   if(n.operator==='+')return a.map(numeric)
   if(n.operator==='not')return a.map((x,i)=>active&&!active[i]?false:!bool(x))
   fail('Unsupported unary operator')
  }
  if(n.type==='BinaryExpression'){
   if(!Object.hasOwn(operators,n.operator))fail('Unsupported operator')
   const a=child(n.left),b=child(n.right,!['and','or'].includes(n.operator)&&stateful)
   return a.map((x,i)=>active&&!active[i]?NaN:operators[n.operator](x,b[i]))
  }
  if(n.type==='SwitchExpression'){
   const discriminant=n.discriminant?child(n.discriminant):null,cases=n.cases
   if(!cases.length||cases.length>16||cases.some((c,i)=>c.test===null&&i!==cases.length-1))fail('Invalid switch cases')
   const branches=cases.map(c=>({test:c.test?child(c.test,false):null,value:child(c.consequent,false)}))
   return Array.from({length:N},(_,i)=>{
    for(const b of branches)if(!b.test||(discriminant?operators['=='](discriminant[i],b.test[i]):bool(b.test[i])))return b.value[i]
    return NaN
   })
  }
  if(n.type==='ConditionalExpression'){
   const c=child(n.test),yes=c.map((v,i)=>(!active||active[i])&&bool(v)),no=c.map((v,i)=>(!active||active[i])&&!bool(v))
   const a=child(n.consequent,false,yes),b=child(n.alternate,false,no)
   return c.map((v,i)=>active&&!active[i]?NaN:yes[i]?a[i]:b[i])
  }
  if(n.type!=='CallExpression')fail('Unsupported expression '+n.type)
  const fn=callable(n.callee),args=n.arguments
  if(n.callee?.type==='MemberExpression'&&!n.callee.computed&&objects.has(name(n.callee.object))){
   if(scope!==vars||args.length)fail('Unsupported object method arguments')
   const object=objects.get(name(n.callee.object)),method=methods.get(object.type+'.'+name(n.callee.property))
   if(!method)fail('Unknown numeric object method')
   const local=new Map(method.scope)
   for(const [key,value] of object.fields)local.set(method.receiver+'.'+key,value)
   return expr(method.body,{stateful,depth:depth+1,scope:local,funcs:method.funcs,active})
  }
  if(funcs.has(fn)){
   return invokeFunction(funcs.get(fn),args,{stateful,depth,scope,funcs,active},false)
  }
  if(fn==='request.economic'){
   if(!stateful||scope!==vars||args.length!==2||args.some(a=>a.type!=='Literal'||typeof a.value!=='string'))fail('Economic requests require literal country and field with default gaps');
   const field=args.map(a=>a.value).join(':');
   if(!Object.hasOwn(ECONOMIC_FIELDS,field))fail('Unsupported economic field: '+field);
   const matches=economicContexts.filter(c=>c.field===field);
   if(matches.length!==1)fail('Economic context not supplied');
   let j=-1;const points=matches[0].points;
   return candles.map(r=>{
    const end=Math.min(now,r.endExclusive??r.openTime+interval);
    while(j+1<points.length&&points[j+1].availableAt<=end)j++;
    return j<0||points[j].value===null?NaN:points[j].value;
   });
  }
  if(fn==='request.security'){
   const frames=requestFrames
   if(!stateful||scope!==vars||args.length!==3)fail('Only explicit offline numeric contexts with default lookahead_off are supported')
   const symbols=contextSelector(args[0],'symbol'),timeframes=contextSelector(args[1],'timeframe'),series=new Map()
   return symbols.map((symbol,i)=>{
    const frame=timeframes[i];const refSymbol=symbol??baseSymbol;if(!Object.hasOwn(frames,frame)&&!(isFinancial(refSymbol)&&referenceFrameInterval(frame)))fail('Unsupported context timeframe')
    const key=JSON.stringify([symbol,frame])
    if(!series.has(key)){
     if(series.size>=4)fail('Context selector exceeds four contexts')
     const target=isFinancial(refSymbol)?referenceFrameInterval(frame):frames[frame]
     if(isFinancial(refSymbol)&&target!==interval||isFinancial(refSymbol)&&refSymbol!==baseSymbol)series.set(key,externalSeries(refSymbol,target,args[2]))
     else series.set(key,target<interval?lowerSeries(symbol??baseSymbol,target,args[2]).map(a=>a.length?a.at(-1):NaN):symbol===null||symbol===baseSymbol?(target===interval?(higherExpression(args[2]),child(args[2])):higherSeries(target,args[2])):externalSeries(symbol,target,args[2]))
    }
    return series.get(key)[i]
   })
  }
  const receiver=name(n.callee?.object),operation=name(n.callee?.property)
  if(receiver&&arrays.has(scope===vars?receiver:scope.get('@ref:'+receiver))&&['size','get','sum','avg','min','max','first','last'].includes(operation)){
   return expr({type:'CallExpression',callee:{type:'MemberExpression',object:{type:'Identifier',name:'array'},property:{type:'Identifier',name:operation},computed:false},arguments:[{type:'Identifier',name:receiver},...args]},{stateful,depth:depth+1,scope,funcs,active})
  }
  if(fn?.startsWith('map.')||fn?.startsWith('matrix.')){
   if(!stateful)fail('Collection reads require unconditional evaluation')
   const c=collections.get(scope===vars?name(args[0]):scope.get('@ref:'+name(args[0]))),[ns,kind]=fn.split('.')
   if(!c||c.ns!==ns)fail('Unknown collection')
   if(ns==='map'){
    if(kind==='size'&&args.length===1)return c.snapshots.map(a=>a.size)
    if(!['get','contains'].includes(kind)||args.length!==2)fail('Unsupported map read')
    const keys=child(args[1]);if(keys.some(k=>!scalarValid(c.keyType,k)||typeof k==='number'&&!finite(k)))fail('Invalid map key')
    return c.snapshots.map((a,i)=>{const key=keys[i];if(kind==='contains')return a.has(key);if(a.has(key))return a.get(key);if(['float','int'].includes(c.valueType))return NaN;if(c.valueType==='bool'&&version[1]==='6')return false;fail('Missing nonnumeric map value')})
   }
   if(kind==='rows'&&args.length===1)return constant(c.rows)
   if(kind==='columns'&&args.length===1)return constant(c.cols)
   if(kind==='get'&&args.length===3){
    const r=child(args[1]),col=child(args[2])
    return c.snapshots.map((a,i)=>{const j=r[i],k=col[i];if(!Number.isSafeInteger(j)||!Number.isSafeInteger(k)||j<0||j>=c.rows||k<0||k>=c.cols)fail('Matrix index out of bounds');return a[j*c.cols+k]})
   }
   if(['sum','avg','min','max'].includes(kind)&&args.length===1&&['float','int'].includes(c.valueType))return c.snapshots.map(a=>{
    const v=a.filter(finite);if(!v.length)return NaN
    if(kind==='min'||kind==='max')return Math[kind](...v)
    const total=v.reduce((s,x)=>s+x,0);return kind==='avg'?total/v.length:total
   })
   fail('Unsupported matrix read')
  }
  if(fn?.startsWith('array.')){
   if(!stateful&&!active)fail('Array reads require a conditional mask or unconditional evaluation')
   const array=arrays.get(scope===vars?name(args[0]):scope.get('@ref:'+name(args[0]))),kind=fn.slice(6)
   if(!array)fail('Unknown array')
   const {snapshots,type}=array
   const index=kind==='get'&&args.length===2?child(args[1]):null
   if(!index&&(args.length!==1||!['size','sum','avg','min','max','first','last'].includes(kind)))fail('Unsupported numeric array read')
   return snapshots.map((a,i)=>{
    if(active&&!active[i])return NaN
    if(kind==='size')return a.length
    if(kind==='get'){const j=index[i];if(!Number.isSafeInteger(j)||j<0||j>=a.length)fail('Array index out of bounds');return a[j]}
    if(kind==='first'||kind==='last'){if(!a.length)fail('Empty array access');return kind==='first'?a[0]:a.at(-1)}
    if(!['int','float'].includes(type))fail('Numeric array operation requires numeric elements')
    const values=a.filter(finite)
    if(!values.length)return NaN
    if(kind==='sum'||kind==='avg'){const total=values.reduce((s,x)=>s+x,0);return kind==='sum'?total:total/values.length}
    return kind==='min'?Math.min(...values):Math.max(...values)
   })
  }
  if(fn==='str.tostring'&&args.length===1)return child(args[0]).map(v=>typeof v==='number'?(finite(v)?String(v):'NaN'):String(v))
  if(fn==='str.length'&&args.length===1)return child(args[0]).map((v,i)=>{if(active&&!active[i])return NaN;if(typeof v!=='string')fail('String required');return v.length})
  if(['int','float'].includes(fn)&&args.length===1)return child(args[0]).map((v,i)=>{if(active&&!active[i])return NaN;if(typeof v!=='number')fail('Numeric cast requires number');return fn==='int'?Math.trunc(v):v})
  if(fn==='input.source'){
   const sourceName=name(args[0]),allowed=[...fields,'hl2','hlc3','ohlc4']
   if(!allowed.includes(sourceName)||args.length>2)fail('Input source requires a built-in OHLCV source')
   if(args.length===2){const a=args[1];if(typeof literal(a.type==='AssignmentExpression'&&a.operator==='='&&name(a.left)==='title'?a.right:a)!=='string')fail('Invalid input source title')}
   return vars.get(sourceName)
  }
  if(['input.int','input.float','input.bool'].includes(fn)){
   const v=literal(args[0]);if(fn==='input.bool'?typeof v!=='boolean':!finite(v)||fn==='input.int'&&!Number.isInteger(v))fail('Invalid input default')
   const seen=new Set()
   for(const a of args.slice(1)){
    if(a.type==='Literal'&&typeof a.value==='string'&&!seen.has('title')){seen.add('title');continue}
    if(a.type!=='AssignmentExpression'||a.operator!=='=')fail('Unsupported input option')
    const k=name(a.left),x=literal(a.right)
    // group, inline and tooltip only arrange TradingView's settings dialog;
    // confirm only prompts there. None affects the calculated default.
    if(seen.has(k)||!['title','minval','maxval','step','group','inline','tooltip','confirm'].includes(k)||(k==='confirm'?typeof x!=='boolean':['title','group','inline','tooltip'].includes(k)?typeof x!=='string'||x.length>240:!finite(x)))fail('Unsupported input option')
    seen.add(k);if(k==='minval'&&v<x||k==='maxval'&&v>x||k==='step'&&x<=0)fail('Invalid input range')
   }
   return constant(v)
  }
  if(fn==='na'&&args.length===1)return child(args[0]).map(v=>typeof v==='number'&&!finite(v))
  if(fn==='nz'&&(args.length===1||args.length===2)){
   const a=child(args[0]),b=args.length===2?child(args[1]):constant(0);return a.map((v,i)=>finite(v)?v:numeric(b[i]))
  }
  const unaryMath={abs:Math.abs,sqrt:Math.sqrt,log:Math.log,log10:Math.log10,exp:Math.exp,ceil:Math.ceil,floor:Math.floor,round:Math.round,sign:Math.sign,sin:Math.sin,cos:Math.cos,tan:Math.tan,asin:Math.asin,acos:Math.acos,atan:Math.atan}
  if(fn?.startsWith('math.')&&Object.hasOwn(unaryMath,fn.slice(5))&&args.length===1)return child(args[0]).map(v=>numeric(unaryMath[fn.slice(5)](numeric(v))))
  if(['math.min','math.max','math.avg','math.pow'].includes(fn)){
   if(args.length<2||args.length>16||fn==='math.pow'&&args.length!==2)fail('Invalid math argument count')
   const series=args.map(a=>child(a))
   return Array.from({length:N},(_,i)=>{const a=series.map(v=>numeric(v[i]));return a.every(finite)?numeric(fn==='math.avg'?a.reduce((s,v)=>s+v,0)/a.length:Math[fn.slice(5)](...a)):NaN})
  }
  if((!fn?.startsWith('ta.')&&fn!=='math.sum')||!stateful)fail('Unsupported or conditionally evaluated call: '+fn)
  const kind=fn.slice(fn==='math.sum'?5:3)
  if(kind==='vwap'&&(args.length===1||args.length===2)&&args.every(a=>a.type!=='AssignmentExpression'||['source','anchor'].includes(name(a.left)))){
   const named=k=>args.find(a=>a.type==='AssignmentExpression'&&name(a.left)===k)?.right
   const src=named('source')??args.find(a=>a.type!=='AssignmentExpression')
   const anchor=named('anchor')??(args.length===2&&args[1].type!=='AssignmentExpression'?args[1]:null)
   if(!src||args.length===2&&!anchor)fail('Unsupported TA function: '+fn)
   return vwapSeries(child(src),anchor?child(anchor):sessionStart)
  }
  if(['cross','crossover','crossunder'].includes(kind)&&args.length===2){
   const a=child(args[0]),b=child(args[1]);return a.map((x,i)=>i>0&&nums(x,b[i])&&nums(a[i-1],b[i-1])&&((kind!=='crossunder'&&x>b[i]&&a[i-1]<=b[i-1])||(kind!=='crossover'&&x<b[i]&&a[i-1]>=b[i-1])))
  }
  if(kind==='barssince'&&args.length===1){
   let count=NaN
   return child(args[0]).map(v=>{count=bool(v)?0:count+1;return count})
  }
  if(kind==='valuewhen'&&args.length===3){
   const occurrence=literal(args[2])
   if(!Number.isSafeInteger(occurrence)||occurrence<0||occurrence>499)fail('Valuewhen requires bounded literal occurrence')
   const cond=child(args[0]),src=child(args[1]),history=[]
   return cond.map((v,i)=>{if(bool(v)){history.push(numeric(src[i]));if(history.length>occurrence+1)history.shift()}return history.length>occurrence?history[history.length-1-occurrence]:NaN})
  }
  function fixedLength(arg){
   const lens=child(arg),len=period(lens[0]);if(!lens.every(x=>x===len))fail('Dynamic length unsupported');return len
  }
  if(kind==='atr'&&args.length===1)return smooth(trueRange(true),fixedLength(args[0]),'rma')
  if(kind==='tr'&&args.length===1){const v=literal(args[0]);if(typeof v!=='boolean')fail('True range requires literal boolean');return trueRange(v)}
  if(kind==='change'&&args.length===1){const a=child(args[0]);return a.map((v,i)=>i&&nums(v,a[i-1])?v-a[i-1]:NaN)}
  if(kind==='cum'&&args.length===1){
   const a=child(args[0]);let total=0
   const first=a.findIndex(finite)
   if(first>=0&&a.slice(first).some(v=>!finite(v)))fail('Cumulative source contains internal NA')
   return a.map(v=>finite(v)?total+=v:NaN)
  }
  // Windowed functions use a complete, finite window; incomplete warmup is
  // explicitly NA. Reject internal missing source values instead of silently
  // assuming a vendor-specific NA policy.
  function completeWindows(a,len,fn){
   const first=a.findIndex(finite)
   if(first>=0&&a.slice(first).some(x=>!finite(x)))fail('Window source contains internal NA')
   return a.map((_,i)=>{
    if(i+1<len)return NaN
    const w=a.slice(i+1-len,i+1)
    return w.every(finite)?fn(w,i):NaN
   })
  }
  if(kind==='stoch'&&args.length===4){
   const src=child(args[0]),hi=child(args[1]),lo=child(args[2]),len=fixedLength(args[3])
   const highs=completeWindows(hi,len,w=>Math.max(...w)),lows=completeWindows(lo,len,w=>Math.min(...w))
   if(src.some(x=>!finite(x)))fail('Stochastic source contains NA')
   return src.map((x,i)=>nums(highs[i],lows[i])&&highs[i]!==lows[i]?100*(x-lows[i])/(highs[i]-lows[i]):NaN)
  }
  if(kind==='linreg'&&args.length===3){
   const a=child(args[0]),len=fixedLength(args[1]),offset=literal(args[2])
   if(len<2||!Number.isSafeInteger(offset)||Math.abs(offset)>500)fail('Invalid linear regression length or offset')
   const meanX=(len-1)/2,den=len*(len*len-1)/12
   return completeWindows(a,len,w=>{const mean=w.reduce((s,v)=>s+v,0)/len,slope=w.reduce((s,v,i)=>s+(i-meanX)*(v-mean),0)/den;return mean+slope*(len-1-offset-meanX)})
  }
  if(['highest','lowest'].includes(kind)&&args.length===1){
   return completeWindows(vars.get(kind==='highest'?'high':'low'),fixedLength(args[0]),w=>kind==='highest'?Math.max(...w):Math.min(...w))
  }
  if(!['sma','ema','rma','wma','stdev','rsi','change','roc','cci','highest','lowest','sum','variance','dev','vwma','mom'].includes(kind)||args.length!==2||kind==='sum'&&fn!=='math.sum')fail('Unsupported TA function: '+fn)
  const a=child(args[0]),len=fixedLength(args[1])
  if(kind==='sum')return completeWindows(a,len,w=>w.reduce((s,v)=>s+v,0))
  if(kind==='variance'||kind==='dev')return completeWindows(a,len,w=>{const m=w.reduce((s,v)=>s+v,0)/len;return w.reduce((s,v)=>s+(kind==='variance'?(v-m)**2:Math.abs(v-m)),0)/len})
  if(kind==='vwma')return completeWindows(a,len,(w,i)=>{const vol=candles.slice(i+1-len,i+1).map(r=>r.volume),total=vol.reduce((s,v)=>s+v,0);return total>0?w.reduce((s,v,j)=>s+v*vol[j],0)/total:NaN})
  if(kind==='mom')return a.map((x,i)=>i>=len&&nums(x,a[i-len])?x-a[i-len]:NaN)
  if(kind==='change')return a.map((x,i)=>i>=len&&nums(x,a[i-len])?x-a[i-len]:NaN)
  if(kind==='roc')return a.map((x,i)=>i>=len&&nums(x,a[i-len])&&a[i-len]!==0?100*(x/a[i-len]-1):NaN)
  if(kind==='highest'||kind==='lowest')return completeWindows(a,len,w=>kind==='highest'?Math.max(...w):Math.min(...w))
  if(kind==='cci')return completeWindows(a,len,w=>{
   const mean=w.reduce((x,y)=>x+y,0)/len,dev=w.reduce((x,y)=>x+Math.abs(y-mean),0)/len
   return dev?(w.at(-1)-mean)/(.015*dev):NaN
  })
  if(kind==='rsi'){
   // Bounded numeric subset: reject discontinuous RSI source rather than
   // silently replacing Pine's NA-aware change semantics.
   const first=a.findIndex(finite);if(first>=0&&a.slice(first).some(x=>!finite(x)))fail('RSI source contains internal NA')
   const delta=a.map((x,i)=>i&&nums(x,a[i-1])?x-a[i-1]:NaN)
   const up=smooth(delta.map(x=>Math.max(x,0)),len,'rma'),down=smooth(delta.map(x=>Math.max(-x,0)),len,'rma')
   return up.map((x,i)=>nums(x,down[i])?down[i]===0?(x===0?NaN:100):100-100/(1+x/down[i]):NaN)
  }
  return smooth(a,len,kind)
 }
 const plots=[]
 function invokeFunction(f,args,options,wantTuple){
  if(args.length!==f.params.length)fail('Function argument count mismatch')
  const local=new Map(f.scope)
  f.params.forEach((p,i)=>{const a=args[i],id=name(a),ref=options.scope.get('@ref:'+id)??(options.scope===vars&&(arrays.has(id)||collections.has(id))?id:null);if(ref){if(f.paramTypes?.[i])fail('Scalar parameter cannot receive reference');local.delete(p);local.set('@ref:'+p,ref)}else{const value=expr(a,{...options,depth:options.depth+1});if(f.paramTypes?.[i]&&value.some(v=>!scalarValid(f.paramTypes[i],v)))fail('Function argument type mismatch');local.set(p,value)}})
  const localNames=new Set(f.params)
  const opt={stateful:options.stateful,depth:options.depth+1,scope:local,funcs:f.funcs,active:options.active}
  let result=f.body
  if(result.type==='BlockStatement'){
   const b=result.body
   if(!b.length||b.length>16)fail('Function block limit')
   for(const stmt of b.slice(0,-1)){
    const id=name(stmt.id)
    if(stmt.type!=='VariableDeclaration'||stmt.kind!=='let'||stmt.typeAnnotation||!id||localNames.has(id)||reserved.has(id))fail('Only immutable local function declarations supported')
    local.set(id,expr(stmt.init,opt));localNames.add(id)
   }
   if(b.at(-1).type!=='ExpressionStatement')fail('Function requires final expression')
   result=b.at(-1).expression
  }
  if(result.type==='ArrayExpression'){
   if(!wantTuple||result.elements.length<2||result.elements.length>8)fail('Function tuple must be destructured')
   return result.elements.map(e=>expr(e,opt))
  }
  if(wantTuple)fail('Function did not return a tuple')
  return expr(result,opt)
 }
 const reserved=new Set(['indicator','strategy','plot','hline','color','line','box','label','table','fill','position','barstate','runtime','str','int','float','alertcondition','na','nz','ta','math','input','request','syminfo','barmerge','array','map','matrix'])
 // One bounded float array block. Mutations must be contiguous before any reads,
 // and are executed in source order on each bar, not vectorized across bars.
 // Historical references, aliasing and nested conditional mutation are not accepted.
 function arrayBlock(stmt,body,start){
  const id=name(stmt.id),args=stmt.init.arguments,persistent=stmt.kind==='var',constructor=callable(stmt.init.callee),type=constructor==='array.new'?stmt.init.typeArguments?.[0]?.name:constructor.slice(10)
  if(!id||vars.has(id)||functions.has(id)||arrays.has(id)||collections.has(id)||types.has(id)||objects.has(id)||contextInputs.has(id)||drawingIds.has(id)||plotIds.has(id)||reserved.has(id)||stmt.typeAnnotation&&(stmt.typeAnnotation.name!=='array'||stmt.typeAnnotation.arguments?.length!==1||stmt.typeAnnotation.arguments[0].name!==type)||arrays.size>=4||args.length>2)fail('Invalid numeric array declaration')
  if(!scalarTypes.includes(type)||constructor==='array.new'&&stmt.init.typeArguments?.length!==1)fail('Unsupported array element type')
  const size=args.length?literal(args[0]):0
  if(!Number.isSafeInteger(size)||size<0||size>512)fail('Array initial size exceeds limit')
  const init=args.length===2?expr(args[1]):constant(type==='bool'?false:type==='string'?'':NaN)
  if(init.some(v=>!scalarValid(type,v))||size&&args.length<2&&['bool','string'].includes(type))fail('Array initial value requires explicit supported type')
  const ops=[],aliases=new Set([id]);let j=start
  while(j+1<body.length){
   const next=body[j+1],conditional=next.type==='IfStatement'
   if(next.type==='VariableDeclaration'&&next.kind==='let'&&!next.typeAnnotation&&aliases.has(name(next.init))){
    const a=name(next.id);if(!a||aliases.has(a)||vars.has(a)||functions.has(a)||arrays.has(a)||collections.has(a)||types.has(a)||objects.has(a)||contextInputs.has(a)||drawingIds.has(a)||plotIds.has(a)||reserved.has(a)||aliases.size>=8)fail('Invalid array alias');aliases.add(a);j++;continue
   }
   const call=conditional?next.consequent?.body?.[0]?.expression:next.expression,fn=callable(call?.callee),a=call?.arguments??[]
   if(!fn?.startsWith('array.')||!aliases.has(name(a[0])))break
   let condition=null
   if(conditional){
    const t=next.test,call=t?.left
    if(next.alternate||next.consequent.body.length!==1||t?.type!=='BinaryExpression'||!['>','>=','<','<=','==','!='].includes(t.operator)||callable(call?.callee)!=='array.size'||call.arguments.length!==1||!aliases.has(name(call.arguments[0])))fail('Unsupported array mutation condition')
    const threshold=expr(t.right)
    if(threshold.some(v=>!Number.isSafeInteger(v)||v<0||v>512))fail('Array condition bound')
    condition=(a,i)=>operators[t.operator](a.length,threshold[i])
   }
   const kind=fn.slice(6),arity={push:2,unshift:2,pop:1,shift:1,clear:1,set:3,remove:2,insert:3,reverse:1}
   if(!Object.hasOwn(arity,kind)||a.length!==arity[kind]||ops.length>=16)fail('Unsupported array mutation')
   const inputs=a.slice(1).map(v=>expr(v))
   if(inputs.some((v,k)=>v.some(x=>!scalarValid(['set','remove','insert'].includes(kind)&&k===0?'int':type,x))))fail('Invalid array argument type')
   ops.push({kind,inputs,condition});j++
  }
  let a=[];const snapshots=[]
  for(let i=0;i<N;i++){
   if(!persistent||i===0)a=Array(size).fill(init[i])
   for(const {kind,inputs,condition} of ops){
    if(condition&&!condition(a,i))continue
    const x=inputs[0]?.[i],y=inputs[1]?.[i]
    if(['set','remove','insert'].includes(kind)&&(!Number.isSafeInteger(x)||x<0||x>a.length||kind!=='insert'&&x===a.length))fail('Array index out of bounds')
    if((kind==='pop'||kind==='shift')&&!a.length)fail('Empty array access')
    if(kind==='push')a.push(x)
    else if(kind==='unshift')a.unshift(x)
    else if(kind==='pop')a.pop()
    else if(kind==='shift')a.shift()
    else if(kind==='clear')a.length=0
    else if(kind==='set')a[x]=y
    else if(kind==='remove')a.splice(x,1)
    else if(kind==='insert')a.splice(x,0,y)
    else if(kind==='reverse')a.reverse()
    if(a.length>512)fail('Array capacity exceeded')
   }
   arrayCells+=a.length
   if(arrayCells>262144)fail('Array history budget exceeded')
   snapshots.push(a.slice())
  }
  for(const alias of aliases)arrays.set(alias,{type,snapshots});return j
 }
 // Fixed-shape numeric matrices and string-keyed float maps. Only contiguous
 // unconditional mutations are accepted; snapshots are bounded and never aliased.
 function collectionBlock(stmt,body,start){
  const id=name(stmt.id),call=stmt.init,ns=callable(call.callee).split('.')[0],args=call.arguments,signature=call.typeArguments?.map(t=>t.name)??[],keyType=ns==='map'?signature[0]:null,valueType=signature.at(-1)
  if(!id||vars.has(id)||functions.has(id)||arrays.has(id)||collections.has(id)||types.has(id)||objects.has(id)||contextInputs.has(id)||drawingIds.has(id)||plotIds.has(id)||reserved.has(id)||stmt.typeAnnotation||collections.size>=4||signature.length!==(ns==='map'?2:1)||!scalarTypes.includes(valueType)||ns==='map'&&!['int','string'].includes(keyType))fail('Unsupported collection declaration')
  let rows=0,cols=0,init=null
  if(ns==='map'){if(args.length)fail('Map constructor takes no arguments')}
  else{
   if(args.length<2||args.length>3)fail('Matrix constructor requires dimensions')
   rows=literal(args[0]);cols=literal(args[1])
   if(![rows,cols].every(v=>Number.isSafeInteger(v)&&v>=1&&v<=32)||rows*cols>512)fail('Matrix shape exceeds limit')
   init=args.length===3?expr(args[2]):constant(NaN)
   if(init.some(v=>!scalarValid(valueType,v)))fail('Invalid matrix element type')
  }
  let j=start;const ops=[]
  while(j+1<body.length){
   const a=body[j+1].expression,fn=callable(a?.callee),p=a?.arguments??[]
   if(!fn?.startsWith(ns+'.')||name(p[0])!==id)break
   const kind=fn.slice(ns.length+1),arity=ns==='map'?{put:3,remove:2,clear:1}:{set:4,fill:2}
   if(!Object.hasOwn(arity,kind)||p.length!==arity[kind]||ops.length>=16)fail('Unsupported collection mutation')
   let key=null,inputs
   if(ns==='map'&&kind!=='clear'){
    key=expr(p[1]);if(key.some(k=>!scalarValid(keyType,k)||typeof k==='number'&&!finite(k)))fail('Invalid map key')
    inputs=p.slice(2).map(v=>expr(v))
   }else inputs=p.slice(1).map(v=>expr(v))
   if(inputs.some((a,k)=>a.some(v=>!scalarValid(ns==='matrix'&&kind==='set'&&k<2?'int':valueType,v))))fail('Invalid collection argument type')
   ops.push({kind,key,inputs});j++
  }
  let a;const snapshots=[]
  for(let i=0;i<N;i++){
   if(stmt.kind!=='var'||i===0)a=ns==='map'?new Map():Array(rows*cols).fill(init[i])
   for(const {kind,key,inputs} of ops){
    const x=inputs[0]?.[i],y=inputs[1]?.[i],z=inputs[2]?.[i]
    if(ns==='map'){
     if(kind==='put')a.set(key[i],x)
     else if(kind==='remove')a.delete(key[i])
     else a.clear()
     if(a.size>512)fail('Map capacity exceeded')
    }else if(kind==='fill')a.fill(x)
    else{if(!Number.isSafeInteger(x)||!Number.isSafeInteger(y)||x<0||x>=rows||y<0||y>=cols)fail('Matrix index out of bounds');a[x*cols+y]=z}
   }
   arrayCells+=ns==='map'?a.size:a.length
   if(arrayCells>262144)fail('Collection history budget exceeded')
   snapshots.push(ns==='map'?new Map(a):a.slice())
  }
  collections.set(id,{ns,rows,cols,snapshots,keyType,valueType});return j
 }
 function tuple(stmt){
  const names=stmt.id.map(name),call=stmt.init,fn=callable(call?.callee),args=call?.arguments??[]
  if(names.length<2||names.length>8||new Set(names.filter(id=>id!=='_')).size!==names.filter(id=>id!=='_').length||names.some(id=>!id||id!=='_'&&(vars.has(id)||functions.has(id)||arrays.has(id)||collections.has(id)||types.has(id)||objects.has(id)||contextInputs.has(id)||drawingIds.has(id)||plotIds.has(id)||reserved.has(id))))fail('Invalid tuple declaration')
  if(call.type==='CallExpression'&&functions.has(fn)){
   const values=invokeFunction(functions.get(fn),args,{stateful:true,depth:0,scope:vars,funcs:functions},true)
   if(values.length!==names.length)fail('Tuple arity mismatch')
   names.forEach((id,i)=>{if(id!=='_')vars.set(id,values[i])});return
  }
  if(names.length!==3||call.type!=='CallExpression'||!['ta.bb','ta.macd'].includes(fn)||args.length!==(fn==='ta.bb'?3:4))fail('Unsupported tuple function')
  const a=expr(args[0]),length=arg=>{const v=expr(arg),n=period(v[0]);if(v.some(x=>x!==n))fail('Dynamic length unsupported');return n}
  const len=length(args[1]),first=a.findIndex(finite)
  if(first>=0&&a.slice(first).some(x=>!finite(x)))fail('Tuple source contains internal NA')
  let values
  if(fn==='ta.bb'){
   const mult=expr(args[2]),k=mult[0]
   if(!finite(k)||k<=0||k>100||mult.some(x=>x!==k))fail('Invalid Bollinger multiplier')
   const mean=smooth(a,len,'sma'),sd=smooth(a,len,'stdev')
   values=[mean,mean.map((v,i)=>v+k*sd[i]),mean.map((v,i)=>v-k*sd[i])]
  }else{
   const slow=length(args[2]),sig=length(args[3])
   if(slow<=len)fail('MACD requires slow length above fast length')
   const fastValues=smooth(a,len,'ema'),slowValues=smooth(a,slow,'ema'),macd=fastValues.map((v,i)=>v-slowValues[i]),signal=smooth(macd,sig,'ema')
   values=[macd,signal,macd.map((v,i)=>v-signal[i])]
  }
  names.forEach((id,i)=>{if(id!=='_')vars.set(id,values[i])})
 }

 // A per-bar bounded numeric state machine. Persistent variables survive
 // bars; ordinary literal-initialized loop accumulators reset on every bar.
 // Bounded nested blocks, same-variable assignments only; no TA calls.
 function accumulator(declarations,statements){
  const defs=new Map()
  for(const stmt of declarations){
   const id=name(stmt.id),persistent=['var','varip'].includes(stmt.kind),naInit=stmt.init?.kind==='na'&&persistent&&stmt.typeAnnotation?.name==='float',init=naInit?NaN:literal(stmt.init)
   if(stmt.kind==='varip'&&(!Number.isSafeInteger(interval)||candles.some(r=>r.openTime+interval>now)))fail('varip requires elapsed historical bars; intrabar state unavailable')
   if(!id||defs.has(id)||vars.has(id)||functions.has(id)||arrays.has(id)||collections.has(id)||types.has(id)||objects.has(id)||contextInputs.has(id)||drawingIds.has(id)||plotIds.has(id)||reserved.has(id)||!finite(init)&&!naInit||stmt.typeAnnotation&&!['float','int'].includes(stmt.typeAnnotation.name)||stmt.typeAnnotation?.name==='int'&&!Number.isSafeInteger(init))fail('Invalid numeric accumulator')
   defs.set(id,{persistent,init,integer:stmt.typeAnnotation?.name==='int'})
  }
  let budget=0
  const loopNames=new Set(),localNames=new Set()
  function compile(n,depth=0){
   if(!n||++budget>128||depth>24)fail('Accumulator expression exceeds limit')
   if(n.type==='Identifier'&&defs.has(n.name))return (i,v)=>v.get(n.name)
   if(n.type==='Identifier'&&(loopNames.has(n.name)||localNames.has(n.name)))return (i,v,k)=>k.get(n.name)
   if(n.type==='Identifier'&&vars.has(n.name)){const a=vars.get(n.name);return i=>a[i]}
   if(n.type==='Literal'&&(finite(n.value)||typeof n.value==='boolean'))return ()=>n.value
   if(n.type==='Literal'&&n.kind==='na')return ()=>NaN
   if(n.type==='MemberExpression'&&n.computed){
    const key=name(n.object),dynamic=loopNames.has(name(n.property))
    const k=dynamic?null:literal(n.property)
    if(!dynamic&&(!Number.isInteger(k)||k<0||k>2000))fail('Invalid accumulator history')
    if(defs.has(key)){
     if(!defs.get(key).persistent||dynamic||k<1)fail('Only positive literal persistent-state history supported')
     return (i,v,j,out)=>i>=k?out.get(key)[i-k]:NaN
    }
    if(!vars.has(key))fail('Unknown history series')
    const a=vars.get(key)
    return(i,v,j)=>{const off=dynamic?j.get(name(n.property)):k;if(!Number.isSafeInteger(off)||off<0||off>2000)fail('Invalid history offset');return i>=off?a[i-off]:NaN}
   }
   if(n.type==='BinaryExpression'&&Object.hasOwn(operators,n.operator)){const a=compile(n.left,depth+1),b=compile(n.right,depth+1);return(i,v,k,out)=>operators[n.operator](a(i,v,k,out),b(i,v,k,out))}
   if(n.type==='ConditionalExpression'){const a=compile(n.test,depth+1),b=compile(n.consequent,depth+1),c=compile(n.alternate,depth+1);return(i,v,k,out)=>bool(a(i,v,k,out))?b(i,v,k,out):c(i,v,k,out)}
   if(n.type==='UnaryExpression'&&['-','+','not'].includes(n.operator)){const a=compile(n.argument,depth+1);return(i,v,k,out)=>{const x=a(i,v,k,out);return n.operator==='not'?!bool(x):n.operator==='-'?-numeric(x):numeric(x)}}
   if(n.type==='CallExpression'&&name(n.callee)==='na'&&n.arguments.length===1){
    const a=compile(n.arguments[0],depth+1);return(i,v,k,out)=>{const x=a(i,v,k,out);return typeof x==='number'&&!finite(x)}
   }
   if(n.type==='CallExpression'&&name(n.callee)==='nz'&&[1,2].includes(n.arguments.length)){
    const a=compile(n.arguments[0],depth+1),b=n.arguments.length===2?compile(n.arguments[1],depth+1):()=>0
    return(i,v,k,out)=>{const x=a(i,v,k,out);return finite(x)?x:numeric(b(i,v,k,out))}
   }
   fail('Unsupported accumulator expression')
  }
  function assignment(node){
   const a=node?.expression
   const id=name(a?.left)
   if(a?.type!=='AssignmentExpression'||![':=','+=','-=','*=','/=','%='].includes(a.operator)||!defs.has(id))fail('Accumulator assignment must target a declared state variable')
   const value=compile(a.right)
   return(i,v,k,out)=>{const raw=value(i,v,k,out),x=a.operator===':='?raw:operators[a.operator[0]](v.get(id),raw);if(typeof x!=='number'||defs.get(id).integer&&!Number.isSafeInteger(x))fail('Invalid accumulator value');v.set(id,x);return v}
  }
  function block(node,depth){
   if(node?.type!=='BlockStatement'||!node.body.length||node.body.length>16)fail('Invalid accumulator block')
   const locals=[],statements=[]
   for(const n of node.body){
    if(n.type==='VariableDeclaration'){const id=name(n.id);if(!id||defs.has(id)||vars.has(id)||loopNames.has(id)||localNames.has(id)||reserved.has(id)||n.kind!=='let'||n.typeAnnotation)fail('Unsupported local state binding');const f=compile(n.init);localNames.add(id);locals.push(id);statements.push((i,v,k,out)=>{k.set(id,f(i,v,k,out));return v})}
    else statements.push(statement(n,depth+1))
   }
   locals.forEach(id=>localNames.delete(id))
   return(i,v,k,out,quota)=>{for(const run of statements)v=run(i,v,k,out,quota);locals.forEach(id=>k.delete(id));return v}
  }
  function statement(node,depth=0){
   if(!node||depth>4||++budget>128)fail('Accumulator control complexity exceeded')
   if(node.type==='ExpressionStatement')return assignment(node)
   if(node.type==='IfStatement'){
    const c=compile(node.test),yes=block(node.consequent,depth),no=node.alternate?block(node.alternate,depth):(i,v)=>v
    return(i,v,k,out,q)=>bool(c(i,v,k,out))?yes(i,v,k,out,q):no(i,v,k,out,q)
   }
   if(node.type==='ForInStatement'){
    const names=Array.isArray(node.left)?node.left.map(name):[name(node.left)],array=arrays.get(name(node.right))
    if(!array||names.some(n=>!n||defs.has(n)||vars.has(n)||functions.has(n)||reserved.has(n)||loopNames.has(n)||localNames.has(n))||new Set(names).size!==names.length)fail('Unsupported array traversal')
    names.forEach(n=>loopNames.add(n));const run=block(node.body,depth);names.forEach(n=>loopNames.delete(n))
    return(i,v,k,out,q)=>{const items=array.snapshots[i];for(let j=0;j<items.length;j++){if(--q.left<0)fail('Loop iteration budget exceeded');if(names.length===2)k.set(names[0],j);k.set(names.at(-1),items[j]);v=run(i,v,k,out,q)}names.forEach(n=>k.delete(n));return v}
   }
   if(node.type==='ForStatement'){
    const variable=name(node.init.left),start=literal(node.init.right),end=literal(node.test.right),step=node.update?literal(node.update):1
    if(!variable||defs.has(variable)||vars.has(variable)||functions.has(variable)||reserved.has(variable)||loopNames.has(variable)||name(node.test.left)!==variable||node.test.operator!=='<='||![start,end,step].every(Number.isSafeInteger)||start<0||end<0||Math.max(start,end)>499||step<1||step>500||Math.floor(Math.abs(end-start)/step)+1>128)fail('Only bounded literal for loops supported')
    loopNames.add(variable);const run=block(node.body,depth);loopNames.delete(variable)
    const direction=start<=end?1:-1
    return(i,v,k,out,q)=>{
     for(let j=start;direction>0?j<=end:j>=end;j+=direction*step){if(--q.left<0)fail('Loop iteration budget exceeded');k.set(variable,j);v=run(i,v,k,out,q)}
     k.delete(variable);return v
    }
   }
   if(node.type==='WhileStatement'){
    const cond=compile(node.test),run=block(node.body,depth)
    return(i,v,k,out,q)=>{while(bool(cond(i,v,k,out))){if(--q.left<0)fail('Loop iteration budget exceeded');v=run(i,v,k,out,q)}return v}
   }
   fail('Unsupported accumulator statement')
  }
  if(!statements.length||statements.length>16)fail('Accumulator requires assignments')
  const fs=statements.map(n=>statement(n)),out=new Map([...defs.keys()].map(id=>[id,[]])),v=new Map()
  for(let i=0;i<N;i++){
   for(const [id,d] of defs)if(i===0||!d.persistent)v.set(id,d.init)
   const k=new Map(),q={left:128}
   for(const f of fs)f(i,v,k,out,q)
   for(const [id,series] of out)series.push(v.get(id))
  }
  for(const [id,series] of out)vars.set(id,series)

 }
  const colors={aqua:'#00BCD4',black:'#363A45',blue:'#2196F3',fuchsia:'#E040FB',gray:'#787B86',green:'#4CAF50',lime:'#00E676',maroon:'#880E4F',navy:'#311B92',olive:'#808000',orange:'#FF9800',purple:'#9C27B0',red:'#F23645',silver:'#B2B5BE',teal:'#089981',white:'#FFFFFF',yellow:'#FFEB3B'}
  function plotColor(n){
   if(n?.kind==='color'&&/^#[0-9a-fA-F]{6}(?:[0-9a-fA-F]{2})?$/.test(n.value))return n.value
   const k=member(n)?.split('.')
   if(k?.[0]==='color'&&Object.hasOwn(colors,k[1]))return colors[k[1]]
   if(n.type==='CallExpression'&&callable(n.callee)==='color.new'&&n.arguments.length===2){
    const base=plotColor(n.arguments[0]),alpha=literal(n.arguments[1])
    if(base.length!==7||!finite(alpha)||alpha<0||alpha>100)fail('Invalid plot transparency')
    return base+Math.round(255*(1-alpha/100)).toString(16).padStart(2,'0')
   }
   fail('Unsupported static plot color')
  }
 function colorSeries(n){
  if(n.type==='ConditionalExpression'){
   const c=expr(n.test,{stateful:false}),a=colorSeries(n.consequent),b=colorSeries(n.alternate)
   return c.map((x,i)=>bool(x)?a[i]:b[i])
  }
  if(n.kind==='na')return constant(null)
  return constant(plotColor(n))
 }
 const drawings=[],fills=[],plotIds=new Map(),drawingIds=new Set()
 const packs=new Map(libraries.map(p=>[p.id,p])),loaded=new Map(),loading=new Set()
 function loadLibrary(id){
  if(loaded.has(id))return loaded.get(id)
  if(loading.has(id)||loading.size>=8)fail('Cyclic Pine library dependency')
  const pack=packs.get(id);if(!pack)fail('Pine library source missing: '+id)
  loading.add(id)
  const {code,imports,exports}=libraryBody(pack),ast=parse(code)
  assertExactAst(code,ast)
  if(!ast.body.length||ast.body.length>17||ast.body.slice(1).some(s=>s.type!=='FunctionDeclaration'||s.isMethod))fail('Only pure function libraries supported')
  const local=new Map(),aliases=new Set()
  for(const dep of imports){
   if(reserved.has(dep.alias)||vars.has(dep.alias)||aliases.has(dep.alias))fail('Reserved Pine library alias')
   aliases.add(dep.alias)
   for(const [fn,f] of loadLibrary(dep.id))local.set(dep.alias+'.'+fn,f)
  }
  for(const stmt of ast.body.slice(1)){
   const key=name(stmt.id),params=stmt.params.map(name),paramTypes=stmt.params.map(p=>p.typeAnnotation?.name??null)
   if(!key||local.has(key)||aliases.has(key)||reserved.has(key)||vars.has(key)||new Set(params).size!==params.length||params.some(p=>!p||reserved.has(p)||aliases.has(p))||paramTypes.some(t=>t!==null&&!scalarTypes.includes(t)))fail('Invalid library function')
   local.set(key,{params,paramTypes,body:stmt.body,scope:new Map(),funcs:new Map(local)})
  }
  const out=new Map()
  for(const key of exports){if(!local.has(key))fail('Missing library export');out.set(key,local.get(key))}
  loading.delete(id);loaded.set(id,out);return out
 }
 for(const dep of imports){
  if(reserved.has(dep.alias)||vars.has(dep.alias))fail('Reserved Pine library alias')
  reserved.add(dep.alias)
  for(const [fn,f] of loadLibrary(dep.id))functions.set(dep.alias+'.'+fn,f)
 }
 function drawingOptions(args,allowed){
  const out=new Map()
  for(const arg of args){
   const k=name(arg.left)
   if(arg.type!=='AssignmentExpression'||arg.operator!=='='||!allowed.includes(k)||out.has(k))fail('Unsupported drawing option')
   out.set(k,arg.right)
  }
  return out
 }
 function drawingBlock(call,id,persistent,j,mask=null){
  const kind=callable(call.callee).split('.')[0],args=call.arguments
  if(id&&(drawingIds.has(id)||vars.has(id)||functions.has(id)||arrays.has(id)||collections.has(id)||types.has(id)||objects.has(id)||contextInputs.has(id)||plotIds.has(id)||reserved.has(id)))fail('Duplicate drawing ID')
  if(id)drawingIds.add(id)
  if(kind==='table'){
   if(mask)fail('Conditional table constructor unsupported')
   if(!id||!persistent||args.length!==3)fail('Table requires named persistent constructor')
   const position=member(args[0])?.split('.')[1],cols=literal(args[1]),rows=literal(args[2])
   if(member(args[0])?.split('.')[0]!=='position'||!['top_left','top_center','top_right','middle_left','middle_center','middle_right','bottom_left','bottom_center','bottom_right'].includes(position)||![cols,rows].every(v=>Number.isSafeInteger(v)&&v>=1&&v<=8))fail('Unsupported table shape or position')
   const next=ast.body[j+1]
   if(next?.type!=='IfStatement'||member(next.test)!=='barstate.islast'||next.alternate)fail('Table cells require final-bar block')
   const cells=[],merges=[]
   for(const stmt of next.consequent.body){
    const c=stmt.expression,a=c?.arguments??[],fn=callable(c?.callee)
    if(name(a[0])!==id)fail('Unknown table handle')
    const coords=(values)=>values.map((v,i)=>{const n=literal(v);if(!Number.isSafeInteger(n)||n<0||n>=(i%2===0?cols:rows))fail('Table index out of bounds');return n})
    if(fn==='table.cell'&&a.length>=4){
     const [col,row]=coords(a.slice(1,3)),text=expr(a[3]).at(-1),opts=drawingOptions(a.slice(4),['text_color','bgcolor'])
     if(typeof text!=='string'||text.length>120)fail('Invalid table text')
     const cell={col,row,text,color:opts.has('text_color')?plotColor(opts.get('text_color')):'#FFFFFF',background:opts.has('bgcolor')?plotColor(opts.get('bgcolor')):'#363A45'}
     const ix=cells.findIndex(c=>c.col===col&&c.row===row);if(ix>=0)cells[ix]=cell;else cells.push(cell)
    }else if(fn==='table.merge_cells'&&a.length===5){
     const [col,row,endCol,endRow]=coords(a.slice(1))
     if(endCol<col||endRow<row||merges.some(m=>!(endCol<m.col||col>m.endCol||endRow<m.row||row>m.endRow)))fail('Invalid table merge')
     merges.push({col,row,endCol,endRow})
    }else fail('Unsupported table operation')
   }
   if(drawings.filter(d=>d.kind==='table').length>=4)fail('Table count limit')
   drawings.push({kind,position,cols,rows,cells,merges});return j+1
  }
  const n=kind==='label'?3:4
  if(args.length<n)fail('Drawing requires explicit coordinates')
  const coords=args.slice(0,kind==='label'?2:4).map(a=>expr(a))
  const opts=drawingOptions(args.slice(n),kind==='line'?['color','width','style','extend','xloc']:kind==='box'?['border_color','border_width','bgcolor','xloc']:['color','textcolor','xloc'])
  const width=k=>{const v=opts.has(k)?literal(opts.get(k)):1;if(!Number.isInteger(v)||v<1||v>4)fail('Invalid drawing width');return v}
  const color=(k,d)=>opts.has(k)?colorSeries(opts.get(k)):constant(d)
  const lineExtend=opts.has('extend')?member(opts.get('extend')):'extend.none',xloc=opts.has('xloc')?member(opts.get('xloc')):'xloc.bar_index'
  if(!['extend.none','extend.left','extend.right','extend.both'].includes(lineExtend)||!['xloc.bar_index','xloc.bar_time'].includes(xloc))fail('Unsupported drawing coordinates')
  const style=opts.has('style')?member(opts.get('style')):'line.style_solid'
  if(!['line.style_solid','line.style_dashed','line.style_dotted'].includes(style))fail('Unsupported line style')
  const text=kind==='label'?expr(args[2]):null
  if(kind==='label'&&text.some(v=>typeof v!=='string'||v.length>120))fail('Invalid label text')
  const operations=[]
  while(id&&j+1<ast.body.length){
   const next=ast.body[j+1],conditional=next.type==='IfStatement'
   const c=conditional?next.consequent?.body?.[0]?.expression:next.expression,fn=callable(c?.callee),a=c?.arguments??[]
   const method=fn?.startsWith(id+'.'),namespace=fn?.startsWith(kind+'.')&&name(a[0])===id
   if(!method&&!namespace)break
   if(conditional&&(next.alternate||next.consequent.body.length!==1))fail('Unsupported conditional drawing operation')
   const active=conditional?expr(next.test,{stateful:false}).map(bool):null
   const op=fn.split('.')[1],p=method?a:a.slice(1)
   const fields=kind==='line'?{set_x1:[0],set_y1:[1],set_x2:[2],set_y2:[3],set_xy1:[0,1],set_xy2:[2,3]}:kind==='box'?{set_left:[0],set_top:[1],set_right:[2],set_bottom:[3]}:{set_x:[0],set_y:[1],set_xy:[0,1]}
   if(Object.hasOwn(fields,op)&&p.length===fields[op].length)operations.push({active,fields:fields[op],series:p.map(v=>expr(v))})
   else if(op==='set_color'&&kind!=='box'&&p.length===1)operations.push({active,color:colorSeries(p[0])})
   else if(op==='set_text'&&kind==='label'&&p.length===1){const series=expr(p[0]);if(series.some(v=>typeof v!=='string'||v.length>120))fail('Invalid label text');operations.push({active,text:series})}
   else if(op==='delete'&&!p.length)operations.push({active,delete:true})
   else fail('Unsupported drawing operation')
   if(operations.length>16)fail('Drawing operation limit')
   j++
  }
  const limit=drawingLimits[kind],objectsForCall=[],colors=color(kind==='box'?'border_color':'color','#2196F3'),background=color('bgcolor','#2196F333'),textColors=color('textcolor','#FFFFFF');let obj
  for(let i=0;i<N;i++){
   if(mask&&!mask[i])continue
   if(!persistent||i===0)obj={kind,createdBar:i,anchor:candles[0].openTime,coords:coords.map(v=>v[i]),xloc:xloc.slice(5),color:colors[i],width:width(kind==='box'?'border_width':'width'),...(kind==='box'?{background:background[i]}:kind==='label'?{text:text[i],textColor:textColors[i]}:{extend:lineExtend.slice(7),dash:style==='line.style_dotted'?[1,3]:style==='line.style_dashed'?[4,4]:[]})}
   for(const op of operations){
    if(op.active&&!op.active[i])continue
    if(op.delete){obj.deleted=true;continue}
    if(obj.deleted)fail('Drawing update after deletion')
    if(op.fields)op.fields.forEach((f,k)=>obj.coords[f]=op.series[k][i])
    if(op.color)obj.color=op.color[i]
    if(op.text!==undefined)obj.text=op.text[i]
   }
   if(!persistent||i===N-1){
    if(!obj.deleted&&obj.coords.every(finite)){
     if(obj.coords.some((v,k)=>k%2===0&&(!Number.isSafeInteger(v)||(xloc==='xloc.bar_time'?(v<0||v>8.64e15):(v< -10000||v>i+500)))))fail('Drawing coordinate out of bounds')
     objectsForCall.push({...obj,coords:obj.coords.slice()})
     if(objectsForCall.length>limit)objectsForCall.shift()
    }
   }
  }
  drawings.push(...objectsForCall)
  const same=drawings.filter(d=>d.kind===kind).sort((a,b)=>a.createdBar-b.createdBar)
  for(const old of same.slice(0,Math.max(0,same.length-limit)))drawings.splice(drawings.indexOf(old),1)
  return j
 }
 for(let j=1;j<ast.body.length;j++){
  let stmt=ast.body[j]
  const handle=stmt.type==='VariableDeclaration'?name(stmt.id):null,dc=stmt.type==='VariableDeclaration'?stmt.init:stmt.expression,df=callable(dc?.callee)
  if(stmt.type==='IfStatement'&&!stmt.alternate&&stmt.consequent.body.length===1&&callable(stmt.consequent.body[0].expression?.callee)==='runtime.error'){
   const a=stmt.consequent.body[0].expression.arguments
   if(a.length!==1||typeof literal(a[0])!=='string'||a[0].value.length>120)fail('Unsupported runtime error')
   if(expr(stmt.test,{stateful:false}).some(bool))fail(a[0].value)
   continue
  }
  if(stmt.type==='IfStatement'&&!stmt.alternate&&stmt.consequent.body.every(s=>['line.new','box.new','label.new'].includes(callable(s.expression?.callee)))){
   if(alertReplay)fail('Drawing unavailable in alert replay')
   const mask=expr(stmt.test,{stateful:false}).map(bool)
   for(const s of stmt.consequent.body)drawingBlock(s.expression,null,false,j,mask)
   continue
  }
  if(['line.new','box.new','label.new','table.new'].includes(df)){
   if(alertReplay||stmt.type==='VariableDeclaration'&&(!handle||stmt.typeAnnotation||!['var','let'].includes(stmt.kind)))fail('Unsupported drawing declaration')
   j=drawingBlock(dc,handle,stmt.kind==='var',j);continue
  }
  if(df==='fill'&&stmt.type==='ExpressionStatement'){
   if(alertReplay||dc.arguments.length!==3||fills.length>=12)fail('Unsupported fill')
   const a=plotIds.get(name(dc.arguments[0])),b=plotIds.get(name(dc.arguments[1]))
   if(a===undefined||b===undefined||a===b||plots[a].plotKind!==plots[b].plotKind)fail('Fill requires matching plot handles')
   fills.push({a,b,color:plotColor(dc.arguments[2])});continue
  }
  let plotId=null
  if(stmt.type==='VariableDeclaration'&&['plot','hline'].includes(df)){
   if(!handle||stmt.kind!=='let'||stmt.typeAnnotation||vars.has(handle)||functions.has(handle)||arrays.has(handle)||collections.has(handle)||types.has(handle)||objects.has(handle)||contextInputs.has(handle)||drawingIds.has(handle)||plotIds.has(handle)||reserved.has(handle))fail('Invalid plot handle')
   plotId=handle;stmt={type:'ExpressionStatement',expression:dc}
  }
  if(stmt.type==='VariableDeclaration'&&df==='array.from'){
   const id=handle,args=dc.arguments
   if(!id||stmt.kind!=='let'||stmt.typeAnnotation||!args.length||args.length>512||vars.has(id)||functions.has(id)||arrays.has(id)||collections.has(id)||types.has(id)||objects.has(id)||contextInputs.has(id)||drawingIds.has(id)||plotIds.has(id)||reserved.has(id))fail('Invalid array.from declaration')
   const series=args.map(a=>expr(a)),type=scalarTypes.find(t=>series.every(a=>a.every(v=>scalarValid(t,v))))
   if(!type)fail('Array values must share a supported scalar type')
   arrayCells+=N*args.length;if(arrayCells>262144)fail('Collection history budget exceeded')
   arrays.set(id,{type,snapshots:Array.from({length:N},(_,i)=>series.map(a=>a[i]))});continue
  }
  if(stmt.type==='VariableDeclaration'&&df==='request.security_lower_tf'){
   if(stmt.kind!=='let'||dc.arguments.length!==3)fail('Lower timeframe arrays require ordinary declaration')
   const tuple=Array.isArray(stmt.id),ids=tuple?stmt.id.map(name):[handle],value=dc.arguments[2],expressions=tuple&&value?.type==='ArrayExpression'?value.elements:[value]
   if(ids.length!==expressions.length||ids.length>8||new Set(ids).size!==ids.length||stmt.typeAnnotation&&(stmt.typeAnnotation.name!=='array'||stmt.typeAnnotation.arguments?.[0]?.name!=='float'))fail('Invalid lower timeframe array declaration')
   for(let k=0;k<ids.length;k++){
    const id=ids[k]
    if(!id||vars.has(id)||functions.has(id)||arrays.has(id)||collections.has(id)||types.has(id)||objects.has(id)||contextInputs.has(id)||drawingIds.has(id)||plotIds.has(id)||reserved.has(id))fail('Duplicate lower timeframe array')
    arrays.set(id,{type:'float',snapshots:lowerRequest(dc.arguments,expressions[k])})
   }
   continue
  }
  if(stmt.type==='VariableDeclaration'&&['input.symbol','input.timeframe'].includes(callable(stmt.init?.callee))){
   const id=name(stmt.id),a=stmt.init.arguments,kind=callable(stmt.init.callee).slice(6)
   if(stmt.kind!=='let'||stmt.typeAnnotation||!id||vars.has(id)||functions.has(id)||arrays.has(id)||collections.has(id)||types.has(id)||objects.has(id)||contextInputs.has(id)||drawingIds.has(id)||plotIds.has(id)||reserved.has(id)||a.length<1||a.length>2)fail('Unsupported context input declaration')
   const value=literal(a[0])
   if(typeof value!=='string'||!value||value.length>120)fail('Context input requires nonempty string default')
   if(a.length===2){const t=a[1];if(typeof literal(t.type==='AssignmentExpression'&&t.operator==='='&&name(t.left)==='title'?t.right:t)!=='string')fail('Invalid context input title')}
   contextInputs.set(id,{kind,value});continue
  }
  if(stmt.type==='TypeDefinition'){
   const id=stmt.name
   if(!id||vars.has(id)||functions.has(id)||arrays.has(id)||collections.has(id)||types.has(id)||objects.has(id)||contextInputs.has(id)||drawingIds.has(id)||plotIds.has(id)||reserved.has(id)||types.size>=8)fail('Invalid numeric object type')
   const fields=new Map()
   for(const f of stmt.fields){
    const k=name(f.id),kind=f.typeAnnotation?.name,v=f.init===null?(['bool','string'].includes(kind)?undefined:NaN):f.init.kind==='na'?NaN:literal(f.init)
    if(!k||fields.has(k)||!scalarTypes.includes(kind)||v!==undefined&&!scalarValid(kind,v))fail('Unsupported object field')
    fields.set(k,{kind,defaultValue:v})
   }
   types.set(id,fields);continue
  }
  if(stmt.type==='FunctionDeclaration'&&stmt.isMethod){
   const id=name(stmt.id),p=stmt.params[0],typ=p?.typeAnnotation?.name,receiver=name(p),key=typ+'.'+id
   if(!id||!types.has(typ)||!receiver||stmt.params.length!==1||methods.has(key)||methods.size>=16||stmt.body?.body?.length!==1)fail('Unsupported numeric object method')
   methods.set(key,{receiver,body:stmt.body.body[0].expression,scope:new Map(vars),funcs:new Map(functions)});continue
  }
  if(stmt.type==='VariableDeclaration'&&stmt.init?.type==='CallExpression'&&stmt.init.callee?.type==='MemberExpression'&&types.has(name(stmt.init.callee.object))){
   const typ=name(stmt.init.callee.object),id=name(stmt.id),fields=types.get(typ),args=stmt.init.arguments
   if(!['var','let'].includes(stmt.kind)||stmt.typeAnnotation&&stmt.typeAnnotation.name!==typ||name(stmt.init.callee.property)!=='new'||!id||vars.has(id)||functions.has(id)||arrays.has(id)||collections.has(id)||types.has(id)||objects.has(id)||contextInputs.has(id)||drawingIds.has(id)||plotIds.has(id)||reserved.has(id)||objects.size>=16||args.length>fields.size)fail('Unsupported object instance')
   let i=0;const initial=new Map(),data=new Map(),aliases=new Set([id]),ops=[]
   for(const [key,def] of fields){
    const value=i<args.length?expr(args[i]):constant(def.defaultValue)
    if(value.some(v=>!scalarValid(def.kind,v)))fail('Object field type mismatch')
    initial.set(key,value);data.set(key,[]);i++
   }
   // Compile supported scalar expressions once, then execute contiguous field
   // assignments on each bar against the current object, never future bars.
   let budget=0
   function compileField(n,depth=0){
    if(!n||depth>24||++budget>128)fail('Object mutation complexity')
    const sub=x=>compileField(x,depth+1)
    if(n.type==='MemberExpression'&&!n.computed&&aliases.has(name(n.object))&&fields.has(name(n.property))){const k=name(n.property);return(i,o)=>o.get(k)}
    if(n.type==='Identifier'&&vars.has(n.name)){const v=vars.get(n.name);return i=>v[i]}
    if(n.type==='Literal'){const v=n.kind==='na'?NaN:n.value;return()=>v}
    if(n.type==='BinaryExpression'&&Object.hasOwn(operators,n.operator)){const a=sub(n.left),b=sub(n.right);return(i,o)=>operators[n.operator](a(i,o),b(i,o))}
    if(n.type==='ConditionalExpression'){const c=sub(n.test),a=sub(n.consequent),b=sub(n.alternate);return(i,o)=>bool(c(i,o))?a(i,o):b(i,o)}
    if(n.type==='UnaryExpression'&&['+','-','not'].includes(n.operator)){const a=sub(n.argument);return(i,o)=>n.operator==='not'?!bool(a(i,o)):n.operator==='-'?-numeric(a(i,o)):numeric(a(i,o))}
    if(n.type==='CallExpression'&&name(n.callee)==='na'&&n.arguments.length===1){const a=sub(n.arguments[0]);return(i,o)=>typeof a(i,o)==='number'&&!finite(a(i,o))}
    if(n.type==='CallExpression'&&name(n.callee)==='nz'&&[1,2].includes(n.arguments.length)){const a=sub(n.arguments[0]),b=n.arguments.length===2?sub(n.arguments[1]):()=>0;return(i,o)=>finite(a(i,o))?a(i,o):numeric(b(i,o))}
    fail('Unsupported object field mutation expression')
   }
   while(j+1<ast.body.length){
    const next=ast.body[j+1],a=next.expression
    if(next.type==='VariableDeclaration'&&next.kind==='let'&&aliases.has(name(next.init))){
     const alias=name(next.id)
     if(!alias||aliases.has(alias)||vars.has(alias)||functions.has(alias)||arrays.has(alias)||collections.has(alias)||types.has(alias)||objects.has(alias)||contextInputs.has(alias)||drawingIds.has(alias)||plotIds.has(alias)||reserved.has(alias)||aliases.size>=8||next.typeAnnotation&&next.typeAnnotation.name!==typ)fail('Invalid object alias')
     aliases.add(alias);j++;continue
    }
    if(a?.type!=='AssignmentExpression'||a.operator!==':='||a.left?.computed||!aliases.has(name(a.left?.object)))break
    const key=name(a.left.property)
    if(!fields.has(key)||ops.length>=16)fail('Unknown field or object mutation limit')
    ops.push({key,read:compileField(a.right)});j++
   }
   let current=new Map()
   for(let i=0;i<N;i++){
    if(i===0||stmt.kind==='let')current=new Map([...initial].map(([k,v])=>[k,v[i]]))
    for(const op of ops){const value=op.read(i,current);if(!scalarValid(fields.get(op.key).kind,value))fail('Object mutation type mismatch');current.set(op.key,value)}
    for(const [key,v] of current)data.get(key).push(v)
   }
   for(const alias of aliases)objects.set(alias,{type:typ,fields:data});continue
  }
  if(stmt.type==='VariableDeclaration'&&['var','let'].includes(stmt.kind)&&['map.new','matrix.new'].includes(callable(stmt.init?.callee))){j=collectionBlock(stmt,ast.body,j);continue}
  if(stmt.type==='VariableDeclaration'&&['var','let'].includes(stmt.kind)&&(['array.new_float','array.new_int','array.new_bool','array.new_string','array.new'].includes(callable(stmt.init?.callee)))){j=arrayBlock(stmt,ast.body,j);continue}
  if(stmt.type==='VariableDeclaration'&&(['var','varip'].includes(stmt.kind)||stmt.kind==='let'&&['ForStatement','ForInStatement','WhileStatement','IfStatement'].includes(ast.body[j+1]?.type))){
   const declarations=[stmt],statements=[]
   const eligible=n=>n?.type==='VariableDeclaration'&&['var','varip'].includes(n.kind)&&n.init?.type==='Literal'&&['number','na'].includes(n.init.kind)
   while(eligible(ast.body[j+1])&&declarations.length<8)declarations.push(ast.body[++j])
   const ids=new Set(declarations.map(d=>name(d.id)))
   function changes(n){
    if(!n)return false
    if(n.type==='ExpressionStatement')return n.expression?.type==='AssignmentExpression'&&ids.has(name(n.expression.left))
    if(n.type==='IfStatement')return changes(n.consequent)||changes(n.alternate)
    if(['ForStatement','ForInStatement','WhileStatement'].includes(n.type))return changes(n.body)
    return n.type==='BlockStatement'&&n.body.some(changes)
   }
   while(changes(ast.body[j+1])&&statements.length<16)statements.push(ast.body[++j])
   accumulator(declarations,statements);continue
  }
  if(stmt.type==='FunctionDeclaration'){
   const id=name(stmt.id),params=stmt.params.map(name)
   if(!id||vars.has(id)||functions.has(id)||arrays.has(id)||collections.has(id)||types.has(id)||objects.has(id)||contextInputs.has(id)||drawingIds.has(id)||plotIds.has(id)||reserved.has(id)||functions.size>=16||params.length>8||new Set(params).size!==params.length||params.some(p=>!p||reserved.has(p)||functions.has(p)))fail('Unsupported function declaration')
   // Capture only earlier bindings, not later variables or recursive calls.
   functions.set(id,{params,paramTypes:stmt.params.map(p=>p.typeAnnotation?.name??null),body:stmt.body,scope:new Map(vars),funcs:new Map(functions)})
   continue
  }
  if(stmt.type==='VariableDeclaration'&&stmt.kind==='let'&&(!stmt.typeAnnotation||scalarTypes.includes(stmt.typeAnnotation.name))){
   if(Array.isArray(stmt.id)){if(stmt.typeAnnotation)fail('Typed tuple unsupported');tuple(stmt);continue}
   const id=name(stmt.id);if(!id||vars.has(id)||functions.has(id)||arrays.has(id)||collections.has(id)||types.has(id)||objects.has(id)||contextInputs.has(id)||drawingIds.has(id)||plotIds.has(id)||reserved.has(id))fail('Unsupported or duplicate declaration')
   const v=expr(stmt.init);if(stmt.typeAnnotation&&v.some(x=>!scalarValid(stmt.typeAnnotation.name,x)))fail('Declaration type mismatch')
   vars.set(id,v)
   // Re-evaluate immutable numeric source definitions in the requested
   // context. Input defaults are already checked by expr; do not substitute
   // a base-market observation for a context-dependent value.
   if(v.every(x=>typeof x==='number')){
    const fn=callable(stmt.init?.callee)
    if(['input.int','input.float'].includes(fn))numericDefinitions.set(id,{type:'Literal',kind:'number',value:v[0]})
    else if(fn==='input.source')numericDefinitions.set(id,stmt.init.arguments[0])
    else numericDefinitions.set(id,stmt.init)
   }
   continue
  }
  const call=stmt.expression
  if(alertReplay&&stmt.type==='ExpressionStatement'&&call?.type==='CallExpression'&&name(call.callee)==='alertcondition'){
   if(call.arguments.length!==3||!Number.isSafeInteger(interval)||candles.some(r=>r.openTime+interval>now))fail('Historical alerts require three arguments and elapsed bars')
   const [condition,titleArg,messageArg]=call.arguments,title=literal(titleArg),message=literal(messageArg)
   if(typeof title!=='string'||title.length>120||typeof message!=='string'||message.length>2048)fail('Invalid historical alert text')
   const values=expr(condition)
   conditions.push({id:'alert-'+j,title,message})
   for(let i=0;i<N;i++)if(bool(values[i])){if(events.length>=10000)fail('Too many historical alerts');events.push({type:'alertcondition',id:'alert-'+j,title,message,barIndex:i,barOpen:candles[i].openTime,barEndExclusive:candles[i].openTime+interval})}
   continue
  }
  const plotKind=name(call?.callee)
  if(stmt.type!=='ExpressionStatement'||call?.type!=='CallExpression'||!['plot','hline'].includes(plotKind)||call.arguments.length<1||call.arguments.length>5)fail('Only numeric plots and bounded horizontal lines are supported')
  let title='Plot '+(plots.length+1),pointColors=null;const visual={},seen=new Set()
  for(const [i,a] of call.arguments.slice(1).entries()){
   const named=a.type==='AssignmentExpression'&&a.operator==='=',key=named?name(a.left):i===0?'title':null,v=named?a.right:a
   if(!key||seen.has(key))fail('Invalid plot option');seen.add(key)
   if(key==='title'){title=literal(v);if(typeof title!=='string'||title.length>120)fail('Unsupported plot title')}
   else if(key==='color'){const c=colorSeries(v);if(v.type!=='ConditionalExpression'&&c[0]!==null)visual.color=c[0];else pointColors=c}
   else if(key==='linewidth'){const width=literal(v);if(!Number.isSafeInteger(width)||width<1||width>4)fail('Unsupported plot width');visual.size=width}
   else if(key==='style'&&plotKind==='plot'){const kind=member(v);if(kind==='plot.style_line')visual.style='solid';else if(['plot.style_histogram','plot.style_columns','plot.style_circles'].includes(kind))visual.figure=kind==='plot.style_circles'?'circle':'bar';else fail('Unsupported plot style')}
   else if(key==='linestyle'&&plotKind==='hline'&&['hline.style_solid','hline.style_dashed','hline.style_dotted'].includes(member(v))){visual.style=member(v)==='hline.style_solid'?'solid':'dashed';if(visual.style==='dashed')visual.dashedValue=member(v)==='hline.style_dotted'?[1,3]:[4,4]}
   else fail('Unsupported plot option')
  }
  if(plots.length>=12)fail('Too many plots')
  const series=expr(call.arguments[0])
  if(series.some(x=>typeof x!=='number'))fail('Numeric plots only')
  if(plotKind==='hline'&&(!finite(series[0])||series.some(v=>v!==series[0])))fail('Horizontal line must be constant')
  if(plotId!==null)plotIds.set(plotId,plots.length)
  plots.push({title,...(plotId!==null?{plotKind}:{}),...(Object.keys(visual).length?{visual}:{}),points:series.map((value,i)=>({timestamp:candles[i].openTime,value:finite(value)?value:null,...(pointColors?{color:pointColors[i]}:{})}))})
 }
 if(!plots.length&&!drawings.length&&!alertReplay)fail('No supported plots')
 return {version:Number(version[1]),plots,...(precision!==null?{precision}:{}),...(drawings.length?{drawings}:{}),...(fills.length?{fills}:{}),compatibility:'mit_numeric_indicator_subset',externalParity:'unverified',...(alertReplay?{alertReplay:{mode:'historical_all',delivery:'none',externalParity:'unverified',conditions,events}}:{})}
}
