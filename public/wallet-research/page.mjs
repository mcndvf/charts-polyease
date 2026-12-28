import {installPullRefresh} from '../pull-refresh.mjs'
import {entryExplanation,snapshotAge,unknown} from './plain-language.mjs?v=1'
import {createOpportunityView} from './opportunity-view.mjs?v=market-link-20261228'
import {readPageSession} from '../page-session.mjs'
import {loadWalletData as load} from './data-reader.mjs?v=3'
import {mountIANavigation} from '../ia-navigation.mjs?v=site-i18n-20261207'
import {translate} from '../i18n/runtime.mjs?v=site-i18n-20261207'
import {mountFollowNoticeLink,rememberPendingFollow,resumePendingFollow} from '../follow-notifications.mjs?v=wallet-plain-ux-20261207'
import {selectCurrentOpportunity,positionSnapshotEmpty} from './current-opportunities.mjs?v=hip3-coverage-20261206'
import {studyWords,researchEvidence,loadResearchEvidence} from './study.mjs?v=pull-refresh-1'
import {rankedPositionMarkets,positionResearchLink,MAX_RESEARCH_PANES} from './position-layout.mjs'
import {buildDeepLink} from '../deeplink.mjs'
import {showWalletShare,showResearchPositionShare} from './share.mjs?v=trade-pnl-visual-20261209'
import {researchPnlSnapshot} from '../trade-pnl-share.mjs?v=trade-pnl-visual-20261209'
import {walletShareView} from './share-view.mjs'
import {fillShareAction} from './fill-share.mjs?v=share-ui-20261209'
import {setShareControl} from '../ui-action-icons.mjs?v=share-ui-20261209'
import {experienceWords} from './experience-labels.mjs'
import {rankWallets,rankingValue,geometry,comparableRows} from './experience.mjs?v=comparable-periods-20261206'
import {isCopyMetric,copyModel,copyEvidence,passesCopyFilter,modelMetrics,windowDays} from './copy-metrics.mjs'
import {chartPalette,paletteTone} from '../chart-palette.mjs'
import {locale,pick} from './i18n.mjs?v=site-i18n-20261207'
import {walletRankingLabel} from './labels.mjs'
import {signInURL} from './follow-intent.mjs?v=unified-login-20261206'
import {mountWalletLookup,parseWalletInput} from '../wallet-lookup.mjs?v=wallet-search-detail-20261206'
import {walletDetailURL} from './lookup-detail-data.mjs?v=1'
import {firstVisitText} from '../first-visit-copy.mjs?v=1'
const $=id=>document.getElementById(id)
const words={...experienceWords,...studyWords,
 charts:['图表','圖表','Charts'],ranking:['钱包排行','錢包排行','Wallets'],back:['返回图表','返回圖表','Back to charts'],
 disclaimer:['仅供研究和学习 · 历史表现不代表未来收益','僅供研究和學習 · 歷史表現不代表未來收益','For research and learning only · Past performance does not predict future returns'],
 title:['Hyperliquid 钱包排行榜','Hyperliquid 錢包排行榜','Hyperliquid wallet rankings'],
 subtitle:['研究公开钱包交易表现，按官方近30天账户盈利 排序。用户自行学习和判断。',"研究公開錢包交易表現，按官方近30天賬戶盈利 排序。使用者自行學習和判斷。",'Study public wallet performance, ranked by official 30-day PnL. Make your own decisions.'],
 researchOnly:['仅展示公开钱包数据，非跟单推荐。未返回的数据以 — 表示。','僅展示公開錢包資料，非跟單推薦。未返回的資料以 — 表示。','Public wallet data, not copy-trading recommendations. Missing data is shown as —.'],
 source:['Hyperliquid 官方排行榜数据','Hyperliquid 官方排行榜資料','Official Hyperliquid leaderboard'],
 snapshot:['数据快照','資料快照','Data snapshot'],fresh:['最近更新','最近更新','Recently updated'],cached:['最近可用快照','最近可用快照','Last available snapshot'],
 wallet:['钱包','錢包','Wallet'],walletCount:['个钱包','個錢包','wallets'],monthPnl:['30天账户盈利',"30天賬戶盈利",'30d PnL'],monthRoi:['30天账户收益率',"30天賬戶收益率",'30d ROI'],weekPnl:['7天账户盈利',"7天賬戶盈利",'7d PnL'],equity:['账户权益','帳戶權益','Account equity'],
 delay30:['每天跟随新开仓模拟 · 30秒','每日新倉模擬 · 30秒','Daily new openings simulation · 30s'],delay5:['每天跟随新开仓模拟 · 5分钟','每日新倉模擬 · 5分鐘','Daily new openings simulation · 5m'],rep30:['完整交易跟随模拟 · 30秒（近似）','完整平倉複現 · 30秒（近似）','Complete trade simulation · 30s (approx.)'],rep5:['完整交易跟随模拟 · 5分钟（近似）','完整平倉複現 · 5分鐘（近似）','Complete trade simulation · 5m (approx.)'],chartTrade:['图表','圖表','Chart'],search:['筛选榜单钱包','篩選榜單錢包','Filter ranked wallets'],noMatches:['没有匹配的钱包','沒有符合的錢包','No matching wallets'],
 detail:['钱包交易研究','錢包交易研究','Wallet research'],openChart:['在 CHATS 图表查看交易记录','在 CHATS 圖表查看交易紀錄','View trades in CHATS'],share:['分享','分享','Share'],history:['公开历史表现','公開歷史表現','Public performance'],
 period:['区间','區間','Period'],officialPnl:['官方账户盈利',"官方賬戶盈利",'Official PnL'],officialRoi:['官方账户收益率',"官方賬戶收益率",'Official ROI'],day:['1天','1天','1 day'],week:['7天','7天','7 days'],month:['30天','30天','30 days'],allTime:['全部历史','全部歷史','All time'],asOf:['截至','截至','As of'],
 delay:['延迟收益模拟','延遲收益模擬','Delayed return simulation'],delayNote:['收益采用交易所排行榜口径，不代表跟单收益。以下模拟仅供研究。','收益採用交易所排行榜口徑，不代表跟單收益。以下模擬僅供研究。','Exchange leaderboard returns are not follower returns. Simulations are for research only.'],delayTime:['延迟','延遲','Delay'],simReturn:['模拟收益率','模擬收益率','Simulated return'],'30s':['30秒','30秒','30 seconds'],'5m':['5分钟','5分鐘','5 minutes'],
 window:['延迟模拟窗口','延遲模擬窗口','Simulation window'],method:['数据与模拟说明','資料與模擬說明','Data and methodology'],
 methodText:['假设初始资金 $1,000，按窗口起点钱包权益固定比例，仅跟随窗口内新开永续仓位。采用延迟后首个1分钟开盘价（额外0–59.999秒取整误差），按窗口末完成K线收盘价估值。计入假设吃单费、滑点及官方资金费率；不模拟最小订单、杠杆限制、强平；费用以快照口径为准。无新开仓不代表盈利或亏损。',"假設初始資金 $1,000，按窗口起點錢包權益固定比例，僅跟隨窗口內新開永續倉位。採用延遲後首個1分鐘開盤價（額外0–59.999秒取整誤差），按窗口末完成K線收盤價估值。計入假設吃單費、滑點及官方資金費率；不模擬最小訂單、槓桿限制、強平；費用以快照口徑為準。無新開倉不代表盈利或虧損。",'Hypothetical $1,000 capital, fixed proportional sizing from starting equity, new perpetual positions only. Execution uses the first 1-minute open after the delay (0–59.999s extra rounding); valuation uses the last completed close. Assumed taker fees and slippage plus official funding; excludes minimum order sizes, leverage limits, liquidations; includes configured Builder Fee. No new positions does not indicate profit or loss.'],
 noPositions:['无新开仓','無新開倉','No new positions'],unavailable:['暂无可用数据','暫無可用資料','Unavailable'],theme:['切换主题','切換主題','Switch theme']
}
const t=k=>k==='ranking'?walletRankingLabel(locale):words[k]?pick(words[k][0],words[k][2],words[k][1]):k
function theme(){
 let mode='dark',direction='standard'
 try{mode=JSON.parse(localStorage.getItem('charts-v1')??'null')?.theme==='light'?'light':'dark';direction=localStorage.getItem('charts.direction.v1')??'standard'}catch{}
 const p=chartPalette(mode,direction,paletteTone())
 document.body.classList.toggle('light',mode==='light');document.body.dataset.tone=p.tone;document.body.dataset.direction=direction
 for(const [key,value] of Object.entries({bg:p.bg,panel:p.panel,line:p.border,text:p.text,muted:p.muted,blue:p.accent,'ux-accent':p.accent,'market-up':p.up,'market-down':p.down,risk:p.risk,reward:p.reward}))document.body.style.setProperty('--'+key,value)
 const b=$('wr-theme');b.textContent=mode==='light'?'☾':'☀';b.title=t('theme');b.setAttribute('aria-label',t('theme'))
 return mode
}
theme()
$('wr-theme').onclick=()=>{try{const state=JSON.parse(localStorage.getItem('charts-v1')??'null')??{};state.theme=theme()==='light'?'dark':'light';localStorage.setItem('charts-v1',JSON.stringify(state));theme()}catch{}}
document.documentElement.lang=locale;document.documentElement.dir=locale==='ar'?'rtl':'ltr'
document.querySelectorAll('[data-wr-text]').forEach(el=>el.textContent=t(el.dataset.wrText))
// Server-rendered accessibility labels are authored in Simplified Chinese; localize them with the page.
const ariaEnglish={'统计周期':'Statistics period','当前排名前三':'Current top three','工作区':'Workspace','官方采样收益曲线':'Official sampled PnL curve'}
document.querySelectorAll('[aria-label]').forEach(el=>{const v=el.getAttribute('aria-label');if(Object.hasOwn(ariaEnglish,v))el.setAttribute('aria-label',pick(v,ariaEnglish[v]))})
for(const m of document.querySelectorAll('meta[name="description"],meta[property="og:description"]'))if(m.content==='研究 Hyperliquid 钱包公开历史收益，学习交易表现，自行判断是否跟随。')m.content=pick(m.content,'Study the public historical returns of Hyperliquid wallets, learn from their trading performance and decide for yourself whether to follow.')
setShareControl($('share-image'),translate('分享',locale))
const search=$('wr-search')
if(search){search.placeholder=t('search');search.setAttribute('aria-label',t('search'))}
const rows=$('wr-rows'),detail=document.querySelector('[data-wallet-detail]')
let profilesLoading=true;let board=null,profiles={},selectedPeriod='month',selectedMetric='pnl',selectedDirection='desc',delayResults={},selectedCurve='pnl'
let copySelect=null,copyModelSelect=null,copyCoverage=null
// Declared before any top-level call reaches loadFollows (avoids a temporal dead zone).
let followSession=null,followState=null,noticeLink=null,followLoading=true,followError=false,followAlerts=null
const rankKey='charts.wallet.rank.filters.v1',say=(a,b)=>pick(a,b)
// Localize the pre-rendered coverage note before asynchronous wallet data arrives.
const initialCoverage=$('wr-history-coverage')
if(initialCoverage){
 const match=/^全部历史曲线覆盖：(.+)；仅供该钱包研究，不参与横向排名。$/.exec(initialCoverage.textContent)
 if(match)initialCoverage.textContent=say('全部历史曲线覆盖：','All-time curve coverage: ')+match[1].replace(/ 天$/,()=>say(' 天',' days'))+say('；仅供该钱包研究，不参与横向排名。','; for individual wallet research only, not cross-wallet rankings.')
}

