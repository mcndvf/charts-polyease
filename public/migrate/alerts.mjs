import {validateExpression,periods,drawingOperand,requiresPerpetual} from '../v3/rules.mjs'
import {validatePineAlert} from '../v3/pine-alert-expression.mjs'
import {requiredPeriods} from '../v3/market-data.mjs'
import {isSpotMarket,binanceMarket,market} from '../market.mjs'
import {previewTradingViewWatchlist} from './core.mjs'
export const migrationAlertKey='charts.tradingview.alert.draft.v1'
const validCoin=coin=>typeof coin==='string'&&!binanceMarket(coin)&&(/^[A-Za-z0-9._:-]{1,30}$/.test(coin)||isSpotMarket(coin))
const validCoins=(coins,max)=>Array.isArray(coins)&&coins.length>0&&coins.length<=max&&new Set(coins).size===coins.length&&coins.every(validCoin)
const opValid=op=>['gt','gte','lt','lte','crossUp','crossDown'].includes(op)
export const alertCoins=a=>a.coins??[a.coin]
function expressionFor({period,kind,op,value,params,source,title,engine='mit',lookback=100,expression,drawing,field='macd',compareTo='signal'}){
 if(kind==='pine')return validatePineAlert({op:'pineAlert',period,lookback,source,title,engine})
 if(kind==='condition')return validateExpression(expression,{localContext:false})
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
export function migrationAlert(input){
 const coins=input.coins??[input.coin],period=input.period
 if(!validCoins(coins,4)||!Object.hasOwn(periods,period))throw Error('Unsupported monitoring market or period')
 const expression=expressionFor(input)
 if(coins.some(isSpotMarket)&&requiresPerpetual(expression))throw Error('derivatives_not_applicable_to_spot')
 if(!requiredPeriods(expression).includes(period))throw Error('trigger_period_not_in_rule')
 return {...(coins.length===1?{coin:coins[0]}:{coins:[...coins]}),expression,policy:{mode:'once-per-bar',period,intervalMs:0,cooldownMs:0,expiresAt:null}}
}
export function migrationScanner({name,coins,expression}){
 if(typeof name!=='string'||!name.trim()||new TextEncoder().encode(name).length>240||!validCoins(coins,16))throw Error('Invalid scanner name or market list')
 validateExpression(expression,{localContext:false})
 if(coins.some(isSpotMarket)&&requiresPerpetual(expression))throw Error('derivatives_not_applicable_to_spot')
 return {kind:'scanner',name:name.trim(),coins:[...coins],expression}
}
// The prepared CHATS package carries explicit markets and drawing references.
// Never silently drop one market from a multi-market rule or substitute a venue.
export function packageMigrationAlert(a,catalog,panes,watch,selections={}){
 const resolve=s=>{const coin=previewTradingViewWatchlist(s,catalog,selections).mapped[0]?.coin;if(!coin||!watch.includes(coin))throw Error('Unsupported monitoring market');return coin}
 const symbols=a.symbols??(a.symbol?[a.symbol]:null)
 const coins=a.scope==='watchlist'?(symbols?(()=>{throw Error('Ambiguous watchlist scope')})():watch):Array.isArray(symbols)?symbols.map(resolve):[]
 if(a.kind==='scanner')return migrationScanner({...a,coins})
 let drawing
 if(a.kind==='drawing'){
  if(coins.length!==1||typeof a.drawingId!=='string')throw Error('Invalid drawing reference')
  const matches=panes.filter(p=>p.coin===coins[0]&&p.period===a.period).flatMap(p=>p.drawingsByMarket?.[market(p.coin).id]??[]).filter(d=>d.id===a.drawingId)
  if(matches.length!==1)throw Error('Missing or ambiguous drawing reference')
  drawing=matches[0]
 }
 return migrationAlert({...a,coins,drawing})
}
export function readMigrationAlert(storage){
 const value=JSON.parse(storage.getItem(migrationAlertKey)||'null')
 if(!value)return null
 const {expression,policy}=value,coins=alertCoins(value)
 if(!validCoins(coins,4)||!policy||policy.mode!=='once-per-bar'||!Object.hasOwn(periods,policy.period)||!requiredPeriods(expression).includes(policy.period))throw Error('Invalid migration alert draft')
 if(expression?.op==='pineAlert')validatePineAlert(expression);else validateExpression(expression,{localContext:false})
 return {...(coins.length===1?{coin:coins[0]}:{coins}),expression,policy:{mode:'once-per-bar',period:policy.period,intervalMs:0,cooldownMs:0,expiresAt:null}}
}
