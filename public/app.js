import {automaticCapacityDue,degradedRecoveryPanes,recoveryStart} from './hl-recovery-policy.mjs'
import {loginURL} from './login-entry.mjs'
import {firstChartRead,initialChartSpec} from './first-chart-read.mjs'
import {openSiteMore} from './ia-navigation.mjs'
import {readPositionResearch,applyPositionResearch} from './wallet-research/position-layout.mjs'
import {loadProfileFillEvidence,withProfileFillEvidence,loadPositionFillEvidence,selectedHistoricalFill} from './wallet-research/fill-evidence.mjs'
import {createChartShareDialog} from './chart-share-dialog.mjs'
import {spotPnlSnapshot} from './trade-pnl-share.mjs'
import {walletRankingLabel} from './wallet-research/labels.mjs'
import {enhancePineEditor} from './pine-code-editor.mjs'
import {isFinancial,isScalarFinancial,financialSymbol,financialPeriod,createFinancialClient,createEconomicClient,referencePeriodStart,REFERENCE_MONTH} from './financial-symbols.mjs'
import {mountActionIcons,setActionIcon,setShareControl} from './ui-action-icons.mjs'
import {normalizeWatchView,watchViewRows} from './asset-watch-view.mjs'
import {protocolIdentity,validateProtocolMetrics} from './asset-protocol.mjs'
import {issuerSnapshot} from './asset-issuer.mjs'
import {NEWS_SOURCES,newsProfile,specificEvents,relevantMacroEvents,validateNews,filingTitle,validateMacroResults,plannedNetworkEvents} from './asset-news.mjs'
import {newsText} from './asset-news-locale.mjs'
import {fundingSeries,binanceOiSeries,observeOi,oiChange,supplyDetails,financialFacts,fxResearch,researchText,cmcIdentity} from './asset-research.mjs'
import {secIdentity,validateFilings,upcomingMacroEvents,upcomingEarnings,earningsText,validateBlsEvents,EVENT_SNAPSHOT,eventText} from './asset-events.mjs'
import {contractDetails,marketPerformance,marketRiskMetrics,bookDetails,bookQuoteExecution,assetProfile,underlyingSession,externalSession,externalTransition,contractSnapshot,relatedSymbols} from './asset-details.mjs'
import {assetText} from './asset-detail-locale.mjs'
import {sidebarText} from './asset-sidebar-locale.mjs'
import {inspectPineDependencies,resolveLocalPineLibraries,resolvePineLibraryPacks,saveLocalPineLibrary} from './pine/dependencies.mjs'
import {pineLiteralSymbols} from './migrate/pine.mjs'
import {preparePineSource,prepareImportedPine,confirmPineMarkets,verifyPreparedResult,repairUsage,requirePineChartContext,recoverStandardContextFailure} from './pine/import-compat.mjs'
import {createHistoryClient} from './history-client.mjs'
import {historyDepths,MAX_HISTORY} from './history-archive.mjs'
import {installVerticalPan,resetPriceAxis} from './chart-vertical-pan.mjs'
import {mountIdleSession,pageSleeping} from './idle-session.mjs'
import {installPullRefresh} from './pull-refresh.mjs'
import {builtinUsage,pineUsage,usageError,failureDiagnostic} from './indicator-usage.mjs'
import {pineText,pineModeLabel,pineModeHelp,pineExamples,pineErrorHelp,pineReportSummary,pineSourceProblem,suggestPineMode,MIT_PINE_MODES,pineLibraryHelp,pineErrorKind} from './pine/ux.mjs'
import {mountIOSInstall} from './ios-install.mjs'
import {pineTableTooltipAt} from './pine/drawings.mjs'
import {chartSample} from './chart-style-preview.mjs'
import {createIndicatorCenter,makeIndicatorPreview} from './indicator-center.mjs'
import {createParameterEditor,parameterText,validateParameterDraft} from './indicator-parameters.mjs'
import {guideFor,guideText} from './indicator-guide.mjs'
import {vixIndicatorIds,isVixIndicator} from './vix-indicator-ids.mjs'
import {vixSetting} from './vix-indicator-guide.mjs'
import {createAccountDiscovery,createAccountScopeHint,accountScopeDigest} from './startup-reads.mjs'
import {createWalletFillFeed,groupWalletFills,normalizeWalletFill} from './wallet-fills.mjs'
import {createLeaderChartFeeds,trackingPosition,trackingRelation,followAccount,followPlan,completePositions,readTrackingTabs,rememberTrackingTab,removeTrackingTab,trackingMarketOrder} from './leader-chart.mjs'
import {openLeaderFollow,openLeaderBatch,followFillButton} from './leader-follow-ui.mjs'
import {mountFollowNoticeLink,rememberPendingFollow,resumePendingFollow} from './follow-notifications.mjs'
import {mountLeaderAccountPanel} from './leader-account-panel.mjs'
import {createAccountFeed,positionProtection,positionWatchStatus,positionOverviewMetrics,accountDisplaySnapshot,accountDisplayMoney,positionDisplayPrice,positionDisplaySize,positionDisplayPercent,sortPositionsByValue,protectionCoverageText} from './hl-account.mjs'
import {readPublicPreset,applyPublicPreset,parseDeepLink,buildDeepLink,parseWalletOpeningLink,buildWalletOpeningLink,walletOpeningResume,rememberWalletOpening,openingFillPrice,buildLeaderFollowLink,parseLeaderFollowLink,chartShareLink,parseHistoricalFillLink,sharedChartPeriod} from './deeplink.mjs'
import {portfolioView} from './portfolio-history.mjs'
import {mountAccountHub} from './account-hub.mjs'
import {installModalPolicy,modalCloseButton,modalHeading,dismissModal,askModal,topModal,configureDialogActions} from './modal-policy.mjs'
import {createQuickTrade} from './quick-trade.mjs'
import {mountRelatedMarket,relatedMarketEligible} from './pm-related.mjs'
import {createFillArchive,archiveEnabled,setArchiveEnabled} from './fill-archive.mjs'
import {createExchangeSession} from './exchange-session.mjs'
import {openTradeSetup,tradeAgentVerifier} from './trade-setup.mjs'
import {buildPositionPriceAlertDraft} from './position-price-alert.mjs'
import {builderConfig,isPerpTradeCoin,perpDexOf,estimatePositionPnl,amendableLimitOrder} from './hl-exchange.mjs'
import {mountConnection} from './workspace-connection.mjs'
import {gt,recordGrowth} from './wallet-growth.mjs'
import {mountFollowOnboarding,markFollowSubmitted} from './follow-onboarding.mjs'
import {marketTypeControl,typeLabel} from './market-picker.mjs'
import {createLiveBook} from './live-book.mjs'
import {parseIntervalInput} from './interval-input.mjs'
import {marketDex,marketSource,describeMarket,readCatalog,isEmptyHip3Catalog,discoverPerpDexes,readSpotCatalog,searchMarkets,marketCategories} from './market-catalog.mjs'
import {createAssetIcon,iconLabel,mountAssetIconToggle} from './asset-icon.mjs'
import {marketTransport,marketFetch,cachedChartPreview,infoFetch,sourceObservedAt,historyRetryDelay,DIRECT_INFO,DIRECT_WS,WS_ENDPOINTS,CHART_HISTORY_TIMEOUT_MS} from './market-transport.mjs'
import {mountFirstVisit} from './first-visit.mjs'
import {mountWalletLookup} from './wallet-lookup.mjs'
import {firstVisitText} from './first-visit-copy.mjs'
import {combinePerpCatalogs,readPerpContexts,settleCatalogSources,createCatalogRateGate,createMobileCatalogRefresh} from './hl-catalog-batch.mjs'
import {createDegradedMidsReader} from './hl-degraded-mids.mjs'
import {openPublicMarketSocket} from './public-market-ws.mjs'
import {createBinanceClient,isBinance} from './binance-market.mjs'
import {createTradeTickSession} from './pine/trade-tick-session.mjs'
import {createLiveObservationSession} from './pine/live-observations.mjs'
import {runInWorker,probePineCompatibility} from './pine/client.mjs'
import {convertLegacyPine} from './pine/legacy-convert.mjs'
import {normalizePastedPine,addSelectedPineVersion} from './pine/paste-normalize.mjs'
import {createDurableResinStreamClient,recoverSavedPineReport} from './pine/browser-journal.mjs'
import {resinChartResult} from './pine/resin-visuals.mjs'
import {pineContextSpecs,economicContextFields} from './pine/contexts.mjs'
import {captureChart,snapshotShareOverlays,fillShareDetail} from './chart-share.mjs'
import {chartPalette,interfacePalette,contrast,effectiveColors,nativePaletteStyles,DIRECTION_PALETTES,paletteTone,setPaletteTone} from './chart-palette.mjs'
import {LAYOUT_COUNTS,LAYOUT_SHAPES,allowedShape,defaultGeometry,validGeometry,resizeTracks,panePlacement,syncEnabled,changeGroupSetting,gridMeasurable,autoGridView,scrollPaneWidth} from './multilayout.mjs'
import {mobileViews,mobileLayout,deferMobileRecovery,deferMobileInitialHistory,displayedWorkspacePanes} from './mobile-multilayout.mjs'
import {mountMobilePreviewChart,mobilePreviewEntries,mobilePreviewCountdown} from './mobile-preview-chart.mjs'
import {drawingOperand} from './v3/rules.mjs'
import {mountV3WorkspacePanel} from './v3/workspace-panel.mjs'
import {freezeChartView} from './v3/frozen-view.mjs'
import {installTouchContext,installTabReorder,installPaneReorder,initWorkspaceUX,drawingHint} from './workspace-ux.mjs'
import {t as uiText,tr as uiFormat,initLocaleUI,configureChartLocale,locale as siteLocale} from "./i18n/runtime.mjs"
import {marketDisplayName,marketDescriptionText,financialVenue} from "./market-display-locale.mjs"
import {TITLES as traditionalTitles,SEARCH_LABELS as traditionalSearchLabels} from "./traditional/titles.mjs"
import {setupHref as traditionalSetupHref} from "./traditional/search-entry.mjs"
import {isAggregateTradeCoverage,verifiedTradeSegment,combineObservedProfiles,listTradeHistory,readTradeHistory,storeTradeHistory} from './local-trade-history.mjs'
import {mergeProjectionHistory} from './projection-history.mjs'
import {storeLocalMarket,loadLocalMarkets,getLocalMarket,localMarkets} from './local-market-store.mjs'
import {tradeDrawing,textDrawing,drawingGroup,freeDrawing,drawingParameterKind,defaultDrawingParameter,validDrawingParameters} from './drawing-catalog.mjs'
import {executeWorkspacePine,validPineSetting,registerPinePlot,PINE_MODES,coalescingQueue,pineDataset,pineHoverValues,pineIndicatorRestoreMode,pineRestoreOnOpen,pineRestoreSignature,pineRunCancelled,pineAutomaticCapabilityFailure,pineAutomaticFailureKey} from './workspace-pine.mjs'
import {retryPineHistory} from './pine-history-retry.mjs'
import {registerTextAnnotation,normalizeAngle} from './text-annotation.mjs'
import {registerExtraDrawings} from './drawing-shapes.mjs'
import {aggregateChartMinutes,validCustomMinutes} from './custom-period.mjs'
import {compareSeries,registerComparison,registerIndependentComparison,matchComparisonRows,MAX_COMPARISONS,nextComparisonColor,commonComparisonBase,comparisonTicks,comparisonReturn,formatComparisonReturn} from './chart-compare.mjs'
import {TIME_PRESENTATIONS,registerTimePresentation} from './time-renderer.mjs'
import {loadArchive} from './archive/engine.mjs'
import {CHART_TYPES,chartSpec,rendererStyles,displayRows,validChartSpec,index100Ticks,heikinRow,rollingHeikinRows,index100} from './chart-types.mjs'
import {
  candleState, importCandidates, intervals, market, mergeHistory, repairObservedHistory, shouldRepairGap, sameCandle, normalizeCandle,
  normalizeHistory, seedCoins, seedWatchlist, seriesKey, summarizeBars, prependObservedHistory, containingIndex,
  hyperliquidCandleRequest, hyperliquidWeeksFromDays, mondayWeekStart,
} from './market.mjs'
import { alignTimeRange, cursorPosition, mountDrawings, visibleTimes } from './chart-behavior.mjs'
import { chartIndicator, indicatorDefinitions, registerSharedIndicators,registerSharedInstance,instanceIndicatorRows } from './indicators.mjs'
import { initResearch } from './research-ui.mjs'
import { workspaceKey, sameSyncGroup, DRAWING_TOOLS,workspaceJSON,coreWorkspace,validIndicatorTemplate,validFrozenDrawingList,walletLayoutKey,walletLayoutSnapshot,readWalletLayout,writeWalletLayout,applyWalletLayout,positionTagLocation,storePositionTagLocation,subplotKey,subplotHeight,storeSubplotHeight } from './workspace.mjs'
import {migrationUsage,migrationFailure} from './migrate/usage.mjs'
import {migrationRead} from './migrate/read.mjs'
import {migrationDraftKey} from './migrate/core.mjs'
import {ObservedView,isObserved,eventSettings,observedKey,PROFILE_TYPES,verifyObservedSelection,OBSERVED_DRAWINGS,candleProjection} from './observed-view.mjs'
import {appendObserved,rotateObserved,canonicalTrades,tradeSnapshot,evidenceSnapshot,verifySnapshotEvidence,candleProjectionSnapshot,candleEventBars,CANDLE_EVENT_VERSION,EVENT_CHART_VERSION,PROFILE_VERSION} from './supercharts-trades.mjs'
import {normalizeTrades} from './pro/market.mjs'

initLocaleUI()
mountActionIcons()
const traditionalLink=document.querySelector('a[href="/traditional/"]');if(traditionalLink)traditionalLink.textContent=traditionalTitles[siteLocale]
mountAssetIconToggle(document.querySelector('#template-menu .menu-content'),uiText('资产图标'))
const uiChartLocale=configureChartLocale(klinecharts)
const $ = id => document.getElementById(id)
// Explicit local diagnostic mode: bounded, no network or sensitive payloads.
const diagnostics = new URLSearchParams(location.hash.slice(1)).get('diagnostics') === '1'
let diagnosticSamples = 0
function measureDispatch(start,duplicate){
  if(!diagnostics)return
  if(diagnosticSamples>=512){performance.clearMeasures('charts-candle-dispatch');diagnosticSamples=0}
  performance.measure('charts-candle-dispatch',{start,end:performance.now(),detail:{duplicate}})
  diagnosticSamples++
}

let API = DIRECT_INFO, WS = DIRECT_WS
let wsLastMessage=0,wsOpenedAt=0,wsLastData=0,wsConnectTimer=null
const periods = Object.keys(intervals)
const paneInterval=p=>p.customMinutes?p.customMinutes*60000:p.period==='1M'&&isFinancial(p.coin)?REFERENCE_MONTH:intervals[p.period]
const panePeriods=p=>isFinancial(p.coin)?financialSymbol(p.coin).periods:periods
const periodLabel=p=>p.customMinutes?p.customMinutes+uiText('m（聚合）'):p.period
const chartRows=(p,rows)=>p.customMinutes?aggregateChartMinutes(rows,p.customMinutes).rows:rows
const layouts = LAYOUT_COUNTS
const utc = t => new Date(t).toISOString()
const defaultPane = () => ({
  coin: 'BTC', period: '1h',
  indicators: [{ name: 'MA', calcParams: [20, 50] }, { name: 'VOL' }],
  drawingsByMarket: {}, chart: chartSpec(),
})

const migrationMarkerKey='charts.workspace.migration.v1'
const explicitWorkspaceKey='charts.workspace.explicit-save.v1'
let walletLayoutOwner=null
let appliedMigrationMarker=null
try{appliedMigrationMarker=localStorage.getItem(migrationMarkerKey)}catch{}
let saved
try { saved = JSON.parse(localStorage.getItem(workspaceKey) || 'null') } catch {}
const state = {
  layout: 1, watch: [...seedCoins], panes: [defaultPane()], theme: 'dark',
  syncSymbol: false, syncPeriod: false, syncCursor: false, syncRange: false,syncDrawings:false,
  ...saved,
}
// Older presets could silently enable symbol linking. Reset the legacy
// setting once; subsequent explicit user choices remain persistent.
try {
  const key='charts.symbol-sync-opt-in.v1'
  if(localStorage.getItem(key)!=='1'){
    state.syncSymbol=false
    for(const group of Object.values(state.syncGroups??{}))group.syncSymbol=false
    localStorage.setItem(workspaceKey,JSON.stringify(state))
    localStorage.setItem(key,'1')
  }
} catch {}
const confirmUI=(message,opts={})=>askModal(message,{title:uiText('确认'),confirm:uiText('确认'),cancel:uiText('取消'),close:uiText('关闭弹窗'),...opts})
const followResumeKey='charts.leader.follow.resume.v1'
var chartUrlReady=false
// The market and interval a shared link opened, kept until a wallet layout restore has re-applied it once.
var startupLinkPane=null
var startupLinkWallet=null
const initialChartUrl=readChartUrl(location.search)
// A market link that also asks for trading opens the panel only after its market is active,
// so the order form can never show the previous market.
let linkedTrade=!!initialChartUrl&&new URLSearchParams(location.search).get('nav')==='trade'
let followResume=null
try{
 const saved=JSON.parse(sessionStorage.getItem(followResumeKey)??'null')
 if(saved&&Date.now()-saved.at<600000&&saved.at<=Date.now()&&(readPositionResearch(saved.search)||parseWalletOpeningLink(saved.search))&&(!location.search||[...new URLSearchParams(location.search).keys()].every(k=>['google_login','symbol','interval'].includes(k)))){
  history.replaceState(null,'',location.pathname+saved.search);followResume=saved.draft
 }else if(saved&&saved.search===location.search&&Date.now()-saved.at<600000)followResume=saved.draft
 sessionStorage.removeItem(followResumeKey)
}catch{}
const directInitial=location.search&&initialChartSpec({search:location.search,hash:location.hash,storage:localStorage,session:sessionStorage});if(directInitial&&state.panes[0])Object.assign(state.panes[0],directInitial)
const historicalFill=parseHistoricalFillLink(location.search)
const explicitChartPeriod=sharedChartPeriod(location.search)
const trackingOpening=parseWalletOpeningLink(location.search)
let trackingReference=parseLeaderFollowLink(location.search),trackingReferenceBusy=false
const positionResearch=readPositionResearch(location.search)??(trackingOpening?{address:trackingOpening.wallet,coins:[trackingOpening.coin]}:null)
let trackingTabs=readTrackingTabs(sessionStorage),trackingSlotRestored=false
if(positionResearch){
 applyPositionResearch(state,positionResearch,defaultPane)
 const existing=trackingTabs.find(x=>x.address===positionResearch.address)
 if(!explicitChartPeriod&&existing&&JSON.stringify(existing.coins)===JSON.stringify(positionResearch.coins)){
  try{const slot=JSON.parse(sessionStorage.getItem('charts.leader.slot.v1:'+positionResearch.address)??'null');if(slot){const core=coreWorkspace(slot);Object.assign(state,core);trackingSlotRestored=true}}catch{}
 }
 if(explicitChartPeriod)Object.assign(state.panes[0],explicitChartPeriod)
 trackingTabs=rememberTrackingTab(sessionStorage,positionResearch)
}
const launchPreset=positionResearch?null:readPublicPreset(location.search)
if(launchPreset){
 // Existing saved workspaces retain their drawings/indicators; ask before changing visible panes.
 let accepted=!saved
 if(saved){
  document.body.classList.add('preset-confirm-pending')
  try{accepted=await confirmUI(uiText('打开此图表布局将调整当前可见图表的市场与周期，是否继续？'))}
  finally{document.body.classList.remove('preset-confirm-pending')}
 }
 if(accepted)applyPublicPreset(state,launchPreset,defaultPane)
 const q=new URLSearchParams(location.search);q.delete('preset')
 try{history.replaceState(null,'',location.pathname+(q.size?'?'+q:'')+location.hash)}catch{}
}
if (!layouts.includes(Number(state.layout))) state.layout = 1
if(state.layoutGeometry&&!validGeometry(state.layout,state.layoutGeometry))delete state.layoutGeometry
for (const pane of state.panes) {
  pane.chart=chartSpec(pane.chart)
  pane.drawingsByMarket ??= { [market(pane.coin).id]: pane.drawings ?? [] }
  delete pane.drawings
  for (const indicator of pane.indicators) {
    if (indicator.name === 'SMA') indicator.name = 'KLINE_SMA'
  }
}
let directionPalette='standard'
try{const stored=localStorage.getItem('charts.direction.v1');if(DIRECTION_PALETTES.includes(stored))directionPalette=stored}catch{}
const paneDirection=spec=>spec?.direction??directionPalette
const palette=spec=>chartPalette(state.theme,paneDirection(spec))
let active = 0
let focusedPane=null
let layoutViewMode='fit'
let mobileView='auto',mobileRestoreScroll=0
try{const saved=localStorage.getItem('charts.mobile.layout.view');if(mobileViews.includes(saved))mobileView=saved}catch{}
if(positionResearch){mobileView='tabs';document.body.classList.add('leader-tracking-workspace')}
const mobileWorkspace=()=>document.body.classList.contains('mobile-workspace')
const mobileLandscape=()=>mobileWorkspace()&&innerWidth>innerHeight
let landscapeExpanded=false
const saveMobileView=value=>{mobileView=mobileViews.includes(value)?value:'auto';if(positionResearch)return;try{localStorage.setItem('charts.mobile.layout.view',mobileView)}catch{}}
let watchCollapsed=false
try{watchCollapsed=localStorage.getItem('charts.watch.collapsed')==='1'}catch{}
let charts = []
let firstVisitCard=null
const known = new Set([...seedCoins, ...state.watch, ...state.panes.map(pane => pane.coin)])
const financialClient=createFinancialClient(),economicClient=createEconomicClient()
let financialCatalogAt=0,financialCatalogJob=null
const marketCatalog=new Map(),catalogState={loaded:false,loading:null,failed:[],at:0,verified:new Set()}
const catalogRefresh=createMobileCatalogRefresh()
let recentMarkets=[]
try{const saved=JSON.parse(localStorage.getItem('charts.market.recent')||'[]');if(Array.isArray(saved))recentMarkets=saved.filter(x=>typeof x==='string').slice(0,30)}catch{}
const categoryLabels={all:'全部',crypto:'加密货币',stock:'股票',index:'指数',etf:'ETF',commodity:'商品',forex:'外汇',economic:'经济数据',other:'其他'}
const binanceStats=new Map();let binanceStatsLoading=false
const marketEntry=coin=>{const base=marketCatalog.get(coin)??describeMarket(coin);return isBinance(coin)?{...base,...binanceStats.get(coin)}:base}
async function refreshBinanceStats(){
 if(!connected||pageSleeping()||binanceStatsLoading)return
 const coins=[...new Set([...state.watch,...charts.map((_,i)=>state.panes[i].coin)].filter(isBinance))];if(!coins.length)return
 const due=coins.filter(c=>Date.now()-(binanceStats.get(c)?.statsAt??0)>=300000);if(!due.length)return
 binanceStatsLoading=true;const generation=connection
 try{await Promise.allSettled(binance.statsMany(due).map(async (job,i)=>{const data=await job;if(connected&&generation===connection)binanceStats.set(due[i],data)}));if(connected&&generation===connection)refreshWatchQuotes()}finally{binanceStatsLoading=false}
}
const marketDisplay=coin=>{const entry=marketEntry(coin);return entry.pair??coin}
const trackingMarketDisplay=coin=>marketDex(coin)?coin.slice(coin.indexOf(':')+1)+' · '+marketDex(coin):marketDisplay(coin)
const marketVenue=coin=>isFinancial(coin)?financialVenue(coin):isBinance(coin)?'Binance · '+uiText(marketSource(coin)==='binance-spot'?'Spot':'Perpetuals'):marketSource(coin)==='spot'?'Hyperliquid · '+uiText('Spot'):marketDex(coin)?'Hyperliquid · '+marketDex(coin).toUpperCase()+' · '+uiText('Perpetuals'):'Hyperliquid · '+uiText('Perpetuals')
function marketDescription(coin){return marketDescriptionText(marketEntry(coin),marketVenue(coin))}
function catalogEntries(){return [...known].filter(c=>!catalogState.verified.has(marketSource(c))||marketCatalog.has(c)).map(marketEntry)}
let marketCatalogRevision=0
function notifyMarketCatalog(){marketCatalogRevision++;document.dispatchEvent(new Event('market-catalog-progress'))}
function recordMarket(coin){recentMarkets=[coin,...recentMarkets.filter(c=>c!==coin)].slice(0,30);try{localStorage.setItem('charts.market.recent',JSON.stringify(recentMarkets))}catch{}}
async function loadFinancialCatalog(){
 if(pageSleeping()||financialCatalogJob||Date.now()-financialCatalogAt<15000)return financialCatalogJob;
 financialCatalogAt=Date.now();
 financialCatalogJob=financialClient.catalog().then(entries=>{
  const changed=new Set(),updated=new Set();for(const e of entries){const old=marketCatalog.get(e.coin);if(!old||old.digest!==e.digest||old.observationDate!==e.observationDate||old.referencePrice!==e.referencePrice)changed.add(e.coin);if(!old||old.statsAt!==e.statsAt||changed.has(e.coin))updated.add(e.coin);known.add(e.coin);marketCatalog.set(e.coin,e);if(Number.isFinite(e.referencePrice))quotes.set(e.coin,{value:e.referencePrice,receivedAt:e.statsAt,direction:'flat',stream:null})}
  catalogState.verified.add('financial');if(updated.size){notifyMarketCatalog();refreshWatchQuotes();setSelect();watchRender()}
  if(connected){
   const due=p=>{if(!isFinancial(p.coin))return false;const f=getFeed(p),d=marketCatalog.get(p.coin)?.digest;return changed.has(p.coin)||!!f?.rows?.length&&((d&&f.digest!==d)||p.period!=='1d'&&referencePeriodStart(f.referenceCheckedAt??0,p.period)!==referencePeriodStart(Date.now(),p.period))};
   for(const [i,p] of state.panes.slice(0,state.layout).entries())if(due(p))void loadPane(i,false);
   for(const spec of pineFeedSpecs().values())if(due(spec))void getHistory(spec).then(()=>charts.forEach((m,i)=>queuePine(m,state.panes[i]))).catch(()=>{});
   if([...changed].some(id=>id.startsWith('BLS:'))){economicClient.invalidate();for(const [i,m] of charts.entries()){const p=state.panes[i];if(p?.pine?.some(s=>s.auto&&s.mode==='indicator'&&/request\s*\.\s*economic\s*\(/.test(s.source))){m.pineJobs?.clear();queuePine(m,p)}}}
  }
 }).catch(()=>{}).finally(()=>financialCatalogJob=null);
 return financialCatalogJob;
}
// A first visit starts with BTC/ETH/SOL/HYPE. Once the main perp catalog arrives,
// extend an untouched default list to Hyperliquid's 15 most traded perps (once).
const WATCH_SEEDED_KEY='charts.watch.seeded.v2'
// New visitors start with crypto and the most followed stock, index and commodity
// markets. Existing lists are never changed. Wait for a verified native catalogue;
// skip any other market the exchange does not currently list.
function seedWatchFromCatalog(entries){
 if(!catalogState.verified.has(''))return
 try{if(localStorage.getItem(WATCH_SEEDED_KEY))return;localStorage.setItem(WATCH_SEEDED_KEY,'1')}catch{return}
 if(walletLayoutOwner||state.watch.length!==seedCoins.length||state.watch.some((c,i)=>c!==seedCoins[i]))return
 const next=seedWatchlist(entries)
 if(next.length>state.watch.length){state.watch=next;persist();watchRender();if(connected)subscriptions()}
}
async function loadMarketCatalog({retry=false}={}){
 void loadFinancialCatalog();
 if(catalogState.loading)return catalogState.loading
 if(!retry&&catalogState.at&&Date.now()-catalogState.at<(catalogState.loaded?300000:30000)&&!(mobileWorkspace()&&Date.now()-catalogState.at>=30000&&catalogRefresh.expired()))return
 const mobile=mobileWorkspace(),force=!catalogState.at,refreshOptions={mobile,force,retry}
 catalogState.loading=(async()=>{
  const transport=await marketTransport()
  const rateGate=createCatalogRateGate()
  const {dexes,failed:discoveryFailed,rateLimit:discoveryLimit}=await discoverPerpDexes(()=>rateGate(()=>api({type:'perpDexs'})))
  const discovered=['',...new Set(dexes),'spot']
  const initial=[...new Set([marketSource(state.panes[active].coin),...state.panes.slice(0,state.layout).map(p=>marketSource(p.coin))])].filter(d=>discovered.includes(d))
  const allSources=[...initial,...discovered.filter(d=>!initial.includes(d))]
  if(!discoveryFailed)catalogRefresh.retain([...allSources,'binance-spot','binance-usdm'])
  const sources=allSources.filter(source=>catalogRefresh.due(source,refreshOptions))
  // Bound HIP-3 catalog fan-out so a browser does not burst every venue request together.
  const fetchVenue=async (dex,raw)=>{
   const decode=value=>{const data=dex==='spot'?readSpotCatalog(value):readCatalog(value,dex);if(!data.length&&!isEmptyHip3Catalog(value,dex))throw Error('empty catalog');return data}
   let data,observedAt=Date.now()
   if(raw)try{data=decode(raw);observedAt=combinedAt||observedAt}catch{}
   if(!data){
    data=await rateGate(async()=>{
     const response=await marketFetch(transport.info,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(dex==='spot'?{type:'spotMetaAndAssetCtxs'}:dex?{type:'metaAndAssetCtxs',dex}:{type:'metaAndAssetCtxs'}),signal:AbortSignal.any([chartHistoryController.signal,AbortSignal.timeout(CHART_HISTORY_TIMEOUT_MS)])},fetch,{module:'catalog',waitForRefund:true,waitForBudget:true})
     if(!response.ok)throw Object.assign(Error('HTTP '+response.status),{status:response.status,retryAfter:response.headers.get('Retry-After')})
     observedAt=sourceObservedAt(response);return decode(await response.json())
    })
   }
   for(const [coin,entry] of marketCatalog)if(marketSource(coin)===dex)marketCatalog.delete(coin)
   for(const entry of data){known.add(entry.coin);marketCatalog.set(entry.coin,{...entry,statsAt:Date.now()})}
   catalogRefresh.success(dex,observedAt);catalogState.verified.add(dex);refreshWatchQuotes();notifyMarketCatalog()
  }
  const binanceKinds=['SPOT','USDM'].filter(kind=>catalogRefresh.due(kind==='SPOT'?'binance-spot':'binance-usdm',refreshOptions))
  const binanceResults=Promise.allSettled(binanceKinds.map(async kind=>{const source=kind==='SPOT'?'binance-spot':'binance-usdm',data=await binance.catalog(kind);for(const [coin] of marketCatalog)if(marketSource(coin)===source)marketCatalog.delete(coin);for(const entry of data){known.add(entry.coin);marketCatalog.set(entry.coin,entry)}catalogRefresh.success(source);catalogState.verified.add(source);notifyMarketCatalog()}))
  // Only use the existing public socket and only for display catalogue.
  // Spot is independent. A failed/incomplete batch uses the original REST
  // for the missing venues; discovery and error reporting are unchanged.
  const batchSocket=socket
  let combined=new Map(),spotJob=null,combinedAt=0,batchLimit=discoveryLimit??null
  if(!discoveryFailed&&sources.filter(d=>d!=='spot').length>1&&batchSocket?.readyState===1&&WS_ENDPOINTS.includes(WS)){
   if(sources.includes('spot'))spotJob=fetchVenue('spot').then(value=>({status:'fulfilled',value}),reason=>({status:'rejected',reason}))
   try{
    const metas=await rateGate(()=>marketFetch(transport.info,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({type:'allPerpMetas'}),signal:AbortSignal.any([chartHistoryController.signal,AbortSignal.timeout(CHART_HISTORY_TIMEOUT_MS)])},fetch,{module:'catalog',waitForRefund:true,waitForBudget:true}).then(r=>{if(!r.ok)throw Object.assign(Error('HTTP '+r.status),{status:r.status,retryAfter:r.headers.get('Retry-After'),rateLimitSource:r.headers.get('X-Charts-Rate-Limit')});return r.json()}))
    // Obtain the live contexts after admission; a snapshot taken before a
    // quota wait may already be stale and cause a full per-venue REST fanout.
    const snapshot=await readPerpContexts(batchSocket,{timeoutMs:4000})
    if(socket===batchSocket&&batchSocket.readyState===1){combined=combinePerpCatalogs(metas,snapshot,sources.filter(d=>d!=='spot'));combinedAt=snapshot?.receivedAt??0}
   }catch(e){if(e.status===429)batchLimit=e}
  }
  const hlResults=await settleCatalogSources(sources,dex=>{if(discoveryLimit||batchLimit&&dex!=='spot'&&!combined.has(dex))throw batchLimit;return fetchVenue(dex,combined.get(dex))},spotJob)
  seedWatchFromCatalog([...marketCatalog.values()])
  const results=[...hlResults,...await binanceResults],attempted=[...sources,...binanceKinds.map(kind=>kind==='SPOT'?'binance-spot':'binance-usdm')]
  const sourceLabel=source=>source==='binance-spot'?'Binance Spot':source==='binance-usdm'?'Binance USD-M':source?source.toUpperCase():'Hyperliquid'
  const knownLabels=new Set([...allSources,'binance-spot','binance-usdm'].map(sourceLabel))
  const failedSources=new Set(catalogState.failed.filter(label=>discoveryFailed||knownLabels.has(label)))
  for(const source of attempted)failedSources.delete(sourceLabel(source))
  failedSources.delete('HIP-3')
  for(const label of results.flatMap((r,i)=>{
   if(r.status!=='rejected')return []
   const source=attempted[i];catalogRefresh.failure(source,Date.now()+(historyRetryDelay(r.reason)??30000),{rateLimited:[418,429].includes(r.reason?.status)})
   return [sourceLabel(source)]
  }))failedSources.add(label)
  catalogState.failed=[...failedSources]
  if(discoveryFailed)catalogState.failed.push('HIP-3');catalogState.loaded=!catalogState.failed.length;catalogState.at=Date.now();setSelect();watchRender();charts.forEach((_,i)=>describe(i))
 })().finally(()=>{catalogState.loading=null})
 return catalogState.loading
}
function marketFilters(onChange){
 const bar=document.createElement('div');bar.className='market-filters';bar.setAttribute('role','group');bar.setAttribute('aria-label',uiText('资产类别'))
 for(const key of marketCategories){const b=document.createElement('button');b.type='button';b.dataset.category=key;b.textContent=uiText(categoryLabels[key]);b.setAttribute('aria-pressed',String(key==='all'));b.onclick=()=>{for(const x of bar.children)x.setAttribute('aria-pressed',String(x===b));onChange(key)};bar.append(b)}
 return bar
}
function marketRowContent(coin){
 const e=marketEntry(coin),row=document.createElement('span'),wrap=document.createElement('span');row.className='asset-icon-label';wrap.className='market-row-info';const title=document.createElement('strong'),desc=document.createElement('small');title.textContent=(e.pair??e.ticker)+(e.dex?' · '+e.dex.toUpperCase():'');desc.textContent=marketDescription(coin);wrap.append(title,desc);row.append(createAssetIcon(e,24,{label:e.ticker}),wrap);return row
}
const marketVolumeFormat=new Intl.NumberFormat('en',{notation:'compact',maximumFractionDigits:1})
// Compact lists (comparison picker) keep the single 24h volume figure.
function marketVolumeOnly(coin){const e=marketEntry(coin),el=document.createElement('span');el.className='market-volume market-volume-only';el.textContent=e.volume!==null&&e.volume!==undefined?'$'+marketVolumeFormat.format(e.volume):'—';el.title=uiText('24小时成交额快照');return el}
// Search rows read like an exchange market list: last price, 24h change and volume.
function marketVolume(coin){
 const e=marketEntry(coin),el=document.createElement('span'),price=document.createElement('span'),meta=document.createElement('small')
 el.className='market-volume';price.className='market-price';meta.className='market-meta'
 const live=quotes.get(coin)?.value,last=Number.isFinite(live)?live:Number.isFinite(e.mark)?e.mark:e.midPx!=null&&Number.isFinite(Number(e.midPx))?Number(e.midPx):null
 price.textContent=last!=null&&last>0?last.toLocaleString(undefined,{maximumFractionDigits:last>=1000?1:last>=1?4:8}):''
 const change=Number.isFinite(e.change24h)?statPct(e.change24h):'',vol=e.volume!==null&&e.volume!==undefined?'$'+marketVolumeFormat.format(e.volume):'—'
 const pct=document.createElement('span');pct.className='market-change';pct.textContent=change;pct.dataset.direction=e.change24h>0?'up':e.change24h<0?'down':'flat'
 meta.append(pct,change?' · ':'',vol);el.append(price,meta);el.title=uiText('24小时成交额快照');return el
}

const feeds = new Map()
const binance=createBinanceClient()
const tradeFeeds=new Map()
const tradeArchives=new Map()
const projectionHistories=new Map()
const projectionArchives=new Map()
let tradeRenderTimer=null
const quotes = new Map()
let connected = false
let connection = 0
let chartHistoryController=new AbortController()
let socket = null
let subscribed = new Map()
let reconnectTimer
let dialogAction
let aligningRange = false
let rendering=false,drawingSyncing=false
let cursor
let workspaceUX,quickTrade,idleClock=null,restoringAccount=false,resumeMarket=false
let lastObjectContext=null
let touchObjectProbe=null
let fillDialogOwner=null,personalConnection=null,sessionAddress=null,previewAddr=null,researchFillEvidence=[]
const fillArchive=createFillArchive()
const accountDiscovery=createAccountDiscovery()
let accountScopeStorage;try{accountScopeStorage=sessionStorage}catch{}
const accountScopeHint=createAccountScopeHint({storage:accountScopeStorage})
let accountScopeIdentity=null
const discoverAccounts=(owner,read)=>accountDiscovery.read(owner,async()=>{
 const identity=accountScopeIdentity,rows=await read()
 if(identity&&identity===accountScopeIdentity&&owner===sessionAddress&&!previewAddr)void identity.scope.then(scope=>{
  if(identity===accountScopeIdentity&&owner===sessionAddress&&!previewAddr)accountScopeHint.write(owner,scope,rows)
 })
 return rows
})
function restoreAccountScope(owner,identity){
 if(!owner){if(accountScopeIdentity)accountScopeHint.clear();accountScopeIdentity=null;return}
 if(!identity?.binding)return
 if(accountScopeIdentity?.binding===identity.binding&&accountScopeIdentity.owner===owner)return
 const current={owner,binding:identity.binding,scope:accountScopeDigest(identity.binding)};accountScopeIdentity=current
 void current.scope.then(scope=>{
  if(current!==accountScopeIdentity||owner!==sessionAddress||previewAddr)return
  const hint=accountScopeHint.read(owner,scope)
  if(hint)accountFeed.seedAccounts(owner,hint)
 })
}
let leaderAccountPanel=null,leaderAccountJump=0
let accountPaintFrame=0,paintedAccountMaster=null,accountStartedAt=0,accountCapacityTimer=null
function paintAccountState(){
 accountPaintFrame=0;paintedAccountMaster=accountFeed.master
 for(const [i,m] of charts.entries()){if(!m.mobilePreview?.hidden)updateMobilePreview(i);if(!accountFeed.active){m.positionBadge?.remove();m.positionStrip?.remove();m.entryLine?.remove();m.protectionLayer?.remove();m.limitOrderLayer?.remove();m.limitOrderDrag=null}scheduleWalletMarkers(m)}
 renderPositionWatch();leaderAccountPanel?.request();quickTrade?.refresh();if(positionResearch)updateTrackingSummary();if(typeof deepLinkBarUpdate==='function')deepLinkBarUpdate();if(typeof accountHubUpdate==='function')accountHubUpdate()
}
const walletFillFeed=createWalletFillFeed({archive:fillArchive,discoverAccounts,startDelay:1000,deferHistory:()=>{const s=accountFeed.status();return s.discoveryPending||s.positionReady<s.accounts||accountFeed.accounts().some(a=>!a.spotAt||!a.ordersAt&&!a.ordersError)},onChange:()=>{
 if(!walletFillFeed.active&&fillDialogOwner){$('dialog').close('cancel');fillDialogOwner=null;$('dialogBody').replaceChildren()}
 for(const m of charts){scheduleWalletMarkers(m);if(!walletFillFeed.active)m.walletMarkers?.replaceChildren()}
 if(charts[active])describe(active)
 else personalConnection?.updateTrade()
 if(walletFillFeed.active&&walletFillFeed.total()>0)recordGrowth('fills_seen')
 else if(walletFillFeed.active&&(walletFillFeed.coverage?.()??[]).length&&walletFillFeed.coverage().every(c=>c.complete&&!c.loading))recordGrowth('fills_none')
}})
const portfolioVisible=()=>document.getElementById('account-hub')?.matches('[open][data-tab="assets"]')===true
const accountFeed=createAccountFeed({discoverAccounts,enableEquity:()=>!!sessionAddress&&(portfolioVisible()||!previewAddr&&(!mobileWorkspace()||!!positionResearch)),enablePortfolioLedger:portfolioVisible,fundingStart:address=>walletFillFeed.oldestFill(address),onChange:()=>{if(restoringAccount&&accountFeed.status().ready>0&&accountFeed.status().ready===accountFeed.status().accounts&&!accountFeed.status().discoveryPending&&!accountFeed.status().catalogError&&accountFeed.accounts().every(a=>a.ordersAt&&!a.ordersError&&!a.ordersIncomplete?.length)){restoringAccount=false;notice(uiText("账户已恢复同步"))}if(!accountFeed.active||paintedAccountMaster!==accountFeed.master){cancelAnimationFrame(accountPaintFrame);paintAccountState()}else if(!accountPaintFrame)accountPaintFrame=requestAnimationFrame(paintAccountState)}})
// A position-research workspace retains the personal account and owns a separate public feed.
let leaderClosedMarkets=new Set(positionResearch?.closed?[positionResearch.closed]:[]),leaderPriorPositions=new Map(),leaderFollowPending=null
let personalLeaderAddress=trackingTabs[0]?.address??null,personalLeaderMarkets=new Set(),leaderOrderApplied=trackingSlotRestored
const makeLeaderChart=()=>createLeaderChartFeeds({onChange:()=>{
 trackLeaderClosures()
 for(const [i,m] of charts.entries()){scheduleWalletMarkers(m);if(!m.mobilePreview?.hidden)updateMobilePreview(i)}
 if(positionResearch){leaderAccountPanel?.request();deepLinkBarUpdate();updateTrackingSummary();void restoreTrackingReference()}
}})
let leaderChart=positionResearch?makeLeaderChart():null
function walletFillAccount(f){return f.name===null?uiText('主账户'):(f.name||uiText('子账户'))+' · '+f.account.slice(0,6)+'…'+f.account.slice(-4)}
function openWalletFillDetails(m,group,source=walletFillFeed){
 if(!source.active||!charts.includes(m)||$('dialog').open)return
 const wrap=document.createElement('div');wrap.className='wallet-fill-details'
 const total=document.createElement('p');total.textContent=group.fills.length+' '+uiText('笔实际成交')+' · '+uiText(group.side==='B'?'买入':'卖出');wrap.append(total)
 for(const f of group.fills){
  const row=document.createElement('div'),title=document.createElement('strong'),detail=document.createElement('p')
  title.textContent=walletFillAccount(f);detail.textContent=utc(f.time)+' · '+uiText('价格')+' '+f.price+' · '+uiText('数量')+' '+f.size+(f.dir?' · '+f.dir:'')+(f.pnl!==null?' · '+uiText('已实现盈亏')+' '+f.pnl:'')+(f.fee!==null?' · '+uiText('手续费')+' '+f.fee+' '+f.feeToken:'');row.append(title,detail)
  if(positionResearch&&source===leaderChart?.fills&&followFillButton(f)){
   const b=document.createElement('button');b.type='button';b.textContent=leaderChartLabel('按此价跟进','Follow at this price');b.onclick=()=>{$('dialog').close();openFollow({kind:'fill',coin:f.coin,fill:f})};row.append(b)
  }
  wrap.append(row)
 }
 fillDialogOwner=m;showDialog((source===leaderChart?.fills?'L · ':'')+uiText('钱包成交')+' · '+state.panes[charts.indexOf(m)].coin,wrap,null)
}
function openLeaderVisibleFills(m,groups){
 if(!leaderChart?.fills.active||!charts.includes(m)||$('dialog').open)return
 const wrap=document.createElement('div');wrap.className='wallet-fill-details'
 for(const g of groups){
  const row=document.createElement('div'),b=document.createElement('button')
  b.type='button';b.textContent=utc(g.fills[0].time)+' · '+uiText(g.side==='B'?'买入':'卖出')+' · '+g.fills.length+' '+uiText('笔实际成交')
  b.onclick=()=>{const d=$('dialog');d.addEventListener('close',()=>openWalletFillDetails(m,g,leaderChart.fills),{once:true});d.close('cancel')}
  row.append(b);wrap.append(row)
 }
 fillDialogOwner=m;showDialog(leaderChartLabel('领头钱包 · 当前图中成交','Leader wallet · visible fills'),wrap,null)
}
function scheduleWalletMarkers(m){
 if(m?.chart.observed){m.leaderStrip?.remove();m.leaderLayer?.remove()}
 if(!m||m.chart.observed||(!walletFillFeed.active&&!accountFeed.active&&!leaderChart?.accounts.active)||m.walletFrame||mobileWorkspace()&&(m.el.hidden||!m.mobilePreview?.hidden))return
 m.walletFrame=requestAnimationFrame(()=>{m.walletFrame=null;if(mobileWorkspace()&&(m.el.hidden||!m.mobilePreview?.hidden))return;paintPositionStrip(m);paintPositionBadge(m);paintPositionProtection(m);paintChartLimitOrders(m);paintWalletMarkers(m);paintLeaderChart(m)})
}
const positionAmount=new Intl.NumberFormat(undefined,{maximumSignificantDigits:8})
const positionMoney=new Intl.NumberFormat(undefined,{minimumFractionDigits:2,maximumFractionDigits:2})
// Header strip under the chart title: price, position, notional and PnL.
function paintPositionStrip(m){
 const pane=state.panes[charts.indexOf(m)],price=pane&&getFeed(pane)?.rows.at(-1)?.close
 const hide=()=>m.positionStrip?.remove()
 if(!pane||!accountFeed.active||!(price>0))return hide()
 const entry=marketEntry(pane.coin),spot=entry.source==='spot',quote=spot?entry.pair.split('/')[1]:'USD'
 const positions=spot?accountFeed.accounts().flatMap(a=>a.spot.filter(b=>b.coin===entry.ticker).map(b=>({size:b.total,pnl:quote==='USDC'&&Number.isFinite(b.entryNtl)?price*b.total-b.entryNtl:null}))):
  accountFeed.positions(pane.coin).map(p=>({size:p.size,pnl:p.unrealizedPnl,value:positionOverviewMetrics(p).value}))
 if(!positions.length)return hide()
 const longs=positions.reduce((sum,p)=>sum+Math.max(0,p.size),0),shorts=positions.reduce((sum,p)=>sum+Math.max(0,-p.size),0)
 const pnl=positions.every(p=>Number.isFinite(p.pnl))?positions.reduce((sum,p)=>sum+p.pnl,0):null
 let badge=m.positionStrip
 if(!badge){
  badge=document.createElement('div');badge.className='position-price-badge'
  for(const label of [uiText('价格'),uiText('当前持仓'),uiText('持仓名义'),'PnL']){
   const field=document.createElement('span'),caption=document.createElement('small'),value=document.createElement('b')
   caption.textContent=label
   if(label==='PnL')field.title=uiText('未实现盈亏')
   field.append(caption,value);badge.append(field)
  }
  m.positionStrip=badge
 }
 const money=n=>(quote==='USD'||quote==='USDC'?'$':'')+positionMoney.format(n)+(quote==='USD'||quote==='USDC'?'':' '+quote)
 const colors=palette(pane.chart),amount=badge.lastChild.lastChild
 const quantity=badge.children[1].lastChild
 const sides=spot?[]:[[longs,uiText('多'),colors.up],[shorts,uiText('空'),colors.down]].filter(([size])=>size>0)
 const quantityKey=JSON.stringify([longs,shorts,entry.ticker,sides])
 if(badge.dataset.quantity!==quantityKey){
  quantity.replaceChildren()
  for(const [size,label,color] of sides){
   if(quantity.childNodes.length)quantity.append(' / ')
   const tag=document.createElement('strong');tag.className='position-side';tag.textContent=label;tag.style.color=color
   quantity.append(tag,' '+positionAmount.format(size))
  }
  if(spot)quantity.append(positionAmount.format(longs-shorts))
  quantity.append(' '+entry.ticker);badge.dataset.quantity=quantityKey
 }
 const priceCell=badge.firstChild.lastChild,valueCell=badge.children[2].lastChild
 const value=spot?(longs+shorts)*price:positions.every(p=>Number.isFinite(p.value))?positions.reduce((sum,p)=>sum+p.value,0):null
 const priceText=positionAmount.format(price),valueText=value===null?'—':money(value)
 if(priceCell.textContent!==priceText)priceCell.textContent=priceText
 if(valueCell.textContent!==valueText)valueCell.textContent=valueText
 const formatted=pnl===null?'—':(pnl<0?'−':pnl>0?'+':'')+money(Math.abs(pnl))
 if(amount.textContent!==formatted)amount.textContent=formatted
 amount.style.color=pnl===null||pnl===0?colors.muted:pnl>0?colors.reward:colors.risk
 if(!badge.isConnected)m.comparisonLegend.before(badge)
}
// Manual position-tag placement is scoped to the current pane and market, not price.
function positionTagBounds(m,tag){
 const plot=m.chart.getDom('candle_pane','main');if(!plot)return null
 const bounds=plot.getBoundingClientRect(),outer=m.canvas.getBoundingClientRect()
 if(!bounds.width||!bounds.height)return null
 return {bounds,outer,x:bounds.left-outer.left,y:bounds.top-outer.top,w:Math.max(0,bounds.width-tag.offsetWidth-4),h:Math.max(0,bounds.height-tag.offsetHeight-4)}
}
function placeManualPositionTag(m,tag,geometry){
 const g=geometry??positionTagBounds(m,tag),pos=m.positionTagLocation;if(!g||!pos)return
 tag.style.visibility='';tag.style.right='auto';tag.style.left=(g.x+2+g.w*pos.x)+'px';tag.style.top=(g.y+2+g.h*pos.y)+'px'
}
function installPositionTagDrag(m,tag){
 let drag=null
 const clamp=n=>Math.max(0,Math.min(1,n))
 tag.addEventListener('pointerdown',e=>{
  if(e.button!==0||!e.isPrimary||drag||e.target.closest('button'))return
  const g=positionTagBounds(m,tag);if(!g)return
  const r=tag.getBoundingClientRect();drag={id:e.pointerId,x:e.clientX,y:e.clientY,dx:e.clientX-r.left,dy:e.clientY-r.top,moved:false}
  m.positionTagDragging=true;e.preventDefault();e.stopPropagation();tag.setPointerCapture(e.pointerId)
 })
 tag.addEventListener('pointermove',e=>{
  if(!drag||drag.id!==e.pointerId)return
  e.preventDefault();e.stopPropagation()
  if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<4)return
  const g=positionTagBounds(m,tag);if(!g)return
  drag.moved=true;tag.classList.add('pt-manual','pt-dragging')
  m.positionTagLocation={x:g.w?clamp((e.clientX-drag.dx-g.bounds.left-2)/g.w):0,y:g.h?clamp((e.clientY-drag.dy-g.bounds.top-2)/g.h):0}
  if(!previewAddr&&walletLayoutOwner&&accountFeed.master===walletLayoutOwner){const pane=state.panes[charts.indexOf(m)];storePositionTagLocation(pane,m.positionTagLocation)}
  placeManualPositionTag(m,tag,g)
 })
 const finish=e=>{if(!drag||drag.id!==e.pointerId)return;e.stopPropagation();const moved=drag.moved;drag=null;m.positionTagDragging=false;tag.classList.remove('pt-dragging');if(tag.hasPointerCapture(e.pointerId))tag.releasePointerCapture(e.pointerId);if(moved&&!previewAddr&&walletLayoutOwner&&accountFeed.master===walletLayoutOwner&&charts.includes(m))persist()}
 tag.addEventListener('pointerup',finish);tag.addEventListener('pointercancel',finish);tag.addEventListener('lostpointercapture',finish)
 tag.addEventListener('click',e=>e.stopPropagation())
 tag.addEventListener('contextmenu',e=>{e.preventDefault();e.stopPropagation()})
}
// Live position tag initially pinned to the last price, plus a dashed average-entry line.
function paintPositionBadge(m){
 const pane=state.panes[charts.indexOf(m)],price=pane&&getFeed(pane)?.rows.at(-1)?.close
 // A preview wallet or a rebuilt pane must never leave a stale runtime card
 // coordinate overriding the verified wallet's saved layout.
 if(!m.positionTagDragging&&!previewAddr&&walletLayoutOwner&&accountFeed.master===walletLayoutOwner)m.positionTagLocation=positionTagLocation(pane)
 const hide=()=>{m.positionBadge?.remove();m.entryLine?.remove();restorePositionOffset(m)}
 if(!pane||!accountFeed.active||!(price>0)||m.chart.observed)return hide()
 const entry=marketEntry(pane.coin),spot=entry.source==='spot',quote=spot?entry.pair.split('/')[1]:'USD',usd=quote==='USD'||quote==='USDC'
 const positions=spot?accountFeed.accounts().flatMap(a=>a.spot.filter(b=>b.coin===entry.ticker).map(b=>({size:b.total,entryPx:Number.isFinite(b.entryNtl)&&b.total?b.entryNtl/b.total:null,pnl:usd&&Number.isFinite(b.entryNtl)?price*b.total-b.entryNtl:null}))):
  accountFeed.positions(pane.coin).map(p=>({size:p.size,entryPx:p.entryPx>0?p.entryPx:null,pnl:p.unrealizedPnl,value:positionOverviewMetrics(p).value}))
 if(!positions.length)return hide()
 const net=positions.reduce((n,p)=>n+p.size,0),gross=positions.reduce((n,p)=>n+Math.abs(p.size),0)
 const pnl=positions.every(p=>Number.isFinite(p.pnl))?positions.reduce((n,p)=>n+p.pnl,0):null
 const cost=positions.every(p=>p.entryPx>0)?positions.reduce((n,p)=>n+Math.abs(p.size)*p.entryPx,0):null
 const avgEntry=cost&&gross?cost/gross:null,pct=pnl!==null&&cost?pnl/cost*100:null
 const colors=palette(pane.chart),long=spot||net>0,sideColor=long?colors.up:colors.down
 let tag=m.positionBadge
 if(!tag){
  tag=document.createElement('div');tag.className='position-tag';tag.tabIndex=0;tag.setAttribute('role','status');tag.setAttribute('aria-live','off')
  tag.innerHTML='<div class="pt-top"><span class="pt-grip" aria-hidden="true">⠿</span><b class="pt-side"></b><span class="pt-size"></span><span class="pt-value"></span></div><div class="pt-pnl"><b></b><small></small></div>'
  const manage=document.createElement('button');manage.type='button';manage.className='pt-manage';manage.textContent=uiText('管理持仓')
  manage.addEventListener('pointerdown',e=>e.stopPropagation())
  manage.onclick=e=>{
   e.stopPropagation()
   const i=charts.indexOf(m),coin=state.panes[i]?.coin
   if(i<0||previewAddr||!sessionAddress||accountFeed.master!==sessionAddress.toLowerCase()||!isPerpTradeCoin(coin)||!accountFeed.positions(coin).length)return
   accountHub.openPosition(coin)
  }
  tag.append(manage)
  installPositionTagDrag(m,tag)
  m.positionBadge=tag
 }
 tag.classList.toggle('pt-manual',!!m.positionTagLocation)
 tag.dataset.shareCoin=pane.coin
 const money=n=>(usd?'$':'')+positionMoney.format(n)+(usd?'':' '+quote),signed=n=>(n<0?'−':n>0?'+':'')+money(Math.abs(n))
 const set=(el,text)=>{if(el.textContent!==text)el.textContent=text}
 const side=tag.querySelector('.pt-side')
 set(side,spot?uiText('持仓'):long?uiText('多'):uiText('空'));side.style.color=sideColor;tag.style.setProperty('--pt-side',sideColor)
 set(tag.querySelector('.pt-size'),positionAmount.format(spot?net:Math.abs(net)||gross)+' '+entry.ticker)
 const value=spot?gross*price:positions.every(p=>Number.isFinite(p.value))?positions.reduce((sum,p)=>sum+p.value,0):null
 set(tag.querySelector('.pt-value'),value===null?'—':money(value))
 tag.querySelector('.pt-manage').hidden=!!previewAddr||!sessionAddress||!isPerpTradeCoin(pane.coin)
 const pnlEl=tag.querySelector('.pt-pnl b'),pctEl=tag.querySelector('.pt-pnl small')
 set(pnlEl,pnl===null?'—':signed(pnl));set(pctEl,pct===null?'':(pct<0?'−':pct>0?'+':'')+Math.abs(pct).toFixed(2)+'%')
 const tone=pnl===null||Math.abs(pnl)<1e-9?colors.muted:pnl>0?colors.reward:colors.risk
 pnlEl.style.color=tone;pctEl.style.color=tone
 tag.title=uiText('未实现盈亏')+(avgEntry?' · '+uiText('均价')+' '+positionAmount.format(avgEntry):'')
 // Flash on every PnL tick: green when it improves, red when it worsens.
 if(pnl!==null&&Number.isFinite(m.lastPnl)&&pnl!==m.lastPnl){
  tag.classList.remove('pt-up','pt-down');void tag.offsetWidth;tag.classList.add(pnl>m.lastPnl?'pt-up':'pt-down')
 }
 m.lastPnl=pnl
 // Place it on the last-price line, flush against the price axis, inside the plot.
 const plot=m.chart.getDom('candle_pane','main')
 if(!plot)return
 if(!tag.isConnected)m.canvas.append(tag)
 const bounds=plot.getBoundingClientRect(),outer=m.canvas.getBoundingClientRect()
 if(!m.positionTagLocation&&!m.positionTagDragging)reservePositionOffset(m,tag.offsetWidth+14)
 const yOf=v=>m.chart.convertToPixel({value:v},{paneId:'candle_pane'})?.y
 const y=yOf(price),h=tag.offsetHeight
 if(m.positionTagLocation)placeManualPositionTag(m,tag)
 else{
  if(!Number.isFinite(y)){tag.style.visibility='hidden';return}
  tag.style.visibility='';tag.style.left='auto'
  tag.style.right=Math.max(0,outer.right-bounds.right+6)+'px'
  tag.style.top=(bounds.top-outer.top+Math.max(2,Math.min(bounds.height-h-2,y-h/2)))+'px'
 }
 // Average entry line.
 let line=m.entryLine
 const ey=avgEntry?yOf(avgEntry):NaN
 if(!Number.isFinite(ey)||ey<0||ey>bounds.height){line?.remove();return}
 if(!line){line=document.createElement('div');line.className='position-entry-line';line.innerHTML='<span></span>';m.entryLine=line}
 if(!line.isConnected)m.canvas.append(line)
 line.style.setProperty('--pt-side',sideColor)
 line.style.left=(bounds.left-outer.left)+'px';line.style.width=bounds.width+'px';line.style.top=(bounds.top-outer.top+ey)+'px'
 set(line.firstChild,uiText('均价')+' '+positionAmount.format(avgEntry))
}
// Display exchange trigger levels independently of the average-entry line.
function paintPositionProtection(m){
 const pane=state.panes[charts.indexOf(m)],hide=()=>m.protectionLayer?.remove()
 if(m.protectionDrag)return
 if(!pane||!accountFeed.active||m.chart.observed||!isPerpTradeCoin(pane.coin))return hide()
 const positions=accountFeed.positions(pane.coin),accounts=new Map(accountFeed.accounts().map(a=>[a.address,a]))
 const orders=positions.flatMap(p=>{const r=positionProtection(accounts.get(p.account),p);return ['tp','sl'].flatMap(kind=>r[kind].map(o=>({p,o,kind,status:r.status})))})
 const plot=m.chart.getDom('candle_pane','main')
 if(!orders.length||!plot)return hide()
 const bounds=plot.getBoundingClientRect(),outer=m.canvas.getBoundingClientRect()
 if(!bounds.width||!bounds.height)return hide()
 let layer=m.protectionLayer
 if(!layer){layer=document.createElement('div');layer.className='position-protection-layer';m.protectionLayer=layer}
 if(!layer.isConnected)m.canvas.append(layer)
 Object.assign(layer.style,{left:bounds.left-outer.left+'px',top:bounds.top-outer.top+'px',width:bounds.width+'px',height:bounds.height+'px'})
 const colors=palette(pane.chart),old=new Map([...layer.children].map(e=>[e.dataset.key,e])),next=[]
 const labels=orders.map(item=>({...item,y:m.chart.convertToPixel({value:item.o.triggerPx},{paneId:'candle_pane'})?.y})).filter(item=>Number.isFinite(item.y)).sort((a,b)=>a.y-b.y)
 // Keep the line at the exact price; only move its label if labels overlap.
 const labelHeight=19,maxY=Math.max(0,bounds.height-labelHeight)
 const tops=labels.map(({y},i)=>Math.max(0,Math.min(maxY,y-labelHeight/2)))
 for(let i=1;i<tops.length;i++)tops[i]=Math.max(tops[i],tops[i-1]+labelHeight)
 if(tops.length&&tops.at(-1)>maxY){tops[tops.length-1]=maxY;for(let i=tops.length-2;i>=0;i--)tops[i]=Math.max(0,Math.min(tops[i],tops[i+1]-labelHeight))}
 for(const [i,{p,o,kind,status,y}] of labels.entries()){
  const key=JSON.stringify([p.account,p.dex,p.coin,o.oid]),el=old.get(key)??document.createElement('div')
  if(!old.has(key)){el.className='position-protection-level';el.dataset.key=key;const line=document.createElement('div'),label=document.createElement('span');line.className='position-protection-line';label.className='position-protection-label';el.append(line,label);bindProtectionPointer(m,el)}
  const [line,label]=el.children,off=y<0||y>bounds.height
  el.dataset.kind=kind;el.dataset.status=status;el.protection={p,o,kind,status};el.dataset.editable=String(!previewAddr&&!!sessionAddress&&status==='ready'&&o.positionTpsl&&o.orderType===(kind==='tp'?'Take Profit Market':'Stop Market')&&orders.filter(x=>x.p.account===p.account&&x.kind===kind&&x.o.positionTpsl).length===1);el.style.setProperty('--protection-color',kind==='tp'?colors.reward:colors.risk)
  label.tabIndex=el.dataset.editable==='true'?0:-1;label.setAttribute('aria-disabled',String(el.dataset.editable!=='true'));line.hidden=off;line.style.top=y+'px';label.style.top=tops[i]+'px'
  const badge=m.positionBadge?.isConnected?m.positionBadge.getBoundingClientRect():null
  const room=badge&&badge.width>0?Math.max(36,badge.left-bounds.left-12):bounds.width-12
  label.style.maxWidth=Math.min(bounds.width-12,room)+'px'
  const account=positions.length>1?' · '+walletFillAccount(p):''
  setText(label,(off?(y<0?'↑ ':'↓ '):'')+uiText(kind==='tp'?'止盈':'止损')+' '+positionAmount.format(o.triggerPx)+(' · '+protectionCoverageText(o,p,uiText))+account+(status==='ready'?'':' · '+uiText('待确认')))
  label.title=label.textContent;next.push(el)
 }
 if(next.length!==layer.children.length||next.some((e,i)=>e!==layer.children[i]))layer.replaceChildren(...next)
}
// A price-line gesture only proposes a draft. The account hub still validates
// the exact order, displays confirmation and performs all signing.
function bindProtectionPointer(m,el){
 const [line,label]=el.children
 const editable=()=>el.dataset.editable==='true'&&!previewAddr&&!!sessionAddress&&accountFeed.master===sessionAddress.toLowerCase()
 const open=(draft=null)=>{
  const info=el.protection,i=charts.indexOf(m)
  if(!info||i<0||!editable())return
  const {p,kind,o}=info,live=accountFeed.positions(p.coin).find(x=>x.account===p.account&&x.dex===p.dex)
  if(!live)return
  const risk=positionProtection(accountFeed.accounts().find(a=>a.address===p.account),live)
  if(risk.status!=='ready'||!risk[kind].some(x=>x.oid===o.oid&&x.triggerPx===o.triggerPx))return
  selectPane(i);quickTrade?.selectAccount(p.coin,p.account)
  void accountHub.prepare('tpsl',live,{quick:true,triggerDraft:draft===null?null:{kind,price:draft}})
 }
 for(const target of [line,label]){
  target.addEventListener('pointerdown',e=>{
   if(!editable()||e.button!==0||m.protectionDrag)return
   e.preventDefault();e.stopPropagation();target.setPointerCapture(e.pointerId)
   m.protectionDrag={target,id:e.pointerId,y:e.clientY,price:null,moved:false}
  })
  target.addEventListener('pointermove',e=>{
   const d=m.protectionDrag;if(d?.target!==target||d.id!==e.pointerId)return
   e.preventDefault();e.stopPropagation()
   if(Math.abs(e.clientY-d.y)<4&&!d.moved)return
   d.moved=true
   const rect=m.protectionLayer.getBoundingClientRect(),y=Math.max(0,Math.min(rect.height,e.clientY-rect.top))
   const value=m.chart.convertFromPixel([{x:0,y}],{paneId:'candle_pane'})?.[0]?.value
   if(!(Number.isFinite(value)&&value>0))return
   d.price=Number(value.toPrecision(8));line.hidden=false;line.style.top=y+'px';label.style.top=Math.max(0,Math.min(rect.height-19,y-9))+'px'
   const pnl=estimatePositionPnl(el.protection.p,d.price)
   setText(label,uiText(el.protection.kind==='tp'?'止盈':'止损')+' '+positionAmount.format(d.price)+(pnl===null?'':' · '+(pnl>0?'+':'')+positionAmount.format(pnl)+' USD'))
  })
  const finish=(e,canceled=false)=>{
   const d=m.protectionDrag;if(d?.target!==target||d.id!==e.pointerId)return
   e.stopPropagation();m.protectionDrag=null;paintPositionProtection(m)
   if(!canceled&&(!d.moved||d.price!==null))open(d.price)
  }
  target.addEventListener('pointerup',e=>finish(e))
  target.addEventListener('pointercancel',e=>finish(e,true))
  target.addEventListener('lostpointercapture',e=>finish(e,true))
 }
 label.setAttribute('role','button');label.tabIndex=0;label.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open()}})
}
// Resting limit orders are exchange records, not saved chart drawings.
function chartOrderKey(o){return JSON.stringify([o.account,o.dex,o.coin,o.oid])}
function chartOrderText(o,px,off='',status='ready'){
 return off+uiText(o.side==='B'?'买':'卖')+' · '+uiText('限价单')+' '+String(px)+' · '+String(o.size)+(status==='ready'?'':' · '+uiText('待确认'))
}
function paintChartLimitOrders(m){
 const i=charts.indexOf(m),pane=state.panes[i],hide=()=>{m.limitOrderDrag=null;m.limitOrderLayer?.remove()}
 if(!pane||!accountFeed.active||m.chart.observed||!isPerpTradeCoin(pane.coin))return hide()
 const accounts=accountFeed.accounts(),orders=accounts.flatMap(a=>a.orders.filter(o=>o.coin===pane.coin&&amendableLimitOrder(o)).map(o=>({o,status:!a.provisional&&a.ordersAt&&!a.ordersError&&!a.ordersIncomplete?.includes(o.dex)?'ready':'pending'})))
 const plot=m.chart.getDom('candle_pane','main')
 if(!orders.length||!plot)return hide()
 const bounds=plot.getBoundingClientRect(),outer=m.canvas.getBoundingClientRect()
 if(!bounds.width||!bounds.height)return hide()
 let layer=m.limitOrderLayer
 if(!layer){layer=document.createElement('div');layer.className='chart-limit-order-layer';layer.setAttribute('aria-label',uiText('当前挂单'));m.limitOrderLayer=layer}
 if(!layer.isConnected)m.canvas.append(layer)
 Object.assign(layer.style,{left:bounds.left-outer.left+'px',top:bounds.top-outer.top+'px',width:bounds.width+'px',height:bounds.height+'px'})
 // A refreshed account or partial fill must invalidate a drag snapshot.
 if(m.limitOrderDrag){
  const d=m.limitOrderDrag,live=orders.find(x=>chartOrderKey(x.o)===chartOrderKey(d.order))
  if(live&&live.status==='ready'&&live.o.price===d.order.price&&live.o.size===d.order.size&&live.o.reduceOnly===d.order.reduceOnly&&d.owner===sessionAddress&&!previewAddr)return
  m.limitOrderDrag=null
 }
 const colors=palette(pane.chart),old=new Map([...layer.children].map(e=>[e.dataset.key,e])),next=[]
 const rows=orders.map(x=>({...x,y:m.chart.convertToPixel({value:x.o.price},{paneId:'candle_pane'})?.y})).filter(x=>Number.isFinite(x.y)).sort((a,b)=>a.y-b.y)
 const h=mobileWorkspace()?44:25,maxY=Math.max(0,bounds.height-h)
 const tops=rows.map(x=>Math.max(0,Math.min(maxY,x.y-h/2)))
 for(let j=1;j<tops.length;j++)tops[j]=Math.max(tops[j],tops[j-1]+h)
 if(tops.length&&tops.at(-1)>maxY){tops[tops.length-1]=maxY;for(let j=tops.length-2;j>=0;j--)tops[j]=Math.max(0,Math.min(tops[j],tops[j+1]-h))}
 for(const [j,{o,status,y}] of rows.entries()){
  const key=chartOrderKey(o),el=old.get(key)??document.createElement('div')
  if(!old.has(key)){
   el.className='chart-limit-order';el.dataset.key=key
   const line=document.createElement('div'),tag=document.createElement('div'),label=document.createElement('button'),cancel=document.createElement('button')
   line.className='chart-limit-order-line';tag.className='chart-limit-order-tag';label.type=cancel.type='button';label.className='chart-limit-order-label';cancel.className='chart-limit-order-cancel';cancel.textContent='×';tag.append(label,cancel);el.append(line,tag);bindChartOrderPointer(m,el)
  }
  const [line,tag]=el.children,[label,cancel]=tag.children,off=y<0||y>bounds.height
  el.order=o;el.dataset.status=status
  const editable=status==='ready'&&!previewAddr&&!!sessionAddress&&accountFeed.master===sessionAddress.toLowerCase()
  el.dataset.editable=String(editable);label.disabled=cancel.disabled=!editable
  cancel.hidden=!editable;cancel.title=uiText('撤单');cancel.setAttribute('aria-label',uiText('撤单')+' · '+o.coin+' #'+o.oid)
  el.style.setProperty('--order-color',o.side==='B'?colors.up:colors.down)
  line.hidden=off;line.style.top=y+'px';tag.style.top=tops[j]+'px'
  const badge=m.positionBadge?.isConnected?m.positionBadge.getBoundingClientRect():null
  const blocked=badge&&badge.width>0&&bounds.top+tops[j]<badge.bottom&&bounds.top+tops[j]+h>badge.top
  tag.style.right=blocked&&badge.left-bounds.left>80?Math.max(5,bounds.right-badge.left+4)+'px':'5px'
  tag.style.maxWidth=blocked&&badge.left-bounds.left>80?Math.max(70,badge.left-bounds.left-10)+'px':'calc(100% - 10px)'
  const text=chartOrderText(o,o.price,off?(y<0?'↑ ':'↓ '):'',status),who=walletFillAccount(o)
  const ownerLabel=o.name===null?uiText('主账户'):o.name||o.account.slice(-4)
  setText(label,text+(accounts.length>1?' · '+ownerLabel:''))
  label.title=text+' · '+who+' · #'+o.oid;label.setAttribute('aria-label',uiText('编辑')+' · '+label.title)
  next.push(el)
 }
 if(next.length!==layer.children.length||next.some((e,j)=>e!==layer.children[j]))layer.replaceChildren(...next)
}
function bindChartOrderPointer(m,el){
 const [line,tag]=el.children,[label,cancel]=tag.children
 const enabled=()=>el.dataset.editable==='true'&&!previewAddr&&!!sessionAddress&&accountFeed.master===sessionAddress.toLowerCase()&&!accountHub.busy
 function action(kind,order,draft=null,owner=sessionAddress){
  const i=charts.indexOf(m)
  if(!enabled()||owner!==sessionAddress||i<0||state.panes[i]?.coin!==order.coin)return
  const a=accountFeed.accounts().find(x=>x.address===order.account)
  const live=a?.orders.find(x=>chartOrderKey(x)===chartOrderKey(order))
  if(!live||a.provisional||!a.ordersAt||a.ordersError||a.ordersIncomplete?.includes(order.dex)||live.price!==order.price||live.size!==order.size||live.reduceOnly!==order.reduceOnly)return
  selectPane(i)
  void accountHub.prepare(kind,live,{quick:true,limitDraft:draft})
 }
 for(const target of [line,label]){
  target.addEventListener('pointerdown',e=>{
   if(!enabled()||e.button!==0||!e.isPrimary||m.limitOrderDrag)return
   e.preventDefault();e.stopPropagation();target.setPointerCapture(e.pointerId)
   const rect=m.limitOrderLayer.getBoundingClientRect(),lineY=parseFloat(line.style.top)
   const offset=Number.isFinite(lineY)&&lineY>=0&&lineY<=rect.height?e.clientY-rect.top-lineY:0
   m.limitOrderDrag={target,id:e.pointerId,start:e.clientY,offset,order:{...el.order},owner:sessionAddress,moved:false,price:null}
  })
  target.addEventListener('pointermove',e=>{
   const d=m.limitOrderDrag;if(d?.target!==target||d.id!==e.pointerId)return
   e.preventDefault();e.stopPropagation()
   if(!d.moved&&Math.abs(e.clientY-d.start)<5)return
   d.moved=true
   const rect=m.limitOrderLayer.getBoundingClientRect(),y=Math.max(0,Math.min(rect.height,e.clientY-rect.top-d.offset))
   const px=m.chart.convertFromPixel([{x:0,y}],{paneId:'candle_pane'})?.[0]?.value
   if(!(Number.isFinite(px)&&px>0)){d.price=null;return}
   d.price=px;line.hidden=false;line.style.top=y+'px';tag.style.top=Math.max(0,Math.min(rect.height-tag.offsetHeight,y-tag.offsetHeight/2))+'px'
   setText(label,chartOrderText(d.order,Number(px.toPrecision(8))))
  })
  const finish=(e,canceled=false)=>{
   const d=m.limitOrderDrag;if(d?.target!==target||d.id!==e.pointerId)return
   e.stopPropagation();m.limitOrderDrag=null;paintChartLimitOrders(m)
   if(!canceled&&(!d.moved||d.price!==null))action('modify',d.order,d.moved?d.price:null,d.owner)
  }
  target.addEventListener('pointerup',e=>finish(e))
  target.addEventListener('pointercancel',e=>finish(e,true))
  target.addEventListener('lostpointercapture',e=>finish(e,true))
  target.addEventListener('click',e=>{e.stopPropagation();if(e.detail===0&&target===label&&enabled())action('modify',el.order)})
 }
 cancel.addEventListener('pointerdown',e=>e.stopPropagation())
 cancel.addEventListener('click',e=>{e.stopPropagation();if(enabled())action('cancel',el.order)})
}
// Keep empty space right of the last candle so the tag never covers it; restore when the position closes.
function reservePositionOffset(m,width){
 const ch=m.chart;if(typeof ch.setOffsetRightDistance!=='function')return
 if(m.baseOffsetRight===undefined)m.baseOffsetRight=ch.getOffsetRightDistance?.()??80
 const want=Math.max(m.baseOffsetRight,Math.ceil(width/10)*10)
 if(m.offsetRightSet!==want){m.offsetRightSet=want;ch.setOffsetRightDistance(want)}
}
function restorePositionOffset(m){
 if(m.baseOffsetRight===undefined||m.offsetRightSet===undefined)return
 m.chart.setOffsetRightDistance?.(m.baseOffsetRight);m.offsetRightSet=undefined;m.lastPnl=undefined
}
function leaderChartLabel(zh,en){return uiText(zh)}
function leaderPositionText(p){
 const labels={pending:['同步中','Syncing'],disconnected:['未连接钱包','Wallet not connected'],flat:['无持仓','Flat'],mixed:['多空并存','Mixed'],long:['多','Long'],short:['空','Short']}
 const label=leaderChartLabel(...labels[p.state])
 if(!['long','short','mixed'].includes(p.state))return label
 const quantity=p.positions.reduce((n,x)=>n+Math.abs(x.size),0)
 // Gross notional over equity, i.e. effective exposure; not a return.
 return label+' '+positionAmount.format(quantity)+(p.ratio===null?'':' · '+leaderChartLabel('仓位占权益 ','Exposure ')+Math.round(p.ratio)+'%')
}
function trackLeaderClosures(){
 if(!leaderChart?.accounts.active||!completePositions(leaderChart.accounts.status())||leaderChart.accounts.accounts().some(a=>a.provisional))return
 const next=new Map(leaderChart.accounts.positions().map(p=>[p.coin,true]))
 for(const coin of leaderPriorPositions.keys())if(!next.has(coin))leaderClosedMarkets.add(coin)
 for(const coin of next.keys())leaderClosedMarkets.delete(coin)
 leaderPriorPositions=next
}
function leaderQuote(coin){
 const q=quotes.get(coin)
 if(q?.value>0&&Date.now()-q.receivedAt<30000)return q.value
 const p=leaderChart?.accounts.positions(coin)[0],a=leaderChart?.accounts.accounts().find(x=>x.address===p?.account)
 return a?.positionAt&&Date.now()-a.positionAt<=30000&&p?.positionValue>0&&p.size?Math.abs(p.positionValue/p.size):null
}
function leaderFollowDraft(draft){
 if(!leaderChart?.accounts.active||!positionResearch||!isPerpTradeCoin(draft?.coin)||!['position','order','fill','close','protection'].includes(draft?.kind))return null
 const next={...draft,wallet:positionResearch.address}
 if(['order','protection'].includes(next.kind)){
  const o=next.order,a=leaderChart.accounts.accounts().find(a=>a.address===o?.account)
  if(!a||a.provisional||!a.ordersAt||a.ordersError||a.ordersIncomplete?.includes(o.dex))return null
  const live=a.orders.find(x=>x.oid===o.oid&&x.coin===next.coin&&x.dex===o.dex)
  if(!live)return null
  next.order=live
 }
 if(next.kind==='close'&&!leaderClosedMarkets.has(next.coin))return null
 return next
}
function followHandoffURL(draft){
 if(!positionResearch||!draft)return null
 if(trackingOpening&&draft.kind==='fill'&&draft.fill?.time===trackingOpening.time)return location.origin+buildWalletOpeningLink(trackingOpening)
 return buildLeaderFollowLink({wallet:positionResearch.address,coins:state.panes.slice(0,state.layout).map(p=>p.coin),coin:draft.coin,kind:draft.kind,source:draft.order?.account??draft.fill?.account,oid:draft.order?.oid,time:draft.fill?.time,tid:draft.fill?.key?.split(':').at(-1),base:location.origin+'/'})
}
async function restoreTrackingReference(){
 const ref=trackingReference
 if(!ref||trackingReferenceBusy||!leaderChart?.accounts.active||!completePositions(leaderChart.accounts.status()))return
 if(leaderChart.accounts.master!==ref.wallet)return
 trackingReferenceBusy=true
 try{
  let draft={kind:ref.kind,coin:ref.coin,wallet:ref.wallet}
  if(ref.kind!=='position'){
   const a=leaderChart.accounts.accounts().find(x=>x.address===ref.source&&!x.provisional)
   if(!a)return
   if(ref.kind==='fill'){
    const rows=await api({type:'userFillsByTime',user:a.address,startTime:ref.time-1,endTime:ref.time+1,aggregateByTime:false},true)
    const f=rows?.map?.(x=>normalizeWalletFill(a,x)).find(f=>f?.coin===ref.coin&&f.time===ref.time&&f.key===ref.source+':'+ref.tid)
    if(!f||!followFillButton(f)){trackingReference=null;return}
    draft.fill=f
   }else{
    if(!a.ordersAt||a.ordersError)return
    const order=a.orders.find(o=>o.coin===ref.coin&&o.oid===ref.oid)
    if(!order){trackingReference=null;return}
    draft.order=order
   }
  }
  trackingReference=null
  openFollow(draft)
 }catch(e){trackingReference=null;notice(String(e.message),true)}finally{trackingReferenceBusy=false}
}
function connectLeaderFollow(draft){
 leaderFollowPending=draft
 const search=positionResearch?('?'+new URLSearchParams({research_wallet:positionResearch.address,research_positions:positionResearch.coins.join(',')})):location.search
 try{sessionStorage.setItem(followResumeKey,JSON.stringify({at:Date.now(),search:location.search||search,draft}))}catch{}
 $('connect')?.click()
}
function resumeLeaderFollow(){
 if(!leaderFollowPending||!sessionAddress||!leaderChart?.accounts.active||$('connection-dialog')?.open)return
 const draft=leaderFollowPending;leaderFollowPending=null
 try{sessionStorage.removeItem(followResumeKey)}catch{}
 openFollow(draft)
}
function openFollow(raw){
 const draft=leaderFollowDraft(raw)
 if(!draft){notice(leaderChartLabel('领头订单或仓位状态已变化，请重新选择。','Leader state changed. Select again.'),true);return}
 const i=state.panes.findIndex(p=>p.coin===draft.coin)
 if(i>=0){selectPane(i);if(mobileWorkspace()&&focusedPane!==null&&focusedPane!==i){focusedPane=i;applyGrid()}}
 openLeaderFollow({draft,leaderFeed:leaderChart.accounts,ownFeed:accountFeed,mark:leaderQuote,positionProtection,lang:siteLocale,connect:connectLeaderFollow,notify:notice,prepare:prepareLeaderFollow,capacity:(address,coin)=>accountHub.capacity(address,coin,quickTrade?.context(coin)?.slippage??.01,'capacity'),readBook:coin=>api({type:'l2Book',coin}),adjustLeverage:(address,coin,notional,preset)=>accountHub.editLeverage(address,coin,quickTrade?.context(coin)?.slippage??.01,notional,preset),watchWallet:watchLeaderWallet,track:event=>{recordGrowth(event,personalConnection?.identity);if(event==='follow_submit')markFollowSubmitted(localStorage)}})
}
// Follow a research wallet's future openings instead of chasing a moved position.
async function watchLeaderWallet(address){
 const owner=personalConnection?.identity
 if(!owner?.binding){rememberPendingFollow(address);location.href=loginURL(location.pathname+location.search+location.hash);throw Object.assign(new Error(),{code:'sign_in_required'})}
 const current=await migrationAPI('wallet-follows',owner),linked=!!current?.telegram?.linked,existing=current?.wallets?.find(w=>w.address===address)
 await migrationAPI('wallet-follows',owner,{address,follow:true,weekly:!!existing?.weekly,site:true,...(linked?{openings:true}:{})})
 return {telegramLinked:linked}
}
async function prepareLeaderFollow(draft,plan,snapshot,collect=false,reviewHost=null){
 const owner=sessionAddress,address=snapshot.mine.a.address
 const fail=()=>{throw Error(leaderChartLabel('仓位、挂单或领头参考已变化，请重新预览。','Position, orders or leader reference changed. Review again.'))}
 const guard=async()=>{
  if(!owner||sessionAddress!==owner||accountFeed.master!==owner||pageSleeping()||!leaderChart||!leaderFollowDraft(draft))fail()
  const current=followAccount(accountFeed,address,draft.coin)
  if(current.size!==snapshot.mine.size||current.orders.length)fail()
  const leader=trackingPosition(leaderChart.accounts,draft.coin)
  if(draft.kind==='position'&&(leader.state!==snapshot.leader.state||JSON.stringify(leader.positions.map(p=>[p.account,p.size,p.entryPx]))!==JSON.stringify(snapshot.leader.positions.map(p=>[p.account,p.size,p.entryPx]))))fail()
  const dex=perpDexOf(draft.coin),params=dex?{dex}:{}
  const [fresh,orders]=await Promise.all([api({type:'clearinghouseState',user:address,...params},true,true),api({type:'frontendOpenOrders',user:address,...params},true,true)])
  if(!Array.isArray(fresh?.assetPositions)||!Array.isArray(orders))fail()
  const size=Number(fresh.assetPositions.find(x=>x.position?.coin===draft.coin)?.position?.szi??0)
  if(size!==snapshot.mine.size||orders.some(o=>o.coin===draft.coin&&!o.isTrigger))fail()
  if(['order','protection'].includes(draft.kind)){
   const raw=await api({type:'frontendOpenOrders',user:draft.order.account,...params},true,true)
   const o=raw?.find?.(o=>o.oid===draft.order.oid&&o.coin===draft.coin)
   if(!o||o.side!==draft.order.side||Number(o.sz)!==draft.order.size||o.reduceOnly!==draft.order.reduceOnly||(draft.kind==='protection'?Number(o.triggerPx)!==draft.order.triggerPx:Number(o.limitPx)!==draft.order.price))fail()
  }
  if(draft.kind==='fill'){
   const f=draft.fill,a=leaderChart.accounts.accounts().find(x=>x.address===f?.account&&!x.provisional)
   if(!a||!Number.isSafeInteger(f.time))fail()
   const raw=await api({type:'userFillsByTime',user:a.address,startTime:f.time-1,endTime:f.time+1,aggregateByTime:false},true)
   const matches=raw?.map?.(x=>normalizeWalletFill(a,x)).filter(x=>x?.coin===draft.coin&&x.time===f.time&&x.dir===f.dir&&x.side===f.side&&x.price===f.price)??[]
   const exact=f.key?matches.some(x=>(f.key.includes(':research:')||x.key===f.key)&&x.size===f.size):matches.length&&Math.abs(matches.reduce((n,x)=>n+x.size,0)-f.size)<1e-10
   if(!exact)fail()
  }
  if(draft.kind==='position'){
   for(const p of snapshot.leader.positions){
    const raw=await api({type:'clearinghouseState',user:p.account,...params},true,true)
    const live=raw?.assetPositions?.find(x=>x.position?.coin===draft.coin)?.position
    if(!live||Number(live.szi)!==p.size||Number(live.entryPx)!==p.entryPx)fail()
   }
  }
  if(draft.kind==='close'){
   if(leader.state!=='flat')fail()
   for(const a of leaderChart.accounts.accounts()){
    const raw=await api({type:'clearinghouseState',user:a.address,...params},true,true)
    if(!Array.isArray(raw?.assetPositions)||raw.assetPositions.some(x=>x.position?.coin===draft.coin&&Number(x.position.szi)!==0))fail()
   }
  }
 }
 try{
  await guard()
  const opts={openingReview:true,collect,reviewHost,followGuard:guard,followWallet:draft.wallet,onNotice:(msg,error)=>{if(error&&reviewHost)reviewHost.onError(msg);else notice(msg,error)}}
  if(plan.action==='tpsl')return await accountHub.prepare('tpsl',snapshot.mine.p,{...opts,triggerDraft:plan.trigger})
  if(plan.action==='close')return await accountHub.prepare('close',{...snapshot.mine.p,orderMode:plan.mode,limitPrice:plan.price},{...opts,fraction:plan.fraction})
  if(plan.action==='open')return await accountHub.prepare('open',{account:snapshot.mine.a,coin:draft.coin,side:plan.side,followSize:Math.abs(plan.delta),notional:Math.abs(plan.delta)*(plan.price??snapshot.quote),orderMode:plan.mode,limitPrice:plan.price,slippage:quickTrade?.context(draft.coin)?.slippage??.01,tp:null,sl:plan.mode==='market'&&Number.isFinite(plan.sl)?plan.sl:null,followStopLoss:snapshot.cfg.stopLoss,maxNotional:snapshot.cfg.maxNotional,maxLeverage:snapshot.cfg.maxLeverage},opts)
 }catch(e){if(reviewHost)reviewHost.onError(String(e.message));else notice(String(e.message),true)}
 return false
}
function paintLeaderChart(m){
 const i=charts.indexOf(m),pane=state.panes[i],ch=m.chart
 if(!leaderChart||(!positionResearch&&!personalLeaderMarkets.has(pane?.coin))||previewAddr){m.leaderStrip?.remove();m.leaderLayer?.remove();m.researchFillHint?.remove();m.leaderFillsAccess?.remove();return}
 if(!pane||ch.observed||m.replay||m.imported||!isPerpTradeCoin(pane.coin)){m.leaderStrip?.remove();m.leaderLayer?.remove();m.researchFillHint?.remove();m.leaderFillsAccess?.remove();return}
 const leader=trackingPosition(leaderChart.accounts,pane.coin),mine=trackingPosition(previewAddr?null:accountFeed,pane.coin)
 const relation=trackingRelation(leader,mine),labels={pending:['待同步','Pending'],mixed:['多空并存','Mixed'],flat:['双方无仓','Both flat'],ownOnly:['仅我持仓','Only mine'],unfollowed:['未跟','Not following'],same:['同向','Same side'],opposite:['反向','Opposite']}
 let strip=m.leaderStrip
 if(!strip){strip=document.createElement('div');strip.className='leader-compare-strip';strip.append(...Array.from({length:3},()=>document.createElement('span')));const b=document.createElement('button');b.type='button';b.className='leader-follow-button';strip.append(b);m.leaderStrip=strip}
 setText(strip.children[0],leaderChartLabel('领头','Leader')+' · '+leaderPositionText(leader)+(leader.positions.length===1?' · '+leaderChartLabel('成本','Entry')+' '+positionAmount.format(leader.positions[0].entryPx):''))
 strip.children[1].hidden=!accountFeed.active;setText(strip.children[1],leaderChartLabel('我','Me')+' · '+(walletAmountsHidden?'••••':leaderPositionText(mine)))
 const closed=leaderClosedMarkets.has(pane.coin)&&leader.state==='flat'&&['long','short'].includes(mine.state)
 strip.children[2].hidden=!accountFeed.active;setText(strip.children[2],closed?leaderChartLabel('领头已平仓','Leader closed'):leaderChartLabel(...labels[relation]));strip.dataset.relation=closed?'closed':relation
 const b=strip.children[3];b.hidden=!positionResearch||!closed&&!['long','short'].includes(leader.state);b.textContent=closed?leaderChartLabel('同步平仓','Close with leader'):leaderChartLabel('跟单交易','Follow trade')
 b.onclick=()=>openFollow({kind:closed?'close':'position',coin:pane.coin})
 // Watching future openings is the recommended way to follow; keep it one click away on the chart.
 let w=strip.querySelector('.leader-watch-button')
 if(!w){w=document.createElement('button');w.type='button';w.className='leader-watch-button';strip.append(w)}
 w.hidden=!positionResearch;w.textContent=leaderChartLabel('关注新开仓','Watch openings')
 w.onclick=async()=>{w.disabled=true;try{recordGrowth('follow_watch_strip',personalConnection?.identity);const r=await watchLeaderWallet(positionResearch.address);notice(r.telegramLinked?leaderChartLabel('已关注，新开仓时通过站内通知及 Telegram 提醒。','Watching; new openings appear in-app and on Telegram.'):leaderChartLabel('已关注。新开仓将显示在站内钱包提醒中。','Watching. New openings will appear in wallet alerts.'))}catch(e){if(e.code!=='sign_in_required')notice(leaderChartLabel('关注失败，请稍后重试。','Could not watch this wallet.'),true)}finally{w.disabled=false}}
 if(relation==='same'&&leader.ratio!==null&&mine.ratio!==null){const d=mine.ratio-leader.ratio;setText(strip.children[2],leaderChartLabel('同向','Same side')+' · '+(Math.abs(d)<.01?leaderChartLabel('比例接近','Ratio close'):d<0?leaderChartLabel('比例不足','Below ratio'):leaderChartLabel('比例较高','Above ratio')))}
 strip.children[0].dataset.compactPosition=leaderChartLabel('领头','Leader')+' · '+(['long','short'].includes(leader.state)?uiText(leader.state==='long'?'多':'空')+(leader.positions.length===1?' '+positionAmount.format(leader.positions[0].entryPx):''):leaderPositionText(leader))
 strip.children[0].title=leader.equityAt?leaderChartLabel('权益快照','Equity snapshot')+' '+new Date(leader.equityAt).toLocaleString():''
 strip.children[1].title=!walletAmountsHidden&&mine.equityAt?leaderChartLabel('权益快照','Equity snapshot')+' '+new Date(mine.equityAt).toLocaleString():''
 if(!strip.isConnected)m.comparisonLegend.before(strip)
 const plot=ch.getDom('candle_pane','main'),rows=ch.getDataList()
 if(!plot||!rows.length){m.leaderLayer?.remove();return}
 const r=plot.getBoundingClientRect(),outer=m.canvas.getBoundingClientRect()
 if(!r.width||!r.height)return
 let layer=m.leaderLayer
 if(!layer){layer=document.createElement('div');layer.className='leader-chart-layer';layer.setAttribute('aria-label',leaderChartLabel('领头钱包图层','Leader wallet layer'));m.leaderLayer=layer}
 if(!layer.isConnected)m.canvas.append(layer)
 layer.dataset.shareCoin=pane.coin
 Object.assign(layer.style,{left:r.left-outer.left+'px',top:r.top-outer.top+'px',width:r.width+'px',height:r.height+'px'})
 const items=[],previous=new Map([...layer.children].map(el=>[el.dataset.key,el])),lineKeys=new Map()
 const line=(price,label,draft=null)=>{
  if(!(price>0))return
  const y=ch.convertToPixel({value:price},{paneId:'candle_pane'})?.y
  if(!Number.isFinite(y)||y<0||y>r.height)return
  draft=positionResearch?draft:null
  const base=JSON.stringify(['line',pane.coin,price,label,draft?.kind??'',draft?.order?.oid??'']),n=lineKeys.get(base)??0;lineKeys.set(base,n+1)
  const key=base+':'+n,el=previous.get(key)??document.createElement('div');el.dataset.key=key;el.className='leader-chart-line';el.style.top=y+'px'
  let tag=el.firstElementChild
  if(!tag){tag=document.createElement(draft?'button':'span');el.append(tag)}
  setText(tag,leaderChartLabel('领头','Leader')+' · '+label+' '+positionAmount.format(price));if(draft){tag.type='button';tag.title=leaderChartLabel('点击跟单','Click to follow');tag.onclick=e=>{e.stopPropagation();openFollow(draft)}}items.push(el)
 }
 for(const p of leader.state==='pending'?[]:leader.positions)line(p.entryPx,uiText(p.size>0?'多':'空')+' · '+uiText('均价'),{kind:'position',coin:pane.coin})
 for(const a of leaderChart.accounts.accounts()){
  if(a.provisional||!a.ordersAt||a.ordersError)continue
  for(const o of a.orders.filter(o=>o.coin===pane.coin&&!a.ordersIncomplete?.includes(o.dex))){
   if(o.trigger)line(o.triggerPx,o.orderType,o.positionTpsl&&['Take Profit Market','Stop Market'].includes(o.orderType)?{kind:'protection',coin:pane.coin,order:o}:null)
   else if(o.orderType==='Limit')line(o.price,uiText(o.side==='B'?'买':'卖')+' · '+uiText('限价单'),{kind:'order',coin:pane.coin,order:o})
  }
 }
 const fills=withProfileFillEvidence(leaderChart.fills.fills(pane.coin),researchFillEvidence.filter(f=>f.account===leaderChart.accounts.master&&f.coin===pane.coin))
 let groups=groupWalletFills(rows,m.interval,pane.coin,fills,ch.getVisibleRange())
 if(positionResearch&&!m.researchFillAligned&&fills.length){
  const loaded=groupWalletFills(rows,m.interval,pane.coin,fills)
  // Keep the chart on the latest bar (current price); the leader's last fill is one click away.
  if(loaded.length){m.researchFillAligned=true;m.researchFillLast=loaded.at(-1).index}
 }
 let hint=m.researchFillHint
 if(!hint){hint=document.createElement('div');hint.className='research-fill-hint';m.researchFillHint=hint}if(!hint.isConnected)m.marketStats.after(hint)
 const fs=leaderChart.fills.status()
 setText(hint,leaderChartLabel('领头','Leader')+' · '+leaderChartLabel('成交','Fills')+' · '+(fills.length?String(fills.length)+(groups.length?' · '+groups.reduce((n,g)=>n+g.fills.length,0)+leaderChartLabel(' 笔可见',' visible'):leaderChartLabel(' · 当前范围无成交',' · none in viewport')):!fs.ready||fs.discoveryPending?leaderChartLabel('同步中','Syncing'):leaderChartLabel('已加载历史中暂无成交','No fills in loaded history'))+(fs.partial?leaderChartLabel(' · 历史受限',' · history limited'):''))
 const jump=!groups.length&&Number.isInteger(m.researchFillLast)
 if(jump)setText(hint,hint.textContent+' · '+leaderChartLabel('跳到领头最近成交 →','Jump to latest leader fill →'))
 hint.classList.toggle('research-fill-jump',jump);hint.onclick=jump?()=>{ch.scrollToDataIndex(m.researchFillLast);paintLeaderChart(m)}:null
 hint.title=hint.textContent
 // A phone user must also be able to inspect fills whose chart markers overlap.
 if(mobileWorkspace()&&positionResearch&&groups.length){
  let access=m.leaderFillsAccess
  if(!access){access=document.createElement('button');access.type='button';access.className='leader-fills-access';m.leaderFillsAccess=access}
  setText(access,leaderChartLabel('查看当前图中成交','View fills on this chart')+' · '+groups.reduce((n,g)=>n+g.fills.length,0))
  access.onclick=()=>openLeaderVisibleFills(m,groups)
  if(!access.isConnected)hint.after(access)
 }else m.leaderFillsAccess?.remove()
 for(const g of groups){
  const row=rows[g.index],point=ch.convertToPixel({dataIndex:g.index,value:g.side==='B'?row.low:row.high},{paneId:'candle_pane'})
  if(!Number.isFinite(point.x)||!Number.isFinite(point.y)||point.x<0||point.x>r.width)continue
  const key=JSON.stringify(['fill',pane.coin,row.timestamp,g.side]),b=previous.get(key)??document.createElement('button');b.dataset.key=key;b.type='button';b.className='wallet-fill-marker leader-fill-marker';b.dataset.side=g.side;b.dataset.shareValue=String(g.fills.reduce((n,f)=>n+f.price*f.size,0));const dirs=[...new Set(g.fills.map(f=>f.dir))]
  const direction=dirs.length===1?({'Open Long':['开/加多','Open/add long'],'Open Short':['开/加空','Open/add short'],'Close Long':['减/平多','Reduce/close long'],'Close Short':['减/平空','Reduce/close short'],'Long > Short':['多转空','Long to short'],'Short > Long':['空转多','Short to long']}[dirs[0]]):null
  b.textContent='L '+(direction?leaderChartLabel(...direction):leaderChartLabel(g.side==='B'?'买':'卖',g.side==='B'?'Buy':'Sell'))+(g.fills.length>1?' '+g.fills.length:'')
  b.style.left=Math.max(18,Math.min(r.width-18,point.x))+'px';b.style.top=Math.max(13,Math.min(r.height-13,point.y+(g.side==='B'?35:-35)))+'px'
  b.title=leaderChartLabel('领头钱包成交','Leader wallet fill')+' · '+(direction?leaderChartLabel(...direction):dirs.join(' / '))+' · '+g.fills.length
  b.onclick=e=>{e.stopPropagation();selectPane(i);openWalletFillDetails(m,g,leaderChart.fills)};items.push(b)
 }
 // Preserve hit targets across realtime paints; remove only obsolete nodes and move only out-of-order nodes.
 const keep=new Set(items)
 for(const el of [...layer.children])if(!keep.has(el))el.remove()
 for(let k=0;k<items.length;k++)if(layer.children[k]!==items[k])layer.insertBefore(items[k],layer.children[k]??null)
}
function paintWalletMarkers(m){
 const at=charts.indexOf(m),p=state.panes[at],ch=m.chart
 if(at<0||ch.observed||!walletFillFeed.active){m.walletMarkers?.replaceChildren();return}
 const plot=ch.getDom('candle_pane','main'),rows=ch.getDataList()
 if(!plot||!rows.length){m.walletMarkers?.replaceChildren();return}
 const r=plot.getBoundingClientRect(),outer=m.canvas.getBoundingClientRect(),range=ch.getVisibleRange()
 if(!r.width||!r.height)return
 let layer=m.walletMarkers
 if(!layer){layer=document.createElement('div');layer.className='wallet-fill-layer';layer.setAttribute('aria-label',uiText('钱包成交'));m.canvas.append(layer);m.walletMarkers=layer}
 layer.dataset.shareCoin=p.coin
 Object.assign(layer.style,{left:r.left-outer.left+'px',top:r.top-outer.top+'px',width:r.width+'px',height:r.height+'px'})
 const fills=walletFillFeed.fills(p.coin),evidence=previewAddr?researchFillEvidence.filter(f=>f.account===previewAddr&&f.coin===p.coin):[]
 const observedFills=withProfileFillEvidence(fills,evidence)
 const selected=historicalFill?.wallet===previewAddr?selectedHistoricalFill(observedFills,historicalFill):null
 let groups=groupWalletFills(rows,m.interval,p.coin,observedFills,range)
 const old=new Map([...layer.children].map(b=>[b.dataset.key,b])),next=[]
 const colors=effectiveColors(p.chart,palette(p.chart))
 for(const g of groups){
  const row=rows[g.index],point=ch.convertToPixel({dataIndex:g.index,value:g.side==='B'?row.low:row.high},{paneId:'candle_pane'})
  if(!Number.isFinite(point.x)||!Number.isFinite(point.y)||point.x<0||point.x>r.width)continue
  const key=row.timestamp+':'+g.side,b=old.get(key)??document.createElement('button')
  b.type='button';b.className='wallet-fill-marker';b.dataset.key=key;b.dataset.side=g.side
  b.toggleAttribute('data-selected-fill',!!selected&&g.fills.includes(selected))
  b.dataset.count=String(g.fills.length);b.dataset.shareValue=String(g.fills.reduce((n,f)=>n+f.price*f.size,0));b.textContent=(g.side==='B'?'B':'S')+(g.fills.length>1?g.fills.length:'')
  const who=[...new Set(g.fills.map(walletFillAccount))].join(', ')
  b.title=uiText(g.side==='B'?'买入':'卖出')+' · '+g.fills.length+' · '+who;b.setAttribute('aria-label',b.title)
  b.style.left=Math.max(12,Math.min(r.width-12,point.x))+'px'
  b.style.top=Math.max(12,Math.min(r.height-12,point.y+(g.side==='B'?15:-15)))+'px'
  const fill=g.side==='B'?colors.up:colors.down
  b.style.background=fill
  b.style.color=contrast(fill,'#ffffff')>contrast(fill,'#14191e')?'#ffffff':'#14191e'
  b.onclick=e=>{e.stopPropagation();selectPane(at);openWalletFillDetails(m,g)}
  next.push(b)
 }
 if(next.length!==layer.children.length||next.some((b,i)=>layer.children[i]!==b))layer.replaceChildren(...next)
}


addEventListener('storage',e=>{if(e.key===migrationMarkerKey&&e.newValue!==appliedMigrationMarker)location.reload()})
function markExplicitWorkspace(){try{localStorage.setItem(explicitWorkspaceKey,'1')}catch{}}
function saveExplicitWorkspace(message=uiText('工作区已保存在此浏览器')){
 if(positionResearch){notice(uiText('跟踪工作区不会覆盖我的布局'));return}
 markExplicitWorkspace();notice(message)
 const owner=personalConnection?.identity
 if(owner?.binding)void saveAccountWorkspace(owner)
}
// Keep the active market and interval in the address bar (/?symbol=HYPE&interval=4h) so a
// chart can be bookmarked or shared like a TradingView link. Only on the plain chart
// route: deep links, wallet tracking and other query-driven views keep their own URL.
function chartUrlOwned(search=location.search){return location.pathname==='/'&&[...new URLSearchParams(search).keys()].every(k=>k==='symbol'||k==='interval')}
function syncChartUrl(){
 try{
  // Wait until a link in the address bar has been applied, or startup saves would replace it.
  if(!chartUrlReady)return
  const pane=state.panes?.[active];if(!pane?.coin||!pane.period||!chartUrlOwned())return
  const q=new URLSearchParams({symbol:pane.coin,interval:pane.period}),next='/?'+q+location.hash
  if(location.pathname+location.search+location.hash!==next)history.replaceState(history.state,'',next)
 }catch{}
}
function readChartUrl(search){
 const q=new URLSearchParams(search);if(q.get('nav')==='trade')q.delete('nav');if(!q.has('symbol')||!chartUrlOwned('?'+q))return null
 const link=parseDeepLink('?'+new URLSearchParams({coin:q.get('symbol')??'',...(q.has('interval')?{period:q.get('interval')}:{})}))
 return link?.coin?{...link,silent:true}:null
}
function persist() {
  if(positionResearch)return true
  syncChartUrl()
  try { if(localStorage.getItem(migrationMarkerKey)!==appliedMigrationMarker){location.reload();return false}localStorage.setItem(workspaceKey, JSON.stringify(state));if(walletLayoutOwner)writeWalletLayout(localStorage,walletLayoutOwner,state);return true } catch {
    notice(uiText('无法保存到此浏览器'), true);return false
  }
}

// In the compact desktop toolbar the status is a coloured dot (full text in the tooltip);
// a new message is shown in full for a few seconds instead of being cut to "C…".
let noticeTimer=0
function notice(message, error = false) {
  const el=$('status')
  if(el.textContent!==message){el.classList.add('fresh');clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>el.classList.remove('fresh'),error?10000:5000)}
  el.textContent = message;el.title=message
  el.classList.toggle('error', error)
}

async function api(body, bypass=false,priority=false,chartHistory=false,consumerSignal=null) {
  if(pageSleeping())throw new DOMException("Workspace sleeping","AbortError")
  if(isFinancial(body?.req?.coin??body?.coin))throw Error('Read-only financial reference cannot use Hyperliquid API');
  if(isBinance(body?.req?.coin??body?.coin))throw Error('Binance is read-only and cannot use Hyperliquid API')
  const weekly=body?.type==='candleSnapshot'&&body.req?.interval==='1w'
  if(weekly)body={...body,req:hyperliquidCandleRequest(body.req)}
  const candleRead=body.type==='candleSnapshot'&&priority!==true
  const capacityRead=body.type==='activeAssetData'&&priority!==true
  const metadataRead=body.type==='meta'&&!bypass&&priority!==true
  const tradeSeedRead=body.type==='recentTrades'&&priority!==true
  const fullWindowRead=candleRead||metadataRead||capacityRead||tradeSeedRead
  const response = await marketFetch(API, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body), signal: fullWindowRead?AbortSignal.any([chartHistoryController.signal,AbortSignal.timeout(CHART_HISTORY_TIMEOUT_MS),...(consumerSignal?[consumerSignal]:[])]):AbortSignal.timeout(15_000),
  },fetch,{bypass,priority:body.type==='candleSnapshot'&&!priority?'history':priority,chartHistory,waitForBudget:fullWindowRead,waitForRefund:priority!==true,module:body.type==='candleSnapshot'?'chart-history':undefined})
  if (!response.ok) {const e=new Error(`HTTP ${response.status}`);e.status=response.status;e.retryAfter=response.headers.get('Retry-After');e.rateLimitSource=response.headers.get('X-Charts-Rate-Limit');throw e}
  let raw=await response.json()
  if(weekly&&Array.isArray(raw)){rememberWeekDays(raw);raw=hyperliquidWeeksFromDays(raw)}
  if(raw&&typeof raw==='object')Object.defineProperty(raw,'sourceObservedAt',{value:sourceObservedAt(response),enumerable:false})
  return raw
}

// Daily candles of each Hyperliquid coin's latest week, used to update the
// forming Monday-anchored weekly candle from the daily WebSocket stream.
const weekDays=new Map(),weekDayLoads=new Set()
function rememberWeekDays(raw){
 const daily=raw.filter(d=>d?.i==='1d'&&Number.isSafeInteger(Number(d.t)));if(!daily.length)return
 const coin=daily[0].s,week=Math.max(...daily.map(d=>mondayWeekStart(Number(d.t)))),prior=weekDays.get(coin)
 if(prior&&prior.week>week)return
 const days=prior?.week===week?prior.days:new Map()
 for(const d of daily)if(mondayWeekStart(Number(d.t))===week)days.set(Number(d.t),d)
 weekDays.set(coin,{week,days})
}
function deriveWeeklyCandle(raw){
 if(isBinance(raw.s)||!getFeed({coin:raw.s,period:'1w'}))return
 const t=Number(raw.t);if(!Number.isSafeInteger(t))return
 const week=mondayWeekStart(t),prior=weekDays.get(raw.s)
 if(prior&&week<prior.week)return
 // Without this week's earlier days (closed-history archive loads stop at the
 // last closed week), load them once; the next daily update then applies.
 if((!prior||week>prior.week)&&t!==week){
  const key=raw.s+':'+week
  if(!weekDayLoads.has(key)){weekDayLoads.add(key);void api({type:'candleSnapshot',req:{coin:raw.s,interval:'1w',startTime:week,endTime:Date.now()}}).then(rows=>{const row=rows.find(r=>Number(r.t)===week);if(row)receiveCandle(row,true)}).catch(()=>{}).finally(()=>weekDayLoads.delete(key))}
  return
 }
 if(!prior||week>prior.week)weekDays.set(raw.s,{week,days:new Map()})
 const entry=weekDays.get(raw.s);entry.days.set(t,raw)
 receiveCandle(hyperliquidWeeksFromDays([...entry.days.values()])[0],true)
}
// Hyperliquid weekly panes subscribe to the daily stream (see hyperliquidCandleRequest).
const candleSubscription=spec=>spec.period==='1w'?[seriesKey({coin:spec.coin,period:'1d'}),{type:'candle',coin:spec.coin,interval:'1d'}]:[seriesKey(spec),{type:'candle',coin:spec.coin,interval:spec.period}]
let historyClient
async function closedHistory(spec,depth,now=Date.now(),priority=false){
 historyClient??=createHistoryClient({fetchPage:(s,a,b)=>isBinance(s.coin)?binance.request(s.coin,s.period,a,b):api({type:'candleSnapshot',req:{coin:s.coin,interval:s.period,startTime:a,endTime:b}},false,s.priority??false,true)})
 return historyClient.get({...spec,priority},depth,now)
}
function getFeed(spec) {
  return feeds.get(seriesKey(spec))
}

let marketSelectKey=''
function setSelect() {
  const select = $('symbol'),key=known.size+':'+marketCatalogRevision
  if(marketSelectKey!==key){
   select.replaceChildren(...[...known].sort().map(coin => new Option(`${marketDisplay(coin)} · ${marketVenue(coin)}`, coin)))
   marketSelectKey=key
  }
  select.value = state.panes[active].coin
  const b=$('symbol-search');if(b){setActionIcon(b,'search',marketDex(state.panes[active].coin)?state.panes[active].coin.split(':').slice(1).join(':'):marketDisplay(state.panes[active].coin));b.setAttribute('aria-label',uiText('搜索市场')+' · '+state.panes[active].coin);b.title=uiText('搜索市场')+' · '+trackingMarketDisplay(state.panes[active].coin)+' · Alt+S'}
}

function updateToolbar() {
  setSelect();updateWatchSelection()
  const reference=isFinancial(state.panes[active].coin),scalar=isScalarFinancial(state.panes[active].coin);
  for(const option of $('chart-type').options)option.disabled=scalar?option.value!=='line':reference&&(isObserved({type:option.value})||['volumecandles','heikin'].includes(option.value))
  $('layout').value = state.layout
  $('desktop-alerts').disabled=isBinance(state.panes[active].coin)||!!state.panes[active].customMinutes;
  $('sync-group').value=state.panes[active].syncGroup??'A'
  $('sync-menu').querySelector('summary').textContent=uiText('多图联动')+' · '+(state.panes[active].syncGroup==='none'?uiText('独立'):state.panes[active].syncGroup??'A')+' ⌄'
  const spec=state.panes[active].chart
  $('chart-type').value=spec.type
  const picker=$('chart-visual-picker')
  setActionIcon(picker,'chart',CSS.supports('appearance','base-select')?undefined:CHART_TYPES[spec.type])
  updateDirectionControl(spec)
  const observed=isObserved(spec),restricted=scalar||(spec.type==='heikin'&&(!spec.haIndicators||spec.haIndicators==='off'))||observed
  $('indicator').disabled=$('indicator-catalog').disabled=restricted
  $('settings').disabled=restricted&&!state.panes[active].indicators.length
  $('indicator').title=restricted?uiText('原指标配置保留；当前显示暂不叠加；研究和提醒继续使用原始K线'):''
  $('compare-market').disabled=observed||spec.type==='heikin'||state.panes[active].period==='1M'
  $('compare-market').title=uiText('添加比较币种');$('compare-market').setAttribute('aria-label',uiText('比较市场'))
  $('pine-workspace').disabled=observed||scalar
  $('observed-controls').hidden=!observed
  $('older-history').disabled=observed&&!candleProjection(spec)
  $('older-history').title=observed&&!candleProjection(spec)?uiText('事件图只使用实际观测成交；可载入已验证快照'):''
  for(const opt of $('draw-tool').options)opt.disabled=reference&&tradeDrawing(opt.value)||observed&&!!opt.value&&(!OBSERVED_DRAWINGS.has(opt.value)||candleProjection(spec)&&tradeDrawing(opt.value))
  for(const button of document.querySelectorAll('[data-draw]'))button.disabled=[...$('draw-tool').options].find(o=>o.value===button.dataset.draw)?.disabled??false
  $('observed-segments').disabled=false
  $('observed-history').disabled=candleProjection(spec)
  $('observed-history-import').disabled=candleProjection(spec)
  $('binance-aggregate-history').hidden=!isBinance(state.panes[active].coin)||!isObserved(spec)||candleProjection(spec)||spec.type==='tick'
  $('observed-evidence').textContent=candleProjection(spec)?uiText('蜡烛投影证据'):uiText('逐笔证据')
  updateReplayControls()
  for (const option of ['syncSymbol', 'syncPeriod', 'syncCursor', 'syncRange','syncDrawings']) {
    $(option).checked = syncEnabled(state,state.panes[active],option)
    $(option).disabled=state.panes[active].syncGroup==='none'
  }
  $('custom-period').disabled=reference;
  $('custom-period').textContent=state.panes[active].customMinutes?periodLabel(state.panes[active]):uiText('自定义周期');$('custom-period').title=uiText('自定义周期');$('custom-period').classList.toggle('has-custom',!!state.panes[active].customMinutes)
  for (const button of $('periods').children) {
    button.hidden=button.dataset.period==='1M'&&!reference;
    button.disabled=reference?!financialPeriod(state.panes[active].coin,button.dataset.period):!periods.includes(button.dataset.period);
    button.classList.toggle('active', !state.panes[active].customMinutes&&button.dataset.period === state.panes[active].period);button.setAttribute('aria-pressed',String(button.classList.contains('active')))
  }
  if(document.body.classList.contains('mobile-workspace')){
    const strip=document.querySelector('.period-tools'),selected=state.panes[active].customMinutes?$('custom-period'):$('periods').querySelector('.active')
    if(selected&&strip.dataset.activePeriod!==periodLabel(state.panes[active])){
      strip.dataset.activePeriod=periodLabel(state.panes[active])
      requestAnimationFrame(()=>{const a=selected.getBoundingClientRect(),b=strip.getBoundingClientRect();if(a.left<b.left)strip.scrollBy({left:a.left-b.left});else if(a.right>b.right)strip.scrollBy({left:a.right-b.right})})
    }
  }
}

function setText(node,text){if(node.textContent!==text)node.textContent=text}
let lastDetail=null
function setDetailLines(lines){
 const key=JSON.stringify(lines);if(lastDetail===key)return;lastDetail=key
 $('detail').replaceChildren(...lines.map(line=>{const n=document.createElement('span');n.textContent=line;return n}))
}
// Last received watchlist prices survive reloads so the price column is never blank
// while the socket and catalogue warm up; they are replaced by the first live quote.
const lastWatchQuotes=(()=>{try{const v=JSON.parse(localStorage.getItem('charts.watch.last.v1')||'{}');return new Map(Object.entries(v).filter(([,x])=>Number.isFinite(x?.[0])&&Date.now()-x[1]<86400000))}catch{return new Map()}})()
let lastWatchSave=0
function saveWatchQuotes(){lastWatchSave=0;try{localStorage.setItem('charts.watch.last.v1',JSON.stringify(Object.fromEntries([...lastWatchQuotes].filter(([c])=>state.watch.includes(c)))))}catch{}}
function rememberWatchQuote(coin,value){
 lastWatchQuotes.set(coin,[value,Date.now()])
 if(!lastWatchSave)lastWatchSave=setTimeout(saveWatchQuotes,3000)
}
addEventListener('pagehide',saveWatchQuotes)
function refreshWatchQuotes(){
  for(const [coin,value] of watchValues){
    const quote=quotes.get(coin);if(quote)rememberWatchQuote(coin,quote.value)
    // Before the first live quote, show the catalog snapshot mark so the price column
    // never sits on "…" next to an already-known 24h change.
    const snapshotEntry=marketEntry(coin),snapshot=Number.isFinite(snapshotEntry?.mark)?snapshotEntry.mark:Number.isFinite(Number(snapshotEntry?.midPx))&&snapshotEntry?.midPx!=null?Number(snapshotEntry.midPx):lastWatchQuotes.get(coin)?.[0]
    const text=quote?quote.value.toLocaleString(undefined,{maximumFractionDigits:12}):Number.isFinite(snapshot)&&snapshot>0?snapshot.toLocaleString(undefined,{maximumFractionDigits:12}):catalogState.loading?'…':'—'
    const direction=isBinance(coin)?(connected&&quote&&Date.now()-quote.receivedAt<15000?quote.direction:'flat'):socket?.readyState===1&&quote?.stream===socket?quote.direction:'flat'
    const changed=value.dataset.quoteText!==undefined&&value.dataset.quoteText!==text
    value.dataset.quoteText=text;setText(value,text+(direction==='up'?' ↑':direction==='down'?' ↓':''))
    const entry=marketEntry(coin),change=value.parentElement.querySelector('.watch-change'),percent=entry.change24h,delta=entry.changeAmount24h;value.dataset.loading=String(!quote&&!(snapshot>0)&&!!catalogState.loading)
    if(change){setText(change.children[0],!Number.isFinite(percent)&&catalogState.loading?'…':statPct(percent));setText(change.children[1],Number.isFinite(delta)?(delta>0?'+':'')+statNumber.format(delta):catalogState.loading?'…':'—');change.dataset.direction=percent>0?'up':percent<0?'down':'flat'}
    for(const cell of value.parentElement.querySelectorAll('.watch-optional')){const key=cell.dataset.metric,n=key==='volume'?entry.volume:key==='funding'?entry.funding:entry.openInterest;setText(cell,(key==='volume'?'VOL ':key==='funding'?'FR ':'OI ')+(Number.isFinite(n)?key==='funding'?statPct(n*100,4):statCompact.format(n):'—'))}
    if(value.dataset.direction!==direction)value.dataset.direction=direction
    if(changed&&direction!=='flat'&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
      value.getAnimations().forEach(a=>a.cancel())
      value.animate([{backgroundColor:'color-mix(in srgb,currentColor 20%,transparent)'},{backgroundColor:'transparent'}],{duration:450,easing:'ease-out'})
    }
    if(quote){
      const title=uiFormat`接收时间（浏览器 UTC） ${utc(quote.receivedAt)}`
      if(value.title!==title)value.title=title
    }else if(value.title)value.removeAttribute('title')
  }
  if(mobileWorkspace())scheduleMobileStats();else{quickTrade?.updatePrice();charts.forEach((_,i)=>updatePaneMarketStats(i))}
  $('quoteKind').title=state.watch.some(isBinance)?'Hyperliquid · '+uiText('中间价')+' / Binance · '+uiText('成交价'):socket?.readyState===1&&Date.now()-(wsLastData||wsOpenedAt)<15000?uiText('中间价 · 最新接收'):uiText('中间价 · 离线');setText($('quoteKind'),uiText('最新价'))
}
let mobileStatsFrame=0
function scheduleMobileStats(){
 if(mobileStatsFrame)return
 mobileStatsFrame=requestAnimationFrame(()=>{mobileStatsFrame=0;if(!pageSleeping()){quickTrade?.updatePrice();charts.forEach((_,i)=>updatePaneMarketStats(i))}})
}
const watchValues=new Map()
let watchView=(()=>{try{return normalizeWatchView(JSON.parse(localStorage.getItem('charts.watch.view.v1')||'{}'))}catch{return normalizeWatchView({})}})()
function saveWatchView(){try{localStorage.setItem('charts.watch.view.v1',JSON.stringify(watchView))}catch{}}
function mountWatchView(){
 if($('watch-view-options'))return
 const host=document.createElement('details');host.id='watch-view-options';host.className='watch-view-options';const title=document.createElement('summary');title.textContent=st('Optional columns');host.append(title)
 const select=document.createElement('select');select.setAttribute('aria-label',st('Watch order'))
 for(const [key,label] of [['default',st('Default')],['symbol',uiText('标的')],['change',assetT('24h change')],['volume',assetT('24h volume')],['funding',assetT('Funding rate')],['oi','OI']])select.add(new Option(label,key))
 select.value=watchView.sort;select.onchange=()=>{watchView.sort=select.value;saveWatchView();watchRender(false)}
 const group=document.createElement('label'),check=document.createElement('input');check.type='checkbox';check.checked=watchView.group;check.onchange=()=>{watchView.group=check.checked;saveWatchView();watchRender(false)};group.append(check,st('Group by asset'))
 host.append(select,group)
 for(const [key,label] of [['volume',assetT('24h volume')],['funding',assetT('Funding rate')],['oi','OI']]){const l=document.createElement('label'),c=document.createElement('input');c.type='checkbox';c.checked=watchView.columns.includes(key);c.onchange=()=>{watchView=normalizeWatchView({...watchView,columns:c.checked?[...watchView.columns,key]:watchView.columns.filter(x=>x!==key)});saveWatchView();watchRender(false)};l.append(c,label);host.append(l)}
 $('watch-list-menu').querySelector('.watch-list-menu-content').append(host);host.open=true;title.hidden=true
}

let sharedWatchKey=null
function sendSharedWatch(){
 if(WS_ENDPOINTS.includes(WS)||socket?.readyState!==1)return
 const coins=[...new Set(state.watch.filter(c=>!isBinance(c)&&!isFinancial(c)))].sort(),key=JSON.stringify(coins)
 if(key!==sharedWatchKey){const message=JSON.stringify({method:'watch',coins});socket.send(coins.length<=500&&new TextEncoder().encode(message).length<=4096?message:JSON.stringify({method:'watch',coins:null}));sharedWatchKey=key}
}
// The sidebar shows the signed-in wallet's positions only, never a preview wallet.
let walletAmountsHidden=false
try{walletAmountsHidden=localStorage.getItem('charts.wallet.summary.hidden')==='1'}catch{}
let sidebarDayCache
function sidebarPortfolioDay(){
 const {accounts,status}=accountFeed.portfolioSource(sessionAddress.toLowerCase())
 const complete=!status.accountDiscoveryPending&&!status.accountCatalogError&&accounts.length===status.accounts
 const minute=Math.floor(Date.now()/60000)
 const same=sidebarDayCache?.complete===complete&&sidebarDayCache.minute===minute&&accounts.length===sidebarDayCache.inputs.length&&accounts.every((a,i)=>{const old=sidebarDayCache.inputs[i];return old.address===a.address&&old.history===a.portfolioHistory&&old.error===a.portfolioError})
 if(!same)sidebarDayCache={complete,minute,inputs:accounts.map(a=>({address:a.address,history:a.portfolioHistory,error:a.portfolioError})),view:portfolioView(accounts,{period:'24h',complete})}
 return sidebarDayCache.view
}
function renderWalletWatch(){
 const box=$('wallet-watch-summary');if(!box)return
 const own=!!sessionAddress&&!previewAddr&&accountFeed.active&&accountFeed.master===sessionAddress.toLowerCase()
 box.hidden=!own
 if(!own){sidebarDayCache=null;$('wallet-watch-day').removeAttribute('title');for(const id of ['wallet-watch-total','wallet-watch-equity','wallet-watch-available','wallet-watch-pnl','wallet-watch-count','wallet-watch-day-pnl','wallet-watch-time','wallet-watch-balance-time']){setText($(id),'—');$(id).removeAttribute('title')}return}
 const {balances,pnl,equity,count,cashLabel}=accountDisplaySnapshot(accountFeed.accounts(),accountFeed.status())
 const money=(id,value,signed=false)=>{const el=$(id);setText(el,walletAmountsHidden?'••••':accountDisplayMoney(value,{signed}));if(walletAmountsHidden)el.removeAttribute('title');else el.title=accountDisplayMoney(value,{signed,full:true})}
 setText($('wallet-watch-total-label'),uiText(cashLabel))
 money('wallet-watch-total',balances.total);money('wallet-watch-available',balances.available);money('wallet-watch-pnl',pnl,true);money('wallet-watch-equity',equity?.value);setText($('wallet-watch-count'),count)
 $('wallet-watch-pnl').dataset.direction=walletAmountsHidden?'flat':pnl>0?'profit':pnl<0?'loss':'flat'
 setText($('wallet-watch-balance-time'),balances.at?uiText('余额更新于')+' '+new Date(balances.at).toLocaleTimeString()+(Date.now()-balances.at>30000?' · '+uiText('余额待更新'):''):uiText('余额同步中…'))
 const time=$('wallet-watch-time');setText(time,equity?uiText('权益快照')+' · '+new Date(equity.at).toLocaleString():uiText('权益同步中'))
 const day=sidebarPortfolioDay()
 money('wallet-watch-day-pnl',day.netPnl,true)
 const shortcut=$('wallet-watch-day')
 shortcut.dataset.direction=walletAmountsHidden?'flat':day.netPnl>0?'profit':day.netPnl<0?'loss':'flat'
 shortcut.title=day.status==='stale'?uiText('余额待更新'):day.to?new Date(day.to).toLocaleString()+(day.approximate?' · ≈':''):uiText('状态未确认')
 const privacy=$('wallet-watch-privacy'),label=uiText(walletAmountsHidden?'显示金额':'隐藏金额');privacy.setAttribute('aria-pressed',String(walletAmountsHidden));privacy.title=label;privacy.setAttribute('aria-label',label);if(privacy.dataset.hidden!==String(walletAmountsHidden)){setActionIcon(privacy,walletAmountsHidden?'eyeOff':'eye');privacy.dataset.hidden=String(walletAmountsHidden)}
}
function renderPositionWatch(){
 renderWalletWatch()
 const panel=$('position-watch'),list=$('position-watch-list'),status=$('position-watch-status')
 if(!sessionAddress||previewAddr||!accountFeed.active||accountFeed.master!==sessionAddress.toLowerCase()){
  panel.hidden=true;list.replaceChildren();$('position-watch-count').textContent='';return
 }
 panel.hidden=false
 const positions=sortPositionsByValue(accountFeed.positions()),snapshot=accountFeed.status(),accounts=new Map(accountFeed.accounts().map(a=>[a.address,a]))
 const display=positionWatchStatus(snapshot,positions.length)
 const net=accountDisplaySnapshot(accountFeed.accounts(),snapshot).pnl
 setText($('position-watch-count'),display.count+(walletAmountsHidden?' · ••••':Number.isFinite(net)?' · '+accountDisplayMoney(net,{signed:true}):''))
 const prior=new Map([...list.children].map(row=>[row.dataset.positionKey,row])),next=[]
 for(const p of positions){
  const key=JSON.stringify([p.account,p.dex,p.coin]),row=prior.get(key)??document.createElement('div')
  if(!prior.has(key)){
   row.className='watchRow position-watch-row';row.dataset.positionKey=key;row.dataset.coin=p.coin
   const content=document.createElement('div');content.className='position-watch-content'
   const info=document.createElement('span'),name=document.createElement('button'),detail=document.createElement('small'),account=document.createElement('small'),riskDistance=document.createElement('small'),roe=document.createElement('small')
   name.type='button';name.className='watch-symbol position-watch-name';name.title=uiText('打开图表')
   info.className='position-watch-info';detail.className='position-watch-detail';account.className='position-watch-account'
   riskDistance.className='position-watch-distance';roe.className='position-watch-roe';info.append(name,detail,account)
   const pnl=document.createElement('span');pnl.className='position-watch-pnl';pnl.title=uiText('未实现盈亏')
   const protection=document.createElement('button');protection.type='button';protection.className='position-watch-protection';protection.title=uiText('管理持仓');protection.setAttribute('aria-haspopup','dialog')
   const prices=document.createElement('div');prices.className='position-watch-prices';const exposure=document.createElement('div');exposure.className='position-watch-exposure';for(const [host,labels] of [[prices,['开仓均价','标记价格']],[exposure,['持仓价值','保证金','资金费']]])for(const label of labels){const cell=document.createElement('span'),caption=document.createElement('small'),value=document.createElement('strong');caption.textContent=uiText(label);cell.append(caption,value);host.append(cell)}
   content.append(info,pnl,protection,riskDistance,roe,prices,exposure);row.append(content)
   const available=()=>!!sessionAddress&&!previewAddr&&accountFeed.master===sessionAddress.toLowerCase()&&accountFeed.positions(p.coin).some(x=>x.account===p.account&&x.dex===p.dex)
   name.onclick=()=>{
    if(!available())return
    quickTrade?.selectAccount(p.coin,p.account);known.add(p.coin);recordMarket(p.coin)
    // Keep the other panes unchanged, even when symbol linking is enabled.
    if(state.panes[active].coin!==p.coin){state.panes[active].coin=p.coin;render([active])}
    else renderPositionWatch()
    if(!connected)void ensureMarketConnection()
   }
   protection.onclick=()=>{
    if(!available())return
    accountHub.openPosition(p.coin,{account:p.account,dex:p.dex})
   }
  }
  const content=row.firstChild,[info,pnl,protection,riskDistance,roe,prices,exposure]=content.children,[name,detail,account]=info.children
  const side=p.side==='long'?'long':'short',accountName=p.name===null?uiText('主账户'):(p.name||uiText('子账户'))+' · '+p.account.slice(0,6)+'…'+p.account.slice(-4)
  if(name.dataset.iconCoin!==p.coin){name.replaceChildren(iconLabel(marketEntry(p.coin),marketDisplay(p.coin),16));name.dataset.iconCoin=p.coin}name.setAttribute('aria-label',uiText('打开图表')+' · '+marketDisplay(p.coin));protection.setAttribute('aria-label',uiText('管理持仓')+' · '+marketDisplay(p.coin)+' · '+accountName);const metrics=positionOverviewMetrics(p);setText(detail,uiText(side==='long'?'多':'空')+' '+(walletAmountsHidden?'••••':positionDisplaySize(Math.abs(p.size)))+(Number.isFinite(p.leverage?.value)?' · '+p.leverage.value+'×':'')+(p.leverage?.type==='cross'?' · '+uiText('全仓'):p.leverage?.type==='isolated'?' · '+uiText('逐仓'):''));detail.dataset.side=side;setText(roe,'ROE '+(walletAmountsHidden?'••••':positionDisplayPercent(metrics.roe,true)));roe.dataset.direction=walletAmountsHidden?'flat':metrics.roe>0?'profit':metrics.roe<0?'loss':'flat';const priceText=positionDisplayPrice;setText(riskDistance,uiText('强平价')+' '+(walletAmountsHidden?'••••':priceText(metrics.liq))+' · '+uiText('距离强平')+' '+(walletAmountsHidden?'••••':positionDisplayPercent(metrics.distance)));riskDistance.title=uiText('标记价格')+' · '+uiText('距离强平');for(const [host,values] of [[prices,[walletAmountsHidden?'••••':priceText(metrics.entry),priceText(metrics.mark)]],[exposure,[walletAmountsHidden?'••••':accountDisplayMoney(metrics.value),walletAmountsHidden?'••••':accountDisplayMoney(metrics.margin),walletAmountsHidden?'••••':accountDisplayMoney(metrics.funding,{signed:true})]]])values.forEach((value,i)=>setText(host.children[i].lastChild,value));exposure.children[2].lastChild.dataset.direction=walletAmountsHidden?'flat':metrics.funding>0?'profit':metrics.funding<0?'loss':'flat'
  setText(account,p.name===null?uiText('主账户'):(p.name||uiText('子账户'))+' · '+p.account.slice(-4));account.title=accountName+' · '+st('Net unrealized PnL')+' '+(walletAmountsHidden?'••••':Number.isFinite(p.unrealizedPnl)?positionMoney.format(p.unrealizedPnl):'—')+' · '+uiText('开仓价')+' '+(walletAmountsHidden?'••••':priceText(metrics.entry))
  setText(pnl,walletAmountsHidden?'••••':accountDisplayMoney(p.unrealizedPnl,{signed:true}));pnl.title=walletAmountsHidden?uiText('未实现盈亏'):uiText('未实现盈亏')+' · '+accountDisplayMoney(p.unrealizedPnl,{signed:true,full:true})
  pnl.dataset.direction=walletAmountsHidden?'flat':p.unrealizedPnl>0?'profit':p.unrealizedPnl<0?'loss':'flat'
  const risk=positionProtection(accounts.get(p.account),p)
  const riskKey=JSON.stringify([risk.status,p.size,walletAmountsHidden,...risk.tp.map(o=>[o.oid,o.triggerPx,o.positionTpsl,o.size]),'sl',...risk.sl.map(o=>[o.oid,o.triggerPx,o.positionTpsl,o.size])])
  if(protection.dataset.key!==riskKey){
   protection.dataset.key=riskKey;protection.dataset.status=risk.status
   protection.replaceChildren()
   for(const kind of ['tp','sl']){
    const items=risk[kind],line=document.createElement('span'),label=document.createElement('b'),value=document.createElement('span')
    line.className='position-watch-protection-row';line.dataset.kind=kind;label.textContent=uiText(kind==='tp'?'止盈':'止损')
    const orderText=o=>walletAmountsHidden?'••••':positionDisplayPrice(o.triggerPx)+' · '+protectionCoverageText(o,p,uiText)
    value.textContent=items.length?items.map(orderText).join(' / '):uiText(risk.status==='ready'?'未设置':risk.status==='pending'?'同步中…':'状态未确认')
    line.title=items.map(orderText).join(' / ');line.dataset.set=String(!!items.length);line.append(label,value);protection.append(line)
   }
   if(risk.status!=='ready'&&(risk.tp.length||risk.sl.length)){const note=document.createElement('small');note.textContent=uiText('挂单状态待确认');protection.append(note)}
  }
  const selected=state.panes[active]?.coin===p.coin&&(!quickTrade||quickTrade.context(p.coin).account===p.account);row.classList.toggle('selected-watch',selected);name.setAttribute('aria-current',String(selected))
  next.push(row)
 }
 if(next.length!==list.children.length||next.some((row,i)=>row!==list.children[i]))list.replaceChildren(...next)
 const message=display.message?uiText(display.message):''
 setText(status,message);status.hidden=!message
}
function updateWatchSelection(){for(const row of $('watchlist').querySelectorAll('.watchRow[data-coin]')){const selected=row.dataset.coin===state.panes[active]?.coin;row.classList.toggle('selected-watch',selected);row.querySelector('.watch-symbol')?.setAttribute('aria-current',String(selected))}}
function filterWatchRows(){const input=$('watch-filter'),q=input.value.trim().toLowerCase();for(const row of $('watchlist').querySelectorAll('.watchRow[data-coin]'))row.hidden=!!q&&!row.dataset.search.includes(q);for(const heading of $('watchlist').querySelectorAll('.watch-category')){let x=heading.nextElementSibling,visible=false;while(x&&!x.classList.contains('watch-category')){visible ||= !x.hidden;x=x.nextElementSibling}heading.hidden=!visible}}
function watchRender(refresh=true) {
  if(refresh){sendSharedWatch();subscriptions();void refreshBinanceStats()}
  mountWatchView()
  const watch = $('watchlist')
  watch.replaceChildren()
  watchValues.clear()
  let group=null;for (const {coin,entry} of watchViewRows(state.watch,marketEntry,watchView)) {
    if(watchView.group&&group!==entry.category){group=entry.category;const h=document.createElement('div');h.className='watch-category';h.textContent=uiText(categoryLabels[group]??categoryLabels.other);watch.append(h)}
    const row = document.createElement('div')
    row.className = 'watchRow'
    row.dataset.coin=coin;row.dataset.search=[coin,marketDisplay(coin),marketDescription(coin),...(marketEntry(coin).names??[])].join(' ').toLowerCase()
    const label = document.createElement('button')
    label.className='watch-symbol';label.type='button';label.append(iconLabel(marketEntry(coin),marketDisplay(coin),18))
    const venue = document.createElement('small')
    // Main Hyperliquid perps need no venue tag (as on Hyperliquid); others get a short one.
    venue.textContent = !isBinance(coin)&&!isFinancial(coin)&&marketSource(coin)===''?'':marketVenue(coin).replace(/^Hyperliquid · /,'HL · ')
    label.append(venue)
    const value = document.createElement('span')
    value.className='watch-quote'
    const change=document.createElement('span');change.className='watch-change';change.title=uiText('24小时涨跌');change.append(document.createElement('span'),document.createElement('small'))
    watchValues.set(coin,value)
    const remove = document.createElement('button')
    remove.textContent = '×';remove.className='watch-remove'
    remove.title = uiText('移除自选')+' '+coin;remove.setAttribute('aria-label',remove.title)
    remove.type='button'
    remove.onclick = event => {
      event.stopPropagation()
      const index=state.watch.indexOf(coin),owner=walletLayoutOwner
      state.watch = state.watch.filter(item => item !== coin)
      persist()
      watchRender()
      document.querySelector('.watch-undo')?.remove()
      const message=document.createElement('div'),undo=document.createElement('button'),dismiss=document.createElement('button')
      message.className='watch-undo';message.setAttribute('role','status');message.append(uiText('移除自选')+' · '+marketDisplay(coin))
      undo.type=dismiss.type='button';undo.textContent=uiText('撤销');dismiss.textContent='×';dismiss.setAttribute('aria-label',uiText('关闭'))
      undo.onclick=()=>{if(walletLayoutOwner===owner&&!state.watch.includes(coin)){state.watch.splice(Math.min(index,state.watch.length),0,coin);persist();watchRender()}message.remove()}
      dismiss.onclick=()=>message.remove();message.append(undo,dismiss);document.body.append(message)
      setTimeout(()=>message.remove(),10000)
    }
    row.append(label, value, change)
    for(const key of watchView.columns){const cell=document.createElement('span');cell.className='watch-optional';cell.dataset.metric=key;cell.title=key==='volume'?assetT('24h volume'):key==='funding'?assetT('Funding rate'):'OI';row.append(cell)}
    row.append(remove)
    row.onclick = () => {changeCoin(coin);if(mobileWorkspace())setMobileSidebar(null,{focus:false})}
    watch.append(row)
  }
  filterWatchRows();updateWatchSelection();refreshWatchQuotes();renderPositionWatch();workspaceUX?.update()
}

function clearMobileReadout(m){if(!m)return;m.mobileReading=false;if(m.readout)m.readout.hidden=true}
function mobileReadout(m,lines){
 if(!m.mobileReading||!document.body.classList.contains('mobile-workspace'))return
 if(!m.readout){
  const box=document.createElement('section'),head=document.createElement('div'),body=document.createElement('div'),close=document.createElement('button')
  box.className='mobile-chart-readout';head.className='mobile-readout-head';body.className='mobile-readout-values';head.append(uiText('数据窗口'));close.type='button';close.textContent='×';close.title=uiText('关闭');close.setAttribute('aria-label',close.title);close.onclick=()=>clearMobileReadout(m);head.append(close);box.append(head,body);m.canvas.parentElement.append(box);m.readout=box;m.readoutBody=body
 }
 m.readout.hidden=false;m.readoutBody.replaceChildren(...lines.map(line=>{const el=document.createElement('div');el.textContent=line;return el}))
}
const mobileNumber=n=>Number.isFinite(n)?String(Number(n.toPrecision(8))):'—'
const pineReadoutLine=v=>v.name+' · '+v.title+': '+(v.value===null?'—':String(v.value))
function readMobileAt(m,x,y){
 if(!m.mobileReading)return
 const ch=m.chart,p=state.panes[charts.indexOf(m)]
 if(!p)return
 if(ch.observed){
  const pt=ch.pointAt({clientX:x,clientY:y});if(!pt)return
  ch.drag=null;ch.hover={index:pt.dataIndex,y:pt.y};ch.selection={id:pt.eventId,price:pt.value};ch.paint();ch.emit('onCrosshairChange',{realDataIndex:pt.dataIndex})
  const r=ch.hovered(),bin=r?.hoverBin;if(!r)return
  const values=[zonedTime(r.timestamp)]
  if([r.open,r.high,r.low,r.close].some(Number.isFinite))values.push('O/H/L/C '+[r.open,r.high,r.low,r.close].map(mobileNumber).join(' / '))
  values.push(uiText('观察量 ')+mobileNumber(r.volume??r.volumeArea?.total))
  if(bin)values.push(uiText('价箱 ')+bin.low+' – '+bin.high,uiText('主动买 ')+bin.buy+' / '+uiText('主动卖 ')+bin.sell,'Delta '+(bin.delta??uiText('未知')))
  if(r.levels&&!bin)values.push(uiText('未观察到成交；不能确认零成交'));
  const va=p.chart.type==='tpo'?r.tpoArea:r.volumeArea;if(va)values.push('POC '+va.poc+' · VAH '+va.vah+' · VAL '+va.val)
  mobileReadout(m,values);describe(charts.indexOf(m));return
 }
 const panes=[...new Set(['candle_pane',...(m.indicatorVisuals??[]).map(v=>v.id),...(m.pineReports??[]).map(v=>v.paneId)].filter(Boolean))]
 const plot=panes.map(id=>({id,rect:ch.getDom(id,'main')?.getBoundingClientRect()})).find(({rect})=>rect&&x>=rect.left&&x<=rect.right&&y>=rect.top&&y<=rect.bottom)
 if(!plot)return
 const {id,rect}=plot,point=ch.convertFromPixel([{x:x-rect.left,y:y-rect.top}],{paneId:id})?.[0],rows=ch.getDataList()
 const idx=Number.isInteger(point?.dataIndex)?point.dataIndex:rows.findIndex(r=>r.timestamp===point?.timestamp),r=rows[idx]
 if(!r)return
 ch.executeAction('onCrosshairChange',{x:x-rect.left,y:y-rect.top,paneId:id})
 const values=r.scalar?[zonedTime(r.timestamp).slice(0,r.closeTime-r.timestamp>86400000?7:10),uiText('最新值')+' '+mobileNumber(r.value)]:[zonedTime(r.timestamp),'O/H/L/C '+[r.open,r.high,r.low,r.close].map(mobileNumber).join(' / '),uiText('成交量')+' '+mobileNumber(r.volume)]
 if(r.rawCandle)values.push(uiText('原始 OHLC ')+[r.rawCandle.open,r.rawCandle.high,r.rawCandle.low,r.rawCandle.close].map(mobileNumber).join(' / '))
 for(const v of m.indicatorVisuals??[]){if(v.setting.visible===false)continue;const indicator=ch.getIndicatorByPaneId(v.id??'candle_pane',v.alias),result=indicator?.result?.[idx];values.push(v.setting.name+' '+(result?Object.values(result).filter(Number.isFinite).map(mobileNumber).join(' / ')||'—':'—'))}
 values.push(...pineHoverValues(m.pineReports??[],r.timestamp).map(pineReadoutLine))
 values.push(...comparisonReadout(m,r))
 mobileReadout(m,values);cursor={source:charts.indexOf(m),timestamp:r.timestamp};refreshCursor()
}
function showDrawingQuick(m,id){
 if(m.quickDrawing)m.quickDrawing.remove();m.quickDrawing=null
 if(!id||!document.body.classList.contains('mobile-workspace'))return
 const d=m.drawings.list().find(r=>r.id===id);if(!d)return
 const bar=document.createElement('div');bar.className='mobile-drawing-quick';bar.dataset.drawingId=id
 const label=document.createElement('b');label.textContent=DRAWING_TOOLS[d.name];bar.append(label)
 const update=patch=>{if(m.drawings.update(id,patch))showDrawingQuick(m,id)}
 const color=document.createElement('input');color.type='color';color.value=d.color??palette().drawing;color.setAttribute('aria-label',uiText('线色'));color.onchange=()=>update({color:color.value});bar.append(color)
 const width=document.createElement('select');width.setAttribute('aria-label',uiText('线宽'));for(const v of [1,2,3,4])width.add(new Option(String(v),String(v)));width.value=d.width??1;width.onchange=()=>update({width:Number(width.value)});bar.append(width)
 const button=(text,title,run)=>{const b=document.createElement('button');b.type='button';b.textContent=text;b.title=uiText(title);b.setAttribute('aria-label',b.title);b.onclick=run;bar.append(b)}
 button('⚙','编辑绘图',()=>{showDrawingQuick(m,null);editDrawings(id)})
 button(d.lock?'🔓':'🔒',d.lock?'解除锁定':'锁定',()=>update({lock:!d.lock}))
 button('⌫','删除绘图',()=>{m.drawings.remove(id);showDrawingQuick(m,null)})
 button('×','关闭',()=>showDrawingQuick(m,null))
 m.canvas.parentElement.append(bar);m.quickDrawing=bar
}
const statNumber=new Intl.NumberFormat(undefined,{maximumFractionDigits:10}),statCompact=new Intl.NumberFormat(undefined,{notation:'compact',maximumFractionDigits:2})
const statPct=(n,d=2)=>Number.isFinite(n)?(n>0?'+':'')+n.toFixed(d)+'%':'—'
const fundingCountdown=ms=>{const seconds=Math.max(0,Math.ceil(ms/1000));return [Math.floor(seconds/3600),Math.floor(seconds/60)%60,seconds%60].map(x=>String(x).padStart(2,'0')).join(':')}
function updatePaneMarketStats(i){
 const m=charts[i],pane=state.panes[i],coin=pane?.coin,entry=marketEntry(coin),quote=quotes.get(coin),node=m?.marketStats
 if(!node)return
 const spot=marketSource(coin)==='spot'||marketSource(coin)==='binance-spot',last=getFeed(pane)?.rows?.at(-1)?.close
 const price=Number.isFinite(last)?last:quote?.value,priceLabel=Number.isFinite(last)?uiText('最新价'):uiText('中间价')
 const next=spot||!Number.isFinite(entry.funding)?null:isBinance(coin)?entry.nextFundingTime:Math.floor(Date.now()/3600000)*3600000+3600000
 const countdown=connected&&Number.isFinite(next)&&next>Date.now()?fundingCountdown(next-Date.now()):'—'
 const previousPrice=node.dataset.coin===coin&&node.dataset.price!==''?Number(node.dataset.price):NaN,previousDirection=node.dataset.priceDirection??'flat'
 const priceDirection=Number.isFinite(price)&&Number.isFinite(previousPrice)?(price>previousPrice?'up':price<previousPrice?'down':previousDirection):'flat'
 node.dataset.price=Number.isFinite(price)?String(price):'';node.dataset.priceDirection=priceDirection
 const fields=[['price',priceLabel,Number.isFinite(price)?statNumber.format(price):'—',priceDirection],['change',uiText('24小时涨跌'),statPct(entry.change24h),entry.change24h>0?'up':entry.change24h<0?'down':'flat'],['volume',uiText('24小时成交额'),Number.isFinite(entry.volume)?statCompact.format(entry.volume)+(entry.volumeUnit?' '+entry.volumeUnit:isBinance(coin)?(entry.pair?.includes('/')?' '+entry.pair.split('/').at(-1):''):' USD'):'—']]
 if(isFinancial(coin)){fields.splice(0,fields.length,['price',uiText(isScalarFinancial(coin)?'最新值':'收盘价'),Number.isFinite(price)?statNumber.format(price)+(isScalarFinancial(coin)?' '+financialSymbol(coin).unit:''):'—',priceDirection],['change',uiText('涨跌幅'),statPct(entry.change24h),entry.change24h>0?'up':entry.change24h<0?'down':'flat'],['date',uiText('历史快照'),entry.observationDate??'—'])}
 else if(!spot)fields.push(['funding',uiText('资金费率'),Number.isFinite(entry.funding)?statPct(entry.funding*100,4):'—'],['countdown',uiText('下次结算'),countdown],['oi',uiText('持仓量'),Number.isFinite(entry.openInterest)?statCompact.format(entry.openInterest):'—'],['mark',uiText('标记价'),Number.isFinite(entry.mark)?statNumber.format(entry.mark):'—'])
 if(node.dataset.coin!==coin){node.replaceChildren();node.dataset.coin=coin}
 for(const [key,label,value,direction] of fields){
  let item=node.querySelector('[data-stat="'+key+'"]')
  if(!item){item=document.createElement('span');item.dataset.stat=key;item.append(document.createElement('small'),document.createElement('b'));node.append(item)}
  setText(item.firstChild,label);const loading=value==='—'&&!!catalogState.loading;setText(item.lastChild,loading?'…':value);item.dataset.loading=String(loading);item.setAttribute('aria-label',label+' · '+(loading?uiText('正在加载市场目录'):value==='—'?uiText('暂不可用'):value));item.dataset.direction=connected?(direction??'flat'):'flat'
  item.title=marketVenue(coin)+' · '+label+(loading?' · '+uiText('正在加载市场目录'):value==='—'?' · '+uiText('暂不可用'):'')+(key==='price'?'':entry.statsAt?' · '+uiText('行情快照')+' '+utc(entry.statsAt):'')
 }
 // Landscape dual retains the real interactive chart; use the same candle clock as overview cards.
 const clock=node.querySelector('.landscape-candle-clock')
 if(m.el.classList.contains('landscape-live-pane')){
  const value=!isFinancial(coin)&&connected&&!m.replay&&!m.imported&&!m.chart.observed?mobilePreviewCountdown(getFeed(pane)?.rows?.at(-1),paneInterval(pane),Date.now()):''
  if(value||clock){const el=clock??document.createElement('span');el.className='landscape-candle-clock';el.title='UTC · '+periodLabel(pane);setText(el,value);el.hidden=!value;if(!clock)node.append(el)}
 }else clock?.remove()
 if(mobileWorkspace()&&$('charts').classList.contains('mobile-overview'))updateMobilePreview(i)
}
// Active-symbol details never poll additional history or all-symbol order books.
let macroSnapshot=null,macroPending=null,macroAttempt=0
let researchResult=null,researchPending=null,researchAt=0,researchError=false
const oiByCoin=new Map();try{for(const [k,v] of JSON.parse(localStorage.getItem('charts.asset.oi.v1')||'[]').slice(-12))if(typeof k==='string'&&Array.isArray(v))oiByCoin.set(k,v)}catch{}
// Shared, source-keyed UI cache; changing symbol never reuses a different issuer's news.
const assetNewsCache=new Map()
const newsTtl=15*60000
function assetNewsRead(key,path,validate,allow,now){
 let item=assetNewsCache.get(key)
 if(item&&item.data&&now-item.retrievedAt>=86400000)item.data=null
 if(allow&&(!item||(!item.pending&&now-(item.attempted??0)>=newsTtl))){
  if(!item){item={};assetNewsCache.set(key,item)}
  if([...assetNewsCache.values()].filter(x=>x.pending).length<4){
   item.attempted=now;item.error=false
   item.pending=fetch(path,{signal:AbortSignal.timeout(22000),credentials:'omit'}).then(async r=>{if(!r.ok)throw Error('News unavailable');const data=validate(await r.json(),r);item.data=data;item.retrievedAt=data.retrievedAt}).catch(()=>{item.error=true}).finally(()=>{item.pending=null;updateAssetDetails(active,true)})
   while(assetNewsCache.size>48){const old=[...assetNewsCache].find(([k,v])=>k!==key&&!v.pending);if(!old)break;assetNewsCache.delete(old[0])}
  }
 }
 return item??{}
}
const sidebarTabs=['Overview','Market','Funds','Fundamentals','News','Order book','Indicators']
let assetTab=(()=>{try{const value=localStorage.getItem('charts.asset.tab.v1');return sidebarTabs.includes(value)?value:'Overview'}catch{return 'Overview'}})()
const assetResearchCache=new Map(),assetBookCache=new Map(),assetHistoryCache=new Map(),assetAttempts=new Map()
let assetBookAmount='1000',assetLastTab=null
const attemptDue=(key,now,ttl)=>now-(assetAttempts.get(key)??-Infinity)>=ttl
const markAttempt=(key,now)=>{assetAttempts.set(key,now);while(assetAttempts.size>96)assetAttempts.delete(assetAttempts.keys().next().value)}
let assetDetailCoin=null,assetDetailAt=0,assetBook=null,assetBookRequest=null,assetBookLastAt=0,assetBookError=false,assetHistory=[],assetHistoryRequest=null,assetHistoryLastAt=0,assetHistoryError=false
const assetLabel=(zh,en,tw=zh)=>assetText(siteLocale,en)
const assetT=key=>assetText(siteLocale,key)
const st=key=>sidebarText(siteLocale,key)
function updateAssetDetails(i,force=false){
 if(i!==active||!mobileResearchVisible())return
 const pane=state.panes[i],root=$('asset-details');if(!pane||!root)return
 const coin=pane.coin,now=Date.now(),changed=assetDetailCoin!==coin,tabChanged=assetLastTab!==assetTab;assetLastTab=assetTab
 if(changed){assetDetailCoin=coin;assetBook=assetBookCache.get(coin)?.data??null;assetBookError=false;assetHistory=assetHistoryCache.get(coin)??[];assetHistoryError=false;researchResult=assetResearchCache.get(coin)?.data??null;researchError=false}
 if(!connected||pageSleeping())assetBook=null
 if(!changed&&!force&&now-assetDetailAt<1000)return
 assetDetailAt=now
 if(isFinancial(coin)){
  const entry=marketEntry(coin),last=getFeed(pane)?.rows?.at(-1),key=JSON.stringify([coin,last?.timestamp,last?.close,entry.statsAt]);
  if(root.dataset.financialKey!==key){root.dataset.financialKey=key;const h=document.createElement('h3'),p=document.createElement('p'),v=document.createElement('p'),a=document.createElement('a');h.textContent=entry.ticker+' · '+financialSymbol(coin).source;p.textContent=marketDisplayName(entry);v.textContent=uiText(isScalarFinancial(coin)?'最新值':'收盘价')+' '+(last?.close??entry.referencePrice??'—')+(isScalarFinancial(coin)?' '+financialSymbol(coin).unit:'')+' · '+(entry.observationDate??'');a.href=coin.startsWith('CBOE:')?'https://www.cboe.com/tradable-products/vix/vix-historical-data/':coin.startsWith('UST:')?'https://home.treasury.gov/resource-center/data-chart-center/interest-rates/TextView?type=daily_treasury_yield_curve':coin==='ECB:EURUSD'?'https://data.ecb.europa.eu/data/datasets/EXR/EXR.D.USD.EUR.SP00.A':isScalarFinancial(coin)?'https://data.bls.gov/timeseries/'+coin.split(':')[1]:'https://www.cboe.com/tradable-products/vix/vix-historical-data/';a.target='_blank';a.rel='noopener noreferrer';a.textContent=financialSymbol(coin).source+' · '+uiText('历史快照');root.replaceChildren(h,p,v,a)}
  return;
 }
 if(root.dataset.financialKey){delete root.dataset.financialKey;root.replaceChildren()}
 const entry=marketEntry(coin),perp=market(coin).type==='PERP',isTraditional=['stock','etf','index','commodity','forex'].includes(entry.category),quoteUnit=isBinance(coin)?entry.pair?.split('/')[1]:perp?'USD':entry.pair?.split('/')[1]
 const fmt=n=>Number.isFinite(n)?statNumber.format(n):'—',compact=n=>Number.isFinite(n)?statCompact.format(n):'—',unit=n=>Number.isFinite(n)?compact(n)+(quoteUnit?' '+quoteUnit:''):'—'
 const text=(tag,value,cls)=>{const el=document.createElement(tag);el.textContent=value;if(cls)el.className=cls;return el}
 const row=(label,value,title)=>{const el=document.createElement('div');el.className='asset-detail-row';el.append(text('span',label),text('b',value));if(title)el.title=title;return el}
 const heading=(value)=>text('h4',value)
 const sourceLink=(url,label)=>{const link=text('a',label);link.href=url;link.target='_blank';link.rel='noopener noreferrer';link.className='asset-detail-muted';return link}
 const header=document.createElement('div');header.className='asset-detail-heading';header.append(createAssetIcon(entry,24,{label:entry.ticker}),text('b',marketDisplay(coin)))
 const profile=assetProfile(entry),name=marketDisplayName(entry)
 root.setAttribute('aria-label',assetT('Symbol details'))
 const venue=isBinance(coin)?'Binance':marketDex(coin)?marketDex(coin).toUpperCase():'Hyperliquid'
 const identity=[header,text('small',[name,venue+' · '+assetT(perp?'Perpetuals':'Spot'),assetT(profile.kind??'Other asset')].filter(Boolean).join(' · '),'asset-detail-muted')]
 const ownership=isTraditional?text('p',perp?assetT('Perpetual contract referencing the underlying; not ownership of the underlying.'):assetT('Exchange-listed spot product; not direct trading on the underlying venue.'),'asset-detail-muted'):null
 if(profile.description)identity.push(text('p',assetT(profile.description),'asset-detail-muted'))
 const links=document.createElement('div');links.className='asset-detail-links';if(profile.website)links.append(sourceLink(profile.website,assetT('Official website')));if(profile.investors)links.append(sourceLink(profile.investors,assetT('Investor relations')))
 if(profile.sector)identity.push(row(assetT('Sector'),assetT(profile.sector)))
 if(profile.underlying)identity.push(row(assetT('Reference identity'),profile.underlying))
 if(profile.fundTarget)identity.push(row(assetT('Fund tracking target'),profile.fundTarget))
 if(profile.preIPO)identity.push(text('p',assetT('Pre-IPO reference; no confirmed listed market'),'asset-detail-muted'))
 if(Number.isFinite(profile.leverage)){identity.push(row(assetT('Daily leverage target'),profile.leverage+'×'),text('small',assetT('Daily reset; multi-day returns can differ.'),'asset-detail-muted'))}
 if(!profile.description&&!profile.sector&&!profile.fundTarget&&!profile.source)identity.push(text('small',assetT('Asset description unavailable'),'asset-detail-muted'))
 if(profile.source)links.append(sourceLink(profile.source,assetT(profile.source.includes('docs.trade.xyz')?'Contract specification':'Source')))
 const related=(relatedSymbols[coin]??[]).filter(x=>x!==coin&&catalogState.verified.has(marketSource(x))&&marketCatalog.has(x))
 const relatedRow=document.createElement('div');relatedRow.className='asset-detail-related';for(const symbol of related){const button=text('button',marketDisplay(symbol));button.type='button';button.onclick=()=>changeCoin(symbol);relatedRow.append(button)}
 const listed=catalogState.verified.has(marketSource(coin))&&marketCatalog.has(coin)
 const technical=[row(assetT('Listing status'),assetT(listed?'Listed in venue catalog':'Not confirmed in venue catalog'))];if(ownership)technical.push(ownership)
 const status=connected&&!pageSleeping()?(isBinance(coin)?(now-(quotes.get(coin)?.receivedAt??0)<15000?assetT('Connected'):assetT('Historical snapshot')):socket?.readyState===1&&now-(wsLastData||wsOpenedAt)<15000?assetT('Connected'):assetT('Feed offline')):assetT('Not connected')
 technical.push(row(assetT('Market connection'),status))
 const dot=text('span','', 'asset-detail-status');dot.dataset.state=status===assetT('Connected')&&listed?'ok':'warn';dot.title=status;dot.setAttribute('aria-label',status);header.append(dot);if(status!==assetT('Connected')||!listed)identity.push(text('small',status+(listed?'':' · '+assetT('Not confirmed in venue catalog')),'asset-detail-muted'))
 const snapshot=perp?contractSnapshot(entry):null
 if(perp){const leverage=Number.isFinite(entry.maxLeverage)?entry.maxLeverage:snapshot?.maxLeverage;const margin=entry.marginMode??snapshot?.margin;if(Number.isFinite(leverage))identity.push(row(assetT('Maximum leverage'),leverage+'×'));if(margin)identity.push(row(assetT('Margin mode'),assetT(margin)));if(snapshot)identity.push(row(assetT('Perpetual contract schedule'),assetT('Scheduled 24/7; live tradability unverified')))}
 if(isTraditional){const session=underlyingSession(entry,now);identity.push(row(assetT('Underlying market session'),assetT(session.status)+(session.venue?' · '+session.venue:'')))
  const transition=session.close??session.nextOpen;if(transition){const label=session.close?'Regular close':'Next regular open',remaining=Math.max(0,Math.ceil((transition-now)/60000));identity.push(row(assetT(label),new Date(transition).toLocaleString(siteLocale,{timeZoneName:'short'})+' · '+remaining+'m'))}
  if(session.source)technical.push(sourceLink(session.source,assetT('Source')+' · '+new URL(session.source).hostname),text('small',assetT('Schedule only; halts and extended trading are not verified.'),'asset-detail-muted'))
  const external=externalSession(entry,now);if(external){identity.push(row(assetT('External pricing schedule'),assetT(external.status==='Outside external pricing window'&&snapshot?'Internal pricing window':external.status)));const edge=externalTransition(entry,now);if(edge)identity.push(row(assetT('Next external pricing transition'),new Date(edge.time).toLocaleString(siteLocale,{timeZoneName:'short'})+' · '+Math.max(0,Math.ceil((edge.time-now)/60000))+'m'));technical.push(sourceLink(external.source,assetT('Source')+' · '+new URL(external.source).hostname))}
 }
 if(snapshot){technical.push(row(assetT('Discovery bound'),'±'+snapshot.discoveryBound+'%'),row(assetT('Price reset'),String(snapshot.resetCount)),row(assetT('Funding multiplier'),String(snapshot.fundingMultiplier)),row(assetT('Mark clamp'),snapshot.markClamp+'%'),text('small',assetT('Official specification snapshot')+' · '+snapshot.asOf,'asset-detail-muted'));if(profile.source!==snapshot.source)links.append(sourceLink(snapshot.source,assetT('Contract specification')))}
 if(related.length)identity.push(heading(assetT('Related symbols')),relatedRow);if(links.childElementCount)identity.push(links)
 const series=[...Object.entries(intervals).map(([period,interval])=>({interval,rows:getFeed({coin,period})?.rows??[]})),...assetHistory]
 const perf=marketPerformance(series,now),performance=[heading(assetLabel('市场表现','Performance','市場表現')),text('small',assetLabel('已收盘 K 线；缺少完整区间显示 —','Closed candles; incomplete windows show —','已收盤 K 線；缺少完整區間顯示 —'),'asset-detail-muted')]
 const grid=document.createElement('div');grid.className='asset-detail-performance'
 for(const x of perf.changes){const el=document.createElement('div');el.append(text('small',x.label),text('b',statPct(x.change)));el.dataset.direction=x.change>0?'up':x.change<0?'down':'flat';if(x.asOf)el.title=utc(x.asOf);grid.append(el)}
 performance.push(grid)
 const riskMetrics=marketRiskMetrics(series,now)
 if(perf.changes.some(x=>x.change===null)||riskMetrics.high52===undefined){
  const more=text('button',assetLabel('加载更多历史表现','Load more performance history','載入更多歷史表現'));more.type='button';more.disabled=!connected||pageSleeping()||!!assetHistoryRequest||!attemptDue('history:'+coin,now,30000)
  more.onclick=async()=>{if(assetHistoryRequest||!connected||pageSleeping()||!attemptDue('history:'+coin,Date.now(),30000))return;const token={coin,generation:connection};assetHistoryRequest=token;assetHistoryLastAt=Date.now();markAttempt('history:'+coin,assetHistoryLastAt);assetHistoryError=false;updateAssetDetails(active,true)
   const needed=[];if(perf.changes.slice(0,2).some(x=>x.change===null))needed.push('1h');if(perf.changes.slice(2).some(x=>x.change===null)||riskMetrics.high52===undefined)needed.push('1d')
   try{const out=await Promise.allSettled(needed.map(async period=>{const spec={coin,period},raw=await closedHistory(spec,500,Date.now());return {interval:intervals[period],rows:normalizeHistory(raw,spec).rows}}))
    if(assetDetailCoin===coin&&connection===token.generation&&!pageSleeping()){assetHistory=[...assetHistory,...out.flatMap(r=>r.status==='fulfilled'?[r.value]:[])].slice(-4);assetHistoryError=out.some(r=>r.status==='rejected');assetHistoryCache.set(coin,assetHistory);while(assetHistoryCache.size>12)assetHistoryCache.delete(assetHistoryCache.keys().next().value)}
   }finally{if(assetHistoryRequest===token)assetHistoryRequest=null;updateAssetDetails(active,true)}
  };performance.push(more);if(assetHistoryError)performance.push(text('small',assetLabel('部分历史数据暂不可用','Some history is unavailable','部分歷史資料暫不可用'),'asset-detail-muted'))
 }
 const range=perf.range??(Number.isFinite(entry.low24h)&&Number.isFinite(entry.high24h)&&entry.low24h>0&&entry.high24h>=entry.low24h?{low:entry.low24h,high:entry.high24h,asOf:entry.statsAt}:null)
 performance.push(row('24h '+assetT('Price band'),range?fmt(range.low)+' – '+fmt(range.high):'—',range?.asOf?utc(range.asOf):undefined))
 for(const [key,label] of [['ytd','Year to date'],['volatility','Annualized volatility (30d)'],['atr','ATR (14d)'],['drawdown52','Drawdown from 52w high']])if(Number.isFinite(riskMetrics[key]))performance.push(row(st(label),key==='atr'?fmt(riskMetrics[key]):statPct(riskMetrics[key])))
 if(Number.isFinite(riskMetrics.high52))performance.push(row(st('52-week range'),fmt(riskMetrics.low52)+' – '+fmt(riskMetrics.high52)))
 const own30=perf.changes.find(x=>x.label==='30d'),peers=related.flatMap(c=>{const p=marketPerformance(Object.entries(intervals).map(([period,interval])=>({interval,rows:getFeed({coin:c,period})?.rows??[]})),now).changes.find(x=>x.label==='30d');return Number.isFinite(own30?.change)&&Number.isFinite(p?.change)&&own30.asOf===p.asOf?[row(marketDisplay(c),statPct(own30.change-p.change)+' pp')]:[]})
 if(peers.length)performance.push(heading(st('Relative performance (30d)')),...peers)
 const marketRows=[heading(assetT('Market data')),row(assetT('Latest price'),fmt(getFeed(pane)?.rows?.at(-1)?.close)),row(assetT('24h change'),statPct(entry.change24h)),row(assetT('24h volume'),unit(entry.volume))]
 if(perp){const c=contractDetails(entry,true),next=Number.isFinite(entry.funding)?(isBinance(coin)?entry.nextFundingTime:Math.floor(now/3600000)*3600000+3600000):null;marketRows.push(heading(assetLabel('合约数据','Contract data','合約資料')),row(assetT('Funding rate'),Number.isFinite(entry.funding)?statPct(entry.funding*100,4):'—'),row(assetT('Next funding'),Number.isFinite(next)&&next>now?utc(next):'—'),row(assetT('Open interest')+' OI',compact(entry.openInterest)),row('OI · '+assetT('Notional value'),unit(c.notional)),row(assetT('Mark price'),fmt(c.mark)),row(isBinance(coin)?assetLabel('指数价格','Index price','指數價格'):assetT('Oracle price'),fmt(c.reference)),row(assetLabel('标记价偏离参考价','Mark/reference deviation','標記價偏離參考價'),statPct(c.basis,4)))}
 marketRows.push(text('small',assetT('Market snapshot')+' · '+(entry.statsAt?utc(entry.statsAt):'—')+(entry.statsAt&&now-entry.statsAt>360000?' · '+assetT('Stale'):''),'asset-detail-muted'))
 const bookHeading=heading(assetT('Order book')),bookButton=text('button',assetLabel('刷新盘口快照','Refresh order book snapshot','重新整理盤口快照'));bookButton.type='button';bookButton.disabled=!connected||pageSleeping()||!!assetBookRequest||!attemptDue('book:'+coin,now,15000)
 bookButton.onclick=async()=>{if(assetBookRequest||!connected||pageSleeping()||!attemptDue('book:'+coin,Date.now(),15000))return;const token={coin,generation:connection};assetBookRequest=token;assetBookLastAt=Date.now();markAttempt('book:'+coin,assetBookLastAt);assetBookError=false;updateAssetDetails(active,true);try{const raw=isBinance(coin)?await binance.book(coin,true):await api({type:'l2Book',coin});const data=bookDetails(raw,coin,isBinance(coin));if(assetDetailCoin===coin&&connection===token.generation&&!pageSleeping()&&assetTab==='Order book'){assetBook=data;assetBookError=!data;if(data){assetBookCache.set(coin,{data,at:Date.now()});while(assetBookCache.size>12)assetBookCache.delete(assetBookCache.keys().next().value)}}}catch{if(assetDetailCoin===coin&&connection===token.generation){assetBook=null;assetBookError=true}}finally{if(assetBookRequest===token)assetBookRequest=null;updateAssetDetails(active,true)}}
 const bookRows=[bookHeading,bookButton,row(assetLabel('买一 / 卖一','Best bid / ask','買一 / 賣一'),assetBook?fmt(assetBook.bid)+' / '+fmt(assetBook.ask):'—'),row(assetT('Spread'),assetBook?statPct(assetBook.spread,4):'—'),row(assetLabel('买一 / 卖一数量','Best bid / ask size','買一 / 賣一數量'),assetBook?fmt(assetBook.bidSize)+' / '+fmt(assetBook.askSize):'—'),text('small',assetBookError?assetLabel('盘口数据暂不可用','Order book unavailable','盤口資料暫不可用'):assetBook?utc(assetBook.time)+(now-assetBook.time>20000?' · '+assetT('Stale'):''):assetLabel('按需查询，不自动订阅','On demand; no automatic subscription','按需查詢，不自動訂閱'),'asset-detail-muted')]
 if(assetBook){
  const depth=document.createElement('div');depth.className='asset-book-depth'
  for(const [label,levels] of [['Bid',assetBook.bids],['Ask',assetBook.asks]]){const side=document.createElement('div');side.append(heading(st(label)));for(const level of levels.slice(0,10))side.append(row(fmt(level.price),fmt(level.size)+' · '+unit(level.price*level.size)));depth.append(side)}
  if(assetBook.bids.length&&assetBook.asks.length)bookRows.push(depth)
  const amount=text('input','');amount.type='number';amount.min='0';amount.step='any';amount.value=assetBookAmount;amount.placeholder=st('Order amount');amount.setAttribute('aria-label',st('Order amount')+' ('+(quoteUnit??'')+')');amount.className='asset-book-amount';const result=text('div','', 'asset-detail-muted')
  const estimate=()=>{const quantity=Number(amount.value);result.replaceChildren();if(!(quantity>0))return;const buy=bookQuoteExecution(assetBook,'buy',quantity),sell=bookQuoteExecution(assetBook,'sell',quantity);for(const [label,x] of [['Buy',buy],['Sell',sell]])result.append(row(st(label),x?.insufficient?st('Insufficient depth')+' ('+unit(x.available)+')':x?fmt(x.vwap)+' · '+statPct(x.slippage,4)+' '+st('Slippage'):st('Depth unavailable')))}
  amount.oninput=()=>{assetBookAmount=amount.value;estimate()};estimate()
  bookRows.push(text('small',st('Snapshot only; excludes fees')+' · '+utc(assetBook.time),'asset-detail-muted'),text('label',st('Order amount')+' ('+(quoteUnit??'')+')'),amount,text('small',st('Estimated average price')+' / '+st('Slippage'),'asset-detail-muted'),result)

 }
 const eventT=key=>eventText(siteLocale,key),nt=key=>newsText(siteLocale,key),eventLabel=key=>NEWS_TITLE(key),freshMacro=macroSnapshot&&now-macroSnapshot.retrievedAt<7*3600000?macroSnapshot:null
 function NEWS_TITLE(key){return key==='Confirmed earnings date'?earningsText(siteLocale):newsText(siteLocale,key)!==key?newsText(siteLocale,key):eventText(siteLocale,key)}
 const profileNews=newsProfile(entry),newsAllow=mobileResearchVisible()&&['Overview','News'].includes(assetTab)&&!pageSleeping()&&listed
 if(newsAllow&&!macroPending&&(!freshMacro||now-freshMacro.retrievedAt>=6*3600000)&&now-macroAttempt>=600000){
  macroAttempt=now;macroPending=fetch('/gateway/macro-events',{signal:AbortSignal.timeout(15000),credentials:'omit'}).then(async r=>{if(!r.ok)throw Error('BLS unavailable');macroSnapshot=validateBlsEvents(await r.json())}).catch(()=>{}).finally(()=>{macroPending=null;updateAssetDetails(active,true)})
 }
 const sec=secIdentity(coin),eventRows=[],seenNews=new Set()
 const newsDate=n=>new Date(n).toLocaleString(siteLocale,{timeZoneName:'short'})
 const relative=n=>{const minutes=Math.ceil((n-now)/60000),unit=Math.abs(minutes)>=1440?'day':Math.abs(minutes)>=60?'hour':'minute',divisor=unit==='day'?1440:unit==='hour'?60:1;return new Intl.RelativeTimeFormat(siteLocale,{numeric:'always'}).format(Math.round(minutes/divisor),unit)}
 const group=(label,children)=>{const block=document.createElement('div');block.className='asset-news-group';block.append(heading(label),...children);return block}
 const more=(id,label,children)=>{const el=document.createElement('details');el.id=id;el.className='asset-news-more';el.open=!!(!changed&&root.querySelector('#'+id)?.open);el.append(text('summary',label),...children);return el}
 const linkRow=(title,url,source,time,date,{upcoming=false,high=false,original=false}={})=>{
  const el=document.createElement('div');el.className='asset-news-item'
  const link=sourceLink(url,title);link.className='asset-news-title';el.append(link)
  const meta=text('small',[source,Number.isFinite(time)?newsDate(time):date,Number.isFinite(time)?relative(time):nt('Source date only'),high?nt('High relevance'):null].filter(Boolean).join(' · '),'asset-detail-muted');el.append(meta)
  if(!upcoming&&Number.isFinite(time)&&time<=now&&!charts[i]?.chart.observed){
   const btn=text('button',nt('View on chart'));btn.type='button';btn.className='asset-news-jump'
   btn.onclick=()=>{if(state.panes[active]?.coin!==coin)return;const m=charts[active];if(!m||m.chart.observed)return;const rows=m.chart.getDataList(),index=containingIndex(rows,time,m.interval);if(index<0){notice(nt('Publication time outside loaded chart'),true);return}m.chart.scrollToDataIndex(index)};el.append(btn)
  }
  return el
 }
 const sourceItems=(ids,limit,allow=newsAllow)=>{
  const states=ids.map(id=>({id,...assetNewsRead('news:'+id,'/gateway/official-news/'+id,d=>validateNews(d,id),allow,now)}))
  const articles=states.flatMap(x=>(x.data?.rows??[]).map(r=>({...r,provider:NEWS_SOURCES[x.id].name}))).sort((a,b)=>(b.time??Date.parse(b.date))-(a.time??Date.parse(a.date)))
  const children=[]
  for(const r of articles){const k=r.url;if(seenNews.has(k))continue;seenNews.add(k);children.push(linkRow(r.title,r.url,r.provider,r.time,r.date,{original:true}));if(children.length>=limit)break}
  if(states.some(x=>x.pending))children.push(text('small',nt('Loading verified sources'),'asset-detail-muted'))
  if(states.some(x=>x.error))children.push(text('small',nt('Some sources unavailable')+' · '+states.filter(x=>x.error).map(x=>NEWS_SOURCES[x.id].name).join(', '),'asset-detail-muted'))
  if(states.some(x=>x.data)&&!articles.length)children.push(text('small',nt('No verified recent news'),'asset-detail-muted'))
  if(states.some(x=>x.data))children.push(text('small',nt('As of')+' · '+newsDate(Math.min(...states.filter(x=>x.data).map(x=>x.data.retrievedAt))),'asset-detail-muted'))
  return children
 }
 const filingItems=(issuer,limit,allow=newsAllow)=>{
  if(!issuer)return []
  const item=assetNewsRead('filings:'+issuer.cik,'/gateway/sec-filings/'+issuer.cik,(d,r)=>{if(r.headers.get('X-Source')!=='SEC EDGAR')throw Error('SEC unavailable');return validateFilings(d,issuer.cik)},allow,now)
  const rows=(item.data?.rows??[]).filter(f=>now-Date.parse(f.date)<=30*86400000)
  const children=rows.slice(0,limit).map(f=>linkRow(nt(filingTitle(f.form,f.items))+' · '+f.form,f.url,issuer.ticker+' · SEC EDGAR',f.time,f.date))
  if(item.pending)children.push(text('small',nt('Loading verified sources')+' · '+issuer.ticker,'asset-detail-muted'))
  if(item.error)children.push(text('small',eventT('Company filings unavailable')+' · '+issuer.ticker,'asset-detail-muted'))
  if(item.data&&!rows.length)children.push(text('small',eventT('No recent matching filings')+' · '+issuer.ticker,'asset-detail-muted'))
  if(item.data)children.push(text('small',nt('As of')+' · '+newsDate(item.data.retrievedAt),'asset-detail-muted'))
  return children
 }
 const direct=sourceItems(profileNews.direct,4),filings=filingItems(profileNews.issuer,12)
 if(filings.length){direct.push(...filings.slice(0,3));if(filings.length>3)direct.push(more('asset-news-more-filings',nt('More official filings'),filings.slice(3)))}
 if(!direct.length)direct.push(text('small',nt(profileNews.direct.length||profileNews.issuer?'No verified recent news':'No verified news source'),'asset-detail-muted'))
 eventRows.push(group(nt('Direct asset news'),direct))
 const specifics=specificEvents(entry,now),upcoming=specifics.map(e=>linkRow(eventLabel(e.title),e.url,e.source,e.time,e.date,{upcoming:true,high:true}))
 if(!upcoming.length)upcoming.push(text('small',nt('No confirmed asset-specific upcoming events'),'asset-detail-muted'))
 for(const p of plannedNetworkEvents(entry,now))upcoming.push(text('small',nt('Solana 2.0 (planned)')+' · '+p.window,'asset-detail-muted'),sourceLink(p.url,p.source))
 if(profileNews.direct.includes('solana'))upcoming.push(sourceLink('https://solana.com/upgrades',nt('Network upgrade information')+' · Solana'))
 if(profileNews.direct.includes('ethereum'))upcoming.push(sourceLink('https://blog.ethereum.org/category/protocol',nt('Network upgrade information')+' · Ethereum Foundation'))
 eventRows.push(group(nt('Upcoming asset events'),upcoming))
 const industry=sourceItems(profileNews.related,3,newsAllow&&assetTab==='News')
 // Limit related SEC reads to exact, mapped issuers; do not mix their filings into direct news.
 for(const peer of profileNews.peers){const issuer=secIdentity(peer);const xs=filingItems(issuer,1,newsAllow&&assetTab==='News');if(xs.length)industry.push(...xs)}
 if(industry.length)eventRows.push(group(nt('Industry and related news'),industry))
 const relevant=relevantMacroEvents(entry,now,freshMacro),allMacro=upcomingMacroEvents(now,freshMacro),macroRows=relevant.slice(0,4).map(e=>linkRow(eventLabel(e.title),e.url,e.source,e.time,null,{upcoming:true,high:e.title==='FOMC decision'||e.title==='CPI'}))
 const extra=allMacro.filter(e=>!relevant.slice(0,4).includes(e)&&!relevant.slice(0,4).some(x=>x.title===e.title&&x.time===e.time)).map(e=>linkRow(eventLabel(e.title),e.url,e.source,e.time,null,{upcoming:true}))
 if(extra.length)macroRows.push(more('asset-news-more-macro',nt('More macro events'),extra))
 if(macroRows.length){
  const observations=assetNewsRead('macro:results','/gateway/macro-results',d=>validateMacroResults(d),newsAllow&&assetTab==='News',now)
  if(observations.data){const items=observations.data.rows.filter(r=>profileNews.macro.includes(r.title)).map(r=>{const el=document.createElement('div');el.className='asset-news-item';const unit=r.unit==='mom_pct'?'%':' '+nt('Thousands'),fmtValue=v=>new Intl.NumberFormat(siteLocale,{maximumFractionDigits:2}).format(v)+unit;el.append(sourceLink('https://data.bls.gov/timeseries/'+r.seriesId,eventLabel(r.title)+(r.unit==='mom_pct'?' · '+nt('Monthly change'):'')),text('small',r.period+' · '+nt('Actual')+' '+fmtValue(r.actual)+' · '+r.previousPeriod+' · '+nt('Previous')+' '+fmtValue(r.previous),'asset-detail-muted'));return el});if(items.length)macroRows.push(more('asset-news-macro-results',nt('Latest published data'),[...items,text('small',nt('Consensus not verified')+' · '+nt('As of')+' '+newsDate(observations.data.retrievedAt),'asset-detail-muted')]))}
  else if(observations.error)macroRows.push(text('small',nt('Some sources unavailable')+' · BLS','asset-detail-muted'))
  macroRows.push(text('small',eventT('Schedule checked')+' · '+(freshMacro?'BLS '+utc(freshMacro.retrievedAt)+' / Fed '+EVENT_SNAPSHOT:EVENT_SNAPSHOT),'asset-detail-muted'));eventRows.push(group(nt('Relevant macro events'),macroRows))}
 eventRows.push(text('small',nt('Official source coverage only')+' · '+nt('Original source titles'),'asset-detail-muted'))
 const rt=(en,zh)=>researchText(siteLocale,en)
 const researchRows=[],fundRows=[],cmcId=listed?cmcIdentity(entry):null,protocolId=listed?protocolIdentity(entry):null
 const fundData=assetResearchCache.get(coin+':Funds')?.data??{},basicData=assetResearchCache.get(coin+':Fundamentals')?.data??{}
 if(perp){
  const prior=oiByCoin.get(coin)??[],local=observeOi(prior,entry,now)
  if(local.length!==prior.length||local.at(-1)?.time!==prior.at(-1)?.time){oiByCoin.delete(coin);oiByCoin.set(coin,local);while(oiByCoin.size>12)oiByCoin.delete(oiByCoin.keys().next().value);try{localStorage.setItem('charts.asset.oi.v1',JSON.stringify([...oiByCoin]))}catch{}}
  fundRows.push(heading(rt('Derivatives history')),row(assetT('Funding rate'),Number.isFinite(entry.funding)?statPct(entry.funding*100,4):'—'),row('OI · '+assetT('Notional value'),unit(contractDetails(entry,true)?.notional)))
  const historical=fundData?.oi?.length?fundData.oi:local
  for(const h of [1,4,24])fundRows.push(row('OI · '+h+'h',statPct(oiChange(historical,h,now,fundData?.oi?.length?70*60000:10*60000))))
  fundRows.push(text('small',fundData?.oi?.length?'Binance · 1h · '+utc(historical.at(-1).time):rt('Observed snapshots on this device only','仅本机实际观察快照'),'asset-detail-muted'))
  if(fundData?.funding?.length){const points=fundData.funding,latest=points.at(-1);fundRows.push(row(rt('Last settled funding','最近已结算资金费率'),statPct(latest.value,4)),text('small',utc(latest.time),'asset-detail-muted'))
   const graph=document.createElementNS('http://www.w3.org/2000/svg','svg');graph.setAttribute('viewBox','0 0 240 56');graph.setAttribute('width','100%');const values=points.slice(-48),scale=Math.max(...values.map(x=>Math.abs(x.value)),1e-12);for(const [i,x] of values.entries()){const b=document.createElementNS(graph.namespaceURI,'rect'),h=Math.abs(x.value)/scale*25;b.setAttribute('x',i*240/values.length);b.setAttribute('y',x.value>=0?28-h:28);b.setAttribute('width',Math.max(1,240/values.length-1));b.setAttribute('height',Math.max(1,h));b.setAttribute('fill',x.value>=0?'#26a69a':'#ef5350');const title=document.createElementNS(graph.namespaceURI,'title');title.textContent=utc(x.time)+' '+statPct(x.value,4);b.append(title);graph.append(b)}fundRows.push(graph,text('small',utc(values[0].time)+' – '+utc(latest.time),'asset-detail-muted'))}
 }
 const spot=entry.source==='spot'?entry:coin==='HYPE'?[...marketCatalog.values()].find(x=>x.source==='spot'&&x.tokenId==='0x0d01dc56dcaaca66ad901c959b4011ec'&&x.pair==='HYPE/USDC'):null
 const supply=spot?supplyDetails({...spot,maxSupply:coin==='HYPE'||spot.tokenId==='0x0d01dc56dcaaca66ad901c959b4011ec'?1e9:null}):null
 if(supply){researchRows.push(heading(rt('Token supply','代币供应量')),row(rt('Circulating supply','流通量'),compact(supply.circulating)),row(rt('Total supply','总供应量'),compact(supply.total)),row(rt('Maximum supply','最大供应量'),compact(supply.max)),row(rt('Venue-price circulating valuation','按本市场价格计算流通估值'),supply.cap===null?'—':compact(supply.cap)+' USDC'),row('FDV',supply.fdv===null?'—':compact(supply.fdv)+' USDC'),text('small','Hyperliquid · '+spot.pair+' · '+(spot.statsAt?utc(spot.statsAt):'—'),'asset-detail-muted'))}
 if(cmcId){
  const c=basicData?.cmc
  researchRows.push(heading('CoinMarketCap'),row(rt('Circulating supply'),compact(c?.circulating)),row(rt('Total supply'),compact(c?.total)),row(rt('Maximum supply'),compact(c?.max)),row(rt('Market capitalization'),Number.isFinite(c?.marketCap)?compact(c.marketCap)+' USD':'—'),row('FDV',Number.isFinite(c?.fdv)?compact(c.fdv)+' USD':'—'),row(rt('Global 24h volume'),Number.isFinite(c?.volume)?compact(c.volume)+' USD':'—'),row(rt('Market cap rank'),Number.isFinite(c?.rank)?'#'+c.rank:'—'),row(rt('Market cap dominance'),statPct(c?.dominance)),text('small','CoinMarketCap · '+(c?.asOf?utc(c.asOf)+(now-c.asOf>3600000?' · '+assetT('Stale'):''):'—'),'asset-detail-muted'))
 }
 if(sec){
  const report=issuerSnapshot(coin,sec.cik,now),financials=basicData.financials,quarterly=report&&(!financials?.quarterly?.revenue||report.end>=financials.quarterly.revenue.end)?report.quarterly:financials?.quarterly
  if(report&&quarterly===report.quarterly)researchRows.push(heading(st('Company report snapshot')),sourceLink(report.source,'Nebius · '+report.filed+' · '+report.end))
  const keys=[['revenue','Quarterly revenue'],['income','Quarterly net income'],['eps','Quarterly diluted EPS'],['cash','Cash and equivalents'],['debt','Reported debt'],['cashFlow','Operating cash flow'],['capex','Capital expenditure'],['freeCashFlow','Free cash flow'],['grossMargin','Gross margin'],['operatingMargin','Operating margin'],['shares','Shares outstanding']]
  for(const [key,label] of keys){const f=quarterly?.[key];if(!f)continue;researchRows.push(row(key==='shares'?rt(label):st(label),f.unit==='%'?fmt(f.value)+'%':f.unit==='USD/shares'?fmt(f.value)+' USD':compact(f.value)+' '+f.unit),text('small',f.end+' · '+f.filed,'asset-detail-muted'));if(key==='revenue'&&Number.isFinite(f.yoy))researchRows.push(row(st('Revenue YoY'),statPct(f.yoy)))}
  if(!quarterly?.revenue)researchRows.push(text('small',st('No verified data'),'asset-detail-muted'))
  const annual=[];for(const [k,label] of [['revenue','Revenue'],['income','Net income'],['eps','Diluted EPS'],['shares','Shares outstanding']]){const f=financials?.[k];if(f)annual.push(row(rt(label),compact(f.value)+' '+f.unit),text('small',f.end+' · SEC '+f.filed,'asset-detail-muted'))}
  if(annual.length){const detail=document.createElement('details');detail.id='asset-annual';detail.open=!!(!changed&&root.querySelector('#asset-annual')?.open);detail.append(text('summary',rt('Reported annual financials')),...annual);researchRows.push(detail)}
  researchRows.push(text('small',st('Underlying stock valuation unavailable'),'asset-detail-muted'),sourceLink('https://www.sec.gov/edgar/browse/?CIK='+Number(sec.cik),'SEC EDGAR · '+sec.ticker))
 }
 if(protocolId){const x=assetNewsRead('protocol:'+protocolId,'/gateway/protocol/'+protocolId,d=>validateProtocolMetrics(d,protocolId),mobileResearchVisible()&&assetTab==='Fundamentals'&&!pageSleeping(),now);researchRows.push(heading(st('Protocol metrics')));if(x.data){for(const [key,label,period] of [['tvl','Total value locked',''],['fees7d','Fees','7d'],['fees30d','Fees','30d'],['revenue7d','Protocol revenue','7d'],['revenue30d','Protocol revenue','30d']])if(Number.isFinite(x.data[key]))researchRows.push(row(st(label)+(period?' · '+period:''),compact(x.data[key])+' USD'));researchRows.push(sourceLink('https://defillama.com/protocol/'+protocolId,'DefiLlama · '+utc(x.data.retrievedAt)))}else researchRows.push(text('small',x.pending?nt('Loading verified sources'):st('No verified data'),'asset-detail-muted'))}

 const fx=fxResearch(coin);if(fx){researchRows.push(heading(rt('Policy rates','央行政策利率')));for(const r of [fx.base,fx.quote])researchRows.push(row(rt(r.label),r.value.toFixed(2)+'%'),sourceLink(r.url,r.date));researchRows.push(row(rt('Base minus quote (pp)','基础货币减报价货币（百分点）'),fx.difference.toFixed(2)),text('small',rt('Decision snapshot, not live','政策决定快照，非实时')+' · '+fx.checked,'asset-detail-muted'))}
 function loadResearch(tab){
  const key=coin+':'+tab,nowAt=Date.now()
  if(researchPending||pageSleeping()||!mobileResearchVisible()||assetTab!==tab||!attemptDue(key,nowAt,30000))return
  if(tab==='Funds'&&(!perp||!connected||!listed)||tab==='Fundamentals'&&!(sec||cmcId))return
  const token={coin,generation:connection,tab};researchPending=token;markAttempt(key,nowAt);researchError=false;updateAssetDetails(active,true)
  const result={},jobs=[],end=Date.now(),start=end-7*86400000
  if(tab==='Funds')jobs.push((async()=>{if(isBinance(coin)){const [f,o]=await binance.derivativesHistory(coin,start,end);if(f.status==='fulfilled')result.funding=fundingSeries(f.value,coin,true,end);if(o.status==='fulfilled')result.oi=binanceOiSeries(o.value,coin,end);if(f.status==='rejected'||o.status==='rejected')throw Error('partial history')}else result.funding=fundingSeries(await api({type:'fundingHistory',coin,startTime:start,endTime:end}),coin,false,end)})())
  if(tab==='Fundamentals'&&cmcId)jobs.push((async()=>{const r=await fetch('/gateway/cmc/'+cmcId,{signal:AbortSignal.timeout(20000),credentials:'omit'});if(!r.ok||r.headers.get('X-Source')!=='CoinMarketCap')throw Error('CMC unavailable');const x=await r.json();if(x.id!==cmcId||x.symbol!==entry.ticker||!Number.isFinite(x.asOf))throw Error('CMC identity mismatch');result.cmc=x})())
  if(tab==='Fundamentals'&&sec)jobs.push((async()=>{const r=await fetch('/gateway/sec/'+sec.cik,{signal:AbortSignal.timeout(30000),credentials:'omit'});if(!r.ok||r.headers.get('X-Source')!=='SEC EDGAR')throw Error('SEC unavailable');const raw=await r.text(),hash=[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(raw)))].map(x=>x.toString(16).padStart(2,'0')).join('');if(hash!==r.headers.get('X-Data-SHA256'))throw Error('SEC digest mismatch');result.financials=financialFacts(JSON.parse(raw),sec.cik)})())
  Promise.allSettled(jobs).then(done=>{if(connection===token.generation&&!pageSleeping()){const previous=assetResearchCache.get(key)?.data??{};assetResearchCache.set(key,{data:{...previous,...result},at:Date.now(),error:done.some(x=>x.status==='rejected')});while(assetResearchCache.size>24)assetResearchCache.delete(assetResearchCache.keys().next().value)}}).finally(()=>{if(researchPending===token)researchPending=null;updateAssetDetails(active,true)})
 }
 for(const [tab,content,enabled] of [['Funds',fundRows,perp],['Fundamentals',researchRows,!!(sec||cmcId)]]){
  if(!enabled){if(!content.length)content.push(text('small',st('No verified data'),'asset-detail-muted'));continue}
  const key=coin+':'+tab,cached=assetResearchCache.get(key),load=text('button',rt('Load history and financials'));load.type='button';load.className='asset-research-load';load.disabled=pageSleeping()||!!researchPending||!attemptDue(key,now,30000)||(tab==='Funds'&&!connected);load.onclick=()=>loadResearch(tab)
  content.push(load);if(researchPending?.coin===coin&&researchPending.tab===tab)content.push(text('small',nt('Loading verified sources'),'asset-detail-muted'));else if(cached?.error)content.push(text('small',rt('Some data is unavailable'),'asset-detail-muted'))
 }

 const indicatorRows=[],mounted=charts[i],chartRows=mounted?.chart.getDataList()??[],shown=mounted?.chart.observed?(mounted.chart.hovered()??chartRows.at(-1)):(mounted?.hoverRow??chartRows.at(-1)),barIndex=shown?chartRows.findIndex(r=>r.timestamp===shown.timestamp):-1
 if(shown){indicatorRows.push(heading(st(shown===chartRows.at(-1)?(shown.closeTime>=now?'Forming candle':'Current candle'):'Historical candle')+' · '+periodLabel(pane)),text('small',utc(shown.timestamp),'asset-detail-muted'));for(const [key,label] of [['open','O'],['high','H'],['low','L'],['close','C'],['volume','成交量']])indicatorRows.push(row(key==='volume'?uiText(label):label,fmt(shown[key])))}
 for(const visual of mounted?.indicatorVisuals??[]){if(visual.setting.visible===false||barIndex<0)continue;const values=mounted.chart.getIndicatorByPaneId(visual.id??'candle_pane',visual.alias)?.result?.[barIndex];if(values)for(const [field,value] of Object.entries(values))if(Number.isFinite(value))indicatorRows.push(row(visual.setting.name+' · '+field,fmt(value)))}
 if(mounted?.hoverIndicators?.length)for(const v of mounted.hoverIndicators)indicatorRows.push(text('small',v,'asset-detail-muted'))
 if(!indicatorRows.length)indicatorRows.push(text('small',st('No verified data'),'asset-detail-muted'))
 const sources=root.parentElement.querySelector('.data-notes');if(sources){sources.querySelector('summary').textContent=st('Data sources and quality');let sourceRows=sources.querySelector('.asset-source-rows');if(!sourceRows){sourceRows=document.createElement('div');sourceRows.className='asset-source-rows';sources.querySelector('summary').after(sourceRows)}const nextSources=document.createElement('div');nextSources.append(...technical);if(sourceRows.innerHTML!==nextSources.innerHTML)sourceRows.replaceChildren(...nextSources.childNodes)}
 const overview=[...identity.slice(2,3),row(assetT('24h volume'),unit(entry.volume))]
 if(perp)overview.push(row(assetT('Funding rate'),Number.isFinite(entry.funding)?statPct(entry.funding*100,4):'—'),row('OI · '+assetT('Notional value'),unit(contractDetails(entry,true)?.notional)))
 const nextEvent=specifics[0]??relevant[0];if(nextEvent)overview.push(group(nt('Upcoming asset events'),[linkRow(eventLabel(nextEvent.title),nextEvent.url,nextEvent.source,nextEvent.time,nextEvent.date,{upcoming:true})]))
 const firstDirect=profileNews.direct.flatMap(id=>(assetNewsCache.get('news:'+id)?.data?.rows??[]).map(r=>({...r,provider:NEWS_SOURCES[id].name}))).sort((a,b)=>(b.time??Date.parse(b.date))-(a.time??Date.parse(a.date)))[0]
 if(firstDirect)overview.push(group(nt('Direct asset news'),[linkRow(firstDirect.title,firstDirect.url,firstDirect.provider,firstDirect.time,firstDirect.date)]))
 else if(profileNews.issuer){const f=assetNewsCache.get('filings:'+profileNews.issuer.cik)?.data?.rows?.[0];if(f)overview.push(group(nt('Direct asset news'),[linkRow(nt(filingTitle(f.form,f.items))+' · '+f.form,f.url,profileNews.issuer.ticker+' · SEC',f.time,f.date)]))}
 const shortcut=text('button',st('News')+' →');shortcut.type='button';shortcut.className='asset-overview-news';shortcut.onclick=()=>root.querySelector('#asset-tab-4')?.click();overview.push(shortcut,...identity.slice(3))
 const tabContent={Overview:overview,Market:[...marketRows,...performance],Funds:fundRows,Fundamentals:researchRows,News:eventRows,'Order book':bookRows,Indicators:indicatorRows}
 let nav=root.querySelector('.asset-sidebar-tabs'),headerNode=root.querySelector('.asset-sidebar-header'),panel=root.querySelector('.asset-sidebar-panel')
 if(!nav){headerNode=document.createElement('div');headerNode.className='asset-sidebar-header';nav=document.createElement('div');nav.className='asset-sidebar-tabs';nav.setAttribute('role','tablist');panel=document.createElement('div');panel.className='asset-sidebar-panel';panel.id='asset-sidebar-content';root.replaceChildren(headerNode,nav,panel)}
 const price=text('div',fmt(getFeed(pane)?.rows?.at(-1)?.close)+' '+(quoteUnit??'')+' · '+statPct(entry.change24h),'asset-sidebar-price');price.dataset.direction=entry.change24h>0?'up':entry.change24h<0?'down':'flat'
 const newHeader=document.createElement('div');newHeader.append(header,text('small',[name,venue,assetT(perp?'Perpetuals':'Spot')].filter(Boolean).join(' · '),'asset-detail-muted'),price);if(headerNode.innerHTML!==newHeader.innerHTML)headerNode.replaceChildren(...newHeader.childNodes)
 if(!nav.children.length||nav.dataset.locale!==siteLocale){nav.dataset.locale=siteLocale;nav.replaceChildren(...sidebarTabs.map((key,index)=>{const button=text('button',st(key));button.type='button';button.id='asset-tab-'+index;button.setAttribute('role','tab');button.setAttribute('aria-controls',panel.id);button.onclick=()=>{if(assetTab===key)return;assetTab=key;try{localStorage.setItem('charts.asset.tab.v1',key)}catch{}updateAssetDetails(active,true);button.focus({preventScroll:true})};button.onkeydown=e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const n=e.key==='Home'?0:e.key==='End'?sidebarTabs.length-1:(index+(e.key==='ArrowRight'?1:-1)+sidebarTabs.length)%sidebarTabs.length;nav.children[n]?.click()};return button}))}
 for(const [index,key] of sidebarTabs.entries()){const b=nav.children[index];b.setAttribute('aria-selected',String(assetTab===key));b.tabIndex=assetTab===key?0:-1}
 panel.setAttribute('role','tabpanel');panel.setAttribute('aria-labelledby','asset-tab-'+sidebarTabs.indexOf(assetTab))
 const next=document.createElement('div');next.append(...tabContent[assetTab])
 if(changed||tabChanged||panel.innerHTML!==next.innerHTML){if(!panel.contains(document.activeElement)||tabChanged||changed)panel.replaceChildren(...next.childNodes)}
 if(mobileResearchVisible()&&!pageSleeping()&&connected&&listed){
  if(assetTab==='Order book'&&!assetBookRequest&&(!assetBookCache.get(coin)||now-assetBookCache.get(coin).at>30000)&&attemptDue('book:'+coin,now,15000))requestAnimationFrame(()=>{if(mobileResearchVisible()&&assetTab==='Order book'&&assetDetailCoin===coin&&!pageSleeping())bookButton.click()})
  if(assetTab==='Market'&&(perf.changes.some(x=>x.change===null)||riskMetrics.high52===undefined)&&!assetHistoryRequest&&!assetHistoryCache.has(coin)&&attemptDue('history:'+coin,now,30000))requestAnimationFrame(()=>{if(mobileResearchVisible()&&assetTab==='Market'&&assetDetailCoin===coin&&!pageSleeping())panel.querySelector('button')?.click()})
 }
 if(mobileResearchVisible()&&['Funds','Fundamentals'].includes(assetTab)&&!pageSleeping()&&!researchPending){const tab=assetTab,key=coin+':'+tab,cached=assetResearchCache.get(key);if((!cached||now-cached.at>(tab==='Funds'?300000:900000))&&attemptDue(key,now,30000))requestAnimationFrame(()=>{if(assetTab===tab&&assetDetailCoin===coin&&!pageSleeping())loadResearch(tab)})}

}
function describe(i) {
 if(!mobileWorkspace()||i===active)personalConnection?.updateTrade()
  const pane = state.panes[i]
  const mounted = charts[i]
  updatePaneMarketStats(i)
  updateAssetDetails(i)
  scheduleWalletMarkers(mounted)
  if(i===active)workspaceUX?.updateWelcome()
  const feed = getFeed(pane)
  const rows = feed?.rows ?? []
  const last = rows.at(-1)
  if(i===active){const shown=mounted.chart.observed?(mounted.chart.hovered()??mounted.chart.getDataList().at(-1)):(mounted.hoverRow??mounted.chart.getDataList().at(-1)??last),host=$('data-primary');const label=shown?st(mounted.hoverRow?'Historical candle':shown.closeTime>=Date.now()?'Forming candle':'Current candle'):'';const key=JSON.stringify([pane.coin,pane.period,shown?.timestamp,shown?.open,shown?.high,shown?.low,shown?.close,shown?.volume,label]);if(host.dataset.key!==key){host.dataset.key=key;host.replaceChildren();if(!shown)host.textContent=uiText('尚未加载行情。');else{const title=document.createElement('small');title.textContent=label+' · '+periodLabel(pane)+' · '+utc(shown.timestamp);host.append(title);const grid=document.createElement('div');grid.className='asset-candle-grid';for(const [k,n] of shown.scalar?[[uiText('最新值'),shown.value]]:[['O',shown.open],['H',shown.high],['L',shown.low],['C',shown.close],['VOL',shown.volume]]){const field=document.createElement('span');field.textContent=k+' '+(n===null?'—':mobileNumber(n));grid.append(field)}host.append(grid)}}}

  const gaps = feed?.gaps ?? []
  const retrying=connected&&mounted.error&&mounted.historyRetryAt&&feed?.historyError
  const status = retrying ? uiFormat`历史行情等待重试 · ${Math.max(0,Math.ceil((mounted.historyRetryAt-Date.now())/1000))} 秒` : mounted.error ? uiFormat`历史请求失败 · ${mounted.error}` :
    mounted.loading ? uiText('加载历史') :
    !connected ? uiText('未连接') :
    !isFinancial(pane.coin)&&!isBinance(pane.coin)&&socket?.readyState !== 1 ? uiText('行情推送离线') :
    feed?.liveAt ? uiText('已接收推送') : isFinancial(pane.coin) ? uiText('历史快照') : uiText('等待实时推送…')
  const finality = last && (candleState(last, Date.now()) === 'open' ? uiText('进行中') : uiText('区间已结束'))
  const fullTitle=isFinancial(pane.coin)||isBinance(pane.coin)||marketSource(pane.coin)==='spot'?marketDisplay(pane.coin)+' · '+periodLabel(pane)+' · '+uiText(CHART_TYPES[pane.chart.type])+' · '+marketVenue(pane.coin):pane.coin+' / USD · '+periodLabel(pane)+' · '+uiText(candleProjection(pane.chart)?pane.chart.type+uiText('（蜡烛投影）'):CHART_TYPES[pane.chart.type])+' · '+marketVenue(pane.coin)
  setText(mounted.title,positionResearch?trackingMarketDisplay(pane.coin)+' · '+periodLabel(pane):mobileWorkspace()?marketDisplay(pane.coin)+' · '+periodLabel(pane):fullTitle)
  mounted.title.title=uiText('选择市场')+' · '+fullTitle
  if(mounted.title.dataset.iconCoin!==pane.coin){mounted.title.dataset.iconCoin=pane.coin;mounted.title.parentElement?.querySelector('.pane-asset-icon')?.remove();const icon=createAssetIcon(marketEntry(pane.coin),state.layout>=9?14:18,{label:pane.coin});icon.classList.add('pane-asset-icon');mounted.title.before(icon)}
  if(mounted.chart.observed){describeObserved(i);setText(mounted.identity,marketVenue(pane.coin)+' · '+mounted.status.textContent);mounted.identity.hidden=false;return}
  setText(mounted.status,status)
  const receivedAt=Math.max(feed?.liveAt??0,feed?.snapshotAt??0,mounted.previewHistoryAt??0)
  const receipt=Number.isFinite(receivedAt)&&receivedAt>0?' · '+uiText('接收时间')+' '+utc(receivedAt).slice(0,16).replace('T',' ')+' UTC':''
  const contractNote=!isFinancial(pane.coin)&&!['spot','binance-spot'].includes(marketSource(pane.coin))&&['stock','etf'].includes(marketEntry(pane.coin).category)?' · '+pineText('非股票所有权','非股票所有權','Not share ownership'):''
  const compactIdentity=marketVenue(pane.coin)+' · '+status+contractNote
  const marketIdentity=marketDisplay(pane.coin)+' · '+periodLabel(pane)+' · '+marketVenue(pane.coin)+' · '+status+receipt+contractNote
  mounted.identity.dataset.compactIdentity=compactIdentity
  setText(mounted.identity,marketIdentity);mounted.identity.title=fullTitle+' · '+marketIdentity
  mounted.identity.hidden=false
  // Narrow panes hide their header status. Never leave an uninitialized chart
  // looking like a successful empty snapshot while the retry is pending.
  mounted.historyStatus.hidden=!!mounted.chart.getDataList().length
  mounted.canvas.classList.toggle('pane-no-history',!mounted.historyStatus.hidden)
  if(!mounted.historyStatus.hidden){
    const quote=quotes.get(pane.coin),quoteAt=quote?.receivedAt
    const quoteFresh=connected&&Number.isFinite(quoteAt)&&Date.now()-quoteAt<15000
    const text=periodLabel(pane)+' · '+(mounted.error||mounted.loading||!connected?status:pineText('暂无历史 K 线','暫無歷史 K 線','No historical candles'))+(quoteFresh?' · '+pineText('报价已接收，K 线尚未就绪','報價已接收，K 線尚未就緒','Quote received; candles not ready'):'')
    setText(mounted.historyStatus.firstChild,text)
    mounted.historyStatus.lastChild.hidden=mounted.loading
  }
  if (i !== active) return
  const detail = $('detail')
  if (!last) {
    setDetailLines([uiFormat`${market(pane.coin).id} · ${pane.period} · UTC。尚无蜡烛数据。`])
    return
  }
  if(isFinancial(pane.coin)){setDetailLines([pane.coin+' · '+periodLabel(pane)+' · '+uiText('历史快照'),rows.length+' · '+utc(rows[0].timestamp)+' — '+utc(last.timestamp),uiText(isScalarFinancial(pane.coin)?'最新值':'收盘价')+' '+(last.close??'—')+' · '+financialSymbol(pane.coin).source,...(mounted.pineReports??[]).map(r=>'Pine '+r.name+' · '+r.result.execution),...[...(mounted.pineErrors??[])].map(([name,error])=>'Pine '+name+' · '+error)]);return}
  const lines = [
    uiFormat`${market(pane.coin).id} · ${pane.period} · 成交价`,
    uiFormat`${rows.length} 根 · 首根开盘 ${utc(rows[0].timestamp)}`,
    uiFormat`末根 ${utc(last.timestamp)} 至 ${utc(last.closeTime)}（含结束毫秒）`,
    uiFormat`${finality} · 按浏览器时钟判断，来源未提供最终确认。`,
    uiFormat`内部缺口 ${gaps.length} 处${gaps.length ? uiFormat` · 首处预期 ${utc(gaps[0].expected)}，实际 ${utc(gaps[0].actual)}` : ''}。覆盖范围以外未验证。`,
  ]
  if(walletFillFeed.active){const w=walletFillFeed.status();lines.push(uiText('钱包成交')+' · '+walletFillFeed.fills(pane.coin).length+' · '+uiText('账户')+' '+w.ready+'/'+w.accounts+(w.catalogError?' · '+uiText('子账户查询失败'):w.discoveryPending?' · '+uiText('正在查询子账户'):'')+(w.errors?' · '+uiText('部分成交查询失败'):'')+' · '+uiText('每账户最近2000笔起始记录，后续增量更新')+(w.partial?' · '+uiText('历史受接口上限限制'):''))}
  if(pane.chart.type==='heikin')lines.unshift(uiText('Heikin Ashi 合成显示 · ')+(pane.chart.haIndicators==='displayed'?uiText('显示指标默认使用 HA 合成 OHLC，可逐实例选择原始数据'):pane.chart.haIndicators==='raw'?uiText('显示指标默认使用原始 OHLC，可逐实例选择合成数据'):uiText('指标暂隐藏'))+uiText(' · 下列详情、研究、提醒使用原始真实K线 · 以当前可用窗口首根为递归种子。'))
  if(pane.chart.scale==='indexed100')lines.unshift(uiText('Indexed100 基准价格 ')+(pane.chart.indexBase??uiText('待设定'))+uiText(' = 100 · 原始价格和指数同时显示于数据窗口；绘图按真实价格保存'))
  if(mounted.hoverData)lines.push(...mounted.hoverData)
  for(const report of mounted.pineReports??[])lines.push('Pine '+report.name+' · '+(report.auto?uiText('自动更新')+(report.input.forming?uiText('（形成中）'):''):uiText('冻结已结束数据'))+' '+report.input.count+uiText(' 根 · ')+utc(report.input.last)+' · '+report.result.execution+(report.result.historicalLookahead?' · '+pineText('历史未来数据风险，不可用于交易信号','歷史未來資料風險，不可用於交易訊號','Historical lookahead bias; not a trading signal'):'')+uiText(' · 外部数值/成交对照未验证'))
  for(const [name,error] of mounted.pineErrors??[])lines.push('Pine '+name+' · '+error)
  if(groupComparison(pane))lines.push(uiText('比较基准')+' · '+(mounted.comparisonBase?utc(mounted.comparisonBase.timestamp):uiText('无共同已观察基准'))+' · '+uiText(pane.comparisonView.basis==='fixed'?'固定基准':'可见区间'))
  for(const c of mounted.comparisons??[]){
    if(c.setting.visible===false)continue
    const a=c.anchor
    const local=c.setting.localId?getLocalMarket(c.setting.localId):null
    if(c.setting.localId)lines.push(uiText('比较 ')+(local?local.market.symbol+' · '+local.market.venue+' · '+local.market.currency+' · '+local.period+uiText(' · 本地快照 · ')+(local.calendar?uiText('声明日历 ')+local.calendar.source:uiText('日历未知')):uiText('本地快照未载入'))+' · '+(c.setting.alignment==='within'?uiText('区间内实际收盘，不同时报价'):uiText('精确UTC匹配')))
    if(c.setting.mode==='axis'){lines.push(uiText('比较 ')+c.setting.coin+uiText(' · 主图独立 ')+(local?.market.currency??'USD')+uiText(' 轴 · 仅可见区间实际价格'));continue}
    lines.push(uiText('比较 ')+c.setting.coin+' · '+(c.setting.mode==='return'?uiText('共同收益基准映射到主图价格'):uiText('独立价格轴'))+' · '+(a?uiText('基准 ')+utc(a.timestamp)+uiText(' 主图 ')+a.primary+uiText(' / 比较 ')+a.secondary:uiText('无共同已观察基准')))
  }
  if(pane.customMinutes){const a=aggregateChartMinutes(rows,pane.customMinutes);lines.unshift(uiText('自定义 ')+pane.customMinutes+uiText('m · 1m 原始K线聚合 ')+a.rows.length+uiText(' 根；排除不完整 ')+a.excluded.length+uiText(' 桶 · 研究和提醒仍使用原始1m')) }
  if (feed?.rejected || feed?.duplicates) lines.push(uiFormat`已过滤 ${feed.rejected} 条无效记录，合并 ${feed.duplicates} 条重复记录。`)
  if (feed?.snapshotAt) lines.push(uiFormat`历史接收 ${utc(feed.snapshotAt)}`)
  if (feed?.olderAt) lines.push(uiFormat`更早历史接收 ${utc(feed.olderAt)}`)
  if (feed?.liveAt) lines.push(uiFormat`最近推送接收 ${utc(feed.liveAt)}`)
  if (feed?.repairStatus) lines.push(feed.repairStatus)
  setDetailLines(lines)
}

function describeObserved(i){
 const m=charts[i],v=m.chart,coverage=v.coverage??{},rows=v.rows
 if(candleProjection(m.spec)){
  const source=v.candles??[],mode=eventSettings(m.spec).sourceMode
  setText(m.status,(m.replay?uiText('冻结回放'):m.imported?uiText('冻结快照'):uiText('蜡烛投影'))+' · '+source.length+uiText(' 根 / ')+rows.length+uiText(' 图形')+(v.error?' · '+v.error:''))
  if(i===active){const row=v.hovered();setDetailLines([uiText('蜡烛价格投影 ')+mode+uiText(' · 仅已结束蜡烛；OHLC 顺序为显式假设，不是真实逐笔成交或成交路径'),uiText('算法 ')+CANDLE_EVENT_VERSION,uiText('源窗口 ')+(source.length?utc(source[0].timestamp)+' / '+utc(source.at(-1).timestamp):'—'),uiText('缺口分段；固定源种子 · 修订 ')+(coverage.revision??0)+' · '+(coverage.change??uiText('冻结'))+uiText(' · 容量排除 ')+(coverage.overflow??0)+uiText(' · 不保证交易所完整覆盖'),...(m.replay?[uiText('回放 ')+m.replay.index+'/'+m.replay.trades.length]:[]),...(row?[uiText('结构 ')+row.id,'O/H/L/C '+[row.open,row.high,row.low,row.close].join(' / '),uiText('蜡烛阶段引用 ')+row.sourceRefs.length]:[]),...(v.error?[v.error]:[])])}
  return
 }
 const label=m.replay?uiText('冻结回放'):m.imported?uiText('冻结快照'):!connected?uiText('离线观察'):(!isBinance(state.panes[i].coin)&&socket?.readyState!==1)?uiText('推送未连接'):coverage.loading?uiText('获取最近逐笔'):uiText('实时观察段')
 setText(m.status,label+' · '+v.trades.length+(isAggregateTradeCoverage(coverage)?' aggTrade / ':uiText(' 笔 / '))+rows.length+uiText(' 图形')+(v.error?' · '+v.error:''))
 if(i!==active)return
 const hovered=v.hovered(),bin=hovered?.hoverBin,refs=bin?.sourceRefs??hovered?.sourceRefs??hovered?.levels?.flatMap(x=>x.sourceRefs)??[]
 const lines=[
  isBinance(state.panes[i].coin)?coverage.source??'Binance · '+uiText('真实交易所成交 · 不保证完整历史/交易所全序 · 不以合成价格撮合'):uiText('真实交易所成交 · 不保证完整历史/交易所全序 · 不以合成价格撮合'),
  uiText('事件索引：交易所时间 + 成交ID + 结构序号；同毫秒可多结构。'),
  uiText('段 ')+(coverage.segmentId??'—')+uiText(' · 修订 ')+(coverage.revision??0),
  uiText('算法 ')+(v.rows.at(-1)?.algorithmVersion??(PROFILE_TYPES.has(m.spec.type)?PROFILE_VERSION:EVENT_CHART_VERSION)),
  v.trades.length?uiText('观察起止 ')+utc(v.trades[0].time)+' / '+utc(v.trades.at(-1).time):uiText('等待成交数据'),
  uiText('迟到排除 ')+(coverage.late??0)+uiText(' · ID冲突 ')+(coverage.conflicts??0)+uiText(' · 上限排除 ')+(coverage.overflow??0),
  coverage.seedError?uiText('最近历史未取得：')+coverage.seedError:uiText('历史仅限真实返回/导入的观察成交'),
  ...(coverage.segmentCount?[uiText('合并观察轮廓 ')+coverage.segmentCount+uiText(' 段 · 边界间隔 ')+coverage.gapMs+uiText(' ms · 重叠 ')+coverage.overlaps+uiText(' · 去重 ')+coverage.duplicateCount+uiText(' · 非连续覆盖')]:[]),
  ...(coverage.disconnect?[uiText('断流：本段不证明连续覆盖')]:[]),
  ...(m.replay?[uiText('回放 ')+m.replay.index+'/'+m.replay.trades.length+uiText('，未来成交未输入图表')]:[]),
  ...(v.error?[uiText('参数/计算错误：')+v.error]:[])
 ]
 if(hovered){
  lines.push(uiText('当前结构ID ')+hovered.id)
  if(bin)lines.push(uiText('价箱 ')+bin.low+' – '+bin.high+(bin.sourceRefs.length?uiText(' · 主动买 ')+bin.buy+uiText(' · 主动卖 ')+bin.sell+uiText(' · 未知 ')+bin.unknown+uiText(' · 已知Delta ')+bin.knownDelta+uiText(' · 完整Delta ')+(bin.delta??uiText('未知'))+' · TPO '+bin.tpo:uiText(' · 未观察到成交；不能确认零成交')))
  else if(!hovered.levels){lines.push('O '+hovered.open+' H '+hovered.high+' L '+hovered.low+' C '+hovered.close+' · '+(hovered.confirmed?uiText('已确认'):uiText('形成中')));if(hovered.boxMethod)lines.push(uiText('箱参数 ')+hovered.boxMethod+uiText(' · 固定于本观察段 ')+hovered.boxSize+uiText(' · 算法 ')+hovered.algorithmVersion)}
  else if(!hovered.frames)lines.push(uiText(' · 完整Delta ')+(hovered.delta??uiText('未知/不适用')))
  if(hovered.levels){
   const va=m.spec.type==='tpo'?hovered.tpoArea:hovered.volumeArea,ib=hovered.initialBalance
   lines.push('POC '+(va?.poc??'—')+' · VAH '+(va?.vah??'—')+' · VAL '+(va?.val??'—'))
   if(hovered.frames){const f=hovered.frames.at(-1);lines.push(uiText('初始平衡（观察值） ')+(ib?ib.low+' – '+ib.high:'—'));if(f)lines.push('CVD '+uiText('已知 ')+f.knownCvd+' · '+uiText('完整 ')+(f.cvd??uiText('未知')))}
   else lines.push('CVD '+uiText('已知 ')+hovered.knownCvd+' · '+uiText('完整 ')+(hovered.cvd??uiText('未知')))
   const end=hovered.end??hovered.timestamp+Math.min(m.interval,86400000)
   lines.push(v.trades.at(-1)?.time>=end?uiText('历史观察区间（不保证完整）'):uiText('观察尚未覆盖区间结束'))
  }
  lines.push(uiText('来源引用 ')+refs.length+(isAggregateTradeCoverage(coverage)?' aggTrade；可导出快照复算':uiText(' 笔；可用逐笔证据或导出快照复算')))
 }
 setDetailLines(lines)
}
function updateReplayControls(){
 const m=charts[active],r=m?.replay
 $('observed-step').textContent=candleProjection(m?.spec??{})?uiText('下一根'):isAggregateTradeCoverage(m?.chart.coverage)?'aggTrade +1':uiText('下一笔')
 $('observed-replay').textContent=r?uiText('结束回放'):uiText('开始回放')
 $('observed-import').textContent=m?.imported?uiText('退出快照'):uiText('载入快照')
 $('observed-step').disabled=!r||r.index>=r.trades.length
 $('observed-play').disabled=!r||r.index>=r.trades.length
 $('observed-play').textContent=r?.timer?uiText('暂停'):uiText('播放')
}
function coverageOf(f){
 return {segmentId:f.segmentId,revision:f.revision,loading:!f.ready,late:f.late,conflicts:f.conflicts,overflow:f.overflow,seedError:f.seedError??null,disconnect:f.disconnect??false,rollover:f.rollover??false,source:isBinance(f.trades[0]?.coin??f.coin)?(f.coin.includes(':USDM:')?'Binance USD-M individual @trade public WebSocket + recent trades REST; limited observed coverage':'Binance Spot individual trade stream + recent trades; limited observed coverage'):'Hyperliquid WS trades + recentTrades; observed only'}
}
function paintTradeFeed(coin){
 const f=tradeFeeds.get(coin)
 if(!f)return
 for(const [i,m] of charts.entries())if(m.chart.observed&&!candleProjection(m.spec)&&state.panes[i].coin===coin&&!m.replay&&!m.imported){
  if(m.tradeRevision!==f.revision||m.tradeSegment!==f.segmentId||m.tradeReady!==f.ready||m.tradeDisconnected!==f.disconnect){
   m.tradeRevision=f.revision;m.tradeSegment=f.segmentId;m.tradeReady=f.ready;m.tradeDisconnected=f.disconnect
   m.chart.setTrades(f.trades,coverageOf(f))
  }
  describe(i)
 }
 for(const [i,m] of charts.entries())if(!m.chart.observed&&state.panes[i].coin===coin&&m.drawings.hasProfiles())m.drawings.refreshProfiles()
}
function archiveTradeSegment(coin,f,extra={}){
 const archive=tradeArchives.get(coin)??[]
 if(!archive.some(x=>x.coverage.segmentId===f.segmentId)){
  archive.push({trades:[...f.trades],coverage:{...coverageOf(f),...extra}});tradeArchives.set(coin,archive.slice(-8))
 }
}
function flushTradeFeeds(){
 tradeRenderTimer=null
 for(const [coin,f] of tradeFeeds){
  if(!f.ready||!f.pending.length)continue
  const batch=f.pending.splice(0)
  try{const {current,completed}=rotateObserved(f,batch);if(completed){archiveTradeSegment(coin,completed,{reason:'capacity rollover'});Object.assign(f,current,{segmentId:coin+':'+Date.now()+':'+crypto.randomUUID(),revision:0,rollover:true})}else Object.assign(f,current);f.revision++}
  catch(e){f.seedError=uiText('成交ID冲突或无效批次：')+e.message;f.revision++}
  paintTradeFeed(coin)
 }
}
function queueTrades(data){
 if(!Array.isArray(data))return
 for(const coin of new Set(data.map(x=>x?.coin).filter(x=>typeof x==='string'))){
  const f=tradeFeeds.get(coin)
  if(!f||!subscribed.has('trades:'+coin)||f.stream!==socket)continue
  const receivedAt=Date.now(),batch=normalizeTrades(data,coin).map(t=>({...t,receivedAt}))
  if(!batch.length)continue
  observePineTrades(coin,batch)
  const capacity=Math.max(0,25000-f.pending.length)
  f.pending.push(...batch.slice(0,capacity));f.overflow+=Math.max(0,batch.length-capacity)
 }
 if(tradeRenderTimer===null)tradeRenderTimer=setTimeout(flushTradeFeeds,250)
}
async function seedTradeFeed(coin){
 const stream=isBinance(coin)?binance:socket,session=connection,existing=tradeFeeds.get(coin)
 if(existing?.stream===stream&&!existing.disconnect)return
 if(existing?.trades?.length)archiveTradeSegment(coin,existing,{disconnect:true,reason:'reconnect'})
 existing?.seedController?.abort()
 const f={coin,stream,segmentId:coin+':'+Date.now()+':'+crypto.randomUUID(),revision:0,trades:[],pending:[],ready:false,late:0,conflicts:0,overflow:0,disconnect:false,seedController:isBinance(coin)?null:new AbortController()}
 tradeFeeds.set(coin,f);paintTradeFeed(coin)
 let seed=[]
 try{
  const raw=isBinance(coin)?await binance.recentTrades(coin):await api({type:'recentTrades',coin},false,false,false,f.seedController.signal)
  if(!Array.isArray(raw))throw Error(uiText('返回格式不支持'))
  seed=normalizeTrades(raw,coin).map(t=>({...t,receivedAt:Date.now()}))
  if(raw.length&&!seed.length)throw Error(uiText('无有效成交'))
 }catch(e){f.seedError=e.message}
 if(f.seedController?.signal.aborted||session!==connection||(!isBinance(coin)&&stream!==socket)||tradeFeeds.get(coin)!==f)return
 f.seedController=null
 try{f.trades=canonicalTrades([...seed,...f.pending]);if(f.trades.length>25000){f.overflow+=f.trades.length-25000;f.trades=f.trades.slice(0,25000)}}
 catch(e){f.seedError=uiText('初始成交冲突：')+e.message;f.conflicts++;f.trades=[]}
 f.pending=[];f.ready=true;f.revision++;paintTradeFeed(coin)
}
function stopReplay(m){if(m?.replay?.timer)clearInterval(m.replay.timer);if(m?.replay)m.replay.timer=null}
function markTradeDisconnect(includeBinance=true){
 for(const [coin,f] of tradeFeeds){if(!includeBinance&&isBinance(coin))continue;f.seedController?.abort();f.disconnect=true;f.revision++;paintTradeFeed(coin)}
}
function selectPane(i,{gridReady=false}={}) {
  if(active!==i){clearMobileReadout(charts[active]);if(charts[active])showDrawingQuick(charts[active],null);charts[active]?.cancelFreeDraw?.();charts[active]?.drawings.cancelDraft();$('workspace-hint').textContent=''}
  flushMobileChart(charts[i],i)
  active = i
  charts.forEach((mounted, index) => mounted.el.classList.toggle('selected', index === i))
  charts.forEach(mounted=>syncMobileChartLegend(mounted))
  updateToolbar()
  workspaceUX?.update()
  if(!gridReady&&layoutViewMode==='tabs'&&focusedPane===null)applyGrid()
  else if(mobileWorkspace())updateMobileNavigation()
  describe(i);quickTrade?.refresh();leaderAccountPanel?.request();if(positionResearch&&$('deeplink-bar'))deepLinkBarUpdate()
  if(liveBookInstance&&liveBookInstance.coin!==state.panes[i]?.coin)subscriptions()
}

function addIndicator(mounted, setting,slot) {
 const index=charts.indexOf(mounted),alias='PE_INST_'+index+'_'+(mounted.indicatorSerial=(mounted.indicatorSerial??-1)+1)
 const source=setting.source??(mounted.spec.haIndicators==='raw'?'raw':'displayed')
 registerSharedInstance(klinecharts,setting.name,alias,{interval:mounted.interval,source,onCalc:(result,error)=>{if(setting.visible===false)return;const opts={trigger:'auto',once:true};builtinUsage(setting.name,'attempt',opts);if(error)builtinUsage(setting.name,'failure',{...opts,error:usageError(error)});else if(result?.some(row=>Object.values(row??{}).some(Number.isFinite))){builtinUsage(setting.name,'success',opts);builtinUsage(setting.name,'use',opts)}}})
 const cfg=indicatorDefinitions[setting.name];let params=cfg?chartIndicator(setting).calcParams:setting.calcParams??[12,2]
 if(setting.name==='KLINE_SMA'){try{instanceIndicatorRows([],setting.name,params,1)}catch{params=[12,2]}}
 const auto=cfg?.main===true||['MA','EMA','SMA','BOLL','SAR','BBI','KLINE_SMA','WMA','DONCHIAN','VWAP','AVP','HMA','SUPERTREND','ICHIMOKU','KELTNER'].includes(setting.name)
 const main=setting.placement==='main'||(setting.placement!=='separate'&&auto)
 // Price overlays follow the market's price precision; bounded oscillators (RSI 45.03, not 45.031192) use 2 decimals.
 const bounded=/^(RSI|STOCH|STOCHRSI|KDJ|CCI|MFI|WR|ADX|DMI|CMO|TSI|BIAS|PSY|ROC|MTM|AO|VR|BRAR|CR|DMA|TRIX|OBV|EMV|PVT|AROON|ULTOSC|CHOP|RSI_[A-Z_]+)$/.test(setting.name)
 const spec={name:alias,calcParams:[...params],visible:setting.visible??true,...(main?{precision:mounted.chart.getPriceVolumePrecision().price}:bounded?{precision:2}:{})}
 const base=mounted.chart.getStyles().indicator,lines=base.lines.map((_,i)=>({...base.lines[(i+slot*2)%base.lines.length],...(setting.color?{color:setting.color}:{})}))
 spec.styles={lines,...(setting.color?{circles:base.circles.map(x=>({...x,upColor:setting.color,downColor:setting.color,noChangeColor:setting.color}))}:{})}
 // Without a user-sized pane, keep sub-panes compact on short screens so candles keep
 // the space (KLineChart's 100px default took 40% of a phone chart).
 const height=subplotHeight(state.panes[index],subplotKey(state.panes[index],setting))??defaultSubplotHeight();
 const id=mounted.chart.createIndicator(spec,main,main?{id:'candle_pane'}:{dragEnabled:true,...(height?{height}:{})});(mounted.indicatorVisuals??=[]).push({alias,id,setting,slot,main,precision:main?spec.precision:undefined})
 if(main&&!mobileWorkspace())installLegendIcons(mounted,alias)
}
// TradingView habit: hovering the chart shows edit / hide / remove beside each price-pane
// indicator legend. The icons trigger the same buttons as the layer menu.
function legendIcon(id,icon){return {id,position:'middle',marginLeft:id==='edit'?6:2,marginTop:1,paddingLeft:3,paddingRight:3,paddingTop:1,paddingBottom:1,size:12,fontFamily:'system-ui,-apple-system,Segoe UI,sans-serif',icon,color:'#8b98a9',activeColor:'#e2e8f2',backgroundColor:'transparent',activeBackgroundColor:'rgba(54,124,233,.22)'}}
function installLegendIcons(mounted,alias){
 const indicator=mounted.chart.getIndicatorByPaneId('candle_pane',alias),prev=indicator?.createTooltipDataSource
 if(!mounted.legendHoverWatch){mounted.legendHoverWatch=true;mounted.el?.addEventListener('pointerenter',()=>{mounted.pointerInside=true});mounted.el?.addEventListener('pointerleave',()=>{mounted.pointerInside=false})}
 try{mounted.chart.overrideIndicator({name:alias,createTooltipDataSource:args=>{
  const base=prev?.(args)??{}
  if(!mounted.pointerInside&&args.crosshair?.paneId!=='candle_pane')return {...base,icons:[]}
  return {...base,icons:[legendIcon('edit','⚙'),legendIcon('hide',args.indicator?.visible===false?'○':'◉'),legendIcon('remove','✕')]}
 }},'candle_pane')}catch{}
}
function legendIconClick(mounted,event){
 if(event?.paneId!=='candle_pane')return
 const visual=mounted.indicatorVisuals?.find(v=>v.alias===event.indicatorName);if(!visual)return
 const row=[...document.querySelectorAll('.chart-layer')].find(r=>r.layerSetting===visual.setting)
 const button=row?.querySelector({edit:'.chart-layer-title',hide:'.chart-layer-visibility',remove:'.chart-layer-remove'}[event.iconId])
 if(button&&!button.disabled)button.click()
}

// The native separator changes both neighbouring pane heights. Capture all
// existing indicator subpanes by persisted instance key, not ephemeral chart IDs.
function captureSubplotHeights(m){
 const i=charts.indexOf(m),pane=state.panes[i];if(i<0||!pane||m.chart.observed||m.landscapeVolume)return
 const entries=[...(m.indicatorVisuals??[]).map(v=>({id:v.id,key:subplotKey(pane,v.setting)})),...(m.pineReports??[]).map(v=>({id:v.paneId,key:'pine:'+v.name}))]
 let changed=false
 for(const {id,key} of entries){if(!id||id==='candle_pane'||!key)continue;const height=m.chart.getSize(id)?.height;if(Number.isFinite(height)&&height>0&&Math.round(height)!==subplotHeight(pane,key))changed=storeSubplotHeight(pane,key,height)||changed}
 if(changed){clearTimeout(m.subplotSaveTimer);m.subplotSaveTimer=setTimeout(()=>{if(charts.includes(m))persist()},120)}
}
// Use the chart library's actual plot bounds, excluding the price axis.
const subplotLegendStyle={indicator:{tooltip:{offsetTop:36}}}
function syncMobileChartLegend(m,force=false){
 if(m.chart.observed)return
 const mobile=document.body.classList.contains('mobile-workspace')
 // In 3+ chart desktop layouts only the active pane keeps its always-on OHLC/indicator
 // legend; the others show it on hover so the text no longer sits on top of the candles.
 const compact=!mobile&&state.layout>=3&&charts.indexOf(m)!==active
 const mode=mobile?'mobile':compact?'compact':'full'
 if(!force&&m.mobileLegendMode===mode)return
 const styles=m.chart.getStyles()
 m.desktopLegendRules??={candle:styles.candle.tooltip.showRule,indicator:styles.indicator.tooltip.showRule}
 m.mobileLegendMode=mode
 const rule=key=>mobile?'none':compact?'follow_cross':m.desktopLegendRules[key]
 m.chart.setStyles({candle:{tooltip:{showRule:rule('candle')}},indicator:{tooltip:{showRule:rule('indicator')}}})
 if(!mobile)clearMobileReadout(m)
}
function syncLandscapeVolume(m,dual){
 if(m.chart.observed||!dual&&!m.landscapeVolume)return
 const sub=[...m.chart.getIndicatorByPaneId()].filter(([id])=>id!=='candle_pane')
 const volume=dual&&sub.length===1&&sub[0][1].size===1?(m.indicatorVisuals??[]).find(v=>v.id===sub[0][0]&&v.setting.name==='VOL'&&v.setting.visible!==false):null
 const saved=m.landscapeVolume
 if(saved&&saved.id!==volume?.id){
  if(sub.some(([id])=>id===saved.id))m.chart.setPaneOptions({id:saved.id,height:saved.height})
  m.landscapeVolume=null
 }
 if(!volume||m.landscapeVolume)return
 const id=volume.id,height=m.chart.getSize(id,'main')?.height
 if(!Number.isFinite(height)||height<=42)return
 m.landscapeVolume={id,height}
 m.chart.setPaneOptions({id,height:42})
}
// A manually panned price axis keeps its value range when the pane height changes (a
// docked Trade panel, a layout switch), which can leave the latest candles off-screen.
// Restore auto-fit only in that case; a pan that still shows the latest price is kept.
function keepLatestInView(m){
 const chart=m?.chart;if(!chart||chart.observed)return
 const axis=chart.getDrawPaneById?.('candle_pane')?.getAxisComponent?.()
 if(!axis||axis.getAutoCalcTickFlag?.())return
 const r=axis.getRange?.(),last=chart.getDataList().at(-1)
 if(!r||!last||![r.realFrom,r.realTo,last.high,last.low].every(Number.isFinite))return
 if(last.low>r.realTo||last.high<r.realFrom)resetPanePrice(m)
}
function resetPanePrice(m){if(resetPriceAxis(m.chart)){scheduleWalletMarkers(m);scheduleComparisonRefresh(m,true)}}
function openMobileChartData(m){
 const r=m.chart.getDom('candle_pane','main')?.getBoundingClientRect(),range=m.chart.getVisibleRange()
 if(!r||!m.chart.getDataList().length)return
 const index=Math.min(m.chart.getDataList().length-1,Math.ceil(range.to)-1),point=m.chart.convertToPixel([{dataIndex:index}],{paneId:'candle_pane'})?.[0]
 m.mobileReading=true;readMobileAt(m,r.left+Math.max(2,Math.min(r.width-2,point?.x??r.width/2)),r.top+r.height/2)
}

function layoutLayerControls(m){
 const bounds=m.canvas.getBoundingClientRect()
 for(const group of m.layerBar.children){
  const plot=m.chart.observed?m.canvas:m.chart.getDom(group.dataset.plotId,'main')
  const r=plot?.getBoundingClientRect()
  group.hidden=!r||r.width<1||r.height<1||!bounds.width||!bounds.height
  if(group.hidden)continue
  const top=Math.max(0,r.top-bounds.top),left=Math.max(0,r.left-bounds.left),width=Math.min(r.width,bounds.width-left)
  group.style.top=(top+3)+'px';group.style.left=(left+3)+'px';group.style.width=Math.max(0,width-6)+'px'
  const control=group.querySelector('.chart-layer-menu-toggle'),menu=group.querySelector('.chart-layer-menu')
  if(control&&menu){
   const controlHeight=control.offsetHeight||34,below=bounds.height-top-controlHeight-8,above=top-5
   const upward=below<Math.min(180,menu.scrollHeight||180)&&above>below
   group.classList.toggle('layer-menu-up',upward)
   menu.style.maxHeight=Math.max(34,upward?above:below)+'px'
  }
 }
}
function setLayerMenuOpen(group,open){
 const button=group.querySelector('.chart-layer-menu-toggle'),menu=group.layerMenu??group.querySelector('.chart-layer-menu')
 if(button&&menu){menu.hidden=!open;button.setAttribute('aria-expanded',String(open));if(group.layerMenu)menu.parentElement.hidden=!open}
}
function closeLayerMenu(group){setLayerMenuOpen(group,false)}
document.addEventListener('pointerdown',e=>{
 for(const group of document.querySelectorAll('.chart-layer-group:has(.chart-layer-menu-toggle[aria-expanded="true"])'))
  if(!group.contains(e.target)&&!group.layerMenu?.parentElement.contains(e.target))closeLayerMenu(group)
})
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape')return
 for(const group of document.querySelectorAll('.chart-layer-group:has(.chart-layer-menu-toggle[aria-expanded="true"])'))closeLayerMenu(group)
})
// Each control targets one persisted instance, not its indicator type. Removing a
// layer must not recreate the chart, reset its viewport or affect other panes.
function removePanePine(m,setting){
 const i=charts.indexOf(m);if(i<0)return
 const pane=state.panes[i];if(!pane.pine?.includes(setting))return
 pane.pine=pane.pine.filter(p=>p!==setting);pineUsage(setting,'remove')
 const key=m.pineKey?m.pineKey+':'+setting.name:null
 if(key){m.pineJobs?.delete(key);pineQueue.cancel(key)}
 m.pineRuns?.delete(setting.name);m.pineCapabilityFailures?.delete(setting.name);m.pineRepairs?.delete(setting.name);m.pineLive?.get(setting.name)?.stop('Removed');m.pineLive?.delete(setting.name);m.pineErrors?.delete(setting.name)
 for(const report of m.pineReports??[])if(report.name===setting.name&&report.paneId)m.chart.removeIndicator(report.paneId,report.alias)
 m.pineReports=(m.pineReports??[]).filter(r=>r.name!==setting.name)
 m.el.dataset.pineRendered=JSON.stringify(m.pineReports.filter(r=>r.paneId).map(r=>r.name));m.el.dataset.pineExecuted=JSON.stringify(m.pineReports.map(r=>r.name))
 refreshPineBarColors(m);if(m.pineHoverTip)m.pineHoverTip.hidden=true;m.hoverData=null;persist();updateLayerBar(m);describe(i);if(connected)subscriptions()
}
function updateLayerBar(m){
 const i=charts.indexOf(m);if(i<0)return
 const pane=state.panes[i],bar=m.layerBar,groups=new Map(),openPlots=new Set([...m.el.querySelectorAll('.chart-layer-group:has(.chart-layer-menu-toggle[aria-expanded="true"])')].map(g=>g.dataset.plotId))
 const restricted=m.chart.observed||m.spec.type==='heikin'&&(!m.spec.haIndicators||m.spec.haIndicators==='off')
 function remove(kind,setting){
  const at=charts.indexOf(m);if(at<0)return
  if(kind==='pine'){removePanePine(m,setting);return}
  const p=state.panes[at],list=kind==='indicator'?p.indicators:p.compares??[],index=list.indexOf(setting);if(index<0)return
  if(kind==='indicator'){
   builtinUsage(setting.name,'remove');
   const visual=m.indicatorVisuals?.find(v=>v.setting===setting)
   if(visual?.id)m.chart.removeIndicator(visual.id,visual.alias)
   m.indicatorVisuals=(m.indicatorVisuals??[]).filter(v=>v.setting!==setting)
  }else{
   const visual=m.comparisons?.find(v=>v.setting===setting)
   if(visual?.id)m.chart.removeIndicator(visual.id,visual.name)
   visual?.rail?.remove();m.comparisons=(m.comparisons??[]).filter(v=>v.setting!==setting)
  }
  list.splice(index,1);m.hoverData=null;if(kind==='compare'&&p.comparisonView&&!groupComparison(p)){delete p.comparisonView;reconfigureComparisons(at);return}persist();updateLayerBar(m);if(kind==='compare'){refreshComparisons(m,p);updateComparisonLegend(m)};if(at===active)updateToolbar();describe(at)
  if(kind==='compare'&&connected)refresh()
 }
 function chip(kind,setting,label,disabledDisplay){
  const row=document.createElement('div');row.className='chart-layer';row.dataset.kind=kind;row.dataset.name=kind==='compare'?setting.coin:setting.name;row.layerSetting=setting
  const title=document.createElement(kind==='pine'?'span':'button');title.type='button';title.className='chart-layer-title';title.textContent=label
  if(kind!=='pine'){title.title=uiText('编辑')+' '+label;title.setAttribute('aria-label',title.title);title.disabled=kind==='compare'&&disabledDisplay;title.onclick=()=>{selectPane(i);if(kind==='indicator')editIndicators(setting);else editComparison(i,setting)}}
  row.append(title)
  if(kind==='indicator'&&guideFor(setting.name)){
   const help=document.createElement('button');help.type='button';help.className='chart-layer-info';help.textContent='ⓘ';help.title=guideText('learn')+' · '+guideFor(setting.name).label;help.setAttribute('aria-label',help.title);help.disabled=disabledDisplay;help.onclick=()=>{selectPane(i);openIndicatorCenter(setting.name,setting)};row.append(help)
  }
  if(kind==='indicator'||kind==='compare'){
   const toggle=document.createElement('button');toggle.type='button';toggle.className='chart-layer-visibility'
   const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('width','16');svg.setAttribute('height','16');svg.setAttribute('fill','none');svg.setAttribute('stroke','currentColor');svg.setAttribute('stroke-width','1.7');svg.setAttribute('aria-hidden','true');const path=document.createElementNS(svg.namespaceURI,'path');path.setAttribute('d','M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z'+(setting.visible===false?' M3 3l18 18':''));svg.append(path);toggle.append(svg)
   toggle.title=uiText(kind==='indicator'?(setting.visible===false?'显示指标':'隐藏指标'):(setting.visible===false?'显示比较币种':'隐藏比较币种'))+' '+label;toggle.setAttribute('aria-label',toggle.title)
   toggle.setAttribute('aria-pressed',String(setting.visible!==false));toggle.disabled=disabledDisplay
   toggle.onclick=()=>{if(kind==='compare'){setComparisonVisibility(m,setting,setting.visible===false);return}setting.visible=setting.visible===false;const v=m.indicatorVisuals?.find(v=>v.setting===setting);if(v?.id)m.chart.overrideIndicator({name:v.alias,visible:setting.visible},v.id);persist();updateLayerBar(m)}
   row.append(toggle)
  }
  const close=document.createElement('button');close.type='button';close.className='chart-layer-remove';close.textContent='×';close.title=uiText(kind==='compare'?'移除比较市场':kind==='pine'?'移除已保存脚本':'移除指标')+' '+label;close.setAttribute('aria-label',close.title);close.onclick=async()=>{if(kind==='pine'&&!await confirmUI(close.title+'?'))return;remove(kind,setting)};row.append(close)
  if(disabledDisplay||setting.visible===false)row.classList.add('layer-hidden')
  const visual=kind==='indicator'?m.indicatorVisuals?.find(v=>v.setting===setting):m.comparisons?.find(v=>v.setting===setting)
  const plotId=kind==='pine'?(m.pineReports??[]).find(r=>r.name===setting.name)?.paneId??'candle_pane':visual?.id??'candle_pane'
  if(!groups.has(plotId))groups.set(plotId,[])
  groups.get(plotId).push(row)
 }
 for(const setting of pane.indicators){
  const cfg=indicatorDefinitions[setting.name],params=setting.calcParams??cfg?.params,label=(setting.name==='MA'?'SMA':setting.name==='KLINE_SMA'?'KLine SMA':setting.name)+(params?.length?' ('+params.join(', ')+')':'')
  chip('indicator',setting,label,restricted)
 }
 for(const setting of pane.compares??[])chip('compare',setting,comparisonLabel(setting),m.chart.observed||m.spec.type==='heikin'||setting.coin===pane.coin)
 for(const setting of pane.pine??[])if(m.pineReports?.some(r=>r.name===setting.name))chip('pine',setting,setting.name,false)
 const nodes=[]
 m.layerHeader.replaceChildren();m.layerHeader.hidden=true;m.layerPanel.replaceChildren();m.layerPanel.hidden=true
 for(const [plotId,rows] of groups){
  const group=document.createElement('div');group.className='chart-layer-group';group.dataset.plotId=plotId
  if(rows.length===1&&plotId!=='candle_pane'&&!mobileWorkspace()) {
   // Native legend already contains the indicator name and parameters.
   // Keep only the local editing controls; never duplicate that text.
   const row=rows[0],title=row.querySelector('.chart-layer-title')
   const icon=document.createElementNS('http://www.w3.org/2000/svg','svg');icon.setAttribute('viewBox','0 0 24 24');icon.setAttribute('width','15');icon.setAttribute('height','15');icon.setAttribute('fill','none');icon.setAttribute('stroke','currentColor');icon.setAttribute('stroke-width','1.7');icon.setAttribute('aria-hidden','true')
   const path=document.createElementNS(icon.namespaceURI,'path');path.setAttribute('d','M4 7h16M4 17h16M9 4v6M15 14v6');icon.append(path);if(row.dataset.kind==='pine')title.remove();else title.replaceChildren(icon);group.classList.add('chart-layer-subplot');group.append(row)
  }
  else{
   const toggle=document.createElement('button');toggle.type='button';toggle.className='chart-layer-menu-toggle';toggle.textContent=plotId!=='candle_pane'?rows.map(row=>row.querySelector('.chart-layer-title')?.textContent).filter(Boolean).join(' · ')+' ▾':uiText('图层')+' '+rows.length+' ▾'
   toggle.title=uiText('当前图表图层');toggle.setAttribute('aria-label',toggle.title+' '+rows.length);toggle.setAttribute('aria-expanded',String(openPlots.has(plotId)))
   const menu=document.createElement('div');menu.className='chart-layer-menu';menu.hidden=!openPlots.has(plotId);menu.append(...rows)
   toggle.onclick=()=>{const open=menu.hidden;for(const g of document.querySelectorAll('.chart-layer-group'))closeLayerMenu(g);setLayerMenuOpen(group,open);layoutLayerControls(m)}
   if(plotId==='candle_pane'){
    // Main chart legends are canvas text: keep both the collapsed control and
    // its expanded list outside the plot, rather than guessing text bounds.
    group.classList.add('chart-layer-header-group');group.layerMenu=menu
    const icon=document.createElementNS('http://www.w3.org/2000/svg','svg');icon.setAttribute('viewBox','0 0 24 24');icon.setAttribute('width','16');icon.setAttribute('height','16');icon.setAttribute('fill','none');icon.setAttribute('stroke','currentColor');icon.setAttribute('stroke-width','1.7');icon.setAttribute('aria-hidden','true')
    const path=document.createElementNS(icon.namespaceURI,'path');path.setAttribute('d','M12 3 3 8l9 5 9-5-9-5ZM3 12l9 5 9-5M3 16l9 5 9-5');icon.append(path);toggle.replaceChildren(icon,document.createTextNode(String(rows.length)))
    group.append(toggle);m.layerHeader.append(group);m.layerHeader.hidden=false
    m.layerPanel.append(menu);m.layerPanel.hidden=menu.hidden
    continue
   }
   group.append(toggle,menu)
  }
  nodes.push(group)
 }
 bar.replaceChildren(...nodes);bar.hidden=!nodes.length
 m.layerObserver?.disconnect()
 if(nodes.length){
  m.layerObserver??=new ResizeObserver(()=>layoutLayerControls(m))
  m.layerObserver.observe(m.canvas)
  if(!m.chart.observed)for(const id of new Set(['candle_pane',...m.chart.getIndicatorByPaneId().keys()])){
   const plot=m.chart.getDom(id,'main');if(plot)m.layerObserver.observe(plot)
  }
  layoutLayerControls(m)
 }
}

const showChartShare=createChartShareDialog({t:uiText,mobileWorkspace})
function shareChart(i,selected=null){
 const m=charts[i],p=state.panes[i]
 if(!m?.chart.getDataList().length){notice(uiText('请先加载图表行情'),true);return}
 try{
  const title=(marketSource(p.coin)==='spot'?marketDisplay(p.coin):p.coin+' / USD')+' · '+typeLabel(p.coin)+' · '+periodLabel(p)+' · '+uiText(CHART_TYPES[p.chart.type])
  const comparisonLabels=(m.comparisons??[]).filter(c=>c.setting.visible!==false).map(c=>({label:comparisonLabel(c.setting),color:c.setting.color}))
  const entry=marketEntry(p.coin),quote=entry.source==='spot'?entry.pair.split('/')[1]:'USD'
  const detail=selected?fillShareDetail(selected,{t:uiText,quote}):null
  const colors=palette(p.chart),base=captureChart(m,{title,detail,disclaimer:uiText('历史数据，不构成交易信号。'),comparisons:comparisonLabels,palette:colors,brand:document.querySelector('.charts-brand-icon')})
  const publicResearch=!!positionResearch||!!previewAddr&&new URLSearchParams(location.search).get('research_wallet')?.toLowerCase()===previewAddr.toLowerCase()
  const researchAddress=positionResearch?.address??(publicResearch?previewAddr:null)
  const source=positionResearch?{...m,walletMarkers:m.leaderLayer,positionBadge:null}:m
  const overlays=snapshotShareOverlays(source,{coin:p.coin,quote,includeMarkers:positionResearch?!!leaderChart:walletFillFeed.active,includePosition:!publicResearch&&accountFeed.active,formatAmount:(value,currency)=>['USD','USDC'].includes(currency)?'$'+positionMoney.format(value):positionAmount.format(value)+' '+currency})
  const fill=historicalFill?.coin===p.coin&&historicalFill.wallet===researchAddress?historicalFill:null
  if(selected){
   const marker=overlays.markers.find(f=>f.selected)
   if(!marker||!fill)throw Error('missing_historical_marker')
   overlays.markers=[{...marker,text:marker.side==='B'?'B':'S',amount:selected.price*selected.size}]
   overlays.position=null
  }
  const filename='PolyEase-'+p.coin.replace(/[^a-z0-9_-]/gi,'-')+'-'+periodLabel(p).replace(/[^a-z0-9_-]/gi,'-')+'.png'
  // Only an explicitly selected fill produces a fill link; the ordinary button shares the chart.
  const url=chartShareLink({coin:p.coin,period:p.period,customMinutes:p.customMinutes,wallet:researchAddress,fill:selected?fill:null,locale:siteLocale})
  const text=title+(comparisonLabels.length?' · '+comparisonLabels.map(c=>c.label).join(' / '):'')+(detail?'\n'+detail:'')+'\n'+uiText('历史数据，不构成交易信号。')+'\n'+url
  showChartShare(base,overlays,filename,text,colors,{url,markers:!!selected})
 }catch{notice(uiText('生成分享图片失败，请重试。'),true)}
}

// Use only the ordinary chart and wallet feeds. Never fetch additional candles
// or fills to satisfy a share request that falls outside their loaded history.
async function presentHistoricalFill(ref){
 const compose=location.hash==='#share-fill'
 let aligned=null
 for(let attempt=0;attempt<100;attempt++){
  await new Promise(resolve=>setTimeout(resolve,200))
  if(previewAddr!==ref.wallet)return
  const i=active,m=charts[i],pane=state.panes[i]
  if(!m||pane.coin!==ref.coin||pane.period!==ref.period||m.chart.observed)continue
  const rows=m.chart.getDataList(),index=containingIndex(rows,ref.time,m.interval)
  if(index<0)continue
  const fills=withProfileFillEvidence(walletFillFeed.fills(ref.coin),researchFillEvidence)
  const selected=selectedHistoricalFill(fills,ref)
  if(!selected)continue
  if(aligned!==m){m.chart.scrollToDataIndex(index);aligned=m;scheduleWalletMarkers(m);continue}
  paintWalletMarkers(m)
  if(!m.walletMarkers?.querySelector('[data-selected-fill]'))continue
  if(compose){history.replaceState(history.state,'',location.pathname+location.search);shareChart(i,selected)}
  return
 }
 notice(uiText('当前图表数据中无法核实此笔历史成交。'),true)
}

function comparisonLabel(setting){const x=setting.localId?getLocalMarket(setting.localId):null;return x?x.market.symbol+' · '+x.market.venue:setting.localId?uiText('本地快照'):marketDisplay(setting.coin)}
function compareRows(pane,setting){return setting.localId?(getLocalMarket(setting.localId)?.rows??[]):chartRows(pane,getFeed({coin:setting.coin,period:pane.period})?.rows??[])}
function groupComparison(pane){return !!pane.comparisonView&&(pane.compares??[]).some(c=>c.coin!==pane.coin&&c.mode==='return')}
function comparisonLineStyles(m,setting){return {lines:m.chart.getStyles().indicator.lines.map(x=>({...x,color:setting.color,size:setting.width??1.5,style:setting.lineType??'solid'}))}}
function applyComparisonAxis(m,pane){
 if(m.chart.observed||pane.chart.type==='heikin'||!groupComparison(pane))return
 // Raw price coordinates and raw OHLC are never transformed. Only the axis
 // labels and the mapped comparison price use the shared observed base.
 // Auto-sizing the comparison axis feeds its label width back into the
 // visible-bar count, which can repeatedly change the visible comparison base.
 // Reserve a stable axis gutter only on charts using a common comparison base.
 m.chart.setStyles({yAxis:{type:'normal',size:96},candle:{priceMark:{last:{text:{show:false}}}},crosshair:{horizontal:{text:{show:false}}}})
 const name='PE_COMPARE_AXIS_'+charts.indexOf(m)
 klinecharts.registerYAxis({name,createTicks:({defaultTicks})=>pane.comparisonView?comparisonTicks(defaultTicks,m.comparisonBase?.primary,pane.comparisonView.format):defaultTicks})
 m.chart.setPaneOptions({id:'candle_pane',axisOptions:{name}})
}
function comparisonValue(m,c,row){
 if(!row||c.setting.visible===false)return null
 const pane=state.panes[charts.indexOf(m)],r=matchComparisonRows([row],compareRows(pane,c.setting),c.setting.alignment)[0]
 return r?{price:r.close,return:comparisonReturn(r.close,c.anchor?.secondary),observedAt:r.closeTime??r.timestamp}:null
}
function comparisonReadout(m,row){
 const pane=state.panes[charts.indexOf(m)],v=pane.comparisonView,lines=[]
 if(groupComparison(pane))lines.push(pane.coin+' '+formatComparisonReturn(comparisonReturn(row.close,m.comparisonBase?.primary),v.format)+' · '+uiText('原价')+' '+mobileNumber(row.close))
 for(const c of m.comparisons??[]){if(c.setting.visible===false)continue;const value=comparisonValue(m,c,row);lines.push(comparisonLabel(c.setting)+' '+mobileNumber(value?.price)+(c.setting.mode==='return'?' · '+formatComparisonReturn(value?.return??null,v?.format):'')+(value&&c.setting.alignment==='within'?' · '+utc(value.observedAt):''))}
 return lines
}
function comparisonAtPixel(m,x,y){
 if(!m||m.chart.observed)return null
 const ch=m.chart,rows=ch.getDataList();let closest=null,best=7
 const distance=(a,b)=>{const dx=b.x-a.x,dy=b.y-a.y,f=Math.max(0,Math.min(1,((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy||1)));return Math.hypot(x-a.x-f*dx,y-a.y-f*dy)}
 for(const c of m.comparisons??[]){if(c.setting.visible===false)continue
  const rect=ch.getDom(c.id,'main')?.getBoundingClientRect();if(!rect||x<rect.left||x>rect.right||y<rect.top||y>rect.bottom)continue
  const ind=ch.getIndicatorByPaneId(c.id,c.name),index=ch.convertFromPixel([{x:x-rect.left,y:y-rect.top}],{paneId:c.id})?.[0]?.dataIndex
  if(!Number.isInteger(index))continue
  const matched=c.setting.mode==='axis'?matchComparisonRows(rows,compareRows(state.panes[charts.indexOf(m)],c.setting),c.setting.alignment):null
  const point=i=>{const value=matched?matched[i]?.close:ind?.result?.[i]?.value;if(!Number.isFinite(value))return null;const p=ch.convertToPixel({dataIndex:i,value},{paneId:c.id}),py=matched?c.axis?.toPixel(value):p.y;return Number.isFinite(py)?{x:rect.left+p.x,y:rect.top+py}:null}
  for(const j of [index-1,index]){const a=point(j),b=point(j+1);if(!a||!b)continue;const d=distance(a,b);if(d<best){best=d;closest=c.setting}}
 }
 return closest
}
function updateComparisonLegend(m){
 const pane=state.panes[charts.indexOf(m)],legend=m.comparisonLegend
 if(!legend||!pane)return
 const enabled=!m.chart.observed&&pane.chart.type!=='heikin',settings=enabled?(pane.compares??[]).filter(c=>c.coin!==pane.coin):[]
 legend.hidden=!settings.length
 if(!settings.length){legend.replaceChildren();return}
 const rows=m.chart.getDataList(),range=m.chart.getVisibleRange(),row=rows[Math.min(rows.length-1,Math.ceil(range.to)-1)],view=pane.comparisonView
 const old=new Map([...legend.querySelectorAll('.compare-chip')].map(b=>[b.dataset.coin??'@primary',b]))
 const wanted=[]
 if(groupComparison(pane)){
  const b=old.get('@primary')??document.createElement('button');b.className='compare-chip compare-primary';b.type='button';const primaryLabel=marketDisplay(pane.coin)+' '+formatComparisonReturn(comparisonReturn(row?.close,m.comparisonBase?.primary),view.format);if(b.dataset.iconCoin!==pane.coin||!b.firstChild){b.replaceChildren(iconLabel(marketEntry(pane.coin),primaryLabel,16));b.dataset.iconCoin=pane.coin}else setText(b.firstChild.lastChild,primaryLabel);b.title=uiText('比较基准')+' · '+(m.comparisonBase?utc(m.comparisonBase.timestamp):uiText('无共同已观察基准'));b.onclick=()=>{selectPane(charts.indexOf(m));openComparisonPicker(charts.indexOf(m))};wanted.push(b)
 }
 for(const setting of settings){
  const c=m.comparisons.find(v=>v.setting===setting),value=c?comparisonValue(m,c,row):null,b=old.get(setting.coin)??document.createElement('button');b.type='button';b.className='compare-chip';b.dataset.coin=setting.coin;b.setAttribute('aria-label',uiText('编辑比较币种')+' '+comparisonLabel(setting));b.style.setProperty('--compare-color',setting.color);b.classList.toggle('compare-hidden',setting.visible===false)
  if(!b.firstChild){const dot=document.createElement('i'),icon=createAssetIcon(marketEntry(setting.coin),16,{label:setting.coin}),label=document.createElement('span');b.append(dot,icon,label)}
  setText(b.lastChild,comparisonLabel(setting)+(setting.mode==='return'?' '+formatComparisonReturn(value?.return??null,view?.format):' '+mobileNumber(value?.price)))
  b.onclick=()=>{selectPane(charts.indexOf(m));editComparison(charts.indexOf(m),setting)}
  b.oncontextmenu=e=>{e.preventDefault();e.stopPropagation();b.click()}
  let host=b.parentElement?.classList.contains('compare-chip-host')?b.parentElement:null
  if(!host){host=document.createElement('div');host.className='compare-chip-host';host.append(b);const controls=document.createElement('div');controls.className='compare-hover-actions';for(const [glyph,action] of [['◉','visibility'],['⚙','edit'],['×','remove']]){const button=document.createElement('button');button.type='button';button.dataset.action=action;button.textContent=glyph;controls.append(button)}host.append(controls)}
  const hide=host.querySelector('[data-action=visibility]'),edit=host.querySelector('[data-action=edit]'),remove=host.querySelector('[data-action=remove]')
  hide.title=uiText(setting.visible===false?'显示比较币种':'隐藏比较币种');hide.title+=' '+comparisonLabel(setting);hide.setAttribute('aria-label',hide.title);hide.onclick=()=>setComparisonVisibility(m,setting,setting.visible===false)
  edit.title=uiText('编辑比较币种');edit.title+=' '+comparisonLabel(setting);edit.setAttribute('aria-label',edit.title);edit.onclick=()=>b.click()
  remove.title=uiText('移除比较市场');remove.title+=' '+comparisonLabel(setting);remove.setAttribute('aria-label',remove.title);remove.onclick=()=>{const at=charts.indexOf(m);pane.compares=pane.compares.filter(c=>c!==setting);if(!groupComparison(pane))delete pane.comparisonView;reconfigureComparisons(at)}
  wanted.push(host)
 }
 if(legend.children.length!==wanted.length||wanted.some((b,i)=>legend.children[i]!==b))legend.replaceChildren(...wanted)

}
function mountComparisons(m,pane,index){
 m.comparisons=[]
 if(m.chart.observed||m.spec.type==='heikin')return
 applyComparisonAxis(m,pane)
 for(const [slot,setting] of (pane.compares??[]).entries()){
  if(setting.coin===pane.coin)continue
  const name='PE_COMPARE_'+index+'_'+slot,independent=setting.mode==='price'
  if(setting.mode==='axis'){
   const rail=document.createElement('div');rail.className='independent-axis';rail.style.color=setting.color;rail.hidden=setting.visible===false;rail.setAttribute('aria-label',setting.coin+uiText(' 独立价格轴'))
   m.axisRails.append(rail)
   let lastKey
   const c={setting,name,rail,axis:null}
   registerIndependentComparison(klinecharts,name,(axis,height)=>{
    c.axis=axis
    const key=JSON.stringify([height,axis?.ticks]);if(key===lastKey)return;lastKey=key
    rail.style.height=height+'px';rail.replaceChildren()
    const title=document.createElement('b');title.textContent=comparisonLabel(setting);rail.append(title)
    for(const t of axis?.ticks??[]){const label=document.createElement('span');label.style.top=t.y+'px';label.textContent=Number(t.value.toPrecision(6)).toString();rail.append(label)}
   })
   c.id=m.chart.createIndicator({name,visible:setting.visible!==false,extendData:{rows:[],color:setting.color}},true,{id:'candle_pane'});if(c.id)m.comparisons.push(c)
   continue
  }
  registerComparison(klinecharts,name)
  const spec={name,shortName:comparisonLabel(setting)+(independent?uiText(' · 价格'):uiText(' · 共同基准')),visible:setting.visible!==false,extendData:{rows:[],mode:setting.mode,anchor:setting.anchor,group:groupComparison(pane)&&setting.mode==='return'},styles:comparisonLineStyles(m,setting)}
  const id=m.chart.createIndicator(spec,!independent,independent?undefined:{id:'candle_pane'})
  if(id)m.comparisons.push({setting,name,id,anchor:null,revision:null})
 }
}
function refreshComparisons(m,pane){
 if(!m.comparisons?.length){updateComparisonLegend(m);return}
 const primary=chartRows(pane,getFeed(pane)?.rows??[]),group=groupComparison(pane),view=pane.comparisonView
 const data=m.comparisons.map(c=>({coin:c.setting.coin,rows:compareRows(pane,c.setting),alignment:c.setting.alignment}))
 const update=(c,rows,options)=>{
  const raw=c.setting.localId?getLocalMarket(c.setting.localId)?.rows:getFeed({coin:c.setting.coin,period:pane.period})?.rows
  const signature=JSON.stringify(options),last=raw?.at(-1),first=raw?.[0]
  if(c.input?.raw===raw&&c.input?.last===last&&c.input?.first===first&&c.input?.length===raw?.length&&c.input?.signature===signature)return
  c.input={raw,last,first,length:raw?.length,signature}
  m.chart.overrideIndicator({name:c.name,extendData:{...options,rows:[...rows]}},c.id)
 }

 if(group){
  const range=m.chart.getVisibleRange(),fixed=view.basis==='fixed',prior=m.comparisonBase
  m.comparisonBase=commonComparisonBase(primary,data.filter((_,i)=>m.comparisons[i].setting.mode==='return'),{primaryCoin:pane.coin,from:range.from,to:range.to,anchor:fixed?view.anchor:null,prices:fixed?(view.prices??[]).filter(p=>!m.comparisons.some(c=>c.setting.coin===p.coin&&c.setting.localId)):[]})
  if(fixed&&m.comparisonBase){
   const {timestamp}=m.comparisonBase,prices=m.comparisonBase.prices.filter(p=>!m.comparisons.some(c=>c.setting.coin===p.coin&&c.setting.localId))
   if(view.anchor!==timestamp||JSON.stringify(view.prices)!==JSON.stringify(prices)){view.anchor=timestamp;view.prices=prices;persist()}
  }
  if(prior?.timestamp!==m.comparisonBase?.timestamp||prior?.primary!==m.comparisonBase?.primary){
   // Rebuild the tick labels without replacing any chart data or drawings.
   m.chart.setPaneOptions({id:'candle_pane',axisOptions:{name:'PE_COMPARE_AXIS_'+charts.indexOf(m)}})
  }
 }
 for(const [i,c] of m.comparisons.entries()){
  const rows=data[i].rows
  if(c.setting.mode==='axis'){update(c,rows,{color:c.setting.color,width:c.setting.width,lineType:c.setting.lineType,alignment:c.setting.alignment});continue}
  if(group&&c.setting.mode==='return'){
   const base=m.comparisonBase,secondary=base?.prices.find(p=>p.coin===c.setting.coin)?.price
   c.anchor=base&&secondary?{timestamp:base.timestamp,primary:base.primary,secondary}:null
   update(c,c.anchor?rows:[],{mode:'return',group:true,groupPending:!c.anchor,anchor:c.anchor?.timestamp??null,anchorPrices:c.anchor,alignment:c.setting.alignment});continue
  }
  const now=Date.now(),anchorInput=c.setting.mode==='return'&&!c.anchor&&!c.setting.anchorPrices?primary.filter(r=>r.closeTime<now):primary,anchorRows=c.setting.mode==='return'&&!c.anchor&&!c.setting.anchorPrices?rows.filter(r=>r.closeTime<now):rows
  const result=compareSeries(anchorInput,anchorRows,{mode:c.setting.mode,anchor:c.setting.anchor??c.anchor?.timestamp??null,anchorPrices:c.setting.anchorPrices??c.anchor,alignment:c.setting.alignment})
  if(result.anchor&&!c.anchor){c.anchor=result.anchor
    const closed=primary.find(r=>r.timestamp===result.anchor.timestamp)
    if(closed&&closed.closeTime<Date.now()){c.setting.anchor=result.anchor.timestamp;if(!c.setting.localId)c.setting.anchorPrices=result.anchor;persist()}
  }
  const anchor=c.setting.anchor??c.anchor?.timestamp??null
  if(c.setting.mode==='return'&&!result.anchor){update(c,[],{mode:c.setting.mode,anchor,alignment:c.setting.alignment});continue}
  update(c,rows,{mode:c.setting.mode,anchor,anchorPrices:c.setting.anchorPrices??c.anchor,alignment:c.setting.alignment})
 }
 updateComparisonLegend(m)
}
function scheduleComparisonRefresh(m,force=false){
 if(!m.comparisons?.length)return
 if(force===true){if(!m.comparisonTimer)m.comparisonTimer=setTimeout(()=>{m.comparisonTimer=null;scheduleComparisonRefresh(m,'flush')},250);return}
 if(m.comparisonFrame)return
 const r=m.chart.getVisibleRange(),key=r.from+':'+r.to;if(!force&&m.comparisonRangeKey===key)return;m.comparisonRangeKey=key
 m.comparisonFrame=requestAnimationFrame(()=>{m.comparisonFrame=null;const i=charts.indexOf(m);if(i>=0)refreshComparisons(m,state.panes[i])})
}
// Price axis that drops tick labels the last-price tag would cover (47,424.00 over
// 47,200.00). Linear scales only; percentage and log axes keep KLineChart's ticks.
const priceAxes=new Set()
function priceAxisName(i){
 const name='PE_PRICE_'+i
 if(!priceAxes.has(name)){priceAxes.add(name);klinecharts.registerYAxis({name,createTicks:({defaultTicks})=>lastPriceTicks(charts[i],defaultTicks)})}
 return name
}
function lastPriceTicks(m,ticks){
 try{
  const chart=m?.chart,type=chart?.getStyles?.()?.yAxis?.type??'normal',close=chart?.getDataList?.().at(-1)?.close
  if(type!=='normal'||!Number.isFinite(close)||ticks.length<2)return ticks
  const a=ticks[0],b=ticks.at(-1),va=Number(a.value),vb=Number(b.value)
  if(!Number.isFinite(va)||!Number.isFinite(vb)||va===vb)return ticks
  const y=a.coord+(close-va)*(b.coord-a.coord)/(vb-va)
  return ticks.filter(t=>Math.abs(t.coord-y)>=18)
 }catch{return ticks}
}
function reconfigureComparisons(i){
 const m=charts[i],p=state.panes[i];if(!m||!p||m.chart.observed||p.chart.type==='heikin')return
 const range=visibleTimes(m.chart,m.interval),barSpace=m.chart.getBarSpace()
 for(const c of m.comparisons??[]){m.chart.removeIndicator(c.id,c.name);c.rail?.remove()}
 m.comparisons=[];m.comparisonBase=null;m.comparisonRangeKey=null
 if(!groupComparison(p)){
  m.chart.setStyles(rendererStyles(effectiveColors(p.chart,palette(p.chart))));m.chart.setStyles({yAxis:{size:'auto'},candle:{priceMark:{last:{text:{show:true}}}},crosshair:{horizontal:{text:{show:true}}}})
  m.chart.setPaneOptions({id:'candle_pane',axisOptions:{name:p.chart.scale==='indexed100'?'PE_INDEX_'+i:priceAxisName(i)}})
 }
 mountComparisons(m,p,i);m.chart.setBarSpace(barSpace)
 if(range)alignTimeRange(m.chart,m.interval,range)
 updateLayerBar(m);refreshComparisons(m,p);persist();describe(i);if(connected)refresh()
}
function comparisonSpecs(targets=null){
 const result=new Map()
 for(const [i,m] of charts.entries())for(const c of m.comparisons??[]){
  if(targets&&!targets.includes(i))continue
  if(c.setting.localId)continue
  const spec={coin:c.setting.coin,period:state.panes[i].period,customMinutes:state.panes[i].customMinutes}
  if(isFinancial(spec.coin)?financialPeriod(spec.coin,spec.period):periods.includes(spec.period))result.set(seriesKey(spec),spec)
 }
 return result
}
function refreshCursor() {
  charts.forEach((mounted, i) => {
    const x = (!mobileWorkspace()||!mounted.el.hidden&&mounted.mobilePreview?.hidden) && cursor && syncEnabled(state,state.panes[cursor.source],'syncCursor') && i !== cursor.source && sameSyncGroup(state.panes[i],state.panes[cursor.source])
      ? cursorPosition(mounted.chart, paneInterval(state.panes[i]), cursor.timestamp) : null
    mounted.marker.hidden = x === null
    if (x !== null) mounted.marker.style.left = `${x}px`
  })
}

function syncRange(source) {
  if (!syncEnabled(state,state.panes[source],'syncRange') || aligningRange) return
  const range = visibleTimes(charts[source].chart, paneInterval(state.panes[source]))
  if (!range) return
  aligningRange = true
  try {
    charts.forEach((mounted, i) => {
      if (i !== source && sameSyncGroup(state.panes[i],state.panes[source])) alignTimeRange(mounted.chart, paneInterval(state.panes[i]), range)
    })
  } finally {
    aligningRange = false
    refreshCursor()
  }
}

function flushDrawings() {
  charts.forEach(mounted => mounted.drawings.flush())
}

function syncDrawingPeers(source){
 if(rendering||drawingSyncing||!syncEnabled(state,state.panes[source],'syncDrawings'))return
 const from=charts[source],pane=state.panes[source]
 if(!from||!pane)return
 drawingSyncing=true
 try{
  for(const [i,to] of charts.entries()){
   const other=state.panes[i]
   if(i===source||pane.coin!==other.coin||!sameSyncGroup(pane,other)||!!from.chart.observed!==!!to.chart.observed)continue
   if(from.chart.observed&&(observedKey(market(pane.coin).id,pane.chart)!==observedKey(market(other.coin).id,other.chart)||from.chart.segmentAnchor!==to.chart.segmentAnchor))continue
   to.drawings.replaceSynced(from.drawings.list())
  }
 }finally{drawingSyncing=false}
}
// Mobile overview cards are real price previews, not simplified indicator or order-flow results.
const mobileOrder=()=>state.layoutGeometry?.order??Array.from({length:state.layout},(_,i)=>i)
const mobilePaneLabel=i=>(i+1)+' · '+marketDisplay(state.panes[i].coin)+' · '+periodLabel(state.panes[i])
function canDeferMobileChart(m,i){
 const p=state.panes[i]
 return mobileWorkspace()&&i!==active&&(m.el.hidden||!m.mobilePreview?.hidden)&&m.spec.type==='candles'&&!m.chart.observed&&!p.customMinutes&&!p.pine?.length&&!p.compares?.length&&!m.drawings.list().length&&!syncEnabled(state,p,'syncRange')&&!m.replay&&!m.imported
}
function flushMobileChart(m,i){
 if(!m?.mobileHistoryDirty)return
 const rows=getFeed(state.panes[i])?.rows
 if(!rows?.length)return
 const range=visibleTimes(m.chart,m.interval),atTail=m.chart.getVisibleRange().to>=m.chart.getDataList().length
 const prior=aligningRange;aligningRange=true
 try{showHistory(m,rows);if(range&&!atTail)alignTimeRange(m.chart,m.interval,range)}
 finally{aligningRange=prior}
}
function updateMobilePreview(i){
 const m=charts[i],p=state.panes[i],card=m?.mobilePreview;if(!card||!p||card.hidden)return
 const data=(m.mobileHistoryDirty?getFeed(p)?.rows:m.chart.getDataList())??[],entry=marketEntry(p.coin),price=m.marketStats.dataset.coin===p.coin?m.marketStats.dataset.price:data.at(-1)?.close,change=entry.change24h
 const {name,group,priceNode,pct,clock,canvas,empty,controller}=card.previewParts
 setText(name,mobilePaneLabel(i));setText(group,p.syncGroup==='none'?uiText('独立'):p.syncGroup??'A')
 setText(priceNode,price&&Number.isFinite(Number(price))?statNumber.format(Number(price)):'—')
 setText(pct,isScalarFinancial(p.coin)?entry.observationDate??'—':statPct(change)+(isFinancial(p.coin)?'':' · 24h'));pct.dataset.direction=change>0?'up':change<0?'down':'flat';pct.title=uiText('24小时涨跌')
 const last=data.at(-1),interval=paneInterval(p),count=state.layout
 const countdown=!isFinancial(p.coin)&&connected&&count<=2&&!m.replay&&!m.imported&&!m.chart.observed?mobilePreviewCountdown(last,interval,Date.now()):''
 setText(clock,countdown);clock.hidden=!countdown
 const hasData=!!last;empty.hidden=hasData;canvas.hidden=!hasData
 // Account updates use the same local feed; never request a position for the preview.
 const positions=accountFeed.active&&!walletAmountsHidden&&count<=4?entry.source==='spot'?(['USD','USDC'].includes(entry.pair?.split('/')[1])?accountFeed.accounts().flatMap(a=>a.spot.filter(b=>b.coin===entry.ticker).map(b=>({size:b.total,entryPx:Number.isFinite(b.entryNtl)&&b.total?b.entryNtl/b.total:null}))):[]):accountFeed.positions(p.coin):[]
 const base=palette(p.chart),colors=effectiveColors(p.chart,base)
 controller.update({rows:data,count,colors:{up:colors.up,down:colors.down,bg:base.bg,grid:base.grid,border:base.border,muted:base.muted,label:base.label},interval,entries:m.spec.type==='candles'&&!m.chart.observed&&!m.replay&&!m.imported?mobilePreviewEntries(positions):[],key:p.coin+'|'+periodLabel(p)+'|'+m.spec.type})
 if(leaderChart&&(positionResearch||personalLeaderMarkets.has(p.coin))){
  let summary=card.querySelector('.leader-mobile-summary')
  if(!summary){summary=document.createElement('span');summary.className='leader-mobile-summary';card.append(summary)}
  setText(summary,leaderChartLabel('领头','Leader')+' · '+leaderPositionText(trackingPosition(leaderChart.accounts,p.coin))+' | '+leaderChartLabel('我','Me')+' · '+(walletAmountsHidden?'••••':leaderPositionText(trackingPosition(previewAddr?null:accountFeed,p.coin))))
 }
 card.setAttribute('aria-label',mobilePaneLabel(i)+' · '+uiText('聚焦此图'))
}
function createMobilePreview(i){
 const card=document.createElement('button');card.type='button';card.className='mobile-pane-preview';card.hidden=true
 const top=document.createElement('div');top.className='mobile-preview-top'
 const part=(tag,cls)=>{const e=document.createElement(tag);e.className=cls;return e}
 const name=part('b','mobile-preview-name'),group=part('span','mobile-preview-group'),focus=part('span','mobile-preview-focus')
 setActionIcon(focus,'fullscreen');focus.setAttribute('aria-hidden','true');top.append(name,group,focus)
 const prices=part('div','mobile-preview-prices'),priceNode=part('span','mobile-preview-price'),pct=part('span','mobile-preview-change'),clock=part('span','mobile-preview-clock')
 prices.append(priceNode,pct,clock)
 const plot=part('div','mobile-preview-plot'),canvas=part('canvas','mobile-preview-canvas');canvas.setAttribute('aria-hidden','true')
 const readout=part('span','mobile-preview-readout');readout.hidden=true
 const empty=part('span','mobile-preview-empty');empty.textContent=uiText('尚未加载行情。')
 plot.append(canvas,empty,readout);card.append(top,prices,plot)
 const controller=mountMobilePreviewChart(canvas,readout);card.previewParts={name,group,priceNode,pct,clock,canvas,empty,controller}
 card.onclick=e=>{e.stopPropagation();if(!controller.consumeClick())toggleFocus(i)}
 return card
}
function openMobilePanePicker(){
 const d=document.createElement('dialog');d.className='mobile-pane-picker'
 const head=document.createElement('h2');head.textContent=uiText('切换图表')
 const list=document.createElement('div')
 for(const i of mobileOrder()){
  const b=document.createElement('button');b.type='button';b.textContent=mobilePaneLabel(i)+' · '+(state.panes[i].syncGroup==='none'?uiText('独立'):state.panes[i].syncGroup??'A');b.setAttribute('aria-current',String(i===active))
  b.onclick=()=>{d.close();if(focusedPane!==null){focusedPane=i;selectPane(i);applyGrid()}else if(layoutViewMode==='tabs'||$('charts').classList.contains('mobile-landscape-dual')){selectPane(i)}else if(layoutViewMode==='scroll'){selectPane(i);charts[i].el.scrollIntoView({block:'nearest'})}else toggleFocus(i)}
  list.append(b)
 }
 const close=document.createElement('button');close.type='button';close.textContent=uiText('关闭');close.onclick=()=>dismissModal(d)
 const bar=document.createElement('div');bar.className='modal-head';bar.append(head,modalCloseButton(d,uiText('关闭弹窗')))
 d.append(bar,list,close);d.onclose=()=>d.remove();document.body.append(d);installModalPolicy(d);d.showModal()
}
function openMobileLayoutPicker(){
 const d=document.createElement('dialog');d.className='mobile-layout-picker'
 const head=document.createElement('h2');head.textContent=uiText('布局设计')
 const grid=document.createElement('div');grid.className='mobile-layout-options'
 let selected=state.layout
 const mode=document.createElement('select');mode.setAttribute('aria-label',uiText('显示方式'))
 for(const [v,l] of [['auto','自动适应'],['fit','同屏概览'],['scroll','滚动大图'],['tabs','标签切换'],['custom','自定义布局']])mode.add(new Option(uiText(l),v))
 mode.value=mobileView
 const draw=()=>{grid.replaceChildren();for(const n of layouts){const b=document.createElement('button');b.type='button';b.dataset.count=String(n);b.setAttribute('aria-pressed',String(n===selected));const mini=document.createElement('span');mini.className='mobile-layout-mini';const g=mobileLayout(n,'fit',innerWidth>innerHeight);mini.style.gridTemplateColumns='repeat('+ (n===1?1:g.columns)+',1fr)';mini.style.gridTemplateRows='repeat('+ (n===1?1:g.rows)+',1fr)';for(let j=0;j<n;j++){const cell=document.createElement('i');if(g.main&&j===0)cell.style.gridColumn='1 / -1';mini.append(cell)}b.append(mini,document.createTextNode(String(n)));b.onclick=()=>{selected=n;draw()};grid.append(b)}}
 draw()
 const apply=document.createElement('button');apply.type='button';apply.textContent=uiText('确认');apply.className='primary';apply.onclick=()=>{saveMobileView(mode.value);d.close();if(state.layout!==selected){$('layout').value=selected;$('layout').dispatchEvent(new Event('change'))}else{focusedPane=null;applyGrid()}}
 const cancel=document.createElement('button');cancel.type='button';cancel.textContent=uiText('取消');cancel.onclick=()=>d.close()
 const label=document.createElement('label');label.append(uiText('显示方式')+' ',mode)
 const actions=document.createElement('div');actions.className='dialogActions';actions.append(cancel,apply);const bar=document.createElement('div');bar.className='modal-head';bar.append(head,modalCloseButton(d,uiText('关闭弹窗')));d.append(bar,grid,label,actions);d.onclose=()=>d.remove();document.body.append(d);installModalPolicy(d);d.showModal()
}
$('mobile-landscape-more').onclick=()=>($('mobile-chart-more')??$('mobile-more')).click()
$('mobile-landscape-expand').onclick=()=>{landscapeExpanded=!landscapeExpanded;applyGrid()}
function updateMobileNavigation(){
 const nav=$('mobile-multi-nav');if(!nav)return
 const mobile=mobileWorkspace(),multi=state.layout>1,focused=focusedPane!==null&&multi,order=mobileOrder(),slot=order.indexOf(active)
 setActionIcon($('mobile-layout-entry'),'layout',String(state.layout))
 $('mobile-layout-entry').setAttribute('aria-label',uiText('布局')+' · '+state.layout)
 nav.hidden=!mobile||!multi
 $('mobile-multi-back').hidden=!focused
 $('mobile-multi-position').textContent=(slot+1)+' / '+state.layout
 $('mobile-multi-current').textContent=mobilePaneLabel(active)+' · '+(state.panes[active].syncGroup==='none'?uiText('独立'):state.panes[active].syncGroup??'A')
 $('mobile-multi-current').title=$('mobile-multi-current').textContent
 $('mobile-multi-prev').disabled=slot<=0;$('mobile-multi-next').disabled=slot>=order.length-1
}
function mobileStep(delta){
 const order=mobileOrder(),i=order[order.indexOf(active)+delta];if(i===undefined)return
 if(focusedPane!==null){focusedPane=i;selectPane(i);applyGrid()}
 else if(layoutViewMode==='scroll'){selectPane(i);charts[i].el.scrollIntoView({block:'start',behavior:'smooth'})}
 else if(layoutViewMode==='tabs'||$('charts').classList.contains('mobile-landscape-dual'))selectPane(i)
 else toggleFocus(i)
}
$('mobile-layout-entry').onclick=openMobileLayoutPicker
$('mobile-multi-position').onclick=openMobilePanePicker
$('mobile-multi-prev').onclick=()=>mobileStep(-1)
$('mobile-multi-next').onclick=()=>mobileStep(1)
$('mobile-multi-tools').onclick=()=>($('mobile-chart-more')??$('mobile-more')).click()
$('mobile-multi-back').onclick=()=>{if(focusedPane!==null)toggleFocus(focusedPane)}
// Geometry and temporary focus do not recreate charts, feeds, overlays or replay state.
let gridUnmeasured=false
function applyGrid(){
 const root=$('charts'),count=state.layout,geometry=state.layoutGeometry??defaultGeometry(count)
 root.querySelectorAll('.grid-splitter').forEach(el=>el.remove())
 const focused=focusedPane!==null&&count>1
 const mobile=mobileWorkspace(),small=mobile||innerWidth<=760,phone=mobileLayout(count,mobileView,innerWidth>innerHeight),view=mobile?mobileView:geometry.view??'auto'
 const overview=mobile&&!focused&&phone.overview,dual=mobile&&!focused&&phone.dual
 document.body.classList.toggle('mobile-landscape',mobileLandscape());if(!mobileLandscape())landscapeExpanded=false;document.body.classList.toggle('mobile-landscape-expanded',mobileLandscape()&&landscapeExpanded);$('mobile-landscape-expand').setAttribute('aria-pressed',String(landscapeExpanded));root.classList.toggle('mobile-landscape-dual',dual)
 document.body.classList.toggle('mobile-multi-focus',mobile&&focused);root.classList.toggle('mobile-overview',overview);root.classList.toggle('mobile-overview-scroll',overview&&phone.scroll);root.classList.toggle('mobile-overview-main',overview&&phone.main)
 gridUnmeasured=!gridMeasurable(root.clientWidth,root.clientHeight)
 layoutViewMode=mobile?(phone.view==='custom'?'fit':phone.view):count===1?'fit':view==='auto'?autoGridView({width:root.clientWidth,height:root.clientHeight,columns:geometry.columns.length,rows:geometry.rows.length,small,previous:layoutViewMode}):view
 const tabs=!focused&&layoutViewMode==='tabs',scroll=!focused&&layoutViewMode==='scroll'
 root.classList.toggle('focused-grid',focused||tabs);root.classList.toggle('scroll-grid',scroll);root.classList.toggle('fit-grid',!focused&&!tabs&&!scroll)
 root.dataset.count=count;root.dataset.shape=geometry.shape;root.dataset.view=layoutViewMode
 const viewSelect=$('layout-view');if(mobile&&!viewSelect.querySelector('[value=custom]'))viewSelect.add(new Option(uiText('自定义布局'),'custom'));else if(!mobile)viewSelect.querySelector('[value=custom]')?.remove()
 $('layout-view-control').hidden=false;viewSelect.disabled=count<2;viewSelect.value=count===1?'fit':view
 updateMobileNavigation()
 const strip=$('chart-tabs');const previousScroll=strip.scrollLeft;const trackingTabsOnPhone=mobile&&!!positionResearch;strip.classList.toggle('tracking-tabs-compact',trackingTabsOnPhone&&count<=4);strip.hidden=mobile? !tabs:!tabs&&!focused;strip.replaceChildren()
 if(!strip.hidden)for(const i of geometry.order??Array.from({length:count},(_,i)=>i)){
  const p=state.panes[i],b=document.createElement('button');b.type='button';b.dataset.paneIndex=String(i);b.setAttribute('role','tab');b.setAttribute('aria-selected',String(i===(focused?focusedPane:active)));b.textContent=mobile&&positionResearch?trackingMarketDisplay(p.coin)+' · '+periodLabel(p):(mobile?(i+1)+' · ':'')+(p.syncGroup==='none'?uiText('独立'):p.syncGroup??'A')+' · '+marketDisplay(p.coin)+' · '+periodLabel(p);b.title=b.textContent+' · '+CHART_TYPES[p.chart.type];b.setAttribute('aria-label',b.textContent);b.onclick=()=>{if(focused){focusedPane=i;selectPane(i);applyGrid()}else selectPane(i)};if(trackingTabsOnPhone&&count<=4){const market=document.createElement('span'),period=document.createElement('small');market.textContent=trackingMarketDisplay(p.coin);period.textContent=periodLabel(p);b.replaceChildren(market,period)}strip.append(b);if(!focused&&!trackingTabsOnPhone)installTabReorder(b,strip,target=>movePane(i,target))
 }
 if(mobile&&tabs){strip.scrollLeft=previousScroll;const selected=strip.querySelector('[aria-selected=true]');if(selected){const a=selected.getBoundingClientRect(),b=strip.getBoundingClientRect();if(a.left<b.left||a.right>b.right)selected.scrollIntoView({block:'nearest',inline:'nearest'})}}

 $('focus-restore').hidden=false;$('focus-restore').disabled=!focused;$('latest-all').hidden=false;$('latest-all').disabled=count<2
 for(const [i,m] of charts.entries()){
  m.el.hidden=focused?i!==focusedPane:tabs?i!==active:false
  m.mobilePreview.hidden=!overview;if(overview)updateMobilePreview(i);else if(!m.el.hidden)flushMobileChart(m,i)
  if(!rendering&&connected&&!pageSleeping()&&!m.el.hidden&&m.deferredRecovery&&!m.loading)void loadPane(i,true)
  m.el.classList.toggle('mobile-preview-pane',overview);m.el.classList.toggle('mobile-scroll-pane',mobile&&scroll)
  const changedDual=m.el.classList.contains('landscape-live-pane')!==dual
  m.el.classList.toggle('landscape-live-pane',dual)
  if(changedDual)updatePaneMarketStats(i)
  // Compact only a sole, ordinary VOL subplot; preserve other indicators and restore its original height.
  syncLandscapeVolume(m,mobileLandscape()||mobile&&(!!positionResearch||innerHeight<=640&&innerWidth<innerHeight))
  syncMobileChartLegend(m)
  m.resizeHandle.hidden=!scroll;m.el.style.width='';m.el.style.height=''
  const slot=geometry.order?.indexOf(i)??i,pos=panePlacement(count,geometry.shape,slot);m.el.style.order=slot
  const col=dual?slot+1:overview?(phone.main&&slot===0?'1 / -1':phone.main?slot:slot%phone.columns+1):focused||tabs?'1':pos.column,row=dual?1:overview?(phone.main?(slot===0?1:2):Math.floor(slot/phone.columns)+1):focused||tabs?'1':pos.row
  m.el.style.gridColumn=col;m.el.style.gridRow=row;m.el.style.setProperty('--touch-pane-column',String(col));m.el.style.setProperty('--touch-pane-row',String(row))
  const label=focused&&i===focusedPane?uiText('恢复多图'):uiText('聚焦此图')
  m.focusControl.title=label;m.focusControl.setAttribute('aria-label',label);setActionIcon(m.focusControl,focused&&i===focusedPane?'layout':'focus');m.focusControl.hidden=false;m.focusControl.disabled=count<2;m.reorderControl.disabled=count<2||focused
 }
 const place=()=>{root.style.gridTemplateColumns=(overview||dual?Array(phone.columns).fill(1):focused||tabs?[1]:geometry.columns).map(v=>'minmax(0,'+v+'fr)').join(' ');root.style.gridTemplateRows=dual?'minmax(0,1fr)':overview?(phone.main?'minmax(160px,1.5fr) minmax(140px,1fr)':'repeat('+phone.rows+',minmax('+(count===2?160:140)+'px,1fr))'):(focused||tabs?[1]:geometry.rows).map(v=>'minmax(0,'+v+'fr)').join(' ')
  root.style.setProperty('--touch-grid-columns',root.style.gridTemplateColumns);root.style.setProperty('--touch-grid-rows',root.style.gridTemplateRows)
  if(scroll){
   root.style.gridTemplateColumns='';root.style.gridTemplateRows='';root.style.gridAutoRows=''
   for(const [i,m] of charts.entries()){const size=geometry.sizes?.[i];const width=scrollPaneWidth({width:root.clientWidth,columns:geometry.columns.length,small,saved:size?.width});m.el.style.width=width===null?'':width+'px';m.el.style.height=(size?.height??Math.max(380,Math.round(innerHeight*.52)))+'px';m.el.style.gridColumn='auto';m.el.style.gridRow='auto'}
  }
  else root.style.gridAutoRows=''
  for(const el of root.querySelectorAll('.grid-splitter')){const axis=el.dataset.axis,weights=geometry[axis],i=Number(el.dataset.index),ratio=weights.slice(0,i+1).reduce((a,b)=>a+b,0)
   el.style[axis==='columns'?'left':'top']=ratio*100+'%'
   if(geometry.shape==='main-left'&&axis==='rows')el.style.left=geometry.columns[0]*100+'%'
   if(geometry.shape==='main-top'&&axis==='columns')el.style.top=geometry.rows[0]*100+'%'
   el.setAttribute('aria-valuenow',String(Math.round(ratio*100)))
  }
 }
 if(!dual&&!overview&&!focused&&!tabs&&!scroll)for(const axis of ['columns','rows'])for(let i=0;i<geometry[axis].length-1;i++){
  const el=document.createElement('div');el.className='grid-splitter '+(axis==='columns'?'split-column':'split-row');el.dataset.axis=axis;el.dataset.index=i;el.tabIndex=0;el.setAttribute('role','separator');el.setAttribute('aria-orientation',axis==='columns'?'vertical':'horizontal');el.setAttribute('aria-label',uiText('调整图表大小'));el.setAttribute('aria-valuemin','8');el.setAttribute('aria-valuemax','92')
  let drag=null
  const apply=weights=>{geometry[axis]=weights;state.layoutGeometry=geometry;place()}
  el.onpointerdown=e=>{if(e.button!==0)return;e.preventDefault();el.setPointerCapture(e.pointerId);drag={start:axis==='columns'?e.clientX:e.clientY,weights:[...geometry[axis]]};root.classList.add('resizing-grid')}
  el.onpointermove=e=>{if(!drag)return;const size=axis==='columns'?root.clientWidth:root.clientHeight;const at=axis==='columns'?e.clientX:e.clientY;if(size>0)apply(resizeTracks(drag.weights,i,(at-drag.start)/size))}
  const done=()=>{if(!drag)return;drag=null;root.classList.remove('resizing-grid');persist()};el.onpointerup=done;el.onpointercancel=done;el.onlostpointercapture=done
  el.onkeydown=e=>{const delta=axis==='columns'?({ArrowLeft:-.03,ArrowRight:.03})[e.key]:({ArrowUp:-.03,ArrowDown:.03})[e.key];if(delta){e.preventDefault();apply(resizeTracks(geometry[axis],i,delta));persist()}}
  root.append(el)
 }
 place()
}
$('layout-view').onchange=e=>{if(mobileWorkspace()){saveMobileView(e.target.value);focusedPane=null;applyGrid();return}state.layoutGeometry={...(state.layoutGeometry??defaultGeometry(state.layout)),view:e.target.value};focusedPane=null;applyGrid();persist()}
function updateWatchToggle(){const b=$('watch-toggle');b.title=uiText(watchCollapsed?'展开自选栏':'收起自选栏');b.setAttribute('aria-label',b.title);b.textContent=watchCollapsed?'⇤':'⇥';b.setAttribute('aria-pressed',String(watchCollapsed))}
$('watch-toggle').onclick=()=>{watchCollapsed=!watchCollapsed;document.body.classList.toggle('watch-collapsed',watchCollapsed);updateWatchToggle();if(!positionResearch)try{localStorage.setItem('charts.watch.collapsed',watchCollapsed?'1':'0')}catch{};applyGrid()}
document.body.classList.toggle('watch-collapsed',watchCollapsed);updateWatchToggle()
// Keep the sidebar width local to this browser, independent of saved chart layouts.
{
 const handle=$('watch-resize'),sidebar=$('watch-sidebar'),key='charts.watch.width.v1'
 const min=190,max=()=>Math.min(560,Math.floor(innerWidth*.45))
 let drag=null
 const actual=()=>Math.round(sidebar.getBoundingClientRect().width)
 const clamp=value=>Math.min(max(),Math.max(min,Math.round(value)))
 const updateAria=()=>{handle.setAttribute('aria-valuemin',String(min));handle.setAttribute('aria-valuemax',String(max()));handle.setAttribute('aria-valuenow',String(clamp(actual()||238)))}
 const setWidth=value=>{const width=clamp(value);document.body.style.setProperty('--watch-width',width+'px');updateAria();return width}
 const saveWidth=()=>{try{localStorage.setItem(key,String(actual()))}catch{}}
 const refreshLayout=()=>{if(charts.length)applyGrid()}
 try{const saved=Number(localStorage.getItem(key));if(Number.isFinite(saved)&&saved>=min&&saved<=560)document.body.style.setProperty('--watch-width',saved+'px')}catch{}
 handle.title=uiText('调整图表大小')+' · '+uiText('自选列表');handle.setAttribute('aria-label',handle.title);handle.setAttribute('aria-controls','watch-sidebar')
 updateAria()
 handle.onpointerdown=e=>{if(e.button!==0||drag)return;e.preventDefault();handle.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,width:actual()};handle.classList.add('resizing');document.body.classList.add('watch-resizing')}
 handle.onpointermove=e=>{if(drag?.id!==e.pointerId)return;setWidth(drag.width+drag.x-e.clientX);if(layoutViewMode==='scroll')refreshLayout()}
 const done=e=>{if(drag?.id!==e.pointerId)return;drag=null;handle.classList.remove('resizing');document.body.classList.remove('watch-resizing');if(handle.getClientRects().length)saveWidth();refreshLayout()}
 handle.onpointerup=done;handle.onpointercancel=done;handle.onlostpointercapture=done
 handle.onkeydown=e=>{const delta={ArrowLeft:20,ArrowRight:-20}[e.key];if(!delta)return;e.preventDefault();setWidth(actual()+delta);saveWidth();refreshLayout()}
 new ResizeObserver(updateAria).observe(sidebar)
 addEventListener('resize',updateAria)
}
let layoutResizeFrame=0
addEventListener('resize',()=>{cancelAnimationFrame(layoutResizeFrame);layoutResizeFrame=requestAnimationFrame(()=>{if(charts.length)applyGrid()})})
// Closing a full-screen account panel shows the chart area again without a window resize.
new ResizeObserver(()=>{const root=$('charts');if(!gridUnmeasured||!charts.length||!gridMeasurable(root.clientWidth,root.clientHeight))return;cancelAnimationFrame(layoutResizeFrame);layoutResizeFrame=requestAnimationFrame(()=>{if(charts.length)applyGrid()})}).observe($('charts'))
function movePane(i,target){
 if(state.layout<2||i===target||focusedPane!==null)return
 const g=state.layoutGeometry??defaultGeometry(state.layout),order=g.order??Array.from({length:state.layout},(_,i)=>i),from=order.indexOf(i),to=order.indexOf(target)
 if(from<0||to<0)return
 const next=[...order];[next[from],next[to]]=[next[to],next[from]]
 state.layoutGeometry={...g,order:next};applyGrid();persist()
}
function makePrimary(i){const order=state.layoutGeometry?.order;movePane(i,order?.[0]??0)}
function toggleFocus(i){
 if(state.layout<2)return
 const mobile=mobileWorkspace(),wasFocused=focusedPane!==null
 if(mobile&&!wasFocused)mobileRestoreScroll=$('charts').scrollTop
 focusedPane=focusedPane===i?null:i;selectPane(i);applyGrid()
 if(mobile&&wasFocused&&focusedPane===null)$('charts').scrollTop=mobileRestoreScroll
 requestAnimationFrame(()=>charts.forEach(m=>{if(!m.el.hidden&&m.mobilePreview?.hidden)m.chart.resize()}))
}
$('focus-restore').onclick=()=>{if(focusedPane!==null)toggleFocus(focusedPane)}
$('latest-all').onclick=()=>{
 // Prevent date-range linking from fighting the per-pane latest positions.
 const before=aligningRange;aligningRange=true;try{for(const [i,m] of charts.entries()){flushMobileChart(m,i);m.chart.scrollToRealTime()}}finally{aligningRange=before;refreshCursor()}
}
const layoutShapeNames={grid:'均分网格',horizontal:'左右排列',vertical:'上下排列','main-left':'左侧主图','main-top':'上方主图'}
$('layout-designer').onclick=()=>{
 const wrap=document.createElement('div'),task=document.createElement('select'),count=document.createElement('select'),shape=document.createElement('select'),preview=document.createElement('div'),explain=document.createElement('p')
 for(const [v,l] of [['current','自定义布局'],['timeframes','单币多周期'],['markets','多市场监控'],['main','主图与辅助图'],['flow','订单流分析']])task.add(new Option(uiText(l),v))
 for(const n of layouts)count.add(new Option(String(n),String(n)))
 count.value=state.layout
 preview.className='layout-preview';explain.className='muted'
 const hints={current:'只调整排列与图表数量，不修改已保存的图表配置。',timeframes:'同一市场：1D / 4h / 1h / 15m。仅联动光标，市场与周期独立。',markets:'自选市场分别显示，相同周期，市场独立。',main:'主图保留较大空间，两个辅助图显示高低周期。',flow:'同一市场：K线、Footprint、TPO、SVP。实际成交覆盖范围不变。'}
 function redraw(preferred){
  const n=Number(count.value),old=typeof preferred==='string'?preferred:shape.value
  shape.replaceChildren(...LAYOUT_SHAPES.filter(x=>allowedShape(n,x)).map(x=>new Option(uiText(layoutShapeNames[x]),x)));shape.value=[...shape.options].some(x=>x.value===old)?old:'grid'
  const g=defaultGeometry(n,shape.value);preview.style.gridTemplateColumns=g.columns.map(x=>x+'fr').join(' ');preview.style.gridTemplateRows=g.rows.map(x=>x+'fr').join(' ');preview.replaceChildren()
  for(let i=0;i<n;i++){const el=document.createElement('div'),p=panePlacement(n,shape.value,i);el.style.gridColumn=p.column;el.style.gridRow=p.row;el.textContent=String(i+1);preview.append(el)}
  explain.textContent=uiText(hints[task.value])+(task.value==='current'?'':' '+uiText('预设将调整可见图的市场、周期、图表类型和联动设置；保留原有绘图及指标配置。'))
 }
 task.onchange=()=>{const v=task.value;if(v!=='current'){count.value=v==='main'?'3':'4'}count.disabled=v!=='current';redraw(v==='main'?'main-left':'grid')}
 count.onchange=()=>redraw();shape.onchange=()=>redraw()
 for(const [name,node] of [['分析场景',task],['图表数量',count],['排列方式',shape]]){const l=document.createElement('label');l.append(uiText(name)+' ',node);wrap.append(l)}
 wrap.append(preview,explain);redraw(state.layoutGeometry?.shape??'grid')
 showDialog(uiText('布局设计'),wrap,()=>{
  flushDrawings()
  const n=Number(count.value),v=task.value,activeConfig=state.panes[active],coin=activeConfig.coin,period=activeConfig.period,custom=activeConfig.customMinutes,baseInterval=paneInterval(activeConfig)
  while(state.panes.length<n)state.panes.push(defaultPane())
  if(v!=='current'){
   const marketList=[...new Set([coin,...state.watch,...known])].slice(0,n)
   const larger=periods.find(p=>intervals[p]>baseInterval),smaller=periods.filter(p=>intervals[p]<baseInterval).at(-1)
   const support=[larger,smaller,...periods.filter(p=>intervals[p]!==baseInterval).reverse()].filter(Boolean)
   const usePeriods=v==='timeframes'?['1d','4h','1h','15m']:v==='main'?[period,...[...new Set(support)].slice(0,2)]:null
   for(let i=0;i<n;i++){
    const p=state.panes[i];p.coin=v==='markets'?marketList[i]??coin:coin;p.period=usePeriods?.[i]??period;delete p.customMinutes;if(custom&&(v==='markets'||v==='flow'||v==='main'&&i===0))p.customMinutes=custom;p.syncGroup='A'
    if(v==='flow')p.chart=chartSpec({...p.chart,type:['candles','footprint','tpo','svp'][i]})
    else if(v==='timeframes'||v==='main'||v==='markets')p.chart=chartSpec({...p.chart,type:'candles'})
   }
   state.syncGroups??={};state.syncGroups.A={syncSymbol:false,syncPeriod:v==='markets',syncCursor:true,syncRange:false,syncDrawings:false}
  }
  const sameCount=n===state.layout,priorOrder=state.layoutGeometry?.order,priorView=state.layoutGeometry?.view,priorSizes=state.layoutGeometry?.sizes;state.layout=n;state.layoutGeometry={...defaultGeometry(n,shape.value),...(priorView?{view:priorView}:{}),...(v==='current'&&sameCount&&priorSizes?{sizes:priorSizes}:{}),...(v==='current'&&sameCount&&priorOrder?{order:priorOrder}:{})};focusedPane=null;active=Math.min(active,n-1);if(v==='current'&&sameCount){applyGrid();persist()}else render()
 })
}
function render(historyTargets=null,reuseCount=false,walletRestore=false) {
  for(const pane of state.panes)prepareReferencePane(pane);
  rendering=true
  const count=Number(state.layout),keep=reuseCount?Math.min(count,charts.length):0
  const targeted=!reuseCount&&count===charts.length&&Array.isArray(historyTargets)&&historyTargets.every(i=>charts[i]&&!charts[i].chart.observed&&!isObserved(state.panes[i].chart))
  const replace=targeted?new Set(historyTargets):null
  if(reuseCount||targeted)quickTrade?.closeMobile();else quickTrade?.clear()
  workspaceUX?.closeContext();$('workspace-hint').textContent=''
  const root = $('charts')
  const disposed=targeted?charts.filter((_,i)=>replace.has(i)):charts.slice(keep)
  for (const mounted of disposed) {
    if(reuseCount||targeted)quickTrade?.unmount(Number(mounted.el.dataset.paneIndex))
    clearTimeout(mounted.historyRetryTimer)
    clearTimeout(mounted.subplotSaveTimer)
    stopReplay(mounted)
    for(const session of mounted.pineLive?.values()??[])session.stop('Workspace changed')
    if(mounted.walletFrame)cancelAnimationFrame(mounted.walletFrame)
    mounted.cancelFreeDraw?.()
    for(const key of mounted.pineJobs?.keys()??[])pineQueue.cancel(key)
    mounted.disposeTouchContext?.()
    mounted.disposePaneReorder?.()
    if(mounted.comparisonFrame)cancelAnimationFrame(mounted.comparisonFrame)
    if(mounted.comparisonTimer)clearTimeout(mounted.comparisonTimer)
    mounted.drawings.dispose()
    mounted.observer.disconnect()
    mounted.mobilePreview?.previewParts.controller.dispose()
    mounted.layerObserver?.disconnect()
    if(mounted.chart.observed)mounted.chart.dispose()
    else klinecharts.dispose(mounted.canvas)
  }
  if(targeted){for(const m of disposed)m.el.remove()}
  else if(reuseCount){for(const m of charts.slice(keep))m.el.remove();charts.length=keep;historyTargets=Array.from({length:count-keep},(_,i)=>i+keep)}else{charts=[];root.replaceChildren()}
  cursor = null
  while (state.panes.length < count) {
    state.panes.push({ ...defaultPane(), period: periods[state.panes.length % periods.length] })
  }
  active = Math.min(active, count - 1)
  if(focusedPane!==null&&focusedPane>=count)focusedPane=null
  for (let i = keep; i < count; i++) {
    if(targeted&&!replace.has(i))continue
    const pane = state.panes[i]
    const el = document.createElement('article')
    el.className = 'pane';el.dataset.paneIndex=String(i)
    const head = document.createElement('div')
    head.className = 'paneHeader'
    const title = document.createElement('b')
    const status = document.createElement('span')
    title.title=uiText('选择市场');title.tabIndex=0;title.setAttribute('role','button');title.onclick=e=>{e.stopPropagation();selectPane(i);$('symbol-search').click()};title.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();title.click()}}
    const compareButton=document.createElement('button');compareButton.type='button';compareButton.className='pane-compare-add';setActionIcon(compareButton,'add');compareButton.title=uiText('添加比较币种');compareButton.setAttribute('aria-label',compareButton.title);compareButton.disabled=isObserved(pane.chart)||pane.chart.type==='heikin'||pane.period==='1M';compareButton.onclick=e=>{e.stopPropagation();selectPane(i);openComparisonPicker(i)}
    head.append(title,compareButton)
    if(!positionResearch&&trackingTabs.length){
     const l=document.createElement('button');l.type='button';l.className='pane-leader-toggle';l.textContent='L';l.title=leaderChartLabel('领头钱包对比','Compare leader wallet');l.setAttribute('aria-label',l.title)
     l.setAttribute('aria-pressed',String(personalLeaderMarkets.has(pane.coin)))
     l.hidden=!trackingTabs.find(x=>x.address===personalLeaderAddress)?.coins.includes(pane.coin)
     l.onclick=e=>{e.stopPropagation();togglePersonalLeader(pane.coin);l.setAttribute('aria-pressed',String(personalLeaderMarkets.has(pane.coin)))};head.append(l)
    }
    const scrollGrip=document.createElement('span');scrollGrip.className='mobile-scroll-grip';scrollGrip.textContent='↕';scrollGrip.title=uiText('滚动大图');head.prepend(scrollGrip)
    const handle=document.createElement('button');handle.type='button';handle.className='pane-reorder';handle.textContent='⋮⋮';handle.disabled=count<2;handle.title=uiText('拖动交换图表位置');handle.setAttribute('aria-label',handle.title)
    head.prepend(handle)
    const periodControl=document.createElement('select');periodControl.className='pane-period';periodControl.title=uiText('周期');periodControl.setAttribute('aria-label',periodControl.title)
    if(pane.customMinutes)periodControl.add(new Option(periodLabel(pane),'custom'))
    for(const p of panePeriods(pane))periodControl.add(new Option(p,p));periodControl.value=pane.customMinutes?'custom':pane.period
    periodControl.onchange=()=>{selectPane(i);if(periodControl.value!=='custom')changePeriod(periodControl.value)}
    const group=document.createElement('select');group.className='pane-group';group.hidden=false;group.title=uiText('当前图联动组');group.setAttribute('aria-label',uiText('当前图联动组'));for(const g of ['A','B','C','D','none'])group.add(new Option(g==='none'?uiText('独立'):'🔗 '+g,g));group.title=uiText('当前图联动组')+' · '+uiText('同组图表同步品种、周期、光标');group.value=pane.syncGroup??'A';group.dataset.syncGroup=group.value
    handle.after(group)
    const groupBadge=document.createElement('span');groupBadge.className='pane-group-badge';groupBadge.textContent=group.value==='none'?uiText('独立'):group.value;group.after(groupBadge)
    group.onchange=()=>{selectPane(i);setPaneGroup(i,group.value)}
    const focus=document.createElement('button');focus.type='button';focus.className='pane-focus';setActionIcon(focus,'focus');focus.title=uiText('聚焦此图');focus.setAttribute('aria-label',focus.title);focus.onclick=e=>{e.stopPropagation();toggleFocus(i)}
    head.append(periodControl)
    const more=document.createElement('button');more.type='button';more.className='pane-more';setActionIcon(more,'more');more.title=uiText('图表操作');more.setAttribute('aria-label',uiText('图表操作'));more.onclick=e=>{e.stopPropagation();const r=more.getBoundingClientRect();workspaceUX?.showContext(r.right-180,r.bottom,i)};head.append(more)
    const share=document.createElement('button');share.type='button';share.className='pane-share-x'
    setShareControl(share,uiText('分享'),{compact:true})
    share.onclick=e=>{e.stopPropagation();shareChart(i)};head.append(share,focus)
    const layerHeader=document.createElement('div');layerHeader.className='chart-layer-header';layerHeader.hidden=true;head.append(layerHeader,status)
    const identity=document.createElement('div');identity.className='pane-market-identity';identity.hidden=true;const marketStats=document.createElement('div');marketStats.className='pane-market-stats';marketStats.setAttribute('aria-label',uiText('市场数据'));marketStats.tabIndex=0;
    const canvas = document.createElement('div')
    canvas.className = 'canvas'
    canvas.tabIndex=0;canvas.setAttribute('aria-label',uiText('图表操作'))
    canvas.addEventListener('pointerdown',e=>{if(e.button===2)lastObjectContext=null;else if(e.button===0&&!e.target.closest('button,input,select,textarea,[contenteditable]')&&!document.body.classList.contains('mobile-workspace'))canvas.focus({preventScroll:true})},true)
    canvas.addEventListener('contextmenu',e=>{e.preventDefault();if(touchObjectProbe?.index===i)return;if(lastObjectContext?.index===i){lastObjectContext=null;return};const comparison=comparisonAtPixel(charts[i],e.clientX,e.clientY);if(comparison){selectPane(i);editComparison(i,comparison);return}workspaceUX?.showContext(e.clientX,e.clientY,i)})
    canvas.addEventListener('keydown',e=>{if(e.key==='ContextMenu'||e.shiftKey&&e.key==='F10'){e.preventDefault();lastObjectContext=null;const r=canvas.getBoundingClientRect();workspaceUX?.showContext(r.left+20,r.top+20,i)}})
    const body=document.createElement('div');body.className='chart-body'
    const historyStatus=document.createElement('div');historyStatus.className='pane-history-status';historyStatus.setAttribute('role','status');historyStatus.hidden=true;Object.assign(historyStatus.style,{position:'absolute',zIndex:'5',left:'0',right:'0',top:'50%',transform:'translateY(-50%)',padding:'16px',textAlign:'center',color:'var(--muted)',fontSize:'12px',pointerEvents:'none'});const historyMessage=document.createElement('span'),historyRetry=document.createElement('button');historyRetry.type='button';historyRetry.textContent=uiText('重试');historyRetry.style.pointerEvents='auto';historyRetry.onclick=()=>{if(connected)void loadPane(i,false);else void ensureMarketConnection()};historyStatus.append(historyMessage,historyRetry);canvas.append(historyStatus)
    const axisRails=document.createElement('div');axisRails.className='independent-axes'
    const layerBar=document.createElement('div');layerBar.className='chart-layers';layerBar.hidden=true;layerBar.setAttribute('aria-label',uiText('当前图表图层'));body.append(canvas,axisRails);const layerPanel=document.createElement('div');layerPanel.className='chart-layer-panel';layerPanel.hidden=true;const comparisonLegend=document.createElement('div');comparisonLegend.className='comparison-legend';comparisonLegend.hidden=true;el.append(head,identity,marketStats,comparisonLegend,layerPanel,body)
    const resizeHandle=document.createElement('button');resizeHandle.className='pane-resize';resizeHandle.type='button';resizeHandle.textContent='◢';resizeHandle.title=uiText('独立调整此图尺寸');resizeHandle.setAttribute('aria-label',resizeHandle.title);resizeHandle.hidden=true;el.append(resizeHandle)
    let sizeDrag=null
    const setPaneSize=(width,height)=>{
     const g=state.layoutGeometry??defaultGeometry(state.layout),w=Math.max(260,Math.min(4000,Math.round(width))),h=Math.max(240,Math.min(1600,Math.round(height)))
     state.layoutGeometry={...g,sizes:{...g.sizes,[i]:{width:w,height:h}}}
     const available=Math.max(1,root.clientWidth-14);el.style.width=Math.min(available,w)+'px';el.style.height=h+'px'
    }
    resizeHandle.onpointerdown=e=>{if(e.button!==0)return;e.preventDefault();e.stopPropagation();resizeHandle.setPointerCapture(e.pointerId);const r=el.getBoundingClientRect();sizeDrag={x:e.clientX,y:e.clientY,width:r.width,height:r.height}}
    resizeHandle.onpointermove=e=>{if(sizeDrag)setPaneSize(sizeDrag.width+(document.body.classList.contains('mobile-workspace')?0:e.clientX-sizeDrag.x),sizeDrag.height+e.clientY-sizeDrag.y)}
    const finishSize=()=>{if(sizeDrag){sizeDrag=null;persist()}};resizeHandle.onpointerup=finishSize;resizeHandle.onpointercancel=finishSize;resizeHandle.onlostpointercapture=finishSize
    resizeHandle.onkeydown=e=>{const dx=document.body.classList.contains('mobile-workspace')?0:({ArrowLeft:-40,ArrowRight:40}[e.key]??0),dy={ArrowUp:-40,ArrowDown:40}[e.key]??0;if(dx||dy){e.preventDefault();const r=el.getBoundingClientRect();setPaneSize(r.width+dx,r.height+dy);persist()}}
    resizeHandle.ondblclick=()=>{const g=state.layoutGeometry;if(g?.sizes){delete g.sizes[i];applyGrid();persist()}}
    if(targeted){const next=[...root.querySelectorAll(':scope > .pane')].find(e=>Number(e.dataset.paneIndex)>i);root.insertBefore(el,next??null)}
    else root.append(el)

    const observed=isObserved(pane.chart)
    const chart = observed?new ObservedView(canvas,pane.chart,paneInterval(pane),state.theme,()=>{if(charts[i]?.chart===chart)describe(i)}):klinecharts.init(canvas, { styles: state.theme, timezone: chartTimezone(), locale:uiChartLocale })
    if(observed)chart.setTheme(state.theme,paneDirection(pane.chart));if(!observed){chart.setStyles(nativePaletteStyles(palette(pane.chart)));chart.setStyles(subplotLegendStyle);chart.setStyles(rendererStyles(effectiveColors(pane.chart,palette(pane.chart))));if(pane.chart.scale==='indexed100'){klinecharts.registerYAxis({name:'PE_INDEX_'+i,createTicks:({defaultTicks})=>index100Ticks(defaultTicks,pane.chart.indexBase)});chart.setPaneOptions({id:'candle_pane',axisOptions:{name:'PE_INDEX_'+i}})}else chart.setPaneOptions({id:'candle_pane',axisOptions:{name:priceAxisName(i)}});if(TIME_PRESENTATIONS.has(pane.chart.type))chart.createIndicator({name:'PE_TIME_PRESENTATION',extendData:effectiveColors(pane.chart,palette(pane.chart))},true,{id:'candle_pane'})}
    const marker = document.createElement('div')
    marker.className = 'sync-cursor'
    marker.hidden = true
    marker.setAttribute('aria-hidden', 'true')
    canvas.append(marker,layerBar)
    const observer = new ResizeObserver(entries => {
      const size=entries[0]?.contentRect;if(mobileWorkspace()&&(!size?.width||!size?.height))return
      chart.resize()
      keepLatestInView(charts[i])
      refreshCursor();scheduleWalletMarkers(charts[i])
      // Panels (Trade dock, watchlist) animate their size; the axis computed mid-animation
      // can be wrong until the next tick arrives. Re-fit once the size has settled.
      clearTimeout(observer.settle);observer.settle=setTimeout(()=>{if(!charts.includes(charts[i])||charts[i]?.chart!==chart)return;chart.resize();chart.adjustPaneViewport?.(true,true,true,true,true);keepLatestInView(charts[i])},180)
    })
    observer.observe(canvas)
    let records
    if(observed){pane.eventDrawings??={};records=pane.eventDrawings[observedKey(market(pane.coin).id,pane.chart)]??=[]}
    else records=pane.drawingsByMarket[market(pane.coin).id]??=[]
    const drawings = mountDrawings(chart, records, paneInterval(pane),()=>{persist();syncDrawingPeers(i);$('workspace-hint').textContent='';updateMobileDraft()},()=>({trades:chart.observed?chart.trades:tradeFeeds.get(pane.coin)?.trades??[],rows:chartRows(pane,getFeed(pane)?.rows??[])}),event=>{if(touchObjectProbe?.index===i){touchObjectProbe.id=event.overlay.id;return}lastObjectContext=chart.observed?null:{index:i};workspaceUX?.showContext(event.pageX-scrollX,event.pageY-scrollY,i,event.overlay.id)})
    const mobilePreview=createMobilePreview(i);el.append(mobilePreview)
    const mounted = { positionTagLocation:positionTagLocation(pane), mobilePreview, el, canvas, chart, observer, drawings, title, status, identity, historyStatus, marketStats, marker, axisRails, interval: paneInterval(pane),spec:pane.chart,customMinutes:pane.customMinutes,groupControl:group,focusControl:focus,reorderControl:handle,resizeHandle,layerBar,layerHeader,layerPanel,comparisonLegend }
    if(targeted)charts[i]=mounted;else charts.push(mounted)
    if(!observed){
     installVerticalPan(chart,{allowed:()=>!mounted.mobileReading&&!mounted.cancelFreeDraw&&!drawings.hasDraft(),onChange:()=>{refreshCursor();scheduleWalletMarkers(mounted);scheduleComparisonRefresh(mounted)}})
     syncMobileChartLegend(mounted);if(isScalarFinancial(pane.coin))chart.setStyles({candle:{tooltip:{showRule:'none'}}})
    }
    mountQuickTrade(mounted,i)
    if(!observed){
     const tip=document.createElement('div');tip.className='pine-table-tooltip';tip.hidden=true;tip.setAttribute('role','tooltip')
     Object.assign(tip.style,{position:'absolute',zIndex:'20',pointerEvents:'none',maxWidth:'240px',whiteSpace:'pre-wrap',overflowWrap:'anywhere',background:'#202938',color:'#fff',borderRadius:'5px',padding:'6px 9px',fontSize:'12px',boxShadow:'0 2px 8px #0004'})
     canvas.append(tip);mounted.pineHoverTip=tip
     canvas.addEventListener('pointermove',event=>{
      let value=''
      for(const [id,indicators] of chart.getIndicatorByPaneId()){
       const rect=chart.getDom(id,'main')?.getBoundingClientRect()
       if(!rect||event.clientX<rect.left||event.clientX>=rect.right||event.clientY<rect.top||event.clientY>=rect.bottom)continue
       for(const indicator of [...indicators.values()].reverse()){
        value=pineTableTooltipAt(indicator.extendData,event.clientX-rect.left,event.clientY-rect.top,rect.width,rect.height)
        if(value)break
       }
       if(!value&&event.pointerType!=='touch'&&mounted.pineReports?.some(r=>r.paneId===id)){
        const pt=chart.convertFromPixel([{x:event.clientX-rect.left}],{paneId:id})?.[0],row=chart.getDataList()[pt?.dataIndex]
        if(row&&Number.isSafeInteger(row.timestamp)){
         const values=pineHoverValues(mounted.pineReports,row.timestamp,id)
         // Main-chart overlays only open a readout near an actual Pine point;
         // a dedicated Pine subplot shows its values anywhere on that plot.
         const near=id!=='candle_pane'||values.some(v=>v.value!==null&&Math.abs((chart.convertToPixel({dataIndex:pt.dataIndex,value:v.value},{paneId:id}).y??Infinity)-(event.clientY-rect.top))<=12)
         if(near&&values.length)value=values.map(pineReadoutLine).join('\n')
        }
       }
       break
      }
      tip.hidden=!value
      if(value){tip.textContent=value;const r=canvas.getBoundingClientRect();tip.style.left=Math.max(0,Math.min(event.clientX-r.left+12,r.width-tip.offsetWidth))+'px';tip.style.top=Math.max(0,Math.min(event.clientY-r.top+12,r.height-tip.offsetHeight))+'px'}
     })
     canvas.addEventListener('pointerleave',()=>{tip.hidden=true})
     canvas.addEventListener('pointerdown',()=>{tip.hidden=true})
    }
    mounted.disposePaneReorder=installPaneReorder(handle,el,{root,strip:$('chart-tabs'),index:i,allowed:()=>state.layout>1&&focusedPane===null&&!el.hidden,onSwap:target=>movePane(i,target)})
    const probe=({target,x,y})=>{
      touchObjectProbe={index:i,id:null}
      try{
        if(!chart.observed)target.dispatchEvent(new MouseEvent('mousedown',{bubbles:true,cancelable:true,button:2,buttons:2,clientX:x,clientY:y}))
        else target.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true,button:2,clientX:x,clientY:y}))
        return touchObjectProbe.id
      }finally{touchObjectProbe=null;lastObjectContext=null}
    }
    mounted.disposeTouchContext=installTouchContext(canvas,{
      native:!chart.observed,
      allowed:e=>!mounted.cancelFreeDraw&&!drawings.hasDraft()&&!!chart.getDataList().length&&!$('dialog').open&&!$('ux-picker').open&&(!e||e.target instanceof HTMLCanvasElement),
      open:g=>{const id=probe(g);if(!id)return false;clearMobileReadout(mounted);showDrawingQuick(mounted,null);workspaceUX?.showContext(g.x,g.y,i,id);return true},
      tap:g=>{const id=probe(g);if(id||mounted.mobileReading){clearMobileReadout(mounted);showDrawingQuick(mounted,id);return}showDrawingQuick(mounted,null);mounted.mobileReading=true;readMobileAt(mounted,g.x,g.y)},
      inspect:g=>{showDrawingQuick(mounted,null);mounted.mobileReading=true;readMobileAt(mounted,g.x,g.y)},
      readMove:e=>readMobileAt(mounted,e.clientX,e.clientY),
      finishRead:()=>{if(chart.observed)chart.drag=null}
    })
    mountComparisons(mounted,pane,i)
    el.addEventListener('pointerdown', () => {if(active!==i)selectPane(i)})
    canvas.addEventListener('pointerleave', () => {
      if(mounted.hoverData){mounted.hoverData=null;mounted.hoverRow=null;mounted.hoverIndicators=null;describe(i)}
      if (cursor?.source === i) {
        cursor = null
        refreshCursor()
      }
    })
    chart.subscribeAction('onCrosshairChange', event => {
      const shown=chart.getDataList()[event.realDataIndex],timestamp=shown?.timestamp
      if(!observed&&i===active&&shown){
       const raw=shown.rawCandle??chartRows(pane,getFeed(pane)?.rows??[]).find(r=>r.timestamp===timestamp)
       const display=uiText('数据窗口 ')+utc(timestamp)+(isScalarFinancial(pane.coin)?' · '+(shown.value??'—')+' '+financialSymbol(pane.coin).unit:' · O '+shown.open+' H '+shown.high+' L '+shown.low+' C '+shown.close)
       const lines=[display]
       if(pane.chart.scale==='indexed100'){
        const label=n=>Number(index100(n,pane.chart.indexBase)?.toFixed(4))
        lines.push(uiText('指数 OHLC ')+[shown.open,shown.high,shown.low,shown.close].map(label).join(' / '))
        if(Number.isFinite(event.y)){const point=chart.convertFromPixel([{x:event.x??0,y:event.y}],{paneId:'candle_pane'})?.[0];if(Number.isFinite(point?.value))lines.push(uiText('十字线 原价 ')+Number(point.value.toPrecision(8))+uiText(' / 指数 ')+label(point.value))}
       }
       if(raw&&pane.chart.type==='heikin')lines.push(uiText('原始 OHLC ')+[raw.open,raw.high,raw.low,raw.close].join(' / '))
       lines.push(...comparisonReadout(mounted,shown))
       mounted.hoverRow=shown
       mounted.hoverIndicators=(mounted.indicatorVisuals??[]).flatMap(v=>{if(v.setting.visible===false)return [];const result=chart.getIndicatorByPaneId(v.id??'candle_pane',v.alias)?.result?.[event.realDataIndex];const values=result?Object.values(result).filter(Number.isFinite):[];return values.length?[v.setting.name+' '+values.map(mobileNumber).join(' / ')]:[]})
       mounted.hoverData=lines;describe(i)
      }
      cursor = Number.isFinite(timestamp) ? { source: i, timestamp } : null
      refreshCursor()
    })
    const navigation = () => {
      scheduleComparisonRefresh(mounted);scheduleWalletMarkers(mounted)
      if (aligningRange||rendering&&mobileWorkspace()) return
      syncRange(i)
      refreshCursor()
    }
    chart.subscribeAction('onTooltipIconClick',event=>legendIconClick(mounted,event))
    chart.subscribeAction('onScroll', navigation)
    chart.subscribeAction('onZoom', navigation)
    chart.subscribeAction('onVisibleRangeChange',()=>{scheduleComparisonRefresh(mounted);scheduleWalletMarkers(mounted)});chart.subscribeAction('onPaneDrag',()=>{captureSubplotHeights(mounted);scheduleWalletMarkers(mounted)})
    if(!isScalarFinancial(pane.coin)&&!observed&&(pane.chart.type!=='heikin'||pane.chart.haIndicators&&pane.chart.haIndicators!=='off'))for(const [slot,setting] of pane.indicators.entries())addIndicator(mounted,setting,slot)
    updateLayerBar(mounted);updateComparisonLegend(mounted)
    const feed = getFeed(pane)
    if(observed){if(candleProjection(pane.chart)){if(feed?.rows.length)showHistory(mounted,feed.rows)}else paintTradeFeed(pane.coin)}
    else if (feed?.rows.length) showHistory(mounted, feed.rows)
    describe(i)
  }
  rendering=false
  applyGrid();selectPane(active,{gridReady:mobileWorkspace()});if(targeted)refreshCursor()
  persist()
  if (connected) refresh(false,historyTargets,false,walletRestore)
}

function projectionKey(pane){return JSON.stringify([market(pane.coin).id,paneInterval(pane)])}
function showHistory(mounted, rows,preview=false) {
  if(!preview)delete mounted.previewHistoryAt
  mounted.mobileHistoryDirty=false
  if(mounted.chart.observed){
   if(!candleProjection(mounted.spec)||mounted.replay||mounted.imported)return
   const i=charts.indexOf(mounted),pane=state.panes[i];if(!pane)return
   const closed=chartRows(pane,rows).filter(r=>r.closeTime<Date.now()&&!r.provisional)
   if(!closed.length)return
   const key=projectionKey(pane),prior=projectionHistories.get(key),next=mergeProjectionHistory(prior,closed,{rollover:true})
   if(next.previous){const archives=projectionArchives.get(key)??[];archives.push({rows:next.previous.rows,coverage:{coin:pane.coin,capturedAt:Date.now(),revision:next.previous.revision,change:next.previous.change,overflow:next.previous.overflow,projectionAnchor:key+':'+next.previous.revision+':'+next.previous.rows[0].timestamp}});projectionArchives.set(key,archives.slice(-8))}
   delete next.previous;projectionHistories.set(key,next)
   mounted.chart.setCandles(next.rows,{coin:pane.coin,capturedAt:Date.now(),source:'observed closed OHLCV projection',revision:next.revision,change:next.change,overflow:next.overflow,projectionAnchor:key+':'+next.revision+':'+next.rows[0].timestamp})

   return
  }
  if(mounted.customMinutes)rows=aggregateChartMinutes(rows,mounted.customMinutes).rows
  const decimals = rows.slice(-100).reduce((max, row) => {
    const digits = [row.open, row.high, row.low, row.close].map(value => {
      if(!Number.isFinite(value))return 0;
      const [base, exponent = 0] = String(value).split('e')
      return (base.split('.')[1]?.length ?? 0) - Number(exponent)
    })
    return Math.max(max, ...digits)
  }, 2)
  mounted.chart.setPriceVolumePrecision(Math.min(12, decimals), 2)
  // Price-overlay indicators (SMA 47,743.20, not 47,743.200000) follow the market's price precision.
  for(const v of mounted.indicatorVisuals??[])if(v.main&&v.precision!==Math.min(12,decimals)){v.precision=Math.min(12,decimals);try{mounted.chart.overrideIndicator({name:v.alias,precision:v.precision},'candle_pane')}catch{}}
  mounted.chart.applyNewData(mounted.spec.type==='heikin'?rollingHeikinRows(rows,mounted.interval,mounted.chart.getDataList(),!!mounted.spec.haIndicators&&mounted.spec.haIndicators!=='off'):displayRows(rows,mounted.spec,mounted.interval), false)
  const i=charts.indexOf(mounted);mounted.drawings.refreshSourceRows()
  if(i>=0&&!preview){refreshComparisons(mounted,state.panes[i]);queuePine(mounted,state.panes[i])}
}

async function getReferenceHistory(spec){
 const key=seriesKey(spec),feed=feeds.get(key)??{rows:[],pending:new Map(),gaps:[],rejected:0,duplicates:0};
 feeds.set(key,feed);
 const depth=Math.max(500,spec.historyDepth??500),session=connection;
 if(feed.request){await feed.request;return (feed.requestedDepth??0)>=depth?feed:getReferenceHistory(spec)}
 if(feed.rows.length&&feed.requestedDepth>=depth&&(spec.period==='1d'||referencePeriodStart(feed.referenceCheckedAt??0,spec.period)===referencePeriodStart(Date.now(),spec.period))&&(marketCatalog.get(spec.coin)?.digest?feed.digest===marketCatalog.get(spec.coin).digest:Date.now()-feed.referenceCheckedAt<15000))return feed;
 feed.request=financialClient.history(spec.coin,spec.period,{limit:depth}).then(({rows,capturedAt,digest})=>{
  if(!connected||connection!==session||feeds.get(key)!==feed)return null;
  if(!rows.length)throw Error('No financial history');
  feed.rows=rows;feed.requestedDepth=depth;feed.snapshotAt=capturedAt;feed.digest=digest;feed.referenceCheckedAt=Date.now();feed.gaps=[];feed.historyError=null;feed.historyRetryAt=0;
  return feed;
 }).catch(e=>{feed.historyError=e;feed.historyRetryAt=Date.now()+30000;throw e}).finally(()=>feed.request=null);
 return feed.request;
}
let activeHistoryJobs=0
const historyQueue=[]
function scheduleHistoryRead(read,priority){
 return new Promise((resolve,reject)=>{
  const job={read,resolve,reject,priority};if(priority)historyQueue.unshift(job);else historyQueue.push(job);drainHistoryReads()
 })
}
function drainHistoryReads(){
 while(activeHistoryJobs<(historyQueue[0]?.priority?3:2)&&historyQueue.length){const j=historyQueue.shift();activeHistoryJobs++;Promise.resolve().then(j.read).then(j.resolve,j.reject).finally(()=>{activeHistoryJobs--;drainHistoryReads()})}
}
async function getHistory(spec, force = false, repair = false, priority = false) {
 if(isFinancial(spec.coin))return getReferenceHistory(spec);
  const key = seriesKey(spec)
  const feed = feeds.get(key) ?? {
    rows: [], pending: new Map(), gaps: [], rejected: 0, duplicates: 0,
  }
  feeds.set(key, feed)
  const requestCount=Math.max(spec.historyDepth??500,spec.customMinutes?Math.min(5000,Math.max(500,spec.customMinutes*200)):500)
  if (feed.request) {const result=await feed.request;return result&&requestCount>(feed.requestedDepth??500)?getHistory(spec,force,repair,priority):result}
  const now = Date.now()
  const resumeStart=feed.resumeFrom;const incremental=requestCount<=(feed.requestedDepth??500)&&Number.isFinite(resumeStart)&&resumeStart>=now-4999*intervals[spec.period]&&!feed.gaps?.length&&!feed.archiveDepth
  if(incremental)repair=true
  if (feed.historyError&&feed.historyRetryAt>now) throw feed.historyError
  if (!force && !incremental && !feed.historyError && feed.rows.length && (!spec.customMinutes||feed.expanded) && requestCount<=(feed.requestedDepth??500) && now - Math.max(feed.snapshotAt??0,feed.liveAt??0) < 15_000) return feed
  if(spec.customMinutes||requestCount>500)feed.expanded=true
  const session = connection
  // Start on the candle boundary when restoring explicit Pine history depth.
  // An unaligned timestamp can exclude the oldest requested closed candle.
  const interval=intervals[spec.period],anchor=spec.period==='1w'?345600000:0
  const historyStart=incremental?Math.max(0,resumeStart-interval):spec.historyDepth>500?Math.max(0,Math.floor((now-anchor)/interval)*interval+anchor-requestCount*interval):now-requestCount*interval
  const archiveDepth=spec.historyDepth>500?spec.historyDepth:feed.archiveDepth
  if(archiveDepth)feed.archiveDepth=Math.max(feed.archiveDepth??0,archiveDepth)
  const read=()=>{if(!connected||session!==connection)throw new DOMException('Connection changed','AbortError');const early=priority==='chart'?firstChartRead().take(spec,{eligible:!repair&&!archiveDepth&&!spec.customMinutes&&requestCount===500}):null;if(early)return early;return (archiveDepth?closedHistory(spec,feed.archiveDepth,now,priority):isBinance(spec.coin)?binance.request(spec.coin,spec.period,historyStart,now):api({
    type: 'candleSnapshot',
    req: { coin: spec.coin, interval: spec.period, startTime: historyStart, endTime: now },
  },repair,priority,true))}
  feed.request = (isBinance(spec.coin)?read():scheduleHistoryRead(read,priority)).then(raw => {
    if (!connected || session !== connection) return null
    const { rows, rejected, duplicates } = normalizeHistory(raw, spec)
    if (!rows.length) throw new Error(uiText('无历史行情'))
    feed.rows = feed.archiveDepth ? mergeHistory(mergeHistory(feed.rows,rows),feed.pending.values()).slice(-Math.max(5000,feed.archiveDepth+1)) : repair || feed.expanded ? repairObservedHistory(feed.rows, rows, feed.pending.values(), feed.expanded ? 5000 : 600) : mergeHistory(rows, feed.pending.values()).slice(-600)
    feed.requestedDepth=Math.max(feed.requestedDepth??500,requestCount,feed.archiveDepth??0)
    feed.snapshotAt = raw.sourceObservedAt??Date.now()
    feed.rejected = rejected
    feed.duplicates = duplicates
    feed.gaps = summarizeBars(feed.rows, intervals[spec.period])
    feed.historyError=null;feed.historyRetryAt=0;feed.historyFailures=0;delete feed.resumeFrom
    feed.pending.clear()
    return feed
  }).catch(error=>{
    if(connected&&session===connection&&feeds.get(key)===feed){
      const delay=historyRetryDelay(error,feed.historyFailures=(feed.historyFailures??0)+1)
      feed.historyError=error;feed.historyRetryAt=delay===null?0:Date.now()+delay
    }
    throw error
  }).finally(() => {
    feed.request = null
    if(!feed.historyError||feed.rows.length)feed.pending.clear()
  })
  return feed.request
}

// Manual pagination shares a feed across panes and preserves each viewport.
async function loadOlder(i) {
  const mounted=charts[i],pane=state.panes[i],spec={coin:pane.coin,period:pane.period}
  const feed=getFeed(spec),session=connection,interval=intervals[spec.period]
  if(!connected||!feed?.rows.length)throw Error(uiText('请先连接并加载行情'))
  if(feed.olderRequest)return feed.olderRequest
  if(feed.rows.length>=5000)throw Error(uiText('已达到本地 5000 根历史窗口上限'))
  const first=feed.rows[0].timestamp
  if(isFinancial(spec.coin)){
   const {rows}=await financialClient.history(spec.coin,spec.period,{before:first,limit:Math.min(500,5000-feed.rows.length)});
   if(!rows.length)throw Error(uiText('无历史行情'));
   feed.rows=[...rows,...feed.rows];feed.requestedDepth=feed.rows.length;
   charts.forEach((m,j)=>{if(seriesKey(state.panes[j])===seriesKey(spec))showHistory(m,feed.rows)});
   return rows.length;
  }
  feed.olderRequest=(async()=>{
    const raw=isBinance(spec.coin)?await binance.request(spec.coin,spec.period,Math.max(0,first-500*interval),first-1):await api({type:'candleSnapshot',req:{coin:spec.coin,interval:spec.period,startTime:Math.max(0,first-500*interval),endTime:first-1}})
    if(!connected||session!==connection||getFeed(spec)!==feed)throw Error(uiText('连接已改变'))
    const {rows}=normalizeHistory(raw,spec)
    const merged=prependObservedHistory(feed.rows,rows)
    const added=merged.length-feed.rows.length
    if(added<=0)throw Error(uiText('该请求未返回更早的可用行情（交易所历史覆盖有限）'))
    feed.expanded=true;feed.olderAt=Date.now();feed.rows=merged;feed.gaps=summarizeBars(merged,interval)
    aligningRange=true
    try{
      charts.forEach((m,j)=>{
        if(m.chart.observed&&!candleProjection(m.spec)||seriesKey(state.panes[j])!==seriesKey(spec))return
        const range=visibleTimes(m.chart,m.interval)
        showHistory(m,feed.rows)
        if(range)alignTimeRange(m.chart,m.interval,range)
        describe(j)
      })
    }finally{aligningRange=false}
    refreshCursor()
    return added
  })().finally(()=>{feed.olderRequest=null})
  return feed.olderRequest
}

async function repairGap(spec,feed){
  const now=Date.now(),interval=intervals[spec.period],session=connection
  if(!connected||!shouldRepairGap(feed,now,interval))return
  feed.lastRepairAt=now;feed.repairStatus=uiText('已发现行情缺口 · 正在请求历史补缺')
  const update=()=>charts.forEach((_,i)=>{if(seriesKey(state.panes[i])===seriesKey(spec))describe(i)})
  update()
  try{
    const result=await getHistory(spec,true,true)
    if(!result||session!==connection||feeds.get(seriesKey(spec))!==feed)return
    feed.repairStatus=feed.gaps.length?uiText('历史补缺后仍有 ')+feed.gaps.length+uiText(' 处缺口'):uiText('历史补缺完成（已观测窗口内）')
    charts.forEach((mounted,i)=>{
      if(mounted.chart.observed&&!candleProjection(mounted.spec)||seriesKey(state.panes[i])!==seriesKey(spec))return
      const range=visibleTimes(mounted.chart,mounted.interval)
      const atTail=mounted.chart.getVisibleRange().to>=mounted.chart.getDataList().length
      showHistory(mounted,feed.rows)
      if(range&&!atTail){aligningRange=true;try{alignTimeRange(mounted.chart,mounted.interval,range)}finally{aligningRange=false}}
    })
  }catch(e){if(session===connection)feed.repairStatus=uiText('历史补缺失败 · ')+e.message}
  finally{if(session===connection)update()}
}

// A healthy shared WebSocket is not proof that each pane has history.
// Re-arm the timer on a recreated pane, and share the actual read by feed key.
function schedulePaneHistoryRetry(mounted,i,feed,session){
  clearTimeout(mounted.historyRetryTimer)
  if(!connected||session!==connection||charts[i]!==mounted||!feed?.historyRetryAt)return
  mounted.historyRetryAt=feed.historyRetryAt
  mounted.historyRetryTimer=setTimeout(()=>{
    mounted.historyRetryTimer=null
    if(connected&&session===connection&&charts[i]===mounted){
      if(deferMobileRecovery({mobile:mobileWorkspace(),hidden:mounted.el.hidden,active:i===active,ordinary:canDeferMobileChart(mounted,i),background:true})){mounted.deferredRecovery=true;return}
      void loadPane(i,false)
    }
  },Math.min(2147483647,Math.max(0,feed.historyRetryAt-Date.now())+i*150))
}

async function loadPane(i, force) {
  const mounted = charts[i]
  if(!connected||!mounted||mounted.loading)return
  const { coin, period,customMinutes,pine } = state.panes[i],spec={coin,period,customMinutes,historyDepth:Math.max(500,...(pine??[]).map(s=>s.historyDepth??500))}
  const session = connection
  force=force||!!mounted.deferredRecovery
  clearTimeout(mounted.historyRetryTimer);mounted.historyRetryAt=0
  mounted.loading = true
  mounted.error = null
  describe(i)
  try {
    // Display only previously observed public candles while the real history
    // read waits for exchange quota. Never publish a preview as a fresh feed,
    // use it for trading/Pine evidence, or consume another network request.
    if(!mounted.chart.observed&&!mounted.chart.getDataList().length&&!isFinancial(coin)&&!isBinance(coin)){
      const cached=await cachedChartPreview(coin,period==='1w'?'1d':period)
      if(session!==connection||charts[i]!==mounted)return
      if(cached&&!getFeed(spec)?.rows.length){
        const raw=period==='1w'?hyperliquidWeeksFromDays(cached.rows):cached.rows
        const {rows}=normalizeHistory(raw,spec)
        if(rows.length){mounted.previewHistoryAt=cached.observedAt;showHistory(mounted,rows,true);describe(i)}
      }
    }
    const feed = await getHistory(spec, force, false, i===active?'chart':false)
    if (!feed || session !== connection || charts[i] !== mounted) return
    mounted.deferredRecovery=false
    if(mounted.chart.observed){if(candleProjection(mounted.spec))showHistory(mounted,feed.rows);return}
    const current = mounted.chart.getDataList()
    if (mounted.previewHistoryAt || current.length !== feed.rows.length || current.some((row, index) => row !== feed.rows[index])) {
      showHistory(mounted, feed.rows)
      if (syncEnabled(state,state.panes[active],'syncRange') && active !== i) syncRange(active)
    }
  } catch (error) {
    if (session === connection&&charts[i]===mounted){
      mounted.error = error.message
      schedulePaneHistoryRetry(mounted,i,getFeed(spec),session)
    }
  } finally {
    if (session === connection && charts[i] === mounted) {
      mounted.loading = false
      describe(i)
    }
  }
}

function recoverAuxiliaryHistory(spec,force,recovery){
 const feed=getFeed(spec);if(recovery){const start=recoveryStart(feed,Math.max(500,spec.historyDepth??500),intervals[spec.period],Date.now());if(start!==null)feed.resumeFrom=start}
 return getHistory(spec,force)
}
function refresh(force = false,targets=null,backgroundRecovery=false,walletRestore=false) {
  if(pageSleeping())return
  // Rebuilding the layout for one changed symbol must not refresh healthy
  // unrelated histories. Reattach pending/failed panes so they can recover.
  for(const i of [active,...charts.map((_,i)=>i).filter(i=>i!==active)]){
    const m=charts[i],feed=getFeed(state.panes[i])
    if(!targets||targets.includes(i)||!backgroundRecovery&&(feed?.request||feed?.historyError||!feed?.rows.length)){
     if(backgroundRecovery||walletRestore&&feed&&!feed.request&&!feed.historyError&&Date.now()-Math.max(feed.snapshotAt??0,feed.liveAt??0)>=15000){const start=recoveryStart(feed,Math.max(500,...(state.panes[i].pine??[]).map(p=>p.historyDepth??500)),intervals[state.panes[i].period],Date.now());if(start!==null)feed.resumeFrom=start}
     if(deferMobileInitialHistory({mobile:mobileWorkspace(),hidden:m.el.hidden,active:i===active,ordinary:canDeferMobileChart(m,i),hasHistory:!!feed?.rows?.length})||deferMobileRecovery({mobile:mobileWorkspace(),hidden:m.el.hidden,active:i===active,ordinary:canDeferMobileChart(m,i),background:backgroundRecovery})){
      m.deferredRecovery=true;continue
     }
     void loadPane(i,force)
    }
  }
  for(const spec of comparisonSpecs(targets).values())recoverAuxiliaryHistory(spec,force,backgroundRecovery).then(()=>{charts.forEach((m,i)=>{if(m.comparisons?.some(c=>!c.setting.localId&&seriesKey({coin:c.setting.coin,period:state.panes[i].period})===seriesKey(spec))){refreshComparisons(m,state.panes[i]);describe(i)}})}).catch(e=>notice(uiText('比较行情: ')+e.message,true))
  for(const spec of pineFeedSpecs(targets).values())recoverAuxiliaryHistory(spec,force,backgroundRecovery).then(()=>{charts.forEach((m,i)=>queuePine(m,state.panes[i]))}).catch(()=>{})
  subscriptions()
}

function prepareReferencePane(p){
 if(!isFinancial(p.coin)){if(!Object.hasOwn(intervals,p.period))p.period='1d';return;}
 if(!financialPeriod(p.coin,p.period))p.period=financialSymbol(p.coin).nativePeriod;
 delete p.customMinutes;
 if(isScalarFinancial(p.coin)){p.chart={...p.chart,type:'line',scale:'normal'};return}
 if(isObserved(p.chart)||['volumecandles','heikin'].includes(p.chart.type))p.chart={...p.chart,type:'candles'};
}
function dismissFirstVisit(){if(firstVisitCard?.isConnected){firstVisitCard.querySelector('.first-visit-close')?.click();firstVisitCard=null}}
function changeCoin(coin) {
  dismissFirstVisit();startupLinkPane=null
  if (!known.has(coin)) return
  recordMarket(coin)
  const targets=[]
  charts.forEach((_, i) => {
    if (i === active || (syncEnabled(state,state.panes[active],'syncSymbol') && sameSyncGroup(state.panes[i],state.panes[active]))){if(state.panes[i].coin!==coin)targets.push(i);state.panes[i].coin=coin;prepareReferencePane(state.panes[i])}
  })
  if(targets.length)render(targets)
  else if(connected&&getFeed(state.panes[active])?.historyError)void loadPane(active,false)

}

function changePeriod(period) {
  dismissFirstVisit();startupLinkPane=null
  const targets=[]
  charts.forEach((_, i) => {
    if (i === active || (syncEnabled(state,state.panes[active],'syncPeriod') && sameSyncGroup(state.panes[i],state.panes[active]))){const p=state.panes[i];if(isFinancial(p.coin)?!financialPeriod(p.coin,period):!periods.includes(period))return;if(p.period!==period||p.customMinutes)targets.push(i);p.period=period;delete p.customMinutes}
  })
  if(mobileWorkspace()){if(targets.length)render(targets)}
  else render()
}

function changeCustomPeriod(minutes){
  dismissFirstVisit();startupLinkPane=null
 if(!validCustomMinutes(minutes)){notice(uiText('周期须为2–1440分钟'),true);return}
 const targets=[]
 charts.forEach((_,i)=>{if(i===active||syncEnabled(state,state.panes[active],'syncPeriod')&&sameSyncGroup(state.panes[i],state.panes[active])){const p=state.panes[i];if(isFinancial(p.coin))return;if(p.period!=='1m'||p.customMinutes!==minutes)targets.push(i);p.period='1m';p.customMinutes=minutes}})
 if(mobileWorkspace()){if(targets.length)render(targets)}
 else render()
}
$('custom-period').onclick=()=>{
 const input=document.createElement('input');input.type='number';input.min='2';input.max='1440';input.step='1';input.value=state.panes[active].customMinutes??7
 const content=document.createElement('div');content.className='custom-period-choices';const choices=document.createElement('div');for(const n of [2,3,7,10,30,45,90]){const b=document.createElement('button');b.type='button';b.textContent=n+'m';b.onclick=()=>{input.value=String(n);input.dispatchEvent(new Event('input',{bubbles:true}))};choices.append(b)}content.append(choices,input)
 showDialog(uiText('自定义周期（分钟，24/7 UTC真实1m聚合）'),content,()=>changeCustomPeriod(Number(input.value)))
}
let binanceTradeWanted=new Set()
// Live book: open by default on desktop; on phones only while the sheet shows it.
// Created lazily: subscriptions() can run before this point of module evaluation.
var liveBookInstance=null
// On phones the book lives in the Trade sheet above the order ticket (as on Hyperliquid's
// app); on desktop it stays in the right column. Each place remembers its own open state.
const liveBookKey=()=>$('live-book').parentElement?.id==='account-hub'?'charts.livebook.hub.open':'charts.livebook.open'
function restoreLiveBookOpen(){const el=$('live-book'),key=liveBookKey();el.dataset.restoring='1';try{const saved=localStorage.getItem(key);el.open=saved!==null?saved==='1':key==='charts.livebook.hub.open'?innerHeight>=740:!matchMedia('(max-width: 760px)').matches}catch{el.open=true}queueMicrotask(()=>delete el.dataset.restoring)}
function placeLiveBook(){
 const el=$('live-book'),hub=$('account-hub');if(!el||!hub)return
 const inHub=mobileWorkspace()&&hub.open,target=inHub?hub:$('watch-sidebar')
 if(el.parentElement===target)return
 if(inHub)hub.append(el)
 else $('watch-sidebar').insertBefore(el,$('v3-workspace-panel'))
 restoreLiveBookOpen();liveBookInstance?.setDepth(liveBookDepth());subscriptions()
}
// Rows per side: about half the sidebar height on desktop so the spread and both sides
// stay in view at 720-900px tall windows; 5 per side inside the phone Trade sheet.
function liveBookDepth(){
 if(mobileWorkspace()||$('live-book').parentElement?.id==='account-hub')return 5
 const h=$('watch-sidebar').clientHeight||innerHeight-160
 return Math.max(3,Math.min(12,Math.floor((h*.48-112)/36)))
}
function liveBookView(){
 if(liveBookInstance)return liveBookInstance
 liveBookInstance=createLiveBook($('live-book-body'),{t:uiText,depth:liveBookDepth(),onPick:price=>{if(!accountHub)return;if(mobileWorkspace())setMobileSidebar(null,{focus:false});accountHub.fillLimitPrice(price)}})
 restoreLiveBookOpen()
 addEventListener('resize',()=>liveBookInstance?.setDepth(liveBookDepth()),{passive:true})
 $('live-book').addEventListener('toggle',()=>{if(!$('live-book').dataset.restoring)try{localStorage.setItem(liveBookKey(),$('live-book').open?'1':'0')}catch{};subscriptions()})
 return liveBookInstance
}
function liveBookCoin(){
 const coin=state.panes[active]?.coin,sidebar=$('watch-sidebar'),el=$('live-book'),inHub=el.parentElement?.id==='account-hub'
 if(!coin||!el.open||pageSleeping())return null
 if(inHub?!$('account-hub').open:mobileWorkspace()?!sidebar.classList.contains('mobile-open'):getComputedStyle(sidebar).display==='none')return null
 return coin
}
function subscriptions() {
  {const coin=state.panes[active]?.coin;liveBookView().setCoin(coin,!!coin&&!isBinance(coin)&&!isFinancial(coin))}
  if(connected){const tradeCoins=[...new Set(charts.flatMap((m,i)=>m.chart.observed&&!candleProjection(m.spec)&&isBinance(state.panes[i].coin)||m.drawings.hasProfiles()&&isBinance(state.panes[i].coin)||[...(m.pineLive?.values()??[])].some(x=>!x.stopped)&&isBinance(state.panes[i].coin)?[state.panes[i].coin]:[]))];const next=new Set(tradeCoins);for(const coin of binanceTradeWanted)if(!next.has(coin)){const f=tradeFeeds.get(coin);if(f){f.disconnect=true;f.revision++;paintTradeFeed(coin)}}binanceTradeWanted=next;binance.sync([...charts.map((_,i)=>state.panes[i]),...comparisonSpecs().values(),...pineFeedSpecs().values(),...state.watch.filter(isBinance).map(coin=>({coin,period:'1m'}))],receiveCandle,tradeCoins,trade=>{const f=tradeFeeds.get(trade.coin);if(!f||f.disconnect||!binanceTradeWanted.has(trade.coin))return;const batch=normalizeTrades([trade],trade.coin).map(t=>({...t,receivedAt:Date.now()}));observePineTrades(trade.coin,batch);const capacity=Math.max(0,25000-f.pending.length);f.pending.push(...batch.slice(0,capacity));f.overflow+=Math.max(0,batch.length-capacity);if(tradeRenderTimer===null)tradeRenderTimer=setTimeout(flushTradeFeeds,250)},kind=>{const venue=kind==='USDM-RAW'?'USDM':kind,raw=kind!=='USDM';if(raw)for(const [coin,f] of tradeFeeds)if(binanceTradeWanted.has(coin)&&coin.includes(':'+venue+':')){f.disconnect=true;f.revision++;paintTradeFeed(coin)}for(const [i,m] of charts.entries())if(state.panes[i].coin.startsWith('BINANCE:'+venue+':'))for(const setting of state.panes[i].pine??[])if((kind==='SPOT'||(raw?setting.mode==='resin-tick':setting.mode==='resin-live'))&&m.pineLive?.has(setting.name)){const reason='Binance WebSocket disconnected; observed session stopped';m.pineLive.get(setting.name).stop(reason);m.pineErrors??=new Map();m.pineErrors.set(setting.name,reason);m.pineRuns?.delete(setting.name);describe(i)}},kind=>{if(kind==='USDM')return;for(const coin of tradeCoins)if(coin.includes(':'+(kind==='USDM-RAW'?'USDM':kind)+':')&&tradeFeeds.get(coin)?.disconnect)void seedTradeFeed(coin)});for(const coin of tradeCoins)if(!tradeFeeds.has(coin)||tradeFeeds.get(coin).disconnect)void seedTradeFeed(coin)}
  if (socket?.readyState !== 1) return
  const wanted = new Map(charts.map((_, i) => {
    const pane = state.panes[i]
    return candleSubscription(pane)
  }).filter(([key,spec])=>!isBinance(spec.coin)&&!isFinancial(spec.coin)))
  for(const [i,m] of charts.entries())if(m.chart.observed&&!candleProjection(m.spec)||!m.chart.observed&&m.drawings.hasProfiles()){
    const coin=state.panes[i].coin
    if(!isBinance(coin)&&!isFinancial(coin))wanted.set('trades:'+coin,{type:'trades',coin})
  }
  for(const [i,m] of charts.entries())if((state.panes[i].pine??[]).some(s=>s.mode==='resin-tick'&&m.pineLive?.has(s.name)&&!m.pineLive.get(s.name).stopped)){const coin=state.panes[i].coin;if(!isBinance(coin)&&!isFinancial(coin))wanted.set('trades:'+coin,{type:'trades',coin})}
  for(const [key,spec] of comparisonSpecs())if(!isBinance(spec.coin)&&!isFinancial(spec.coin))wanted.set(...candleSubscription(spec))
  for(const [key,spec] of pineFeedSpecs())if(!isBinance(spec.coin)&&!isFinancial(spec.coin))wanted.set(...candleSubscription(spec))
  // Only observed charts, profiles and tick Pine need a historical trade seed.
  // The live book consumes WebSocket trades directly, even when it is the only consumer.
  const seededCoins=new Set([...wanted.values()].filter(x=>x.type==='trades').map(x=>x.coin))
  {const coin=liveBookCoin();if(coin&&!isBinance(coin)&&!isFinancial(coin)){wanted.set('book:'+coin,{type:'l2Book',coin});if(!wanted.has('trades:'+coin))wanted.set('trades:'+coin,{type:'trades',coin})}}
  for(const dex of new Set([...state.watch,...charts.map((_,i)=>state.panes[i].coin)].filter(c=>!isBinance(c)&&!isFinancial(c)).map(marketDex).filter(Boolean)))wanted.set('mids:'+dex,{type:'allMids',dex})
  for (const [key, subscription] of subscribed) {
    if (!wanted.has(key)) {
      socket.send(JSON.stringify({ method: 'unsubscribe', subscription }))
      subscribed.delete(key)
      if(subscription.type==='trades'){const f=tradeFeeds.get(subscription.coin);if(f){f.seedController?.abort();f.disconnect=true;f.stream=null}}
    }
  }
  for (const [key, subscription] of wanted) {
    if (!subscribed.has(key)) {
      socket.send(JSON.stringify({ method: 'subscribe', subscription }))
      subscribed.set(key, subscription)
    }
  }
  // Demand can change without changing the socket subscription (e.g. book ->
  // observed chart). Start or cancel the seed by actual consumer demand.
  for(const [coin,f] of tradeFeeds)if(!isBinance(coin)&&!seededCoins.has(coin)&&!f.disconnect){f.seedController?.abort();f.disconnect=true;f.stream=null}
  for(const coin of seededCoins)void seedTradeFeed(coin)
}

function receiveCandle(raw,derived=false) {
  if (!raw) return
  if(raw.i==='1d'&&!derived)deriveWeeklyCandle(raw)
  if(isBinance(raw.s)){const value=Number(raw.c);if(Number.isFinite(value)&&value>0){const prior=quotes.get(raw.s);quotes.set(raw.s,{value,receivedAt:Date.now(),direction:!prior?'flat':value>prior.value?'up':value<prior.value?'down':prior.direction,stream:null});refreshWatchQuotes()}}
  const start=diagnostics?performance.now():0
  const spec = { coin: raw.s, period: raw.i }
  const feed = getFeed(spec)
  if (!feed || !derived&&!isBinance(spec.coin)&&!subscribed.has(seriesKey(spec))) return
  const row = normalizeCandle(raw, spec)
  if (!row) return
  observeLivePine(spec,row,Date.now(),raw.confirmed===true)
  if (feed.request||!feed.rows.length){feed.pending.set(row.timestamp,row);while(feed.pending.size>600)feed.pending.delete(feed.pending.keys().next().value)}
  const last = feed.rows.at(-1)
  if (!last || row.timestamp < last.timestamp) return
  if(sameCandle(last,row)){
    feed.liveAt=Date.now()
    charts.forEach((_,i)=>{if(seriesKey(state.panes[i])===seriesKey(spec))describe(i)})
    if(feed.gaps.length)void repairGap(spec,feed)
    measureDispatch(start,true)
    return
  }
  if (row.timestamp === last.timestamp) feed.rows[feed.rows.length - 1] = row
  else feed.rows.push(row)
  // Keep the chart and captured research data on the same bounded history.
  const trimmed = feed.rows.length > (feed.archiveDepth ? Math.max(5000,feed.archiveDepth+1) : feed.expanded ? 5000 : 600)
  if (trimmed) feed.rows.shift()
  feed.liveAt = Date.now()
  if (row.timestamp > last.timestamp) feed.gaps = summarizeBars(feed.rows, intervals[spec.period])
  charts.forEach((mounted, i) => {
    if(mounted.chart.observed&&candleProjection(mounted.spec)&&seriesKey(state.panes[i])===seriesKey(spec)){if(row.timestamp!==last.timestamp||trimmed)showHistory(mounted,feed.rows);describe(i);return}
    if (mounted.chart.observed || seriesKey(state.panes[i]) !== seriesKey(spec) || (!mounted.chart.getDataList().length&&!mounted.customMinutes)) return
    if(canDeferMobileChart(mounted,i)){mounted.mobileHistoryDirty=true;describe(i);return}
    if(mounted.mobileHistoryDirty){flushMobileChart(mounted,i);describe(i);return}
    if (trimmed || mounted.customMinutes) {
      const range = visibleTimes(mounted.chart,mounted.interval)
      const atTail = mounted.chart.getVisibleRange().to >= mounted.chart.getDataList().length
      showHistory(mounted, feed.rows)
      if (range && !atTail) {
        aligningRange = true
        try { alignTimeRange(mounted.chart,mounted.interval,range) }
        finally { aligningRange = false }
      }
    } else if(mounted.spec.type==='heikin'){
      const displayed=mounted.chart.getDataList(),last=displayed.at(-1)
      const previous=last?.timestamp===row.timestamp?displayed.at(-2):last
      mounted.chart.updateData(heikinRow(row,previous,mounted.interval,!!mounted.spec.haIndicators&&mounted.spec.haIndicators!=='off'))
    }else{
      mounted.chart.updateData(row)
    }
    mounted.drawings.refreshSourceRows();queuePine(mounted,state.panes[i]);describe(i)
  })
  charts.forEach((m,i)=>{const pane=state.panes[i];if(m.comparisons?.some(c=>pane.period===spec.period&&(c.setting.coin===spec.coin||pane.coin===spec.coin)))scheduleComparisonRefresh(m,true)})
  if(pineFeedSpecs().has(seriesKey(spec)))charts.forEach((m,i)=>queuePine(m,state.panes[i]))
  refreshCursor()
  if(feed.gaps.length)void repairGap(spec,feed)
  measureDispatch(start,false)
}

let sharedReconnectAttempts=0,marketRecoveryPending=false,degradedTick=0
function openSocket() {
  if(pageSleeping()||!connected)return
  const stream = openPublicMarketSocket(WS)
  socket = stream;wsLastMessage=wsOpenedAt=wsLastData=0
  clearTimeout(wsConnectTimer);wsConnectTimer=setTimeout(()=>{if(socket===stream&&stream.readyState!==1)stream.close()},6000)
  sharedWatchKey=null
  subscribed = new Map()
  stream.onopen = () => {
    if (socket !== stream) return
    clearTimeout(wsConnectTimer);wsOpenedAt=wsLastMessage=Date.now()
    notice(uiText('已连接 · Hyperliquid'))
    subscriptions()
    sendSharedWatch()
    stream.send(JSON.stringify({ method: 'subscribe', subscription: { type: 'allMids' } }))
    watchRender()
    charts.forEach((_, i) => describe(i))
  }
  stream.onmessage = event => {
    if (socket !== stream) return
    wsLastMessage=Date.now()
    let message
    try { message = JSON.parse(event.data) } catch { return }
    if(message.channel==='error'&&!WS_ENDPOINTS.includes(WS)){
      const sub=message.data?.subscription
      if(sub?.type==='candle'){subscribed.delete(seriesKey({coin:sub.coin,period:sub.interval}));charts.forEach((m,i)=>{if(state.panes[i].coin===sub.coin&&state.panes[i].period===sub.interval){m.error=String(message.data.message??'market_unavailable');describe(i)}})}
      if(sub?.type==='trades')subscribed.delete('trades:'+sub.coin)
      if(sub?.type==='l2Book')subscribed.delete('book:'+sub.coin)
      notice(uiText('行情暂不可用')+' · '+String(message.data?.message??'market_unavailable'),true);return
    }
    if (message.channel === 'allMids') {
      if(marketRecoveryPending){marketRecoveryPending=false;refresh(false,null,true)}
      wsLastData=Date.now();sharedReconnectAttempts=0
      const receivedAt = Date.now()
      for (const [coin, raw] of Object.entries(message.data?.mids ?? {})) {
        const value = Number(raw)
        if (known.has(coin) && Number.isFinite(value) && value > 0) {
          const previous=quotes.get(coin)
          // Compare successive quotes within this live stream only; snapshots
          // after reconnect establish a new neutral baseline.
          const direction=previous?.stream!==stream?'flat':value>previous.value?'up':value<previous.value?'down':previous.direction
          quotes.set(coin,{value,receivedAt,direction,stream})
        }
      }
      refreshWatchQuotes()
    }
    if (message.channel === 'candle'){if(marketRecoveryPending){marketRecoveryPending=false;refresh(false,null,true)}wsLastData=Date.now();sharedReconnectAttempts=0;receiveCandle(message.data)}
    if (message.channel === 'trades'){queueTrades(message.data);liveBookInstance?.trades(message.data)}
    if (message.channel === 'l2Book') liveBookInstance?.book(message.data)
  }
  stream.onclose = () => {
    if (socket !== stream || !connected) return
    clearTimeout(wsConnectTimer);markTradeDisconnect(false);marketRecoveryPending=true
    stopLivePine('WebSocket disconnected; observed session stopped')
    notice(uiText('行情断开 · 自动重连'), true)
    watchRender()
    charts.forEach((_, i) => describe(i))
    // Switch the actual mainnet host on each failed connection. Keep a
    // healthy live connection; do not churn subscriptions just to round-robin.
    if(WS_ENDPOINTS.includes(WS))WS=WS_ENDPOINTS[(WS_ENDPOINTS.indexOf(WS)+1)%WS_ENDPOINTS.length]
    const delay=Math.min(30000,1000*2**Math.min(5,sharedReconnectAttempts++))+Math.random()*500
    reconnectTimer = setTimeout(() => {
      openSocket()
    }, delay)
  }
  stream.onerror = () => stream.close()
}

async function connect() {
  if(pageSleeping()&&!connected)return
  const session = ++connection
  chartHistoryController.abort();chartHistoryController=new AbortController()
  if (connected) {
    connected = false
    binance.pause();binanceTradeWanted.clear()
    clearTimeout(reconnectTimer);clearTimeout(wsConnectTimer)
    const stream = socket
    socket = null
    stream?.close()
    markTradeDisconnect()
    stopLivePine('Market disconnected; observed session stopped')
    // Preserve already displayed data while rejecting in-flight results.
    for (const [key, feed] of feeds) feeds.set(key, { ...feed, request: null, pending: new Map() })
    notice(uiText('已断开 · 保留最近收到的数据'), true)
    charts.forEach((mounted, i) => {
      clearTimeout(mounted.historyRetryTimer);mounted.historyRetryAt=0
      mounted.loading = false
      mounted.error = null
      describe(i)
    })
    watchRender()
    return
  }
  notice(uiText('正在连接交易所…'))
  const transport=await marketTransport()
  if(session!==connection||pageSleeping())return
  API=transport.info;WS=transport.ws
  connected = true
  marketRecoveryPending=false;degradedTick=0
  binance.resume()
  openSocket()
  refresh(true,null,[...feeds.values()].some(f=>f.rows.length>0))
  try {
    const meta = await api({ type: 'meta' })
    if (session !== connection) return
    for (const item of meta.universe ?? []) {
      if (!item.isDelisted && typeof item.name === 'string') known.add(item.name)
    }
    setSelect();setTimeout(()=>{if(session===connection&&connected&&!pageSleeping())void loadMarketCatalog()},1500);deepLinkAfterMeta()
  } catch (error) {
    if (session === connection) notice(uiFormat`标的列表获取失败：${error.message}`, true)
  }
}

function showDialog(title, body, onConfirm) {
  const cancel=$('dialog').querySelector('button[value=cancel]'),confirm=$('confirm')
  configureDialogActions($('dialog'),confirm,cancel,{onConfirm,labelConfirm:uiText('确认'),labelClose:uiText('关闭')});$('confirm').formNoValidate=body.classList?.contains('indicator-center')??false
  cancel.formNoValidate=true
  $('dialog').classList.toggle('indicator-parameter-dialog',body.classList?.contains('indicator-instance-editor')??false)
  $('dialog').classList.toggle('indicator-center-dialog',body.classList?.contains('indicator-center')??false)
  $('dialog').classList.toggle('market-picker-dialog',body.classList?.contains('market-picker')??false)
  $('dialog').classList.toggle('comparison-sheet',body.classList?.contains('comparison-picker')??false)
  $('dialog').classList.toggle('pine-editor-dialog',!!body.querySelector?.('.pine-source-editor'))
  for(const editor of body.querySelectorAll?.('textarea.pine-source-editor')??[])enhancePineEditor(editor)
  $('dialog').classList.toggle('mobile-settings-sheet',body.classList?.contains('mobile-chart-settings')??false)
  $('dialog').classList.toggle('tv-migration-dialog',body.classList?.contains('tv-migration')??false)
  $('dialogTitle').textContent = title
  $('dialogBody').replaceChildren(body)
  dialogAction = onConfirm
  $('dialog').returnValue = ''
  const d=$('dialog');$('dialog-close').disabled=false
  installModalPolicy(d,{onCancel:async()=>{if(await (body.confirmDismiss?.()??true)&&d.open)d.close('cancel')},canCancel:()=>!d.querySelector('button[value=cancel]').disabled})
  d.showModal()
}

$('dialog').querySelector('form').addEventListener('submit',e=>{if($('dialog').dataset.modalAction==='close'){e.preventDefault()}})
$('dialog-close').onclick=()=>dismissModal($('dialog'))
$('dialog-close').setAttribute('aria-label',uiText('关闭弹窗'));$('dialog-close').title=uiText('关闭弹窗')
$('dialog').querySelector('button[value=cancel]').onclick=e=>{e.preventDefault();dismissModal($('dialog'))}

$('dialog').addEventListener('close', () => {
  if($('dialog').open)return
  if(fillDialogOwner){fillDialogOwner=null;$('dialogBody').replaceChildren()}
  const action=dialogAction;dialogAction=null;$('confirm').disabled=false
  if ($('dialog').returnValue === 'default') action?.()
  else if($('workspace-hint').textContent){$('workspace-hint').textContent='';updateMobileDraft()}
})
let marketConnectJob=null
function ensureMarketConnection(){if(pageSleeping())return Promise.resolve();if(connected)return Promise.resolve();try{localStorage.removeItem('charts.market.explicitDisconnect')}catch{};if(!marketConnectJob)marketConnectJob=connect().finally(()=>{marketConnectJob=null});return marketConnectJob}
function stopMarketConnection(){try{localStorage.setItem('charts.market.explicitDisconnect','1')}catch{};return connected?connect():Promise.resolve()}
$('symbol').onchange = event => changeCoin(event.target.value)
for(const [type,label] of Object.entries(CHART_TYPES)){
 const option=new Option(label,type)
 option.setAttribute('aria-label',label)
 // The label attribute keeps native pickers (Safari, Firefox) from listing the preview
 // SVG's glyph text ("×××OO×××Point & Figure"); previews render only where the
 // customizable select can draw them.
 option.label=label
 if(CSS.supports('appearance','base-select'))option.prepend(chartSample(type))
 $('chart-type').add(option)
}
$('chart-type').onchange=e=>{
 const pane=state.panes[active];if(isFinancial(pane.coin)&&(isObserved({type:e.target.value})||['heikin','volumecandles'].includes(e.target.value)))return;pane.chart={...pane.chart,type:e.target.value};render()
}
$('chart-settings').onclick=()=>{
 const pane=state.panes[active],spec=pane.chart,wrap=document.createElement('div');
 const fields={},defaultColors=palette(spec);
 function control(key,title,options){
  const label=document.createElement('label');label.textContent=title+' ';
  const node=document.createElement('select');for(const [v,t] of options)node.add(new Option(t,v));node.value=spec[key]??(key==='haIndicators'?'off':'');label.append(node);wrap.append(label);fields[key]=node
 }
 control('scale',uiText('价格坐标'),[['normal',uiText('普通')],['log',uiText('对数')],['percentage',uiText('百分比（图表基准）')],['indexed100',uiText('Indexed100（固定价格基准）')]]);
 control('side',uiText('价格轴位置'),[['right',uiText('右侧')],['left',uiText('左侧')]]);
 const reverse=document.createElement('input');reverse.type='checkbox';reverse.checked=spec.reverse;
 const r=document.createElement('label');r.append(reverse,uiText(' 反转价格轴'));wrap.append(r);
 for(const [key,title,defaultValue] of [['up',uiText('上涨色'),defaultColors.up],['down',uiText('下跌色'),defaultColors.down],['line',uiText('线图色'),defaultColors.line]]){
  const l=document.createElement('label'),n=document.createElement('input');n.type='color';n.value=spec[key]??defaultValue;l.append(title+' ',n);wrap.append(l);fields[key]=n
 }
 if(spec.type==='heikin')control('haIndicators',uiText('指标计算来源'),[['off',uiText('不叠加指标')],['displayed',uiText('默认 HA 合成 OHLC')],['raw',uiText('默认原始真实 OHLC')]])
 const indexBase=document.createElement('input');indexBase.id='index-base';indexBase.type='number';indexBase.step='any';indexBase.min='0';indexBase.value=spec.indexBase??charts[active].chart.getDataList()[0]?.close??'';const baseLabel=document.createElement('label');baseLabel.append(uiText('Indexed100 基准价格 '),indexBase);wrap.append(baseLabel)
 const baseline={}
 if(spec.type==='baseline'){
  for(const [key,title,val] of [['baselinePrice',uiText('固定基线价格（空白则使用视口比例）'),spec.baselinePrice??''],['baselinePosition',uiText('基线视口比例（0–100）'),spec.baselinePosition??50]]){
   const l=document.createElement('label'),n=document.createElement('input');n.type='number';n.step='any';n.value=val;l.append(title+' ',n);wrap.append(l);baseline[key]=n
  }
 }
 const eventFields={},eventSelects={}
 if(isObserved(spec)){
  const params=eventSettings(spec),add=(key,title)=>{const l=document.createElement('label'),n=document.createElement('input');n.type='number';n.dataset.eventKey=key;n.step='any';n.value=params[key];l.append(title+' ',n);wrap.append(l);eventFields[key]=n}
  if(['renko','range','kagi','pnf','linebreak'].includes(spec.type)){
   const l=document.createElement('label'),n=document.createElement('select')
   for(const [v,t] of [['trades',uiText('真实逐笔')],['close',uiText('已结束蜡烛收盘')],['ohlc-hl',uiText('OHLC 开→高→低→收（假设）')],['ohlc-lh',uiText('OHLC 开→低→高→收（假设）')]])n.add(new Option(t,v))
   n.value=params.sourceMode;l.append(uiText('价格输入来源 '),n);wrap.append(l);eventSelects.sourceMode=n
  }
  if(spec.type==='tick')add('count',uiText('每根成交笔数'))
  if(['renko','range','kagi','pnf'].includes(spec.type)){add('box',uiText('固定价格箱/范围/反转'));add('tickSize',uiText('价格最小步长（显式输入）'))}
  if(['renko','kagi','pnf'].includes(spec.type)){
   const l=document.createElement('label'),n=document.createElement('select')
   for(const [v,t] of [['fixed',uiText('固定价格箱')],['percent',uiText('首笔价格百分比（段内冻结）')],['atr',uiText('观察段 ATR 预热后冻结')]])n.add(new Option(t,v))
   n.value=params.boxMethod;l.append(uiText('箱计算方式 '),n);wrap.append(l);eventSelects.boxMethod=n
   add('boxPercent',uiText('百分比箱 %'));add('atrPeriod',uiText('ATR 预热周期数'));add('atrFrameMinutes',uiText('ATR 观察子时段（分钟）'))
  }
  if(spec.type==='pnf')add('reversal',uiText('反转箱数'))
  if(spec.type==='linebreak')add('lineCount',uiText('反转检查线数'))
  if(PROFILE_TYPES.has(spec.type)){
   add('width',uiText('价格分箱宽度'));add('subperiodMinutes',uiText('TPO 子时段（分钟）'));add('sessionOffsetMinutes',uiText('每日会话开始（本地时间分钟，UTC时区则UTC）'));add('valueArea',uiText('价值区间 %'));add('initialBalancePeriods',uiText('初始平衡子时段数'))
   const l=document.createElement('label'),zone=document.createElement('select')
   for(const z of ['UTC','America/New_York','America/Vancouver','Europe/London','Asia/Hong_Kong','Asia/Tokyo'])zone.add(new Option(z,z))
   if(!Array.from(zone.options).some(x=>x.value===params.sessionZone))zone.add(new Option(params.sessionZone,params.sessionZone))
   zone.value=params.sessionZone;l.append(uiText('IANA 会话时区 '),zone);wrap.append(l);eventSelects.sessionZone=zone
   add('sessionMergeDays',uiText('合并连续日数（1–7）'));add('sessionSplitMinutes',uiText('会话分割点（开始后本地分钟，0关闭）'))
   if(spec.type==='footprint'){add('imbalanceRatio',uiText('对角失衡倍数'));add('stackedCount',uiText('连续失衡层数'))}
  }
  const note=document.createElement('p');note.textContent=uiText('目前是逐笔观察段、固定箱/段内冻结 ATR 与百分比箱；ATR 只使用连续已结束观察子时段，未满足预热不生成结构。会话支持 IANA 夏令时与参数化分割/合并；不证明完整历史覆盖或外部数值等价。');wrap.append(note)
 }
 if(document.body.classList.contains('mobile-workspace')){
  const nodes=[...wrap.children];wrap.classList.add('mobile-chart-settings')
  for(const [title,group] of [[uiText('价格坐标'),nodes.slice(0,3)],[uiText('图表配色'),nodes.slice(3,6)],[uiText('图表参数'),nodes.slice(6)]]){
   if(!group.length)continue;const section=document.createElement('fieldset'),legend=document.createElement('legend');legend.textContent=title;section.append(legend,...group);wrap.append(section)
  }
 }
 const demo=document.createElement('figure'),caption=document.createElement('figcaption'),plot=document.createElement('div')
 demo.className='chart-settings-sample'
 caption.textContent=uiText('样式示例')+' · '+CHART_TYPES[spec.type]
 demo.append(caption,plot);wrap.prepend(demo)
 const reference=Number(indexBase.value)
 function refreshSample(){
  for(const key of ['up','down','line'])demo.style.setProperty('--sample-'+key,fields[key].value)
  plot.replaceChildren(chartSample(spec.type,{axes:true,scale:fields.scale.value,side:fields.side.value,reverse:reverse.checked,
   unit:reference>0?reference/99:1,base:Number(indexBase.value),baselinePrice:Number(baseline.baselinePrice?.value),
   baselinePosition:baseline.baselinePosition?Number(baseline.baselinePosition.value):50}))
 }
 wrap.addEventListener('input',refreshSample);wrap.addEventListener('change',refreshSample);refreshSample()
 showDialog(uiText('当前图表设置'),wrap,()=>{
  const next={...spec,...Object.fromEntries(Object.entries(fields).map(([k,n])=>[k,n.value])),reverse:reverse.checked}
  for(const k of ['up','down','line'])if(spec[k]===undefined&&next[k]===defaultColors[k])delete next[k]
  if(next.scale==='indexed100'){const value=Number(indexBase.value);if(!Number.isFinite(value)||value<=0){notice(uiText('Indexed100 需要正数基准价格'),true);return}next.indexBase=value}
  if(spec.type==='baseline'){next.baselinePrice=baseline.baselinePrice.value===''?null:Number(baseline.baselinePrice.value);next.baselinePosition=Number(baseline.baselinePosition.value)}
  if(isObserved(spec))next.event={...eventSettings(spec),...Object.fromEntries(Object.entries(eventFields).map(([k,n])=>[k,Number(n.value)])),...Object.fromEntries(Object.entries(eventSelects).map(([k,n])=>[k,n.value]))}
  if(!validChartSpec(next)||next.event?.sessionMergeDays>1&&next.event?.sessionSplitMinutes>0){notice(uiText('图表参数无效：多日合并与分割不可同时设置'),true);return}pane.chart=next;render()
 })
}
function switchComparisonDialog(open){
 const d=$('dialog');d.addEventListener('close',()=>open(),{once:true});d.close('cancel')
}
function openAdvancedComparison(){
 const i=active,pane=state.panes[i],wrap=document.createElement('div'),select=document.createElement('select'),mode=document.createElement('select'),anchor=document.createElement('input'),color=document.createElement('input')
 for(const c of [...known].filter(c=>c!==pane.coin).sort())select.add(new Option(marketDisplay(c),c))
 const localFile=document.createElement('input'),localStatus=document.createElement('span'),alignment=document.createElement('select')
 localFile.type='file';localFile.accept='.json';alignment.add(new Option(uiText('精确 UTC 开盘时间'),'exact'));alignment.add(new Option(uiText('主图区间内实际收盘（不跨休市填充）'),'within'))
 function localOptions(){for(const snap of localMarkets())if(![...select.options].some(o=>o.value==='local:'+snap.id))select.add(new Option(snap.market.symbol+' · '+snap.market.venue+' · '+snap.period+uiText(' · 本地'),'local:'+snap.id))}
 localOptions();localFile.onchange=async()=>{try{const file=localFile.files[0];if(!file||file.size>12e6)throw Error(uiText('文件过大'));const snap=await storeLocalMarket(await file.text());localOptions();select.value='local:'+snap.id;alignment.value='within';anchor.value='';localStatus.textContent=uiText('已保存在本浏览器，不上传；')+snap.rows.length+uiText(' 根')}catch(e){localStatus.textContent=e.message}}

 mode.add(new Option(uiText('共同收益基准（主图叠加）'),'return'));mode.add(new Option(uiText('独立价格轴（子面板）'),'price'));mode.add(new Option(uiText('独立价格轴（主图叠加）'),'axis'))
 anchor.type='datetime-local';anchor.title='UTC';const first=chartRows(pane,getFeed(pane)?.rows??[])[0];if(first)anchor.value=utc(first.timestamp).slice(0,16)
 color.type='color';color.value=nextComparisonColor((pane.compares??[]).map(c=>c.color))
 const remove=document.createElement('select');remove.add(new Option(uiText('添加或更新'),''));for(const c of pane.compares??[])remove.add(new Option(uiText('移除 ')+comparisonLabel(c),c.coin))
 for(const [label,node] of [[uiText('操作'),remove],[uiText('比较市场'),select],[uiText('模式'),mode],[uiText('基准时间 UTC（空白为首次共同蜡烛）'),anchor],[uiText('颜色'),color],[uiText('时间对齐'),alignment],[uiText('导入有权使用的本地行情'),localFile]]){const l=document.createElement('label');l.append(label+' ',node);wrap.append(l)}
 wrap.append(localStatus)
 showDialog(uiText('多市场比较（原始观察价格）'),wrap,()=>{
  if(remove.value){pane.compares=(pane.compares??[]).filter(c=>c.coin!==remove.value);if(!groupComparison(pane))delete pane.comparisonView;reconfigureComparisons(i);return}
  const t=anchor.value?Date.parse(anchor.value+'Z'):null
  if(!select.value||t!==null&&!Number.isSafeInteger(t)){notice(uiText('比较参数无效'),true);return}
  const localId=select.value.startsWith('local:')?select.value.slice(6):null,snap=localId?getLocalMarket(localId):null
  const coin=snap?('LOCAL:'+snap.id.slice(0,24)):select.value
  if(localId&&!snap){notice(uiText('本地快照不可用'),true);return}
  const result=(pane.compares??[]).filter(c=>c.coin!==coin)
  if(result.length>=MAX_COMPARISONS){notice(uiText('最多9个比较币种'),true);return}
  result.push({coin,mode:mode.value,anchor:t,color:color.value,alignment:alignment.value,...(localId?{localId}:{})});pane.compares=result;if(!groupComparison(pane))delete pane.comparisonView;reconfigureComparisons(i)
 })
}
function setComparisonVisibility(m,setting,visible){
 setting.visible=visible;const c=m.comparisons?.find(c=>c.setting===setting)
 if(c){m.chart.overrideIndicator({name:c.name,visible},c.id);if(c.rail)c.rail.hidden=!visible}
 persist();updateLayerBar(m);updateComparisonLegend(m);describe(charts.indexOf(m))
}
function editComparison(i,setting){
 const pane=state.panes[i],m=charts[i];if(!pane||!m||!pane.compares.includes(setting))return
 const wrap=document.createElement('div');wrap.className='comparison-picker'
 const mode=document.createElement('select'),color=document.createElement('input'),width=document.createElement('select'),line=document.createElement('select'),visible=document.createElement('input')
 for(const [v,t] of [['return','共同收益基准（主图叠加）'],['axis','独立价格轴（主图叠加）'],['price','独立价格轴（子面板）']])mode.add(new Option(uiText(t),v))
 mode.value=setting.mode;color.type='color';color.value=setting.color;for(const n of [1,2,3,4])width.add(new Option(String(n),String(n)));width.value=setting.width??2
 for(const [v,t] of [['solid','实线'],['dashed','虚线']])line.add(new Option(uiText(t),v));line.value=setting.lineType??'solid';visible.type='checkbox';visible.checked=setting.visible!==false
 const add=(name,node)=>{const l=document.createElement('label');node.setAttribute('aria-label',uiText(name));l.append(uiText(name)+' ',node);wrap.append(l)}
 add('模式',mode);add('颜色',color);add('线宽',width);add('线型',line);add('显示',visible)
 const base=document.createElement('button');base.type='button';base.textContent=uiText('比较基准');base.onclick=()=>{switchComparisonDialog(()=>openComparisonPicker(i))};wrap.append(base)
 const toggle=document.createElement('button');toggle.type='button';toggle.textContent=uiText(setting.visible===false?'显示比较币种':'隐藏比较币种');toggle.onclick=()=>{$('dialog').close('cancel');setComparisonVisibility(m,setting,setting.visible===false)};wrap.append(toggle)
 const del=document.createElement('button');del.type='button';del.textContent=uiText('移除比较市场');del.onclick=()=>{$('dialog').close('cancel');pane.compares=pane.compares.filter(c=>c!==setting);if(!groupComparison(pane))delete pane.comparisonView;reconfigureComparisons(i)};wrap.append(del)
 showDialog(uiText('编辑比较币种')+' · '+comparisonLabel(setting),wrap,()=>{
  if(state.panes[i]!==pane||!pane.compares.includes(setting))return
  const changed=setting.mode!==mode.value;Object.assign(setting,{mode:mode.value,color:color.value,width:Number(width.value),lineType:line.value,visible:visible.checked})
  if(changed){if(!setting.anchorPrices)setting.anchor=null;if(!groupComparison(pane))delete pane.comparisonView;reconfigureComparisons(i);return}
  const c=m.comparisons?.find(c=>c.setting===setting);if(c){m.chart.overrideIndicator({name:c.name,styles:comparisonLineStyles(m,setting),visible:setting.visible},c.id);if(c.rail){c.rail.style.color=setting.color;c.rail.hidden=!setting.visible}}
  persist();refreshComparisons(m,pane);updateLayerBar(m);describe(i)
 })
}
let recentComparisons=[]
try{recentComparisons=JSON.parse(localStorage.getItem('charts.compare.recent')||'[]');if(!Array.isArray(recentComparisons))recentComparisons=[]}catch{}
function openComparisonPicker(i=active){
 const pane=state.panes[i],m=charts[i];if(!pane||!m||m.chart.observed||pane.chart.type==='heikin')return
 const wrap=document.createElement('div');wrap.className='comparison-picker'
 const search=document.createElement('input'),list=document.createElement('div'),chosen=new Set(),summary=document.createElement('div'),mode=document.createElement('select'),basis=document.createElement('select'),anchor=document.createElement('input'),baseLabel=document.createElement('label'),existing=document.createElement('div')
 search.type='search';search.placeholder=uiText('搜索币种');search.setAttribute('aria-label',uiText('搜索币种'));search.autocomplete='off';list.className='comparison-search-list';summary.className='comparison-selection-summary';existing.className='comparison-existing'
 const legacy=!pane.comparisonView&&(pane.compares??[]).some(c=>c.mode==='return'&&c.coin!==pane.coin)
 for(const [v,t] of [['percentage','同百分比坐标'],['index','指数100'],['axis','独立价格轴（主图叠加）'],['price','独立价格轴（子面板）'],['legacy','原固定收益基准']])mode.add(new Option(uiText(t),v))
 mode.value=pane.comparisonView?.format??(legacy?'legacy':(pane.compares??[]).length&&pane.compares.every(c=>c.mode===pane.compares[0].mode)&&pane.compares[0].mode!=='return'?pane.compares[0].mode:'percentage');mode.id='compare-display'
 for(const [v,t] of [['visible','可见区间'],['fixed','固定基准']])basis.add(new Option(uiText(t),v))
 basis.value=pane.comparisonView?.basis??'visible';basis.id='compare-basis';anchor.type='datetime-local';anchor.id='compare-anchor';anchor.title='UTC';if(pane.comparisonView?.anchor!==null&&pane.comparisonView?.anchor!==undefined)anchor.value=utc(pane.comparisonView.anchor).slice(0,16)
 baseLabel.append(uiText('基准时间 UTC（空白为首次共同蜡烛）')+' ',anchor)
 const modeLabel=document.createElement('label'),basisLabel=document.createElement('label'),applyLabel=document.createElement('label'),applyExisting=document.createElement('input');applyExisting.type='checkbox';applyExisting.setAttribute('aria-label',uiText('同时应用到已有比较币种'));applyLabel.append(applyExisting,uiText('同时应用到已有比较币种'));applyLabel.hidden=!(pane.compares??[]).length;modeLabel.append(uiText('模式')+' ',mode);basisLabel.append(uiText('比较基准')+' ',basis)
 let compareCategory='all',compareType='all'
 const filters=marketFilters(key=>{compareCategory=key;paint()});const typeFilter=marketTypeControl(key=>{compareType=key;paint()})
 const limit=MAX_COMPARISONS-(pane.compares??[]).length
 const update=()=>{summary.textContent=uiText('已选择')+' '+chosen.size+' / '+Math.max(0,limit);$('confirm').textContent=chosen.size?uiText('添加比较币种')+' ('+chosen.size+')':uiText('应用设置');const group=['percentage','index'].includes(mode.value);basisLabel.hidden=!group;baseLabel.hidden=!group||basis.value!=='fixed'}
 const paint=()=>{
  const ordered=searchMarkets(catalogEntries(),{query:search.value,category:compareCategory,type:compareType,favorites:state.watch,recent:recentComparisons,exclude:[pane.coin,...(pane.compares??[]).map(c=>c.coin)]}).map(e=>e.coin)
  list.replaceChildren(...ordered.map(coin=>{const l=document.createElement('label'),c=document.createElement('input'),text=document.createElement('span');c.type='checkbox';c.checked=chosen.has(coin);c.dataset.compareCoin=coin;c.setAttribute('aria-label',coin);text.append(marketRowContent(coin),marketVolumeOnly(coin));c.onchange=()=>{if(c.checked&&chosen.size>=limit){c.checked=false;notice(uiText('最多9个比较币种'),true);return}c.checked?chosen.add(coin):chosen.delete(coin);update()};l.append(c,text);return l}))
  update()
 }
 for(const c of pane.compares??[]){const row=document.createElement('div'),name=document.createElement('button'),toggle=document.createElement('button'),del=document.createElement('button');row.className='comparison-manage-row';name.type=toggle.type=del.type='button';name.textContent=comparisonLabel(c);name.style.borderLeft='4px solid '+c.color;name.onclick=()=>{switchComparisonDialog(()=>editComparison(i,c))};toggle.textContent=uiText(c.visible===false?'显示':'隐藏');toggle.onclick=()=>{setComparisonVisibility(m,c,c.visible===false);toggle.textContent=uiText(c.visible===false?'显示':'隐藏')};del.textContent='×';del.title=uiText('移除比较市场')+' '+comparisonLabel(c);del.setAttribute('aria-label',del.title);del.onclick=()=>{$('dialog').close('cancel');pane.compares=pane.compares.filter(x=>x!==c);if(!groupComparison(pane))delete pane.comparisonView;reconfigureComparisons(i)};row.append(name,toggle,del);existing.append(row)}
 const advanced=document.createElement('button');advanced.id='compare-advanced';advanced.type='button';advanced.textContent=uiText('高级比较设置 / 本地行情');advanced.onclick=()=>{switchComparisonDialog(()=>{selectPane(i);openAdvancedComparison()})}
 wrap.append(existing,search,typeFilter,filters,list,summary,modeLabel,applyLabel,basisLabel,baseLabel,advanced);mode.onchange=()=>{if((pane.compares??[]).length)applyExisting.checked=true;update()};basis.onchange=update;search.oninput=paint
 setTimeout(()=>{if(search.isConnected)search.focus()},0)
 showDialog(uiText('添加比较币种'),wrap,async()=>{
  if(state.panes[i]!==pane)return
  const group=['percentage','index'].includes(mode.value),t=anchor.value?Date.parse(anchor.value+'Z'):null
  if(group&&basis.value==='fixed'&&t!==null&&(!Number.isSafeInteger(t)||t<0)){notice(uiText('比较参数无效'),true);return}
  if(group&&legacy&&!await confirmUI(uiText('将原收益比较切换为统一基准？原固定基准会保留在原配置中。')))return
  if(group){const fixed=basis.value==='fixed',prior=pane.comparisonView,keep=fixed&&prior?.basis==='fixed'&&prior.anchor===t;pane.comparisonView={format:mode.value,basis:basis.value,anchor:fixed?t:null,...(keep&&prior.prices?{prices:prior.prices}:{})}}
  else if(mode.value==='legacy'||applyExisting.checked)delete pane.comparisonView
  const next=[...(pane.compares??[])],used=next.map(c=>c.color)
  if(applyExisting.checked)for(const c of next){const target=group||mode.value==='legacy'?'return':mode.value;if(c.mode!==target){c.mode=target;if(target==='return'&&c.anchorPrices===undefined)c.anchor=null}}
  for(const coin of chosen){if(coin===pane.coin||next.some(c=>c.coin===coin)||next.length>=MAX_COMPARISONS)continue;const color=nextComparisonColor(used);used.push(color);next.push({coin,mode:group||mode.value==='legacy'?'return':mode.value,anchor:null,color,alignment:'exact',visible:true,width:2,lineType:'solid'})}
  pane.compares=next;if(chosen.size){recentComparisons=[...new Set([...chosen,...recentComparisons])].slice(0,20);try{localStorage.setItem('charts.compare.recent',JSON.stringify(recentComparisons))}catch{}}
  if(!groupComparison(pane))delete pane.comparisonView;reconfigureComparisons(i)
 })
 const catalogUpdate=()=>{if(wrap.isConnected&&$('dialog').open)paint()}
 document.addEventListener('market-catalog-progress',catalogUpdate);$('dialog').addEventListener('close',()=>document.removeEventListener('market-catalog-progress',catalogUpdate),{once:true})
 paint();void loadMarketCatalog().then(()=>{if(wrap.isConnected)paint()})
}
$('compare-market').onclick=()=>openComparisonPicker(active)
function setPaneGroup(i,value){
 state.panes[i].syncGroup=value;charts[i].groupControl.value=value;charts[i].groupControl.dataset.syncGroup=value;updateToolbar();persist();refreshCursor()
 charts[i].el.querySelector('.pane-group-badge').textContent=value==='none'?uiText('独立'):value
 if(mobileWorkspace()){updateMobileNavigation();if($('charts').classList.contains('mobile-overview'))updateMobilePreview(i)}
 const tab=$('chart-tabs').querySelector('[data-pane-index="'+i+'"]');if(tab){tab.textContent=(mobileWorkspace()?(i+1)+' · ':'')+(value==='none'?uiText('独立'):value)+' · '+marketDisplay(state.panes[i].coin)+' · '+periodLabel(state.panes[i]);tab.setAttribute('aria-label',tab.textContent);tab.title=tab.textContent+' · '+CHART_TYPES[state.panes[i].chart.type]}
 notice(value==='none'?uiText('当前图独立：不参与联动'):uiText('当前图联动组 ')+value+uiText('：仅组内应用已启用的联动选项'))
}
$('sync-group').onchange=event=>setPaneGroup(active,event.target.value)
$('layout').onchange = event => {
  const view=state.layoutGeometry?.view;state.layout = Number(event.target.value);state.layoutGeometry={...defaultGeometry(state.layout),...(view?{view}:{})};focusedPane=null
  // Count changes only affect the added/removed panes, on desktop as well as mobile.
  render(null,true)
}
for (const option of ['syncSymbol', 'syncPeriod', 'syncCursor', 'syncRange','syncDrawings']) {
  $(option).onchange = async event => {
    const targetPane=state.panes[active],targetIndex=active,checked=event.target.checked
    if(option==='syncDrawings'&&event.target.checked&&!await confirmUI(uiText('启用后，同组同市场且兼容的图表会以当前图的绘图为准同步，替换目标图绘图。继续？'))){event.target.checked=false;return}
    if(state.panes[active]!==targetPane||active!==targetIndex||event.target.checked!==checked){updateToolbar();return}
    if(!changeGroupSetting(state,state.panes[active],option,event.target.checked))return
    if(option==='syncDrawings'&&event.target.checked)syncDrawingPeers(active)
    if (option === 'syncCursor') refreshCursor()
    if (option === 'syncRange'){charts.forEach((m,i)=>flushMobileChart(m,i));syncRange(active)}
    persist()
  }
}
$('save').onclick = () => {
  flushDrawings()
  if(persist())saveExplicitWorkspace()
}
function namedDialog(key,title,getValue,applyValue,max){
 const wrap=document.createElement('div'),select=document.createElement('select'),name=document.createElement('input'),action=document.createElement('select')
 name.type='text';name.maxLength=64;name.placeholder=uiText('名称（保存或覆盖）')
 select.add(new Option(uiText('选择已保存项目'),''))
 for(const entry of state[key]??[])select.add(new Option(entry.name,entry.name))
 for(const [v,t] of [['load',uiText('加载')],['save',uiText('保存当前（同名覆盖）')],['delete',uiText('删除选中')]])action.add(new Option(t,v))
 for(const [label,node] of [[uiText('操作'),action],[uiText('已保存'),select],[uiText('名称'),name]]){const l=document.createElement('label');l.append(label+' ',node);wrap.append(l)}
 if(key==='savedLayouts'){const a=document.createElement('a');a.href='/account/';a.textContent=gt('跨设备保存工作区');a.onclick=()=>{flushDrawings();persist()};wrap.append(a)}
 showDialog(title,wrap,()=>{
  try{
   const entries=state[key]??[],selected=entries.find(x=>x.name===select.value)
   if(action.value==='load'){if(!selected)throw Error(uiText('请选择已保存项目'));applyValue(structuredClone(selected.value));if(persist()&&key==='savedLayouts')markExplicitWorkspace();return}
   if(action.value==='delete'){if(!selected)throw Error(uiText('请选择已保存项目'));state[key]=entries.filter(x=>x!==selected);persist();return}
   const n=name.value.trim();if(!n)throw Error(uiText('请输入名称'))
   const next=entries.filter(x=>x.name!==n);if(next.length>=max)throw Error(uiText('已达到保存数量上限'))
   flushDrawings();next.push({name:n,value:getValue()})
   workspaceJSON({...state,[key]:next});state[key]=next;if(persist()){if(key==='savedLayouts')saveExplicitWorkspace(uiText('已保存 ')+n);else notice(uiText('已保存 ')+n)}
  }catch(e){notice(e.message,true)}
 })
}
const migrationGuestKey=migrationDraftKey+':guest',migrationResumeKey=migrationDraftKey+':resume'
let migrationOpening=false,migrationApplying=false,migrationLoginEntry=null,migrationRestoreJob=null
try{migrationLoginEntry=sessionStorage.getItem(migrationResumeKey)}catch{}
const migrationIdentity=owner=>owner?.address??owner?.username
async function migrationAPI(path='migration',owner=null,body){
 const read=()=>fetch('/account/api/'+path,{cache:'no-store',method:body===undefined?'GET':'POST',headers:{...(owner?{'X-Charts-Session':owner.binding}:{}),...(body===undefined?{}:{'Content-Type':'application/json'})},body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(30000)})
 return migrationRead(read,{retry:body===undefined&&['session','migration'].includes(path)})
}
function migrationMarker(owner,result){return JSON.stringify({owner:migrationIdentity(owner),id:result.id,revision:result.revision})}
function applyMigrationWorkspace(owner,result){
 const next=structuredClone(result.workspace),json=workspaceJSON(next),marker=migrationMarker(owner,result)
 // Replace the whole object, not merge with prior layouts, templates or panes.
 localStorage.setItem(workspaceKey,json);localStorage.setItem('charts.symbol-sync-opt-in.v1','1')
 localStorage.setItem(migrationMarkerKey,marker);appliedMigrationMarker=marker
 for(const k of Object.keys(state))delete state[k]
 Object.assign(state,next);active=0;focusedPane=null;watchCollapsed=false
 try{localStorage.setItem('charts.watch.collapsed','0');localStorage.setItem('charts.direction.v1','standard');setPaletteTone('clear')}catch{}
 directionPalette='standard';document.body.classList.remove('watch-collapsed');updateWatchToggle()
 for(const p of state.panes){p.chart=chartSpec(p.chart);p.drawingsByMarket??={};known.add(p.coin)}
 for(const coin of state.watch)known.add(coin)
 $('tab-chart').click();render();applyVisualTheme();watchRender()
}
// Guest migration: replace only this device's workspace (backed up first). Nothing is sent to the server.
function applyGuestMigration(core){
 flushDrawings()
 const next={savedLayouts:[],chartTemplates:[],indicatorTemplates:[],indicatorFavorites:[],...core,...(state.tradeJournal?{tradeJournal:state.tradeJournal}:{})}
 const json=workspaceJSON(next)
 localStorage.setItem('charts.workspace.pre-migration:guest',workspaceJSON(state))
 localStorage.setItem(workspaceKey,json);localStorage.setItem('charts.symbol-sync-opt-in.v1','1')
 for(const k of Object.keys(state))delete state[k]
 Object.assign(state,JSON.parse(json));active=0;focusedPane=null
 for(const p of state.panes){p.chart=chartSpec(p.chart);p.drawingsByMarket??={};known.add(p.coin)}
 for(const coin of state.watch)known.add(coin)
 $('tab-chart').click();render();applyVisualTheme();watchRender()
}
async function restoreMigratedWorkspace(owner,cloud){
 if(positionResearch)return
 if(!owner?.binding||migrationApplying)return
 if(migrationRestoreJob?.binding===owner.binding)return migrationRestoreJob.job
 const job=(async()=>{
  try{
   const d=cloud??await migrationAPI('migration',owner)
   if(!d.migration||!d.workspace||migrationApplying||personalConnection?.identity?.binding!==owner.binding)return
   const marker=migrationMarker(owner,{id:d.migration.id,revision:d.revision})
   if(appliedMigrationMarker===marker)return
   // A wallet switch is not a request to replace a browser's chosen layout.
   // Keep automatic recovery for a fresh browser and newer migrations of the
   // already-applied account. Explicit migration and account load remain separate.
   let prior;try{prior=JSON.parse(appliedMigrationMarker)}catch{}
   if(prior?.owner===migrationIdentity(owner)&&prior.id===d.migration.id)return
   if(prior?.owner!==migrationIdentity(owner)&&(state.layoutGeometry||state.layout>1||state.savedLayouts?.length||localStorage.getItem(explicitWorkspaceKey)==='1'||readWalletLayout(localStorage,owner.address)))return
   // Another account/device may have replaced its workspace. Never overwrite a pending confirmed migration.
   if($('dialog').open&&$('dialogBody').querySelector('.tv-migration'))return
   applyMigrationWorkspace(owner,{id:d.migration.id,revision:d.revision,workspace:d.workspace})
   void ensureMarketConnection()
   migrationUsage('reopen','success');notice(uiText('已恢复账户迁移后的工作区'))
  }catch(e){if(e.status!==401&&e.status!==403){migrationUsage('reopen','failure',{error:migrationFailure(e)});notice(uiText('账户工作区暂未恢复，请重试'),true)}}
 })().finally(()=>{if(migrationRestoreJob?.job===job)migrationRestoreJob=null})
 migrationRestoreJob={binding:owner.binding,job}
 return job
}
function sameWorkspaceSnapshot(a,b){
 const ordered=(_key,value)=>value&&typeof value==='object'&&!Array.isArray(value)?Object.fromEntries(Object.keys(value).sort().map(k=>[k,value[k]])):value
 return JSON.stringify(a,ordered)===JSON.stringify(b,ordered)
}
// A shared /?symbol=…&interval=… link outranks a wallet or cloud layout restored while the page
// starts: show it in the first chart. It lapses once the user picks a market or interval.
function applyStartupLink(panes){
 const link=startupLinkPane,p=panes?.[0]
 if(!link||!p||performance.now()-link.at>120000)return false
 p.coin=link.coin;p.period=link.period;delete p.customMinutes;if(link.customMinutes)p.customMinutes=link.customMinutes
 return true
}
function activateWalletLayout(owner){
 if(positionResearch)return
 const address=walletLayoutKey(owner?.address)?owner.address.toLowerCase():null
 if(address&&startupLinkWallet&&address!==startupLinkWallet)startupLinkPane=null
 if(address)startupLinkWallet=address
 if(address===walletLayoutOwner)return
 if(!address){walletLayoutOwner=null;return}
 // Flush the old mounted panes before changing the owner. Never store them
 // under the newly authenticated address before reading its own snapshot.
 flushDrawings()
 const layout=readWalletLayout(localStorage,address)
 walletLayoutOwner=address
 if(!layout)return
 if(!sameWorkspaceSnapshot(walletLayoutSnapshot(state),layout)){
  applyWalletLayout(state,layout);active=0;focusedPane=null
  applyStartupLink(state.panes)
  for(const p of state.panes){p.chart=chartSpec(p.chart);p.drawingsByMarket??={[market(p.coin).id]:p.drawings??[]};delete p.drawings;known.add(p.coin)}
  render(null,false,true);watchRender()
 }else persist()
}
// Explicit workspace saves use the existing account revision API. Ordinary
// local chart changes stay local and never overwrite a cloud workspace.
const cloudWorkspaceKey='charts.workspace.cloud.v1'
let cloudWorkspaceChecked=null,cloudWorkspaceGeneration=0,cloudWorkspaceSaving=null,cloudWorkspaceQueued=null
const currentWorkspaceOwner=owner=>!!owner?.binding&&personalConnection?.identity?.binding===owner.binding
function cloudWorkspaceMarker(){
 try{return JSON.parse(localStorage.getItem(cloudWorkspaceKey)??'null')}catch{return null}
}
function rememberCloudWorkspace(owner,revision){
 try{localStorage.setItem(cloudWorkspaceKey,JSON.stringify({owner:migrationIdentity(owner),revision}))}catch{}
}
async function accountWorkspaceAPI(owner,method='GET',body){
 const r=await fetch('/account/api/workspace',{method,cache:'no-store',headers:{'X-Charts-Session':owner.binding,...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(15000)})
 const d=await r.json();if(!r.ok)throw Object.assign(Error(d.error??'request_failed'),{status:r.status,currentRevision:d.currentRevision});return d
}
async function saveAccountWorkspace(owner,snapshot=null){
 if(positionResearch)return
 if(!currentWorkspaceOwner(owner))return
 if(owner.address&&walletLayoutOwner!==owner.address.toLowerCase()){
  notice(uiText('工作区已保存在此浏览器')+' · '+uiText('未同步'),true);return
 }
 let workspace
 try{workspace=snapshot??JSON.parse(workspaceJSON(state))}catch(e){
  notice(uiText('工作区已保存在此浏览器')+' · '+uiText('未同步')+' · '+uiText(e.message==='workspace_too_large'?'工作区超过大小上限。':'工作区格式无效。'),true);return
 }
 if(cloudWorkspaceSaving){cloudWorkspaceQueued={owner,workspace};return}
 const generation=++cloudWorkspaceGeneration
 cloudWorkspaceSaving=owner.binding;cloudWorkspaceChecked=owner.binding
 try{
  const cloud=await accountWorkspaceAPI(owner)
  if(!currentWorkspaceOwner(owner)||generation!==cloudWorkspaceGeneration)return
  const marker=cloudWorkspaceMarker()
  if(cloud.revision>0&&(marker?.owner!==migrationIdentity(owner)||marker.revision!==cloud.revision)){
   if(!await confirmUI(uiFormat`用浏览器工作区替换 ${owner.username} 的版本 ${cloud.revision}？`)){
    if(currentWorkspaceOwner(owner)&&generation===cloudWorkspaceGeneration)notice(uiText('工作区已保存在此浏览器')+' · '+uiText('未同步'));return
   }
   if(!currentWorkspaceOwner(owner)||generation!==cloudWorkspaceGeneration)return
  }
  // The chart layout save must not change the account's independent journal.
  delete workspace.tradeJournal
  if(cloud.workspace?.tradeJournal)workspace.tradeJournal=cloud.workspace.tradeJournal
  workspaceJSON(workspace)
  const saved=await accountWorkspaceAPI(owner,'PUT',{revision:cloud.revision,workspace})
  if(!currentWorkspaceOwner(owner)||generation!==cloudWorkspaceGeneration)return
  rememberCloudWorkspace(owner,saved.revision);cloudWorkspaceChecked=owner.binding
  notice(uiText('账户工作区已同步'))
 }catch(e){
  if(currentWorkspaceOwner(owner)&&generation===cloudWorkspaceGeneration){
   notice(uiText('工作区已保存在此浏览器')+' · '+uiText('未同步')+' · '+(e.message==='revision_conflict'?uiText('替换账户工作区'):e.message==='workspace_too_large'?uiText('工作区超过大小上限。'):uiText('操作失败，请检查本地服务和浏览器存储后重试。')),true)
  }
 }finally{
  cloudWorkspaceSaving=null
  const pending=cloudWorkspaceQueued;cloudWorkspaceQueued=null
  if(pending&&currentWorkspaceOwner(pending.owner))void saveAccountWorkspace(pending.owner,pending.workspace)
 }
}
function applyCloudWorkspace(owner,cloud){
 const next=structuredClone(cloud.workspace);workspaceJSON(next)
 // Keep the browser's separate journal and device-specific mobile view.
 delete next.tradeJournal
 if(state.tradeJournal)next.tradeJournal=state.tradeJournal
 flushDrawings()
 applyStartupLink(next.panes)
 for(const p of next.panes){p.chart=chartSpec(p.chart);p.drawingsByMarket??={[market(p.coin).id]:p.drawings??[]};delete p.drawings;known.add(p.coin)}
 for(const coin of next.watch)known.add(coin)
 if(!sameWorkspaceSnapshot(state,next)){
  for(const k of Object.keys(state))delete state[k]
  Object.assign(state,next);active=0;focusedPane=null
  render(null,false,true);applyVisualTheme();watchRender()
 }
 if(!persist())return
 rememberCloudWorkspace(owner,cloud.revision)
 notice(uiText('您的工作区已恢复'))
}
async function restoreAccountWorkspace(owner){
 if(positionResearch)return
 if(!currentWorkspaceOwner(owner)||migrationApplying||cloudWorkspaceChecked===owner.binding||cloudWorkspaceSaving===owner.binding)return
 cloudWorkspaceChecked=owner.binding
 const generation=++cloudWorkspaceGeneration
 try{
  const cloud=await migrationAPI('migration',owner)
  if(!currentWorkspaceOwner(owner)||generation!==cloudWorkspaceGeneration||migrationApplying)return
  const marker=cloudWorkspaceMarker(),same=marker?.owner===migrationIdentity(owner)
  if(marker&&!same){try{localStorage.removeItem(cloudWorkspaceKey)}catch{}}
  if(!cloud.workspace)return
  if(cloud.migration?.revision===cloud.revision){
   // Preserve the existing explicit migration restore policy; an old migration
   // must not replay over a later ordinary workspace save.
   await restoreMigratedWorkspace(owner,cloud);return
  }
  if(same&&marker.revision===cloud.revision&&(!owner.address||readWalletLayout(localStorage,owner.address)))return
  // On the first upgrade, keep a desktop's explicitly saved legacy local
  // layout until its owner can publish it. Phones still restore the cloud.
  if(!marker&&!mobileWorkspace()&&owner.address&&localStorage.getItem(explicitWorkspaceKey)==='1'&&readWalletLayout(localStorage,owner.address)){
   notice(uiText('工作区已保存在此浏览器')+' · '+uiText('未同步'));return
  }
  applyCloudWorkspace(owner,cloud)
 }catch(e){
  if(currentWorkspaceOwner(owner)&&generation===cloudWorkspaceGeneration){
   cloudWorkspaceChecked=null
   if(e.status!==401&&e.status!==403)notice(uiText('账户工作区暂未恢复，请重试'),true)
  }
 }
}
async function migrationIdentityChanged(owner){
 activateWalletLayout(owner)
 if(!owner){cloudWorkspaceChecked=null;++cloudWorkspaceGeneration;return}
 await restoreAccountWorkspace(owner)
 if(walletLayoutOwner&&walletLayoutOwner===owner.address?.toLowerCase()&&personalConnection?.identity?.binding===owner.binding)persist()
 if(migrationLoginEntry&&personalConnection?.identity?.binding===owner.binding){
  const entry=migrationLoginEntry;migrationLoginEntry=null
  if(!$('dialog').open)void openTradingViewMigration(entry)
 }
}
function migrationIssue(d){return {kind:['market','pine','indicator','alert','chart','workspace'].includes(d.kind)?d.kind:'chart',label:String(d.label??'').slice(0,160),error:String(d.error??'').slice(0,320)}}
function migrationNotice(report,failures=[]){
 let banner=$('migration-completion')
 if(!banner){banner=document.createElement('div');banner.id='migration-completion';banner.className='migration-completion';$('view-chart').prepend(banner)}
 banner.replaceChildren()
 const summary=document.createElement('span');summary.textContent=uiText(failures.some(d=>d.kind==='workspace')?'账户工作区已同步，当前页面恢复失败，请重新加载。':failures.length||report.outcome==='partial'?'部分迁移成功':'您的工作区已恢复')+' · '+report.layout+' '+uiText('布局')+' · '+report.watch+' '+uiText('自选列表')+' · '+report.indicators+' '+uiText('指标')+' · '+uiText('账户工作区已同步')
 const detail=document.createElement('button');detail.type='button';detail.textContent=uiText('迁移报告');detail.onclick=()=>openTradingViewMigration('report')
 const close=document.createElement('button');close.type='button';close.textContent='×';close.setAttribute('aria-label',uiText('关闭弹窗'));close.onclick=()=>banner.remove()
 banner.append(summary,detail,close)
}
async function openTradingViewMigration(entry='overview'){
 if($('dialog').open||migrationOpening||migrationApplying)return
 migrationOpening=true;migrationUsage('entry','open',{once:true})
 for(const id of ['desktop-more-tools','template-menu','mobile-workspace-nav'])$(id).open=false
 try{
  // Loaded on first use; the assistant is not part of the first screen.
  const {mountTradingViewMigration}=await import('./migrate/ui.mjs')
  let owner
  try{owner=await migrationAPI('session')}catch(e){if(e.status!==401)throw e}
  if(!owner?.binding){
   const guest=mountTradingViewMigration({entry,identity:'guest',storage:sessionStorage,applyLocal:async core=>{applyGuestMigration(core);recordGrowth('migration_guest_local')},theme:state.theme,currentMarket:state.panes[active]?.coin,currentPeriod:state.panes[active]?.period,loadCatalog:async({retry=false}={})=>{await loadMarketCatalog({retry});return {entries:[...marketCatalog.values()],failed:[...catalogState.failed]}},history:async(spec,now,depth)=>{if(!marketCatalog.has(spec.coin))throw Error('Missing verified market context');return normalizeHistory(await closedHistory(spec,depth,now),spec).rows},onLogin:()=>{migrationUsage('login_gate','open');migrationLoginEntry=entry;try{sessionStorage.setItem(migrationResumeKey,entry)}catch{};$('dialog').close('cancel');$('connect').click()}})
   showDialog(uiText('TradingView 迁移助手'),guest,null);return
  }
  let initialDraft=null
  try{
   if(sessionStorage.getItem(migrationResumeKey)){
    const draft=JSON.parse(sessionStorage.getItem(migrationGuestKey)||'null')
    if(draft?.owner==='guest'&&typeof draft.raw==='string'&&(draft.raw.trim()||draft.packageOriginal||draft.scripts?.length||draft.alerts?.length)){
     const identity=migrationIdentity(owner)
     if(!localStorage.getItem(migrationDraftKey+':'+identity)||await confirmUI(uiText('用本次预检替换已有迁移草稿？已保存布局不会删除。'))){initialDraft={...draft,owner:identity};localStorage.setItem(migrationDraftKey+':'+identity,JSON.stringify(initialDraft));sessionStorage.removeItem(migrationGuestKey)}
    }
    sessionStorage.removeItem(migrationResumeKey)
   }
  }catch{}
  migrationLoginEntry=null
  const cloud=await migrationAPI('migration',owner)
  if($('dialog').open)return
  migrationUsage('login_ready','success',{once:true})
  const root=mountTradingViewMigration({entry,identity:migrationIdentity(owner),initialDraft,capabilities:cloud,verifyAlert:async d=>({...d,expression:(await migrationAPI('v3-pine-check',owner,{expression:d.expression,coins:d.coins??[d.coin]})).expression}),theme:state.theme,currentMarket:state.panes[active]?.coin,currentPeriod:state.panes[active]?.period,loadCatalog:async({retry=false}={})=>{await loadMarketCatalog({retry});return {entries:[...marketCatalog.values()],failed:[...catalogState.failed]}},history:async(spec,now,depth)=>{
   if(!marketCatalog.has(spec.coin))throw Error('Missing verified market context')
   const raw=await closedHistory(spec,depth,now);return normalizeHistory(raw,spec).rows
  },replaceWorkspace:async(core,alerts,enableAlerts,report)=>{
   migrationApplying=true
   try{
    const current=await migrationAPI('session');if(current.binding!==owner.binding)throw Error('session_changed')
    flushDrawings()
    // Validate capacity and preserve the local pre-migration snapshot before the cloud transaction.
    const next={savedLayouts:[],chartTemplates:[],indicatorTemplates:[],indicatorFavorites:[],...core,...(state.tradeJournal?{tradeJournal:state.tradeJournal}:{})}
    workspaceJSON(next)
    localStorage.setItem('charts.workspace.pre-migration:'+migrationIdentity(owner),workspaceJSON(state))
    const body={id:crypto.randomUUID(),revision:cloud.revision,workspace:next,alerts:alerts.filter(a=>a.kind!=='scanner'),scanners:alerts.filter(a=>a.kind==='scanner').map(({name,coins,expression})=>({name,coins,expression})),enableAlerts,report:{name:report.name,unsupported:report.unsupported,duplicates:report.duplicates,scripts:report.scripts.map(s=>({...s,error:s.error===null?null:String(s.error).slice(0,320),actual:Number.isSafeInteger(s.actual)&&s.actual>=0&&s.actual<=20000?s.actual:null,requested:Number.isSafeInteger(s.requested)&&s.requested>=0&&s.requested<=20000?s.requested:null})),omissions:report.omissions.map(migrationIssue)}}
    if(new TextEncoder().encode(JSON.stringify(body)).length>270*1024)throw Error('workspace_too_large')
    let result
    try{result=await migrationAPI('migration',owner,body)}catch(e){
     // A lost response must not cause a second destructive replacement.
     const verified=await migrationAPI('migration',owner).catch(()=>null)
     if(verified?.migration?.id!==body.id||verified.revision!==verified.migration.revision){if(e.message==='revision_conflict'&&verified&&Number.isSafeInteger(verified.revision))cloud.revision=verified.revision;throw e}
     result={id:body.id,revision:verified.revision,workspace:verified.workspace,rules:verified.migration.rules,lists:verified.migration.lists??[]}
    }
    cloud.revision=result.revision
    return result
   }catch(e){migrationApplying=false;throw e}
  },syncReport:async(body)=>migrationAPI('migration-report',owner,body),afterReplace:async(result,report)=>{
   const failures=[]
   try{
    const current=await migrationAPI('session');if(current.binding!==owner.binding)throw Error('session_changed')
    applyMigrationWorkspace(owner,result);migrationUsage('apply','success')
    $('dialog').close('cancel');notice(uiText('正在替换账户工作区并刷新图表…'))
    await ensureMarketConnection()
    // Wait for actual visible candles and script outputs, not just saved settings.
    const started=Date.now(),mounted=[...charts],expected=state.panes.slice(0,state.layout)
    while(Date.now()-started<45000&&mounted.every((m,i)=>charts[i]===m)){
     const pending=mounted.some((m,i)=>!m.chart.observed&&(!m.chart.getDataList().length&&!m.error||(expected[i].pine??[]).some(s=>!m.pineReports?.some(r=>r.name===s.name))))
     if(!pending)break
     await new Promise(r=>setTimeout(r,250))
    }
    for(const [i,m] of mounted.entries()){
     if(charts[i]!==m){migrationUsage('render_market','failure',{error:'workspace_changed'});failures.push({kind:'market',label:expected[i].coin,error:uiText('工作区已变更')});continue}
     const p=expected[i]
     if(!m.chart.observed&&!m.chart.getDataList().length){migrationUsage('render_market','failure',{error:'render_missing'});failures.push({kind:'market',label:p.coin,error:m.error??uiText('历史数据不足')})}
     for(const s of p.pine??[])if(!m.pineReports?.some(r=>r.name===s.name&&(s.mode!=='indicator'||r.paneId))){migrationUsage('render_pine','failure',{error:'render_missing'});failures.push({kind:'pine',label:s.name,error:m.pineErrors?.get(s.name)??uiText('待处理')})}
    }
    migrationNotice(report,failures);return failures
   }catch(e){
    notice(uiText('账户工作区已同步，当前页面恢复失败，请重新加载。'),true)
    migrationUsage('apply','failure',{error:migrationFailure(e)});failures.push({kind:'workspace',label:uiText('工作区同步'),error:e.message,category:migrationFailure(e)})
    return failures
   }finally{migrationApplying=false}
  }})
  showDialog(uiText('TradingView 迁移助手'),root,null)
  root.focus({preventScroll:true});$('dialogBody').scrollTop=0;requestAnimationFrame(()=>{if(root.isConnected&&$('dialog').open)$('dialogBody').scrollTop=0})
 }catch(e){migrationUsage('entry','failure',{error:migrationFailure(e)});notice(uiText('迁移未完成，请重试')+' · '+e.message,true)}
 finally{migrationOpening=false}
}
$('tv-migration-nav').onclick=e=>{e.preventDefault();openTradingViewMigration()}
if(location.hash==='#tradingview-migration'||location.pathname==='/migrate/')window.addEventListener('load',()=>openTradingViewMigration(),{once:true})
function applyNamedLayout(core){
 flushDrawings()
 // Keep templates and saved layouts while restoring only the selected layout.
 delete state.layoutGeometry;delete state.syncGroups;Object.assign(state,core);active=0;focusedPane=null
 for(const p of state.panes){p.chart=chartSpec(p.chart);p.drawingsByMarket??={[market(p.coin).id]:p.drawings??[]};delete p.drawings;known.add(p.coin)}
 for(const coin of state.watch)known.add(coin)
 // Rebuild mounted panes before any theme/watch callbacks read the new pane array.
 render();applyVisualTheme();watchRender()
}
$('named-layouts').onclick=()=>namedDialog('savedLayouts',uiText('具名布局'),()=>coreWorkspace(state),applyNamedLayout,16)
$('chart-templates').onclick=()=>namedDialog('chartTemplates',uiText('图表模板'),()=>structuredClone(state.panes[active].chart),v=>{state.panes[active].chart=chartSpec(v);render()},32)
$('indicator-templates').onclick=()=>namedDialog('indicatorTemplates',uiText('指标模板'),()=>structuredClone(state.panes[active].indicators),v=>{state.panes[active].indicators=v;render()},32)
function openMarketSearch({watch=false,initial=''}={}){
 const pane=state.panes[active],index=active,wrap=document.createElement('div'),input=document.createElement('input'),list=document.createElement('div'),status=document.createElement('div')
 wrap.className='market-picker';input.type='search';input.setAttribute('aria-label',uiText('搜索市场'));input.placeholder=uiText('搜索代码、公司名称或中文名称');input.value=initial;input.autocomplete='off';list.className='market-results';status.className='market-search-status';status.setAttribute('aria-live','polite')
 let category='all',type='all',source='all',sort='relevance',highlight=0,results=[],rendered=0,paintFrame=0,waiting=false,watchFeedback=''
 const mobile=mobileWorkspace(),batch=40
 // These are setup links, not tradable search results. Keep existing keyboard
 // navigation, watchlist actions and verified market identities unchanged.
 const directEntries=document.createElement('div');directEntries.className='market-direct-sources'
 const labels=traditionalSearchLabels[siteLocale]
 const directLinks=['oanda','alpaca'].map(provider=>{
  const a=document.createElement('a'),name=document.createElement('strong'),action=document.createElement('small')
  a.className='market-direct-link';a.dataset.provider=provider;a.href=traditionalSetupHref(provider)
  name.textContent=labels[provider];action.textContent=labels.connect+' · '+labels.help+' ↗'
  a.append(name,action);return a
 })
 directEntries.append(...directLinks)

 const choose=coin=>{if(waiting)return;if(watch){if(!state.watch.includes(coin)){state.watch.push(coin);const saved=persist();watchFeedback=marketDisplay(coin)+' · '+(saved?pineText('已加入自选','已加入自選','Added to watchlist'):pineText('无法保存','無法儲存','Unable to save'));watchRender()}paint();return}
  if(state.panes[index]!==pane)return
  $('dialog').close('cancel');selectPane(index);changeCoin(coin)
 }
 const toggle=coin=>{if(waiting)return;const pos=list.scrollTop,keepRows=rendered,adding=!state.watch.includes(coin);state.watch=adding?[...state.watch,coin]:state.watch.filter(c=>c!==coin);const saved=persist();watchFeedback=marketDisplay(coin)+' · '+(saved?(adding?pineText('已加入自选','已加入自選','Added to watchlist'):pineText('已移除自选','已移除自選','Removed from watchlist')):pineText('无法保存','無法儲存','Unable to save'));watchRender();paint(keepRows);list.scrollTop=pos}
 function paint(keepRows=0){
  for(const a of directLinks)a.href=traditionalSetupHref(a.dataset.provider,input.value)
  results=searchMarkets(catalogEntries().filter(e=>source==='all'||(source==='financial'?isFinancial(e.coin):source==='binance'?isBinance(e.coin):!isBinance(e.coin)&&!isFinancial(e.coin))),{query:input.value,category,type,favorites:state.watch,recent:recentMarkets})
  if(sort!=='relevance'){const key=e=>sort==='volume'?e.volume:sort==='change'?e.change24h:sort==='change-down'?-e.change24h:sort==='funding'?e.funding:null,num=e=>{const v=key(e);return Number.isFinite(v)?v:-Infinity};results=results.filter(e=>Number.isFinite(key(e))&&(sort==='volume'||Number(e.volume)>=100000)).sort((a,b)=>num(b)-num(a))}
  highlight=Math.min(highlight,Math.max(0,results.length-1));list.replaceChildren();rendered=0;waiting=false
  appendRows(mobile?Math.max(batch,highlight+1,keepRows):results.length)
  $('confirm').disabled=!watch&&!results.length;list.setAttribute('aria-busy','false')
  status.textContent=(watchFeedback?watchFeedback+' · ':'')+(catalogState.loading?uiText('正在加载市场目录')+' · ':catalogState.failed.length?uiText('部分市场目录不可用')+' '+catalogState.failed.join(', ')+' · ':'')+results.length+' '+uiText('个市场')+(results.length?' · '+uiText('24小时成交额快照'):catalogState.loading?'':' · '+uiText('没有匹配市场'))
 }
 function appendRows(end){
  const fragment=document.createDocumentFragment()
  for(let i=rendered;i<Math.min(results.length,end);i++){
   const e=results[i]
   const row=document.createElement('div');row.className='market-result';row.classList.toggle('market-highlight',i===highlight);row.dataset.coin=e.coin
   const chooseBtn=document.createElement('button');chooseBtn.type='button';chooseBtn.className='market-choose';chooseBtn.dataset.marketCoin=e.coin;chooseBtn.setAttribute('aria-label',e.coin+' '+marketDescription(e.coin));chooseBtn.append(marketRowContent(e.coin),marketVolume(e.coin));chooseBtn.onclick=()=>choose(e.coin)
   const star=document.createElement('button');star.type='button';star.className='market-star';const saved=state.watch.includes(e.coin);star.textContent=saved?'★':'☆';star.setAttribute('aria-pressed',String(saved));star.title=uiText(saved?'移除自选':'加入自选')+' '+e.coin;star.setAttribute('aria-label',star.title);star.onclick=()=>toggle(e.coin)
   row.append(chooseBtn,star);fragment.append(row);rendered=i+1
  }
  list.append(fragment)
 }
 // Keep the entire ranked result set accessible. Only mount the next batch when
 // scrolling near the end or keyboard navigation needs it.
 if(mobile)list.addEventListener('scroll',()=>{if(!waiting&&rendered<results.length&&list.scrollHeight-list.scrollTop-list.clientHeight<180)appendRows(rendered+batch)},{passive:true})
 function requestPaint({first=false}={}){
  if(!mobile){paint();return}
  if(!wrap.isConnected||!$('dialog').open)return
  waiting=true;$('confirm').disabled=!watch;list.setAttribute('aria-busy','true')
  if(paintFrame)return
  const run=()=>{paintFrame=0;if(wrap.isConnected&&$('dialog').open)paint()}
  paintFrame=requestAnimationFrame(()=>{if(first)paintFrame=requestAnimationFrame(run);else run()})
 }
 const filters=marketFilters(key=>{category=key;highlight=0;requestPaint()})
 const sortSelect=document.createElement('select');sortSelect.className='market-sort';sortSelect.setAttribute('aria-label',uiText('排序'))
 for(const [key,label] of [['relevance','相关度'],['volume','24小时成交额'],['change','涨幅榜'],['change-down','跌幅榜'],['funding','资金费率']])sortSelect.add(new Option(uiText(label),key))
 sortSelect.onchange=()=>{sort=sortSelect.value;highlight=0;list.scrollTop=0;requestPaint()}
 const filterButtons=(label,options,onChange)=>{
  const bar=document.createElement('div');bar.className='market-filters market-choice-filters';bar.setAttribute('role','group');bar.setAttribute('aria-label',uiText(label))
  for(const [key,text] of options){const b=document.createElement('button');b.type='button';b.dataset.value=key;b.textContent=uiText(text);b.setAttribute('aria-pressed',String(key==='all'));b.onclick=()=>{for(const x of bar.children)x.setAttribute('aria-pressed',String(x===b));onChange(key)};bar.append(b)}
  return bar
 }
 const sourceFilter=filterButtons('Market source',[['all','全部'],['hyperliquid','Hyperliquid'],['binance','Binance'],['financial','金融数据']],key=>{source=key;highlight=0;requestPaint()})
 const typeFilter=filterButtons('Market type',[['all','全部'],['spot','Spot'],['perp','Perpetuals'],['reference','金融数据']],key=>{type=key;highlight=0;requestPaint()})
 const catalogUpdate=()=>{if(wrap.isConnected&&$('dialog').open)requestPaint()}
 document.addEventListener('market-catalog-progress',catalogUpdate);$('dialog').addEventListener('close',()=>{document.removeEventListener('market-catalog-progress',catalogUpdate);if(paintFrame)cancelAnimationFrame(paintFrame)},{once:true})
 input.oninput=()=>{highlight=0;requestPaint()}
 input.onkeydown=e=>{if(e.isComposing)return;if(e.key==='Escape'){e.preventDefault();e.stopPropagation();$('dialog').close('cancel');return}if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(waiting)return;highlight=Math.max(0,Math.min(results.length-1,highlight+(e.key==='ArrowDown'?1:-1)));if(highlight>=rendered)appendRows(highlight+batch);list.querySelectorAll('.market-result').forEach((r,i)=>r.classList.toggle('market-highlight',i===highlight));list.children[highlight]?.scrollIntoView({block:'nearest'})}else if(e.key==='Enter'){e.preventDefault();if(!waiting&&results[highlight])choose(results[highlight].coin)}}
 const advanced=document.createElement('details'),filterTitle=document.createElement('summary');advanced.className='market-advanced-filters';filterTitle.textContent=uiText('筛选');advanced.append(filterTitle,sourceFilter,typeFilter,...(watch?[]:[directEntries]));const statusRow=document.createElement('div');statusRow.className='market-status-row';statusRow.append(status,sortSelect);wrap.append(input,filters,advanced,statusRow,list);showDialog(uiText(watch?'添加自选标的':'搜索市场'),wrap,watch?null:()=>{if(!waiting&&results[highlight]){selectPane(index);changeCoin(results[highlight].coin)}});$('confirm').textContent=uiText(watch?'关闭':'打开图表')
 input.focus();if(mobile){status.textContent=uiText('正在加载市场目录');requestPaint({first:true});if(!catalogState.loaded||Date.now()-catalogState.at>=300000||catalogRefresh.expired())void loadMarketCatalog().then(()=>{if(wrap.isConnected)requestPaint()})}else{paint();if(!catalogState.loaded||Date.now()-catalogState.at>=300000){const job=loadMarketCatalog();paint();void job.then(()=>{if(wrap.isConnected)paint()})}}
}
$('symbol-search').onclick=()=>openMarketSearch()
// Reuse the existing sidebar and asset research DOM. A dedicated toolbar
// entry remains visible even when focus/landscape mode hides the dock.
function mobileResearchVisible(){
 if(!mobileWorkspace())return true
 const sidebar=$('watch-sidebar')
 return sidebar.classList.contains('mobile-open')&&sidebar.dataset.mobileView==='research'
}
let mobileSidebarReturn=null
function setMobileSidebar(view,{focus=true}={}){
 if(view){document.getElementById('account-hub')?.close();if(view==='research')$('watch-asset-details').open=true}
 const sidebar=$('watch-sidebar'),open=view==='research'||view==='watch'||view==='leader'
 const wasOpen=sidebar.classList.contains('mobile-open')
 if(open&&!wasOpen)mobileSidebarReturn=document.activeElement
 if(open)sidebar.dataset.mobileView=view
 else delete sidebar.dataset.mobileView
 sidebar.classList.toggle('mobile-open',open);if(liveBookInstance&&wasOpen!==open)subscriptions()
 leaderAccountPanel?.compact.setAttribute('aria-expanded',String(open&&view==='leader'))
 $('mobile-watch').setAttribute('aria-expanded',String(open&&view==='watch'))
 $('mobile-asset-research').setAttribute('aria-expanded',String(open&&view==='research'))
 $('mobile-sidebar-research').setAttribute('aria-pressed',String(open&&view==='research'))
 $('mobile-sidebar-watch').setAttribute('aria-pressed',String(open&&view==='watch'))
 if(open){sidebar.scrollTop=0;if(view==='research')updateAssetDetails(active,true);if(focus)requestAnimationFrame(()=>{if(sidebar.classList.contains('mobile-open'))$('mobile-sidebar-close').focus({preventScroll:true})})}
 else if(wasOpen){const previous=mobileSidebarReturn;mobileSidebarReturn=null;if(focus)requestAnimationFrame(()=>{if(previous?.isConnected&&previous.getClientRects().length)previous.focus({preventScroll:true});else $('mobile-asset-research').focus({preventScroll:true})})}
}
function toggleMobileSidebar(view){
 const sidebar=$('watch-sidebar')
 setMobileSidebar(sidebar.classList.contains('mobile-open')&&sidebar.dataset.mobileView===view?null:view)
}
$('mobile-watch').onclick=()=>toggleMobileSidebar('watch')
$('mobile-asset-research').onclick=()=>toggleMobileSidebar('research')
$('mobile-sidebar-research').onclick=()=>setMobileSidebar('research',{focus:false})
$('mobile-sidebar-watch').onclick=()=>setMobileSidebar('watch',{focus:false})
$('mobile-sidebar-close').onclick=()=>setMobileSidebar(null)
function localizeMobileSidebar(){
 const label=st('Asset details')
 $('mobile-asset-research').querySelector('span').textContent=label
 $('mobile-asset-research').title=label
 $('mobile-asset-research').setAttribute('aria-label',label)
 $('mobile-sidebar-research').textContent=label
 $('mobile-sidebar-watch').textContent=uiText('自选');const all=$('ia-all-markets'),search=$('ia-market-search');if(all)all.textContent=uiText('全部市场');if($('ia-market-map'))$('ia-market-map').textContent=uiText('地图');if(search)search.textContent='⌕ '+uiText('搜索')
 $('mobile-sidebar-close').setAttribute('aria-label',st('Close panel'))
 $('mobile-sidebar-close').title=st('Close panel')
}
localizeMobileSidebar()
function setImmersive(on){document.body.classList.toggle('chart-immersive',on);$('chart-fullscreen').setAttribute('aria-pressed',String(on));requestAnimationFrame(()=>applyGrid())}
$('chart-fullscreen').onclick=async()=>{
 if(document.body.classList.contains('chart-immersive')){setImmersive(false);return}
 try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.fullscreenEnabled&&$('view-chart').requestFullscreen)await $('view-chart').requestFullscreen();else setImmersive(true)}catch{setImmersive(true)}
}
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!$('dialog').open&&!$('ux-picker').open&&$('chart-context').hidden){charts[active]?.cancelFreeDraw?.();charts[active]?.drawings.cancelDraft();$('workspace-hint').textContent=''}
 if(e.target.matches('input,select,textarea,[contenteditable]')||$('dialog').open||$('ux-picker').open||$('view-chart').hidden)return
 // Alt shortcuts follow TradingView and match e.code: on macOS Option+letter changes
 // e.key ("ß" for Option+S), so key-based checks never fired there.
 if(e.altKey&&!e.ctrlKey&&!e.metaKey&&chartShortcut(e))return
 // TradingView habit: Cmd/Ctrl+Z undoes a drawing change, Cmd/Ctrl+Shift+Z or Ctrl+Y redoes,
 // Delete/Backspace removes the selected drawing (locked drawings stay).
 if(!e.altKey&&((e.metaKey||e.ctrlKey)&&e.code==='KeyZ'||e.ctrlKey&&!e.metaKey&&e.code==='KeyY')){
  const m=charts[active];if(!m?.drawings||m.drawings.hasDraft())return
  e.preventDefault();const redo=e.shiftKey||e.code==='KeyY';showDrawingQuick(m,null)
  if(!(redo?m.drawings.redo():m.drawings.undo()))notice(uiText(redo?'没有可重做的绘图操作':'没有可撤销的绘图操作'))
  return
 }
 if((e.key==='Delete'||e.key==='Backspace')&&!e.altKey&&!e.ctrlKey&&!e.metaKey){
  const m=charts[active],id=selectedDrawingId(m)
  if(id){e.preventDefault();m.drawings.remove(id);showDrawingQuick(m,null);return}
 }
 if(e.target.matches('button'))return
 if(!e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.isComposing&&e.key==='/'&&e.target.closest?.('.canvas, body')){e.preventDefault();openIndicatorCenter();return}
 // TradingView habit: typing a number on the chart changes the interval (15 → 15m, 4h, 1D);
 // letters open the symbol search.
 if(!e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.isComposing&&/^[0-9]$/.test(e.key)&&e.target.closest?.('.canvas')&&!charts[active]?.drawings?.draft){e.preventDefault();openIntervalPrompt(e.key);return}
 if(!e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.isComposing&&/^[a-zA-Z]$/.test(e.key)&&e.target.closest?.('.canvas')&&!charts[active]?.drawings?.draft){e.preventDefault();openMarketSearch({initial:e.key});return}
})
// "15" → 15m, "4h", "1d", "1w", "90" → custom 90-minute bars. Mirrors TradingView's
// type-on-chart interval box; Enter applies, Esc cancels.
function openIntervalPrompt(initial=''){
 document.querySelector('.interval-prompt')?.remove()
 const host=charts[active]?.el;if(!host)return
 const box=document.createElement('div'),input=document.createElement('input'),hint=document.createElement('small')
 box.className='interval-prompt';box.setAttribute('role','dialog');box.setAttribute('aria-label',uiText('周期'))
 input.value=initial;input.inputMode='numeric';input.autocomplete='off';input.setAttribute('aria-label',uiText('周期'))
 const paintHint=()=>{const r=parseIntervalInput(input.value);hint.textContent=r?(r.period??r.custom+'m')+' · Enter':'15 → 15m · 4h · 1d · 1w'}
 const close=()=>box.remove()
 input.oninput=paintHint
 input.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();close();return}if(e.key==='Enter'){e.preventDefault();const r=parseIntervalInput(input.value);close();if(r?.period)changePeriod(r.period);else if(r?.custom)changeCustomPeriod(r.custom);else notice(uiText('周期须为2–1440分钟'),true)}}
 input.onblur=()=>setTimeout(close,100)
 box.append(input,hint);host.append(box);paintHint();input.focus();input.setSelectionRange(input.value.length,input.value.length)
}
const CHART_SHORTCUTS={KeyT:'segment',KeyH:'horizontalStraightLine',KeyV:'verticalStraightLine',KeyF:'fibonacciLine'}
// Show the shortcut in tooltips once labels are localized (static titles are translated
// as whole strings, so the suffix is added at hover time).
for(const [code,tool] of Object.entries(CHART_SHORTCUTS)){const b=document.querySelector('#draw [data-draw="'+tool+'"]');b?.addEventListener('pointerenter',()=>{b.title=(b.getAttribute('aria-label')??'')+' · Alt+'+code.slice(3)})}
$('chart-fullscreen').addEventListener('pointerenter',()=>{$('chart-fullscreen').title='Alt+Shift+F'})
function chartShortcut(e){
 const run=fn=>{e.preventDefault();fn();return true}
 if(e.shiftKey)return e.code==='KeyF'?run(()=>$('chart-fullscreen').click()):false
 if(e.code==='KeyS')return run(()=>$('symbol-search').click())
 if(e.code==='KeyG')return run(()=>$('jump-time').click())
 if(e.code==='KeyR')return run(()=>$('resetView').click())
 const tool=CHART_SHORTCUTS[e.code]
 if(tool&&charts[active]?.chart?.getDataList?.().length&&!charts[active].chart.observed)return run(()=>beginDrawing(tool))
 return false
}
function updateDirectionControl(spec){
 const control=$('color-palette'),p=palette(spec)
 const custom=(spec.up!==undefined&&spec.up!==p.up)||(spec.down!==undefined&&spec.down!==p.down)
 let option=control.querySelector('option[value="custom"]')
 if(custom&&!option){option=new Option(uiText('自定义配色'),'custom');option.disabled=true;control.add(option)}
 if(!custom&&option)option.remove()
 control.value=custom?'custom':paneDirection(spec)
 const current=effectiveColors(spec,p)
 function preview(el,colors){
  el.style.setProperty('--swatch-up',colors.up)
  el.style.setProperty('--swatch-down',colors.down)
 }
 for(const [key,value] of Object.entries({up:current.up,down:current.down,line:current.line}))document.body.style.setProperty('--sample-'+key,value)
 preview(control,current)
 for(const item of control.options)preview(item,item.value==='custom'?current:chartPalette(state.theme,item.value))
}
function applyPaneVisualTheme(m,resetTheme=false){
 const p=palette(m.spec)
 if(m.chart.observed){m.chart.setTheme(state.theme,paneDirection(m.spec));return}
 if(resetTheme)m.chart.setStyles(state.theme)
 m.chart.setStyles(nativePaletteStyles(p));m.chart.setStyles(subplotLegendStyle);m.chart.setStyles(rendererStyles(effectiveColors(m.spec,p)))
 syncMobileChartLegend(m,true)
 applyComparisonAxis(m,state.panes[charts.indexOf(m)])
 if(TIME_PRESENTATIONS.has(m.spec.type))m.chart.overrideIndicator({name:'PE_TIME_PRESENTATION',extendData:effectiveColors(m.spec,p)},'candle_pane')
 const base=m.chart.getStyles().indicator
 for(const {alias,id,setting,slot} of m.indicatorVisuals??[])if(id)m.chart.overrideIndicator({name:alias,styles:{lines:base.lines.map((_,i)=>({...base.lines[(i+slot*2)%base.lines.length],...(setting.color?{color:setting.color}:{})})),...(setting.color?{circles:base.circles.map(x=>({...x,upColor:setting.color,downColor:setting.color,noChangeColor:setting.color}))}:{})}},id)
 scheduleWalletMarkers(m)
}
function applyVisualTheme(){
 document.body.classList.toggle('light',state.theme==='light')
 $('theme').textContent=state.theme==='dark'?'☀':'☾'
 $('theme').title=uiText(state.theme==='dark'?'切换至浅色模式':'切换至深色模式');$('theme').setAttribute('aria-label',$('theme').title)
 document.body.dataset.direction=directionPalette
 document.body.dataset.tone=paletteTone();if($('color-tone'))$('color-tone').value=paletteTone()
 const p=interfacePalette(palette(),state.theme)
 for(const [key,value] of Object.entries({bg:p.bg,panel:p.panel,line:p.border,text:p.text,muted:p.muted,blue:p.accent,'ux-accent':p.accent,'market-up':p.up,'market-down':p.down,'risk':p.risk,'reward':p.reward}))document.body.style.setProperty('--'+key,value)
 for(const [i,m] of charts.entries()){applyPaneVisualTheme(m,true);if(!m.mobilePreview?.hidden)updateMobilePreview(i)}
 updateDirectionControl(state.panes[active].chart)
}
$('theme').onclick=()=>{state.theme=state.theme==='dark'?'light':'dark';applyVisualTheme();persist()}
if($('color-tone'))$('color-tone').onchange=e=>{setPaletteTone(e.target.value);applyVisualTheme()}
$('color-palette').onchange=e=>{
 const direction=e.target.value,m=charts[active],spec=state.panes[active]?.chart
 if(!DIRECTION_PALETTES.includes(direction)||!m||!spec)return
 // Explicit quick preset replaces only the active pane's directional override.
 // Keep the original chart spec object, including event and drawing bindings.
 spec.direction=direction;delete spec.up;delete spec.down
 applyPaneVisualTheme(m);if(!m.mobilePreview?.hidden)updateMobilePreview(active);updateDirectionControl(spec);persist()
}



for (const period of [...periods,'1M']) {
  const button = document.createElement('button')
  button.textContent = period
  button.dataset.period = period
  button.onclick = () => changePeriod(period)
  $('periods').append(button)
}
registerSharedIndicators(klinecharts)
registerTimePresentation(klinecharts)
registerExtraDrawings(klinecharts,palette)
registerTextAnnotation(klinecharts,palette)
const indicatorCatalog=new Map()
for (const name of new Set([...klinecharts.getSupportedIndicators().filter(name => name !== 'SMA' && !name.startsWith('PE_')), ...Object.keys(indicatorDefinitions).filter(name=>name!=='SMA')])) {
  if(!validIndicatorTemplate([{name}]))continue
  const g=guideFor(name),label=g?g.code+' · '+g.label:name
  indicatorCatalog.set(name,label)
}
function renderIndicatorMenu(){
 const fav=new Set(state.indicatorFavorites??[])
 $('indicator').replaceChildren(new Option(uiText('添加指标'),''))
 for(const [name,label] of [...indicatorCatalog].sort((a,b)=>Number(fav.has(b[0]))-Number(fav.has(a[0]))))$('indicator').add(new Option((fav.has(name)?'★ ':'')+label,name))
}
renderIndicatorMenu()
const indicatorRecentKey='charts.indicators.recent.v1'
function readRecentIndicators(){try{const a=JSON.parse(localStorage.getItem(indicatorRecentKey)??'[]');return Array.isArray(a)?a.filter(n=>indicatorCatalog.has(n)||isVixIndicator(n)).slice(0,20):[]}catch{return []}}
function recordIndicatorUse(names){for(const name of names){if(!isVixIndicator(name)){builtinUsage(name,'add');builtinUsage(name,'save')}}try{localStorage.setItem(indicatorRecentKey,JSON.stringify([...new Set([...names,...readRecentIndicators()])].slice(0,20)))}catch{}}
function saveIndicatorFavorites(names){state.indicatorFavorites=names;persist();renderIndicatorMenu()}
function openIndicatorCenter(focusName=null,focusSetting=null){
 if(isScalarFinancial(state.panes[active].coin))return;
 if($('dialog').open||$('ux-picker').open||$('indicator').disabled)return
 const pane=state.panes[active],mounted=charts[active],index=active
 if(!mounted||!pane)return
 const getCurrent=name=>{
  try{
   const setting=focusSetting?.name===name?focusSetting:pane.indicators.find(s=>s.name===name)
   const v=setting&&mounted.indicatorVisuals?.find(x=>x.setting===setting)
   const inst=v&&mounted.chart.getIndicatorByPaneId(v.id,v.alias)
   if(inst?.result?.length)return {value:inst.result.at(-1),params:setting.calcParams??indicatorDefinitions[name].params}
   return null
  }catch{return null}
 }
 const center=createIndicatorCenter({favorites:state.indicatorFavorites??[],recent:readRecentIndicators(),present:[...pane.indicators.map(s=>s.name),...vixIndicatorIds.filter(id=>pane.pine?.some(p=>p.name===vixSetting(id).name&&p.source===vixSetting(id).source))],focusName,coin:pane.coin,period:periodLabel(pane),getCurrent,saveFavorites:saveIndicatorFavorites,add:(names,isSet,params)=>{
  if(index!==active||state.panes[index]!==pane||$('indicator').disabled)return
  if(names.length===1&&isVixIndicator(names[0])){
   const id=names[0],setting=vixSetting(id),existing=(pane.pine??[]).find(p=>p.name===setting.name)
   if(existing){notice(guideText('allPresent'));return}
   const next=[...(pane.pine??[]),setting]
   if(next.length>8){notice(uiText('每图最多8个脚本'),true);return}
   try{workspaceJSON({...state,panes:state.panes.map(p=>p===pane?{...p,pine:next}:p)})}catch(e){notice(e.message,true);return}
   pane.pine=next;pineUsage(setting,'import');pineUsage(setting,'add');if(persist())pineUsage(setting,'save')
   recordIndicatorUse([id]);$('dialog').close('cancel');updateLayerBar(mounted);describe(index);queuePine(mounted,pane)
   return
  }
  const settings=names.filter(n=>indicatorCatalog.has(n)&&(!isSet||!pane.indicators.some(s=>s.name===n))).map(name=>({name,...(!isSet&&params!==undefined?{calcParams:[...params]}:{})}))
  if(settings.some(s=>s.calcParams&&!validateParameterDraft(s.name,s.calcParams).valid))return
  if(!settings.length){notice(guideText('allPresent'));$('dialog').close('cancel');return}
  if(!validIndicatorTemplate([...pane.indicators,...settings])){notice(guideText('limit'),true);return}
  for(const setting of settings){pane.indicators.push(setting);addIndicator(mounted,setting,pane.indicators.length-1)}
  recordIndicatorUse(settings.map(s=>s.name));persist();updateLayerBar(mounted);describe(index);$('dialog').close('cancel')
 }})
 if(document.body.classList.contains('mobile-workspace'))center.root.querySelector('.ic-tab')?.setAttribute('autofocus','');showDialog(guideText('center'),center.root,center.saveFavorites)
 $('confirm').textContent=uiText('完成')
 if(!document.body.classList.contains('mobile-workspace'))$('indicator-center-search').focus();else center.root.querySelector('.ic-tab')?.focus({preventScroll:true})
}
setActionIcon($('indicator-catalog'),'indicator',guideText('center'));$('indicator-quick-label').textContent=guideText('quick')
$('indicator-catalog').onclick=()=>openIndicatorCenter()
const localPineOrigin=()=>['localhost','127.0.0.1','[::1]'].includes(location.hostname)
const pineQueue=coalescingQueue(async({m,pane,setting,key,signature})=>{
 if(pageSleeping()||!charts.includes(m)||m.pineJobs?.get(key)!==signature||!pane.pine?.some(p=>JSON.stringify(p)===JSON.stringify(setting)))return
 try{await runPanePine(m,pane,setting,false)}catch(e){if(pineRunCancelled(e,()=>charts.includes(m)&&pane.pine?.some(p=>JSON.stringify(p)===JSON.stringify(setting))))return;if(m.pineRepairs?.get(setting.name)===setting.source){repairUsage(setting,'failure',e);m.pineRepairs.delete(setting.name)}pineUsage(setting,'failure',{trigger:'auto',once:true,error:usageError(e,e.pineExecution,e.pineStage),diagnostic:failureDiagnostic(e,{execution:e.pineExecution,stage:e.pineStage,surface:'workspace'})});if(charts.includes(m)&&pane.pine?.includes(setting)){if(pineAutomaticCapabilityFailure(setting,e)){m.pineCapabilityFailures??=new Map();m.pineCapabilityFailures.set(setting.name,pineAutomaticFailureKey(pane,setting))}m.pineLive?.get(setting.name)?.stop(e.message);m.pineErrors??=new Map();m.pineErrors.set(setting.name,pineAutomaticCapabilityFailure(setting,e)||/lookahead_on requires an explicit prior HTF OHLCV field|Observed replay currently supports indicators without external requests only|Unaligned request timeframe|Resin context requires explicit static symbol and aligned timeframe|Unsupported Pine dataset timeframe|Length must be an integer between 1 and 500|expected an indented block|unexpected indented block|indentation error/.test(e.message)?pineErrorHelp(e.message,e.pineExecution,e.pineStage)+' · '+e.message:e.message);describe(charts.indexOf(m))}}
})
// Resolve private source packs only for execution. They are not injected into
// saved/account-synchronized workspace settings.
function resolvedPineSetting(pane,setting){
 const catalog=[...marketCatalog.values()],source=preparePineSource(setting.source,{catalog,nativeSymbols:[...known]}).source
 const packs=resolveLocalPineLibraries(source,setting.libraries??[])
 const tickSize=setting.tickSize??marketCatalog.get(pane.coin)?.tickSize
 return {...setting,source,...(packs.length?{libraries:packs}:{}),...(Number.isFinite(tickSize)?{tickSize}:{})}
}
const pineContextCache=new WeakMap()
function pineSpecs(pane,setting){
 if(!['indicator','advanced-strategy','resin-history'].includes(setting.mode))return []
 const source=preparePineSource(setting.source,{catalog:[...marketCatalog.values()],nativeSymbols:[...known]}).source
 if(!/request\s*\.\s*security/.test(source))return []
 const key=JSON.stringify([pane.coin,paneInterval(pane),source,setting.mode,known.size,catalogState.at]),cached=pineContextCache.get(setting)
 if(cached?.key===key)return cached.specs
 const specs=pineContextSpecs(source,known,pane.coin,paneInterval(pane),{resin:setting.mode==='resin-history',historicalLookahead:setting.mode==='resin-history'})
 pineContextCache.set(setting,{key,specs});return specs
}
function pineFeedSpecs(targets=null){
 const out=new Map()
 for(const [i,pane] of displayedWorkspacePanes(state.panes,state.layout).entries())for(const setting of pane.pine??[])if(setting.auto&&!isScalarFinancial(pane.coin)){
  if(targets&&!targets.includes(i))continue
  try{for(const spec of pineSpecs(pane,setting)){const key=seriesKey(spec);out.set(key,{...spec,historyDepth:Math.max(out.get(key)?.historyDepth??500,setting.historyDepth??500)})}}catch{/* script reports its own error */}
 }
 return out
}
async function supplyEconomicContexts(setting,context,current=()=>true){
 const fields=economicContextFields(setting.source);
 if(!fields.length)return;
 if(setting.mode!=='indicator')throw Error('Economic capture history supports standard indicators only');
 context.economicContexts=await Promise.all(fields.map(field=>retryPineHistory(()=>economicClient.timeline(field),{current})));
}
function pineInput(m,pane,setting){
 const raw=chartRows(pane,getFeed(pane)?.rows??[]),rows=setting.input==='displayed'?(m.spec.type==='heikin'?m.chart.getDataList():displayRows(raw,m.spec,m.interval)):raw
 const contexts=pineSpecs(pane,setting).map(spec=>({...spec,rows:getFeed(spec)?.rows??[]}))
 return {rows,context:{symbol:market(pane.coin).id,interval:m.interval,contexts}}
}
function stopLivePine(reason){for(const m of charts)for(const [name,session] of m.pineLive??[]){session.stop(reason);m.pineErrors??=new Map();m.pineErrors.set(name,reason);m.pineRuns?.delete(name)}}
// Deduplicate close reconciliation requests across all panes for the same feed.
const liveCloseChecks=new Map()
async function liveCloseSnapshot(spec,timestamp){
 const key=seriesKey(spec)+':'+timestamp
 if(!liveCloseChecks.has(key)){
  const task=(isBinance(spec.coin)?binance.request(spec.coin,spec.period,timestamp,timestamp+intervals[spec.period]-1):api({type:'candleSnapshot',req:{coin:spec.coin,interval:spec.period,startTime:timestamp,endTime:timestamp+intervals[spec.period]-1}},true)).then(raw=>{
   const {rows,rejected,duplicates}=normalizeHistory(raw,spec),observedAt=raw.sourceObservedAt??Date.now(),row=rows.find(r=>r.timestamp===timestamp)
   if(!row||rejected||duplicates||observedAt<timestamp+intervals[spec.period])throw Error('No matching elapsed direct snapshot')
   return {row,observedAt}
  }).finally(()=>liveCloseChecks.delete(key))
  liveCloseChecks.set(key,task)
 }
 return liveCloseChecks.get(key)
}
function enqueueLivePine(m,pane,setting,session){
 m.pineJobs??=new Map();m.pineKey??=crypto.randomUUID();const key=m.pineKey+':'+setting.name,signature=session.count
 m.pineJobs.set(key,signature);pineQueue.push(key,{m,pane,setting,key,signature})
}
function observePineTrades(coin,batch){
 for(const [i,m] of charts.entries()){
  const pane=state.panes[i];if(pane.coin!==coin)continue
  for(const setting of pane.pine??[])if(setting.mode==='resin-tick'){
   const session=m.pineLive?.get(setting.name);if(!session||session.stopped)continue
   void session.feed(batch,()=>{if(charts.includes(m)&&m.pineLive?.get(setting.name)===session)enqueueLivePine(m,pane,setting,session)}).then(()=>{
    if(session.stopped&&charts.includes(m)&&m.pineLive?.get(setting.name)===session){session.retained?.close(session.stopped);m.pineErrors??=new Map();m.pineErrors.set(setting.name,session.stopped);m.pineRuns?.delete(setting.name);describe(charts.indexOf(m))}
   })
  }
 }
}
function observeLivePine(spec,row,receivedAt,confirmed){
 for(const [i,m] of charts.entries()){
  const pane=state.panes[i];if(!m.pineLive?.size||seriesKey(pane)!==seriesKey(spec))continue
  for(const setting of pane.pine??[])if(setting.mode==='resin-live'){
   const session=m.pineLive.get(setting.name);if(!session||session.stopped)continue
   const error=()=>{m.pineErrors??=new Map();m.pineErrors.set(setting.name,session.stopped);m.pineRuns?.delete(setting.name);describe(i)}
   const last=session.last,interval=intervals[spec.period]
   if(session.reconciling){session.noteSkipped();if(row.timestamp>session.reconciling+interval)session.stop('Candle gap during reconciliation');if(session.stopped)error();continue}
   if(last&&!last.confirmed&&row.timestamp===last.timestamp+interval){
    // The next bar was received before the close snapshot. Do not move its
    // observation time forward or replay it after the confirmation.
    session.noteSkipped();session.reconciling=last.timestamp
    liveCloseSnapshot(spec,last.timestamp).then(({row,observedAt})=>{
     if(!charts.includes(m)||m.pineLive?.get(setting.name)!==session||session.stopped)return
     if(session.reconcile(row,observedAt))enqueueLivePine(m,pane,setting,session)
     else error()
    }).catch(e=>{session.stop(e.message);if(charts.includes(m)&&m.pineLive?.get(setting.name)===session)error()}).finally(()=>{session.reconciling=null})
    continue
   }
   if(last&&!last.confirmed&&row.timestamp===last.timestamp&&!confirmed&&receivedAt>=row.timestamp+interval){session.noteSkipped();continue}
   if(session.append(row,receivedAt,confirmed))enqueueLivePine(m,pane,setting,session)
   else if(session.stopped)error()
  }
 }
}
function queuePine(m,pane){
 if(pageSleeping()||m.previewHistoryAt||m.chart.observed||isScalarFinancial(pane.coin))return
 for(const setting of pane.pine??[]){
  if(m.pineCapabilityFailures?.get(setting.name)===pineAutomaticFailureKey(pane,setting))continue
  if(pineRestoreOnOpen(setting)&&!setting.auto){
   if(!connected||!m.chart.getDataList().length)continue
   m.pineJobs??=new Map();m.pineKey??=crypto.randomUUID();const key=m.pineKey+':'+setting.name,signature=pineRestoreSignature(setting)
   if(m.pineJobs.get(key)===signature)continue
   m.pineJobs.set(key,signature);pineQueue.push(key,{m,pane,setting,key,signature});continue
  }
  if(!setting.auto||setting.mode!=='indicator')continue
  try{
   const {rows,context}=pineInput(m,pane,setting),{dataset}=pineDataset(rows,{...context,input:setting.input,tickSize:setting.tickSize,libraries:setting.libraries??[],historyDepth:setting.historyDepth??2000,includeForming:true})
   m.pineJobs??=new Map();m.pineKey??=crypto.randomUUID()
   const key=m.pineKey+':'+setting.name,signature=JSON.stringify(setting)+dataset
   if(m.pineJobs.get(key)===signature)continue
   m.pineJobs.set(key,signature);pineQueue.push(key,{m,pane,setting,key,signature})
  }catch(e){m.pineErrors??=new Map();m.pineErrors.set(setting.name,e.message)}
 }
}
// Only the native main candle renderer reads this per-chart map. No
// mutation of cached feed rows, no additional candles or cross-pane color.
function refreshPineBarColors(m){
 if(m.chart.observed)return
 const colors=new Map()
 for(const report of m.pineReports??[])for(const v of report.result.nativeBarColors??[])colors.set(v.timestamp,v.color)
 if(!colors.size&&!m.chart.pePineBarColors?.size)return
 m.chart.pePineBarColors=colors
 m.chart.setStyles({})
}
// Records which step failed (data, run or render) for privacy-safe diagnostics.
async function runPanePine(m,pane,setting,manual,verifiedExecution=null){
 const trace={stage:verifiedExecution?'render':'data'}
 try{return await runPanePineSteps(m,pane,setting,manual,verifiedExecution,trace)}
 catch(e){if(e&&typeof e==='object'&&!e.pineStage)e.pineStage=trace.stage;throw e}
}
async function runPanePineSteps(m,pane,setting,manual,verifiedExecution,trace){
 const usage={trigger:manual?'manual':'auto',once:!manual};pineUsage(setting,'attempt',usage)
 m.pineRuns??=new Map();const run=Symbol();m.pineRuns.set(setting.name,run)
 let execution
 if(verifiedExecution)execution=verifiedExecution
 else if(['resin-live','resin-tick'].includes(setting.mode)){
  if(manual){
   if(!connected||isFinancial(pane.coin)||(!isBinance(pane.coin)&&socket?.readyState!==1)||pane.customMinutes||m.chart.observed||!['1m','5m','15m','1h','4h','1d'].includes(pane.period))throw Error('Connect native candle feed before starting an observed session')
   const rows=getFeed(pane)?.rows??[],interval=m.interval,frame=String(interval/60000),resolved=resolvedPineSetting(pane,setting)
   const options={symbol:market(pane.coin).id,timeframe:frame==='1440'?'1D':frame,interval,libraries:resolved.libraries??[],tickSize:resolved.tickSize},session=setting.mode==='resin-tick'?createTradeTickSession(rows,{...options,...(isBinance(pane.coin)?{source:'Binance '+(pane.coin.startsWith('BINANCE:SPOT:')?'Spot':'USD-M')+' individual trades; elapsed direct snapshot reconciliation'}:{}),closeSnapshot:t=>liveCloseSnapshot(pane,t)}):createLiveObservationSession(rows,options)
   // Closing or replacing a chart also destroys its retained isolated worker.
   const stop=session.stop.bind(session)
   session.stop=reason=>{session.retained?.close(reason);return stop(reason)}
   m.pineLive??=new Map();m.pineLive.get(setting.name)?.stop('Replaced');m.pineLive.set(setting.name,session);session.compatSource=resolved.source
   const prior=m.pineReports?.find(r=>r.name===setting.name);if(prior?.paneId)m.chart.removeIndicator(prior.paneId,prior.alias);m.pineReports=(m.pineReports??[]).filter(r=>r.name!==setting.name);refreshPineBarColors(m);updateLayerBar(m)
   m.pineErrors??=new Map();m.pineErrors.set(setting.name,'Waiting for actual WebSocket candle revisions; no inferred close')
   if(setting.mode==='resin-tick')subscriptions();describe(charts.indexOf(m));notice(setting.mode==='resin-tick'?'Waiting for next full WebSocket trade bar; no live notifications':'Live observation started; no inferred ticks or notification delivery');return
  }
  const session=m.pineLive?.get(setting.name);if(!session||session.stopped)return
  trace.stage='run'
  let raw,d,input
  try{
   if(!session.retained||session.replayOnly){
    d=session.dataset()
    const parsed=JSON.parse(d)
    input={count:parsed.rows.length,first:parsed.rows[0].timestamp,last:parsed.rows.at(-1).timestamp,forming:!parsed.updates.at(-1).confirmed}
    if(!session.replayOnly){
     const client=createDurableResinStreamClient();session.retained=client
     try{
      const message=await client.start({source:session.compatSource??setting.source,dataset:d})
      session.applied=parsed.updates.length
      session.traces=message.initial.map(x=>x.trace).slice(-2048);session.lastStreamResult=message.result;session.streamStats=message.initial.at(-1)
      session.initialDatasetSha256=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(d))),b=>b.toString(16).padStart(2,'0')).join('')
      if(session.stopped)return
      session.acknowledge(session.applied)
     }catch(e){
      if(session.stopped)return
      if(!/Incremental candidate requires self-contained|Incremental context\/library support/.test(e.message))throw e
      session.replayOnly=e.message;session.retained=null
     }
    }
    if(session.replayOnly){raw=await runInWorker({source:session.compatSource??setting.source,dataset:d,mode:'resin-observed'});raw.retainedRuntime={compiledOnce:false,reason:session.replayOnly}}
   }else{
    const pending=session.pending()
    if(pending.from!==session.applied)throw Error('Retained Pine cursor mismatch')
    input={count:pending.rows,first:pending.first,last:pending.last,forming:pending.forming}
    if(pending.updates.length){
     const message=await session.retained.push(pending.updates)
     if(message.traces.length!==pending.updates.length)throw Error('Retained Pine update count mismatch')
     if(session.stopped)return
     session.applied=pending.count
     session.traces=[...session.traces,...message.traces.map(x=>x.trace)].slice(-2048)
     session.lastStreamResult=message.result;session.streamStats=message.traces.at(-1)
     session.acknowledge(session.applied)
    }
   }
   if(!session.replayOnly){
    if(!session.lastStreamResult||session.streamStats.applied!==session.applied)throw Error('Missing retained Pine result')
    raw={...session.lastStreamResult,localJournal:{id:session.retained.journalId,recoveries:session.retained.recoveries},observedReplay:{mode:'recorded_updates',trace:[...session.traces],delivered:false,totalUpdates:session.applied,truncated:session.applied>session.traces.length},retainedRuntime:{compiledOnce:session.streamStats.compilations===1,applied:session.streamStats.applied,barExecutions:session.streamStats.barExecutions},data:{...session.lastStreamResult.data,initialDatasetSha256:session.initialDatasetSha256}}
   }
  }catch(e){if(session.stopped||m.pineLive?.get(setting.name)!==session)return;throw e}
  const result=resinChartResult(raw)
  if(session.stopped||m.pineLive?.get(setting.name)!==session)return
  result.liveObservation={skippedDuringReconciliation:session.skipped,source:setting.mode==='resin-tick'?(isBinance(pane.coin)?'Binance '+(pane.coin.startsWith('BINANCE:SPOT:')?'Spot':'USD-M')+' individual WebSocket trades':'Hyperliquid individual WebSocket trades'):'WebSocket candle revisions',confirmation:"elapsed direct snapshot matches last observed candle; not exchange finality",completeTickStream:false}
  execution={result,input,...(session.replayOnly?{dataset:d}:{})}
 }else{
 const historySession=connection
 const historyCurrent=()=>charts.includes(m)&&m.pineRuns.get(setting.name)===run&&pane.pine?.some(p=>JSON.stringify(p)===JSON.stringify(setting))&&!pageSleeping()&&connection===historySession
 const readPineHistory=spec=>retryPineHistory(()=>getHistory(spec),{current:()=>historyCurrent()&&connected,retryAt:()=>getFeed(spec)?.historyRetryAt??0})
 if(setting.historyDepth&&connected){const feed=await readPineHistory({...pane,historyDepth:setting.historyDepth});if(feed.rows.length>m.chart.getDataList().length)showHistory(m,feed.rows)}
 if(!manual&&pineRestoreOnOpen(setting)&&!setting.auto&&connected){
  try{pineSpecs(pane,setting)}catch(e){
   if(!/Pine context unavailable/.test(e.message))throw e
   await Promise.all([loadMarketCatalog(),loadFinancialCatalog()])
   if(!charts.includes(m)||m.pineRuns.get(setting.name)!==run)return
  }
 }
 const {rows,context}=pineInput(m,pane,setting)
 const specs=pineSpecs(pane,setting)
 if(specs.length){
  if(!connected)throw Error('Connect market data before running external Pine contexts')
  await Promise.all(specs.map(spec=>readPineHistory({...spec,historyDepth:setting.historyDepth})))
  if(!charts.includes(m)||m.pineRuns.get(setting.name)!==run)return
  context.contexts=specs.map(spec=>({...spec,tickSize:marketCatalog.get(spec.coin)?.tickSize,rows:getFeed(spec)?.rows??[]}))
 }
 // Dependency discovery and the worker must see the same normalized source.
 let resolved=resolvedPineSetting(pane,setting)
 if(resolved.mode==='resin-history'&&resolved.tickSize===undefined&&/\bsyminfo\s*\.\s*(?:mintick|minmove|pricescale)\b/.test(resolved.source)){
  await loadMarketCatalog()
  if(!historyCurrent())return
  resolved=resolvedPineSetting(pane,setting)
 }
 await supplyEconomicContexts(resolved,context,historyCurrent)
 trace.stage='run'
 execution=await executeWorkspacePine(resolved,rows,context)
 }
 if(!charts.includes(m)||m.pineRuns.get(setting.name)!==run||!pane.pine?.some(p=>JSON.stringify(p)===JSON.stringify(setting)))return
 const {result}=execution
 if(result.execution!=='passed'){const e=Error(result.error??result.execution);e.pineExecution=result.execution;e.pineStage=result.stage;throw e}
 trace.stage='render'
 const reports=m.pineReports??=[],prior=reports.find(x=>x.name===setting.name)
 const compatible=prior?.paneId&&prior.placement===setting.placement&&JSON.stringify(prior.result.plots?.map(p=>[p.title,p.visual?.figure,p.visual?.baseValue]))===JSON.stringify(result.plots?.map(p=>[p.title,p.visual?.figure,p.visual?.baseValue]))
 const report={name:setting.name,...execution,auto:!!setting.auto||['resin-live','resin-tick'].includes(setting.mode),alias:compatible?prior.alias:'PE_PINE_'+crypto.randomUUID().replaceAll('-',''),placement:setting.placement}
 if(compatible){report.paneId=prior.paneId;m.chart.overrideIndicator({name:report.alias,extendData:{plots:result.plots??[],drawings:result.drawings??[],fills:result.fills??[],...(result.retainedRuntime?{retainedRuntime:result.retainedRuntime,localJournal:result.localJournal}:{})}},report.paneId)}
 else {if(prior?.paneId)m.chart.removeIndicator(prior.paneId,prior.alias);if(result.plots?.length||result.drawings?.length){registerPinePlot(klinecharts,report.alias,setting.name,result.plots??[],result.precision);report.paneId=m.chart.createIndicator({name:report.alias,extendData:{plots:result.plots??[],drawings:result.drawings??[],fills:result.fills??[],...(result.retainedRuntime?{retainedRuntime:result.retainedRuntime,localJournal:result.localJournal}:{})}},setting.placement==='main',setting.placement==='main'?{id:'candle_pane'}:{dragEnabled:true,...(subplotHeight(pane,'pine:'+setting.name)?{height:subplotHeight(pane,'pine:'+setting.name)}:{})})}}
 if(m.pineRepairs?.get(setting.name)===setting.source){repairUsage(setting,'success');m.pineRepairs.delete(setting.name)}
 pineUsage(setting,'success',usage);pineUsage(setting,'use',{...usage,once:true});if(report.paneId)pineUsage(setting,'rendered',usage)
 m.pineReports=[...reports.filter(r=>r.name!==setting.name),report];m.el.dataset.pineRendered=JSON.stringify(m.pineReports.filter(r=>r.paneId).map(r=>r.name));m.el.dataset.pineExecuted=JSON.stringify(m.pineReports.map(r=>r.name));refreshPineBarColors(m);m.pineErrors?.delete(setting.name);updateLayerBar(m);describe(charts.indexOf(m))
 if(manual)notice((result.realtimeTickOption?pineText('仅历史回测，不复现实时逐笔交易。','僅歷史回測，不重現即時逐筆交易。','Historical backtest only; realtime tick trades are not reproduced.')+' · ':'')+(result.historicalLookahead?pineText('警告：历史计算可能使用未来数据，不可作为交易信号。','警告：歷史計算可能使用未來資料，不可作為交易訊號。','Warning: historical calculation may use future data; not a trading signal.')+' · ':'')+uiText('Pine 执行通过 · ')+execution.input.count+(setting.historyDepth&&execution.input.count<setting.historyDepth?'/'+setting.historyDepth:'')+uiText(' 根 · ')+(result.plots?.length??0)+uiText(' 条数值线 · 外部等价未验证')+(result.chartWarnings?.length?' · '+result.chartWarnings.join('; '):''))
}
$('pine-workspace').textContent=pineText('Pine 自定义指标','Pine 自訂指標','Pine scripts')
$('pine-workspace').title=pineText('自定义指标、策略与历史提醒脚本','自訂指標、策略與歷史提醒腳本','Custom indicators, strategies and historical alerts')
const pineSample='//@version=6\nindicator("Workspace SMA")\nplot(ta.sma(close, 20))'
$('pine-workspace').onclick=()=>{
 const m=charts[active],pane=state.panes[active];if(m.chart.observed)return
 pineUsage(null,'open')
 const wrap=document.createElement('div'),saved=document.createElement('select'),name=document.createElement('input'),source=document.createElement('textarea'),mode=document.createElement('select'),placement=document.createElement('select'),input=document.createElement('select'),tick=document.createElement('input'),action=document.createElement('select'),auto=document.createElement('input'),libraries=document.createElement('textarea')
 libraries.rows=3;libraries.maxLength=40000;libraries.placeholder=pineText('Pine 库源码包 JSON','Pine 函式庫源碼包 JSON','Pine library source pack JSON');libraries.setAttribute('aria-label',pineText('Pine 库源码包（JSON）','Pine 函式庫源碼包（JSON）','Pine library source pack (JSON)'))
 saved.add(new Option(uiText('新脚本'),''));for(const p of pane.pine??[])saved.add(new Option(p.name,p.name))
 for(const v of PINE_MODES)mode.add(new Option(pineModeLabel(v),v))
 for(const [v,t] of [['main',uiText('主图')],['separate',uiText('独立子面板')]])placement.add(new Option(t,v))
 for(const [v,t] of [['raw',uiText('原始 OHLCV')],['displayed',uiText('显示 OHLCV')]])input.add(new Option(t,v))
 for(const [v,t] of [['run',uiText('保存并运行')],['save',uiText('仅保存')],['remove',uiText('移除已保存脚本')],['report',uiText('查看最近执行报告')]])action.add(new Option(t,v))
 const t=pineText,modeHelp=document.createElement('p');modeHelp.className='pine-help'
 wrap.className='pine-beginner'
 auto.type='checkbox';mode.onchange=()=>{source.maxLength=65536;auto.disabled=mode.value!=='indicator';if(auto.disabled)auto.checked=false;modeHelp.textContent=pineModeHelp(mode.value)};name.maxLength=64;source.maxLength=16384;source.rows=9;source.classList.add('pine-source-editor');source.spellcheck=false;source.autocapitalize='off';source.style.width='100%';tick.type='number';tick.step='any'
 const depth=document.createElement('select');for(const n of historyDepths)depth.add(new Option(String(n),String(n)))
 let loadedSource='',modeChosen=false,convertedSource=false
 const importedInputs=document.createElement('textarea');importedInputs.rows=3;importedInputs.placeholder='{"Length":20}'
 const sourceHint=document.createElement('p');sourceHint.className='pine-help';sourceHint.setAttribute('role','status');sourceHint.hidden=true
 const versionChoice=document.createElement('div');versionChoice.className='pine-help';versionChoice.hidden=true
 const updateVersionChoice=()=>{versionChoice.hidden=!addSelectedPineVersion(source.value,'5')}
 versionChoice.append(document.createTextNode(t('确认原脚本版本后补上声明：','確認原程式版本後補上宣告：','Choose the original Pine version to add its missing declaration:')+' '))
 for(const v of ['5','6']){const b=document.createElement('button');b.type='button';b.textContent='Pine v'+v;b.onclick=()=>{const fixed=addSelectedPineVersion(source.value,v);if(!fixed)return;source.value=fixed;convertedSource=true;updateVersionChoice();analyze(true)};versionChoice.append(b)}

 function load(){const p=(pane.pine??[]).find(x=>x.name===saved.value);modeChosen=!!p;convertedSource=false;importedInputs.value='';depth.value=String(p?.historyDepth??2000);sourceHint.hidden=true;name.value=p?.name??'Workspace SMA';source.value=loadedSource=p?.source??pineSample;mode.value=p?.mode??'indicator';placement.value=p?.placement??'main';input.value=p?.input??'raw';tick.value=p?.tickSize??'';auto.checked=!!p?.auto;libraries.value=p?.libraries?.length?JSON.stringify(p.libraries,null,2):'';mode.onchange();updateVersionChoice()}
 saved.onchange=async()=>{if(source.value!==loadedSource&&!await confirmUI(t('切换会放弃未保存的代码修改，继续？','切換會放棄未儲存的程式碼修改，繼續？','Switch scripts and discard unsaved code edits?'))){saved.value=previousSaved;return}load();previousSaved=saved.value};let previousSaved=saved.value;load()
 const help=(value)=>{const p=document.createElement('p');p.className='pine-help';p.textContent=value;return p}
 const field=(label,node,parent=wrap)=>{const l=document.createElement('label');l.append(label+' ',node);parent.append(l);return l}
 const heading=(value)=>{const h=document.createElement('h3');h.textContent=value;wrap.append(h)}
 wrap.append(help(t('Pine 用代码计算自己的图表指标。先试一个示例，或粘贴已有脚本；直接使用当前图表行情，无需导入文件。','Pine 用程式碼計算自己的圖表指標。先試一個範例，或貼上已有腳本；直接使用目前圖表行情，無需匯入檔案。','Pine lets you calculate custom chart indicators. Try an example or paste your own code. Uses the current chart’s prices; no file upload.')))
 field(t('已保存脚本','已儲存腳本','Saved scripts'),saved)
 field(t('操作','操作','Action'),action)
 const jump=document.createElement('button');jump.type='button';jump.className='pine-code-jump';jump.textContent='↓ '+t('Pine v5/v6 代码（可编辑）','Pine v5/v6 程式碼（可編輯）','Pine v5/v6 code (editable)');jump.onclick=()=>source.scrollIntoView({block:'center'});wrap.append(jump)
 const exampleDetails=document.createElement('details'),exampleSummary=document.createElement('summary');exampleDetails.className='pine-examples';exampleSummary.textContent=t('1 · 选一个示例，或粘贴代码','1 · 選一個範例，或貼上程式碼','1 · Choose an example or paste code');exampleDetails.append(exampleSummary)
 const examples=document.createElement('div');examples.className='pine-example-grid'
 for(const e of pineExamples(true)){const b=document.createElement('button'),title=document.createElement('strong'),desc=document.createElement('span');b.type='button';b.className='pine-example';b.dataset.example=e.id;title.textContent=e.label;desc.textContent=e.description;b.append(title,desc);b.onclick=async()=>{if(source.value!==loadedSource&&!await confirmUI(t('替换当前编辑的脚本？','取代目前編輯的腳本？','Replace your edited script?')))return;if(saved.value){saved.value='';previousSaved='';load()}name.value=e.name;source.value=loadedSource=e.source;mode.value=e.mode;placement.value=e.placement;mode.onchange();sourceHint.hidden=true;updateVersionChoice();exampleDetails.open=false;source.scrollIntoView({block:'center'})};examples.append(b)}
 exampleDetails.append(examples);wrap.append(exampleDetails)
 field(t('Pine v5/v6 代码（可编辑）','Pine v5/v6 程式碼（可編輯）','Pine v5/v6 code (editable)'),source);wrap.append(sourceHint,versionChoice)
 field(t('名称（方便下次找到）','名稱（方便下次找到）','Name (find it later)'),name)
 field(t('你想做什么？','你想做什麼？','What do you want to do?'),mode);wrap.append(modeHelp)
 // Pick the run mode from the pasted script unless the user chose one. A
 // standard-engine rejection of the syntax recommends Resin; this is an
 // editor suggestion only, never an engine fallback during execution.
 mode.addEventListener('change',()=>{modeChosen=true;analyze(true)})
 let analyzeTimer=0,analyzed=''
 const hint=text=>{sourceHint.textContent=text??'';sourceHint.hidden=!text;updateVersionChoice()}
 function analyze(now=false){
  clearTimeout(analyzeTimer)
  analyzeTimer=setTimeout(async()=>{
   let code=source.value,note='';if(!code.trim()||code===loadedSource&&!modeChosen){hint();return}
   // Copy/paste damage is repaired in place; comments and strings are untouched.
   const pasted=normalizePastedPine(code)
   if(pasted){convertedSource=true;source.value=code=pasted.source;note=t('已自动修复复制造成的问题（缩进、隐藏字符、中文引号、代码上方的说明文字或旧 study 声明），请核对后再运行。','已自動修復複製造成的問題（縮排、隱藏字元、中文引號、程式碼上方的說明文字或舊 study 宣告），請核對後再運行。','Fixed copy problems (indentation, hidden characters, typographic quotes, text above the code or an old study declaration); review before running.')}
   // TradingView v1-v4 scripts are rewritten to v5 in place; the user sees and can edit the result.
   const legacy=convertLegacyPine(code)
   if(legacy){convertedSource=true;source.value=code=legacy.source;note=t('已自动把 Pine v'+legacy.from+' 转换为 v5，请核对后再运行。','已自動把 Pine v'+legacy.from+' 轉換為 v5，請核對後再運行。','Converted from Pine v'+legacy.from+' to v5 automatically; review it before running.')}
   if(!modeChosen&&MIT_PINE_MODES.includes(mode.value)){const s=suggestPineMode(code);if(s!==mode.value){mode.value=s;mode.onchange()}}
   const problem=pineSourceProblem(code,mode.value)
   if(problem){hint(problem.message);return}
   hint(note)
   const standard=['indicator','strategy']
   if(!standard.includes(mode.value)||analyzed===code)return
   analyzed=code
   const probe=await probePineCompatibility(code,{libraries:resolveLocalPineLibraries(code,libraries.value.trim()?JSON.parse(libraries.value):[])}).catch(()=>null)
   if(source.value!==code||!probe||probe.recommended!=='resin-history'||!standard.includes(mode.value))return
   const libraryNote=probe.libraries?.length&&!libraries.value.trim()?pineLibraryHelp(probe.libraries):''
   const tickNote=mode.value==='strategy'&&!tick.value&&!Number.isFinite(marketCatalog.get(pane.coin)?.tickSize)?t('Resin 回测需要在高级设置中填写 tickSize（最小报价单位，例如 0.01）。','Resin 回測需要在進階設定中填寫 tickSize（最小報價單位，例如 0.01）。','Resin backtests need a tickSize in advanced settings (the price increment, e.g. 0.01).'):''
   const join=(...x)=>x.filter(Boolean).join(' ')
   if(!modeChosen){mode.value='resin-history';mode.onchange();hint(join(note,t('已根据脚本内容改用“复杂脚本与绘图（Resin）”：标准模式不支持其中的部分语法。','已根據腳本內容改用「複雜腳本與繪圖（Resin）」：標準模式不支援其中的部分語法。','Switched to the complex script (Resin) mode: the standard mode does not support some of this syntax.'),tickNote,libraryNote))}
   else hint(join(note,t('标准模式不支持此脚本中的部分语法，建议改用“复杂脚本与绘图（Resin）”。','標準模式不支援此腳本中的部分語法，建議改用「複雜腳本與繪圖（Resin）」。','The standard mode does not support some of this syntax; the complex script (Resin) mode is recommended.'),tickNote,libraryNote))
  },now?0:700)
 }
 source.addEventListener('input',()=>{updateVersionChoice();analyze()})
 const pineFile=document.createElement('input');pineFile.type='file';pineFile.accept='.pine,.txt';field(t('或导入 Pine 文件','或匯入 Pine 檔案','Or import a Pine file'),pineFile);pineFile.onchange=async()=>{const f=pineFile.files[0];if(!f)return;try{if(f.size>65536)throw Error('Invalid Pine source size');source.value=await f.text();convertedSource=false;modeChosen=false;analyze(true)}catch(e){hint(e.message)}}
 heading(t('2 · 决定显示位置','2 · 決定顯示位置','2 · Choose where to display it'))
 field(t('绘图位置','繪圖位置','Display location'),placement)
 wrap.append(help(t('均线通常叠加在主图；RSI 等独立数值适合放在下方子面板。','均線通常疊加在主圖；RSI 等獨立數值適合放在下方子面板。','Moving averages usually go on the price chart; RSI is easier to read in a separate panel.')))
 field(t('随行情变化自动更新普通指标','隨行情變化自動更新一般指標','Update standard indicators as prices change'),auto)
 const advanced=document.createElement('details'),advancedTitle=document.createElement('summary');advancedTitle.textContent=t('高级设置（通常无需修改）','進階設定（通常無需修改）','Advanced settings (usually leave unchanged)');advanced.append(advancedTitle)
 field(t('历史长度','歷史長度','History length'),depth,advanced);
 field(t('输入数据','輸入資料','Price input'),input,advanced);advanced.append(help(t('原始 OHLCV 是原始开、高、低、收和成交量；显示数据可能经过图表变换。','原始 OHLCV 是原始開、高、低、收與成交量；顯示資料可能經過圖表變換。','Raw OHLCV is original open, high, low, close and volume. Displayed data may be transformed by the chart.')))
 field(t('最小报价单位 tickSize（可空）','最小報價單位 tickSize（可空）','Minimum price increment tickSize (optional)'),tick,advanced)
 field(t('Pine 库源码包（JSON，可空）','Pine 函式庫源碼包（JSON，可空）','Pine library source pack (JSON, optional)'),libraries,advanced)
 const libraryStatus=document.createElement('pre');libraryStatus.style.whiteSpace='pre-wrap';libraryStatus.className='pine-help'
 const libraryId=document.createElement('input'),libraryCode=document.createElement('textarea'),librarySave=document.createElement('button'),libraryCheck=document.createElement('button')
 libraryId.placeholder='owner/name/version';libraryCode.rows=5;libraryCode.maxLength=16384;libraryCode.placeholder='//@version=6';librarySave.type=libraryCheck.type='button'
 librarySave.textContent=t('保存库到此浏览器','儲存函式庫到此瀏覽器','Save library in this browser');libraryCheck.textContent=t('检查脚本依赖','檢查程式依賴','Check script dependencies')
 const checkDependencies=async()=>{try{
  const resolved=await resolvePineLibraryPacks(source.value,libraries.value.trim()?JSON.parse(libraries.value):[],{historical:mode.value==='resin-history'}),packs=resolved.libraries
  const d=inspectPineDependencies(source.value,packs)
  libraryStatus.textContent=[...d.libraries.map(x=>x.id+' · '+x.status+(x.missing.length?' · '+x.missing.join(', '):'')),...resolved.missing.map(x=>x.id+' · '+x.reason),...d.special,...d.metadata].join('\n')||t('未发现额外依赖','未發現額外依賴','No extra dependencies found')
 }catch(e){libraryStatus.textContent=e.message}}
 libraryCheck.onclick=checkDependencies;librarySave.onclick=()=>{try{saveLocalPineLibrary({id:libraryId.value.trim(),source:libraryCode.value});libraryCode.value='';checkDependencies()}catch(e){libraryStatus.textContent=e.message}}
 advanced.append(libraryCheck,libraryStatus);field(t('库的完整版本号','函式庫完整版本號','Library owner/name/version'),libraryId,advanced);field(t('库源码（仅保存在此浏览器）','函式庫源碼（僅儲存在此瀏覽器）','Library source (this browser only)'),libraryCode,advanced);advanced.append(librarySave)
 const libLink=document.createElement('a');libLink.href='/pine/library-registry/index.json';libLink.target='_blank';libLink.rel='noopener';libLink.textContent=t('内置 Pine 库、源码与许可','內建 Pine 函式庫、源碼與授權','Built-in Pine libraries, source and licenses');advanced.append(libLink)
 advanced.append(help(t('运行受支持的 Pine v5/v6 子集；历史模式最多 20,000 根 K 线（取决于真实数据覆盖）、总输入最高 16 MiB、隔离计算 5 秒截止。不保证任意脚本与 TradingView 等价。','運行受支援的 Pine v5/v6 子集；歷史模式最多 20,000 根 K 線（取決於真實資料覆蓋）、總輸入最高 16 MiB、隔離計算 5 秒截止。不保證任意腳本與 TradingView 等價。','Runs supported Pine v5/v6 subsets, up to 20,000 historical candles subject to data availability, up to 16 MiB total input and a five-second execution deadline. Full TradingView equivalence is not guaranteed.')))
 field(t('导入参数（JSON，可空）','匯入參數（JSON，可空）','Imported input values (JSON, optional)'),importedInputs,advanced)
 wrap.append(advanced)
 const learn=document.createElement('a');learn.href='/pine/';learn.target='_blank';learn.rel='noopener';learn.textContent=t('不会写代码？打开 Pine 实验室和使用说明','不會寫程式？開啟 Pine 實驗室和使用說明','New to coding? Open the Pine lab and guide');wrap.append(learn,help(t('3 · 点击保存并运行，在当前图表查看结果。选择“查看最近执行报告”可查看具体数值。策略仅模拟；Pine 回放不会发送提醒或订单。','3 · 點擊儲存並運行，在目前圖表查看結果。選擇「查看最近執行報告」可查看具體數值。策略僅模擬；Pine 回放不會發送提醒或訂單。','3 · Save and run to see results on your chart. Choose “View latest report” to inspect values. Strategies are simulations; Pine replay sends no alerts or orders.')))

 const savePine=async()=>{
  if(charts[active]!==m)return
  if(action.value==='report'){
   let result=(m.pineReports??[]).find(r=>r.name===saved.value)?.result
   if(!result&&!saved.value)result=m.pineReports?.at(-1)?.result
   const selected=(pane.pine??[]).find(p=>p.name===saved.value)
   if(!result&&selected&&['resin-live','resin-tick'].includes(selected.mode)){
    $('pine-workspace').disabled=true
    try{const frame=String(m.interval/60000);result=await recoverSavedPineReport({source:selected.source,symbol:market(pane.coin).id,timeframe:frame==='1440'?'1D':frame,tickSize:selected.tickSize,mode:selected.mode})}
    catch(e){notice('Pine: '+e.message,true);return}
    finally{if(charts[active]===m)$('pine-workspace').disabled=false}
    if(charts[active]!==m)return
   }
   if(!result){notice(uiText('没有本页执行报告'));return}
   const report=document.createElement('div'),details=document.createElement('details'),summary=document.createElement('summary'),pre=document.createElement('pre');report.className='pine-beginner';summary.textContent=t('原始计算报告（高级）','原始計算報告（進階）','Raw calculation report (advanced)');pre.style.whiteSpace='pre-wrap';pre.textContent=JSON.stringify(result,null,2);details.append(summary,pre);report.append(pineReportSummary(result),details)
   showDialog(result.localJournal?.restored?'Pine · 已恢复的本地历史报告（未续接实时行情）':uiText('Pine 执行报告（非真实订单）'),report,null);return
  }
  if(action.value==='remove'){const removed=(pane.pine??[]).find(p=>p.name===saved.value);if(removed)removePanePine(m,removed);return}
  const setting={name:name.value.trim(),source:source.value,mode:mode.value,placement:placement.value,input:input.value,...(auto.checked?{auto:true}:{}),...(tick.value?{tickSize:Number(tick.value)}:{})}
  if(!['resin-live','resin-tick'].includes(setting.mode))setting.historyDepth=Number(depth.value)
  clearTimeout(analyzeTimer)
  const chartIdentity=JSON.stringify([pane.coin,pane.period,pane.customMinutes??null])
  const current=()=>charts[active]===m&&state.panes[active]===pane&&JSON.stringify([pane.coin,pane.period,pane.customMinutes??null])===chartIdentity
  let verifiedExecution=null,repaired=false,repairRecorded=false,diagnosticStage='preflight'
  const reopen=error=>{notice(error.message,true);hint(/^(?:Unaligned request timeframe|Resin context requires explicit static symbol and aligned timeframe|Unsupported Pine dataset timeframe|Length must be an integer between 1 and 500|expected an indented block|unexpected indented block|indentation error|PineScript runtime error:|tuple destructure arity mismatch:|unexpected (?:token )?(?:ASSIGN|WALRUS|PLUS_ASSIGN|MINUS_ASSIGN|STAR_ASSIGN|SLASH_ASSIGN|PERCENT_ASSIGN)\b)/i.test(error.message)?pineErrorHelp(error.message,error.pineExecution,error.pineStage)+' · '+error.message:error.message);if(current()&&!$('dialog').open){showDialog(uiText('主工作区 Pine'),wrap,savePine);actionLabel()}}
  $('pine-workspace').disabled=true
  try{
   if(libraries.value.trim())setting.libraries=JSON.parse(libraries.value)
   const inputValues=importedInputs.value.trim()?JSON.parse(importedInputs.value):undefined
   // Apply pure compatibility fixes even when the user clicks Save before
   // the debounce/probe in the editor has finished.
   const initial=preparePineSource(setting.source,{inputValues,catalog:[...marketCatalog.values()],nativeSymbols:[...known]})
   if(initial.unresolved.length){await Promise.all([loadMarketCatalog(),loadFinancialCatalog()])}
   const prepared=await prepareImportedPine(setting.source,{catalog:[...marketCatalog.values()],nativeSymbols:[...known],inputValues,libraries:setting.libraries??[],mode:setting.mode,autoMode:!modeChosen&&source.value!==loadedSource,choose:(symbols,catalog)=>confirmPineMarkets(symbols,catalog,{failed:catalogState.failed,retry:async()=>{catalogState.at=0;await loadMarketCatalog();return [...marketCatalog.values()]}})})
   repaired=convertedSource||prepared.repaired
   if(setting.auto&&prepared.mode!=='indicator'&&!await confirmUI(pineText('此脚本需要切换执行模式，切换后将不再随行情自动更新。是否继续？','此程式需要切換執行模式，切換後將不再隨行情自動更新。是否繼續？','This script needs a different execution mode. It will no longer update automatically as prices change. Continue?'))){if(current()&&!$('dialog').open){showDialog(uiText('主工作区 Pine'),wrap,savePine);actionLabel()}return}
   if(prepared.mode!==setting.mode){const switched=pineText('已根据脚本内容改用“'+pineModeLabel(prepared.mode)+'”运行。','已根據腳本內容改用「'+pineModeLabel(prepared.mode)+'」運行。','Switched to “'+pineModeLabel(prepared.mode)+'” based on the script content.');hint(switched);notice(switched)}
   setting.source=prepared.source;setting.mode=prepared.mode;source.value=prepared.source;mode.value=prepared.mode;mode.onchange();importedInputs.value=''
   // A manual historical run may start before the verified catalog finishes
   // loading. Fetch its actual price increment when Resin needs a grid.
   if(setting.mode==='resin-history'&&setting.tickSize===undefined&&/\bsyminfo\s*\.\s*(?:mintick|minmove|pricescale)\b/.test(setting.source)&&!Number.isFinite(marketCatalog.get(pane.coin)?.tickSize))await loadMarketCatalog()
   if(setting.mode!=='indicator')delete setting.auto
   if(!['resin-live','resin-tick'].includes(setting.mode))setting.historyDepth=Number(depth.value)
   else {delete setting.historyDepth;const size=marketCatalog.get(pane.coin)?.tickSize;if(setting.tickSize===undefined&&Number.isFinite(size))setting.tickSize=size}
   diagnosticStage='data'
   requirePineChartContext(current)
   if(!validPineSetting(setting))throw Object.assign(Error(uiText('Pine 参数无效')),{pineStage:'data',pineReason:'dataset_setting_invalid'})
   if(economicContextFields(setting.source).length&&setting.mode!=='indicator')throw Error('Economic capture history supports standard indicators only');
   const live=['resin-live','resin-tick'].includes(setting.mode)
   const run=action.value==='run'||!!setting.auto
   if(run&&repaired){repairUsage(setting,'attempt');repairRecorded=true}
   if(run&&!live){
    notice(uiText('Pine 隔离执行中'))
    const historySession=connection
    const readPineHistory=spec=>retryPineHistory(()=>getHistory(spec),{current:()=>current()&&connected&&connection===historySession&&!pageSleeping(),retryAt:()=>getFeed(spec)?.historyRetryAt??0})
    if(setting.historyDepth&&connected){const feed=await readPineHistory({...pane,historyDepth:setting.historyDepth});if(feed.rows.length>m.chart.getDataList().length&&current())showHistory(m,feed.rows)}
    const execute=async()=>{
     requirePineChartContext(current)
     const {rows,context}=pineInput(m,pane,setting),specs=pineSpecs(pane,setting)
     if(specs.length){if(!connected)throw Error('Connect market data before running external Pine contexts');await Promise.all(specs.map(spec=>readPineHistory({...spec,historyDepth:setting.historyDepth})));context.contexts=specs.map(spec=>({...spec,tickSize:marketCatalog.get(spec.coin)?.tickSize,rows:getFeed(spec)?.rows??[]}))}
     requirePineChartContext(current)
     const resolved=resolvedPineSetting(pane,setting)
     await supplyEconomicContexts(resolved,context,()=>current()&&connection===historySession&&!pageSleeping())
     diagnosticStage='run'
     verifiedExecution=await executeWorkspacePine(resolved,rows,context)
     requirePineChartContext(current)
    }
    try{await execute()}catch(e){
     if(diagnosticStage!=='data'||pineRunCancelled(e,current))throw e
     verifiedExecution=await recoverStandardContextFailure(setting,e,{
      execute:async()=>{diagnosticStage='data';await execute();return verifiedExecution},
      confirm:()=>confirmUI(pineText('此脚本需要切换执行模式，切换后将不再随行情自动更新。是否继续？','此程式需要切換執行模式，切換後將不再隨行情自動更新。是否繼續？','This script needs a different execution mode. It will no longer update automatically as prices change. Continue?')),
      checkCurrent:()=>requirePineChartContext(current),cancelled:e=>pineRunCancelled(e,current)
     }).catch(error=>{diagnosticStage='data';throw error})
     const switched=pineText('已根据脚本内容改用“'+pineModeLabel(setting.mode)+'”运行。','已根據腳本內容改用「'+pineModeLabel(setting.mode)+'」運行。','Switched to “'+pineModeLabel(setting.mode)+'” based on the script content.')
     hint(switched);notice(switched);mode.value=setting.mode;mode.onchange()
    }
    // The standard engines reject some scripts only on real chart data. A
    // capability limit cannot pass on any data, so rerun once with Resin.
    const first=verifiedExecution.result
    // The standard engines have no weekly chart timeframe; Resin does.
    if(first.execution!=='passed'&&['indicator','strategy'].includes(setting.mode)&&(['unsupported','mode'].includes(pineErrorKind(first.error,first.execution,first.stage))||m.interval===604800000&&/Invalid timeframe or row count|Unsupported Pine dataset timeframe/.test(first.error??''))&&setting.source.length<=65536&&(!setting.auto||await confirmUI(pineText('此脚本需要切换执行模式，切换后将不再随行情自动更新。是否继续？','此程式需要切換執行模式，切換後將不再隨行情自動更新。是否繼續？','This script needs a different execution mode. It will no longer update automatically as prices change. Continue?')))){
     const previous={mode:setting.mode,auto:setting.auto,execution:verifiedExecution,stage:diagnosticStage}
     setting.mode='resin-history';delete setting.auto;diagnosticStage='data'
     try{await execute()}catch(e){if(pineRunCancelled(e,current))throw e;verifiedExecution=previous.execution}
     if(verifiedExecution.result.execution==='passed'){const switched=pineText('已根据脚本内容改用“'+pineModeLabel(setting.mode)+'”运行。','已根據腳本內容改用「'+pineModeLabel(setting.mode)+'」運行。','Switched to “'+pineModeLabel(setting.mode)+'” based on the script content.');hint(switched);notice(switched);mode.value=setting.mode;mode.onchange()}
     else{setting.mode=previous.mode;if(previous.auto!==undefined)setting.auto=previous.auto;verifiedExecution=previous.execution;diagnosticStage=previous.stage}
    }
    verifyPreparedResult(verifiedExecution.result)
   }else if(run&&live){
    // Do not simulate WebSocket ticks. Observed modes are saved inactive;
    // actual first observed execution supplies the success evidence.
    if(!connected||isFinancial(pane.coin)||(!isBinance(pane.coin)&&socket?.readyState!==1)||pane.customMinutes||m.chart.observed||!['1m','5m','15m','1h','4h','1d'].includes(pane.period))throw Error('Connect native candle feed before starting an observed session')
   }
   requirePineChartContext(current)
  }catch(e){
   if(!pineRunCancelled(e,current)){pineUsage(setting,'attempt');pineUsage(setting,'failure',{error:e.category??usageError(e,e.pineExecution,e.pineStage??diagnosticStage),diagnostic:failureDiagnostic(e,{execution:e.pineExecution,stage:e.pineStage??diagnosticStage,surface:'workspace',category:e.category,preflight:e.preflight})});if(repairRecorded)repairUsage(setting,'failure',e)}
   if(current())reopen(e);return
  }finally{if(charts[active]===m)$('pine-workspace').disabled=false}
  if(pineIndicatorRestoreMode(setting))setting.runOnOpen=action.value==='run'||!!setting.auto
  const next=[...(pane.pine??[]).filter(p=>p.name!==setting.name&&p.name!==saved.value),setting]
  if(next.length>8){reopen(Error(uiText('每图最多8个脚本')));return}
  try{workspaceJSON({...state,panes:state.panes.map(p=>p===pane?{...p,pine:next}:p)})}catch(e){reopen(e);return}
  if(repairRecorded&&verifiedExecution)repairUsage(setting,'success')
  // A queued run of the previous definition must not supersede a newly saved script.
  for(const replaced of new Set([setting.name,saved.value].filter(Boolean))){
   const key=m.pineKey?m.pineKey+':'+replaced:null
   if(key){m.pineJobs?.delete(key);pineQueue.cancel(key)}
   m.pineCapabilityFailures?.delete(replaced);m.pineRepairs?.delete(replaced);m.pineRuns?.delete(replaced);m.pineLive?.get(replaced)?.stop('Replaced');m.pineLive?.delete(replaced)
  }
  const old=(pane.pine??[]).find(p=>p.name===saved.value||p.name===setting.name);if(!old||old.source!==setting.source||JSON.stringify(old.libraries??[])!==JSON.stringify(setting.libraries??[])){pineUsage(setting,'import');if(!old)pineUsage(setting,'add')}
  if(setting.runOnOpen&&!setting.auto){m.pineJobs??=new Map();m.pineKey??=crypto.randomUUID();m.pineJobs.set(m.pineKey+':'+setting.name,pineRestoreSignature(setting))}
  pane.pine=next;if(persist())pineUsage(setting,'save');if(connected)subscriptions();if(connected&&setting.auto){try{for(const spec of pineSpecs(pane,setting))void getHistory(spec).then(()=>queuePine(m,pane)).catch(()=>{});subscriptions()}catch(e){notice(e.message,true)}}
  if(action.value==='save'&&!setting.auto){notice(t('已保存草稿，尚未运行','已儲存草稿，尚未運行','Draft saved; not executed'));return}
  if(repairRecorded&&!verifiedExecution){m.pineRepairs??=new Map();m.pineRepairs.set(setting.name,setting.source)}
  $('pine-workspace').disabled=true;notice(uiText('Pine 隔离执行中'))
  try{await runPanePine(m,pane,setting,true,verifiedExecution);if(setting.auto)queuePine(m,pane)}
  catch(e){if(m.pineRepairs?.get(setting.name)===setting.source){repairUsage(setting,'failure',e);m.pineRepairs.delete(setting.name)}pineUsage(setting,'failure',{error:usageError(e,e.pineExecution,e.pineStage),diagnostic:failureDiagnostic(e,{execution:e.pineExecution,stage:e.pineStage,surface:'workspace'})});notice(pineErrorHelp(e.message,e.pineExecution,e.pineStage)+' · '+e.message,true)}
  finally{if(charts[active]===m)$('pine-workspace').disabled=false}

 }
 wrap.confirmDismiss=()=>source.value===loadedSource||confirmUI(pineText('关闭将放弃未保存的代码修改，继续？','關閉將放棄未儲存的程式碼修改，繼續？','Discard unsaved code edits?'))
 const actionLabel=()=>{$('confirm').textContent=action.options[action.selectedIndex].textContent}
 showDialog(uiText('主工作区 Pine'),wrap,savePine);action.onchange=actionLabel;actionLabel()
}
$('indicator').onchange = event => {
  const name = event.target.value
  if (!name) return
  const pane = state.panes[active]
  const setting={name}
  if(validIndicatorTemplate([...pane.indicators,setting])){
    pane.indicators.push(setting);addIndicator(charts[active],setting,pane.indicators.length-1);recordIndicatorUse([name]);persist();updateLayerBar(charts[active])
  }else notice(uiText('指标实例达到上限'),true)
  event.target.value = ''
}
$('settings').onclick=()=>editIndicators()
function editIndicators(only=null){
 const pane=state.panes[active],wrap=document.createElement('div'),rows=[]
 wrap.className='indicator-instance-editor'
 const ready=()=>rows.every(f=>f.remove.checked||f.editor.valid())
 const refreshConfirm=()=>{if($('dialog').open&&wrap.isConnected){$('confirm').disabled=!ready();for(const f of rows)if(f.duplicate)f.duplicate.disabled=!f.editor.valid()||f.remove.checked}}
 function draft(f){
  const params=f.editor.read();if(!params)return null
  const n={name:f.setting.name,visible:f.visible.checked,source:f.source.value,placement:f.placement.value}
  if(f.custom.checked)n.color=f.color.value
  if(params.length||indicatorDefinitions[n.name]?.min!==indicatorDefinitions[n.name]?.max)n.calcParams=params
  try{if(n.name==='KLINE_SMA')instanceIndicatorRows([],n.name,n.calcParams,1);else chartIndicator(n,true);return validIndicatorTemplate([n])?n:null}catch{return null}
 }
 for(const [index,setting] of pane.indicators.entries()){
  if(only&&setting!==only)continue
  const section=document.createElement('fieldset'),legend=document.createElement('legend'),cfg=indicatorDefinitions[setting.name]
  legend.textContent=(index+1)+'. '+(guideFor(setting.name)?.label??cfg?.title??setting.name)+' · '+setting.name;section.append(legend)
  const preview=document.createElement('div');preview.className='ip-preview-host'
  let timer
  const editor=createParameterEditor(setting.name,setting.calcParams,{onChange:p=>{
   clearTimeout(timer);refreshConfirm()
   if(!only||!cfg)return
   if(!p){preview.textContent=parameterText('previewWait');return}
   if(!preview.firstChild)preview.replaceChildren(makeIndicatorPreview(setting.name,p))
   else timer=setTimeout(()=>{if(preview.isConnected)preview.replaceChildren(makeIndicatorPreview(setting.name,p))},120)
  }})
  if(only&&cfg)section.append(preview)
  section.append(editor.root)
  const extras=document.createElement('div');extras.className='ip-instance-options';section.append(extras)
  const field=(title,node)=>{const l=document.createElement('label');l.append(title+' ',node);extras.append(l);return node}
  const checkbox=(label,checked)=>{const n=document.createElement('input');n.type='checkbox';n.checked=checked;return field(label,n)}
  const visible=checkbox(uiText('显示'),setting.visible??true),remove=checkbox(uiText('移除'),false)
  remove.onchange=refreshConfirm
  const color=document.createElement('input');color.type='color';color.value=setting.color??palette().series[0];field(uiText('线色'),color)
  const custom=checkbox(uiText('自定义线色'),!!setting.color)
  const select=(label,opts,value)=>{const n=document.createElement('select');for(const [v,t] of opts)n.add(new Option(t,v));n.value=value;return field(label,n)}
  const source=select(uiText('计算来源'),[['displayed',uiText('显示 OHLC')],['raw',uiText('原始 OHLC')]],setting.source??(pane.chart.haIndicators==='raw'?'raw':'displayed'))
  const placement=select(uiText('面板'),[['auto',uiText('自动')],['main',uiText('主图')],['separate',uiText('独立子面板')]],setting.placement??'auto')
  const f={setting,editor,visible,remove,color,custom,source,placement};rows.push(f)
  if(only){const dup=document.createElement('button');dup.type='button';dup.className='ip-duplicate';dup.textContent=parameterText('duplicate');dup.title=parameterText('duplicateHint');dup.onclick=()=>{
    const n=draft(f);if(!n){notice(parameterText('relation'),true);return}
    if(state.panes[active]!==pane||!validIndicatorTemplate([...pane.indicators,n])){notice(guideText('limit'),true);return}
    pane.indicators.push(n);recordIndicatorUse([n.name]);$('dialog').close('cancel');render()
   };f.duplicate=dup;section.append(dup)}
  wrap.append(section)
 }
 if(!rows.length){const p=document.createElement('p');p.textContent=uiText('当前图表尚未添加指标');wrap.append(p)}
 // Explicit validation owns submit state; invalid fields must not trap Cancel.
 showDialog(uiText('当前图表指标实例'),wrap,()=>{
  if(!rows.length||state.panes[active]!==pane)return
  const next=[]
  for(const f of rows){if(f.remove.checked)continue;const n=draft(f);if(!n){notice(parameterText('relation'),true);return}next.push(n)}
  for(const f of rows){if(f.remove.checked)builtinUsage(f.setting.name,'remove');else builtinUsage(f.setting.name,'save')}
  pane.indicators=only?pane.indicators.flatMap(s=>s===only?next:[s]):next;render()
 })
 const form=$('dialog').querySelector('form');form.noValidate=true
 $('dialog').addEventListener('close',()=>{form.noValidate=false},{once:true})
 refreshConfirm()
}

function beginFreeDrawing(m,name){
 m.cancelFreeDraw?.()
 const isBrush=['PE_Brush','PE_Highlighter'].includes(name),root=m.chart.observed?m.chart.canvas:m.chart.getDom('candle_pane','main')
 if(!root)return
 const controller=new AbortController(),signal=controller.signal,preview=document.createElement('canvas')
 preview.style.cssText='position:absolute;inset:0;pointer-events:none;z-index:20;width:100%;height:100%'
 const parent=m.canvas;parent.append(preview);preview.width=parent.clientWidth;preview.height=parent.clientHeight
 const g=preview.getContext('2d'),priorTouchAction=root.style.touchAction;let points=[],pixels=[],held=false
 // A freehand stroke must not be cancelled by browser scrolling/zooming.
 root.style.touchAction='none'
 function cancel(){controller.abort();root.style.touchAction=priorTouchAction;preview.remove();m.cancelFreeDraw=null;m.finishFreeDraw=null;$('workspace-hint').textContent='';updateMobileDraft()}
 m.cancelFreeDraw=cancel
 function point(e){
  const b=root.getBoundingClientRect(),x=e.clientX-b.x,y=e.clientY-b.y
  if(x<0||x>b.width||y<0||y>b.height)return null
  if(m.chart.observed){const p=m.chart.pointAt(e);return p?{timestamp:p.timestamp,value:p.value,eventId:p.eventId,segmentAnchor:p.segmentAnchor}:null}
  const p=m.chart.convertFromPixel([{x,y}],{paneId:'candle_pane'})?.[0]
  return Number.isFinite(p?.value)&&Number.isFinite(p?.timestamp)?{timestamp:p.timestamp,value:p.value}:null
 }
 function add(e){
  const p=point(e);if(!p||points.length>=128)return
  const b=parent.getBoundingClientRect(),xy={x:e.clientX-b.x,y:e.clientY-b.y},prev=pixels.at(-1)
  if(prev&&Math.hypot(xy.x-prev.x,xy.y-prev.y)<3)return
  points.push(p);pixels.push(xy);g.clearRect(0,0,preview.width,preview.height);g.beginPath();g.strokeStyle=palette().drawing+(name==='PE_Highlighter'?'66':'');g.lineWidth=name==='PE_Highlighter'?8:2
  pixels.forEach((v,i)=>i?g.lineTo(v.x,v.y):g.moveTo(v.x,v.y));g.stroke()
 }
 function finish(){if(points.length>=2)m.drawings.add({name,points});cancel()}
 m.finishFreeDraw=isBrush?null:finish;updateMobileDraft()
 function stop(e){e.preventDefault();e.stopImmediatePropagation()}
 const opts={capture:true,signal}
 root.addEventListener('pointerdown',e=>{if(e.button!==0)return;stop(e);held=true;if(isBrush)try{root.setPointerCapture(e.pointerId)}catch{};add(e);if(points.length>=128)finish()},opts)
 root.addEventListener('pointermove',e=>{if(isBrush&&held){stop(e);add(e)}},opts)
 root.addEventListener('pointerup',e=>{if(held){stop(e);held=false;if(isBrush){add(e);finish()}}},opts)
 root.addEventListener('dblclick',e=>{if(!isBrush){stop(e);finish()}},opts)
 root.addEventListener('pointercancel',cancel,opts)
 window.addEventListener('keydown',e=>{if(e.key==='Escape')cancel();if(e.key==='Enter'&&!isBrush){e.preventDefault();finish()}},opts)
 notice(document.body.classList.contains('mobile-workspace')?(isBrush?uiText('按住拖动，松开完成。'):uiText('双击或点击完成按钮结束绘图。')):(isBrush?uiText('按住并拖动绘制，松开结束；Esc 取消'):uiText('点击添加顶点，双击或 Enter 结束；最多128点，Esc 取消')))
}
function updateMobileDraft(){
 const m=charts[active],hint=$('workspace-hint').textContent
 $('mobile-drawing-actions').hidden=!hint
 $('mobile-draw-hint').textContent=hint
 $('mobile-draw-finish').hidden=!m?.finishFreeDraw
}
$('mobile-draw-cancel').onclick=()=>{charts[active]?.cancelFreeDraw?.();charts[active]?.drawings.cancelDraft();$('workspace-hint').textContent='';updateMobileDraft()}
$('mobile-draw-finish').onclick=()=>charts[active]?.finishFreeDraw?.()
function beginDrawing(name){
  const mounted=charts[active]
  if(mounted.chart.observed&&!OBSERVED_DRAWINGS.has(name)){notice(uiText('该工具尚未接入事件图'),true);return}
  if(!mounted.chart.getDataList().length){notice(uiText('请先加载蜡烛数据再绘图'),true);return}
  if(candleProjection(mounted.spec)&&tradeDrawing(name)){notice(uiText('蜡烛投影不提供真实逐笔成交'),true);return}
  clearMobileReadout(mounted);showDrawingQuick(mounted,null);mounted.cancelFreeDraw?.();mounted.drawings.cancelDraft();$('workspace-hint').textContent=DRAWING_TOOLS[name]+' · '+drawingHint(name)
  if(freeDrawing(name)){beginFreeDrawing(mounted,name);return}
  if(['PE_VolumeProfile','PE_AnchoredProfile'].includes(name)){
   if(candleProjection(mounted.spec)){notice(uiText('成交量轮廓必须使用真实逐笔；蜡烛投影不可用'),true);return}
   const wrap=document.createElement('div'),n=document.createElement('input'),p=document.createElement('p');n.type='number';n.step='any';n.min='0';n.value=eventSettings(mounted.spec).width
   p.textContent=uiText('仅使用当前市场实际观察逐笔，选择起止两点；缺失历史不以蜡烛量填充，不保证完整覆盖。');wrap.append(uiText('价格分箱宽度 '),n,p)
   showDialog(DRAWING_TOOLS[name],wrap,()=>{const width=Number(n.value);if(!Number.isFinite(width)||width<=0||width>1e12){notice(uiText('分箱宽度无效'),true);return}if(charts[active]!==mounted)return;mounted.drawings.add({name,profileWidth:width});subscriptions()})
   return
  }
  if(name==='PE_AnchoredVWAP'){mounted.drawings.add({name});subscriptions();return}
  if(['simpleAnnotation','simpleTag'].includes(name)||textDrawing(name)){
    const field=document.createElement('input');field.type='text';field.maxLength=120;field.placeholder=uiText('文字（最多120字）');field.setAttribute('aria-label',uiText('文字标注'))
    const wrap=document.createElement('div'),caption=document.createElement('label'),color=document.createElement('input')
    color.type='color';color.value=palette().drawing;caption.append(uiText('文字颜色')+' ',color);wrap.append(field,caption)
    showDialog(DRAWING_TOOLS[name],wrap,()=>{if(charts[active]!==mounted)return;if(field.value.trim())mounted.drawings.add({name,label:field.value,color:color.value});else{$('workspace-hint').textContent='';updateMobileDraft()}})
    field.focus()
  }else mounted.drawings.add({name})
}
document.querySelectorAll('[data-draw]').forEach(button => {button.onclick=()=>beginDrawing(button.dataset.draw)})
const drawingGroups=new Map(),groupNames={trend:uiText('趋势和通道'),fib:uiText('斐波那契与江恩'),pattern:uiText('形态与周期'),measure:uiText('预测与成交量'),shape:uiText('几何形状'),annotation:uiText('标注')}
for(const [name,label] of Object.entries(DRAWING_TOOLS)){
 const group=drawingGroup(name)
 if(!group){$('draw-tool').add(new Option(label,name));continue}
 if(!drawingGroups.has(group)){const g=document.createElement('optgroup');g.label=groupNames[group];drawingGroups.set(group,g);$('draw-tool').append(g)}
 drawingGroups.get(group).append(new Option(label,name))
}
$('draw-tool').onchange=event=>{if(event.target.value)beginDrawing(event.target.value);event.target.value=''}
$('undo-draw').onclick=()=>{showDrawingQuick(charts[active],null);if(!charts[active].drawings.undo())notice(uiText('没有可撤销的绘图操作'))}
$('redo-draw').onclick=()=>{showDrawingQuick(charts[active],null);if(!charts[active].drawings.redo())notice(uiText('没有可重做的绘图操作'))}
function editDrawings(onlyId=null){
 const mounted=charts[active];mounted.drawings.flush()
 const wrap=document.createElement('div'),fields=[]
 for(const drawing of mounted.drawings.list().filter(d=>!onlyId||d.id===onlyId)){
   const section=document.createElement('fieldset'),legend=document.createElement('legend');legend.textContent=DRAWING_TOOLS[drawing.name];section.append(legend)
   const add=(name,node)=>{node.setAttribute('aria-label',name);const l=document.createElement('label');l.append(name+' ',node);section.append(l);return node}
   const check=(name,val)=>{const n=document.createElement('input');n.type='checkbox';n.checked=val;return add(name,n)}
   const select=(name,opts,val)=>{const n=document.createElement('select');for(const [v,t] of opts)n.add(new Option(t,v));n.value=val;return add(name,n)}
   const lock=check(uiText('锁定'),drawing.lock??false),visible=check(uiText('显示'),drawing.visible??true),remove=check(uiText('删除'),false)
   const mode=select(uiText('吸附'),[['normal',uiText('关闭')],['weak_magnet',uiText('弱吸附')],['strong_magnet',uiText('强吸附')]],drawing.mode??'normal')
   const color=document.createElement('input');color.type='color';color.value=drawing.color??palette().drawing;add(['simpleAnnotation','simpleTag'].includes(drawing.name)||textDrawing(drawing.name)?uiText('文字颜色'):uiText('线色'),color)
   const width=select(uiText('线宽'),[[1,'1'],[2,'2'],[3,'3'],[4,'4']],String(drawing.width??1))
   const lineType=select(uiText('线型'),[['solid',uiText('实线')],['dashed',uiText('虚线')]],drawing.lineType??'solid')
   let label
   if(['simpleAnnotation','simpleTag'].includes(drawing.name)||textDrawing(drawing.name)){label=document.createElement('input');label.type='text';label.maxLength=120;label.value=drawing.label??'';add(uiText('文字'),label)}
   let textSize,textAngle
   if(drawing.name==='simpleAnnotation'){
    textSize=document.createElement('input');textSize.type='number';textSize.min='8';textSize.max='96';textSize.step='1';textSize.value=drawing.fontSize??16;add(uiText('字号（像素）'),textSize)
    textAngle=document.createElement('input');textAngle.type='number';textAngle.min='-180';textAngle.max='180';textAngle.step='1';textAngle.value=drawing.rotation??0;add(uiText('文字角度（°）'),textAngle)
   }
   let profileWidth;if(['PE_VolumeProfile','PE_AnchoredProfile'].includes(drawing.name)){profileWidth=document.createElement('input');profileWidth.type='number';profileWidth.min='0.00000001';profileWidth.max='1000000000000';profileWidth.step='any';profileWidth.value=drawing.profileWidth??1;add(uiText('价格分箱宽度'),profileWidth)}
   const kind=drawingParameterKind(drawing.name),parameter=kind?document.createElement('input'):null
   if(parameter){parameter.type=kind==='ratios'?'text':'number';parameter.step='any';parameter.value=drawing.parameters?.[kind]??defaultDrawingParameter(drawing.name);add({ratios:uiText('比例（逗号分隔）'),sigma:uiText('标准差倍数'),valueArea:uiText('价值区间 %')}[kind],parameter)}
   const anchors=document.createElement('details'),summary=document.createElement('summary');summary.textContent=uiText('精确锚点');anchors.append(summary)
   const pointFields=drawing.points.map((point,i)=>{
    const row=document.createElement('div'),price=document.createElement('input');price.type='number';price.step='any';price.value=point.value;price.setAttribute('aria-label',uiText('锚点 ')+(i+1)+uiText(' 价格'))
    const at=document.createElement('input');at.type='number';at.step='1';at.value=point.timestamp;at.setAttribute('aria-label',uiText('锚点 ')+(i+1)+uiText(' UTC 毫秒'));at.disabled=!!mounted.chart.observed||(i>0&&['verticalRayLine','verticalSegment'].includes(drawing.name));price.disabled=i>0&&['horizontalRayLine','horizontalSegment'].includes(drawing.name)
    row.append((i+1)+'. ',at,price)
    if(document.body.classList.contains('mobile-workspace')&&!at.disabled&&point.timestamp>=0&&point.timestamp<=8640000000000000){
     const date=document.createElement('input');date.type='datetime-local';date.step='1';date.value=utc(point.timestamp).slice(0,19);date.setAttribute('aria-label',uiText('锚点 ')+(i+1)+uiText(' UTC 时间'));date.onchange=()=>{const ts=Date.parse(date.value+'Z');if(Number.isFinite(ts))at.value=String(ts)};at.oninput=()=>{const ts=Number(at.value);if(at.value&&Number.isSafeInteger(ts)&&ts>=0&&ts<=8640000000000000)date.value=utc(ts).slice(0,19)};row.insertBefore(date,at)
    }
    anchors.append(row);return {point,at,price}
   });section.append(anchors)
   fields.push({drawing,lock,visible,remove,mode,color,width,lineType,label,textSize,textAngle,profileWidth,kind,parameter,pointFields});wrap.append(section)
 }
 if(!fields.length)wrap.textContent=uiText('当前图、当前市场没有已完成的绘图。')
 showDialog(uiText('管理当前图绘图'),wrap,()=>{
   if(charts[active]!==mounted)return
   if(fields.some(f=>f.profileWidth&&!f.remove.checked&&!(Number(f.profileWidth.value)>0&&Number(f.profileWidth.value)<=1e12))){notice(uiText('价格分箱宽度无效'),true);return}
   for(const f of fields){
     if(f.remove.checked)continue
     if(f.textSize&&(!f.textSize.value||!Number.isInteger(Number(f.textSize.value))||Number(f.textSize.value)<8||Number(f.textSize.value)>96||!f.textAngle.value||!Number.isInteger(Number(f.textAngle.value))||Math.abs(Number(f.textAngle.value))>180)){notice(uiText('文字字号或角度无效'),true);return}
     if(f.parameter){const v=f.kind==='ratios'?f.parameter.value.split(',').map(x=>x.trim()===''?NaN:Number(x)):Number(f.parameter.value);f.parameters={[f.kind]:v};if(!validDrawingParameters(f.drawing.name,f.parameters)){notice(uiText('绘图参数无效'),true);return}}
     f.points=f.pointFields.map(({point,at,price})=>({...point,timestamp:Number(at.value),value:Number(price.value)}))
     if(f.pointFields.some(({at,price})=>at.value===''||price.value===''||!Number.isSafeInteger(Number(at.value))||Number(at.value)<0||!Number.isFinite(Number(price.value))||Number(price.value)<=0)){notice(uiText('绘图锚点无效'),true);return}
   }
   for(const f of fields){
     if(f.remove.checked)mounted.drawings.remove(f.drawing.id)
     else mounted.drawings.update(f.drawing.id,{lock:f.lock.checked,visible:f.visible.checked,mode:f.mode.value,...(f.drawing.color!==undefined||f.color.value!==palette().drawing?{color:f.color.value}:{}),width:Number(f.width.value),lineType:f.lineType.value,...(f.label?{label:f.label.value}:{}),...(f.textSize?{fontSize:Number(f.textSize.value),...(f.drawing.rotation!==undefined||Number(f.textAngle.value)!==0?{rotation:normalizeAngle(Number(f.textAngle.value))}:{})}:{}),...(f.profileWidth?{profileWidth:Number(f.profileWidth.value)}:{}),...(f.parameters?{parameters:f.parameters}:{}),points:f.points})
   }
 })
}
$('draw-manager').onclick=()=>editDrawings()
$('clearDraw').onclick = () => charts[active].drawings.clear()
$('resetView').onclick = () => {const m=charts[active];resetPanePrice(m);m.chart.scrollToRealTime()}
$('older-history').onclick=async()=>{
  const button=$('older-history');button.disabled=true
  try{const n=await loadOlder(active);notice(uiText('已补载 ')+n+uiText(' 根真实历史蜡烛（当前覆盖范围内）'))}
  catch(e){notice(e.message,true)}finally{button.disabled=isObserved(state.panes[active].chart)&&!candleProjection(state.panes[active].chart)}
}
$('jump-time').onclick=()=>{
  const mounted=charts[active],input=document.createElement('input');input.type='datetime-local'
  const last=mounted.chart.getDataList().at(-1)
  if(last)input.value=utc(last.timestamp).slice(0,16)
  showDialog(uiText('跳转时间（UTC，已加载行情）'),input,()=>{
    if(charts[active]!==mounted)return
    const time=Date.parse(input.value+'Z'),rows=mounted.chart.getDataList()
    const index=mounted.chart.observed?rows.findIndex(r=>r.timestamp>=time||(r.endTime!==undefined&&time>=r.timestamp&&time<=r.endTime)):containingIndex(rows,time,mounted.interval)
    if(index<0){notice(uiText('指定时间没有已加载的蜡烛；可先补载历史'),true);return}
    mounted.chart.scrollToDataIndex(index)
    notice(uiText('已定位 ')+utc(rows[index].timestamp))
  })
}
function replayFrame(m){
 if(!m.replay)return
 const r=m.replay;if(candleProjection(m.spec))m.chart.setCandles(r.trades.slice(0,r.index),{...r.coverage,replay:true});else m.chart.setTrades(r.trades.slice(0,r.index),{...r.coverage,replay:true})
 if(m===charts[active])updateReplayControls()
}
$('observed-replay').onclick=()=>{
 const m=charts[active];if(!m.chart.observed)return
 if(m.replay){stopReplay(m);m.replay=null;if(candleProjection(m.spec)){if(m.imported)m.chart.setCandles(m.imported.rows,m.imported.coverage);else showHistory(m,getFeed(state.panes[active])?.rows??[])}else if(m.imported)m.chart.setTrades(m.imported.trades,m.imported.coverage);else{m.tradeRevision=null;paintTradeFeed(state.panes[active].coin)}}
 else{
  const source=candleProjection(m.spec)?m.chart.candles:m.chart.trades
  if(!source?.length){notice(uiText('没有可回放源数据'),true);return}
  m.replay={trades:[...source],coverage:{...m.chart.coverage},index:1,timer:null};replayFrame(m)
 }
 updateReplayControls()
}
$('observed-step').onclick=()=>{
 const m=charts[active],r=m.replay;if(!r||r.index>=r.trades.length)return
 r.index++;replayFrame(m);if(r.index>=r.trades.length){stopReplay(m);updateReplayControls()}
}
$('observed-play').onclick=()=>{
 const m=charts[active],r=m.replay;if(!r)return
 if(r.timer){stopReplay(m);updateReplayControls();return}
 if(r.index>=r.trades.length)return
 r.timer=setInterval(()=>{r.index=Math.min(r.trades.length,r.index+1);replayFrame(m);if(r.index===r.trades.length){stopReplay(m);if(m===charts[active])updateReplayControls()}},1000/Number($('observed-speed').value))
 updateReplayControls()
}
$('observed-speed').onchange=()=>{const m=charts[active];if(m.replay?.timer){stopReplay(m);$('observed-play').click()}}
$('observed-evidence').onclick=()=>{
 const m=charts[active],r=m.chart.hovered()
 if(!r){notice(uiText('先移动十字线选择事件柱或价格分箱'));return}
 if(candleProjection(m.spec)){
  const pre=document.createElement('pre');pre.style.whiteSpace='pre-wrap';const ids=new Set(r.sourceRefs.map(x=>JSON.parse(x)[2]))
  // Candle reference is [candle, coin, timestamp, stage].
  pre.textContent=JSON.stringify({projection:true,algorithmVersion:r.algorithmVersion,sourceMode:r.sourceMode,result:r,sourceRows:(m.chart.candles??[]).filter(c=>ids.has(c.timestamp))},null,2)
  showDialog(uiText('蜡烛投影证据（非逐笔成交）'),pre,null);return
 }
 const refs=r.hoverBin?.sourceRefs??r.sourceRefs??r.levels?.flatMap(x=>x.sourceRefs)??[]
 const set=new Set(refs),trades=m.chart.trades.filter(t=>set.has(JSON.stringify([t.coin,t.time,t.tid])))
 const wrap=document.createElement('div'),pre=document.createElement('pre')
 pre.style.whiteSpace='pre-wrap';pre.textContent=JSON.stringify({id:r.id,algorithmVersion:r.algorithmVersion,coverage:m.chart.coverage,settings:eventSettings(m.spec),bin:r.hoverBin??null,referenceCount:refs.length,trades:trades.slice(0,200)},null,2)
 wrap.append(pre);if(trades.length>200)wrap.append(uiText('界面显示前200条；导出包含完整逐笔快照和选中结构。'))
 showDialog(uiText('逐笔证据（真实来源）'),wrap,null)
}
$('observed-export').onclick=async()=>{
 const m=charts[active],trades=m.chart.trades
 if(candleProjection(m.spec)){
  try{
   if(!m.chart.candles?.length)throw Error(uiText('没有可导出蜡烛'))
   const file=await candleProjectionSnapshot(m.chart.candles,{coin:state.panes[active].coin,interval:m.interval,spec:m.spec,capturedAt:m.chart.coverage.capturedAt,selected:m.chart.hovered(),revisionInfo:{revision:m.chart.coverage.revision??0,projectionAnchor:m.chart.segmentAnchor}})
   const url=URL.createObjectURL(new Blob([JSON.stringify(file,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='polyease-candle-projection-'+file.sha256.slice(0,16)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);notice(uiText('蜡烛投影快照 SHA-256 ')+file.sha256)
  }catch(e){notice(e.message,true)}return
 }
 if(!trades?.length){notice(uiText('没有可导出逐笔'),true);return}
 try{
  const selected=structuredClone(m.chart.hovered()),spec=structuredClone(m.spec),coverage=structuredClone(m.chart.coverage)
  const snapshot=await tradeSnapshot(trades,coverage,coverage.profileVersion),file=await evidenceSnapshot(snapshot,spec,m.interval,selected)
  const blob=new Blob([JSON.stringify(file,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a')
  a.href=url;a.download='polyease-observed-'+snapshot.sha256.slice(0,16)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
  notice(uiText('快照 SHA-256 ')+snapshot.sha256)
 }catch(e){notice(e.message,true)}
}
$('observed-segments').onclick=()=>{
 const m=charts[active],pane=state.panes[active],coin=pane.coin,projection=candleProjection(m.spec),items=projection?projectionArchives.get(projectionKey(pane))??[]:tradeArchives.get(coin)??[]
 if(!items.length){notice(uiText('当前没有已保留的历史断流段；可载入本地归档'));return}
 const select=document.createElement('select')
 for(const [i,a] of items.entries())select.add(new Option(projection?utc(a.rows[0].timestamp)+' – '+utc(a.rows.at(-1).timestamp)+uiText(' · 修订 ')+a.coverage.revision:utc(a.trades[0].time)+' – '+utc(a.trades.at(-1).time)+' · '+a.trades.length+uiText(' 笔'),String(i)))
 const wrap=document.createElement('div'),p=document.createElement('p');p.textContent=uiText('观察分段及修订独立计算，不把断流或容量滚动后的结构冒充连续历史。最多保留最近8段，本页刷新后需导入快照。');wrap.append(p,select)
 showDialog(uiText('历史观察段'),wrap,()=>{
  if(charts[active]!==m)return
  const a=items[Number(select.value)];if(!a)return;if(m.spec.type==='tick'&&isAggregateTradeCoverage(a.coverage)){notice('Aggregate history cannot provide individual trade-count tick bars',true);return}
  stopReplay(m);m.replay=null;m.imported=a;if(projection)m.chart.setCandles(a.rows,a.coverage);else m.chart.setTrades(a.trades,a.coverage);updateReplayControls();notice(uiText('已恢复独立历史观察段'))
 })
}
$('binance-aggregate-history').onclick=()=>{
 const m=charts[active],coin=state.panes[active].coin
 if(!isBinance(coin)||!m.chart.observed||candleProjection(m.spec))return
 if(m.spec.type==='tick'){notice('Aggregate history cannot provide individual trade-count tick bars',true);return}
 const wrap=document.createElement('div'),start=document.createElement('input'),end=document.createElement('input'),note=document.createElement('p')
 start.type=end.type='datetime-local';start.step=end.step='1'
 const initial=Date.now()-600000,fmt=t=>new Date(t).toISOString().slice(0,19)
 start.value=fmt(initial);end.value=fmt(initial+60000)
 note.textContent='UTC; at most one hour and 25,000 aggregate events. Historical aggTrade IDs are separate from live raw trade IDs. This freezes a separate observed segment; it does not prove complete tick history or individual trade counts.'
 wrap.append(note,'UTC start ',start,' UTC end ',end)
 showDialog('Binance public aggregate history',wrap,async()=>{
  try{
   const from=Date.parse(start.value+'Z'),to=Date.parse(end.value+'Z')
   const result=await binance.historicalAggregateTrades(coin,from,to)
   if(charts[active]!==m||state.panes[active].coin!==coin)return
   if(!result.trades.length)throw Error('No aggregate events returned for this interval')
   const trades=canonicalTrades(normalizeTrades(result.trades,coin).map(t=>({...t,receivedAt:Date.now()})))
   const coverage={source:result.source,segmentId:coin+':aggregate:'+from+':'+to,revision:0,start:from,end:to,aggregate:true,disconnect:true}
   stopReplay(m);m.replay=null;m.imported={trades,coverage};m.chart.setTrades(trades,coverage);updateReplayControls();describe(active)
   notice('Frozen Binance aggregate segment: '+trades.length+' aggregate events')
  }catch(e){notice(e.message,true)}
 })
}
$('observed-history-import').onclick=()=>$('observed-history-files').click()
$('observed-history-files').onchange=async e=>{
 const m=charts[active],coin=state.panes[active].coin,files=[...e.target.files];e.target.value=''
 if(!files.length)return
 try{
  if(files.length>256||files.reduce((n,f)=>n+f.size,0)>64*1024*1024)throw Error(uiText('一次最多256个文件、总计64 MiB'))
  const items=[]
  for(const f of files)items.push(await verifiedTradeSegment(await f.text(),coin))
  if(charts[active]!==m)return
  const n=await storeTradeHistory(items);notice(uiText('已验证 ')+items.length+uiText(' 段；新保存 ')+n+uiText(' 段（本浏览器，不上传）'))
 }catch(err){notice(err.message,true)}
}
$('observed-history').onclick=async()=>{
 const m=charts[active],coin=state.panes[active].coin
 try{
  const items=await listTradeHistory(coin);if(charts[active]!==m)return
  if(!items.length){notice(uiText('尚无本地历史归档，请先导入'));return}
  const select=document.createElement('select'),wrap=document.createElement('div'),p=document.createElement('p')
  const multi=PROFILE_TYPES.has(m.spec.type);select.multiple=multi;select.size=Math.min(items.length,10)
  for(const a of items)select.add(new Option(utc(a.start)+' – '+utc(a.end)+' · '+a.count+uiText(' 笔'),a.id))
  select.options[0].selected=true
  p.textContent=multi?uiText('可多选以合并去重的实际观察成交；明确报告分段缺口，不宣称连续历史。单次最多25000笔。'):uiText('非时间事件结构按独立观察段回放；不跨断流拼接。')
  wrap.append(p,select)
  showDialog(uiText('本地历史归档（已验证）'),wrap,async()=>{
   try{
    const selected=await Promise.all([...select.selectedOptions].map(o=>readTradeHistory(o.value)))
    if(charts[active]!==m||!selected.length)return
    const snapshot=selected[0].snapshot
    if(m.spec.type==='tick'&&isAggregateTradeCoverage(snapshot.coverage))throw Error('Aggregate history cannot provide individual trade-count tick bars')
    if(new Set(selected.map(x=>isAggregateTradeCoverage(x.snapshot.coverage))).size>1)throw Error('Cannot combine aggregate and raw trade ID namespaces')
    const a=selected.length===1?{...snapshot,coverage:{...snapshot.coverage,profileVersion:snapshot.profileVersion}}:combineObservedProfiles(selected)
    stopReplay(m);m.replay=null;m.imported=a;m.chart.setTrades(a.trades,a.coverage);updateReplayControls();notice(uiText('已载入 ')+selected.length+uiText(' 个已验证观察段'))
   }catch(e){notice(e.message,true)}
  })
 }catch(e){notice(e.message,true)}
}
$('observed-import').onclick=()=>{
 const m=charts[active]
 if(m.imported&&candleProjection(m.spec)){stopReplay(m);m.replay=null;m.imported=null;showHistory(m,getFeed(state.panes[active])?.rows??[]);updateReplayControls();return}
 if(m.imported){stopReplay(m);m.replay=null;m.imported=null;m.tradeRevision=null;paintTradeFeed(state.panes[active].coin);if(!tradeFeeds.has(state.panes[active].coin))m.chart.setTrades([],{});$('observed-import').textContent=uiText('载入快照');updateReplayControls();return}
 $('observed-file').click()
}
$('observed-file').onchange=async event=>{
 const file=event.target.files[0],m=charts[active],coin=state.panes[active].coin;event.target.value=''
 if(!file||file.size>40e6){notice(uiText('快照文件无效或超过40MB'),true);return}
 try{
  const raw=JSON.parse(await file.text());let snapshot
  if(candleProjection(m.spec)){
   if(raw.schema!=='charts.candle_projection.v1'||raw.coin!==coin||raw.interval!==m.interval||JSON.stringify(raw.spec)!==JSON.stringify(m.spec)||!Array.isArray(raw.rows)||raw.rows.length>5000||!Number.isSafeInteger(raw.capturedAt))throw Error(uiText('蜡烛投影快照与当前配置不匹配'))
   const check=await candleProjectionSnapshot(raw.rows,raw)
   if(check.sha256!==raw.sha256)throw Error(uiText('蜡烛投影快照哈希不匹配'))
   const result=candleEventBars(raw.rows,{...eventSettings(m.spec),mode:m.spec.type,coin,interval:m.interval,now:raw.capturedAt})
   if(raw.selected&&!result.some(r=>JSON.stringify(r)===JSON.stringify(raw.selected)))throw Error(uiText('投影复算不匹配'))
   if(charts[active]!==m)return
   stopReplay(m);m.replay=null;m.imported={rows:raw.rows,coverage:{coin,capturedAt:raw.capturedAt,sha256:raw.sha256,...raw.revisionInfo}};m.chart.setCandles(raw.rows,m.imported.coverage);updateReplayControls();notice(uiText('已恢复验证蜡烛投影'));return
  }
  if(raw.schema==='charts.candle_projection.v1')throw Error(uiText('请先切换到对应蜡烛投影配置'))
  if(raw.payload_json){const a=await loadArchive(raw);if(a.payload.coin!==coin)throw Error(uiText('归档市场不匹配'));snapshot=await tradeSnapshot(a.payload.records.filter(r=>r.kind==='trade').map(r=>({...r.data,receivedAt:r.received})),{source:'validated local observed archive',archiveHash:a.hash,segmentId:a.hash,start:a.payload.start_ms,end:a.payload.end_ms})}
  else {snapshot=await tradeSnapshot(raw.trades,raw.coverage,raw.profileVersion);if(raw.schema!==snapshot.schema||raw.sha256!==snapshot.sha256)throw Error(uiText('快照哈希不匹配'));if(await verifySnapshotEvidence(raw,snapshot)){if(!validChartSpec(raw.spec)||!isObserved(raw.spec))throw Error(uiText('快照图表配置无效'));verifyObservedSelection(snapshot.trades,raw.spec,raw.interval,raw.selected)}}
  if(m.spec.type==='tick'&&isAggregateTradeCoverage(snapshot.coverage))throw Error('Aggregate history cannot provide individual trade-count tick bars')
  if(snapshot.trades.length>25000||snapshot.trades.some(t=>t.coin!==coin))throw Error(uiText('快照市场或数量不匹配'))
  if(charts[active]!==m)return
  stopReplay(m);m.replay=null;m.imported={...snapshot,coverage:{...snapshot.coverage,profileVersion:snapshot.profileVersion,sha256:snapshot.sha256}};m.chart.setTrades(snapshot.trades,m.imported.coverage);$('observed-import').textContent=uiText('退出快照');updateReplayControls();notice(uiText('已载入验证快照 ')+snapshot.sha256)
 }catch(e){notice(e.message,true)}
}
$('add').onclick=()=>openMarketSearch({watch:true})
$('import').onclick = () => $('file').click()
$('file').onchange = async event => {
  const file = event.target.files[0]
  event.target.value = ''
  if (!file) return
  if (file.size > 256_000) {
    notice(uiText('导入文件上限为 256 KB'), true)
    return
  }
  let raw
  try { raw = await file.text() } catch {
    notice(uiText('无法读取标的文件'), true)
    return
  }
  const tokens = [...new Set(raw.split(/[,;\s]+/).map(token => token.replace(/^"|"$/g, '')).filter(Boolean))]
  if (tokens.length > 300) {
    notice(uiText('每次最多导入 300 个标的'), true)
    return
  }
  const wrap = document.createElement('div')
  const fields = tokens.map(token => {
    const label = document.createElement('label')
    label.textContent = token
    const select = document.createElement('select')
    const candidates = importCandidates(token, known, catalogEntries())
    select.add(new Option(candidates.length ? uiText('跳过 · 请选择映射') : uiText('跳过 · 无可用市场'), ''))
    for (const candidate of candidates) {
      const prefix = candidate.match === 'alias' ? uiText('近似映射 · ') : ''
      select.add(new Option(prefix + marketDisplay(candidate.coin)+' · '+typeLabel(candidate.coin)+' · '+market(candidate.coin).id, candidate.coin))
    }
    label.append(select)
    wrap.append(label)
    return select
  })
  showDialog(uiText('确认每项导入市场'), wrap, () => {
    state.watch = [...new Set([...state.watch, ...fields.map(select => select.value).filter(Boolean)])]
    persist()
    watchRender()
  })
}
// Chart time zone (TradingView-style). Candles stay on exchange UTC boundaries; only the
// axis, legend and clock are shown in the chosen zone.
// Declared with var/functions: charts can be created before this point of module evaluation.
var TIMEZONES=['UTC','local','America/New_York','America/Chicago','America/Los_Angeles','Europe/London','Europe/Berlin','Asia/Shanghai','Asia/Hong_Kong','Asia/Singapore','Asia/Tokyo','Asia/Seoul','Australia/Sydney']
var chartZonePref
function browserZone(){try{return Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC'}catch{return 'UTC'}}
function chartTimezone(){
 if(chartZonePref===undefined)try{const v=localStorage.getItem('charts.timezone');chartZonePref=['UTC','local','America/New_York','America/Chicago','America/Los_Angeles','Europe/London','Europe/Berlin','Asia/Shanghai','Asia/Hong_Kong','Asia/Singapore','Asia/Tokyo','Asia/Seoul','Australia/Sydney'].includes(v)?v:'UTC'}catch{chartZonePref='UTC'}
 return chartZonePref==='local'?browserZone():chartZonePref
}
// "2026-12-10 16:00" in the chart's time zone (mobile data window, readouts).
function zonedTime(ts){try{const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:chartTimezone(),year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date(ts)).map(x=>[x.type,x.value]));return p.year+'-'+p.month+'-'+p.day+' '+p.hour+':'+p.minute}catch{return utc(ts).slice(0,16).replace('T',' ')}}
// Zone names come from the browser's own localized time-zone names (e.g. ja "日本時間"), never raw city IDs.
function zoneName(zone){try{return new Intl.DateTimeFormat(siteLocale,{timeZone:zone,timeZoneName:'longGeneric'}).formatToParts(0).find(p=>p.type==='timeZoneName')?.value||zone.split('/').at(-1).replace(/_/g,' ')}catch{return zone.split('/').at(-1).replace(/_/g,' ')}}
function zoneLabel(zone){if(zone==='UTC')return 'UTC';if(zone==='local')return uiText('本地时间')+' ('+zoneName(browserZone())+')';return zoneName(zone)}
function paintClock(){
 const zone=chartTimezone()
 let text
 try{text=new Intl.DateTimeFormat('en-GB',{timeZone:zone,hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23',timeZoneName:'short'}).format(new Date())}catch{text=utc(Date.now()).slice(11,19)+' UTC'}
 setText($('clock'),text)
}
{const select=$('timezone-select');chartTimezone();for(const z of TIMEZONES)select.add(new Option(zoneLabel(z),z));select.value=chartZonePref
 select.onchange=()=>{chartZonePref=TIMEZONES.includes(select.value)?select.value:'UTC';try{localStorage.setItem('charts.timezone',chartZonePref)}catch{};for(const m of charts)try{m.chart.setTimezone?.(chartTimezone())}catch{};paintClock()}
 paintClock()}
setInterval(() => {
  if(pageSleeping())return
  paintClock()
  if(connected)void loadFinancialCatalog();
  if(connected&&catalogState.at&&(Date.now()-catalogState.at>=(catalogState.loaded?300000:30000)||mobileWorkspace()&&Date.now()-catalogState.at>=30000&&catalogRefresh.expired()))void loadMarketCatalog()
  if(connected&&Math.floor(Date.now()/1000)%30===0)void refreshBinanceStats()
  charts.forEach((_, i) => describe(i))
  if(connected&&socket?.readyState===1&&(Date.now()-wsLastMessage>65000||Date.now()-(wsLastData||wsOpenedAt)>45000))socket.close()
}, 1_000)
setInterval(() => {
  if (socket?.readyState === 1) socket.send(JSON.stringify({ method: 'ping' }))
}, 30_000)
let degradedPoll=false
const readDegradedMids=createDegradedMidsReader()
setInterval(async()=>{
 if(!connected||degradedPoll||socket?.readyState===1&&Date.now()-(wsLastData||wsOpenedAt)<15000)return
 degradedPoll=true
 const generation=connection
 try{
  refresh(true,degradedRecoveryPanes(charts.length,active,degradedTick++),true)
  const displayed=displayedWorkspacePanes(state.panes,state.layout),coins=[...new Set([...state.watch,...displayed.map(p=>p.coin)])]
  const dexes=[...new Set(['',...coins.map(marketDex)].filter(x=>x!==null&&x!==undefined))]
  const current=()=>connected&&connection===generation&&!(socket?.readyState===1&&Date.now()-(wsLastData||wsOpenedAt)<15000)&&!pageSleeping()
  const required=coins.filter(coin=>!isBinance(coin)&&!isFinancial(coin)&&marketCatalog.has(coin))
  await readDegradedMids(dexes,{current,required,load:dex=>api({type:'allMids',...(dex?{dex}:{})}),apply:mids=>{
    const receivedAt=mids.sourceObservedAt??Date.now()
    for(const [coin,raw] of Object.entries(mids)){
     const value=Number(raw),prior=quotes.get(coin)
     if(known.has(coin)&&Number.isFinite(value)&&value>0&&(!prior||prior.receivedAt<=receivedAt))quotes.set(coin,{value,receivedAt,direction:'flat',stream:null})
    }
    refreshWatchQuotes()
  }})
 }finally{degradedPoll=false}
},15000)
addEventListener('pagehide', flushDrawings)
addEventListener('pageshow', event => {
 if(!positionResearch&&event.persisted&&localStorage.getItem(workspaceKey)!==JSON.stringify(state))location.reload()
})


function openPriceAlert(i=active,price=null){
 const pane=state.panes[i];if(!pane||isBinance(pane.coin)||pane.customMinutes)return
 const params=new URLSearchParams({market:pane.coin,period:pane.period,template:isFinancial(pane.coin)?'financial':'price'})
 if(Number.isFinite(price)&&price>0)params.set('price',String(Number(price.toPrecision(10))))
 location.href='/v3/#'+params
}
// A finished or selected drawing keeps KLineChart's click state, which pins its
// anchor labels on the time/price axes. Clear it once the user works elsewhere.
function defaultSubplotHeight(){const h=window.innerHeight;return mobileWorkspace()?(h<600?44:60):state.layout>=3?56:h<800?72:undefined}
// The drawing KLineChart currently shows as clicked/selected, if it is an unlocked user drawing.
// The toolbar search label is clipped on both sides when the toolbar squeezes the button;
// show only the icon then (the label stays in aria-label and the tooltip).
function fitQuickSearch(){const q=$('quick-search');if(!q||!q.closest('.chart-toolbar'))return;q.classList.remove('qs-icon-only');if(q.scrollWidth>q.clientWidth+1)q.classList.add('qs-icon-only')}
addEventListener('resize',fitQuickSearch);requestAnimationFrame(fitQuickSearch);setTimeout(fitQuickSearch,2500)
function selectedDrawingId(m){
 const info=m?.chart?.getChartStore?.()?.getOverlayStore?.()?.getClickInstanceInfo?.(),overlay=info?.instance
 if(!overlay?.id||overlay.isDrawing?.())return null
 const drawing=m.drawings?.list().find(d=>d.id===overlay.id)
 return drawing&&!drawing.lock?drawing.id:null
}
function clearDrawingSelection(chart){
 const store=chart?.getChartStore?.()?.getOverlayStore?.(),info=store?.getClickInstanceInfo?.()
 if(!info?.instance||info.instance.isDrawing?.())return
 store.setClickInstanceInfo({paneId:info.paneId,instance:null,figureType:0,figureKey:'',figureIndex:-1,attrsIndex:-1})
}
document.addEventListener('pointerdown',e=>{for(const m of charts){const dom=m?.chart?.getDom?.();if(!dom||m.chart.observed||dom.contains(e.target))continue;clearDrawingSelection(m.chart)}},true)
function contextAlertPrice(m,point){
 if(!m||m.chart.observed||!point)return null
 const plot=m.chart.getDom('candle_pane','main'),r=plot?.getBoundingClientRect()
 if(!r||point.x<r.left||point.x>r.right||point.y<r.top||point.y>r.bottom)return null
 const result=m.chart.convertFromPixel({x:point.x-r.left,y:point.y-r.top},{paneId:'candle_pane'}),price=result?.value
 if(!(Number.isFinite(price)&&price>0))return null
 // Snap to the chart's displayed price precision (tick-sized), not raw pixel math (59.964754).
 const tick=Number(marketEntry(state.panes[charts.indexOf(m)]?.coin)?.tickSize)
 if(tick>0){const d=Math.max(0,Math.ceil(-Math.log10(tick)-1e-9));return Number((Math.round(price/tick)*tick).toFixed(Math.min(12,d)))}
 const places=m.chart.getPriceVolumePrecision?.()?.price
 return Number.isInteger(places)?Number(price.toFixed(Math.max(0,Math.min(12,places)))):Number(price.toPrecision(6))
}
$('desktop-alerts').onclick=()=>openChartAlertHub()
workspaceUX=initWorkspaceUX({openIndicators:openIndicatorCenter,connectMarket:ensureMarketConnection,getMarkets:catalogEntries,loadMarkets:loadMarketCatalog,openMarket:changeCoin,getActiveCoin:()=>state.panes[active]?.coin,hasData:()=>!!charts[active]?.chart.getDataList().length,isConnected:()=>connected,activatePane:selectPane,contextActions:(i,id,open,point)=>{
 const m=charts[i],d=id&&m?.drawings.list().find(x=>x.id===id),alertPrice=contextAlertPrice(m,point)
 const action=(label,run,disabled=false,danger=false)=>({label:uiText(label),run,disabled,danger})
 const control=(id,label)=>action(label??$(id).textContent,()=>$(id).click(),$(id).disabled)
 const drawing=name=>action(DRAWING_TOOLS[name],()=>beginDrawing(name),!m.chart.getDataList().length||[...$('draw-tool').options].find(o=>o.value===name)?.disabled)
 if(d)return {title:DRAWING_TOOLS[d.name],items:[action('创建 V3 提醒',()=>{const p=state.panes[i];try{drawingOperand(d,p.period);const view=freezeChartView({coin:p.coin,period:p.period,drawings:m.drawings.list()},[p.coin]);location.href='/v3/#drawing='+encodeURIComponent(JSON.stringify({coin:p.coin,period:p.period,drawing:d,view}))}catch(e){notice(e.message,true)}},!['horizontalStraightLine','straightLine','rayLine','segment','horizontalRayLine','horizontalSegment'].includes(d.name)||!!state.panes[i].customMinutes),action('编辑绘图',()=>editDrawings(d.id)),action(d.lock?'解除锁定':'锁定',()=>m.drawings.update(d.id,{lock:!d.lock})),action('隐藏绘图',()=>m.drawings.update(d.id,{visible:false})),action('绘图管理',()=>editDrawings()),{separator:true},action('删除绘图',()=>m.drawings.remove(d.id),false,true),control('undo-draw','撤销绘图')]}
 return {title:state.panes[i].coin+' · '+periodLabel(state.panes[i]),items:[...(!isBinance(state.panes[i].coin)&&!isFinancial(state.panes[i].coin)&&!state.panes[i].customMinutes?[{label:uiText('创建价格提醒')+(alertPrice===null?'':' · '+alertPrice.toLocaleString('en',{maximumFractionDigits:12})),run:()=>openPriceAlert(i,alertPrice??getFeed(state.panes[i])?.rows.at(-1)?.close)}]:[]),control('symbol-search','选择市场'),action('周期',()=>{
   const field=document.createElement('select')
   for(const p of panePeriods(state.panes[i]))field.add(new Option(p,p))
   if(!isFinancial(state.panes[i].coin))field.add(new Option(uiText('自定义周期'),'custom'));field.value=state.panes[i].customMinutes?'custom':state.panes[i].period
   showDialog(uiText('周期'),field,()=>{if(field.value==='custom')$('custom-period').click();else changePeriod(field.value)})
 }),action('当前图独立设置',()=>setPaneGroup(i,'none'),state.layout===1||state.panes[i].syncGroup==='none'),action(focusedPane===i?'恢复多图':'聚焦此图',()=>toggleFocus(i),state.layout===1),action('交换图表位置',()=>{const field=document.createElement('select');for(const n of state.layoutGeometry?.order??Array.from({length:state.layout},(_,j)=>j))if(n!==i)field.add(new Option((n+1)+' · '+state.panes[n].coin+' · '+periodLabel(state.panes[n]),String(n)));showDialog(uiText('交换图表位置'),field,()=>{if(field.value!=='')movePane(i,Number(field.value))})},state.layout===1||focusedPane!==null),action('设为主图',()=>makePrimary(i),state.layout===1||focusedPane!==null||i===(state.layoutGeometry?.order?.[0]??0)),{...action('分享',()=>shareChart(i),!m.chart.getDataList().length),share:true},control('resetView','回到最新'),...(!m.chart.observed?[action('自动适应',()=>resetPanePrice(m)),...(document.body.classList.contains('mobile-workspace')?[action('数据窗口',()=>openMobileChartData(m),!m.chart.getDataList().length)]:[])]:[]),action('全部回到最新',()=>$('latest-all').click(),state.layout===1),control('chart-settings'),action('图表类型',()=>open('chart')),action('添加指标',()=>openIndicatorCenter(),$('indicator').disabled),control('settings','管理指标'),control('compare-market','比较市场'),{separator:true},drawing('horizontalStraightLine'),drawing('segment'),drawing('PE_PriceRange'),drawing('simpleAnnotation'),action('全部绘图工具',()=>open('drawing')),control('draw-manager'),{separator:true},control('jump-time'),control('older-history'),control('chart-fullscreen'),control('undo-draw','撤销绘图')]}
}})
function initMobileWorkspace(){
 const footerGuide=document.querySelector('[data-ux-footer-guide]');if(footerGuide)footerGuide.textContent=uiText('产品与使用指南')
 const rootNav=document.querySelector('body>nav.toolbar');rootNav.classList.add('site-primary-nav');document.body.classList.add('site-workflow');const researchMenu=rootNav.querySelector('.nav-menu'),researchLinks=researchMenu.querySelector('.menu-content')
 const oldLinks=[...researchLinks.querySelectorAll('a')],byHref=href=>oldLinks.find(a=>a.getAttribute('href')===href)
 const menuGroup=(parent,label,items)=>{const section=document.createElement('div');section.className='ia-menu-group';const title=document.createElement('strong');title.textContent=uiText(label);section.append(title,...items.filter(Boolean));parent.append(section);return section}
 const menuLink=(href,label)=>{const a=document.createElement('a');a.href=href;a.textContent=uiText(label);return a}
 const migration=$('tv-migration-nav'),strategy=document.createElement('details');strategy.className='nav-menu ux-menu ia-strategy';strategy.id='ia-strategy-menu';const summary=document.createElement('summary');summary.textContent=uiText('策略工具')+' ⌄';const strategyLinks=document.createElement('div');strategyLinks.className='menu-content';strategy.append(summary,strategyLinks)
 researchMenu.querySelector('summary').textContent=uiText('市场研究')+' ⌄'
 researchLinks.replaceChildren()
 menuGroup(researchLinks,'市场研究',['/v3/','/pro/','/macro/','/fundamentals/','/ai/'].map(byHref));byHref('/v3/').textContent=uiText('智能扫描')
 menuGroup(researchLinks,'数据与连接',['/markets/','/traditional/'].map(byHref));byHref('/traditional/').textContent=uiText('美股、外汇与黄金');byHref('/markets/').textContent=uiText('导入多市场历史行情')
 const originalResearch=$('tab-research'),originalReplay=$('tab-replay');originalResearch.textContent=uiText('历史研究')
 menuGroup(strategyLinks,'策略工具',[originalResearch,originalReplay,byHref('/portfolio/'),menuLink('/pine/','Pine 脚本实验室'),migration])
 rootNav.insertBefore(strategy,researchMenu.nextSibling);strategy.addEventListener('click',e=>{if(e.target.closest('button,a')){strategy.open=false;$('mobile-tools-sheet').hidden=true;$('mobile-tools-scrim').hidden=true;$('mobile-more').setAttribute('aria-expanded','false')}})
 const helpMenu=document.createElement('details');helpMenu.className='nav-menu ux-menu ia-support';const hs=document.createElement('summary');hs.textContent=uiText('帮助与支持')+' ⌄';const hc=document.createElement('div');hc.className='menu-content';helpMenu.append(hs,hc)
 menuGroup(hc,'帮助与支持',[menuLink('/'+siteLocale+'/help/','帮助中心'),byHref('/data/'),menuLink('/source/','软件许可'),menuLink('/'+siteLocale+'/','使用指南'),...oldLinks.filter(a=>a.href.includes('x.com/'))]);rootNav.append(helpMenu);hc.append(document.querySelector('.charts-trade-link'))
 // Keep every original destination, including external handoff, available.
 for(const a of oldLinks)if(!a.isConnected&&!['/alerts/','/zh-Hans/','/en/','/zh-Hant/'].includes(a.getAttribute('href')))hc.append(a)

 const sheet=$('mobile-tools-sheet'),body=$('mobile-tools-body'),dock=$('mobile-dock'),scrim=$('mobile-tools-scrim')
 const more=document.createElement('button');more.id='mobile-chart-more';more.type='button';more.className='mobile-only';more.setAttribute('aria-label',uiText('图表工具'));more.title=uiText('图表工具');setActionIcon(more,'more');document.querySelector('.chart-toolbar').append(more)
 $('mobile-more').setAttribute('aria-haspopup','dialog');$('mobile-more').onclick=()=>openSiteMore({navigate:url=>{if(url==='/?nav=research'||url==='/?nav=replay'){$(url.endsWith('research')?'tab-research':'tab-replay').click();return true}if(url==='/?nav=alerts'){$('mobile-alerts').click();return true}return false}})

 const multiNav=$('mobile-multi-nav'),multiAnchor=document.createComment('mobile multi navigation position');multiNav.before(multiAnchor)
 const mobileNav=$('mobile-workspace-nav'),workspaceNav=document.querySelector('body>nav.toolbar')
 const mq=matchMedia('(max-width: 760px), (max-width: 900px) and (pointer: coarse), (max-height: 500px) and (pointer: coarse)'),landscape=matchMedia('(orientation: landscape)')
 const moves=[
  [document.querySelector('.chart-type-tools'),body],[document.querySelector('.indicator-tools'),body],
  [$('save'),body],[$('chart-fullscreen'),body],[$('layout-designer'),body],[document.querySelector('.chart-secondary'),body],
  [$('market-connection'),body],[$('color-tone'),body],[$('color-palette'),body],[document.querySelector('.nav-menu'),body],
  [$('undo-draw'),body],[$('redo-draw'),body],[$('clearDraw'),body],[$('mobile-watch'),dock],[$('mobile-alerts'),document.querySelector('body>header')],[$('quick-search'),document.querySelector('.chart-toolbar')],[strategy,body],[helpMenu,body],[$('personal-trades-status'),body],[$('pm-related'),body],[$('layout-view-control'),$('mobile-multi-nav')],[$('focus-restore'),$('mobile-layout-controls')],[workspaceNav,mobileNav.querySelector('.menu-content')]
 ].map(([el,target])=>{const anchor=document.createComment('desktop position');el.before(anchor);return {el,target,anchor}})
 const updateMobileNav=()=>{const selected=document.querySelector('#tab-chart[aria-selected=true],#tab-research[aria-selected=true],#tab-replay[aria-selected=true]');if(selected){$('mobile-workspace-label').textContent=selected.textContent;mobileNav.querySelector('summary').setAttribute('aria-label',uiText('工作区')+' · '+selected.textContent)}}
 for(const tab of [$('tab-chart'),$('tab-research'),$('tab-replay')])new MutationObserver(updateMobileNav).observe(tab,{attributes:true,attributeFilter:['aria-selected']})
 workspaceNav.addEventListener('click',e=>{if(e.target.closest('[role=tab],a'))mobileNav.open=false})
 document.addEventListener('pointerdown',e=>{if(mobileNav.open&&!mobileNav.contains(e.target))mobileNav.open=false})
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&mobileNav.open){mobileNav.open=false;mobileNav.querySelector('summary').focus()}})
 const close=()=>{sheet.hidden=true;scrim.hidden=true;more.setAttribute('aria-expanded','false');for(const d of sheet.querySelectorAll('details[open]'))d.open=false}
 const open=()=>{sheet.hidden=false;scrim.hidden=false;more.setAttribute('aria-expanded','true');$('mobile-tools-close').focus()}
 more.onclick=()=>{document.getElementById('account-hub')?.close();sheet.hidden?open():close()}
 $('mobile-tools-close').onclick=()=>{close();more.focus()};scrim.onclick=()=>{close();more.focus()}
 $('mobile-chart-picker').onclick=()=>{close();workspaceUX.open('chart')}
 $('mobile-drawing-picker').onclick=()=>{close();workspaceUX.open('drawing')}
 $('mobile-draw').onclick=()=>workspaceUX.open('drawing')
 $('mobile-indicators').onclick=()=>openIndicatorCenter();$('mobile-indicators').title=uiText('添加指标')
 setActionIcon($('mobile-alerts'),'alert');$('mobile-alerts').setAttribute('aria-label',uiText('提醒'));$('mobile-alerts').title=uiText('提醒')
 const allMarkets=document.createElement('button');allMarkets.id='ia-all-markets';allMarkets.type='button';allMarkets.textContent=uiText('全部市场');allMarkets.onclick=()=>{setMobileSidebar(null,{focus:false});$('symbol-search').click()};$('mobile-sidebar-watch').before(allMarkets);const marketSearch=document.createElement('button');marketSearch.id='ia-market-search';marketSearch.type='button';marketSearch.textContent='⌕ '+uiText('搜索');marketSearch.setAttribute('aria-label',uiText('搜索'));marketSearch.onclick=allMarkets.onclick;$('mobile-sidebar-head').after(marketSearch);const mapEntry=document.createElement('button');mapEntry.id='ia-market-map';mapEntry.type='button';mapEntry.textContent=uiText('地图');mapEntry.setAttribute('aria-label',uiText('市场地图'));mapEntry.onclick=()=>location.assign('/market-map/');$('mobile-sidebar-watch').after(mapEntry)
 $('mobile-indicator-picker').onclick=()=>{close();openIndicatorCenter()}
 const chartAlert=document.createElement('button');chartAlert.type='button';chartAlert.id='mobile-chart-alert';chartAlert.textContent=uiText('提醒');chartAlert.onclick=()=>{close();openChartAlertHub()};$('mobile-chart-picker').after(chartAlert)
 body.addEventListener('click',e=>{const destination=e.target.closest('[data-mobile-destination]')?.dataset.mobileDestination;if(destination){close();if(destination==='pine')$('pine-workspace').click();if(destination==='replay')$('tab-replay').click();if(destination==='settings')$('chart-settings').click();return}if(e.target.closest('button,a')&&!e.target.closest('.mobile-chart-actions'))close()})
 document.addEventListener('keydown',e=>{if(topModal())return;if(e.key==='Escape'&&!sheet.hidden){close();more.focus()}else if(e.key==='Escape'&&mobileWorkspace()&&$('watch-sidebar').classList.contains('mobile-open')&&!$('dialog').open&&!$('ux-picker').open){setMobileSidebar(null)}else if(e.key==='Escape'&&mobileWorkspace()&&focusedPane!==null&&!$('dialog').open&&!$('ux-picker').open)toggleFocus(focusedPane);else if(e.key==='Escape'&&document.body.classList.contains('chart-immersive'))setImmersive(false)})
 const watch=document.querySelector('.watch')
 watch.addEventListener('click',e=>{if(e.target.closest('.position-watch-name')&&mobileWorkspace()){setMobileSidebar(null,{focus:false})}})
 const header=document.querySelector('body>header'),nav=document.querySelector('body>nav.toolbar'),primary=document.querySelector('.chart-toolbar'),secondary=document.querySelector('.chart-secondary'),extra=$('desktop-extra-tools'),desktopTools=$('desktop-more-tools'),appearance=$('desktop-appearance'),navMenu=document.querySelector('.nav-menu')
 // Move the original controls, never clone them. Restore desktop moves before
 // mobile relocation so existing touch interactions and keyboard IDs stay intact.
 const desktopMoves=[
  [desktopTools,primary],[secondary,desktopTools.querySelector('.menu-content')],
  [$('market-connection'),extra],[$('color-tone'),appearance.querySelector('.menu-content')],[$('color-palette'),appearance.querySelector('.menu-content')],
  [$('pine-workspace'),document.querySelector('.indicator-tools')],
  [$('indicator').closest('label'),extra],[$('draw-tool').closest('label'),extra],
  [$('draw-manager'),extra],[$('settings'),extra],[$('chart-settings'),extra],
  [$('layout-designer'),extra],[$('save'),extra],[$('custom-period'),extra],[$('chart-visual-picker'),extra],[$('chart-fullscreen'),extra],
  [$('workspace-hint'),$('view-chart')],[$('focus-restore'),document.querySelector('.layout-tools')],
  [$('account-hub-open'),nav],[$('quick-search'),primary],[$('status'),primary],[$('mobile-alerts'),header], [document.querySelector('.charts-trade-link'),hc]
 ].map(([el,target])=>{const anchor=document.createComment('compact desktop original');el.before(anchor);return {el,target,anchor}})
 const restoreDesktop=()=>{pinned.hidden=true;desktopTools.open=false;appearance.open=false;header.append(appearance);for(const {el,anchor} of [...desktopMoves].reverse())anchor.after(el);desktopTools.hidden=appearance.hidden=true}
 const moveById=new Map(desktopMoves.map(m=>[m.el.id,m]))
 const fits=el=>el.scrollWidth<=el.clientWidth+1
 const direct=id=>{const m=moveById.get(id);if(!m)return;if(id==='pine-workspace')document.querySelector('.indicator-tools').append(m.el);else m.anchor.after(m.el)}
 const overflow=id=>{const m=moveById.get(id);if(m)extra.append(m.el)}
 const optional=['save','layout-designer','chart-settings','custom-period','settings']
 const pinned=document.createElement('div');pinned.className='desktop-ux-pinned';pinned.hidden=true;primary.after(pinned)
 const pinLabel=document.createElement('label'),pin=document.createElement('input');pin.type='checkbox';pinLabel.className='desktop-ux-pin-label';pinLabel.append(pin,pineText('固定脚本与布局工具','固定腳本與版面工具','Pin script and layout tools'));extra.prepend(pinLabel)
 try{pin.checked=localStorage.getItem('charts.ux.desktop.pin')==='1'}catch{}
 const pinnedIds=['pine-workspace','layout-designer','save']
 pin.onchange=()=>{try{localStorage.setItem('charts.ux.desktop.pin',pin.checked?'1':'0')}catch{};fitDesktop()}

 const fitDesktop=()=>{
  if(mq.matches||!document.body.classList.contains('desktop-compact'))return
  // Refit only optional controls; the market, intervals, chart type, indicator
  // center, layout count and overflow remain permanently available.
  pinned.hidden=!pin.checked
  for(const id of pinnedIds)overflow(id)
  for(const id of optional)overflow(id)
  primary.append(appearance);if(!fits(primary))extra.append(appearance)
  direct('chart-fullscreen');direct('pine-workspace')
  for(const id of ['chart-fullscreen','pine-workspace'])if(!fits(primary))overflow(id)
  for(const id of optional){direct(id);if(!fits(primary))overflow(id)}
  if(pin.checked)for(const id of pinnedIds){const m=moveById.get(id);if(m)pinned.append(m.el)}
  // The primary navigation never moves between rows.
 }
 const applyDesktop=()=>{
  desktopTools.hidden=appearance.hidden=false
  for(const {el,target} of desktopMoves){
   if(el===nav)continue
   if(el===$('chart-visual-picker')&&!CSS.supports('appearance','base-select'))continue
   if(el===$('workspace-hint'))primary.after(el)
   else target.append(el)
  }
  $('wallet-research-nav').after($('account-hub-open'));header.querySelector('.brand').after(nav);primary.append(appearance);header.classList.add('site-unified-header')
  for(const el of [$('mobile-alerts'),document.querySelector('.locale-selector'),$('theme'),$('connect')])if(el)header.append(el)
  fitDesktop()
 }
 let resizeFrame=0
 const refit=()=>{cancelAnimationFrame(resizeFrame);resizeFrame=requestAnimationFrame(()=>{if(!mq.matches&&!desktopTools.open)fitDesktop()})}
 addEventListener('resize',refit)
 desktopTools.addEventListener('toggle',()=>{if(!desktopTools.open)refit()})
 new MutationObserver(refit).observe($('focus-restore'),{attributes:true,attributeFilter:['disabled']})
 for(const menu of [desktopTools,appearance]){
  document.addEventListener('pointerdown',e=>{if(menu.open&&!menu.contains(e.target))menu.open=false})
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.open){menu.open=false;menu.querySelector('summary').focus()}})
 }
 const sync=()=>{const mobile=mq.matches;localizeMobileSidebar();quickTrade?.closeMobile?.();restoreDesktop();mobileNav.open=false;mobileNav.hidden=!mobile;updateMobileNav();document.body.classList.toggle('mobile-workspace',mobile);document.body.classList.toggle('desktop-compact',!mobile);close();for(const {el,target,anchor} of moves){if(mobile)target.append(el);else anchor.after(el)};if(mobile){
  header.classList.add('site-unified-header');header.querySelector('.brand').after(mobileNav);for(const el of [$('mobile-alerts'),document.querySelector('.locale-selector'),$('theme'),$('connect')])if(el)header.append(el);dock.insertBefore($('mobile-watch'),$('mobile-chart-nav'))
  const groups=[['图表工具',['.mobile-chart-actions','.mobile-destinations','#save','#chart-fullscreen','#layout-designer','.chart-secondary','#undo-draw','#redo-draw','#clearDraw']],['市场研究',['.nav-menu:not(.ia-strategy):not(.ia-support)','#ia-strategy-menu']],['帮助与支持',['.ia-support','.help-sheet-link','#ios-install-menu','#market-connection','#color-tone','#color-palette']]]
  for(const [label,selectors] of groups){let group=body.querySelector('[data-ia-group="'+label+'"]');if(!group){group=document.createElement('section');group.dataset.iaGroup=label;group.className='ia-mobile-group';const title=document.createElement('strong');title.textContent=uiText(label);group.append(title);body.append(group)}for(const selector of selectors){const el=body.querySelector(selector);if(el&&el!==group)group.append(el)}}
 }else{for(const group of body.querySelectorAll('.ia-mobile-group')){for(const el of [...group.children].slice(1))body.append(el);group.remove()}}if(mobile&&landscape.matches)primary.append(multiNav);else multiAnchor.after(multiNav);document.body.classList.toggle('mobile-landscape',mobile&&landscape.matches);if(!mobile){applyDesktop();setMobileSidebar(null,{focus:false})}if(charts.length)applyGrid()}
 mq.addEventListener('change',sync);landscape.addEventListener('change',sync);sync()
 new MutationObserver(updateMobileDraft).observe($('workspace-hint'),{childList:true,characterData:true,subtree:true})
}
initMobileWorkspace()
mountIOSInstall(document.documentElement.lang)
applyVisualTheme()
watchRender()
render()
let openingDraft=null,openingAwaiting=false,openingIdentityJob=Promise.resolve(),openingPriceJob=null
const exchangeSessions=new Map()
personalConnection=mountConnection({openAssets:()=>accountHub.open('assets'),mountLookup:host=>mountWalletLookup(host,{text:k=>firstVisitText(k,siteLocale),read:readInfo,compact:true,track:name=>recordGrowth(name)}),isConnected:()=>connected,connectMarket:ensureMarketConnection,disconnectMarket:stopMarketConnection,flush:flushDrawings,notice,isSleeping:pageSleeping,onIdentity:owner=>{if(owner?.binding)void resumePendingFollow((path,_method,body)=>migrationAPI(path,owner,body)).then(ok=>{if(ok)notice(leaderChartLabel('已关注新开仓','Watching new openings'))});if(owner?.address&&!previewAddr&&!positionResearch)void mountFollowOnboarding({owner,zh:String(siteLocale).startsWith('zh')}).catch(()=>{});openingIdentityJob=Promise.resolve(migrationIdentityChanged(owner)).then(()=>{if(openingAwaiting&&owner?.address&&personalConnection?.identity?.binding===owner.binding)resumeOpeningOrder();if(owner?.address)resumeLeaderFollow()});void openingIdentityJob.catch(()=>{})},openingContext:()=>openingAwaiting?openingDraft:leaderFollowPending?{coin:leaderFollowPending.coin,side:leaderFollowPending.fill?.dir==='Open Short'?'short':'long'}:null,openingURL:()=>followHandoffURL(leaderFollowPending),openTradeSetup:async identity=>{try{if(previewAddr||accountHub.busy)return;const signer=await personalConnection.signer();if(!signer||personalConnection.identity?.binding!==identity.binding||signer.address.toLowerCase()!==identity.address?.toLowerCase()){notice(uiText('请先登录钱包，才能在图上执行'),true);return}const session=await exchangeSession(signer);await openTradeSetup({t:uiText,signer,session,builder:hubBuilder,maxFeeRate:hubBuilderRate,api,active:()=>!previewAddr&&!accountHub.busy&&!pageSleeping()&&personalConnection.identity?.binding===identity.binding&&personalConnection.identity?.address===identity.address,confirm:message=>confirmUI(message),onChange:()=>{quickTrade?.refresh();personalConnection?.update()}})}catch(e){notice(uiText('操作失败，请重试。')+' · '+String(e.message),true)}},prepareWalletRestore:()=>api({type:'perpDexs'},false,'position'),onSession:(address,identity)=>{if(!address)walletLayoutOwner=null;if(sessionAddress!==address){for(const {session} of exchangeSessions.values())session.forget();exchangeSessions.clear();accountDiscovery.reset();accountStartedAt=Date.now();clearTimeout(accountCapacityTimer);if(address)accountCapacityTimer=setTimeout(()=>{if(sessionAddress===address&&!pageSleeping())quickTrade?.refresh()},2500)}sessionAddress=address;accountFeed.setPortfolioOwner(address);document.body.classList.toggle('leader-own-connected',!!address);restoreAccountScope(address,identity);if(!address)restoringAccount=false;idleClock?.setWallet(!!address);if(!previewAddr){accountFeed.setWallet(address);walletFillFeed.setWallet(address)}},getTradeState:()=>({tracking:!!positionResearch,active:walletFillFeed.active,status:walletFillFeed.status(),marketCount:walletFillFeed.fills(state.panes[active]?.coin).length,total:walletFillFeed.total(),markets:walletFillFeed.markets()}),tradeMarketLabel:coin=>marketDisplay(coin)+' · '+typeLabel(coin),openReadOnly:()=>positionResearch?notice(leaderChartLabel('请退出跟踪工作区后再打开只读预览','Exit tracking before opening another read-only preview')):accountHub.open('overview',{focusPreview:true}),openTradeMarket:async coin=>{if(!walletFillFeed.active||!walletFillFeed.fills(coin).length)return false;if(!marketCatalog.has(coin))await loadMarketCatalog().catch(()=>{});if(!walletFillFeed.active||!walletFillFeed.fills(coin).length)return false;if(!known.has(coin)||catalogState.verified.has(marketSource(coin))&&!marketCatalog.has(coin)){notice(uiText('标的列表获取失败：')+coin,true);return false}changeCoin(coin);return true},focusTrades:()=>{$('tab-chart').click();personalConnection?.updateTrade()}})
mountFollowNoticeLink({root:document.querySelector('.leader-notice-anchor')??document.getElementById('connect')?.parentElement,getSession:()=>personalConnection?.identity,request:(s,path)=>migrationAPI(path,s),zh:()=>String(siteLocale).startsWith('zh')})
// ---- alert / trade deep link (?coin=&period=&t=&view=) ----
let deepLinkState=null,deepLinkInFlight=false
function deepLinkBarUpdate(){
 const bar=$('deeplink-bar');if(!bar||!deepLinkState)return
 const p=state.panes[active],source=positionResearch?leaderChart.accounts:accountFeed,pos=source.positions(p.coin)
 const text=bar.querySelector('.deeplink-position')
 const snapshot=source.status(),research=bar.dataset.research==='true'
 if(research&&(!snapshot.accounts||snapshot.discoveryPending||snapshot.catalogError||snapshot.positionErrors||snapshot.positionReady<snapshot.accounts)){text.textContent=uiText('正在读取成交历史…');return}
 text.textContent=pos.length?pos.map(x=>(x.side==='long'?uiText('多'):uiText('空'))+' '+positionAmount.format(Math.abs(x.size))+' @ '+positionAmount.format(x.entryPx)+' · uPnL '+(Number.isFinite(x.unrealizedPnl)?(x.unrealizedPnl<0?'-$':'+$')+Math.abs(x.unrealizedPnl).toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2}):'—')).join(' | '):(source.active?uiText('该市场当前无持仓'):'')
}
async function deepLinkShow(view){
 const link=deepLinkState;if(!link)return
 const mounted=charts[active],spec=state.panes[active]
 for(const b of document.querySelectorAll('#deeplink-bar button[data-view]'))b.setAttribute('aria-pressed',String(b.dataset.view===view))
 if(view==='live'||!link.t){mounted.chart.scrollToRealTime();notice(uiText('已回到当前行情'));return}
 for(let n=0;n<12;n++){
  const rows=mounted.chart.getDataList()
  if(rows.length&&rows[0].timestamp<=link.t)break
  try{await loadOlder(active)}catch{break}
 }
 const rows=mounted.chart.getDataList()
 const index=containingIndex(rows,link.t,mounted.interval)
 if(index<0){notice(uiText('触发时刻不在可加载的历史范围内'),true);return}
 mounted.chart.scrollToDataIndex(index)
 notice(uiText('已定位触发时刻 ')+utc(rows[index].timestamp))
}
function clearOpeningOrder(){
 openingAwaiting=false;openingDraft=null
 rememberWalletOpening(sessionStorage,null)
 if(parseWalletOpeningLink(location.search))history.replaceState(null,'',location.pathname)
}
function resumeOpeningOrder(){
 const draft=openingDraft
 if(!draft||previewAddr||!isPerpTradeCoin(draft.coin)||!known.has(draft.coin))return
 openingAwaiting=false
 rememberWalletOpening(sessionStorage,null)
 if(state.panes[active]?.coin!==draft.coin){state.panes[active].coin=draft.coin;state.panes[active].period='5m';delete state.panes[active].customMinutes;render()}
 accountHub.open('order',{openingSide:draft.side,opening:draft})
 if(!openingPriceJob||openingPriceJob.draft!==draft){
  const job={draft};openingPriceJob=job
  void api({type:'userFillsByTime',user:draft.wallet,startTime:draft.time-1,endTime:draft.time+1,aggregateByTime:false},true).then(rows=>{
   if(openingDraft!==draft)return
   draft.fillPrice=openingFillPrice(rows,draft);draft.fillChecked=true;accountHub.update()
  }).catch(()=>{if(openingDraft===draft){draft.fillChecked=true;accountHub.update()}})
  const dex=perpDexOf(draft.coin)
  void api({type:'allMids',...(dex?{dex}:{})}).then(mids=>{
   if(openingDraft!==draft)return
   const price=Number(mids?.[draft.coin])
   if(Number.isFinite(price)&&price>0){draft.currentPrice=price;accountHub.update()}
  }).catch(()=>{})
 }
}
function trackingLink(row){return '/?'+new URLSearchParams({research_wallet:row.address,research_positions:row.coins.join(',')})}
function saveTrackingSlot(){
 if(!positionResearch||!trackingTabs.some(x=>x.address===positionResearch.address))return
 try{flushDrawings();sessionStorage.setItem('charts.leader.slot.v1:'+positionResearch.address,JSON.stringify(coreWorkspace(state)))}catch{}
}
function togglePersonalLeader(coin){
 if(positionResearch||previewAddr||!personalLeaderAddress)return
 if(personalLeaderMarkets.has(coin))personalLeaderMarkets.delete(coin);else personalLeaderMarkets.add(coin)
 if(personalLeaderMarkets.size){leaderChart??=makeLeaderChart();leaderChart.setWallet(personalLeaderAddress)}
 else leaderChart?.setWallet(null)
 for(const m of charts){paintLeaderChart(m);scheduleWalletMarkers(m)}
}
function mountTrackingTabs(){
 $('leader-tracking-fold')?.remove();$('leader-workspace-tabs')?.remove()
 if(!trackingTabs.length)return
 const nav=document.createElement('nav');nav.id='leader-workspace-tabs';nav.className='leader-workspace-tabs';nav.setAttribute('aria-label',leaderChartLabel('跟踪工作区','Tracking workspaces'))
 const own=document.createElement('a');own.href='/';own.textContent=leaderChartLabel('我的布局','My layout');own.setAttribute('aria-current',String(!positionResearch));own.onclick=saveTrackingSlot;nav.append(own)
 for(const row of trackingTabs){
  const box=document.createElement('span'),a=document.createElement('a'),x=document.createElement('button');a.href=trackingLink(row);a.textContent=leaderChartLabel('领头','Leader')+' '+row.address.slice(0,6)+'…'+row.address.slice(-4);a.title=row.address;a.onclick=saveTrackingSlot;a.setAttribute('aria-current',String(positionResearch?.address===row.address));x.type='button';x.textContent='×';x.setAttribute('aria-label',leaderChartLabel('关闭跟踪标签','Close tracking tab')+' '+row.address.slice(-4));x.onclick=()=>{
   trackingTabs=removeTrackingTab(sessionStorage,row.address)
   if(positionResearch?.address===row.address){location.assign('/');return}
   if(personalLeaderAddress===row.address){personalLeaderMarkets.clear();leaderChart?.setWallet(null);personalLeaderAddress=trackingTabs[0]?.address??null;render()}
   mountTrackingTabs()
  };box.append(a,x);nav.append(box)
 }
 if(!positionResearch&&trackingTabs.length>1){
  const select=document.createElement('select');select.setAttribute('aria-label',leaderChartLabel('选择对比钱包','Select comparison wallet'))
  for(const row of trackingTabs)select.add(new Option(row.address.slice(0,6)+'…'+row.address.slice(-4),row.address))
  select.value=personalLeaderAddress;select.onchange=()=>{personalLeaderMarkets.clear();leaderChart?.setWallet(null);personalLeaderAddress=select.value;render()};nav.append(select)
 }
 if(positionResearch){
  const save=document.createElement('button');save.type='button';save.textContent=leaderChartLabel('另存为我的布局','Save as my layout');save.onclick=()=>{const input=document.createElement('input');input.maxLength=64;input.value='L '+positionResearch.address.slice(0,10);showDialog(save.textContent,input,()=>{
   try{const name=input.value.trim();if(!name)throw Error('empty_name');flushDrawings();const base=JSON.parse(localStorage.getItem(workspaceKey)??'null')??{...state,layout:1,layoutGeometry:defaultGeometry(1),panes:[defaultPane()]};const entries=(base.savedLayouts??[]).filter(x=>x.name!==name);if(entries.length>=16)throw Error('layout_limit');entries.push({name,value:coreWorkspace(state)});const next={...base,savedLayouts:entries};localStorage.setItem(workspaceKey,workspaceJSON(next));notice(leaderChartLabel('已保存具名布局，原布局未改变','Named layout saved; original layout unchanged'))}catch(e){notice(e.message,true)}
  })};nav.append(save)
 }
 const fold=document.createElement('details');fold.id='leader-tracking-fold';fold.className='leader-tracking-fold';const summary=document.createElement('summary');summary.textContent=leaderChartLabel('跟踪布局','Tracking layouts');fold.open=!mobileWorkspace();fold.append(summary,nav);$('view-chart').prepend(fold)
}
async function openLeaderAccountMarket(coin,time){
 const token=++leaderAccountJump
 let i=state.panes.slice(0,state.layout).findIndex(p=>p.coin===coin)
 if(i<0){
  known.add(coin);recordMarket(coin)
  if(state.layout<16){i=state.layout;state.panes=state.panes.slice(0,state.layout);state.panes.push({...defaultPane(),coin,period:'1h',syncGroup:'none'});state.layout=state.panes.length;state.layoutGeometry=defaultGeometry(state.layout);render(null,true)}
  else{i=active;state.panes[i]={...defaultPane(),coin,period:'1h',syncGroup:'none'};render([i])}
 }
 if(focusedPane!==null)focusedPane=i
 selectPane(i);if(focusedPane!==null)applyGrid()
 if(mobileWorkspace())setMobileSidebar(null,{focus:false})
 const m=charts[i];m?.el.scrollIntoView({block:'nearest'})
 await ensureMarketConnection()
 if(!time||!m)return
 const valid=()=>token===leaderAccountJump&&charts[i]===m&&active===i&&state.panes[i]?.coin===coin
 if(!valid())return
 if(!m.chart.getDataList().length){try{const f=await getHistory(state.panes[i],false,false,'chart');if(valid()&&f?.rows?.length)showHistory(m,f.rows)}catch{}}
 for(let n=0;n<10&&valid()&&m.chart.getDataList().length&&m.chart.getDataList()[0].timestamp>time;n++){try{await loadOlder(i)}catch{break}}
 if(!valid())return
 const index=containingIndex(m.chart.getDataList(),time,m.interval)
 if(index<0){notice(uiText('触发时刻不在可加载的历史范围内'),true);return}
 m.chart.scrollToDataIndex(index);scheduleWalletMarkers(m)
}
function mountLeaderAccountResearch(){
 const sidebar=$('watch-sidebar')
 if(watchCollapsed){watchCollapsed=false;document.body.classList.remove('watch-collapsed');updateWatchToggle()}
 const t=(zh,en)=>{const translated=uiText(zh);return translated===zh&&!siteLocale.startsWith('zh')?en:translated}
 leaderAccountPanel=mountLeaderAccountPanel({host:sidebar,feed:leaderChart.accounts,fills:leaderChart.fills,address:positionResearch.address,t,onShare:snapshot=>showChartShare.tradePnl(snapshot),market:()=>state.panes[active]?.coin,onMarket:openLeaderAccountMarket,onOwner:owner=>{sidebar.dataset.accountOwner=owner},onOpen:()=>setMobileSidebar('leader'),ownConnected:()=>!!sessionAddress&&!previewAddr&&accountFeed.active})
 sidebar.dataset.accountOwner='leader'
 $('mobile-sidebar-head').firstElementChild.dataset.leaderTitle=t('钱包概览','Wallet overview')
 $('mobile-dock').before(leaderAccountPanel.compact)
 leaderAccountPanel.update()
}
function updateTrackingSummary(){
 if(!positionResearch||!leaderChart||!completePositions(leaderChart.accounts.status()))return
 const bar=$('deeplink-bar');if(!bar)return
 const ownReady=accountFeed.active&&completePositions(accountFeed.status()),leaderCoins=[...new Set(leaderChart.accounts.positions().map(p=>p.coin))],ownCoins=ownReady?[...new Set(accountFeed.positions().map(p=>p.coin))]:[]
 if(ownReady&&!leaderOrderApplied&&state.layout===positionResearch.coins.length&&new Set(state.panes.map(p=>p.coin)).size===state.panes.length){
  leaderOrderApplied=true
  const order=trackingMarketOrder(state.panes.map(p=>p.coin),leaderCoins,ownCoins)
  state.layoutGeometry={...(state.layoutGeometry??defaultGeometry(state.layout)),order:order.map(c=>state.panes.findIndex(p=>p.coin===c))};applyGrid()
 }
 let el=bar.querySelector('.leader-overview-summary')
 if(!el){el=document.createElement('div');el.className='leader-overview-summary';bar.append(el)}
 const coins=state.panes.slice(0,state.layout).map(p=>p.coin),counts={same:0,opposite:0,unfollowed:0,closed:0}
 if(ownReady)for(const c of coins){const l=trackingPosition(leaderChart.accounts,c),m=trackingPosition(accountFeed,c),r=trackingRelation(l,m);if(r==='same'||r==='opposite'||r==='unfollowed')counts[r]++;if(leaderClosedMarkets.has(c)&&l.state==='flat'&&m.state!=='flat')counts.closed++}
 const key=JSON.stringify([counts,coins,leaderCoins,ownCoins,ownReady]);if(el.dataset.key===key)return;el.dataset.key=key;el.replaceChildren()
 const status=(kind,label)=>{const b=document.createElement('button');b.type='button';b.textContent=label+' '+counts[kind];b.disabled=!counts[kind];b.onclick=()=>{const i=coins.findIndex(c=>kind==='closed'?leaderClosedMarkets.has(c)&&accountFeed.positions(c).length:trackingRelation(trackingPosition(leaderChart.accounts,c),trackingPosition(accountFeed,c))===kind);if(i>=0){if(focusedPane!==null)focusedPane=i;selectPane(i);if(focusedPane!==null)applyGrid();charts[i]?.el.scrollIntoView({block:'nearest'})}};return b}
 if(ownReady)el.append(status('same',leaderChartLabel('同向','Same')),status('opposite',leaderChartLabel('反向','Opposite')),status('unfollowed',leaderChartLabel('未跟','Not followed')),status('closed',leaderChartLabel('需处理','Review')))
 const add=leaderCoins.filter(c=>!coins.includes(c)),mine=ownCoins.filter(c=>!coins.includes(c)&&!leaderCoins.includes(c))
 if(add.length||mine.length){const b=document.createElement('button');b.type='button';b.textContent=leaderChartLabel('加入市场','Add markets')+' ('+(add.length+mine.length)+')';b.onclick=()=>{
  const wrap=document.createElement('div'),choices=[]
  for(const c of [...add,...mine]){const label=document.createElement('label'),input=document.createElement('input');input.type='checkbox';label.append(input,c+' · '+(add.includes(c)?'L':leaderChartLabel('我','Me')));wrap.append(label);choices.push([c,input])}
  showDialog(b.textContent,wrap,()=>{const selected=choices.filter(x=>x[1].checked).map(x=>x[0]);if(state.layout+selected.length>16){notice(leaderChartLabel('最多 16 个窗口','Maximum 16 charts'),true);return}state.panes=state.panes.slice(0,state.layout);for(const c of selected){known.add(c);state.panes.push({...defaultPane(),coin:c,period:'1h',syncGroup:'none'})}state.layout=state.panes.length;state.layoutGeometry=defaultGeometry(state.layout);render();updateTrackingSummary()})
 };el.append(b)}
}
function openCompactTrackingTools(bar,trigger){
 const m=charts[active];if(!m)return
 const d=document.createElement('dialog');d.className='compact-tracking-tools';d.setAttribute('aria-label',leaderChartLabel('跟踪设置','Tracking settings'))
 const heading=document.createElement('h3');heading.textContent=leaderChartLabel('跟踪设置','Tracking settings')
 const head=document.createElement('div');head.className='modal-head';head.append(heading,modalCloseButton(d,uiText('关闭弹窗')))
 const content=document.createElement('div');content.className='compact-tracking-content';d.append(head,content)
 const section=(title)=>{const box=document.createElement('section'),h=document.createElement('h4');h.textContent=title;box.append(h);content.append(box);return box}
 const moved=[]
 const move=(node,target)=>{if(!node?.isConnected)return;const a=document.createComment('tracking tool location');node.before(a);moved.push([node,a]);target.append(node)}
 const restore=()=>{for(const [node,a] of moved){if(a.isConnected){if(node.isConnected)a.after(node);a.remove()}}}
 const close=()=>{if(d.open)d.close();restore();d.remove()}
 d.addEventListener('close',()=>{restore();d.remove();if(trigger.isConnected)trigger.focus()},{once:true})
 const identity=section(uiText('市场数据'));const info=document.createElement('p');info.textContent=m.identity.textContent;identity.append(info)
 const stats=document.createElement('p');stats.textContent=[...m.marketStats.querySelectorAll('[data-stat]')].map(el=>el.textContent).join(' · ');identity.append(stats)
 const positions=section(leaderChartLabel('仓位与成交','Positions and fills'))
 for(const span of m.leaderStrip?.querySelectorAll(':scope > span:not([hidden])')??[]){const p=document.createElement('p');p.textContent=span.textContent;positions.append(p)}
 if(m.researchFillHint){const p=document.createElement('p');p.textContent=m.researchFillHint.textContent;positions.append(p)}
 const proxy=(target,node,label)=>{if(!node)return;const b=document.createElement('button');b.type='button';b.textContent=label??node.textContent;b.disabled=node.disabled;b.onclick=()=>{close();node.click()};target.append(b)}
 if(m.researchFillHint?.onclick)proxy(positions,m.researchFillHint,leaderChartLabel('跳到领头最近成交','Jump to latest leader fill'))
 if(m.leaderFillsAccess?.isConnected)proxy(positions,m.leaderFillsAccess)
 const manual=m.el.querySelector('.leader-manual-trade');const manualWasOpen=manual?.open;if(manual){move(manual,positions);manual.open=false;d.addEventListener('close',()=>{manual.open=manualWasOpen},{once:true})}
 const tracking=section(leaderChartLabel('跟踪布局','Tracking layouts'));move($('leader-workspace-tabs'),tracking)
 const controls=bar.querySelector('.leader-tracking-controls');move(controls,tracking)
 const overview=bar.querySelector('.leader-overview-summary');move(overview,tracking)
 // These are the existing actions, not alternate trading or layout paths.
 const tools=section(uiText('图表工具'))
 for(const [id,label] of [['symbol-search',uiText('搜索市场')],['compare-market',uiText('比较市场')],['mobile-draw',uiText('绘图')],['mobile-indicators',uiText('添加指标')],['mobile-asset-research',uiText('标的详情')],['mobile-layout-entry',uiText('布局')],['mobile-chart-more',uiText('更多')]])proxy(tools,$(id),label)
 d.addEventListener('click',e=>{if(e.target.closest('button')&&(controls?.contains(e.target)||overview?.contains(e.target)||$('leader-workspace-tabs')?.contains(e.target)))close()},{capture:true})
 bar.append(d);installModalPolicy(d);d.showModal()
}
function mountDeepLinkBar(link){
 deepLinkState=link;$('deeplink-bar')?.remove()
 const bar=document.createElement('div');bar.id='deeplink-bar';bar.className='deeplink-bar';bar.setAttribute('role','group');bar.setAttribute('aria-label',uiText('提醒定位'))
 const label=document.createElement('span');label.textContent=(link.ref==='trade'?uiText('来自交易复盘'):uiText('来自提醒'))+' · '+(link.t?utc(link.t):'')
 const mk=(view,text)=>{const b=document.createElement('button');b.type='button';b.dataset.view=view;b.textContent=text;b.onclick=()=>void deepLinkShow(view);return b}
 const pos=document.createElement('span');pos.className='deeplink-position'
 const close=document.createElement('button');close.type='button';close.textContent='×';close.setAttribute('aria-label',uiText('关闭弹窗'));close.onclick=()=>{if(positionResearch){location.assign('/');return}bar.remove();deepLinkState=null;if(openingDraft){clearOpeningOrder();accountHub.close()}}
 const wallet=positionResearch?.address??new URLSearchParams(location.search).get('research_wallet')
 if(/^0x[0-9a-f]{40}$/i.test(wallet??'')){
  bar.dataset.research='true';label.textContent=(positionResearch?leaderChartLabel('跟踪','Tracking'):uiText('只读预览'))+' · '+wallet.slice(0,6)+'…'+wallet.slice(-4)+(positionResearch?' · '+positionResearch.coins.length+' '+uiText('图表'):link.t?' · '+utc(link.t):'')
  const back=document.createElement('a');back.href='/wallet-research/'+wallet.toLowerCase()+'/';back.textContent='‹ '+leaderChartLabel('钱包详情','Wallet details');bar.append(back)
  if(positionResearch){
   const align=document.createElement('button');align.type='button';align.textContent=leaderChartLabel('核对全部仓位','Review all positions');align.onclick=()=>{
    if(!completePositions(leaderChart.accounts.status()))return notice(leaderChartLabel('领头仓位同步中','Leader positions syncing'),true)
    const current=[...new Set(leaderChart.accounts.positions().map(p=>p.coin))].filter(isPerpTradeCoin)
    const drafts=[...current.map(coin=>({kind:'position',coin,wallet:positionResearch.address})),...[...leaderClosedMarkets].filter(coin=>!current.includes(coin)&&accountFeed.positions(coin).length).map(coin=>({kind:'close',coin,wallet:positionResearch.address}))]
    openLeaderBatch({drafts,leaderFeed:leaderChart.accounts,ownFeed:accountFeed,mark:leaderQuote,prepare:prepareLeaderFollow,confirmBatch:accountHub.confirmFollowBatch,lang:siteLocale,notify:notice})
   };bar.append(align)
   for(const [cls,zh,en] of [['hide-leader-layer','领头','Leader'],['hide-own-layer','我的','Mine']]){
    const label=document.createElement('label'),input=document.createElement('input');input.type='checkbox';input.checked=!document.body.classList.contains(cls);input.onchange=()=>document.body.classList.toggle(cls,!input.checked);label.dataset.layer=cls==='hide-own-layer'?'own':'leader';label.append(input,leaderChartLabel(zh,en));bar.append(label)
   }
  }
 }
 const opening=openingDraft
 if(opening&&opening.coin===link.coin){
  bar.dataset.opening='true';label.textContent=opening.coin+' · '+uiText(opening.side==='long'?'买入 / 做多':'卖出 / 做空')
  const back=document.createElement('a');back.href='/wallet-research/'+opening.wallet+'/';back.textContent=opening.wallet.slice(0,6)+'…'+opening.wallet.slice(-4);bar.append(back)
  const prepare=document.createElement('button');prepare.type='button';prepare.textContent=uiText('下单')+' · '+uiText(opening.side==='long'?'买入 / 做多':'卖出 / 做空')
  prepare.onclick=()=>{
   if(previewAddr||!isPerpTradeCoin(opening.coin)){notice(uiText('该市场暂不支持在图上执行'),true);return}
   openingDraft=opening;resumeOpeningOrder()
  }
  bar.append(prepare)
 }
 bar.append(label,...(link.t?[mk('trigger',uiText(bar.dataset.research==='true'?'成交时间':'触发时刻'))]:[]),mk('live',uiText('当前行情')),pos,close)
 if(positionResearch){bar.dataset.tracking='true';const fold=document.createElement('details'),summary=document.createElement('summary'),controls=document.createElement('div');fold.className='leader-tracking-options';controls.className='leader-tracking-controls';summary.textContent=leaderChartLabel('跟踪设置','Tracking settings');fold.open=!mobileWorkspace();for(const item of [...bar.children])if(item.tagName==='LABEL'||item.tagName==='BUTTON'&&item!==close||item===pos)controls.append(item);fold.append(summary,controls);bar.insertBefore(fold,close);const compact=document.createElement('button');compact.type='button';compact.className='compact-tracking-trigger';compact.textContent=leaderChartLabel('跟踪设置','Tracking settings');compact.onclick=()=>openCompactTrackingTools(bar,compact);bar.insertBefore(compact,close);$('view-chart').prepend(bar)}else document.body.append(bar);deepLinkBarUpdate()
}
async function applyDeepLink(link){
 if(!link)return
 const linkWallet=startupLinkWallet
 const pane=state.panes[active]
 if(link.coin&&marketSource(link.coin)!==''&&!marketCatalog.has(link.coin)){try{await (isFinancial(link.coin)?loadFinancialCatalog():loadMarketCatalog())}catch{}}
 if(linkWallet&&startupLinkWallet!==linkWallet)return
 if(link.coin&&(marketSource(link.coin)===''?known.has(link.coin):marketCatalog.has(link.coin)))pane.coin=link.coin
 else if(link.coin){notice(uiText('链接中的市场不可用：')+link.coin,true)}
 if(link.period){pane.period=link.period;delete pane.customMinutes;if(explicitChartPeriod?.customMinutes&&!isFinancial(pane.coin))pane.customMinutes=explicitChartPeriod.customMinutes}
 if(link.coin&&pane.coin===link.coin&&!positionResearch)startupLinkPane={coin:pane.coin,period:pane.period,customMinutes:pane.customMinutes,at:performance.now()}
 render()
 if(linkedTrade){linkedTrade=false;if(pane.coin===link.coin)hubEntry()}
 if(link.ref||link.t||/^0x[0-9a-f]{40}$/i.test(new URLSearchParams(location.search).get('research_wallet')??''))mountDeepLinkBar(link);if(!link.silent)recordGrowth('deeplink_open')
 if(openingDraft){resumeOpeningOrder();return}
 for(let n=0;n<60&&!charts[active].chart.getDataList().length;n++)await new Promise(r=>setTimeout(r,250))
 if(link.ref||link.t)await deepLinkShow(link.view==='live'?'live':'trigger')
 try{const q=new URLSearchParams(location.search),wallet=q.get('research_wallet');if(!/^0x[0-9a-f]{40}$/i.test(wallet??''))history.replaceState(null,'',location.pathname)}catch{}
 chartUrlReady=true;syncChartUrl()
}
openingDraft=positionResearch?null:walletOpeningResume(location.search,sessionStorage)
if(!openingDraft)rememberWalletOpening(sessionStorage,null)
const pendingDeepLink=positionResearch?null:openingDraft?parseDeepLink(buildWalletOpeningLink(openingDraft).slice(1)):parseDeepLink(location.search)??initialChartUrl
function deepLinkAfterMeta(){if(!pendingDeepLink||deepLinkInFlight||deepLinkState)return;deepLinkInFlight=true;void (async()=>{if(openingDraft){await personalConnection?.restore();await openingIdentityJob}await applyDeepLink(pendingDeepLink)})().catch(e=>notice(String(e.message),true))}
if(pendingDeepLink)void ensureMarketConnection()
if(!pendingDeepLink){chartUrlReady=true;syncChartUrl()}
// ---- account hub: overview / my trades / journal / on-chart execution ----
const builderMeta=(document.querySelector('meta[name="hl-builder"]')?.content??'').split(':')
const hubBuilder=builderConfig({address:builderMeta[0],fee:Number(builderMeta[1])})
const hubBuilderRate=hubBuilder?(hubBuilder.f/1000)+'%':null
async function exchangeSession(signer){
 const k=signer.address.toLowerCase(),cur=exchangeSessions.get(k)
 if(cur&&cur.provider===signer.provider)return cur.session
 cur?.session.forget()
 const verifyExpiry=tradeAgentVerifier({api,signer,active:()=>personalConnection?.identity?.address?.toLowerCase()===k})
 const session=createExchangeSession({provider:signer.provider,address:signer.address,verifyExpiry})
 exchangeSessions.set(k,{provider:signer.provider,session})
 return session
}
const accountHub=mountAccountHub({
 spotShareSnapshot:(a,b)=>{
  // The existing public spot catalogue/mids feed supplies USDC quotes.
  // Missing or stale quotes never cause an extra request or invented PNL.
  const entries=[...marketCatalog.values()].filter(e=>e.source==='spot'&&e.ticker===b.coin&&e.pair===b.coin+'/USDC')
  if(entries.length!==1)return null
  const e=entries[0],q=quotes.get(e.coin),now=Date.now()
  const live=Number.isFinite(q?.value)&&q.value>0&&now-q.receivedAt<=30000
  const cached=Number(e.midPx)>0&&e.statsAt>0&&now-e.statsAt<=300000
  if(!live&&!cached)return null
  return spotPnlSnapshot({coin:e.coin,marketLabel:e.pair,size:b.total,entryNtl:b.entryNtl,price:live?q.value:Number(e.midPx),address:a.address,capturedAt:Math.min(a.spotAt,live?q.receivedAt:e.statsAt)})
 },shareTradePnl:snapshot=>showChartShare.tradePnl({...snapshot,marketLabel:snapshot.marketLabel||marketDisplay(snapshot.coin)}),portfolioOwner:()=>sessionAddress,updatePortfolioShare:snapshot=>showChartShare.updatePortfolio(snapshot),sharePortfolio:snapshot=>{try{showChartShare.portfolio(snapshot)}catch{notice(uiText('生成分享图片失败，请重试。'),true)}},
 t:uiText,accountFeed,fillFeed:walletFillFeed,openTradeMarket:coin=>personalConnection?.openTradeMarket(coin),tradeMarketLabel:coin=>marketDisplay(coin)+' · '+typeLabel(coin),tradeAllowed:()=>!pageSleeping()&&!restoringAccount,tradeContext:coin=>quickTrade?.context(coin),setTradeContext:(coin,patch)=>quickTrade?.setContext(coin,patch),selectTradeAccount:(coin,account)=>quickTrade?.selectAccount(coin,account),quickNotice:notice,quickUpdate:()=>quickTrade?.refresh(),leverageChanged:(account,coin)=>quickTrade?.invalidateCapacity(account,coin),
 getJournal:()=>state.tradeJournal??[],
 setJournal:list=>{state.tradeJournal=list;persist()},
 validDrawings:validFrozenDrawingList,
 snapshotDrawings:coin=>{flushDrawings();return structuredClone(state.panes[active].drawingsByMarket[market(coin).id]??[]).map(({id,...d})=>d)},
 restoreDrawings:(list,coin)=>{const m=charts[active];if(!m||state.panes[active].coin!==coin)return;for(const d of list)m.drawings.add(structuredClone(d));notice(uiText('已恢复当时的绘图'))},
 reviewTrade:({coin,period,t,id})=>{const lead=(intervals[period]??3600000)*30;applyDeepLink({coin,period,t:Math.max(1e11,t-lead),ref:'trade',id,view:'trigger'})},
 openCoin:coin=>{
  // Account positions are already validated by the account feed. Do not wait
  // for the unrelated full venue catalog, or rebuild unchanged chart panes.
  if(!known.has(coin)&&!accountFeed.positions(coin).length)return
  known.add(coin);recordMarket(coin)
  if(state.panes[active].coin!==coin){state.panes[active].coin=coin;render([active])}
  else if(connected&&getFeed(state.panes[active])?.historyError)void loadPane(active,false)
  if(!connected)void ensureMarketConnection()
 },
 getSigner:()=>personalConnection?.signer?.()??null,
 getFundingSigner:()=>personalConnection?.fundingSigner?.()??null,
 openingIdentity:()=>personalConnection?.identity??null,
 registerFollowOrder:async body=>{const owner=personalConnection?.identity;if(!owner?.binding||!owner.address)throw Error('sign_in_required');const r=await fetch('/account/api/follow-orders',{method:'POST',headers:{'X-Charts-Session':owner.binding,'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(2000)});if(!r.ok)throw Error('follow_registration_failed');return r.json()},
 openingConnect:draft=>{
  if(openingDraft!==draft)return
  openingAwaiting=true;rememberWalletOpening(sessionStorage,draft)
  $('connect')?.click()
 },
 openingDismiss:draft=>{if(openingDraft===draft&&!openingAwaiting)clearOpeningOrder()},
 openingResume:()=>resumeOpeningOrder(),

 api:(body,bypass,priority)=>api(body,bypass,priority),
 builder:hubBuilder,builderMaxRate:hubBuilderRate,activeCoin:()=>state.panes[active]?.coin??null,
 exchangeSession,
 positionPriceAlert:({coin,direction,price})=>{const url=buildPositionPriceAlertDraft({coin,direction,price});if(url)location.href=url},
 previewAddress:previewResearchWallet,
 allowPreview:()=>!positionResearch,
 previewState:()=>previewAddr,
 archive:{enabled:()=>archiveEnabled(),set:on=>setArchiveEnabled(on),clear:()=>fillArchive.clear()},
 track:name=>{try{recordGrowth?.(name)}catch{}}
})
function previewResearchWallet(addr){if(addr&&!positionResearch&&personalLeaderMarkets.size){personalLeaderMarkets.clear();leaderChart?.setWallet(null);for(const m of charts)paintLeaderChart(m)}if(positionResearch&&addr){notice(leaderChartLabel('请退出跟踪工作区后再打开只读预览','Exit tracking before opening another read-only preview'));return}if(previewAddr!==addr)researchFillEvidence=[];previewAddr=addr;const a=addr??sessionAddress;if(accountFeed.master!==a?.toLowerCase())accountDiscovery.reset();accountFeed.setWallet(a);walletFillFeed.setWallet(a);renderPositionWatch();quickTrade?.refresh();accountHubUpdate()}
function accountHubUpdate(){accountHub.update()}
$('connection-dialog')?.addEventListener('close',()=>{
 // A cancelled connection returns to the same ticket. A successful wallet
 // connection waits for the existing account workspace restoration.
 if(openingAwaiting&&!personalConnection?.identity?.address)resumeOpeningOrder();if(leaderFollowPending&&sessionAddress)resumeLeaderFollow();else if(leaderFollowPending&&!sessionAddress){const d=leaderFollowPending;leaderFollowPending=null;openFollow(d)}
})
var quickTradeExpanded=(()=>{try{return localStorage.getItem('charts.quickTrade.expanded')==='1'}catch{return false}})()
function paintQuickTradeToggle(b){const label=uiText(quickTradeExpanded?'收起':'下单');b.textContent=label+(quickTradeExpanded?' ▾':' ▴');b.setAttribute('aria-expanded',String(quickTradeExpanded));b.title=uiText(quickTradeExpanded?'收起':'展开')+' · '+uiText('下单')}
function setQuickTradeExpanded(open){quickTradeExpanded=open;document.body.classList.toggle('qt-expanded',open);try{localStorage.setItem('charts.quickTrade.expanded',open?'1':'0')}catch{};document.querySelectorAll('.qt-toggle').forEach(paintQuickTradeToggle);requestAnimationFrame(()=>charts.forEach(c=>c.chart?.resize?.()))}
document.body.classList.toggle('qt-expanded',quickTradeExpanded)
document.querySelectorAll('.qt-toggle').forEach(paintQuickTradeToggle)
function mountQuickTrade(m,i){
 if(!quickTrade||isFinancial(state.panes[i].coin))return
 const host=document.createElement('div');host.className='quick-trade-host'
 // Multi-chart desktop layouts keep the order strip folded by default: a corner toggle opens it.
 const toggle=document.createElement('button');toggle.type='button';toggle.className='qt-toggle';toggle.onclick=e=>{e.stopPropagation();setQuickTradeExpanded(!quickTradeExpanded)};host.append(toggle);paintQuickTradeToggle(toggle)
 if(positionResearch){const disclosure=document.createElement('details');disclosure.className='leader-manual-trade';const title=document.createElement('summary');title.textContent=leaderChartLabel('自主交易','Manual trade');disclosure.append(title,host);m.el.insertBefore(disclosure,m.comparisonLegend)}
 else m.el.insertBefore(host,m.comparisonLegend)
 quickTrade.mount(host,state.panes[i].coin,i,rendering)
}
 quickTrade=createQuickTrade({t:uiText,accounts:()=>accountFeed.accounts().filter(a=>!a.provisional),master:()=>sessionAddress,preview:()=>!!previewAddr,
 marketSupported:coin=>!isFinancial(coin)&&!isBinance(coin)&&isPerpTradeCoin(coin),price:coin=>socket?.readyState===1&&quotes.get(coin)?.stream===socket?quotes.get(coin).value:null,
 capacityEligible:(index,root)=>{const pane=charts[index];if(document.hidden||!pane||pane.el.hidden||!pane.mobilePreview?.hidden||positionResearch&&!root.closest('.leader-manual-trade')?.open)return false;const snapshot=accountFeed.status(),ready=snapshot.accounts>0&&snapshot.positionReady===snapshot.accounts&&!snapshot.discoveryPending&&!snapshot.catalogError;return automaticCapacityDue({active:index===active,visible:true,opened:root.classList.contains('mobile-trade-open'),ready,elapsed:Date.now()-accountStartedAt})},
 capacityPriority:(index,root)=>index===active||root.classList.contains('mobile-trade-open')?'capacity':false,
 capacity:(address,coin,slip,priority)=>accountHub.capacity(address,coin,slip,priority),execute:(...args)=>accountHub.prepare(...args),editLeverage:(...args)=>accountHub.editLeverage(...args),managePosition:(p,onNotice)=>accountHub.prepare('tpsl',p,{quick:true,onNotice}),activate:selectPane,notify:notice,busy:()=>accountHub.busy||pageSleeping()||restoringAccount})
charts.forEach(mountQuickTrade)
// The hint costs chart height: skip it on phones and retire it once its advice is followed.
if(!positionResearch&&!mobileWorkspace())firstVisitCard=mountFirstVisit({host:$('view-chart'),locale:siteLocale,read:readInfo,onMigrate:()=>void openTradingViewMigration(),track:name=>recordGrowth(name)})
const idleRelated=mountRelatedMarket({el:$('pm-related'),startDelay:30000,storage:localStorage,eligible:()=>relatedMarketEligible(localStorage),getCoin:()=>positionResearch?null:state.panes[active]?.coin,t:uiText,track:name=>recordGrowth(name)})
document.querySelector('.charts-trade-link')?.addEventListener('click',()=>recordGrowth('pm_browse_click'))
// Guests land on the (disabled) order ticket, as on Hyperliquid; connected users on positions.
const hubEntry=()=>{setMobileSidebar(null,{focus:false});quickTrade?.closeMobile();accountHub.open(accountFeed.active||previewAddr?'overview':'order')}
setActionIcon($('account-hub-open'),'trade',uiText('交易'));setActionIcon($('mobile-hub'),'trade',uiText('交易'));const hubDialog=$('account-hub');if(hubDialog)new MutationObserver(()=>placeLiveBook()).observe(hubDialog,{attributes:true,attributeFilter:['open']});if(hubDialog)new MutationObserver(()=>{$('account-hub-open')?.setAttribute('aria-pressed',String(hubDialog.open));$('mobile-hub')?.setAttribute('aria-pressed',String(hubDialog.open))}).observe(hubDialog,{attributes:true,attributeFilter:['open']})
$('account-hub-open')?.addEventListener('click',()=>hubEntry())
$('wallet-watch-assets').onclick=$('wallet-watch-equity-entry').onclick=()=>accountHub.open('assets')
$('wallet-watch-day').onclick=()=>accountHub.open('assets',{period:'24h'})
new ResizeObserver(()=>{$('watch-sidebar').style.setProperty('--wallet-watch-sticky',($('wallet-watch-summary').hidden?0:$('wallet-watch-summary').offsetHeight)+'px')}).observe($('wallet-watch-summary'))
$('wallet-watch-privacy').onclick=()=>{walletAmountsHidden=!walletAmountsHidden;try{localStorage.setItem('charts.wallet.summary.hidden',walletAmountsHidden?'1':'0')}catch{};renderPositionWatch();charts.forEach((_,i)=>updateMobilePreview(i))}
$('position-watch-manage').onclick=hubEntry
$('tab-chart').addEventListener('click',()=>{if(accountHub.isOpen())accountHub.close()})
for(const id of ['tab-research','tab-replay'])$(id).addEventListener('click',()=>accountHub.close())
$('position-watch-toggle').onclick=()=>{const b=$('position-watch-toggle'),open=b.getAttribute('aria-expanded')!=='true';b.setAttribute('aria-expanded',String(open));$('position-watch-body').hidden=!open}
setActionIcon($('watch-search-toggle'),'search');setActionIcon($('add'),'add');setActionIcon($('watch-list-menu').querySelector('summary'),'more');$('watch-search-toggle').onclick=()=>{const input=$('watch-filter'),open=input.hidden;input.hidden=!open;$('watch-search-toggle').setAttribute('aria-expanded',String(open));if(open)input.focus();else{input.value='';filterWatchRows()}}
$('watch-filter').addEventListener('input',filterWatchRows)
document.addEventListener('pointerdown',e=>{const m=$('watch-list-menu');if(m.open&&!m.contains(e.target))m.open=false})
if(!mobileWorkspace())$('watch-asset-details').open=false
$('market-connection').hidden=false

document.addEventListener('click',e=>{if(!topModal()&&document.body.classList.contains('mobile-trade-sheet-open')&&!e.target.closest('.quick-trade.mobile-trade-open,dialog[open]')){e.preventDefault();e.stopImmediatePropagation();quickTrade.closeMobile()}},true)
$('mobile-hub')?.addEventListener('click',hubEntry)
// Same-origin research page remains independent of market connection and account login.
for(const id of ['wallet-research-nav','wallet-research-history']){const el=$(id);if(el)el.textContent=walletRankingLabel(siteLocale)}
const mobileWalletResearch=$('mobile-wallet-research')
if(mobileWalletResearch){const textNode=[...mobileWalletResearch.childNodes].find(n=>n.nodeType===Node.TEXT_NODE&&n.textContent.trim());if(textNode)textNode.textContent=walletRankingLabel(siteLocale);mobileWalletResearch.onclick=()=>location.assign('/wallet-research/')}
$('mobile-chart-nav')?.addEventListener('click',()=>{accountHub.close();$('tab-chart').click();setMobileSidebar(null,{focus:false})})
function openChartAlertHub(){accountHub.close();const pane=state.panes[active];const financial=isFinancial(pane.coin);const coin=encodeURIComponent(pane.coin),period=encodeURIComponent(pane.period),mid=quotes.get(pane.coin)?.value,lastClose=getFeed(pane)?.rows.at(-1)?.close,mark=Number.isFinite(mid)&&mid>0?mid:lastClose,context='#market='+coin+'&period='+period+(Number.isFinite(mark)&&mark>0?'&price='+encodeURIComponent(mark):'')+'&watch='+encodeURIComponent(state.watch.slice(0,16).join(','));const dialog=document.createElement('dialog');dialog.className='mobile-alert-hub';dialog.setAttribute('aria-label',uiText('提醒'));const title=document.createElement('h2');title.textContent=uiText('提醒');const links=[...(!isBinance(pane.coin)&&!pane.customMinutes?[['创建价格提醒','/v3/'+context+'&template='+(financial?'financial':'price')]]:[]),...(!financial?[['创建 RSI、成交量或资金费提醒','/v3/'+context],['智能扫描和后台监控','/v3/'+context+'&template=scan']]:[]),['后台提醒和触发记录','/alerts/?coin='+coin+'&period='+period]];const list=document.createElement('div');for(const [label,url] of links){const a=document.createElement('a');a.textContent=uiText(label);a.href=url;list.append(a)}const close=document.createElement('button');close.type='button';close.textContent=uiText('关闭弹窗');close.onclick=()=>dialog.close();dialog.append(modalHeading(dialog,title,uiText('关闭弹窗')),list,close);dialog.onclose=()=>dialog.remove();document.body.append(dialog);installModalPolicy(dialog);dialog.showModal()}
$('mobile-alerts').onclick=openChartAlertHub
// Public market data starts on first visit; an explicit disconnect persists.
let marketDisconnected=false;try{marketDisconnected=localStorage.getItem('charts.market.explicitDisconnect')==='1'}catch{}
if(!marketDisconnected&&!pageSleeping())void ensureMarketConnection()
loadLocalMarkets().then(()=>{for(const [i,m] of charts.entries()){refreshComparisons(m,state.panes[i]);describe(i)}}).catch(()=>{})
let idleResearch=null
function ensureResearch(){return idleResearch??=initResearch({
  activeSpec: () => ({ coin: state.panes[active].coin, period: state.panes[active].period }),
  getFeed, watch: () => [...state.watch], isConnected: () => connected, getHistory,
  resizeCharts: () => charts.forEach(mounted => mounted.chart.resize()),
  theme: () => nativePaletteStyles(palette()),
})}
for(const id of ['tab-research','tab-replay'])$(id).addEventListener('click',ensureResearch,{capture:true,once:true})
for(const id of ['view-research','view-replay']){const back=document.createElement('button');back.type='button';back.className='ux-return-chart';back.textContent='‹ '+uiText('返回图表');back.onclick=()=>$('tab-chart').click();$(id).prepend(back)}
for(const id of ['tab-chart','tab-research','tab-replay'])$(id).addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key))ensureResearch()},{capture:true})

// Pass the chart market identity to the self-hosted reminder authoring page.
document.getElementById("alert-link")?.addEventListener("click", event => {
 const {coin,period}=state.panes[active];
 const q=new URLSearchParams();if(coin)q.set("coin",coin);if(period)q.set("period",period);
 event.currentTarget.href="/alerts/?"+q;
});


// A scanner result opens a live chart, never substitutes live data for a frozen event.
async function openScannerMarket(){
 const coin=new URLSearchParams(location.hash.slice(1)).get('v3Market');
 if(!coin||!(/^[A-Za-z0-9._:-]{1,30}$/.test(coin)||marketSource(coin)==='spot'))return;
 try{
  if(marketSource(coin)===''){const meta=await api({type:'meta'});if(!meta.universe?.some(x=>x.name===coin&&!x.isDelisted))throw Error('Market unavailable')}
  else {await loadMarketCatalog();if(!marketCatalog.has(coin))throw Error('Market unavailable')}
  known.add(coin);changeCoin(coin);
 }catch(e){notice(uiText('标的列表获取失败：')+e.message,true)}
}
void openScannerMarket()

const researchWallet=positionResearch?.address??new URLSearchParams(location.search).get('research_wallet')
if(/^0x[0-9a-f]{40}$/i.test(researchWallet??'')){
 const addr=researchWallet.toLowerCase();if(!positionResearch)previewResearchWallet(addr)
 if(positionResearch){
  mountLeaderAccountResearch();leaderChart.setWallet(addr)
  mountDeepLinkBar({coin:positionResearch.coins[0],t:trackingOpening?.time});void ensureMarketConnection()
  if(trackingOpening){
   const draft=trackingOpening
   const b=document.createElement('button');b.type='button';b.textContent=leaderChartLabel('预览提醒订单','Review alert order');$('deeplink-bar')?.append(b)
   const review=async()=>{b.disabled=true;try{const rows=await api({type:'userFillsByTime',user:draft.wallet,startTime:draft.time-1,endTime:draft.time+1,aggregateByTime:false},true);const price=openingFillPrice(rows,draft);const f=rows.filter(r=>r.coin===draft.coin&&Number(r.time)===draft.time&&Number(r.startPosition)===0&&r.dir===(draft.side==='long'?'Open Long':'Open Short')&&r.side===(draft.side==='long'?'B':'A'));if(!price||!f.length)throw Error('fill_unverified');openFollow({kind:'fill',coin:draft.coin,fill:{account:draft.wallet,time:draft.time,dir:f[0].dir,side:f[0].side,price,size:f.reduce((n,r)=>n+Number(r.sz),0)}})}catch(e){notice(leaderChartLabel('无法确认提醒对应成交，请重试。','Unable to verify the alert fill. Retry.'),true)}finally{b.disabled=false}}
   b.onclick=review;void review()
  }
  if(followResume){leaderFollowPending=followResume;followResume=null;setTimeout(()=>{if(sessionAddress)resumeLeaderFollow();else if(leaderFollowPending){const d=leaderFollowPending;leaderFollowPending=null;openFollow(d)}},2000)}
  void loadPositionFillEvidence(addr,positionResearch.coins).then(fills=>{if(leaderChart.accounts.master!==addr)return;researchFillEvidence=fills;for(const m of charts)scheduleWalletMarkers(m)})
 }
 else if(!(pendingDeepLink?.coin&&!pendingDeepLink.silent)&&!new URLSearchParams(location.hash.slice(1)).get('v3Market'))accountHub.open('trades')
 if(historicalFill)void presentHistoricalFill(historicalFill)
 if(historicalFill||pendingDeepLink?.coin&&pendingDeepLink.t&&pendingDeepLink.ref==='trade')void loadProfileFillEvidence(addr,historicalFill?.coin??pendingDeepLink.coin,historicalFill?.time??pendingDeepLink.t).then(fills=>{
  if(previewAddr!==addr)return
  researchFillEvidence=fills
  for(const m of charts)scheduleWalletMarkers(m)
 })
}
else if(location.hash==='#wallet-analysis')accountHub.open('trades',{focusPreview:true})
const navDestination=new URLSearchParams(location.search).get('nav');// First mobile visits land on the chart (TradingView/Hyperliquid habit); the watchlist
// sheet opens only from Markets. Older builds opened it here automatically.
if(navDestination){requestAnimationFrame(()=>{if(navDestination==='research')$('tab-research').click();else if(navDestination==='replay')$('tab-replay').click();else if(navDestination==='indicators'){$('tab-chart').click();openIndicatorCenter()}else if(navDestination==='search'){$('tab-chart').click();$('quick-search').click()}else if(navDestination==='markets'){if(mobileWorkspace())$('mobile-watch').click();else $('symbol-search').click()}else if(navDestination==='assets')accountHub.open('assets');else if(navDestination==='trade'){if(!linkedTrade)hubEntry()}else if(navDestination==='more'){if(mobileWorkspace())$('mobile-more').click();else document.querySelector('.nav-menu>summary')?.click()}else if(navDestination==='alerts')$('mobile-alerts').click();const url=new URL(location.href);url.searchParams.delete('nav');history.replaceState(history.state,'',url.pathname+url.search+url.hash)})}
mountTrackingTabs();if(positionResearch)addEventListener('pagehide',saveTrackingSlot)
if(location.hash==='#strategy-backtest'){$('tab-research').click();requestAnimationFrame(()=>$('backtest-form')?.scrollIntoView({block:'nearest'}))}
let idleScanner=null
function ensureScanner(){return idleScanner??=mountV3WorkspacePanel({host:$('v3-workspace-panel'),getPerpSocket:()=>connected&&!pageSleeping()&&WS_ENDPOINTS.includes(WS)?socket:null,activeMarket:()=>state.panes[active].coin,getWatch:()=>state.watch.filter(c=>!isFinancial(c)),activePeriod:()=>state.panes[active].customMinutes?'custom':state.panes[active].period,openMarket:coin=>{
 known.add(coin);changeCoin(coin);
 if(document.body.classList.contains('mobile-workspace')){setMobileSidebar(null,{focus:false})}
},addWatch:coin=>{if(!state.watch.includes(coin)){known.add(coin);state.watch.push(coin);persist();watchRender()}}})}
const scannerHost=$('v3-workspace-panel');if(scannerHost.open)ensureScanner();else scannerHost.querySelector('summary').addEventListener('click',ensureScanner,{capture:true,once:true})
scannerHost.addEventListener('toggle',()=>{if(scannerHost.open&&!idleScanner){const panel=ensureScanner();void panel.refresh()}})

// Mobile pull-to-refresh for read-only workspace surfaces. Dialogs (account hub,
// wallet popup) bind their own handler. Order entry, editors, the chart canvas,
// replay, local-file imports and frozen reference (financial) history never refresh.
let watchPull=null
function pullWatchlist(){
 return watchPull??=(async()=>{
  if(!connected){await ensureMarketConnection();if(!connected)return false}
  // Fresh venues stay cached; only failed or expired catalogue sources are reread.
  await loadMarketCatalog({retry:catalogState.failed.length>0})
  await refreshBinanceStats()
  return connected&&socket?.readyState===1&&!catalogState.failed.length
 })().catch(()=>false).finally(()=>{watchPull=null})
}
function pullChartEligible(i){const m=charts[i],p=state.panes[i];return !!m&&!!p&&!m.replay&&!m.imported&&!m.chart?.observed&&!isFinancial(p.coin)}
async function pullChart(i){
 const m=charts[i],p=state.panes[i]
 if(!pullChartEligible(i))return false
 if(!connected){await ensureMarketConnection();if(!connected)return false}
 const feed=getFeed(p)
 if(m.loading)await feed?.request?.catch(()=>{})
 else{
  // Live rows newer than 15 s are served from cache; otherwise read only the tail.
  if(feed&&Date.now()-Math.max(feed.snapshotAt??0,feed.liveAt??0)>=15000){const start=recoveryStart(feed,Math.max(500,...(p.pine??[]).map(s=>s.historyDepth??500)),intervals[p.period],Date.now());if(start!==null)feed.resumeFrom=start}
  await loadPane(i,false)
 }
 const after=getFeed(p)
 return charts[i]===m&&state.panes[i]===p&&!m.error&&!!after?.rows?.length&&!after.historyError
}
const ownWorkspaceAccount=()=>!!sessionAddress&&!previewAddr&&accountFeed.active&&accountFeed.master===sessionAddress.toLowerCase()
installPullRefresh(document.body,{locale:()=>siteLocale,resolve(target){
 if(!mobileWorkspace()||pageSleeping()||target.closest('dialog,#mobile-tools-sheet,#mobile-dock,.analysis-panel,#v3-panel-inline,.chart-body,.mobile-scroll-grip'))return null
 const summary=target.closest('#wallet-watch-summary'),positions=target.closest('#position-watch')
 if((summary||positions)&&ownWorkspaceAccount()){
  const view=summary?'assets':'overview'
  return {surface:summary??positions,key:'workspace-'+view+':'+accountFeed.master,refresh:()=>accountFeed.refreshView(view,'')}
 }
 const leader=target.closest('.leader-account-panel')
 if(leader&&positionResearch&&leaderChart?.accounts.active&&leaderAccountPanel){
  const tab=leaderAccountPanel.tab,feed=leaderChart
  return {surface:leader,key:'leader-'+tab+':'+positionResearch.address,refresh:()=>tab==='fills'?feed.fills.refreshView():feed.accounts.refreshView(tab==='orders'?'orders':'overview','')}
 }
 const scanner=target.closest('#v3-workspace-panel[open]')
 if(scanner)return idleScanner?{surface:scanner,key:'workspace-scanner',refresh:idleScanner.pullRefresh}:null
 const watch=target.closest('#watchlist,.watch-list-columns')
 if(watch)return {surface:$('watchlist'),key:'workspace-watchlist',refresh:pullWatchlist}
 const pane=target.closest('.pane[data-pane-index]'),i=Number(pane?.dataset.paneIndex)
 if(pane&&charts[i]?.el===pane&&pullChartEligible(i)){
  const p=state.panes[i]
  return {surface:pane,key:'chart:'+seriesKey(p),refresh:()=>pullChart(i)}
 }
 return null
}})

idleClock=mountIdleSession({t:uiText,wallet:!!sessionAddress,canPause:()=>!personalConnection?.busy&&accountHub.canIdle(),
 onPause(why){
  // why==='hidden': the tab is in the background (no dialog open); keep the
  // user's tickets, dialogs and replay, and stay quiet. Only network work stops.
  const hidden=why==='hidden'
  resumeMarket=connected||!!marketConnectJob
  personalConnection?.pause()
  flushDrawings();persist()
  if(connected)void connect();else{++connection;chartHistoryController.abort();chartHistoryController=new AbortController();clearTimeout(reconnectTimer);clearTimeout(wsConnectTimer)}
  for(const feed of feeds.values())if(feed.rows.length)feed.resumeFrom=feed.rows.at(-1).timestamp
  accountFeed.pause();walletFillFeed.pause();leaderChart?.pause();if(!hidden)document.querySelector('.leader-follow-dialog[open]')?.close()
  if(!hidden){quickTrade.reset();document.getElementById("account-hub")?.close()}
  idleRelated.pause();idleScanner?.pause();idleResearch?.pause()
  clearTimeout(tradeRenderTimer);tradeRenderTimer=null
  pineQueue.clear()
  for(const m of charts){clearTimeout(m.historyRetryTimer);clearTimeout(m.comparisonTimer);m.comparisonTimer=null;if(!hidden)stopReplay(m);for(const session of m.pineLive?.values()??[])session.retained?.close('Workspace sleeping');m.pineJobs?.clear();m.pineRuns?.clear()}
  if(!hidden)notice(uiText('工作区已休眠'))
 },
 onResume(why){
  const hidden=why==='hidden'
  restoringAccount=!!(sessionAddress&&!previewAddr)
  accountDiscovery.reset();accountFeed.resume();walletFillFeed.resume();leaderChart?.resume()
  if(!hidden)quickTrade.reset();idleRelated.resume()
  if(resumeMarket)void (marketConnectJob??Promise.resolve()).then(()=>ensureMarketConnection())
  if(restoringAccount&&!hidden)notice(uiText('正在恢复账户同步…'))
  void personalConnection?.restore()
 }
})
// Explicit ESM entry; locale loading uses top-level await.
export {}
// User-initiated reads (wallet lookup) use the foreground share of the browser's weight budget.
async function readInfo(body){const r=await infoFetch(DIRECT_INFO,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),cache:'no-store'},fetch,{priority:true});if(!r.ok)throw Object.assign(Error('info_http_'+r.status),{status:r.status});return r.json()}