let remembered={};try{remembered=JSON.parse(sessionStorage.getItem(rankKey)??'{}')??{}}catch{}
if(['day','week','month',...(detail?['allTime']:[])].includes(remembered.period))selectedPeriod=remembered.period
if(detail){
 const view=walletShareView(location.search)
 selectedPeriod=view.period??selectedPeriod
 selectedCurve=view.curve??selectedCurve
 for(const b of document.querySelectorAll('[data-curve]'))b.setAttribute('aria-pressed',String(b.dataset.curve===selectedCurve))
}
if(rows)document.querySelectorAll('[data-period="allTime"]').forEach(b=>b.remove())
if(['pnl','roi','equity','volume','drawdown','delay30','delay5','rep30','rep5'].includes(remembered.metric))selectedMetric=remembered.metric
if(['asc','desc'].includes(remembered.direction))selectedDirection=remembered.direction
for(const b of document.querySelectorAll('[data-period]'))b.setAttribute('aria-pressed',String(b.dataset.period===selectedPeriod))
let discoveryMode=['current','history','following','opportunities'].includes(remembered.discoveryMode)?remembered.discoveryMode:'opportunities',currentCriteria={active:'',advantage:'',leverage:'',ratio:'',stop:'',side:'',...remembered.currentCriteria}
const linkedMarket=/^[A-Za-z0-9_.:-]{1,40}$/.exec(new URLSearchParams(location.search).get('market')??'')?.[0]??null
if(linkedMarket)discoveryMode='opportunities'
let opportunityPanel=null,opportunityView=null;let currentObservation={};let currentLimit=12;let currentPanel=null,historyBar=null,historyTable=null,modeButtons=[],currentSearch=null
let criteria={roi:'',dd:'',hold:'',copy:'',quality:'',...remembered.criteria}
let selectedCopyModel=isCopyMetric(selectedMetric)?copyModel(selectedMetric):remembered.copyModel==='window'?'window':'replication'
if(!remembered.copyModel)criteria.copy='' // Do not reuse the old mixed-source filter.
const sortSupported=metric=>!isCopyMetric(metric)||copyModel(metric)!=='window'||windowDays(selectedPeriod)!==null
function reconcilePeriod(){
 if(!sortSupported(selectedMetric)){selectedMetric='pnl';selectedDirection='desc'}
 if(windowDays(selectedPeriod)===null&&selectedCopyModel==='window'){criteria.copy='';if(copySelect)copySelect.value=''}
}
reconcilePeriod()
const persistRanking=()=>{if(rows)try{sessionStorage.setItem(rankKey,JSON.stringify({discoveryMode,currentCriteria,period:selectedPeriod,metric:selectedMetric,direction:selectedDirection,copyModel:selectedCopyModel,criteria,query:search?.value??'',advanced:document.body.classList.contains('wr-show-advanced')}))}catch{}}
if(rows&&search)search.value=typeof remembered.query==='string'?remembered.query:''
// The rank view uses only the coverage-gated comparison snapshot. The raw
// official board remains available for detail and current-position research.
const comparisonRows=()=>comparableRows(board)
function eligible(r){
 const q=(search?.value??'').trim().toLowerCase(),evidence=researchEvidence(),e=evidence.study[r.address],m=e?.metrics
 if(!r.address.includes(q))return false
 const check=(v,test)=>Number.isFinite(v)&&test(v)
 return (!criteria.roi||check(r.periods?.[selectedPeriod]?.roi,v=>v*100>=Number(criteria.roi)))&&
 (!criteria.dd||check(e?.equity_drawdown,v=>v*100<=Number(criteria.dd)))&&
 (!criteria.hold||check(m?.median_hold_ms,v=>v>=Number(criteria.hold)*60000))&&
 (!criteria.quality||check(m?.closed,v=>v>=10)&&check(m?.ex_largest_win,v=>v>0))&&
 passesCopyFilter(r.address,selectedPeriod,selectedCopyModel,criteria.copy,evidence)
}
if(rows){
 const bar=node('section',undefined,'wr-panel wr-quality-filters'),title=node('strong',say('按交易质量筛选','Filter by trading quality')),group=node('div',undefined,'wr-quality-fields')
 bar.append(title,node('small',say('历史表现仅供研究，筛选仅影响本视图，不影响当前仓位视图或跟单交易。','Historical filters apply only to this view, never to current opportunities or trade execution.'),'muted'),group)
 function selectFilter(key,label,opts){const l=node('label',label),s=node('select');s.setAttribute('aria-label',label);for(const [v,txt] of opts){const o=node('option',txt);o.value=v;s.append(o)}s.value=criteria[key]??'';s.onchange=()=>{criteria[key]=s.value;persistRanking();renderRanking()};l.append(s);group.append(l);return s}
 const any=say('不限','Any')
 const controls=[
 selectFilter('roi',say('最低收益率','Minimum return'),[['',any],['0','≥ 0%'],['10','≥ 10%'],['25','≥ 25%']]),
 selectFilter('dd',say('30天资金下跌幅度（含出入金）','30d equity decline (incl. transfers)'),[['',any],['10','≤ 10%'],['20','≤ 20%'],['35','≤ 35%']]),
 selectFilter('hold',say('30天典型持仓时间（中位数）','30d typical holding time (median)'),[['',any],['30',say('≥ 30分钟','≥ 30 min')],['60','≥ 1h'],['240','≥ 4h'],['1440','≥ 1d']]),
 selectFilter('quality',say('盈利是否依赖单次大赚','Is profit dependent on one large win?'),[['',any],['1',say('至少10次完整交易，去掉最大盈利仍为正','At least 10 completed trades; profitable without largest win')]]),
 selectFilter('copy',say('模拟跟随收益条件','Simulated following return filter'),[['',any],['30',say('延迟30秒模拟盈利','30s delayed simulation profitable')],['both',say('延迟30秒及5分钟模拟均盈利','30s and 5m delayed simulations profitable')]])]
 copySelect=controls[4]
 const modelLabel=node('label',say('选择模拟跟随方式','Choose simulated following method'));copyModelSelect=node('select');copyModelSelect.id='wr-copy-model';copyModelSelect.setAttribute('aria-label',modelLabel.textContent)
 for(const [v,txt] of [['window',say('每天跟随新开仓（所选日期范围）','Follow daily new openings (selected period)')],['replication',say('跟随完整开仓和平仓（固定历史样本）','Follow complete trades (fixed historical sample)')]]){const o=node('option',txt);o.value=v;copyModelSelect.append(o)}
 copyModelSelect.value=selectedCopyModel;modelLabel.append(copyModelSelect);copySelect.parentElement.before(modelLabel)
 copyModelSelect.onchange=()=>{selectedCopyModel=copyModelSelect.value;criteria.copy='';copySelect.value='';if(isCopyMetric(selectedMetric)){selectedMetric=modelMetrics(selectedCopyModel)[selectedMetric.endsWith('5')?1:0];selectedDirection='desc'}reconcilePeriod();persistRanking();renderRanking()}
 copySelect.id='wr-copy-filter';copyCoverage=node('small',undefined,'wr-copy-coverage muted');copySelect.parentElement.append(copyCoverage)
 const sourceTimes=node('p',undefined,'wr-ranking-source-times muted');sourceTimes.id='wr-ranking-source-times';rows.closest('section').querySelector('.wr-toolbar').after(sourceTimes)

 const clear=node('button',say('清除筛选','Clear filters'));clear.type='button';clear.onclick=()=>{for(const k of Object.keys(criteria))criteria[k]='';controls.forEach(c=>c.value='');if(search)search.value='';persistRanking();renderRanking()};group.append(clear)
 const fold=(host,fields,searchField=null,active={})=>{const d=node('details',undefined,'wr-ia-filter');const summary=node('summary',host.querySelector(':scope>strong')?.textContent??translate('筛选',locale));d.append(summary);host.querySelector(':scope>strong')?.remove();if(searchField)host.insertBefore(searchField,fields);fields.before(d);d.append(fields);d.open=Object.values(active).some(Boolean);return d}
 const historyFold=fold(bar,group,null,criteria)
 const historicalNote=bar.querySelector(':scope>small');if(historicalNote)group.before(historicalNote)
 const filterFoot=node('div',undefined,'wr-filter-foot');filterFoot.append(copyCoverage,clear);historyFold.append(filterFoot)
 const top=$('wr-top')
 historyBar=bar;historyTable=rows.closest('section')
 // Place the controls before the cards they affect, keeping all existing handlers.
 const toolbar=historyTable.querySelector('.wr-toolbar')
 if(toolbar){
  bar.prepend(toolbar)
  const select=toolbar.querySelector('#wr-sort'),windowGroup=node('optgroup'),replayGroup=node('optgroup')
  windowGroup.label=say('每天跟随新开仓 · 随所选日期范围','Follow daily openings · selected period')
  replayGroup.label=say('跟随完整开平仓 · 固定历史样本','Follow complete trades · fixed history')
  for(const o of [...select.options])if(isCopyMetric(o.value))(copyModel(o.value)==='window'?windowGroup:replayGroup).append(o)
  select.append(windowGroup,replayGroup)
  const note=node('details',undefined,'wr-model-note');note.id='wr-model-note';note.append(node('summary',say('两种模拟跟随方式有什么不同？','How do the two following simulations differ?')))
  const line=(label,description)=>{const p=node('p');p.append(node('strong',label),document.createTextNode('：'+description));return p}
  note.append(
   line(say('每天跟随新开仓（模拟）','Daily new-position simulation'),say('如果每天都跟随这个钱包的新开仓，历史模拟会赚多少或亏多少？按所选1/7/30天，每天独立计算后相加，含资金费，用1分钟K线近似成交。不是实盘收益或复利收益。','What would following each day’s new openings have returned? Independent daily simulations over 1/7/30 days, summed, including funding, using approximate 1m bars. Not actual or compounded returns.')),
   line(say('跟随完整开平仓（近似）','Closed-cycle replay (approx.)'),say('如果从交易者开仓一直跟到最终平仓，历史模拟会怎样？最近最多30次完整交易，至少5次有效，不随日期范围改变；用1/5/15分钟K线近似成交，不含资金费，收益率相加，非账户复利。','What if you followed the trader from first entry to final close? Up to 30 recent complete trades, at least 5 valid, independent of selected dates; approximate 1/5/15m bars, excludes funding, sums returns without compounding.'))
  )
  const status=node('p',undefined,'wr-model-status');status.id='wr-model-status';status.setAttribute('aria-live','polite');note.append(status)
  toolbar.append(note,status);select.setAttribute('aria-describedby',note.id)
 }
 const modes=node('div',undefined,'wr-discovery-modes'),modeDescription=node('p',undefined,'wr-mode-description muted');modeDescription.id='wr-mode-description'
 for(const [value,label] of [['opportunities',say('钱包动向','Wallet activity')],['current',say('当前持仓','Current positions')],['history',say('收益排行','Performance ranking')],['following',say('我的关注','My follows')]]){
  const b=node('button',label);b.type='button';b.dataset.mode=value;b.onclick=()=>{discoveryMode=value;persistRanking();renderDiscovery()};modes.append(b);modeButtons.push(b)
 }
 top?.before(modes,modeDescription,bar)
 opportunityPanel=node('section',undefined,'wr-op-panel');opportunityPanel.hidden=true;top?.before(opportunityPanel)
 opportunityView=createOpportunityView(opportunityPanel,{market:linkedMarket,watch:renderWatchButton,following:a=>!!followState?.wallets?.some(w=>w.address===a),followInfo:()=>({loading:followLoading,logged:!!followSession?.binding,error:followError,wallets:followState?.wallets??[],alerts:followAlerts}),detailURL:a=>walletDetailURL(a,addressSet),discover:()=>{discoveryMode='history';persistRanking();renderDiscovery()},login:()=>{location.href=signInURL(location.pathname+location.search+location.hash)}})
 currentPanel=node('section',undefined,'wr-current-panel')
 const intro=node('div',undefined,'wr-panel wr-quality-filters')
 intro.append(node('strong',say('按当前持仓查找','Browse current positions')),node('small',say('列表为带时间戳的仓位快照，按已知场所数据筛选；进入图表实时核对仓位、价格和挂单。价格优势不代表盈利概率。缺少历史收益不会限制查看或跟单。','Timestamped position snapshots cover known venues. Open charts to verify live positions, prices and orders. Better entry price does not imply profit. Missing historical returns never restrict access.'),'muted'))
 const cg=node('div',undefined,'wr-quality-fields');intro.append(cg)
 currentSearch=node('input');currentSearch.type='search';currentSearch.placeholder=t('search');currentSearch.setAttribute('aria-label',t('search'));currentSearch.value=search?.value??'';currentSearch.oninput=()=>{currentLimit=12;if(search)search.value=currentSearch.value;persistRanking();renderCurrent()};cg.append(currentSearch)
 const liveControls=[]
 function currentFilter(k,label,options){const l=node('label',label),s=node('select');s.setAttribute('aria-label',label);for(const [v,txt] of options){const o=node('option',txt);o.value=v;s.append(o)}s.value=currentCriteria[k]??'';s.onchange=()=>{currentCriteria[k]=s.value;currentLimit=12;persistRanking();renderCurrent()};l.append(s);cg.append(l);liveControls.push(s)}
 currentFilter('active',say('仓位状态','Position status'),[['',any],['1',say('有持仓','Open positions')]])
 currentFilter('advantage',say('入场价格','Entry price'),[['',any],['1',say('同方向入场价更有利','More favorable same-side entry')]])
 currentFilter('side',say('方向','Direction'),[['',any],['long',say('多','Long')],['short',say('空','Short')]])
 currentFilter('leverage',say('最大杠杆','Max leverage'),[['',any],['3','≤ 3×'],['5','≤ 5×'],['10','≤ 10×']])
 currentFilter('ratio',say('持仓金额占该交易场所账户资金比例','Position value as % of venue account equity'),[['',any],['10','≤ 10%'],['25','≤ 25%'],['50','≤ 50%']])
 currentFilter('stop',say('止损状态','Stop loss'),[['',any],['1',say('已发现止损单','Stop order observed')]])
 const clearCurrent=node('button',say('清除筛选','Clear filters'));clearCurrent.type='button';clearCurrent.onclick=()=>{for(const k of Object.keys(currentCriteria))currentCriteria[k]='';liveControls.forEach(c=>c.value='');currentSearch.value='';if(search)search.value='';persistRanking();renderCurrent()};cg.append(clearCurrent)
 const filterBox=fold(intro,cg,currentSearch,currentCriteria)
 const currentFoot=node('div',undefined,'wr-filter-foot');currentFoot.append(clearCurrent);filterBox.append(currentFoot)
 // The arbitrary-address lookup above serves as the primary search on phones.
 // A second, ranking-only filter is retained inside the filter disclosure.
 const smallScreen=matchMedia('(max-width:760px)'),moveSearch=()=>{if(smallScreen.matches)cg.prepend(currentSearch);else intro.insertBefore(currentSearch,filterBox)}
 smallScreen.addEventListener('change',moveSearch);moveSearch()
 const description=intro.querySelector('small');if(description){const d=node('details',undefined,'wr-ia-notes');d.append(node('summary',translate('说明',locale)),description);intro.insertBefore(d,filterBox)}
 const count=node('p',undefined,'wr-current-count muted'),list=node('div',undefined,'wr-current-list');currentPanel.append(intro,node('p',say('以下为记录的持仓，不是实时行情。标记价是计算持仓盈亏的参考价；价格更有利不代表更容易盈利。','Recorded positions, not live quotes. Mark price is the reference for position PnL; a more favorable entry does not imply profit.'),'muted'),count,list);top?.before(currentPanel)
 queueMicrotask(renderDiscovery)

 if(remembered.advanced){document.body.classList.add('wr-show-advanced');$('wr-more-metrics')?.setAttribute('aria-pressed','true')}
 document.addEventListener('wr-evidence-changed',()=>{renderRanking();refreshCurrentOverviews()})
}
document.dispatchEvent(new Event('wr-period-changed'))
const addressSet=new Set(rows?[...rows.children].map(r=>r.dataset.wallet):[detail?.dataset.walletDetail].filter(Boolean))
const value=(r,field)=>{if(field==='equity')return r.equity;const [period,key]=field.split('.');return r.periods?.[period]?.[key]}
const finite=v=>typeof v==='number'&&Number.isFinite(v)
const money=v=>!finite(v)?'—':(v<0?'-':'')+'$'+Math.abs(v).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})
const percent=(v,scale=100,digits=2)=>!finite(v)?'—':(v>=0?'+':'')+(v*scale).toFixed(digits)+'%'
function setNumber(el,v,text){el.textContent=text;el.dataset.direction=finite(v)?v>0?'up':v<0?'down':'':''}
function filter(){if(!rows)return;const map=new Map(comparisonRows().map(r=>[r.address,r]));let n=0,ranked=0;for(const row of rows.children){row.hidden=map.has(row.dataset.wallet)?!eligible(map.get(row.dataset.wallet)):!(row.dataset.wallet.includes((search?.value??'').trim().toLowerCase()));if(!row.hidden){n++;const rank=row.querySelector('[data-wr-rank]');if(rank){const r=map.get(row.dataset.wallet);rank.textContent=r&&finite(rankingValue(r,profiles,selectedPeriod,selectedMetric,researchEvidence()))?++ranked:'—'}}}$('wr-count').textContent=n;$('wr-empty').hidden=n!==0}
search?.addEventListener('input',()=>{persistRanking();if(board)renderRanking();else filter()})
function validate(data){
 if(data?.schema!=='charts.public-wallet-research.v1'||!Array.isArray(data.wallets)||!Number.isFinite(Date.parse(data.captured_at)))throw Error('invalid snapshot')
 const map=new Map(data.wallets.map(r=>[r.address,r]))
 if(map.size!==data.wallets.length||[...addressSet].some(a=>!map.has(a)))throw Error('incomplete snapshot')
 return map
}
function applyBoard(data){
 validate(data);board=data
 if(rows){renderRanking();refreshCurrentOverviews()}
 else if(detail){const r=board.wallets.find(x=>x.address===detail.dataset.walletDetail);if(r)updateFields(detail,r);if(Object.keys(profiles).length)renderDetail()}
 for(const el of document.querySelectorAll('[data-wr-captured]'))el.textContent=data.captured_at
 const age=Date.now()-Date.parse(data.captured_at),fresh=age>=-60000&&age<2*3600000
 const status=$('wr-status');status.dataset.fresh=String(fresh);status.textContent=t(fresh?'fresh':'cached')
}
function applyDelay(data){
 if(data?.schema!=='charts.wallet-delay.v1'||!data.results||!Number.isFinite(data.start_ms)||!Number.isFinite(data.end_ms))throw Error('invalid replay')
 delayResults=data.results
 if(rows)return
 for(const el of document.querySelectorAll('[data-wr-delay]')){
  const a=el.closest('[data-wallet],[data-wallet-detail]')?.dataset;const r=data.results[a?.wallet??a?.walletDetail]
  const v=r?.[el.dataset.wrDelay]?.return_pct
  const available=r?.status==='available'&&finite(v)
  setNumber(el,available?v:null,available?percent(v,1,4):rows?'—':t(r?.status==='no_new_positions'?'noPositions':'unavailable'))
  if(rows)el.title=available?'':t(r?.status==='no_new_positions'?'noPositions':'unavailable')
 }
 for(const el of document.querySelectorAll('[data-wr-window]')){const key=el.dataset.wrWindow==='start'?'start_ms':'end_ms',r=detail&&data.results[detail.dataset.walletDetail];el.textContent=new Date(r?.[key]??data[key]).toISOString().slice(0,16)+'Z'}
 if(rows)renderRanking()
}

