// Strict, independently executed subset: immutable numeric signals, one
// fixed-quantity market entry ID/direction and one full close. The broker
// fills only at the next observed open, never on the signal bar.
import {evaluateMitIndicator} from './mit-runtime.mjs'
import {parse} from '@opus-aether-ai/pine-transpiler'
import {assertExactAst} from './mit-syntax.mjs'
const fail=x=>{throw Error(x)}
const num=(x,max,zero=false)=>{const n=Number(x);if(!Number.isFinite(n)||n>max||(zero?n<0:n<=0))fail('Invalid strategy configuration');return n}
const named=(n,k)=>n?.type==='AssignmentExpression'&&n.operator==='='&&n.left?.name===k
const val=n=>n?.type==='Literal'?n.value:fail('Literal required')
export function evaluateMitStrategy(source,candles,{interval,now=Date.now(),tickSize}={}){
 if(typeof source!=='string'||source.length>16384||!Number.isSafeInteger(interval)||interval<=0||candles.some((r,i)=>r.openTime+interval>now||r.low<=0||i&&r.openTime!==candles[i-1].openTime+interval))fail('Strategies require continuous positive elapsed candles')
 const code=source.replace(/\r\n?/g,'\n').trimStart()
 const lines=code.split('\n'),v=/^\/\/@version=(5|6)[ \t]*$/.exec(lines.shift())
 if(!v||lines.some(l=>/^\s*\/\/\s*@version\b/.test(l)))fail('Pine v5/v6 required')
 // Full line matching deliberately excludes mixed indentation, arbitrary
 // statements, order types, options and intrabar controls.
 const decl=lines.shift(),d=/^strategy\(\s*"[^"\\\n]*"\s*((?:,\s*[^(),]+)*)\s*\)$/.exec(decl??'')
 if(!d)fail('Unsupported strategy declaration')
 const cfg={initialCapital:1000000,qty:1,commission:0,slippage:0},seen=new Set()
 for(const item of d[1].split(',').slice(1)){
  const m=/^\s*(initial_capital|default_qty_type|default_qty_value|commission_type|commission_value|slippage)\s*=\s*(.*?)\s*$/.exec(item)
  if(!m||seen.has(m[1]))fail('Unsupported or duplicate strategy configuration')
  seen.add(m[1]);const [_,k,x]=m
  if(k==='default_qty_type'||k==='commission_type'){if(x!==(k==='default_qty_type'?'strategy.fixed':'strategy.commission.percent'))fail('Only fixed sizing and percent commission supported');continue}
  if(!/^\d+(?:\.\d+)?$/.test(x))fail('Numeric literal required')
  if(k==='initial_capital')cfg.initialCapital=num(x,1e9)
  if(k==='default_qty_value')cfg.qty=num(x,1e6)
  if(k==='commission_value')cfg.commission=num(x,5,true)
  if(k==='slippage'){cfg.slippage=num(x,1000,true);if(!Number.isInteger(cfg.slippage)||cfg.slippage&&!Number.isFinite(tickSize))fail('Slippage requires explicit tickSize')}
 }
 const head='//@version='+v[1]+'\nindicator("Strategy conditions")',vars=[],conditions=[],orders=[]
 let commandsStarted=false
 for(let i=0;i<lines.length;i++){
  const line=lines[i]
  if(/^[ \t]*(?:\/\/.*)?$/.test(line))continue
  const match=/^if (.+)$/.exec(line)
  if(!match){
   if(commandsStarted||!/^[A-Za-z_][A-Za-z0-9_]*\s*=[^=]/.test(line)||/\b(?:strategy|request|alert|var)\b/.test(line))fail('Only immutable signal definitions before order blocks supported')
   vars.push(line);continue
  }
  commandsStarted=true
  if(orders.length>=2)fail('Only one entry and one close statement supported')
  const cmd=lines[++i]??''
  const entry=/^(?: {4}|\t)strategy\.entry\(\s*"([A-Za-z0-9_-]{1,64})"\s*,\s*strategy\.(long|short)(?:\s*,\s*qty\s*=\s*(\d+(?:\.\d+)?))?\s*\)$/.exec(cmd)
  const close=/^(?: {4}|\t)strategy\.close\(\s*"([A-Za-z0-9_-]{1,64})"\s*\)$/.exec(cmd)
  if(!entry&&!close)fail('Unsupported order; market entry and full close only')
  orders.push(entry?{type:'entry',id:entry[1],direction:entry[2]==='long'?1:-1,qty:entry[3]?num(entry[3],1e6):cfg.qty}:{type:'close',id:close[1]})
  // Wrap the entire condition, so nested ternaries cannot change the mapping.
  conditions.push('plot(('+match[1]+')?1:0,"Signal '+orders.length+'")')
 }
 if(orders.length!==2||orders[0].type!=='entry'||orders[1].type!=='close'||orders[0].id!==orders[1].id)fail('Expected one entry followed by matching close')
 // Ensure the vendor AST recognized every original statement and the two
 // one-line conditional blocks, not an error-recovered alternative.
 const ast=parse(code),body=ast.body
 if(body.length!==1+vars.length+2||body[0]?.expression?.callee?.name!=='strategy')fail('Strategy parse mismatch')
 for(let i=0;i<2;i++){
  const stmt=body[1+vars.length+i],call=stmt?.consequent?.body?.[0]?.expression
  if(stmt?.type!=='IfStatement'||stmt.alternate||stmt.consequent.body.length!==1||call?.callee?.object?.name!=='strategy'||call.callee.property?.name!==orders[i].type||val(call.arguments[0])!==orders[i].id)fail('Strategy block parse mismatch')
 }
 const signals=evaluateMitIndicator([head,...vars,...conditions].join('\n'),candles,{interval,now})
 // Independently compare normalized condition ASTs of original and rewritten code.
 const rewritten=parse([head,...vars,...conditions].join('\n'))
 assertExactAst([head,...vars,...conditions].join('\n'),rewritten)
 const canon=x=>JSON.stringify(x,(k,v)=>['loc','start','end','raw'].includes(k)?undefined:v)
 for(let i=0;i<vars.length;i++)if(canon(body[i+1])!==canon(rewritten.body[i+1]))fail('Strategy variable parse mismatch')
 for(let i=0;i<2;i++)if(canon(body[1+vars.length+i].test)!==canon(rewritten.body[1+vars.length+i].expression.arguments[0].test))fail('Strategy condition parse mismatch')
 const [enter,exit]=signals.plots.map(p=>p.points.map(x=>x.value))
 const entry=orders[0],slip=cfg.slippage*(tickSize??0),fee=cfg.commission/100
 if(cfg.slippage&&candles.some(r=>['open','high','low','close'].some(k=>Math.abs(r[k]/tickSize-Math.round(r[k]/tickSize))>1e-6)))fail('Tick grid mismatch')
 const trades=[];let position=null,pending=null,profit=0
 for(let i=0;i<candles.length;i++){
  const bar=candles[i]
  if(pending==='entry'){
   const price=bar.open+entry.direction*slip
   if(price<=0||entry.qty*price*(1+fee)>cfg.initialCapital+profit)fail('Insufficient simulated capital')
   position={entry_id:entry.id,entry_time:bar.openTime,entry_price:price,size:entry.direction*entry.qty}
  }else if(pending==='close'){
   const price=bar.open-entry.direction*slip
   if(price<=0)fail('Invalid simulated exit')
   const commission=(position.entry_price+price)*entry.qty*fee,pnl=(price-position.entry_price)*position.size-commission
   trades.push({...position,exit_id:entry.id,exit_time:bar.openTime,exit_price:price,commission,profit:pnl})
   profit+=pnl;position=null
  }
  pending=null
  if(enter[i]===1&&exit[i]===1)fail('Ambiguous simultaneous signals')
  if(!position&&enter[i]===1)pending='entry'
  if(position&&exit[i]===1)pending='close'
 }
 return {version:Number(v[1]),plots:[],compatibility:'mit_fixed_market_strategy_subset',externalParity:'unverified',strategy:{engine:'PolyEase independent MIT numeric strategy subset',trades,openTrades:position?[position]:[],pending:pending?[{id:entry.id,type:pending}]:[],netProfit:profit,positionSize:position?.size??0,configuration:cfg,limitations:['Next observed open fills, fixed size, one position, full close','No liquidation, intrabar path, reversal, limit or stop orders','No external parity or real orders']}}
}
