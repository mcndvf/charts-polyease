// Executed only inside a fresh QuickJS guest, never in the host browser.
import {transpile,run,Context,compile,VERSION} from '@nullarch/resin'
import {installResinTimezones,tzdataVersion} from './resin-timezones.mjs'
installResinTimezones()
const MAX_ROWS=2000
let events=[],onceBar=-1
Context.prototype.peHistoricalAlert=function(kind,line,column,value,second,third){
 if(kind==='alertcondition'){if(value!==true&&!(typeof value==='number'&&Number.isFinite(value)&&value!==0))return; if(typeof second!=='string'||typeof third!=='string')stop('Invalid alertcondition text')}
 else {if(typeof value!=='string'||!['freq_all','freq_once_per_bar','freq_once_per_bar_close'].includes(second))stop('Invalid alert message or frequency');if(second==='freq_once_per_bar'){if(onceBar===this.idx)return;onceBar=this.idx}}
 if(events.length>=4096)stop('Historical alert event limit')
 const message=kind==='alert'?value:third,title=kind==='alertcondition'?second:null
 if(message.length>4096||title!==null&&title.length>120)stop('Historical alert text limit')
 events.push({kind,line,column,bar:this.idx,timestamp:this.time[this.idx],message,title,frequency:kind==='alert'?second:null})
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
 const {source,rows,timeframe,tickSize,symbol,libraries=[]}=input
 if(typeof source!=='string'||source.length>65536||!Array.isArray(rows)||!rows.length||rows.length>MAX_ROWS)stop('Invalid historical source or data size')
 const sources=[source,...libraries.map(p=>p.source)]
 // No implicit vendor feed or timezone fallback. IANA data is pinned in the guest.
 if(sources.some(s=>/\brequest\s*\.|\bsyminfo\s*\.\s*(?:mintick|pricescale|minmove|mincontract|pointvalue)\b/.test(s)))stop('Resin candidate: external requests and symbol grid builtins are not enabled')
 const parts=symbol.split(':')
 const opts={chartTf:timeframe,strict:true,libraries:Object.fromEntries(libraries.map(p=>[p.id,p.source])),syminfo:{timezone:'UTC+0',type:'crypto',prefix:parts.length>1?parts[0]:'',ticker:parts.length>1?parts[2]??parts[1]:symbol}}
 // Do not invent a tradable tick grid for a script using price-sensitive broker options.
 if(tickSize!==undefined){const scale=1/tickSize;if(!Number.isSafeInteger(scale)||scale<1)stop('Resin candidate requires a reciprocal-integer tick grid');opts.syminfo.mintick=tickSize;opts.syminfo.minmove=1;opts.syminfo.pricescale=scale}
 const result=transpile(source,opts)
 if(!result.ok)stop(result.errors.join('; ').slice(0,500))
 const alertWarnings=result.warnings.filter(w=>w.kind==='noop'&&['alert','alertcondition'].includes(w.name))
 const remaining=result.warnings.filter(w=>!alertWarnings.includes(w))
 if(result.isStrategy&&alertWarnings.length)stop('Strategy alert replay not supported')
 if(remaining.length)stop('Resin semantic warnings: '+remaining.map(w=>w.kind+': '+w.message).join('; ').slice(0,420))
 if(result.isStrategy&&tickSize===undefined)stop('Explicit tickSize required for Resin historical strategies')
 if(result.isStrategy&&/\buse_bar_magnifier\s*=\s*true\b/.test(source))stop('Bar magnifier requires a validated intrabar feed; not enabled in candidate')
 const limits={maxStepsPerBar:20000,maxCollectionLength:4096,deadlineMs:Date.now()+3500},data=dataOf(rows)
 if(result.varSlots.length>1024||result.plotTitles.length>64)stop('Resin output complexity limit')
 events=[];onceBar=-1
 const out=run(result,data,{limits})
 if(out.warnings.length)stop('Resin data warnings: '+out.warnings.join('; ').slice(0,420))
 const viz=out.viz,plots=out.plots.map((p,i)=>({title:text(p.title)??'Plot '+(i+1),points:p.values.map((value,j)=>({timestamp:rows[j].openTime,value:number(value)}))}))
 const response={version:Number(/\/\/@version\s*=\s*([56])/.exec(source)?.[1]??6),engine:'Resin '+VERSION+' (QuickJS historical candidate)',compatibility:'resin_historical_execution_only',externalParity:'unverified',plots,visuals:viz??null,limitations:['Historical bars only; no realtime tick or alert delivery','Raw visual metadata; not certified for chart-renderer parity','No external data requests; IANA tzdata '+tzdataVersion,'Independent numerical parity unverified']}
 if(alertWarnings.length)response.alertReplay={mode:'historical_close_only',events,delivered:false,limitations:['Historical close executions, not actual realtime alerts; alertcondition message placeholders are not expanded']}
 if(result.isStrategy){
  // Public streaming API, with identical validated data, no host access.
  const ctx=Context.from(result,data,{limits}),step=compile(result.code)(ctx)
  for(let i=0;i<rows.length;i++){ctx.advance();step()}
  ctx.reportUnusedInputs()
  if(ctx.diagnostics.messages.length)stop('Resin strategy data warnings: '+ctx.diagnostics.messages.join('; ').slice(0,420))
  const s=ctx.strategy
  if(s.closedTradeRecords.length>10000||s.openTrades.length>10000)stop('Strategy result limit')
  response.strategy={engine:'Resin '+VERSION,trades:s.closedTradeRecords.map(t=>trade(t,true)),openTrades:s.openTrades.map(t=>trade(t,false)),netProfit:number(s.realizedPnl),positionSize:number(s.posSize),pendingCounts:{entries:s.pendingEntries.length,closes:s.pendingCloses.length,exits:s.exitLegs.length,netOrder:!!s.orderPending},configuration:{initialCapital:s.initialCapital,pyramiding:s.pyramiding,commissionType:s.commissionType,commissionValue:s.commissionValue},limitations:response.limitations}
  const closed=response.strategy.trades,profit=closed.reduce((n,t)=>n+t.profit,0),size=response.strategy.openTrades.reduce((n,t)=>n+t.size,0)
  if(closed.some(t=>[t.entry_price,t.exit_price,t.entry_time,t.exit_time,t.size,t.commission,t.profit].some(x=>x===null))||Math.abs(profit-s.realizedPnl)>1e-7*Math.max(1,Math.abs(profit))||Math.abs(size-s.posSize)>1e-8*Math.max(1,Math.abs(size)))stop('Strategy accounting mismatch')
 }
 return JSON.stringify(response)
}
globalThis.__peResinRun=execute