void load('snapshot',applyBoard)
void load('profiles',applyProfiles).finally(()=>{profilesLoading=false;if(rows)renderCurrent()})
function loadOpportunities(options){return load('opportunities',d=>opportunityView.apply(d),options)}
function loadObservation(options){return load('observation',d=>{if(d.schema!=='charts.wallet-observation.v1')throw Error('schema');currentObservation=d.wallets??{};refreshCurrentOverviews()},options)}
if(rows){
 const pollOpportunities=()=>loadOpportunities().then(ok=>{if(!ok)opportunityView.fail()})
 void pollOpportunities();void loadObservation();queueMicrotask(renderDiscovery)
 setInterval(()=>{if(document.hidden)return;if(discoveryMode==='current')void load('profiles',applyProfiles);else if(['following','opportunities'].includes(discoveryMode))void pollOpportunities()},60000)
}
if(detail)void load('delay',applyDelay)
if(rows||detail)queueMicrotask(()=>void loadFollows())
noticeLink=mountFollowNoticeLink({root:document.querySelector('.wr-header-nav'),getSession:()=>followSession,request:(_s,path)=>followAPI(path),zh:()=>locale.startsWith('zh'),onData:d=>{if(d)followAlerts=d;if(discoveryMode==='following')opportunityView?.refresh()}})

