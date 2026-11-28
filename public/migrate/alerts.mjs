import {validateExpression,periods,drawingOperand,requiresPerpetual} from '../v3/rules.mjs'
import {validatePineAlert,preparePineAlertExpression} from '../v3/pine-alert-expression.mjs'
import {requiredPeriods} from '../v3/market-data.mjs'
import {isSpotMarket,binanceMarket,market} from '../market.mjs'
import {previewTradingViewWatchlist} from './core.mjs'
import {mappedName,migrationPeriod,migrationParams,migrationDrawing} from './name-map.mjs'
export const migrationAlertKey='charts.tradingview.alert.draft.v1'
const validCoin=coin=>typeof coin==='string'&&!binanceMarket(coin)&&(/^[A-Za-z0-9._:-]{1,30}$/.test(coin)||isSpotMarket(coin))
const validCoins=(coins,max)=>Array.isArray(coins)&&coins.length>0&&coins.length<=max&&new Set(coins).size===coins.length&&coins.every(validCoin)
const opValid=op=>['gt','gte','lt','lte','crossUp','crossDown'].includes(op)
export const alertCoins=a=>a.coins??[a.coin]
export function normalizeMigrationExpression(expression,decisions={}){
 if(!expression||typeof expression!=='object'||Array.isArray(expression))throw Error('Invalid expression')
 const op=mappedName('operator',expression.op,decisions),out={...expression,op}
 if(out.period!==undefined)out.period=migrationPeriod(out.period,{monitor:true,decisions}).period
 if(out.children)out.children=out.children.map(x=>normalizeMigrationExpression(x,decisions))
 for(const key of ['left','right','upper'])if(out[key])out[key]=normalizeOperand(out[key],decisions)
 if(op==='crossing'){if(Object.keys(out).some(k=>!['op','left','right'].includes(k)))throw Error('Invalid crossing condition');const {left,right}=out;return {op:'or',children:[{op:'crossUp',left,right},{op:'crossDown',left,right}]}}
 return out
}
function normalizeOperand(value,decisions){
 const out={...value}
 if(out.period!==undefined)out.period=migrationPeriod(out.period,{monitor:true,decisions}).period
 if(out.kind==='indicator'){out.name=mappedName('indicator',out.name,decisions);out.params=migrationParams(out.name,out.params)}
 if(out.kind==='drawing')out.geometry=migrationDrawing(out.geometry,decisions)
 if(out.input)out.input=normalizeOperand(out.input,decisions)
 return out
}
function expressionFor({period,kind,op,value,params,source,title,engine='mit',lookback=100,expression,drawing,field='macd',compareTo='signal'}){
 if(kind==='pine')return preparePineAlertExpression({op:'pineAlert',period,lookback,source,title,engine})
 if(kind==='condition')return validateExpression(expression,{localContext:false})
 if(op==='crossing'){return {op:'or',children:[expressionFor({period,kind,op:'crossUp',value,params,source,title,engine,lookback,expression,drawing,field,compareTo}),expressionFor({period,kind,op:'crossDown',value,params,source,title,engine,lookback,expression,drawing,field,compareTo})]}}
 if(!Object.hasOwn(periods,period)||!opValid(op))throw Error('Invalid alert condition')
 const close={kind:'close',period}
 if(kind==='drawing')return validateExpression({op,left:close,right:drawingOperand(drawing,period)},{localContext:false})
 if(kind==='macd'){
  const p=params??[12,26,9],left={kind:'indicator',period,name:'MACD',params:p,field}
  const right=compareTo==='signal'?{...left,field:'signal'}:compareTo==='macd'?{...left,field:'macd'}:compareTo==='value'&&Number.isFinite(value)?{kind:'constant',value}:null
  if(!right||right.kind==='indicator'&&left.field===right.field)throw Error('Invalid MACD comparison')
  return validateExpression({op,left,right},{localContext:false})
 }
 if(!Number.isFinite(value))throw Error('Invalid alert condition')
 if(kind==='price'&&value<=0)throw Error('Invalid alert threshold')
 if(kind==='rsi'&&(value<0||value>100))throw Error('Invalid RSI threshold')
 const left=kind==='price'?close:kind==='rsi'?{kind:'indicator',period,name:'RSI',params:[params],field:'p0'}:null
 if(!left)throw Error('Unsupported alert condition')
 return validateExpression({op,left,right:{kind:'constant',value}},{localContext:false})
}
export function migrationAlert(input,decisions={}){
 const kind=mappedName('kind',input.kind,decisions),period=migrationPeriod(input.period,{monitor:true,decisions}).period
 input={...input,kind,period,...(input.op?{op:mappedName('operator',input.op,decisions)}:{}),...(input.expression&&kind==='condition'?{expression:normalizeMigrationExpression(input.expression,decisions)}:{})}
 const coins=input.coins??[input.coin]
 if(!validCoins(coins,4)||!Object.hasOwn(periods,period))throw Error('Unsupported monitoring market or period')
 const expression=expressionFor(input)
 if(coins.some(isSpotMarket)&&requiresPerpetual(expression))throw Error('derivatives_not_applicable_to_spot')
 if(!requiredPeriods(expression).includes(period))throw Error('trigger_period_not_in_rule')
 return {...(coins.length===1?{coin:coins[0]}:{coins:[...coins]}),expression,policy:{mode:'once-per-bar',period,intervalMs:0,cooldownMs:0,expiresAt:null}}
}
export function migrationScanner({name,coins,expression},decisions={}){
 expression=normalizeMigrationExpression(expression,decisions)
 if(typeof name!=='string'||!name.trim()||new TextEncoder().encode(name).length>240||!validCoins(coins,16))throw Error('Invalid scanner name or market list')
 validateExpression(expression,{localContext:false})
 if(coins.some(isSpotMarket)&&requiresPerpetual(expression))throw Error('derivatives_not_applicable_to_spot')
 return {kind:'scanner',name:name.trim(),coins:[...coins],expression}
}
// The prepared CHATS package carries explicit markets and drawing references.
// Never silently drop one market from a multi-market rule or substitute a venue.
export function packageMigrationAlert(a,catalog,panes,watch,selections={},decisions={}){
 a={...a,kind:mappedName('kind',a.kind,decisions),...(a.period!==undefined?{period:migrationPeriod(a.period,{monitor:true,decisions}).period}:{})}
 if((a.scope==='watchlist'&&Object.keys(selections).length)||(a.symbols??(a.symbol?[a.symbol]:[])).some(s=>Object.hasOwn(selections,s)))throw Error('Review substituted market alert thresholds manually')
 const resolve=s=>{const coin=previewTradingViewWatchlist(s,catalog,selections).mapped[0]?.coin;if(!coin||!watch.includes(coin))throw Error('Unsupported monitoring market');return coin}
 const symbols=a.symbols??(a.symbol?[a.symbol]:null)
 const coins=a.scope==='watchlist'?(symbols?(()=>{throw Error('Ambiguous watchlist scope')})():watch):Array.isArray(symbols)?symbols.map(resolve):[]
 if(a.kind==='scanner')return migrationScanner({...a,coins},decisions)
 let drawing
 if(a.kind==='drawing'){
  if(coins.length!==1||typeof a.drawingId!=='string')throw Error('Invalid drawing reference')
  const matches=panes.filter(p=>p.coin===coins[0]&&p.period===a.period).flatMap(p=>p.drawingsByMarket?.[market(p.coin).id]??[]).filter(d=>d.id===a.drawingId)
  if(matches.length!==1)throw Error('Missing or ambiguous drawing reference')
  drawing=matches[0]
 }
 return migrationAlert({...a,coins,drawing},decisions)
}
export function readMigrationAlert(storage){
 const value=JSON.parse(storage.getItem(migrationAlertKey)||'null')
 if(!value)return null
 const {expression,policy}=value,coins=alertCoins(value)
 if(!validCoins(coins,4)||!policy||policy.mode!=='once-per-bar'||!Object.hasOwn(periods,policy.period)||!requiredPeriods(expression).includes(policy.period))throw Error('Invalid migration alert draft')
 if(expression?.op==='pineAlert')validatePineAlert(expression);else validateExpression(expression,{localContext:false})
 return {...(coins.length===1?{coin:coins[0]}:{coins}),expression,policy:{mode:'once-per-bar',period:policy.period,intervalMs:0,cooldownMs:0,expiresAt:null}}
}
