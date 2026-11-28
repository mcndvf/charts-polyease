import {validateExpression,periods} from '../v3/rules.mjs'
import {validatePineAlert} from '../v3/pine-alert-expression.mjs'
import {isSpotMarket,binanceMarket} from '../market.mjs'
export const migrationAlertKey='charts.tradingview.alert.draft.v1'
export function migrationAlert({coin,period,kind,op,value,params,source,title,engine='mit',lookback=100}){
 if(typeof coin!=='string'||binanceMarket(coin)||!(/^[A-Za-z0-9._:-]{1,30}$/.test(coin)||isSpotMarket(coin))||!Object.hasOwn(periods,period))throw Error('Unsupported monitoring market or period')
 let expression
 if(kind==='pine'){
  expression=validatePineAlert({op:'pineAlert',period,lookback,source,title,engine})
 }else{
  if(!['gt','gte','lt','lte','crossUp','crossDown'].includes(op)||!Number.isFinite(value))throw Error('Invalid alert condition')
  if(kind==='price'&&value<=0)throw Error('Invalid alert threshold')
  if(kind==='rsi'&&(value<0||value>100))throw Error('Invalid RSI threshold')
  const left=kind==='price'?{kind:'close',period}:kind==='rsi'?{kind:'indicator',period,name:'RSI',params:[params],field:'p0'}:null
  if(!left)throw Error('Unsupported alert condition')
  expression=validateExpression({op,left,right:{kind:'constant',value}})
 }
 return {coin,expression,policy:{mode:'once-per-bar',period,intervalMs:0,cooldownMs:0,expiresAt:null}}
}
export function readMigrationAlert(storage){
 const value=JSON.parse(storage.getItem(migrationAlertKey)||'null')
 if(!value)return null
 const {coin,expression,policy}=value
 if(typeof coin!=='string'||binanceMarket(coin)||!(/^[A-Za-z0-9._:-]{1,30}$/.test(coin)||isSpotMarket(coin))||!policy||policy.mode!=='once-per-bar'||!Object.hasOwn(periods,policy.period))throw Error('Invalid migration alert draft')
 if(expression?.op==='pineAlert')validatePineAlert(expression);else validateExpression(expression)
 return {coin,expression,policy:{mode:'once-per-bar',period:policy.period,intervalMs:0,cooldownMs:0,expiresAt:null}}
}
