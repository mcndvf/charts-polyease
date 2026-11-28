import {applyMigrationInputs} from './pine-inputs.mjs'
import {dependencyError} from '../pine/dependency-errors.mjs'
import {historyDepths} from '../history-archive.mjs'
// Actual history verification, isolated from the active chart and its stored settings.
import {convertLegacyPine} from '../pine/legacy-convert.mjs'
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
function literalSymbolSelectors(source){
 const symbols=[],tokens=[]
 const re=/\/\/[^\n]*|"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|[A-Za-z_][A-Za-z0-9_]*|[.(),=]|\s+|./gy
 let m;while((m=re.exec(source))!==null){const value=m[0];if(!/^\s|^\/\//.test(value))tokens.push({value,start:m.index,end:re.lastIndex})}
 for(let i=0;i<tokens.length-4;i++){
  const security=tokens[i].value==='request'&&['security','security_lower_tf'].includes(tokens[i+2].value),inputSymbol=tokens[i].value==='input'&&tokens[i+2].value==='symbol'
  if((!security&&!inputSymbol)||tokens[i+1].value!=='.'||tokens[i+3].value!=='(')continue
  let j=i+4;if(tokens[j]?.value===(inputSymbol?'defval':'symbol')&&tokens[j+1]?.value==='=')j+=2
  const token=tokens[j];if(!token||!/^["'][^"'\\]+["']$/.test(token.value)||![')',','].includes(tokens[j+1]?.value))continue
  const input=token.value.slice(1,-1)
  symbols.push({input,start:token.start,end:token.end})
 }
 return symbols
}
export function migrationLiteralMarkets(source){
 return [...new Set(literalSymbolSelectors(source).map(x=>x.input).filter(x=>/^[A-Za-z0-9_-]+:[\p{L}\p{N}:._/-]+$/u.test(x)))]
}
export function migrateDirectSymbolSelectors(source,catalog=[],selections={}){
 const mappings=[]
 for(const token of literalSymbolSelectors(source)){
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
export async function prepareMigrationPine({name,original,libraries=[],tickSize,placement,mode,depth=1000,catalog=[],inputValues,selections={}},probe=probePineCompatibility){
 if(typeof original!=='string'||original.length>65536||!original.trim())throw Error('Invalid Pine source size')
 const legacy=convertLegacyPine(original),bound=applyMigrationInputs(legacy?.source??original,inputValues),resolved=migrateDirectSymbolSelectors(bound.source,catalog,selections),source=resolved.source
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
 return {setting,convertedFrom:legacy?.from??null,declaration:pineDeclaration(source),marketMappings:resolved.mappings,appliedInputs:bound.applied}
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
