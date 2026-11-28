// Local TradingView migration; only identities verified by the current catalogue.
import {market,isSpotMarket,intervals,binanceMarket} from '../market.mjs'
import {workspaceJSON,coreWorkspace,validIndicatorTemplate,validFrozenDrawingList} from '../workspace.mjs'
import {chartSpec,validChartSpec} from '../chart-types.mjs'
import {validPineSetting} from '../workspace-pine.mjs'
import {indicatorParams} from '../indicators.mjs'
import {LAYOUT_COUNTS,defaultGeometry,allowedShape,validGeometry,validGroupSettings} from '../multilayout.mjs'
export const migrationDraftKey='charts.tradingview.migration.v1'
export function previewTradingViewWatchlist(raw,catalog){
 if(typeof raw!=='string'||new TextEncoder().encode(raw).length>65536||!Array.isArray(catalog))throw Error('invalid_watchlist')
 const entries=catalog.filter(x=>x&&typeof x.coin==='string'),byCoin=new Map(entries.map(x=>[x.coin,x]))
 const tokens=raw.replace(/^\uFEFF/,'').split(/[\r\n,;]+/).map(s=>s.trim().replace(/^"([^"]*)"$/,'$1').trim()).filter(s=>s&&!/^###/.test(s)&&!/^(symbol|ticker|market)$/i.test(s))
 if(tokens.length>1000)throw Error('watchlist_too_large')
 const mapped=[],unsupported=[],duplicates=[],seen=new Set()
 for(const input of tokens){
  let candidate
  if(/^HYPERLIQUID:PERP:.+:USD:TRADE$/.test(input)||/^HYPERLIQUID:SPOT:.+:TRADE$/.test(input)||/^BINANCE:(?:SPOT|PERP):.+:TRADE$/.test(input)){
   const matches=entries.filter(e=>market(e.coin).id===input)
   if(matches.length===1)candidate=matches[0].coin
  }else{
   const hl=/^HYPERLIQUID:([A-Za-z0-9._-]+)USD\.P$/.exec(input)
   const bn=/^BINANCE:([\p{L}\p{N}]{2,30})(\.P)?$/u.exec(input)
   if(hl&&byCoin.has(hl[1])&&!isSpotMarket(hl[1])&&!binanceMarket(hl[1])&&!hl[1].includes(':'))candidate=hl[1]
   if(bn){const coin='BINANCE:'+(bn[2]?'USDM':'SPOT')+':'+bn[1];if(byCoin.has(coin))candidate=coin}
   // Historical TradingView USD-M perpetual tickers used PERP rather than .P.
   // Preserve any exact spot ticker first; require the same active USD-M listing.
   const oldPerp=/^BINANCE:([\p{L}\p{N}]{1,26}(?:USDT|USDC|BUSD))PERP$/u.exec(input)
   if(!candidate&&oldPerp){const coin='BINANCE:USDM:'+oldPerp[1];if(byCoin.has(coin))candidate=coin}

   // Explicit HL spot pair, with a unique listed identity. Never strip venue.
   if(!candidate&&input.startsWith('HYPERLIQUID:')&&!input.endsWith('.P')){
    const pair=input.slice('HYPERLIQUID:'.length)
    const matches=entries.filter(e=>isSpotMarket(e.coin)&&e.pair===pair)
    if(matches.length===1)candidate=matches[0].coin
   }
  }
  if(!candidate){unsupported.push({input,reason:'unverified_identity'});continue}
  if(seen.has(candidate)){duplicates.push({input,coin:candidate});continue}
  seen.add(candidate);mapped.push({input,coin:candidate})
 }
 return {mapped,unsupported,duplicates}
}
export function migrationCore({watch,panes,theme='dark',shape='grid',sync={},geometry,syncGroups}){
 if(!Array.isArray(watch)||!watch.length||!Array.isArray(panes)||!LAYOUT_COUNTS.includes(panes.length)||!allowedShape(panes.length,shape))throw Error('invalid_migration_layout')
 const unique=[...new Set(watch)]
 if(panes.some(p=>!unique.includes(p.coin)||!Object.hasOwn(intervals,p.period)||!validIndicatorTemplate(p.indicators??[])||p.chart&&!validChartSpec(p.chart)||p.pine&&(!Array.isArray(p.pine)||p.pine.length>8||!p.pine.every(validPineSetting))))throw Error('invalid_migration_pane')
 return coreWorkspace({layout:panes.length,watch:unique,panes:panes.map(p=>({coin:p.coin,period:p.period,indicators:structuredClone(p.indicators??[]),drawingsByMarket:structuredClone(p.drawingsByMarket??{}),chart:chartSpec(p.chart),syncGroup:p.syncGroup??'none',...(p.pine?.length?{pine:structuredClone(p.pine)}:{})})),theme,layoutGeometry:geometry&&validGeometry(panes.length,geometry)?structuredClone(geometry):defaultGeometry(panes.length,shape),...(syncGroups&&validGroupSettings(syncGroups)?{syncGroups:structuredClone(syncGroups)}:{}),syncSymbol:!!sync.syncSymbol,syncPeriod:!!sync.syncPeriod,syncCursor:!!sync.syncCursor,syncRange:!!sync.syncRange,syncDrawings:!!sync.syncDrawings})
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
export function migrationIndicator(name,params,placement='auto',color){
 const aliases={'SMA':'MA','BOLLINGER BANDS':'BOLL','VOLUME':'VOL'}
 const key=String(name).trim().toUpperCase(),id=aliases[key]??key
 const values=indicatorParams(id,params)
 const setting={name:id,calcParams:values,placement,source:'raw',...(color?{color}:{})}
 if(!validIndicatorTemplate([setting]))throw Error('Invalid indicator parameters')
 return setting
}

export const migrationPackageFormat='charts-tradingview-migration.v1'
export function readMigrationPackage(text){
 const p=JSON.parse(text)
 if(p?.format!==migrationPackageFormat||!Array.isArray(p.watchlist)||!p.watchlist.every(x=>typeof x==='string')||!Array.isArray(p.panes)||!LAYOUT_COUNTS.includes(p.panes.length)||!['dark','light'].includes(p.theme)||!allowedShape(p.panes.length,p.shape??'grid')||p.geometry&&!validGeometry(p.panes.length,p.geometry)||p.syncGroups&&!validGroupSettings(p.syncGroups))throw Error('invalid_migration_package')
 if(p.watchlist.length>1000||!p.panes.every(x=>x&&typeof x.symbol==='string'&&typeof x.period==='string'&&Array.isArray(x.indicators??[])&&Array.isArray(x.scripts??[])&&(x.scripts??[]).length<=8&&(x.indicators??[]).length<=39&&Array.isArray(x.drawings??[]))||!Array.isArray(p.alerts??[])||(p.alerts??[]).filter(a=>a?.kind!=='scanner').length>20||(p.alerts??[]).filter(a=>a?.kind==='scanner').length>30)throw Error('invalid_migration_package')
 for(const k of ['chartTemplates','indicatorTemplates','indicatorFavorites'])if(p[k]!==undefined&&!Array.isArray(p[k]))throw Error('invalid_migration_package')
 return p
}
export function migrationPackagePane(p,catalog){
 const match=previewTradingViewWatchlist(p.symbol,catalog).mapped[0]
 if(!match||!Object.hasOwn(intervals,p.period)||p.chart&&!validChartSpec(p.chart)||p.drawings&&!validFrozenDrawingList(p.drawings)||!['none','A','B','C','D'].includes(p.syncGroup??'none'))throw Error('invalid_migration_pane')
 return {coin:match.coin,period:p.period,type:chartSpec(p.chart).type,chart:chartSpec(p.chart),syncGroup:p.syncGroup??'none',drawingsByMarket:{[market(match.coin).id]:structuredClone(p.drawings??[])},indicators:[]}
}
