import {applyMigrationInputs} from './pine-inputs.mjs'
import {dependencyError} from '../pine/dependency-errors.mjs'
import {historyDepths} from '../history-archive.mjs'
// Actual history verification, isolated from the active chart and its stored settings.
import {convertLegacyPine} from '../pine/legacy-convert.mjs'
import {normalizePastedPine} from '../pine/paste-normalize.mjs'
import {pineDeclaration,pineSourceProblem,suggestPineMode,pineErrorKind,missingPineLibraries} from '../pine/ux.mjs'
import {probePineCompatibility} from '../pine/client.mjs'
import {pineContextSpecs} from '../pine/contexts.mjs'
import {executeWorkspacePine,validPineSetting} from '../workspace-pine.mjs'
import {intervals,market,summarizeBars} from '../market.mjs'
import {previewTradingViewWatchlist} from './core.mjs'
export function migrationPineError(error){
 const s=String(error?.message??error??'')
 const detailed=dependencyError(s);if(['missing_export','missing_market','missing_data_source','unsupported_function','unsupported_parameter'].includes(detailed))return detailed
 if(missingPineLibraries(s).length)return 'missing_library'
 if(/tickSize|tick grid/i.test(s))return 'missing_tick_size'
 if(/(?:512 KiB|16 MiB)|dataset.*(?:limit|size)|row count|capacity/i.test(s))return 'dataset_limit'
 if(/Missing.*context|Unaligned context|external market.*(?:unavailable|missing)/i.test(s))return 'missing_context'
 if(/unsupported|not supported|not implemented/i.test(s))return 'unsupported'
 if(/history|candles?|OHLCV|行情|蜡烛|歷史|HTTP 429/i.test(s))return 'missing_history'
 return pineErrorKind(error,error?.pineExecution,error?.pineStage)
}
function literalSelectors(source,kind='symbol'){
 const symbols=[],tokens=[]
 const re=/\/\/[^\n]*|"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|[A-Za-z_][A-Za-z0-9_]*|[.(),=]|\s+|./gy
 let m;while((m=re.exec(source))!==null){const value=m[0];if(!/^\s|^\/\//.test(value))tokens.push({value,start:m.index,end:re.lastIndex})}
 for(let i=0;i<tokens.length-4;i++){
  const security=tokens[i].value==='request'&&['security','security_lower_tf'].includes(tokens[i+2].value),input=tokens[i].value==='input'&&tokens[i+2].value===(kind==='symbol'?'symbol':'timeframe')
  if((!security&&!input)||tokens[i+1].value!=='.'||tokens[i+3].value!=='(')continue
  // Parse only complete literal arguments. Named arguments may appear in any
  // order; never rewrite a comment, title, expression, or unrelated string.
  let depth=0,start=i+4,position=0
  for(let j=start;j<tokens.length;j++){
   const v=tokens[j].value
   if(depth===0&&(v===','||v===')')){
    const a=tokens.slice(start,j),named=a[1]?.value==='=',key=named?a[0].value:null,target=input?'defval':kind
    const index=input||kind==='symbol'?0:1
    if((named?key===target:position===index)){
     const value=named?a.slice(2):a,token=value[0]
     if(value.length===1&&/^["'][^"'\\]*["']$/.test(token.value))symbols.push({input:token.value.slice(1,-1),start:token.start,end:token.end})
    }
    if(!named)position++
    if(v===')')break
    start=j+1;continue
   }
   if(['(','[','{'].includes(v))depth++
   if([')',']','}'].includes(v))depth--
  }
 }
 return symbols
}
export function pineLiteralSymbols(source){return [...new Set(literalSelectors(source).map(x=>x.input).filter(x=>x&&/^[\p{L}\p{N}:@._/-]+$/u.test(x)))]}
export function migrationLiteralMarkets(source){
 return [...new Set(literalSelectors(source).map(x=>x.input).filter(x=>/^[A-Za-z0-9_-]+:[\p{L}\p{N}:._/-]+$/u.test(x)))]
}
export function migrateDirectSymbolSelectors(source,catalog=[],selections={}){
 const mappings=[]
 for(const token of literalSelectors(source)){
  const {input}=token
  if(!/^(?:HYPERLIQUID|BINANCE):/i.test(input)&&!Object.hasOwn(selections,input))continue
  const matched=previewTradingViewWatchlist(input,catalog,selections).mapped[0]
  if(!matched)continue
  const target=market(matched.coin).id;if(target!==input)mappings.push({input,target,start:token.start,end:token.end})
 }
 let result=source
 for(const x of [...mappings].reverse())result=result.slice(0,x.start)+JSON.stringify(x.target)+result.slice(x.end)
 return {source:result,mappings:mappings.map(({input,target})=>({input,target}))}
}
// Shared, deterministic import boundary. Only syntax-equivalent edits and
// explicit user-confirmed market choices may change a source.
export function preparePineSource(original,{catalog=[],inputValues,selections={},nativeSymbols=[]}={}){
 if(typeof original!=='string'||original.length>65536||!original.trim())throw Error('Invalid Pine source size')
 const pasted=normalizePastedPine(original),base=pasted?.source??original
 const legacy=convertLegacyPine(base),bound=applyMigrationInputs(legacy?.source??base,inputValues)
 const resolved=migrateDirectSymbolSelectors(bound.source,catalog,selections)
 let source=resolved.source
 const timeframeMappings=[]
 for(const token of literalSelectors(source,'timeframe').reverse()){
  const value=token.input
  // Only nonstandard textual aliases; uppercase M is months, not minutes.
  const h=/^(\d+)[hH]$/.exec(value),m=/^(\d+)m$/.exec(value)
  const target=h?String(Number(h[1])*60):m?String(Number(m[1])):value==='1d'?'1D':value==='1w'?'1W':value
  if(target!==value&&/^(?:[1-9]\d{0,3}|1D|1W)$/.test(target)){
   source=source.slice(0,token.start)+JSON.stringify(target)+source.slice(token.end);timeframeMappings.push({input:value,target})
  }
 }
 if(source.length>65536)throw Error('Invalid Pine source size')
 const native=new Set([...nativeSymbols,...catalog.flatMap(e=>[e.coin,market(e.coin).id])])
 const unresolved=pineLiteralSymbols(source).filter(x=>!native.has(x))
 return {source,pasteFixes:pasted?.fixes??[],convertedFrom:legacy?.from??null,marketMappings:resolved.mappings,timeframeMappings,appliedInputs:bound.applied,unresolved}
}
export async function prepareMigrationPine({name,original,libraries=[],tickSize,placement,mode,depth=1000,catalog=[],inputValues,selections={}},probe=probePineCompatibility){
 if(typeof original!=='string'||original.length>65536||!original.trim())throw Error('Invalid Pine source size')
 const prepared=preparePineSource(original,{catalog,inputValues,selections}),source=prepared.source
 if(source.length>65536)throw Error('Invalid Pine source size')
 const inferred=suggestPineMode(source)
 const p=pineSourceProblem(source,source.length>16384?'resin-history':inferred)
 if(p)throw Object.assign(Error(p.message),{category:p.kind})
 const suggestion=mode==='auto'||!mode?await probe(source,{libraries}):null
 const selected=mode&&mode!=='auto'?mode:(suggestion?.recommended??(source.length>16384?'resin-history':inferred))
 if(!['indicator','strategy','advanced-strategy','resin-history'].includes(selected))throw Error('Unsupported Pine execution mode')
 const problem=pineSourceProblem(source,selected);if(problem)throw Object.assign(Error(problem.message),{category:problem.kind})
 // Default to separate unless overlay=true was explicitly declared.
 const setting={name:name.trim(),source,mode:selected,placement:placement==='main'||placement==='separate'?placement:/\boverlay\s*=\s*true\b/.test(source)?'main':'separate',input:'raw',historyDepth:depth,...(selected==='indicator'?{auto:true}:{}),...(libraries.length?{libraries}:{}),...(tickSize!==undefined?{tickSize}:{})}
 if(!validPineSetting(setting))throw Error('Invalid Pine parameters')
 return {setting,convertedFrom:prepared.convertedFrom,declaration:pineDeclaration(source),marketMappings:prepared.marketMappings,appliedInputs:prepared.appliedInputs,timeframeMappings:prepared.timeframeMappings}
}
export async function verifyMigrationPine({setting,coin,period,known,history,depth=2000,now=Date.now(),execute=executeWorkspacePine}){
 if(!historyDepths.includes(depth))throw Error('Invalid dataset capacity')
 if(!known.has(coin)||!Object.hasOwn(intervals,period))throw Error('Missing verified market context')
 const interval=intervals[period],specs=/request\s*\.\s*security/.test(setting.source)?pineContextSpecs(setting.source,known,coin,interval,{resin:setting.mode==='resin-history',historicalLookahead:setting.mode==='resin-history'}):[]
 const fetchRows=async spec=>{
  if(!known.has(spec.coin))throw Error('Missing verified market context')
  const rows=(await history(spec,now,depth)).filter(r=>r.timestamp+spec.interval<=now&&!r.provisional).slice(-depth)
  if(!rows.length)throw Error('Missing closed candle history')
  if(summarizeBars(rows,spec.interval).length)throw Error('Missing continuous candle history')
  return rows
 }
 const rows=await fetchRows({coin,period,interval})
 const contexts=[]
 for(const spec of specs)contexts.push({...spec,rows:await fetchRows(spec)})
 const result=await execute(setting,rows,{symbol:market(coin).id,interval,contexts,now})
 if(result.result.execution!=='passed')throw Object.assign(Error(result.result.error??result.result.execution),{pineExecution:result.result.execution,pineStage:result.result.stage})
 const output=result.result
 const hasOutput=(output.plots??[]).some(p=>p.points?.some(v=>Number.isFinite(v.value)))||!!output.drawings?.length||!!output.strategy||!!output.backtest||!!output.trades||!!output.strategyReport
 if(!hasOutput&&pineDeclaration(setting.source)==='indicator')throw Error('No supported plots')
 if(pineDeclaration(setting.source)==='strategy'&&!output.strategy&&!output.backtest&&!output.strategyReport)throw Error('Missing strategy simulation result')
 return {count:result.input.count,first:result.input.first,last:result.input.last,contexts:contexts.length,plots:output.plots?.length??0,drawings:output.drawings?.length??0,mode:setting.mode,execution:'passed',historicalLookahead:!!output.historicalLookahead}
}
