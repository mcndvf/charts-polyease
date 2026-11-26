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
export function evaluateMitStrategy(source,candles,{interval,now=Date.now(),tickSize,advanced=false}={}){
 if(typeof source!=='string'||source.length>16384||!Number.isSafeInteger(interval)||interval<=0||candles.some((r,i)=>r.openTime+interval>now||r.low<=0||i&&r.openTime!==candles[i-1].openTime+interval))fail('Strategies require continuous positive elapsed candles')
 const code=source.replace(/\r\n?/g,'\n').trimStart()
 const lines=code.split('\n'),v=/^\/\/@version=(5|6)[ \t]*$/.exec(lines.shift())
 if(!v||lines.some(l=>/^\s*\/\/\s*@version\b/.test(l)))fail('Pine v5/v6 required')
 // Full line matching deliberately excludes mixed indentation, arbitrary
 // statements, order types, options and intrabar controls.
 const decl=lines.shift(),d=/^strategy\(\s*"[^"\\\n]*"\s*((?:,\s*[^(),]+)*)\s*\)$/.exec(decl??'')
 if(!d)fail('Unsupported strategy declaration')
 const cfg={initialCapital:1000000,qty:1,commission:0,slippage:0,pyramiding:1},seen=new Set()
 for(const item of d[1].split(',').slice(1)){
  const m=/^\s*(initial_capital|default_qty_type|default_qty_value|commission_type|commission_value|slippage|pyramiding)\s*=\s*(.*?)\s*$/.exec(item)
  if(!m||seen.has(m[1]))fail('Unsupported or duplicate strategy configuration')
  seen.add(m[1]);const [_,k,x]=m
  if(k==='default_qty_type'||k==='commission_type'){if(x!==(k==='default_qty_type'?'strategy.fixed':'strategy.commission.percent'))fail('Only fixed sizing and percent commission supported');continue}
  if(!/^\d+(?:\.\d+)?$/.test(x))fail('Numeric literal required')
  if(k==='initial_capital')cfg.initialCapital=num(x,1e9)
  if(k==='default_qty_value')cfg.qty=num(x,1e6)
  if(k==='commission_value')cfg.commission=num(x,5,true)
  if(k==='pyramiding'){if(!advanced||!Number.isSafeInteger(Number(x))||Number(x)>10)fail('Pyramiding requires advanced mode and integer 0–10');cfg.pyramiding=Math.max(1,Number(x))}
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
  if(orders.length>=(advanced?12:2))fail('Strategy order statement limit')
  const cmd=lines[++i]??''
  const entry=/^(?: {4}|\t)strategy\.entry\(\s*"([A-Za-z0-9_-]{1,64})"\s*,\s*strategy\.(long|short)((?:\s*,\s*(?:qty|limit|stop)\s*=\s*(?:\d+(?:\.\d+)?|[A-Za-z_][A-Za-z0-9_]*))*)\s*\)$/.exec(cmd)
  const close=/^(?: {4}|\t)strategy\.close\(\s*"([A-Za-z0-9_-]{1,64})"((?:\s*,\s*(?:qty|qty_percent)\s*=\s*(?:\d+(?:\.\d+)?|[A-Za-z_][A-Za-z0-9_]*))*)\s*\)$/.exec(cmd)
  const cancel=/^(?: {4}|\t)strategy\.cancel\(\s*"([A-Za-z0-9_-]{1,64})"\s*\)$/.exec(cmd)
  const cancelAll=/^(?: {4}|\t)strategy\.cancel_all\(\s*\)$/.exec(cmd)
  const closeAll=/^(?: {4}|\t)strategy\.close_all\(\s*\)$/.exec(cmd)
  const bracket=/^(?: {4}|\t)strategy\.exit\(\s*"([A-Za-z0-9_-]{1,64})"\s*,\s*from_entry\s*=\s*"([A-Za-z0-9_-]{1,64})"((?:\s*,\s*(?:limit|stop)\s*=\s*(?:\d+(?:\.\d+)?|[A-Za-z_][A-Za-z0-9_]*))*)\s*\)$/.exec(cmd)
  function options(text){
   const out={}
   for(const a of text.split(',').slice(1)){
    const m=/^\s*(qty|qty_percent|limit|stop)\s*=\s*(\d+(?:\.\d+)?|[A-Za-z_][A-Za-z0-9_]*)\s*$/.exec(a)
    if(!m||Object.hasOwn(out,m[1]))fail('Invalid or duplicate order option')
    const k=m[1],x=m[2]
    if(/^[A-Za-z_]/.test(x)){
     if(!advanced)fail('Dynamic order arguments require advanced mode')
     out[k]={series:x}
    }else out[k]=num(x,k==='qty_percent'?100:k==='qty'?1e6:1e12)
   }
   return out
  }
  if(entry){
   const o=options(entry[3])
   if(o.limit&&o.stop||!advanced&&(o.limit||o.stop))fail('Unsupported entry order type')
   orders.push({type:'entry',id:entry[1],direction:entry[2]==='long'?1:-1,qty:o.qty??cfg.qty,limit:o.limit,stop:o.stop})
  }else if(close){
   const o=options(close[2])
   if(o.qty&&o.qty_percent||!advanced&&Object.keys(o).length)fail('Unsupported close quantity')
   orders.push({type:'close',id:close[1],qty:o.qty,qty_percent:o.qty_percent})
  }else if(advanced&&(cancel||cancelAll)){
   orders.push(cancel?{type:'cancel',id:cancel[1]}:{type:'cancel_all'})
  }else if(closeAll&&advanced){
   orders.push({type:'close_all'})
  }else if(bracket&&advanced){
   const o=options(bracket[3])
   if(!o.limit&&!o.stop)fail('Bracket requires stop or limit')
   orders.push({type:'exit',id:bracket[1],from:bracket[2],limit:o.limit,stop:o.stop})
  }else fail('Unsupported order statement')
  // Wrap the entire condition, so nested ternaries cannot change the mapping.
  conditions.push('plot(('+match[1]+')?1:0,"Signal '+orders.length+'")')
 }
 const multi=advanced&&(cfg.pyramiding>1||orders.filter(o=>o.type==='entry').length>1||orders.some(o=>o.type==='close_all'))
 const entryIds=new Set(orders.filter(o=>o.type==='entry').map(o=>o.id))
 if(multi){
  if(!entryIds.size||orders.some(o=>o.type==='exit'||o.limit!==undefined||o.stop!==undefined||o.type==='close'&&!entryIds.has(o.id)))fail('Multi-entry mode supports market entries and closes only')
 }else if(orders.length<2||orders[0].type!=='entry'||orders.slice(1).some(o=>o.type==='entry'||!['cancel','cancel_all'].includes(o.type)&&(o.from??o.id)!==orders[0].id)||orders.filter(o=>o.type==='exit').length>1||!advanced&&orders.length!==2)fail('Expected one entry followed by matching exits')
 // Ensure the vendor AST recognized every original statement and the two
 // one-line conditional blocks, not an error-recovered alternative.
 const ast=parse(code),body=ast.body
 if(body.length!==1+vars.length+orders.length||body[0]?.expression?.callee?.name!=='strategy')fail('Strategy parse mismatch')
 for(let i=0;i<orders.length;i++){
  const stmt=body[1+vars.length+i],call=stmt?.consequent?.body?.[0]?.expression
  if(stmt?.type!=='IfStatement'||stmt.alternate||stmt.consequent.body.length!==1||call?.callee?.object?.name!=='strategy'||call.callee.property?.name!==orders[i].type||(['close_all','cancel_all'].includes(orders[i].type)?call.arguments.length!==0:val(call.arguments[0])!==orders[i].id))fail('Strategy block parse mismatch')
 }
 const dynamic=[...new Set(orders.flatMap(o=>['qty','qty_percent','limit','stop'].map(k=>o[k]?.series).filter(Boolean)))]
 if(dynamic.length+conditions.length>12)fail('Strategy signal and dynamic series limit')
 const signals=evaluateMitIndicator([head,...vars,...conditions,...dynamic.map(x=>'plot('+x+')')].join('\n'),candles,{interval,now})
 // Independently compare normalized condition ASTs of original and rewritten code.
 const rewritten=parse([head,...vars,...conditions].join('\n'))
 assertExactAst([head,...vars,...conditions].join('\n'),rewritten)
 const canon=x=>JSON.stringify(x,(k,v)=>['loc','start','end','raw'].includes(k)?undefined:v)
 for(let i=0;i<vars.length;i++)if(canon(body[i+1])!==canon(rewritten.body[i+1]))fail('Strategy variable parse mismatch')
 for(let i=0;i<orders.length;i++)if(canon(body[1+vars.length+i].test)!==canon(rewritten.body[1+vars.length+i].expression.arguments[0].test))fail('Strategy condition parse mismatch')
 const signalValues=signals.plots.map(p=>p.points.map(x=>x.value))
 function resolveOrder(o,i){
  const r={...o}
  for(const k of ['qty','qty_percent','limit','stop'])if(o[k]?.series){
   const x=signalValues[orders.length+dynamic.indexOf(o[k].series)][i]
   if(x===null)fail('Order argument unavailable on signal bar')
   r[k]=num(x,k==='qty_percent'?100:k==='qty'?1e6:1e12)
  }
  return r
 }
 const entry=orders[0],slip=cfg.slippage*(tickSize??0),fee=cfg.commission/100
 if(cfg.slippage&&candles.some(r=>['open','high','low','close'].some(k=>Math.abs(r[k]/tickSize-Math.round(r[k]/tickSize))>1e-6)))fail('Tick grid mismatch')
 if(multi)return marketMulti({orders,signalValues,resolveOrder,candles,cfg,slip,fee,version:Number(v[1])})
 const trades=[];let position=null,pending=null,bracket=null,profit=0
 // Order activation is after the signal close. Gap fills use the observed
 // open. Reject ambiguous bracket intrabar ordering instead of guessing.
 function trigger(bar,dir,order){
  if(order.limit!==undefined&&order.stop!==undefined){
   if(dir===1&&order.limit>=order.stop||dir===-1&&order.limit<=order.stop)fail('Invalid bracket geometry')
   const a=trigger(bar,dir,{limit:order.limit}),b=trigger(bar,dir,{stop:order.stop})
   if(a?.atOpen)return a
   if(b?.atOpen)return b
   if(a&&b)fail('Ambiguous same-bar stop and limit')
   return a??b
  }
  if(order.limit!==undefined){
   const p=order.limit,atOpen=dir===1?bar.open<=p:bar.open>=p
   return atOpen?{price:bar.open,atOpen:true}:dir===1?bar.low<=p?{price:p}:null:bar.high>=p?{price:p}:null
  }
  if(order.stop!==undefined){
   const p=order.stop,atOpen=dir===1?bar.open>=p:bar.open<=p
   return atOpen?{price:bar.open+dir*slip,atOpen:true}:dir===1?bar.high>=p?{price:p+slip}:null:bar.low<=p?{price:p-slip}:null
  }
  return {price:bar.open+dir*slip,atOpen:true}
 }
 function exitAt(bar,price,order){
  const available=Math.abs(position.size),qty=order.qty!==undefined?Math.min(order.qty,available):order.qty_percent!==undefined?available*order.qty_percent/100:available
  if(price<=0||qty<=0)fail('Invalid simulated exit')
  const commission=(position.entry_price+price)*qty*fee,pnl=(price-position.entry_price)*qty*entry.direction-commission
  trades.push({...position,size:qty*entry.direction,exit_id:order.id,exit_time:bar.openTime,exit_price:price,commission,profit:pnl})
  profit+=pnl
  const remaining=available-qty
  if(remaining<1e-10){position=null;bracket=null}
  else position={...position,size:remaining*entry.direction}
 }
 for(let i=0;i<candles.length;i++){
  const bar=candles[i]
  if(pending?.type==='entry'){
   const f=trigger(bar,entry.direction,pending)
   if(f){
    const price=f.price
    if(price<=0||pending.qty*price*(1+fee)>cfg.initialCapital+profit)fail('Insufficient simulated capital')
    position={entry_id:entry.id,entry_time:bar.openTime,entry_price:price,size:entry.direction*pending.qty}
    pending=null
   }
  }else if(pending?.type==='close'){
   exitAt(bar,bar.open-entry.direction*slip,pending);pending=null
  }
  if(position&&bracket){
   const f=trigger(bar,-entry.direction,bracket)
   if(f)exitAt(bar,f.price,bracket)
  }
  const matched=orders.filter((_,j)=>signalValues[j][i]===1)
  if(matched.length>1)fail('Ambiguous simultaneous signals')
  if(!matched.length)continue
  const order=resolveOrder(matched[0],i)
  if(order.type==='cancel_all'||order.type==='cancel'){
   if(pending&&(order.type==='cancel_all'||pending.id===order.id))pending=null
   if(bracket&&(order.type==='cancel_all'||bracket.id===order.id))bracket=null
  }else if(order.type==='entry'&&!position)pending=order
  else if(order.type==='close'&&position){if(bracket)fail('Market close with active bracket is unsupported');pending=order}
  else if(order.type==='exit'&&position)bracket=order
 }
 return {version:Number(v[1]),plots:[],compatibility:advanced?'mit_advanced_order_subset':'mit_fixed_market_strategy_subset',externalParity:'unverified',strategy:{engine:'PolyEase independent MIT numeric strategy subset',trades,openTrades:position?[position]:[],pending:[...(pending?[pending]:[]),...(bracket?[bracket]:[])],netProfit:profit,positionSize:position?.size??0,configuration:cfg,limitations:advanced?['Next-bar activation; literal or signal-bar numeric order arguments, one position, partial market closes and full bracket exit','Ambiguous intrabar fills rejected; no pyramiding, reversal, liquidation or external parity','No real orders']:['Next observed open fills, fixed size, one position, full close','No liquidation, intrabar path, reversal, limit or stop orders','No external parity or real orders']}}

}

