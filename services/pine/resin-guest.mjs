// Executed only inside a fresh QuickJS guest, never in the host browser.
import {transpile,run,Context,compile,VERSION,parse} from '@nullarch/resin'
import {observedUpdates} from '../../public/pine/observed-updates.mjs'
import {installResinTimezones,tzdataVersion} from './resin-timezones.mjs'
installResinTimezones()
const MAX_ROWS=2000
let events=[],onceBar=-1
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
 if(this.peReplay&&(!this.peUpdate||kind==='alertcondition'&&!this.peUpdate.confirmed||kind==='alert'&&second==='freq_once_per_bar_close'&&!this.peUpdate.confirmed))return
 if(kind==='alertcondition'){if(value!==true&&!(typeof value==='number'&&Number.isFinite(value)&&value!==0))return; if(typeof second!=='string'||typeof third!=='string')stop('Invalid alertcondition text')}
 else {if(typeof value!=='string'||!['freq_all','freq_once_per_bar','freq_once_per_bar_close'].includes(second))stop('Invalid alert message or frequency');if(second==='freq_once_per_bar'){if(onceBar===this.idx)return;onceBar=this.idx}}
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
 const {source,rows,timeframe,tickSize,symbol,libraries=[],contexts=[],updates,now}=input
 if(typeof source!=='string'||source.length>65536||!Array.isArray(rows)||!rows.length||rows.length>MAX_ROWS)stop('Invalid historical source or data size')
 const sources=[source,...libraries.map(p=>p.source)]
 // No implicit vendor feed or timezone fallback. IANA data is pinned in the guest.
 if(sources.some(s=>/\bsyminfo\s*\.\s*(?:mintick|pricescale|minmove|mincontract|pointvalue)\b/.test(s)))stop('Resin candidate: symbol grid builtins are not enabled')
 const canonical=/^HYPERLIQUID:PERP:(.+):USD:TRADE$/.exec(symbol),parts=(canonical?canonical[1]:symbol).split(':')
 // The upstream identity options accept at most two colon-separated parts.
 // Preserve a native namespace (xyz:SP500), and keep the full dataset identity
 // independently for the actual feed binding.
 if(parts.length>2)stop('Unsupported Resin symbol identity')
 const opts={chartTf:timeframe,strict:true,libraries:Object.fromEntries(libraries.map(p=>[p.id,p.source])),syminfo:{timezone:'UTC+0',type:'crypto',prefix:parts.length>1?parts[0]:canonical?'HYPERLIQUID':'',ticker:parts.at(-1)}}
 // Do not invent a tradable tick grid for a script using price-sensitive broker options.
 if(tickSize!==undefined){const scale=1/tickSize;if(!Number.isSafeInteger(scale)||scale<1)stop('Resin candidate requires a reciprocal-integer tick grid');opts.syminfo.mintick=tickSize;opts.syminfo.minmove=1;opts.syminfo.pricescale=scale}
 const frames={'1':60000,'5':300000,'15':900000,'30':1800000,'60':3600000,'240':14400000,'D':86400000,'1D':86400000},baseInterval=frames[timeframe],chartKey=opts.syminfo.prefix?opts.syminfo.prefix+':'+opts.syminfo.ticker:opts.syminfo.ticker
 const replay=updates===undefined?undefined:observedUpdates(updates,rows,baseInterval,now)
 const normalize=tf=>tf==='D'?'1D':tf
 const member=n=>n?.kind==='DotAccess'&&n.obj?.kind==='Identifier'?n.obj.name+'.'+n.attr:null
 const requested=new Set()
 // Inspect real Pine ASTs, not substrings. Refuse selectors whose exact
 // dataset cannot be established; upstream otherwise silently reads the chart.
 function walk(n){
  if(!n||typeof n!=='object')return
  if(replay&&n.kind==='VarDecl'&&n.intrabar&&n.typeHint&&!['int','float','bool','string','color'].includes(n.typeHint))stop('Observed replay supports scalar varip only')
  const fn=member(n.callee)
  if(n.kind==='CallExpr'&&fn?.startsWith('request.')){
   if(fn!=='request.security'||n.args.length!==3||n.kwargs.length)stop('Resin context requires request.security with three positional arguments; other requests/options unsupported')
   const [s,t]=n.args,tf=t.kind==='StringLiteral'?t.value:undefined
   const sym=s.kind==='StringLiteral'?s.value:member(s)==='syminfo.tickerid'?chartKey:undefined
   if(!sym||!Object.hasOwn(frames,tf)||Math.max(baseInterval,frames[tf])%Math.min(baseInterval,frames[tf]))stop('Resin context requires explicit static symbol and aligned timeframe')
   requested.add(JSON.stringify([sym,normalize(tf)]))
  }
  for(const v of Object.values(n))if(Array.isArray(v))v.forEach(walk);else if(v&&typeof v==='object')walk(v)
 }
 for(const s of sources)walk(parse(s))
 const result=transpile(source,opts)
 if(!result.ok)stop(result.errors.join('; ').slice(0,500))
 if(replay&&(result.isStrategy||requested.size||contexts.length))stop('Observed replay currently supports indicators without external requests only')
 if(replay&&updates.length*result.plotTitles.length>32768)stop('Observed plot trace exceeds limit')
 const alertWarnings=result.warnings.filter(w=>w.kind==='noop'&&['alert','alertcondition'].includes(w.name))
 const security=Object.create(null)
 for(let i=0;i<result.securityTfs.length;i++){
  const tf=result.securityTfs[i],sym=result.securitySymbols[i],target=frames[tf]
  if(!sym||!target||!requested.has(JSON.stringify([sym,normalize(tf)])))stop('Resin context not statically resolved')
  const actual=sym===chartKey||canonical&&sym===canonical[1]?symbol:sym
  let feedRows,feedTimeframe
  if(actual===symbol&&target===baseInterval){feedRows=rows;feedTimeframe=timeframe}
  else {
   const matching=contexts.filter(c=>c.symbol===actual&&c.interval===target)
   if(matching.length!==1)stop('Missing exact observed context: '+actual+' '+tf)
   feedRows=matching[0].candles;feedTimeframe=matching[0].identity.timeframe
  }
  if(feedRows.some(r=>r.openTime%target))stop('Unaligned context bars')
  security[sym+':'+tf]={...dataOf(feedRows),timeframe:feedTimeframe,syminfo:{timezone:'UTC+0',type:'crypto'}}
 }
 const remaining=result.warnings.filter(w=>!alertWarnings.includes(w)&&!(w.name==='request.security'&&w.kind==='approximated'&&result.securityTfs.length>0))
 if(requested.size&&!result.securityTfs.length)stop('Unresolved request context')
 if(result.isStrategy&&alertWarnings.length)stop('Strategy alert replay not supported')
 if(remaining.length)stop('Resin semantic warnings: '+remaining.map(w=>w.kind+': '+w.message).join('; ').slice(0,420))
 if(result.isStrategy&&tickSize===undefined)stop('Explicit tickSize required for Resin historical strategies')
 if(result.isStrategy&&/\buse_bar_magnifier\s*=\s*true\b/.test(source))stop('Bar magnifier requires a validated intrabar feed; not enabled in candidate')
 const limits={maxStepsPerBar:20000,maxCollectionLength:4096,deadlineMs:Date.now()+3500},data=dataOf(rows)
 if(result.varSlots.length>1024||result.plotTitles.length>64)stop('Resin output complexity limit')
 events=[];onceBar=-1
 const out=run(result,data,{limits,security,...(replay?{peUpdates:replay}:{})})
 if(out.warnings.length)stop('Resin data warnings: '+out.warnings.join('; ').slice(0,420))
 const viz=out.viz,plots=out.plots.map((p,i)=>({title:text(p.title)??'Plot '+(i+1),points:p.values.map((value,j)=>({timestamp:rows[j].openTime,value:number(value)}))}))
 const response={version:Number(/\/\/@version\s*=\s*([56])/.exec(source)?.[1]??6),engine:'Resin '+VERSION+' (QuickJS historical candidate)',compatibility:'resin_historical_execution_only',externalParity:'unverified',plots,visuals:viz??null,limitations:['Historical bars only; no realtime tick or alert delivery','Raw visual metadata; not certified for chart-renderer parity','Only explicit exact historical request.security feeds; IANA tzdata '+tzdataVersion,'Independent numerical parity unverified']}
 if(alertWarnings.length)response.alertReplay={mode:'historical_close_only',events,delivered:false,limitations:['Historical close executions, not actual realtime alerts; alertcondition message placeholders are not expanded']}
 if(replay){response.observedReplay={mode:'recorded_updates',trace:replay.trace,delivered:false};response.engine='Resin '+VERSION+' (QuickJS observed replay candidate)';response.limitations=['Recorded OHLCV revisions only; no reconstructed ticks or live delivery','Scalar varip only; indicators without external requests','Independent numerical parity unverified'];if(response.alertReplay){response.alertReplay.mode='observed_updates';response.alertReplay.limitations=['Recorded observation events only; no live delivery or placeholder expansion']}}
 if(result.isStrategy){
  // Public streaming API, with identical validated data, no host access.
  const ctx=Context.from(result,data,{limits,security}),step=compile(result.code)(ctx)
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
