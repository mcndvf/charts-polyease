// The sub-context is compiled from a finite, pure numeric expression subset.
// No user source fragments, mutable chart bindings, external requests or UDFs.
const fields=new Set(['open','high','low','close','volume','time','hl2','hlc3','ohlc4','bar_index'])
const binary=new Set(['+','-','*','/','%','==','!=','<','>','<=','>=','and','or'])
const calls=new Set(['ta.sma','ta.ema','ta.rma','ta.wma','ta.rsi','ta.highest','ta.lowest','ta.stdev','ta.roc','ta.change','ta.atr','ta.cci','ta.cum','ta.mom','ta.vwma','math.abs','math.min','math.max','math.sqrt','math.pow','nz','na'])
export function lowerExpression(node){
 let budget=128
 function render(n,depth=0){
  if(!n||depth>16||--budget<0)throw Error('Lower expression complexity limit')
  const r=x=>render(x,depth+1)
  if(n.kind==='Identifier'&&fields.has(n.name))return n.name
  if(n.kind==='NumberLiteral'&&Number.isFinite(n.value))return String(n.value)
  if(n.kind==='BoolLiteral')return String(n.value)
  if(n.kind==='BinOp'&&binary.has(n.op))return '('+r(n.left)+' '+n.op+' '+r(n.right)+')'
  if(n.kind==='UnaryOp'&&['+','-','not'].includes(n.op))return '('+n.op+' '+r(n.operand)+')'
  if(n.kind==='TernaryOp')return '('+r(n.condition)+' ? '+r(n.trueExpr)+' : '+r(n.falseExpr)+')'
  if(n.kind==='IndexAccess'&&n.index?.kind==='NumberLiteral'&&Number.isInteger(n.index.value)&&n.index.value>=0&&n.index.value<=500&&n.obj?.kind==='Identifier'&&fields.has(n.obj.name))return n.obj.name+'['+n.index.value+']'
  if(n.kind==='CallExpr'&&!n.kwargs.length&&n.args.length<=4){
   const c=n.callee,fn=c.kind==='Identifier'?c.name:c.kind==='DotAccess'&&c.obj?.kind==='Identifier'?c.obj.name+'.'+c.attr:''
   if(calls.has(fn))return fn+'('+n.args.map(r).join(',')+')'
  }
  throw Error('Unsupported lower-context expression: '+n.kind)
 }
 return render(node)
}
