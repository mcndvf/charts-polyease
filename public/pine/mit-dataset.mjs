import {ECONOMIC_FIELDS,referencePeriodStart,referencePeriodEnd,referenceFrameInterval,referencePeriodFromInterval} from '../financial-symbols.mjs'
import {WORKSPACE_HISTORY_ROWS,WORKSPACE_HISTORY_BYTES} from './runtime-limits.mjs'
import {validPineLibraries} from './libraries.mjs'
const ordinaryFrames={'1':1,'5':5,'15':15,'30':30,'60':60,'240':240,'1D':1440}
export function parseMitDataset(text,{allowSameSymbolContexts=false,allowObservedUpdates=false,allowWeekly=false,workspaceHistory=false,historicalLibraries=false}={}){
 const standardFrames=allowWeekly?{...ordinaryFrames,'1W':10080}:ordinaryFrames
 const maxBytes=workspaceHistory?WORKSPACE_HISTORY_BYTES:historicalLibraries?2*1024*1024:524288,maxRows=workspaceHistory?WORKSPACE_HISTORY_ROWS:2000
 if(typeof text!=='string'||text.length>maxBytes||new TextEncoder().encode(text).length>maxBytes)throw Error(workspaceHistory?'OHLCV workspace data exceeds 16 MiB':'OHLCV file exceeds 512 KiB')
 const d=JSON.parse(text);if(d?.updates!==undefined&&!allowObservedUpdates)throw Error('Recorded updates require observed replay mode')
 const {datasetId,source,symbol,timeframe,rows,tickSize,contexts,economicContexts=[],libraries=[]}=d??{}
 if(!Array.isArray(economicContexts)||economicContexts.length>4)throw Error('Invalid economic contexts');
 const economicFields=new Set();
 for(const e of economicContexts){
  if(!e||!Object.hasOwn(ECONOMIC_FIELDS,e.field)||economicFields.has(e.field)||!Array.isArray(e.points)||e.points.length>5000)throw Error('Invalid economic context');
  economicFields.add(e.field);
  let prior=-1;for(const p of e.points){
   if(!p||!Number.isSafeInteger(p.availableAt)||p.availableAt<=prior||p.availableAt>Date.now()||!/^\d{4}-(0[1-9]|1[0-2])$/.test(p.period)||p.period>new Date(p.availableAt).toISOString().slice(0,7)||!['preliminary','missing',null].includes(p.status)||p.status==='missing'&&p.value!==null||p.status!=='missing'&&(!Number.isFinite(p.value)||p.value<0||p.value>100))throw Error('Invalid economic observation');
   prior=p.availableAt;
  }
 }
 if(!validPineLibraries(libraries,{historical:historicalLibraries}))throw Error('Invalid Pine library source pack')
 for(const v of [datasetId,source,symbol])if(typeof v!=='string'||v.length>120||!v.trim()||/[\u0000-\u001f\u007f]/.test(v))throw Error('Invalid dataset identity')
 const reference=symbol==='CBOE:VIX'&&source==='CBOE daily historical index (UTC day-end availability approximation; volume unavailable)'&&['1D','1W','1M'].includes(timeframe);
 const frames=reference?{...standardFrames,'1W':10080,'1M':44640}:standardFrames;
 if(typeof timeframe!=='string'||!Object.hasOwn(frames,timeframe)||!Array.isArray(rows)||!rows.length||rows.length>maxRows)throw Error('Invalid timeframe or row count')
 if(tickSize!==undefined&&(!Number.isFinite(tickSize)||tickSize<1e-8||tickSize>1e6))throw Error('Invalid tickSize')
 const interval=frames[timeframe]*60000
 const period=reference?referencePeriodFromInterval(interval):null;
 if(timeframe==='1W'&&rows.some(r=>(r.timestamp-345600000)%interval!==0))throw Error('Weekly candles must open Monday UTC')
 let prev
 const candles=rows.map(r=>{
  const {timestamp,open,high,low,close,volume}=r??{}
  if(!Number.isSafeInteger(timestamp)||timestamp<0||timestamp+interval>8.64e15||(reference?(referencePeriodStart(timestamp,period)!==timestamp||prev!==undefined&&timestamp<=prev||volume!==null):prev!==undefined&&timestamp!==prev+interval)||
   ![open,high,low,close].every(Number.isFinite)||!reference&&!Number.isFinite(volume)||high<Math.max(open,close,low)||low>Math.min(open,close)||volume<0)throw Error('Invalid or discontinuous OHLCV')
  prev=timestamp
  return {openTime:timestamp,open,high,low,close,volume:reference?NaN:volume,...(reference?{endExclusive:referencePeriodEnd(timestamp,period)}:{})}
 })
 const external=[]
 if(contexts!==undefined){
  if(!Array.isArray(contexts)||contexts.length>4)throw Error('Up to four explicit external contexts supported')
  const keys=new Set()
  for(const ctx of contexts){
   if(!ctx||(Object.hasOwn(ctx,'contexts')||Object.hasOwn(ctx,'libraries')||Object.hasOwn(ctx,'economicContexts')))throw Error('Nested external contexts unsupported')
   const parsed=parseMitDataset(JSON.stringify(ctx),{allowWeekly,workspaceHistory}),key=JSON.stringify([parsed.identity.symbol,parsed.identity.timeframe])
   if(keys.has(key)||parsed.identity.symbol===symbol&&(!(reference&&parsed.reference&&parsed.identity.timeframe!==timeframe)&&!allowSameSymbolContexts&&parsed.interval>=interval||parsed.interval===interval))throw Error('Duplicate or non-lower same-symbol external context')
   keys.add(key)
   external.push({symbol:parsed.identity.symbol,reference:parsed.reference,interval:parsed.interval,candles:parsed.candles,identity:parsed.identity})
  }
 }
 return {identity:{datasetId,source,symbol,timeframe,...(tickSize===undefined?{}:{tickSize}),...(external.length?{contexts:external.map(c=>c.identity)}:{})},candles,contexts:external,economicContexts,libraries,reference,interval}
}
