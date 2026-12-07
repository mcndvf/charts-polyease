import {isFinancial,isScalarFinancial,isDailyScalarFinancial,REFERENCE_PINE_SOURCE,SCALAR_PINE_SOURCE,referencePeriodFromInterval,referencePeriodEnd,REFERENCE_MONTH} from './financial-symbols.mjs'
import {historyDepths} from './history-archive.mjs'
import {WORKSPACE_HISTORY_BYTES} from './pine/runtime-limits.mjs'
import {t as uiText,tr as uiFormat} from "./i18n/runtime.mjs"
import {runInWorker} from './pine/client.mjs'
import {drawPineVisuals} from './pine/drawings.mjs'
import {validPineLibraries} from './pine/libraries.mjs'
import {resinChartResult} from './pine/resin-visuals.mjs'
export const PINE_MODES=['indicator','strategy','advanced-strategy','alert-replay','resin-history','resin-live','resin-tick']
// Older workspace indicators did not distinguish applied scripts from drafts.
export function pineIndicatorRestoreMode(setting){return setting.mode==='indicator'||setting.mode==='resin-history'&&/^\s*indicator[ \t]*\(/m.test(setting.source)}
export function pineRestoreOnOpen(setting){return setting.runOnOpen??pineIndicatorRestoreMode(setting)}
export function pineRestoreSignature(setting){return 'restore:'+JSON.stringify(setting)}
// Only deterministic standard-engine capability failures are paused for this mounted chart.
// User edits, manual runs and chart remounts retain their normal behavior.
export function pineAutomaticCapabilityFailure(setting,error){
 return setting.mode==='indicator'&&(error?.pineStage==='run'&&/^(Unsupported or invalid Pine subset syntax|Unsupported indicator option|Only indicator declarations are supported)$/.test(error.message)||error?.pineStage==='data'&&error.message==='Unsupported or invalid Pine subset syntax')
}
export function pineAutomaticFailureKey(pane,setting){return JSON.stringify([pane.coin,pane.period,pane.customMinutes??null,setting])}

export function validPineSetting(s){
 return !!s&&typeof s==='object'&&!Array.isArray(s)&&Object.keys(s).every(k=>['name','source','mode','placement','input','tickSize','auto','runOnOpen','libraries','historyDepth'].includes(k))&&
 typeof s.name==='string'&&s.name.trim().length>0&&s.name.length<=64&&typeof s.source==='string'&&s.source.length>0&&s.source.length<=(['resin-history','resin-live','resin-tick'].includes(s.mode)?65536:16384)&&
 (s.libraries===undefined||['indicator','advanced-strategy','resin-history','resin-live','resin-tick'].includes(s.mode)&&validPineLibraries(s.libraries))&&
 (s.auto===undefined||typeof s.auto==='boolean'&&(!s.auto||s.mode==='indicator'))&&(s.runOnOpen===undefined||typeof s.runOnOpen==='boolean'&&(!s.runOnOpen||['indicator','strategy','advanced-strategy','resin-history'].includes(s.mode)))&&PINE_MODES.includes(s.mode)&&['main','separate'].includes(s.placement)&&['raw','displayed'].includes(s.input)&&(!['resin-live','resin-tick'].includes(s.mode)||s.input==='raw')&&
 (s.historyDepth===undefined||historyDepths.includes(s.historyDepth)&&(!['resin-live','resin-tick'].includes(s.mode)||s.historyDepth<=2000))&&
 (s.tickSize===undefined||Number.isFinite(s.tickSize)&&s.tickSize>=1e-8&&s.tickSize<=1e6)
}
const frames={60000:'1',300000:'5',900000:'15',1800000:'30',3600000:'60',14400000:'240',86400000:'1D',604800000:'1W',[REFERENCE_MONTH]:'1M'}
export function pineDataset(rows,{symbol,interval,input='raw',now=Date.now(),tickSize,includeForming=false,contexts=[],economicContexts=[],libraries=[],historyDepth=2000,external=false}){
 const timeframe=frames[interval];if(!timeframe)throw Object.assign(Error(uiText('现有 Pine 执行器不支持该周期；请选择 1/5/15/30/60/240 分钟或日线')),{pineStage:'data',pineReason:'dataset_timeframe_unsupported'})
 const scalar=isDailyScalarFinancial(symbol)&&external&&interval===86400000;
 if(isScalarFinancial(symbol)&&!scalar)throw Error('Scalar data has no standalone OHLC context');
 const reference=isFinancial(symbol),referencePeriod=reference?referencePeriodFromInterval(interval):null;if(reference&&!referencePeriod||!reference&&interval===REFERENCE_MONTH)throw Error('Unsupported financial Pine timeframe');
 const end=r=>reference?referencePeriodEnd(r.timestamp,referencePeriod):r.timestamp+interval;
 const complete=rows.filter(r=>r.timestamp<=now&&(reference?end(r)<=now&&!r.provisional:includeForming||end(r)<=now&&!r.provisional)).slice(-historyDepth)
 if(!complete.length)throw Error(uiText('尚无已结束蜡烛'))
 // Never pass a discontinuous sequence as continuous indicator or strategy input.
 let start=0
 for(let i=1;!reference&&i<complete.length;i++)if(complete[i].timestamp-complete[i-1].timestamp!==interval)start=i
 const suffix=complete.slice(start)
 const contextData=contexts.map(c=>JSON.parse(pineDataset(c.rows,{symbol:c.symbol,interval:c.interval,now,input:'raw',tickSize:c.tickSize,historyDepth,external:true}).dataset))
 const dataset=JSON.stringify({datasetId:symbol+':'+suffix[0].timestamp+':'+suffix.at(-1).timestamp,source:scalar?SCALAR_PINE_SOURCE:reference?REFERENCE_PINE_SOURCE:input==='raw'?'workspace observed OHLCV':'workspace displayed OHLCV',symbol,timeframe,...(tickSize===undefined?{}:{tickSize}),rows:suffix.map(({timestamp,open,high,low,close,volume})=>scalar?{timestamp,close,volume:null}:{timestamp,open,high,low,close,volume}),...(contextData.length?{contexts:contextData}:{}),...(economicContexts.length?{economicContexts}:{}),...(libraries.length?{libraries}:{})})
 // External contexts can push 2,000 chart bars past 512 KiB; the workspace
 // history budget (16 MiB) then applies, as it does for deeper history.
 const bytes=new TextEncoder().encode(dataset).length
 if(bytes>WORKSPACE_HISTORY_BYTES)throw Error('Pine combined dataset exceeds 16 MiB')
 return {dataset,large:historyDepth>2000||bytes>524288,count:suffix.length,excluded:complete.length-suffix.length,first:suffix[0].timestamp,last:suffix.at(-1).timestamp,forming:end(suffix.at(-1))>now||!!suffix.at(-1).provisional}
}
const pinePointCache=new WeakMap()
function pinePointMap(plot){
 let map=pinePointCache.get(plot)
 if(!map){map=new Map(plot.points.filter(x=>Number.isSafeInteger(x.timestamp)&&Number.isFinite(x.value)).map(x=>[x.timestamp,x]));pinePointCache.set(plot,map)}
 return map
}
export function pineHoverValues(reports,timestamp,paneId){
 if(!Number.isSafeInteger(timestamp))return []
 return reports.filter(r=>r.paneId&&(paneId===undefined||r.paneId===paneId)).flatMap(r=>(r.result.plots??[]).map((p,i)=>({name:r.name,title:p.title||'Plot '+(i+1),value:pinePointMap(p).get(timestamp)?.value??null})))
}
export function alignPinePlots(rows,plots){
 const maps=plots.map(pinePointMap)
 return rows.map(r=>Object.fromEntries(maps.flatMap((m,i)=>{const p=m.get(r.timestamp);return p?[['p'+i,p.value],...(Object.hasOwn(p,'color')?[['pc'+i,p.color]]:[])]:[]})))
}
// A history request can be cancelled by disconnect/reconnect. Do not execute
// using a cached feed that belongs to the previous connection.
export async function requirePineHistory(request){
 const feed=await request
 if(!feed)throw Object.assign(Error('Pine history session changed'),{pineStage:'data',cancelled:true})
 return feed
}
export function pineRunCancelled(error,current=()=>true){
 return !!error?.cancelled||!current()||error?.name==='AbortError'&&['Workspace sleeping','Connection changed'].includes(error.message)
}
export async function executeWorkspacePine(setting,rows,context,run=runInWorker){
 if(!validPineSetting(setting))throw Object.assign(Error(uiText('Pine 参数无效')),{pineStage:'data',pineReason:'dataset_setting_invalid'})
 const financial=isFinancial(context.symbol)||context.contexts?.some(c=>isFinancial(c.symbol))||context.economicContexts?.length;
 if(financial&&setting.mode!=='indicator')throw Object.assign(Error('Financial daily history supports standard historical indicators only; strategy/observed/Resin execution is not verified'),{pineStage:'data'});
 let input
 try{input=pineDataset(rows,{...context,input:setting.input,tickSize:setting.tickSize,libraries:setting.libraries??[],historyDepth:setting.historyDepth??2000,includeForming:setting.mode==='indicator'&&!!setting.auto})}
 catch(e){if(e&&typeof e==='object')e.pineStage='data';throw e}
 const result=resinChartResult(await run({source:setting.source,dataset:input.dataset,mode:setting.mode,...(input.large?{workspaceHistory:true}:{}),...(setting.mode==='resin-history'?{historicalLookahead:true}:{})}))
 return {result,input:{count:input.count,excluded:input.excluded,first:input.first,last:input.last,forming:input.forming},dataset:input.dataset}
}
export function registerPinePlot(k,name,title,plots,precision){
 k.registerIndicator({name,shortName:title,series:'normal',precision:Number.isSafeInteger(precision)&&precision>=0&&precision<=16?precision:6,figures:plots.map((p,i)=>({key:'p'+i,title:p.title+': ',type:p.visual?.figure??'line',...(p.visual?.figure==='bar'?{baseValue:p.visual?.baseValue??0}:{}),styles:(data,indicator)=>{const visual=(indicator?.extendData?.plots??indicator?.extendData??plots)[i]?.visual??{},color=data?.current?.indicatorData?.['pc'+i],v={...visual};delete v.figure;delete v.baseValue;return color!==undefined?{...v,color:color??'transparent'}:v}})),calc:(rows,indicator)=>alignPinePlots(rows,indicator?.extendData?.plots??indicator?.extendData??plots),draw:drawPineVisuals})
}

// Two isolated Workers at most; replace queued work by key instead of piling
// up every WebSocket tick. Running work is never applied to a disposed pane.
export function coalescingQueue(run,{concurrency=2,delay=750}={}){
 const pending=new Map(),busy=new Set();let timer=null
 function schedule(){if(timer===null&&pending.size&&busy.size<concurrency)timer=setTimeout(drain,delay)}
 function drain(){
  timer=null
  for(const [key,job] of pending){
   if(busy.size>=concurrency)break
   if(busy.has(key))continue
   pending.delete(key);busy.add(key)
   Promise.resolve().then(()=>run(job)).catch(()=>{}).finally(()=>{busy.delete(key);schedule()})
  }
  if([...pending.keys()].some(k=>!busy.has(k)))schedule()
 }
 return {push(key,job){pending.set(key,job);schedule()},cancel(key){pending.delete(key)},clear(){pending.clear()},get size(){return pending.size+busy.size}}
}
