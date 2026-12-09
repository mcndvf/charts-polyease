import {windowDays,copyEvidence,resolutionCounts} from './copy-metrics.mjs'
import {readPageSession} from '../page-session.mjs'
import {loadWalletData as load} from './data-reader.mjs?v=3'
import {buildDeepLink} from '../deeplink.mjs'
import {locale,pick} from './i18n.mjs?v=site-i18n-20261207'
import {signInURL,openTelegramLink} from './follow-intent.mjs?v=unified-login-20261206'
import {rememberPendingFollow,resumePendingFollow} from '../follow-notifications.mjs?v=1'
export const studyWords={
 studyTitle:['交易表现研究','交易表現研究','Trading performance research'],follow:['关注钱包','關注錢包','Follow wallet'],following:['已关注 · 取消','已關注 · 取消','Following · Unfollow'],weekly:['每周 Telegram 更新','每週 Telegram 更新','Weekly Telegram update'],openings:['Telegram 新开仓及平仓提醒（约每分钟检查，不自动下单）','Telegram 新開倉及平倉提醒（約每分鐘檢查，不自動下單）','Telegram opening and closing alerts (checked about every minute; no automatic orders)'],signInFollow:['登录后关注','登入後關注','Sign in to follow'],linkTelegram:['连接 Telegram','連接 Telegram','Connect Telegram'],followError:['操作未完成，请重试','操作未完成，請重試','Could not complete. Try again.'],followLimit:['最多关注20个钱包','最多關注20個錢包','Follow up to 20 wallets'],
 replication:['完整平仓复现（近似）','完整平倉複現（近似）','Closed-cycle replay (approx.)'],replicationCycles:['近 {n} 个已平仓周期','近 {n} 個已平倉週期','Last {n} closed cycles'],replicationResolution:['1 分钟 K 线占 {p}%，其余为 5/15 分钟（实际延迟更长）',"1 分鐘 K 線佔 {p}%，其餘為 5/15 分鐘（實際延遲更長）",'{p}% at 1-minute bars; older cycles use 5/15-minute bars (longer effective delay)'],leaderCycles:['领头逐笔','領頭逐筆','Leader per-cycle'],replicationWinShort:['盈利周期','獲利週期','profitable'],replicationWin:['30秒跟单仍盈利的周期','30秒跟單仍獲利的週期','Cycles still profitable at 30s'],replicationCapture:['30秒复现率','30秒複現率','30s capture'],replicationNote:['按领头每个已平仓周期的首次开仓和最终平仓时间，假设跟单者延迟 30 秒或 5 分钟在下一根 K 线开盘价进出（近 3 天用 1 分钟，较早用 5/15 分钟），同方向、不加杠杆的收益率相加；已扣吃单手续费、滑点和 1bp Builder Fee，双方都不含资金费。分批加减仓按首次开仓和最终平仓近似。仅供研究，不代表未来收益。','依領頭每個已平倉週期的首次開倉與最終平倉時間，假設跟單者延遲 30 秒或 5 分鐘於下一根 K 線開盤價進出（近 3 天用 1 分鐘，較早用 5/15 分鐘），同方向、不加槓桿的報酬率相加；已扣吃單手續費、滑價與 1bp Builder Fee，雙方均不含資金費。分批加減倉以首次開倉與最終平倉近似。僅供研究，不代表未來報酬。','For each closed leader cycle, a follower enters and exits at the next bar open (1-minute for the last ~3 days, 5/15-minute before that) 30 seconds or 5 minutes after the leader’s first open and final close; unlevered returns are summed after taker fees, slippage and the 1bp builder fee, with funding excluded on both sides. Scaled entries are approximated. Research only; not a forecast.'],
 delayComparison:['每日新仓模拟','每日新倉模擬','Daily new-position simulation'],delayComparisonNote:['延迟模拟是独立每日新仓实验的收益率相加，不是连续复利跟单；钱包收益包含全账户表现。钱包日收益为同期官方 PnL 差÷起点权益；官方边界采样与分钟K线相差不足1分钟；模型含1bp Builder Fee。','延遲模擬是獨立每日新倉實驗的報酬率相加，不是連續複利跟單；錢包報酬包含全帳戶表現。錢包日報酬為同期官方 PnL 差÷起點權益；官方邊界採樣與分鐘K線相差不足1分鐘；模型含1bp Builder Fee。','Sum of independent daily new-position experiments, not continuous compounded copying. Wallet return covers the whole account. Wallet daily return is the change in official PnL divided by starting equity. Sample boundaries are rounded down by less than a minute for candles. Includes 1bp builder fee.'],
 cycleTitle:['完整平仓记录','完整平倉紀錄','Completed position cycles'],cycleNote:['从零仓到平仓；净盈亏已扣成交费用，不含资金费。仅显示可还原的完整周期，最多100笔。','從零倉到平倉；淨盈虧已扣成交費用，不含資金費。僅顯示可還原的完整週期，最多100筆。','Flat-to-flat cycles, after trading fees, excluding funding. Only reconstructable complete cycles, up to 100 shown.'],opened:['开仓','開倉','Opened'],closed:['平仓','平倉','Closed'],duration:['持仓时长','持倉時長','Holding time'],avgExit:['平仓均价','平倉均價','Average exit'],cycleNet:['净盈亏（不含资金费）','淨盈虧（不含資金費）','Net PnL (excl. funding)'],positiveMonths:['盈利采样月','獲利採樣月','Positive sampled months'],oldestFill:['最早可见成交','最早可見成交','Oldest observed fill'],excludedMarkets:['无法还原标的','無法還原標的','Excluded markets'],monthlyPnl:['月度采样收益','月度採樣報酬','Monthly sampled PnL'],closedCount:['已平仓周期','已平倉週期','Closed cycles'],winRate:['样本胜率','樣本勝率','Sample win rate'],exLargest:['去除最大盈利周期后净盈亏','去除最大獲利週期後淨盈虧','PnL excluding largest win'],concentration:['最大盈利占总盈利',"最大獲利佔總獲利",'Largest win / gross wins'],equityDD:['30天采样权益最大回撤','30天採樣權益最大回撤','30d sampled equity max drawdown'],medianHold:['中位持仓时间','中位持倉時間','Median holding time'],
 completeSample:['可用样本','可用樣本','Available sample'],partialSample:['部分样本 · 接口上限或成交顺序缺口','部分樣本 · 介面上限或成交順序缺口','Partial sample · API limit or fill continuity gaps'],studyScope:['主账户永续；权益回撤含出入金影响，不是纯策略回撤；月度收益使用月界前最近的官方样本（最多偏离8天），并非精确自然月。','主帳戶永續；權益回撤含出入金影響，不是純策略回撤；月度報酬使用月界前最近的官方樣本（最多偏離8天），並非精確自然月。','Main-account perps. Equity drawdown includes deposits/withdrawals. Monthly PnL uses the last observed samples before month boundaries (up to 8 days earlier), not exact calendar-month PnL.'],observedFrom:['本次观察起点','本次觀察起點','Current observation start'],observedPnl:['观察后可用官方采样 PnL','觀察後可用官方採樣 PnL','Observed-period sampled PnL'],observedNote:['观察起点可能因历史中断重置，不代表首次入选。','觀察起點可能因歷史中斷重置，不代表首次入選。','Observation start may reset after gaps; not first-ever selection.'],
 noNewPositions:['无新开仓','無新開倉','No new positions'],insufficient:['样本不足','樣本不足','Insufficient sample'],walletActual:['钱包同期','錢包同期','Wallet'],delay30Short:['延迟30秒','延遲30秒','30s delay'],delay5Short:['延迟5分钟','延遲5分鐘','5m delay'],daysCovered:['有效日','有效日','valid days'],sampleFills:['成交样本','成交樣本','Sample fills'],sampleOrders:['不同订单','不同訂單','Distinct orders'],positionCount:['持仓标的','持倉標的','Position markets'],maxLeverage:['最高当前杠杆','最高目前槓桿','Max current leverage'],dailyFills:['24h成交样本','24h成交樣本','24h sample fills'],notional:['持仓总名义价值','持倉總名義價值','Gross position notional'],unavailable:['暂无可用数据','暫無可用資料','Unavailable'],long:['多','多','Long'],short:['空','空','Short'],chartTrade:['图表','圖表','Chart'],day:['天','天','d']
}
const tr=k=>{const v=studyWords[k];return v?pick(v[0],v[2],v[1]):k}
const $=id=>document.getElementById(id),finite=Number.isFinite
const money=v=>finite(v)?(v<0?'-':'')+'$'+Math.abs(v).toLocaleString('en-US',{maximumFractionDigits:2,minimumFractionDigits:2}):'—'
const pct=v=>finite(v)?(v>=0?'+':'')+v.toFixed(4)+'%':'—'
// Rates, shares and drawdowns are magnitudes, not returns: no sign.
const share=v=>finite(v)?v.toFixed(2)+'%':'—'
const date=t=>finite(t)?new Date(t).toISOString().replace('T',' ').slice(0,16)+' UTC':'—'
const duration=v=>!finite(v)?'—':v>=86400000?(v/86400000).toFixed(1)+'d':v>=3600000?(v/3600000).toFixed(1)+'h':(v/60000).toFixed(1)+'m'
function node(tag,text,cls){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n}
let study={},windows={},observation={},profileData={},replication={},replicationPending=new Set(),windowsLoaded=false,replicationLoaded=false