const NS='http://www.w3.org/2000/svg'
function svgNode(name,attrs={}){const el=document.createElementNS(NS,name);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,String(v));return el}
function node(tag,txt,cls){const el=document.createElement(tag);if(txt!==undefined)el.textContent=txt;if(cls)el.className=cls;return el}
function dir(v){return finite(v)?v>0?'up':v<0?'down':'':''}
function numeric(v){return finite(v)?v.toLocaleString('en-US',{maximumFractionDigits:8}):'—'}
function compactMoney(v){if(!finite(v))return '—';const a=Math.abs(v);return a<1000?money(v):(v<0?'-':'')+'$'+(a>=1e6?(a/1e6).toFixed(2)+'M':(a/1e3).toFixed(1)+'K')}
function displayMarket(coin){return typeof coin==='string'&&coin.includes(':')?coin.split(':').reverse().join(' · '):coin}
function localStamp(value){const d=new Date(value??NaN);return Number.isFinite(+d)?d.toLocaleString(locale):'—'}
function dateLabel(ms){return finite(ms)?new Date(ms).toLocaleString(locale,{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'}):'—'}
function profileFor(a){return profiles[a]}
function seriesFor(a){return profileFor(a)?.portfolio?.data?.[selectedPeriod]}
function curveSvg(series,width=180,height=48,large=false){
 const g=geometry(series,width,height,large?30:3);if(!g)return node('span',t('noCurve'),'wr-no-curve muted')
 const svg=svgNode('svg',{viewBox:'0 0 '+width+' '+height,class:large?'wr-full-curve':'wr-spark',role:'img','aria-label':large?t(selectedCurve==='pnl'?'pnlCurve':'equityCurve'):t('chartSample')})
 const color=dir(g.data.at(-1)[1]-g.data[0][1])
 svg.dataset.direction=color
 const xy=g.points.map(p=>p.join(',')).join(' '),floor=height-(large?30:3)
 if(large){
  for(let i=0;i<=4;i++){const y=30+(height-60)*i/4;svg.append(svgNode('line',{x1:30,y1:y,x2:width-30,y2:y,class:'wr-grid'}));const label=svgNode('text',{x:35,y:y-5,class:'wr-axis'});label.textContent=compactMoney(g.max-(g.max-g.min)*i/4);svg.append(label)}
  for(let i=0;i<=2;i++){const x=30+(width-60)*i/2;const label=svgNode('text',{x,y:height-6,'text-anchor':i===0?'start':i===2?'end':'middle',class:'wr-axis'});label.textContent=new Date(g.start+(g.end-g.start)*i/2).toLocaleDateString(locale,{month:'short',day:'numeric'});svg.append(label)}
 }
 const area=svgNode('polygon',{points:g.points[0][0]+','+floor+' '+xy+' '+g.points.at(-1)[0]+','+floor,fill:'currentColor','fill-opacity':'.10'})
 svg.append(area,svgNode('polyline',{points:xy,fill:'none',stroke:'currentColor','stroke-width':large?2.5:2,'stroke-linejoin':'round','stroke-linecap':'round','vector-effect':'non-scaling-stroke'}))
 if(large){
  const cross=svgNode('line',{y1:30,y2:height-30,stroke:'currentColor','stroke-opacity':'.45','stroke-dasharray':'4 3',visibility:'hidden'}),dot=svgNode('circle',{r:4,fill:'currentColor',visibility:'hidden'});svg.append(cross,dot)
  const show=i=>{const [x,y]=g.points[i];cross.setAttribute('x1',x);cross.setAttribute('x2',x);cross.setAttribute('visibility','visible');dot.setAttribute('cx',x);dot.setAttribute('cy',y);dot.setAttribute('visibility','visible');$('wr-curve-value').textContent=money(g.data[i][1]);$('wr-curve-time').textContent=dateLabel(g.data[i][0])}
  svg.addEventListener('pointermove',e=>{const rect=svg.getBoundingClientRect(),x=(e.clientX-rect.left)/rect.width*width;let best=0;for(let i=1;i<g.points.length;i++)if(Math.abs(g.points[i][0]-x)<Math.abs(g.points[best][0]-x))best=i;show(best)})
  svg.addEventListener('pointerleave',()=>show(g.data.length-1));show(g.data.length-1)
 }
 return svg
}
function chartLink(addr,coin,label=t('chartTrade'),time){
 const a=node('a',label,'wr-action')
 const path=buildDeepLink({coin,period:time?'15m':undefined,t:time,ref:time?'trade':undefined,view:time?'trigger':undefined})
 a.href=path+(path.includes('?')?'&':'?')+'research_wallet='+addr
 return a
}
function periodValue(r,field){
 const [k,f]=field.split('.');return field==='equity'?r.equity:r.periods?.[k]?.[f]
}
function updateFields(root,r){
 for(const cell of root.querySelectorAll('[data-wr-field]')){const f=cell.dataset.wrField,v=periodValue(r,f);setNumber(cell,v,f.endsWith('.roi')?percent(v):money(v));if(f==='equity')cell.dataset.direction=''}
}
function renderDiscovery(){
 if(!rows||!currentPanel)return
 const live=discoveryMode==='current',history=discoveryMode==='history',opportunity=!live&&!history;currentPanel.hidden=!live
 if(opportunityPanel)opportunityPanel.hidden=!opportunity
 if(historyBar)historyBar.hidden=!history
 if(historyTable)historyTable.hidden=!history
 if($('wr-top'))$('wr-top').hidden=!history;if($('wr-ux-swipe-hint'))$('wr-ux-swipe-hint').hidden=!history
 for(const b of modeButtons)b.setAttribute('aria-pressed',String(b.dataset.mode===discoveryMode))
 const description=$('wr-mode-description')
 if(description)description.textContent=({opportunities:say('看看交易者最近买卖了什么，哪些标的值得继续研究。','See what traders have bought or sold and which markets merit research.'),current:say('查看交易者现在持有什么，对比开仓价与风险。','See recorded positions and compare entry prices and risk.'),history:say('按历史盈利或风险寻找值得学习的交易者。','Find traders to study by historical profits or risk.'),following:say('查看已关注的交易者及提醒状态。','See followed traders and alert settings.')})[discoveryMode]
 if(currentSearch&&search)currentSearch.value=search.value
 if(live)renderCurrent();else if(history)renderRanking();else opportunityView?.setMode(discoveryMode)
}
// Wallet context is descriptive only; never feeds opportunity eligibility or order logic.
function currentOverview(root,address,r,evidence){
 const e=evidence.study?.[address],m=e?.metrics,month=r?.periods?.month
 const title=node('small',say('该钱包过去30天的账户表现（不是单笔交易收益）','Wallet performance over 30 days (not single-trade return)'),'wr-overview-title')
 const grid=node('div',undefined,'wr-overview-grid')
 const magnitude=v=>finite(v)?(v*100).toFixed(1)+'%':'—'
 const hold=v=>!finite(v)?'—':v>=86400000?(v/86400000).toFixed(1)+'d':v>=3600000?(v/3600000).toFixed(1)+'h':(v/60000).toFixed(1)+'m'
 for(const [label,value,change] of [[t('monthPnl'),money(month?.pnl),month?.pnl],[t('monthRoi'),percent(month?.roi),month?.roi],[t('equity'),money(r?.equity)],[say('资金曾下跌的幅度（采样）','Sampled peak-to-trough equity decline'),magnitude(e?.equity_drawdown)],[say('完整交易样本胜率','Win rate of completed trades'),magnitude(m?.win_rate)],[say('典型持仓时间（中位数）','Typical holding time (median)'),hold(m?.median_hold_ms)]]){
  const cell=node('div',undefined,'wr-overview-cell'),v=node('strong',value);v.dataset.direction=dir(change);cell.append(node('small',label),v);grid.append(cell)
 }
 const sample=node('small',(e?(e.complete?t('completeSample'):say('部分样本','Partial sample')):t('unavailable'))+' · '+say('完整交易次数','Completed trades')+' '+(m?.closed??'—')+' · '+say('资金回撤含出入金影响，不等于交易亏损','Equity decline includes deposits/withdrawals, not just trading losses'),'wr-overview-note muted')
 if(e&&finite(e.start_ms)&&finite(e.end_ms))sample.title=localStamp(e.start_ms)+' → '+localStamp(e.end_ms)
 const source=node('small',say('官方收益快照','Official performance snapshot')+' · '+localStamp(board?.captured_at),'wr-overview-note muted')
 const extras=[]
 const obs=currentObservation[address]?.observed_from_ms,after=(profileFor(address)?.portfolio?.data?.allTime?.pnl??[]).filter(x=>finite(obs)&&x[0]>=obs)
 if(finite(obs)){
  const line=node('small',t('observedFrom')+' '+new Date(obs).toLocaleDateString(locale)+' · '+say('非首次入选日期','Not first selection date')+(after.length>1?' · '+t('observedPnl')+' '+money(after.at(-1)[1]-after[0][1]):''),'wr-overview-note muted');if(after.length>1)line.title=localStamp(after[0][0])+' → '+localStamp(after.at(-1)[0]);extras.push(line)
 }
 const replay=copyEvidence(address,'month','rep30',evidence),replay5=copyEvidence(address,'month','rep5',evidence)
 if(finite(replay.value)||finite(replay5.value))extras.push(node('small',say('模拟跟随完整交易（历史近似，收益率相加）','Simulated full trades (historical approximation, summed returns)')+' · 30s '+percent(replay.value,1,2)+' / 5m '+percent(replay5.value,1,2)+' · '+copyStatus(replay)+' · '+say('非实盘跟单收益','Not actual follower returns'),'wr-overview-note muted'))
 else extras.push(node('small',say('模拟跟随完整交易','Simulated full trades')+' · '+copyStatus(replay),'wr-overview-note muted'))
 const fold=node('details',undefined,'wr-plain-fold'),wasOpen=root.querySelector('details')?.open??false;fold.open=wasOpen
 const core=node('div',undefined,'wr-overview-grid');const cells=[...grid.children];for(const i of [0,1,3])core.append(cells[i])
 // The above moves PnL, ROI, and equity decline; all remaining metrics stay accessible.
 fold.append(node('summary',say('更多账户表现、风险和模拟结果','More account performance, risk and simulation results')),grid,sample,source,...extras)
 root.replaceChildren(title,core,fold)
 const n=m?.closed
 if(!Number.isFinite(n)||n<5)root.append(node('small',say('完整交易样本不足，暂难判断是否容易复制。','Too few completed trades to judge reproducibility.'),'wr-plain-notice'))

}
function refreshCurrentOverviews(){
 if(!currentPanel||discoveryMode!=='current')return
 const byAddress=new Map((board?.wallets??[]).map(r=>[r.address,r])),evidence=researchEvidence()
 for(const root of currentPanel.querySelectorAll('.wr-current-overview')){const address=root.closest('.wr-current-card').dataset.wallet;currentOverview(root,address,byAddress.get(address),evidence)}
}
function renderCurrent(){
 if(!rows||!currentPanel||discoveryMode!=='current')return
 const q=(currentSearch?.value??'').trim().toLowerCase(),list=currentPanel.querySelector('.wr-current-list'),count=currentPanel.querySelector('.wr-current-count')
 const entries=[...addressSet].filter(a=>a.includes(q)).map(address=>({address,...selectCurrentOpportunity(profileFor(address),currentCriteria)})).filter(x=>x.visible)
 // Stable order by evidence status and address, not PnL or ROI.
 entries.sort((a,b)=>Number(b.known&&b.positions.length>0)-Number(a.known&&a.positions.length>0)||a.address.localeCompare(b.address))
 list.replaceChildren()
 count.textContent=entries.length+' '+say('个钱包','wallets')
 count.setAttribute('role','status');list.setAttribute('aria-busy',String(profilesLoading))
 const pending=entries.filter(r=>!r.known),pendingGroup=node('details',undefined,'wr-pending-wallets')
 pendingGroup.append(node('summary',say('仓位数据待更新','Position data pending')+' · '+pending.length))
 if(profilesLoading&&pending.length){const status=node('p',translate('正在加载钱包仓位…',locale),'muted');status.setAttribute('role','status');list.append(status)}
 const known=entries.filter(r=>r.known);
 const byAddress=new Map((board?.wallets??[]).map(r=>[r.address,r])),evidence=researchEvidence()
 for(const r of [...known.slice(0,currentLimit),...pending]){
  const card=node('article',undefined,'wr-panel wr-current-card'),head=node('div',undefined,'wr-current-head'),a=node('a',r.address.slice(0,10)+'…'+r.address.slice(-6),'wr-link');a.href='/wallet-research/'+r.address+'/';head.append(a)
  const stamp=Number.isFinite(r.at)?new Date(r.at).toLocaleString(locale):'—'
  head.append(node('small',(r.known?(r.partial?say('部分场所','Partial venues'):say('仓位快照','Position snapshot')):say('仓位数据待更新','Position data pending'))+' · '+stamp+' · '+snapshotAge(r.at),'muted'));card.append(head);card.dataset.wallet=r.address
  const overview=node('section',undefined,'wr-current-overview');currentOverview(overview,r.address,byAddress.get(r.address),evidence);card.append(overview)
  const markets=rankedPositionMarkets(r.positions)
  const show=r.known?(Object.values(currentCriteria).some(Boolean)?r.matches:r.positions):[]
  for(const p of show.slice(0,4)){
   const line=node('div',undefined,'wr-current-position'),coin=node('strong',displayMarket(p.coin)+' · '+(p.size>0?say('多','Long'):say('空','Short')))
   coin.dataset.direction=p.size>0?'up':'down';line.append(coin)
   const data=node('div',undefined,'wr-current-data')
   for(const [label,value] of [[say('该交易者开仓均价','Trader average entry'),numeric(p.entry)],[say('记录的标记价','Recorded mark price'),numeric(p.mark)],[say('同方向入场价格比较','Same-side entry comparison'),entryExplanation(p.advantage,p.size>0?'long':'short')],[say('杠杆','Leverage'),Number.isFinite(p.leverage)?p.leverage+'×':'—'],[say('持仓金额占该交易场所账户资金比例','Position value as % of venue account equity'),Number.isFinite(p.ratio)?p.ratio.toFixed(1)+'%'+(p.ratio>100?' · '+say('约为账户资金的','About ')+(p.ratio/100).toFixed(2)+say('倍','× account equity'):''):unknown()],[say('止损挂单','Stop order'),p.protectionKnown?(p.stop?say('已发现止损单','Stop order observed'):say('未发现止损单（不代表没有）','None observed (not proof of absence)')):say('数据不足，需核对','Unknown, verify')]]){
    const cell=node('span');cell.append(node('small',label),node('b',value));data.append(cell)
   }
   const trade=node('a',say('查看'+displayMarket(p.coin)+'买卖点','View '+displayMarket(p.coin)+' entries & exits'),'wr-action primary');trade.href=positionResearchLink(r.address,[p.coin]);line.append(data,trade);card.append(line)
  }
  if(!show.length)card.append(node('p',r.known&&!r.partial?say('暂无持仓，可进入跟踪图表继续查看。','No open positions. Open tracking charts to check.'):say('仓位数据未完整核对，可进入跟踪图表继续查看。','Position coverage incomplete or stale. Open tracking charts to check.'),'muted'))
  const action=node('a',markets.length?say('查看钱包持仓图表（最多4图）','View wallet position charts (up to 4)'):say('查看钱包交易图表','View wallet trading chart'),'wr-action');action.href=positionResearchLink(r.address,(markets.length?markets:['BTC']).slice(0,4));const actions=node('div',undefined,'wr-current-actions');actions.append(action);card.append(actions);(r.known?list:pendingGroup).append(card);renderWatchButton(actions,r.address)
 }
 if(known.length>currentLimit){const more=node('button',say('查看更多钱包','Show more wallets')+' · '+Math.min(currentLimit,known.length)+' / '+known.length,'wr-current-more');more.type='button';more.onclick=()=>{currentLimit+=12;const y=list.closest('main')?.scrollTop??0;renderCurrent();const main=list.closest('main');if(main)main.scrollTop=y};list.append(more)}
 if(pending.length){pendingGroup.open=!entries.some(r=>r.known)&&!profilesLoading;list.append(pendingGroup)}
 if(!entries.length)list.append(node('p',say('没有匹配的仓位，清除筛选可查看全部钱包。','No matching positions. Clear filters to view all wallets.'),'muted'))
}
// Until enough delayed-simulation days exist for the selected window, the filter would
// only ever return an empty list; show its accumulation progress instead.
function updateCopyAvailability(){
 if(!copySelect)return
 const evidence=researchEvidence(),metrics=modelMetrics(selectedCopyModel),addresses=board?.wallets??[]
 const ready=addresses.filter(r=>finite(copyEvidence(r.address,selectedPeriod,metrics[0],evidence).value)&&finite(copyEvidence(r.address,selectedPeriod,metrics[1],evidence).value)).length
 copySelect.disabled=(selectedCopyModel==='window'&&windowDays(selectedPeriod)===null)||(!ready&&!criteria.copy)
 copyModelSelect.value=selectedCopyModel
 copyCoverage.textContent=selectedCopyModel==='window'&&windowDays(selectedPeriod)===null?say('全部历史不支持每日新仓模拟；请选择1/7/30天','All-time daily simulation unavailable; select 1/7/30 days'):say('有可用模拟结果的钱包 ','Wallets with usable simulation results ')+ready+'/'+addresses.length+(selectedCopyModel==='replication'?say(' · 至少5次完整交易；不随排名日期范围改变',' · ≥5 completed trades; independent of ranking period'):say(' · 所选周期',' · selected window'))
}
function copyStatus(ev){
 if(ev.status==='available')return ev.model==='replication'?(ev.pending?say('待更新 · ','Update pending · '):'')+say('完整交易 ','Completed trades ')+ev.count+'/'+(ev.sampled??ev.count):say('有可用数据的天数 ','Days with usable data ')+ev.count+'/'+ev.required
 const label={loading:say('加载中','Loading'),unsupported:say('不支持全部历史','All-time unavailable'),no_new_positions:say('无新开仓','No new positions'),unavailable:say('计算失败','Calculation failed'),pending:say('待计算','Pending'),discontinuous:say('样本不连续','Discontinuous'),insufficient:say('样本不足','Insufficient samples')}[ev.status]??say('暂无数据','Unavailable')
 return label+(ev.required!==null?' · '+ev.count+'/'+ev.required:'')+(ev.failed?say(' · 失败 ',' · failed ')+ev.failed:'')
}
function rankingTitle(metric){
 if(metric==='delay30'||metric==='delay5')return sortSupported(metric)?t(selectedPeriod)+' · '+t(metric):t(metric)+' · '+say('仅1/7/30天','1/7/30 days only')
 if(metric==='rep30'||metric==='rep5')return t(metric)
 return metric==='pnl'||metric==='roi'?t(selectedPeriod)+' '+(metric==='pnl'?say('账户盈利','Account profit'):say('账户收益率','Account return')):t(metric)
}
// One-click "watch new openings" per ranking row (same wallet-follows API as the detail page).
async function followAPI(path,body,session=followSession){const r=await fetch('/account/api/'+path,{method:body?'POST':'GET',headers:{...(session?.binding?{'X-Charts-Session':session.binding}:{}),...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined,cache:'no-store',signal:AbortSignal.timeout(10000)});if(!r.ok)throw Object.assign(Error('request_failed'),{status:r.status});return r.json()}
let followsJob
function loadFollows(options){
 if(followsJob)return followsJob
 followsJob=readFollows(options).finally(()=>{followsJob=null})
 return followsJob
}
async function readFollows({refresh=false,signal}={}){
 const previous=followState
 try{
  const session=await readPageSession()
  if(signal?.aborted)return false
  if(followSession?.binding!==session.binding){followState=null;followAlerts=null}
  followSession=session
  let state=await followAPI('wallet-follows',undefined,session)
  if(!refresh&&await resumePendingFollow((path,_method,body)=>followAPI(path,body,session)))state=await followAPI('wallet-follows',undefined,session)
  if(signal?.aborted||refresh&&followState&&followState!==previous)return false
  followState=state;followError=false
 }catch(e){
  if(e?.status===401||e?.status===403){followState=null;followAlerts=null;followSession=null}
  followError=!followState&&e?.status!==401
  return false
 }finally{followLoading=false;renderWatchButtons();opportunityView?.refresh()}
 await noticeLink?.update()
 return true
}
function renderWatchButtons(){
 if(!rows)return
 for(const row of rows.children){for(const cell of row.querySelectorAll('.wr-action-cell,.wr-mobile-actions'))renderWatchButton(cell,row.dataset.wallet)}
 for(const card of currentPanel?.querySelectorAll('.wr-current-card')??[]){const cell=card.querySelector('.wr-current-actions');if(cell)renderWatchButton(cell,card.dataset.wallet)}
}
function renderWatchButton(cell,a){
  let b=cell.querySelector('.wr-watch');if(!b){b=node('button','','wr-watch');b.type='button';cell.append(b)}
  const current=followState?.wallets?.find(w=>w.address===a),on=!!current&&(current.site_since!=null||current.open_since!=null)
  b.dataset.state=on?'on':current?'follow':'off'
  b.textContent=on?say('提醒已开启（点击关闭）','Alerts on (click to turn off)'):say('关注下一次开仓','Watch next opening')
  b.title=on?say('关闭此钱包开平仓提醒','Turn off wallet position alerts'):say('开启站内开平仓提醒；已绑定 Telegram 时同时开启 Telegram 提醒','Enable in-app position alerts and Telegram if linked')
  b.onclick=async()=>{
   if(!followSession?.binding){rememberPendingFollow(a);location.href=signInURL(location.pathname+location.search+location.hash);return}
   b.disabled=true
   try{const linked=!!followState?.telegram?.linked;followState=await followAPI('wallet-follows',{address:a,follow:true,weekly:!!current?.weekly,site:!on,...(linked?{openings:!on}:{})})}
   catch{b.textContent=say('操作失败，请重试','Failed, retry')}
   finally{b.disabled=false;renderWatchButtons();opportunityView?.refresh()}
  }
}
// Keep the active sorting column visible even with optional metrics collapsed.
const rankCellSelectors={pnl:'[data-wr-field="month.pnl"]',roi:'[data-wr-field="month.roi"]',equity:'[data-wr-field="equity"]',volume:'[data-wr-profile="volume"]',drawdown:'[data-wr-profile="drawdown"]',delay30:'[data-wr-delay="30s"]',delay5:'[data-wr-delay="5m"]',rep30:'[data-wr-rep="30s"]',rep5:'[data-wr-rep="5m"]'}
const rankPhone=matchMedia('(max-width:760px)'),rankColumnOrder=new WeakMap()
let rankColumnLayout=''
function syncRankingColumns(){
 if(!rows)return
 const titles=Object.fromEntries(Object.keys(rankCellSelectors).map(m=>[m,rankingTitle(m)]))
 for(const o of $('wr-sort').options)if(isCopyMetric(o.value)){o.textContent=rankingTitle(o.value);o.disabled=!sortSupported(o.value)}
 const status=$('wr-model-status')
 if(status){
  status.hidden=windowDays(selectedPeriod)!==null
  status.textContent=say('全部历史仅改变账户历史指标的时间范围；每日新仓模拟不可选，完整平仓复现仍使用固定历史样本。','All time changes the period of account history metrics only; daily simulation is unavailable, and closed-cycle replay still uses its fixed historical sample.')
 }
 const headers=[...rows.closest('table').querySelectorAll('thead [data-wr-sort]')]
 for(const b of headers){
  const metric=b.dataset.wrSort,active=metric===selectedMetric
  b.querySelector('.wr-sort-text').textContent=titles[metric]
  b.querySelector('.wr-sort-arrow').textContent=active?(selectedDirection==='asc'?'↑':'↓'):'↕'
  b.closest('th').setAttribute('aria-sort',active?(selectedDirection==='asc'?'ascending':'descending'):'none')
  b.disabled=!sortSupported(metric)
  b.title=titles[metric]+(b.disabled?' · '+say('全部历史不支持','Unavailable for all time'):' · '+t(active&&selectedDirection==='desc'?'ascending':'descending'))
 }
 $('wr-sort').value=selectedMetric
 $('wr-sort-direction').textContent=selectedDirection==='asc'?'↑':'↓'
 $('wr-sort-direction').setAttribute('aria-label',t(selectedDirection==='asc'?'ascending':'descending'))
 const layout=selectedMetric+':'+rankPhone.matches
 if(rankColumnLayout===layout)return
 rankColumnLayout=layout
 const headerRow=headers[0].closest('tr')
 const selectedHead=headers.find(b=>b.dataset.wrSort===selectedMetric).closest('th')
 for(const row of [headerRow,...rows.children]){
  const active=row===headerRow?selectedHead:row.querySelector(rankCellSelectors[selectedMetric])
  if(!active)continue
  let original=rankColumnOrder.get(row)
  if(!original){original=[...row.children];rankColumnOrder.set(row,original)}
  const previous=row.querySelector('.wr-sort-active')
  if(previous){
   previous.classList.remove('wr-sort-active')
   row.insertBefore(previous,original[original.indexOf(previous)+1]??null)
  }
  active.classList.add('wr-sort-active')
  // On phones the active number belongs directly beside the wallet, not off-screen.
  if(rankPhone.matches&&row.children[2]!==active)row.insertBefore(active,row.children[2])
 }
}
function renderRanking(){
 syncRankingColumns()
 if(!board||!rows)return
 updateCopyAvailability()
 const evidence=researchEvidence(),byAddress=new Map([...rows.children].map(r=>[r.dataset.wallet,r])),ranked=rankWallets(comparisonRows(),profiles,selectedPeriod,selectedMetric,selectedDirection,evidence)
 const stamps=Object.values(profiles).map(p=>Date.parse(p?.portfolio?.captured_at)).filter(Number.isFinite),sourceTimes=$('wr-ranking-source-times')
 if(sourceTimes)sourceTimes.textContent=say('账户权益快照：','Equity snapshot: ')+new Date(board.captured_at).toLocaleString(locale)+say(' · 曲线 / 交易额 / 盈利回撤快照：',' · Curve / volume / PnL drawdown snapshots: ')+(stamps.length?new Date(Math.min(...stamps)).toLocaleString(locale)+' – '+new Date(Math.max(...stamps)).toLocaleString(locale):'—')
 const win=board.comparison?.windows?.[selectedPeriod],valid=ranked.filter(r=>finite(r.periods?.[selectedPeriod]?.pnl)&&finite(r.periods?.[selectedPeriod]?.roi)).length
 let comparisonNote=$('wr-comparison-window')
 if(!comparisonNote){comparisonNote=node('p',undefined,'muted');comparisonNote.id='wr-comparison-window';$('wr-model-status')?.before(comparisonNote);if(!comparisonNote.isConnected)rows.closest('table').before(comparisonNote)}
 const reference=win&&finite(win.start_ms)&&finite(win.end_ms)?new Date(win.start_ms).toISOString().slice(0,16).replace('T',' ')+' – '+new Date(win.end_ms).toISOString().slice(0,16).replace('T',' ')+' UTC':'—'
 comparisonNote.textContent=valid+say('个钱包可比较账户盈利和收益率 / ',' wallets comparable for account profit and return / ')+ranked.length+say('个研究钱包。其余历史数据不足，不参与这两项排名。',' research wallets. Others lack sufficient comparable history.');comparisonNote.title=''
 const comparisonDetails=node('details',undefined,'wr-plain-fold');comparisonDetails.append(node('summary',say('排名采用的日期与数据来源','Ranking dates and data source')),node('p',say('官方固定周期参考区间：','Official period reference: ')+reference+say('；官方未公开精确计算边界。','; exact calculation boundaries not published.')))
 const existing=$('wr-comparison-details');comparisonDetails.id='wr-comparison-details';if(existing){comparisonDetails.open=existing.open;existing.replaceWith(comparisonDetails)}else comparisonNote.after(comparisonDetails)
 for(const [i,r] of ranked.entries()){
  const row=byAddress.get(r.address);if(!row)continue
  row.querySelector('[data-wr-rank]').textContent='—'
  const p=seriesFor(r.address)
  const chart=row.querySelector('.wr-action-cell .wr-action'),markets=rankedPositionMarkets(profileFor(r.address)?.positions?.data?.positions),link=positionResearchLink(r.address,markets.slice(0,4))
  if(chart&&link){chart.href=link;chart.textContent=say('查看钱包买卖点','View wallet trades')}
  for(const [metric,selector] of Object.entries(rankCellSelectors)){
   const el=row.querySelector(selector),v=rankingValue(r,profiles,selectedPeriod,metric,evidence)
   if(!el)continue
   const delayed=isCopyMetric(metric)
   setNumber(el,v,metric==='roi'?percent(v):delayed?percent(v,1,4):money(v))
   if(['pnl','roi'].includes(metric)){el.title=finite(v)?'':say('历史覆盖不足或官方数据不可用','Insufficient history coverage or official data unavailable');if(!finite(v))el.append(node('small',say('数据不足','Insufficient data'),'wr-copy-status muted'))}
   if(['equity','volume','drawdown'].includes(metric))el.dataset.direction=''
   if(delayed){const ev=copyEvidence(r.address,selectedPeriod,metric,evidence),status=copyStatus(ev);if(finite(v))el.append(node('small',status,'wr-copy-status muted'));else el.replaceChildren(node('small',status,'wr-copy-status muted'));el.title=status;el.dataset.copyStatus=ev.status;el.dataset.copyValue=finite(v)?String(v):''}
  }
  {const trend=row.querySelector('[data-wr-trend]'),stamp=Date.parse(profileFor(r.address)?.portfolio?.captured_at);trend?.replaceChildren(curveSvg(p?.pnl,112,32),node('small',Number.isFinite(stamp)?new Date(stamp).toLocaleTimeString(locale,{hour:'2-digit',minute:'2-digit'}):'—','wr-copy-status muted'));if(trend)trend.title=Number.isFinite(stamp)?new Date(stamp).toLocaleString(locale):'—'}
  // Quality at a glance under the address: sample win rate and 30d sampled drawdown.
  {const e=researchEvidence().study?.[r.address],m=e?.metrics,cell=row.querySelector('td:nth-child(2)');if(cell){let q=cell.querySelector('.wr-quality');if(!q){q=node('small','','wr-quality muted');cell.append(q)}
   q.textContent=(Number.isFinite(m?.win_rate)?say('30天样本胜率 ','30d sample win ')+Math.round(m.win_rate*100)+'%':'')+(Number.isFinite(e?.equity_drawdown)?' · '+say('30天资金回撤 ','30d equity decline ')+Math.round(e.equity_drawdown*100)+'%'+say('（含出入金）',' (incl. transfers)'):'')+(Number.isFinite(m?.closed)?' · '+m.closed+say(' 次完整交易',' completed trades'):'')}}
  // Keep primary follow actions beside the address on a phone, independent of optional metrics.
  const walletCell=row.querySelector('td:nth-child(2)')
  if(walletCell&&chart){
   let mobile=walletCell.querySelector('.wr-mobile-actions')
   if(!mobile){mobile=node('div',undefined,'wr-mobile-actions');mobile.append(node('a',undefined,'wr-action'));walletCell.append(mobile)}
   const action=mobile.querySelector('.wr-action');action.href=chart.href;action.textContent=say('查看钱包买卖点','View wallet trades')
   renderWatchButton(mobile,r.address)
  }
  rows.append(row)
 }

 const top=$('wr-top');if(top){
  let hint=$('wr-ux-swipe-hint');if(!hint){hint=node('p',say('横滑查看更多钱包及风险数据','Swipe to see more wallets and risk data'),'wr-ux-swipe-hint muted');hint.id='wr-ux-swipe-hint';top.before(hint)}
  hint.hidden=top.hidden;top.replaceChildren()
  for(const [i,r] of ranked.filter(r=>eligible(r)&&finite(rankingValue(r,profiles,selectedPeriod,selectedMetric,evidence))).slice(0,3).entries()){
   const card=node('a',undefined,'wr-top-card wr-panel');card.href='/wallet-research/'+r.address+'/'
   const head=node('div',undefined,'wr-top-head');head.append(node('span','#'+(i+1),'wr-top-rank'),node('span',r.address.slice(0,10)+'…'+r.address.slice(-6),'wr-address-short'));card.append(head)
   const p=r.periods?.[selectedPeriod]??{},score=rankingValue(r,profiles,selectedPeriod,selectedMetric,evidence),metricKey=selectedMetric
   card.append(node('small',isCopyMetric(selectedMetric)?rankingTitle(metricKey):t(selectedPeriod)+' · '+t(({pnl:'sortPnl',roi:'sortRoi'})[metricKey]??metricKey),'muted'))
   const big=node('strong',selectedMetric==='roi'?percent(score):isCopyMetric(selectedMetric)?percent(score,1,4):money(score),'wr-top-value');if(['pnl','roi'].includes(selectedMetric)||isCopyMetric(selectedMetric))big.dataset.direction=dir(score);card.append(big);const sample=researchEvidence().study[r.address]?.metrics?.closed;const sampleState=node('small',sample===0?say('无完整交易样本，无法判断可复制性','No completed trades; reproducibility unknown'):Number.isFinite(sample)?(sample<5?say('完整交易样本太少：','Too few completed trades: '):say('完整交易样本：','Completed trades: '))+sample:say('完整交易样本待确认','Completed trade samples pending'),'wr-top-sample');sampleState.dataset.empty=String(!sample);card.append(sampleState)
   const sub=node('div',undefined,'wr-top-sub'),profit=node('span',money(p.pnl));profit.dataset.direction=dir(p.pnl);const roi=node('span',percent(p.roi));roi.dataset.direction=dir(p.roi);if(selectedMetric!=='pnl')sub.append(node('span',t('sortPnl')+' '),profit);if(selectedMetric!=='roi')sub.append(node('span',selectedMetric==='pnl'?say('账户收益率 ','Account return '):say(' · 账户收益率 ',' · Account return ')),roi);card.append(sub)
   card.append(curveSvg(seriesFor(r.address)?.pnl,300,86))
   const e=researchEvidence().study[r.address],m=e?.metrics
   const q=node('div',undefined,'wr-quality-summary');q.append(node('span',say('30天资金回撤（含出入金）','30d equity decline (incl. transfers)')+' '+(finite(e?.equity_drawdown)?(100*e.equity_drawdown).toFixed(1)+'%':'—')),node('span',say('完整交易次数','Completed trades')+' '+(m?.closed??'—')));card.append(q)
   const replay=copyEvidence(r.address,selectedPeriod,'rep30',evidence)
   card.append(node('small',finite(replay.value)?say('完整交易模拟（延迟30秒，收益率相加） ','Full-trade simulation (30s delay, summed returns) ')+percent(replay.value,1,2):say('跟单模拟证据不足，账户盈利不代表可复制。','Insufficient copy simulation evidence; wallet profits are not follower returns.'),'wr-plain-notice'))
   const markets=profileFor(r.address)?.fills?.data?.markets?.slice(0,3).map(x=>x.coin)??[]
   if(markets.length)card.append(node('small',t('sampleMarkets')+' · '+markets.join(' / '),'muted wr-market-line'))
   const cta=node('span',t('details')+' →','wr-top-cta');card.append(cta);top.append(card)
  }
 }
 filter()
}
function tableRows(root,items,empty,cols,build){
 root.replaceChildren()
 if(!Array.isArray(items)||!items.length){const tr=node('tr'),td=node('td',empty);td.colSpan=cols;tr.append(td);root.append(tr);return}
 for(const r of items){const tr=node('tr');for(const [i,x] of build(r).entries()){const td=node('td');const header=root.closest('table')?.querySelectorAll('thead th')[i];if(header)td.dataset.label=header.textContent.trim();if(x instanceof Node)td.append(x);else td.textContent=x??'—';tr.append(td)}root.append(tr)}
}
function signed(v){const el=node('span',money(v));el.dataset.direction=dir(v);return el}
function sideLabel(s){const key={'Open Long':'开多','Close Long':'平多','Open Short':'开空','Close Short':'平空','Long > Short':'多转空','Short > Long':'空转多','Buy':'买入','Sell':'卖出'}[s];return key?translate(key,locale):s??'—'}
function renderDetail(){
 if(!detail)return
 const a=detail.dataset.walletDetail,r=board?.wallets.find(x=>x.address===a),p=profileFor(a)
 if(r){
  updateFields(detail,r)
  for(const [metric,fmt] of [['pnl',money],['roi',percent]]){
   const el=detail.querySelector('.wr-metrics [data-wr-field="month.'+metric+'"]'),v=r.periods?.[selectedPeriod]?.[metric]
   if(el){setNumber(el,v,fmt(v));el.previousElementSibling.textContent=t(selectedPeriod)+' '+metric.toUpperCase()}
  }
 }
 const history=p?.portfolio?.data?.[selectedPeriod],f=p?.fills?.data,pos=p?.positions?.data
 const historyNote=$('wr-history-coverage'),all=p?.portfolio?.data?.allTime?.pnl??[]
 if(historyNote){
  const times=all.filter(x=>Array.isArray(x)&&finite(x[0])&&finite(x[1])).map(x=>x[0]),lo=Math.min(...times),hi=Math.max(...times)
  historyNote.textContent=say('全部历史曲线覆盖：','All-time curve coverage: ')+(finite(lo)&&finite(hi)&&hi>lo?new Date(lo).toISOString().slice(0,10)+' – '+new Date(hi).toISOString().slice(0,10)+' UTC · '+((hi-lo)/86400000).toFixed(1)+say(' 天',' days'):'—')+say('；仅供该钱包研究，不参与横向排名。','; for individual wallet research only, not cross-wallet rankings.')
 }
 const cta=detail.querySelector('.actions a.primary'),marketsByPosition=rankedPositionMarkets(pos?.positions)
 if(cta){
  const market=f?.markets?.[0]?.coin,link=positionResearchLink(a,marketsByPosition.slice(0,4))
  if(link){cta.href=link;cta.textContent=say('图表跟单','Open chart trading')+' · '+Math.min(marketsByPosition.length,4)+' '+t('chartCount');cta.title=say('优先展示最大4个持仓，可在图表中加入其他市场','Largest four positions first; add other markets in charts')}
  else if(market){cta.href=chartLink(a,market).href;cta.textContent=t('exploreRecent')+' · '+market;cta.removeAttribute('title')}
  else{cta.href=positionResearchLink(a,['BTC']);cta.textContent=say('查看跟踪图表','Open tracking charts');cta.removeAttribute('title')}
  const note=$('wr-position-launch-note');if(note){note.hidden=!link;note.textContent=marketsByPosition.length>4?say('先展示仓位价值最大的4个市场，其余可在工作区加入。共','Largest four first; add others in the workspace. Total: ')+marketsByPosition.length+' '+t('positionMarkets'):t('allPositions')}
 }
 const share=$('share-image')
 if(share){share.disabled=!r||!history?.[selectedCurve]?.length;share.onclick=()=>showWalletShare({address:a,periodKey:selectedPeriod,curveKey:selectedCurve,period:t(selectedPeriod),curveLabel:t(selectedCurve==='pnl'?'pnlCurve':'equityCurve'),series:history?.[selectedCurve],pnl:money(r?.periods?.[selectedPeriod]?.pnl),roi:percent(r?.periods?.[selectedPeriod]?.roi),equity:money(r?.equity),captured:board?.captured_at,profileCaptured:p?.portfolio?.captured_at,t})}
 if($('wr-profile-date'))$('wr-profile-date').textContent=p?.portfolio?t('profileSource')+' · '+localStamp(p.portfolio.captured_at):'—'
 $('wr-curve-value').textContent='—';$('wr-curve-time').textContent=''
 $('wr-curve').replaceChildren(curveSvg(history?.[selectedCurve],760,270,true))
 $('wr-dd').textContent=money(history?.drawdown_usd);$('wr-volume').textContent=money(history?.volume)
 $('wr-fill-count').textContent=finite(f?.sample_count)?numeric(f.sample_count)+(f.possibly_capped?'+':''):'—'
 $('wr-pos-date').textContent=localStamp(p?.positions?.captured_at);$('wr-fills-date').textContent=localStamp(p?.fills?.captured_at)
 $('wr-pos-coverage').textContent=pos?say('仅查询此钱包地址，不含子账户。','This wallet address only; excludes subaccounts.')+' '+t('queried')+': '+pos.checked.join(', ')+(pos.failed.length?' · '+t('failed')+': '+pos.failed.join(', '):'')+(pos.coverage_complete===true?'':' · '+say('场所覆盖不完整','Venue coverage incomplete')):t('unavailable')
 tableRows($('wr-positions'),pos?.positions,positionSnapshotEmpty(p)?t('noPositionsFound'):say('持仓数据待完整核对','Position data pending verification'),7,x=>{const side=node('span',x.size>0?t('long'):t('short'));side.dataset.direction=x.size>0?'up':'down';const link=chartLink(a,x.coin,displayMarket(x.coin));link.title=x.coin;link.href=positionResearchLink(a,[x.coin]);const pnl=node('span',undefined,'hub-pnl-inline');pnl.append(signed(x.pnl));const capturedAt=Date.parse(p?.positions?.captured_at),snapshot=Number.isFinite(capturedAt)?researchPnlSnapshot(x,{address:a,capturedAt}):null;if(snapshot){const share=node('button');share.type='button';setShareControl(share,translate('分享',locale),{compact:true});share.onclick=()=>showResearchPositionShare(snapshot);pnl.append(share)}return [link,side,numeric(Math.abs(x.size)),numeric(x.entry),money(x.notional),pnl,finite(x.leverage)?x.leverage+'×':'—']})
 $('wr-market-coverage').textContent=t('topMarketsNote')+(f?.possibly_capped?' '+t('capped'):'')
 const markets=$('wr-markets');markets.replaceChildren()
 if(f?.markets?.length){const max=Math.max(...f.markets.map(x=>x.notional));for(const x of f.markets){const item=node('div',undefined,'wr-market-bar'),head=node('div',undefined,'wr-market-head');head.append(chartLink(a,x.coin,x.coin),node('b',compactMoney(x.notional)));const track=node('div',undefined,'wr-bar-track'),bar=node('div',undefined,'wr-bar-fill');bar.style.width=(max>0?x.notional/max*100:0)+'%';track.append(bar);item.append(head,track);markets.append(item)}}else markets.append(node('p',f?t('noFills'):t('unavailable'),'muted'))
 $('wr-fill-coverage').textContent=f?t('sample')+(f.possibly_capped?' '+t('capped'):''):'—'
 tableRows($('wr-fills'),f?.recent,f?t('noFills'):t('unavailable'),7,x=>{
  const actions=node('div',undefined,'actions')
  actions.append(chartLink(a,x.coin,t('chartTrade'),x.time),fillShareAction(a,x,f.recent,locale))
  return [dateLabel(x.time),x.coin,sideLabel(x.direction),numeric(x.price),numeric(x.size),signed(x.pnl),actions]
 })
}
function applyProfiles(data){
 if(data?.schema!=='charts.wallet-profiles.v1'||!data.wallets||typeof data.wallets!=='object')throw Error('invalid profiles')
 profiles=data.wallets
 if(rows){renderRanking();renderCurrent()}else if(detail)renderDetail()
}
for(const b of document.querySelectorAll('[data-period]'))b.onclick=()=>{if(rows&&!['day','week','month'].includes(b.dataset.period))return;selectedPeriod=b.dataset.period;for(const other of document.querySelectorAll('[data-period]'))other.setAttribute('aria-pressed',String(other===b));if(rows){reconcilePeriod();persistRanking();renderRanking()}else renderDetail();document.dispatchEvent(new Event('wr-period-changed'))}
for(const b of document.querySelectorAll('[data-curve]'))b.onclick=()=>{selectedCurve=b.dataset.curve;for(const other of document.querySelectorAll('[data-curve]'))other.setAttribute('aria-pressed',String(other===b));renderDetail()}
function selectSort(metric,toggle=false){
 if(!sortSupported(metric))return
 selectedDirection=toggle&&selectedMetric===metric?(selectedDirection==='desc'?'asc':'desc'):metric==='drawdown'?'asc':'desc'
 if(isCopyMetric(metric)&&selectedCopyModel!==copyModel(metric)){selectedCopyModel=copyModel(metric);criteria.copy='';if(copySelect)copySelect.value=''}
 selectedMetric=metric;persistRanking();renderRanking()
}
if($('wr-sort'))$('wr-sort').onchange=e=>selectSort(e.target.value)
if($('wr-sort-direction'))$('wr-sort-direction').onclick=()=>selectSort(selectedMetric,true)
for(const b of document.querySelectorAll('[data-wr-sort]'))b.onclick=()=>selectSort(b.dataset.wrSort,true)
if($('wr-more-metrics'))$('wr-more-metrics').onclick=e=>{const b=e.currentTarget,show=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',String(show));document.body.classList.toggle('wr-show-advanced',show);persistRanking()}
if(rows){syncRankingColumns();rankPhone.addEventListener('change',syncRankingColumns)}
if($('wr-copy-address'))$('wr-copy-address').onclick=async e=>{const b=e.currentTarget;try{await navigator.clipboard.writeText(b.dataset.address);b.textContent=t('copied')}catch{}}

if(detail){const performance=detail.querySelector('.wr-performance'),studySection=$('wr-study-metrics')?.closest('section'),compare=$('wr-delay-windows')?.closest('section')
 if(performance&&studySection&&studySection!==performance)performance.before(studySection)
 if(performance&&compare&&compare!==performance&&compare!==studySection)performance.before(compare)
 const positions=$('wr-positions')?.closest('section'),fills=$('wr-fills')?.closest('section'),nav=node('nav',undefined,'wr-detail-nav')
 const history=studySection??performance
 if(positions&&history&&fills){
  positions.id='wr-current-holdings';history.id=history.id||'wr-history-performance';fills.id='wr-trade-records'
  for(const [label,target] of [['当前持仓',positions],['历史表现',history],['成交记录',fills]]){const a=node('a',translate(label,locale));a.href='#'+target.id;nav.append(a)}
  history.before(nav,positions)
 }

}
// Search is a detail-first flow; explicit chart actions remain unchanged.
if(rows){
 const destination=address=>walletDetailURL(address,addressSet)
 const heading=document.querySelector('.wr-heading>div')
 if(heading&&!heading.querySelector('.wallet-lookup'))mountWalletLookup(heading,{text:k=>k==='go'?say('查看详情','View details'):firstVisitText(k,locale),compact:true,detailURL:destination})
 for(const input of [search,currentSearch].filter(Boolean))input.addEventListener('keydown',e=>{
  if(e.key!=='Enter'||e.isComposing)return
  const address=parseWalletInput(input.value);if(!address)return
  e.preventDefault();location.assign(destination(address))
 })
}else{
 const heading=document.querySelector('.wr-heading>div')
 if(heading&&!heading.querySelector('.wallet-lookup'))mountWalletLookup(heading,{text:k=>k==='go'?say('查看详情','View details'):firstVisitText(k,locale),compact:true,detailURL:address=>walletDetailURL(address,new Set(board?.wallets?.map(r=>r.address)??[]))})
}

// Information architecture: keep data/source qualifications available, but don't
// make them a prerequisite to reaching the first result.
{
 const head=document.querySelector('.wr-heading>div')
 if(head&&rows){const lookup=head.parentElement.querySelector('.wallet-lookup');if(lookup){const d=node('details',undefined,'wr-ranking-lookup');d.append(node('summary',firstVisitText('lookup',locale)));lookup.before(d);d.append(lookup);const mq=matchMedia('(max-width:760px)');d.open=!mq.matches;mq.addEventListener('change',()=>{d.open=!mq.matches})}const h=head.querySelector('h1');if(h)h.textContent=t('ranking');const notes=[...head.querySelectorAll(':scope>p.muted,:scope>.wr-source')].filter(el=>!el.querySelector('[data-wr-text=researchOnly]'));if(notes.length){const d=node('details',undefined,'wr-ia-notes');d.append(node('summary',t('method')),...notes);head.append(d)}}
 if(head&&detail){const h=head.querySelector('h1');if(h)h.textContent=say('钱包详情','Wallet details');const form=head.querySelector('.wallet-lookup');if(form){const d=node('details',undefined,'wr-ia-other-wallet');d.append(node('summary',firstVisitText('lookup',locale)),form);head.append(d)}}
}

mountIANavigation()
if(rows){
 const heading=document.querySelector('.wr-heading'),head=heading?.firstElementChild,form=head?.querySelector('.wallet-lookup')
 if(form)heading.append(form.closest(".wr-ranking-lookup")??form)
 const modes=document.querySelector('.wr-discovery-modes'),context=document.querySelector('main>.site-context-strip')
 if(modes&&context)modes.append(context)
 for(const a of document.querySelectorAll('.ia-site-nav a[href="/wallet-research/"],.ia-site-desktop a[href="/wallet-research/"]')){const span=a.querySelector('span');if(span)span.textContent=t('ranking')}
}
{const short=detail?.dataset.walletDetail;document.title=(rows?t('ranking'):t('detail')+(short?' · '+short.slice(0,6)+'…'+short.slice(-4):''))+' | PolyEase Charts'}


// Use the published slices for the visible view. A gesture never resumes a pending follow action.
if(rows||detail)installPullRefresh(document,{
 locale:()=>locale,
 resolve(target){
  const surface=target.closest('section,.wr-heading,.wr-discovery-modes,[data-wallet-detail]')
  if(!surface||!surface.closest('main')||target.closest('.wr-curve,.wr-full-curve,dialog'))return null
  const mode=detail?'detail':discoveryMode
  return {surface,key:'wallet-research-'+mode,async refresh(signal){
   const options={refresh:true,signal}
   if(mode==='opportunities')return loadOpportunities(options)
   if(mode==='following')return (await Promise.all([loadOpportunities(options),loadFollows(options)])).every(Boolean)
   const reads=[load('profiles',applyProfiles,options),load('snapshot',applyBoard,options)]
   if(mode==='current')reads.push(loadObservation(options))
   else reads.push(loadResearchEvidence(options))
   if(mode==='detail')reads.push(load('delay',applyDelay,options))
   return (await Promise.all(reads)).every(Boolean)
  }}
 }
})
