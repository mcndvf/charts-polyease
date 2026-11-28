import {Worker} from 'node:worker_threads'
import {createHash} from 'node:crypto'
import {confirmedBarsAsOf,periods} from '../../public/v3/rules.mjs'
import {validatePineAlert,preparePineAlertExpression} from '../../public/v3/pine-alert-expression.mjs'
import {isSpotMarket,binanceMarket} from '../../public/market.mjs'
export async function evaluatePrivatePineAlert(rule,inputs,t,{timeoutMs=5000}={}){
 const expr=validatePineAlert(rule.expression),interval=periods[expr.period]
 if(rule.evaluationMode!=='confirmed'||!Number.isSafeInteger(t))throw Error('confirmed_pine_only')
 const rows=confirmedBarsAsOf(inputs.bars?.[expr.period],interval,t).slice(-expr.lookback)
 const barEnd=Math.floor(t/interval)*interval
 if(rows.length!==expr.lookback||rows.at(-1).timestamp+interval!==barEnd||rows.some((r,i)=>i&&r.timestamp-rows[i-1].timestamp!==interval))throw Error('Pine alert requires latest complete contiguous lookback')
 const candles=rows.map(r=>{
  const {timestamp:openTime,open,high,low,close,volume}=r
  if(![open,high,low,close,volume].every(Number.isFinite)||high<Math.max(open,close,low)||low>Math.min(open,close)||volume<0)throw Error('invalid_pine_candle')
  return {openTime,open,high,low,close,volume}
 })
 const result=await new Promise((resolve,reject)=>{
  const worker=new Worker(new URL('./pine-alert-worker.mjs',import.meta.url),{workerData:{source:expr.source,title:expr.title,candles,interval,now:t,engine:expr.engine??'mit',symbol:inputs.asset??'UNKNOWN'},env:{},execArgv:[],resourceLimits:{maxOldGenerationSizeMb:64,maxYoungGenerationSizeMb:16,stackSizeMb:2}})
  let done=false
  function finish(error,value){if(done)return;done=true;clearTimeout(timer);void worker.terminate();error?reject(error):resolve(value)}
  const timer=setTimeout(()=>finish(Error('Pine alert worker deadline exceeded')),timeoutMs)
  worker.once('message',r=>r?.ok?finish(null,r):finish(Error(r?.error??'Pine alert failed')))
  worker.once('error',e=>finish(e));worker.once('exit',()=>finish(Error('Pine alert worker exited')))
 })
 return {ruleId:rule.id,revision:rule.revision,engineVersion:expr.engine==='resin'?'private-resin-pine-alert.v1':'private-mit-pine-alert.v1',evaluationMode:'confirmed',time:t,hit:result.hit,evidence:{op:'pineAlert',hit:result.hit,barEnd,period:expr.period,lookback:expr.lookback,firstBar:rows[0].timestamp,latestAvailableAt:rows.at(-1).availableAt,sourceSha256:createHash('sha256').update(expr.source).digest('hex'),condition:result.condition,version:result.version,...(result.builtinLibraries?{builtinLibraries:result.builtinLibraries}:{}),compatibility:result.compatibility,externalParity:'unverified',windowSemantics:'fixed rolling closed-bar lookback, recomputed per bar'}}
}

export async function verifyPrivatePineImport(expression,coins,{source,now=Date.now}={}){
 if(!source||!Array.isArray(coins)||!coins.length||coins.length>4||new Set(coins).size!==coins.length||coins.some(c=>typeof c!=='string'||isSpotMarket(c)||binanceMarket(c)))throw Error('private_pine_alert_unavailable')
 const universe=await source.loadUniverse(),catalog=universe.map(e=>({coin:e.market.coin}))
 const entries=coins.map(c=>{const e=universe.find(x=>x.market.coin===c);if(!e)throw Error('Missing verified market context');return e})
 const prepared=preparePineAlertExpression(expression,{catalog}),automatic=expression.engine===undefined||expression.engine==='auto'
 const rule={id:'pine-import-check',revision:1,evaluationMode:'confirmed',expression:prepared}
 // Data errors never cause engine changes; both engines see the same data.
 const inputs=[]
 for(const e of entries)inputs.push(await source.loader(e,rule))
 const at=now()
 async function evaluate(expr){
  for(const data of inputs)await evaluatePrivatePineAlert({...rule,expression:expr},data,at)
  return expr
 }
 try{return await evaluate(prepared)}catch(e){
  if(!automatic||prepared.engine!=='mit'||/deadline|timeout|contiguous|latest|missing.*(?:data|history|market)|matching alertcondition title/i.test(e.message))throw e
  return evaluate(preparePineAlertExpression(expression,{catalog,engine:'resin'}))
 }
}
