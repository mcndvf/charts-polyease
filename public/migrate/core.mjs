// Local TradingView migration; only identities verified by the current catalogue.
import {market,isSpotMarket,intervals,binanceMarket} from '../market.mjs'
import {workspaceJSON,coreWorkspace,validIndicatorTemplate,validFrozenDrawingList} from '../workspace.mjs'
import {chartSpec,validChartSpec} from '../chart-types.mjs'
import {validPineSetting} from '../workspace-pine.mjs'
import {mappedName,migrationPeriod,migrationChartSpec,migrationDrawing,migrationParams} from './name-map.mjs'
import {LAYOUT_COUNTS,defaultGeometry,allowedShape,validGeometry,validGroupSettings} from '../multilayout.mjs'
export const migrationDraftKey='charts.tradingview.migration.v1'
// Normalize syntax only; never infer a replacement venue or product.
export function migrationTokens(raw){
 if(typeof raw!=='string'||new TextEncoder().encode(raw).length>65536)throw Error('invalid_watchlist')
 const tokens=raw.replace(/^\uFEFF/,'').split(/[\r\n,;]+/).map(s=>s.trim().replace(/^"([^"]*)"$/,'$1').trim()).filter(s=>s&&!/^###/.test(s)&&!/^(symbol|ticker|market)$/i.test(s))
 if(tokens.length>1000)throw Error('watchlist_too_large')
 return tokens
}
const upper=s=>String(s).toUpperCase()
const compact=s=>upper(s).replace(/[\/_-]/g,'')
function exactMarket(input,entries){
 const u=upper(input),matches=entries.filter(e=>upper(market(e.coin).id)===u)
 if(matches.length===1)return matches[0].coin
 if(matches.length>1)return null
 const hl=/^HYPERLIQUID:([A-Z0-9._-]+(?::[A-Z0-9._-]+)?)USD\.P$/.exec(u)
 if(hl){const m=entries.filter(e=>!isSpotMarket(e.coin)&&!binanceMarket(e.coin)&&upper(e.coin)===hl[1]);if(m.length===1)return m[0].coin}
 const bn=/^BINANCE:([\p{L}\p{N}]{2,30})(\.P)?$/u.exec(u)
 if(bn){const m=entries.filter(e=>upper(e.coin)==='BINANCE:'+(bn[2]?'USDM':'SPOT')+':'+bn[1]);if(m.length===1)return m[0].coin}
 const old=/^BINANCE:([\p{L}\p{N}]{1,26}(?:USDT|USDC|BUSD))PERP$/u.exec(u)
 if(old){const m=entries.filter(e=>upper(e.coin)==='BINANCE:USDM:'+old[1]);if(m.length===1)return m[0].coin}
 if(u.startsWith('HYPERLIQUID:')&&!u.endsWith('.P')){
  const pair=compact(u.slice(12)),m=entries.filter(e=>isSpotMarket(e.coin)&&e.pair&&compact(e.pair)===pair)
  if(m.length===1)return m[0].coin
 }
 return null
}
export function migrationCandidates(input,catalog){
 const u=upper(input),tail=u.split(':').at(-1),perp=/(?:\.P|PERP)$/.test(tail),ticker=tail.replace(/(?:\.P|PERP)$/,'')
 const bare=ticker.replace(/(?:USDT|USDC|BUSD|USD)$/,'')||ticker
 const stock=/^(?:NASDAQ|NYSE|AMEX|ARCA|NYSEARCA|BATS|IEX|SIP|ALPACA):/.test(u),fx=/^OANDA:/.test(u)
 if(!/^[\p{L}\p{N}._/-]{1,40}$/u.test(ticker))return []
 return catalog.filter(e=>{
  if(!e||typeof e.coin!=='string')return false
  const bin=binanceMarket(e.coin),spot=isSpotMarket(e.coin)||bin&&e.coin.startsWith('BINANCE:SPOT:'),name=upper(e.coin.split(':').at(-1)),pair=compact(e.pair??'')
  if(perp&&spot)return false
  if(stock||fx)return !spot&&!bin&&e.coin.includes(':')&&(name===ticker||[...(e.names??[])].some(n=>compact(n)===compact(ticker)))
  return name===ticker||name===bare||pair===compact(ticker)||bin&&[bare+'USDT',bare+'USDC',bare+'USD'].includes(name)
 }).map(e=>e.coin).filter((c,i,a)=>a.indexOf(c)===i).slice(0,20)
}
export function migrationProvider(input){
 const u=upper(input)
 return /^OANDA:/.test(u)?'oanda':/^(?:NASDAQ|NYSE|AMEX|ARCA|NYSEARCA|BATS|IEX|SIP|ALPACA):/.test(u)?'alpaca':null
}
export function migrationMarketError(input,catalog,failed=[]){
 if(!/^[\p{L}\p{N}:._/-]+$/u.test(input))return 'invalid_symbol'
 const u=upper(input),missing=new Set(failed.map(upper))
 // Only an unavailable source that could contain this exact instrument is relevant.
 const bn=/^BINANCE:/.test(u),hl=/^HYPERLIQUID:/.test(u)
 const perpetual=/(?:\.P|PERP)$/.test(u)||/^(?:HYPERLIQUID:PERP:|BINANCE:(?:PERP|USDM):)/.test(u)
 const canonical=/^HYPERLIQUID:PERP:(.+):USD:TRADE$/.exec(u)
 const native=/^HYPERLIQUID:(.+)USD\.P$/.exec(u)
 const symbol=canonical?.[1]??native?.[1]??''
 const hip=symbol.includes(':')?symbol.split(':')[0]:null
 if(bn&&missing.has(perpetual?'BINANCE USD-M':'BINANCE SPOT'))return 'catalog_unavailable'
 if(hl&&(hip?(missing.has(hip)||missing.has('HIP-3')):missing.has(perpetual?'HYPERLIQUID':'SPOT')))return 'catalog_unavailable'
 if(migrationProvider(input))return 'provider_setup_required'
 if(migrationCandidates(input,catalog).length)return 'ambiguous_market'
 return /^(?:BINANCE|HYPERLIQUID):/i.test(input)?'missing_market':'unsupported_market'
}
export function previewTradingViewWatchlist(raw,catalog,selections={}){
 if(!Array.isArray(catalog))throw Error('invalid_watchlist')
 const entries=catalog.filter(x=>x&&typeof x.coin==='string'),tokens=migrationTokens(raw)
 const mapped=[],unsupported=[],duplicates=[],substitutions=[],seen=new Set()
 for(const input of tokens){
  const exact=exactMarket(input,entries),chosen=Object.hasOwn(selections,input)?selections[input]:null
  const candidate=exact??(typeof chosen==='string'&&entries.some(e=>e.coin===chosen)?chosen:null)
  if(!candidate){unsupported.push({input,reason:'unverified_identity'});continue}
  if(!exact)substitutions.push({input,coin:candidate})
  if(seen.has(candidate)){duplicates.push({input,coin:candidate});continue}
  seen.add(candidate);mapped.push({input,coin:candidate})
 }
 return {mapped,unsupported,duplicates,substitutions}
}
export function migrationCore({watch,panes,theme='dark',shape='grid',sync={},geometry,syncGroups}){
 if(!Array.isArray(watch)||!watch.length||!Array.isArray(panes)||!LAYOUT_COUNTS.includes(panes.length)||!allowedShape(panes.length,shape))throw Error('invalid_migration_layout')
 const unique=[...new Set(watch)]
 if(panes.some(p=>!unique.includes(p.coin)||!Object.hasOwn(intervals,p.period)||!validIndicatorTemplate(p.indicators??[])||p.chart&&!validChartSpec(p.chart)||p.pine&&(!Array.isArray(p.pine)||p.pine.length>8||!p.pine.every(validPineSetting))))throw Error('invalid_migration_pane')
 return coreWorkspace({layout:panes.length,watch:unique,panes:panes.map(p=>({coin:p.coin,period:p.period,...(p.customMinutes?{customMinutes:p.customMinutes}:{}),indicators:structuredClone(p.indicators??[]),drawingsByMarket:structuredClone(p.drawingsByMarket??{}),chart:chartSpec(p.chart),syncGroup:p.syncGroup??'none',...(p.pine?.length?{pine:structuredClone(p.pine)}:{})})),theme,layoutGeometry:geometry&&validGeometry(panes.length,geometry)?structuredClone(geometry):defaultGeometry(panes.length,shape),...(syncGroups&&validGroupSettings(syncGroups)?{syncGroups:structuredClone(syncGroups)}:{}),syncSymbol:!!sync.syncSymbol,syncPeriod:!!sync.syncPeriod,syncCursor:!!sync.syncCursor,syncRange:!!sync.syncRange,syncDrawings:!!sync.syncDrawings})
}
export function appendMigrationLayout(workspace,name,core){
 const n=name.trim(),saved=workspace.savedLayouts??[]
 if(!n||n.length>64)throw Error('invalid_migration_name')
 if(saved.some(x=>x.name===n))throw Error('migration_name_exists')
 if(saved.length>=16)throw Error('migration_layout_limit')
 const next={...workspace,savedLayouts:[...saved,{name:n,value:coreWorkspace(core)}]}
 workspaceJSON(next)
 return next
}