export const researchEvidence=()=>({study,windows,replication,replicationPending,windowsLoaded,replicationLoaded})
const evidenceChanged=()=>document.dispatchEvent(new Event('wr-evidence-changed'))
const detail=document.querySelector('[data-wallet-detail]'),address=detail?.dataset.walletDetail
function selectWindow(a,n){return windows[a]?.[String(n)]}
function comparison(a,n,compact=false){
 const x=selectWindow(a,n),box=node('div',undefined,compact?'wr-compare-compact':'wr-compare-window')
 box.append(node('b',n===null?pick('每日新仓模拟','Daily new-position simulation'):n+' '+tr('day')+' · '+pick('每日新仓模拟','Daily new-position simulation')))
 if(n===null){box.append(node('small',pick('仅支持1/7/30天','Available for 1/7/30 days only'),'muted'));return box}
 if(!x){box.append(node('span',windowsLoaded?pick('尚未计算','Not calculated','尚未計算'):pick('加载中','Loading','載入中'),'muted'));return box}
 const evidence=researchEvidence(),period=({1:'day',7:'week',30:'month'})[n];const entries=[[tr('walletActual'),x.wallet_return_pct],[tr('delay30Short'),copyEvidence(a,period,'delay30',evidence).value],[tr('delay5Short'),copyEvidence(a,period,'delay5',evidence).value]]
 for(const [label,v] of entries){const row=node('span',undefined,'wr-compare-value');row.append(node('small',label),node('strong',finite(v)?pct(v):'—'));row.lastChild.dataset.direction=finite(v)?v>=0?'up':'down':'';box.append(row)}
 if(x.status==='available')box.append(node('small',x.valid_days+'/'+x.required_days+' '+tr('daysCovered')+' · '+pick('1分钟K线近似成交','Approx. execution using 1-minute bars'),'muted'))
 if(x.status!=='available'){
  const label=x.status==='no_new_positions'?tr('noNewPositions'):x.latest_status==='unavailable'?pick('最新日数据暂不可用','Latest day unavailable','最新日資料暫不可用'):x.latest_status==='pending'?pick('等待计算','Awaiting calculation','等待計算'):x.continuity_gap?pick('样本时间不连续','Discontinuous samples','樣本時間不連續'):x.failed_days>0?pick('部分数据暂不可用','Some data unavailable','部分資料暫不可用'):pick('数据积累中','Accumulating data','資料累積中');
  box.append(node('small',label+' · '+x.valid_days+'/'+x.required_days+' '+tr('daysCovered')+(x.failed_days?' · '+pick('失败','Failed')+' '+x.failed_days:'')+(x.pending_days?' · '+pick('尚待收集','Pending data')+' '+x.pending_days:''),'muted'));
 }
 if(finite(x.actual_start_ms)&&finite(x.actual_end_ms))box.append(node('small',date(x.actual_start_ms)+' → '+date(x.actual_end_ms),'muted'))
 return box
}
// Copy replication over the leader's recent closed cycles: available without waiting
// for the forward delay windows to accumulate.
function resolutionLabel(r){
 const c=resolutionCounts(r)
 if(!c)return finite(r?.one_minute_share)?tr('replicationResolution').replace('{p}',Math.round(r.one_minute_share*100)):pick('K线精度待更新','Bar resolution pending')
 return pick('K线周期数：','Cycles by bar resolution: ')+'1m '+c.one+' · 5m '+c.five+' · 15m '+c.fifteen+' · '+pick('混合 ','Mixed ')+c.mixed+(c.unknown?' · '+pick('未知 ','Unknown ')+c.unknown:'')
}
function replicationBox(a,compact=false){
 // Fewer than five comparable cycles is not evidence either way; fall back.
 const r=replication[a],ev=researchEvidence()
 const box=node('div',undefined,compact?'wr-compare-compact wr-replication':'wr-compare-window wr-replication'),d30=r?.delays?.['30s'],d5=r?.delays?.['5m']
 if(!(r?.evaluated>=5)){
  const evidence=copyEvidence(a,'month','rep30',ev)
  box.append(node('small',pick('完整平仓复现 · 近似','Closed-cycle replay · approximate'),'muted'),node('small',({loading:pick('加载中','Loading'),pending:pick('待计算','Pending'),unavailable:pick('计算失败','Calculation failed'),insufficient:pick('样本不足','Insufficient sample')})[evidence.status]+' · '+evidence.count+'/5','muted'))
  return box
 }

 if(compact){
  // Two lines keep ranking rows dense: follower results first, leader and hit rate second.
  const line=node('span',undefined,'wr-replication-line')
  for(const [label,v] of [['30s',copyEvidence(a,'month','rep30',ev).value],['5m',copyEvidence(a,'month','rep5',ev).value]]){const s=node('strong',label+' '+(finite(v)?pct(v):'—'));s.dataset.direction=finite(v)?v>=0?'up':'down':'';line.append(s)}
  const share=finite(d30?.profitable_share)?Math.round(d30.profitable_share*100)+'%':'—'
  box.append(node('small',pick('完整平仓复现 · 近似','Closed-cycle replay · approximate')+(replicationPending.has(a)?' · '+pick('待更新','Update pending','待更新'):''),'muted'),line,node('small',tr('leaderCycles')+' '+(finite(r.leader_sum_pct)?pct(r.leader_sum_pct):'—')+' · '+tr('replicationWinShort')+' '+share+' · n='+r.evaluated+'/'+r.sampled,'muted'),node('small',resolutionLabel(r)+' · '+pick('均为近似成交价','All execution prices approximate'),'muted'))
  return box
 }
 box.append(node('b',tr(compact?'replicationCycles':'replication').replace('{n}',r.evaluated)+(replicationPending.has(a)?' · '+pick('待更新','Update pending','待更新'):'')))
 for(const [label,v] of [[tr('leaderCycles'),r.leader_sum_pct],[tr('delay30Short'),copyEvidence(a,'month','rep30',ev).value],[tr('delay5Short'),copyEvidence(a,'month','rep5',ev).value]]){const row=node('span',undefined,'wr-compare-value');row.append(node('small',label),node('strong',finite(v)?pct(v):'—'));row.lastChild.dataset.direction=finite(v)?v>=0?'up':'down':'';box.append(row)}
 const share=finite(d30?.profitable_share)?Math.round(d30.profitable_share*100)+'%':'—'
 box.append(node('small',tr('replicationWin')+' '+share+(finite(d30?.capture)?' · '+tr('replicationCapture')+' '+Math.round(d30.capture*100)+'%':''),'muted'))
 if(!compact){box.append(node('small',pick('历史平仓近似模拟（不随排名周期变化）','Approximate historical closed-cycle replay (independent of ranking period)'),'muted'),node('small',tr('replicationCycles').replace('{n}',r.evaluated)+(r.sampled<r.cycles?' / '+r.cycles:'')+' · '+resolutionLabel(r),'muted'),node('p',tr('replicationNote'),'muted wr-replication-note'))}
 return box
}
function renderComparisons(){
 const head=document.querySelector('th.wr-delay-compare-cell');if(head){head.replaceChildren(node('span',pick('每日新仓模拟 / 完整平仓复现','Daily new-position / closed-cycle replay')),node('small',' 30s / 5m'))}
 for(const el of document.querySelectorAll('[data-wr-compare]')){const a=el.closest('[data-wallet]')?.dataset.wallet;const selected=document.querySelector('[data-period][aria-pressed=true]')?.dataset.period,n=windowDays(selected??'month');const r=replicationBox(a,true);el.replaceChildren(comparison(a,n,true));if(r)el.append(r)}
 const holder=$('wr-delay-windows');if(holder&&address){let box=$('wr-replication');const r=replicationBox(address);if(r){if(!box){box=node('div');box.id='wr-replication';holder.before(box)}box.replaceChildren(r)}}
 if($('wr-delay-windows'))$('wr-delay-windows').replaceChildren(...[1,7,30].map(n=>comparison(address,n)))
}
function renderStudy(){
 if(!address)return
 const r=study[address],p=profileData[address],pos=p?.positions?.data?.positions??[],f=p?.fills?.data
 const grid=$('wr-study-metrics');if(!grid)return
 grid.replaceChildren()
 const m=r?.metrics
 for(const [k,v] of [['closedCount',m?.closed??'—'],['winRate',finite(m?.win_rate)?share(m.win_rate*100):'—'],['exLargest',money(m?.ex_largest_win)],['concentration',finite(m?.largest_win_share)?share(m.largest_win_share*100):'—'],['equityDD',finite(r?.equity_drawdown)?share(r.equity_drawdown*100):'—'],['medianHold',duration(m?.median_hold_ms)]]){
  const cell=node('div',undefined,'wr-study-metric');cell.append(node('small',tr(k)),node('strong',String(v)));grid.append(cell)
 }
 $('wr-study-coverage').textContent=(r?(r.complete?tr('completeSample'):tr('partialSample'))+' · '+date(r.start_ms)+' → '+date(r.end_ms)+' · '+tr('sampleFills')+' '+r.fill_count+' · '+tr('sampleOrders')+' '+r.order_count+' · '+tr('oldestFill')+' '+date(r.oldest_fill_ms)+(r.excluded_markets?.length?' · '+tr('excludedMarkets')+' '+r.excluded_markets.join(', '):'')+'. ':tr('unavailable')+'. ')+tr('studyScope')
 const max=pos.reduce((n,p)=>finite(p.leverage)?Math.max(n,p.leverage):n,0),notional=pos.reduce((n,p)=>n+(finite(p.notional)?Math.abs(p.notional):0),0)
 $('wr-trade-features').replaceChildren(...[[tr('dailyFills'),f?.sample_count??'—'],[tr('positionCount'),p?.positions?pos.length:'—'],[tr('maxLeverage'),max?max+'×':'—'],[tr('notional'),p?.positions?money(notional):'—']].map(([k,v])=>node('span',k+' · '+v,'wr-feature-tag')))
 const obs=observation[address]?.observed_from_ms,pnl=p?.portfolio?.data?.allTime?.pnl??[],after=pnl.filter(x=>x[0]>=obs)
 $('wr-observation').textContent=finite(obs)?tr('observedFrom')+' '+date(obs)+' · '+tr('observedNote')+(after.length>1?' · '+tr('observedPnl')+' '+money(after.at(-1)[1]-after[0][1])+' ('+date(after[0][0])+' → '+date(after.at(-1)[0])+')':''):''
 const body=$('wr-cycle-rows');body.replaceChildren()
 for(const t of r?.trades??[]){const row=node('tr'),url=buildDeepLink({coin:t.coin,period:Date.now()-t.opened_at>3*86400000?'1h':t.hold_ms<7200000?'5m':t.hold_ms<172800000?'15m':'1h',t:t.opened_at,ref:'trade',view:'trigger'}),link=node('a',tr('chartTrade'),'wr-action');link.href=url+'&research_wallet='+address;for(const v of [t.coin,tr(t.side),date(t.opened_at),date(t.closed_at),duration(t.hold_ms),money(t.avg_entry),money(t.avg_exit),money(t.net_before_funding),link]){const td=node('td');if(v instanceof Node)td.append(v);else td.textContent=v;row.append(td)}body.append(row)}
 if(!body.children.length){const row=node('tr'),td=node('td',tr('unavailable'));td.colSpan=9;row.append(td);body.append(row)}
 const monthly=$('wr-monthly');monthly.replaceChildren(...(r?.monthly??[]).map(m=>{const el=node('div',undefined,'wr-month');el.append(node('small',m.month),node('strong',money(m.pnl)));el.dataset.direction=m.pnl>=0?'up':'down';el.title=date(m.start_ms)+' → '+date(m.end_ms);return el}));if(!monthly.children.length)monthly.textContent=tr('insufficient');else monthly.prepend(node('div',tr('positiveMonths')+' '+r.monthly.filter(m=>m.pnl>0).length+'/'+r.monthly.length,'wr-feature-tag'))
}
async function followUI(){
 const button=$('wr-follow'),root=$('wr-follow-state');if(!button||!root)return
 let session=null,state=null
 const request=async(path,body)=>{const r=await fetch('/account/api/'+path,{method:body?'POST':'GET',headers:{...(session?{'X-Charts-Session':session.binding}:{}),...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined,cache:'no-store'});if(!r.ok)throw Error('request failed');return r.json()}
 function render(){
  button.disabled=false;root.hidden=false;root.replaceChildren()
  const current=state?.wallets.find(w=>w.address===address)
  button.textContent=tr(!session?'signInFollow':current?'following':'follow')
  button.onclick=async()=>{if(!session){rememberPendingFollow(address);location.href=signInURL(location.pathname+location.search+location.hash);return}button.disabled=true;try{state=await request('wallet-follows',{address,follow:!current,weekly:false});render()}catch{button.disabled=false;root.textContent=tr('followError')}}
  if(!current)return
  const label=node('label'),check=node('input');check.type='checkbox';check.checked=!!current.weekly;check.disabled=!state.telegram.linked
  label.append(check,document.createTextNode(' '+tr('weekly')));root.append(label)
  const siteLabel=node('label'),siteCheck=node('input');siteCheck.type='checkbox';siteCheck.checked=current.site_since!=null;siteLabel.append(siteCheck,document.createTextNode(' '+pick('站内开平仓提醒','In-app position alerts','站內開平倉提醒')));root.append(siteLabel)
  siteCheck.onchange=async()=>{siteCheck.disabled=true;try{state=await request('wallet-follows',{address,follow:true,weekly:!!current.weekly,site:siteCheck.checked});render()}catch{render();root.append(node('span',tr('followError')))}}
  const openingLabel=node('label'),openingCheck=node('input');openingCheck.type='checkbox';openingCheck.checked=current.open_since!=null;openingCheck.disabled=!state.telegram.linked
  openingLabel.append(openingCheck,document.createTextNode(' '+tr('openings')));root.append(openingLabel)
  openingCheck.onchange=async()=>{openingCheck.disabled=check.disabled=true;try{state=await request('wallet-follows',{address,follow:true,weekly:!!current.weekly,openings:openingCheck.checked});render()}catch{render();root.append(node('span',tr('followError')))}}
  if(!state.telegram.linked){const a=node('button',tr('linkTelegram'));a.type='button';a.className='wr-link-telegram';a.onclick=async()=>{a.disabled=true;try{await openTelegramLink(session.binding)}catch{root.append(node('span',tr('followError')))}finally{a.disabled=false}};root.append(a)}
  check.onchange=async()=>{check.disabled=openingCheck.disabled=true;try{state=await request('wallet-follows',{address,follow:true,weekly:check.checked});render()}catch{render();root.append(node('span',tr('followError')))}}
 }
 try{session=await readPageSession();state=await request('wallet-follows')}catch{session=null}
 if(session?.binding){try{if(await resumePendingFollow((path,_method,body)=>request(path,body)))state=await request('wallet-follows')}catch{}}
 render()
}
export async function loadResearchEvidence(options){
 const reads=[
  load('study',d=>{if(d.schema!=='charts.wallet-study.v1')throw Error('schema');study=d.wallets;renderStudy();evidenceChanged()},options),
  load('replication',d=>{if(d.schema!=='charts.wallet-replication.v1')throw Error('schema');replication=d.wallets??{};replicationPending=new Set(d.pending??[]);replicationLoaded=true;renderComparisons();evidenceChanged()},options),
  load('delay-windows',d=>{if(d.schema!=='charts.wallet-delay-windows.v1')throw Error('schema');windows=d.wallets;windowsLoaded=true;renderComparisons();evidenceChanged()},options)
 ]
 if(detail)reads.push(
  load('profiles',d=>{if(d.schema!=='charts.wallet-profiles.v1')throw Error('schema');profileData=d.wallets;renderStudy()},options),
  load('observation',d=>{if(d.schema!=='charts.wallet-observation.v1')throw Error('schema');observation=d.wallets;renderStudy()},options)
 )
 return (await Promise.all(reads)).every(Boolean)
}
if(detail){renderStudy();void followUI()}
renderComparisons();void loadResearchEvidence()
document.querySelectorAll('[data-period]').forEach(b=>b.addEventListener('click',()=>queueMicrotask(renderComparisons)))
document.addEventListener('wr-period-changed',renderComparisons)