// Separate multi-lot market-only path; existing single-entry conditional
// broker is unchanged. FIFO, fixed or precomputed quantity, next-open fills.
function marketMulti({orders,signalValues,resolveOrder,candles,cfg,slip,fee,version}){
 const lots=[],trades=[];let pending=null,profit=0
 const direction=()=>Math.sign(lots[0]?.size??0)
 const total=()=>lots.reduce((s,l)=>s+Math.abs(l.size),0)
 function closeLots(bar,qty,exitId,price){
  if(price<=0||!Number.isFinite(price))fail('Invalid simulated exit price')
  for(let i=0;i<lots.length&&qty>1e-10;){
   const lot=lots[i],available=Math.abs(lot.size),n=Math.min(qty,available),dir=Math.sign(lot.size)
   // Pine defaults to FIFO even when a specific entry ID requests the close.
   const commission=(lot.entry_price+price)*n*fee,pnl=(price-lot.entry_price)*n*dir-commission
   trades.push({...lot,size:n*dir,exit_id:exitId,exit_time:bar.openTime,exit_price:price,commission,profit:pnl})
   profit+=pnl;qty-=n
   if(available-n<1e-10)lots.splice(i,1)
   else{lot.size=dir*(available-n);i++}
  }
 }
 for(let i=0;i<candles.length;i++){
  const bar=candles[i]
  if(pending){
   const o=pending;pending=null
   if(o.type==='entry'){
    const price=bar.open+o.direction*slip
    if(price<=0)fail('Invalid simulated entry price')
    if(direction()&&direction()!==o.direction)closeLots(bar,total(),o.id,price)
    if(lots.length<cfg.pyramiding){
     const exposure=(total()+o.qty)*price
     const openPnl=lots.reduce((s,l)=>s+(price-l.entry_price)*l.size-Math.abs(l.size)*l.entry_price*fee,0)
     if(exposure+o.qty*price*fee>cfg.initialCapital+profit+openPnl)fail('Insufficient simulated capital')
     lots.push({entry_id:o.id,entry_time:bar.openTime,entry_price:price,size:o.direction*o.qty})
    }
   }else if(lots.length){
    const requested=o.type==='close_all'?total():lots.filter(l=>l.entry_id===o.id).reduce((s,l)=>s+Math.abs(l.size),0)
    const qty=Math.min(requested,o.qty??(requested*(o.qty_percent??100)/100))
    if(qty>0)closeLots(bar,qty,o.id??'close_all',bar.open-direction()*slip)
   }
  }
  const active=orders.map((o,j)=>signalValues[j][i]===1?o:null).filter(Boolean)
  if(active.length>1)fail('Ambiguous simultaneous signals')
  if(active.length){
   const o=resolveOrder(active[0],i)
   if(o.type==='entry'&&(direction()!==o.direction||lots.length<cfg.pyramiding))pending=o
   else if(o.type==='close_all'&&lots.length||o.type==='close'&&lots.some(l=>l.entry_id===o.id))pending=o
  }
 }
 return {version,plots:[],compatibility:'mit_advanced_market_multi_entry_subset',externalParity:'unverified',strategy:{engine:'PolyEase independent MIT multi-entry market subset',trades,openTrades:lots,pending:pending?[pending]:[],netProfit:profit,positionSize:lots.reduce((s,l)=>s+l.size,0),configuration:cfg,limitations:['Next-open market fills; bounded pyramiding, FIFO closes, direction reversal','No simultaneous signals, conditional multi-entry orders, liquidation or external parity','No real orders']}}
}