// Explicit, editable parameter import: no fuzzy matching or implicit substitutions.
export function migrationIndicator(name,params,placement='auto',color,decisions={}){
 const id=mappedName('indicator',name,decisions),values=migrationParams(id,params)
 const setting={name:id,calcParams:values,placement:mappedName('placement',placement,decisions),source:'raw',...(color?{color}:{})}
 if(!validIndicatorTemplate([setting]))throw Error('Invalid indicator parameters')
 return setting
}
export function migrationIndicatorItem(ind,decisions={}){
 const setting=migrationIndicator(ind.name,ind.calcParams??ind.params,ind.placement??'auto',ind.color,decisions)
 if(ind.visible!==undefined)setting.visible=ind.visible
 if(ind.source!==undefined)setting.source=ind.source
 if(!validIndicatorTemplate([setting]))throw Error('Invalid indicator parameters')
 return setting
}
export function migrationTemplate(key,item,decisions={}){
 if(key==='indicatorFavorites')return mappedName('indicator',item,decisions)
 if(key==='chartTemplates')return {...item,value:migrationChartSpec(item.value,decisions)}
 if(key==='indicatorTemplates')return {...item,value:item.value.map(i=>migrationIndicatorItem(i,decisions))}
 throw Error('Unsupported template')
}

export const migrationPackageFormat='charts-tradingview-migration.v1'
export function readMigrationPackage(text){
 const p=JSON.parse(text)
 if(p?.format===migrationPackageFormat){p.theme=typeof p.theme==='string'?p.theme.trim().toLowerCase():p.theme;if(p.shape)p.shape=mappedName('shape',p.shape)}
 if(p?.format!==migrationPackageFormat||!Array.isArray(p.watchlist)||!p.watchlist.every(x=>typeof x==='string')||!Array.isArray(p.panes)||!LAYOUT_COUNTS.includes(p.panes.length)||!['dark','light'].includes(p.theme)||!allowedShape(p.panes.length,p.shape??'grid')||p.geometry&&!validGeometry(p.panes.length,p.geometry)||p.syncGroups&&!validGroupSettings(p.syncGroups))throw Error('invalid_migration_package')
 if(p.watchlist.length>1000||!p.panes.every(x=>x&&typeof x.symbol==='string'&&(typeof x.period==='string'||Number.isSafeInteger(x.period))&&Array.isArray(x.indicators??[])&&Array.isArray(x.scripts??[])&&(x.scripts??[]).length<=8&&(x.indicators??[]).length<=39&&Array.isArray(x.drawings??[]))||!Array.isArray(p.alerts??[])||(p.alerts??[]).filter(a=>a?.kind!=='scanner').length>20||(p.alerts??[]).filter(a=>a?.kind==='scanner').length>30)throw Error('invalid_migration_package')
 for(const k of ['chartTemplates','indicatorTemplates','indicatorFavorites'])if(p[k]!==undefined&&!Array.isArray(p[k]))throw Error('invalid_migration_package')
 return p
}
export function migrationPackagePane(p,catalog,selections={},decisions={},onDrawingIssue=null){
 const match=previewTradingViewWatchlist(p.symbol,catalog,selections).mapped[0]
 if(!match)throw Error('invalid_migration_pane')
 const resolution=migrationPeriod(p.period,{decisions}),chart=migrationChartSpec(p.chart,decisions)
 const group=String(p.syncGroup??'none'),syncGroup=group.toLowerCase()==='none'?'none':group.toUpperCase()
 if(!['none','A','B','C','D'].includes(syncGroup))throw Error('invalid_migration_pane')
 const drawings=[]
 for(const d of p.drawings??[]){try{drawings.push(migrationDrawing(d,decisions))}catch(e){if(!onDrawingIssue)throw e;onDrawingIssue(d,e)}}
 if(!validFrozenDrawingList(drawings))throw Error('invalid_migration_pane')
 return {coin:match.coin,...resolution,type:chart.type,chart,syncGroup,drawingsByMarket:{[market(match.coin).id]:drawings},indicators:[]}
}
