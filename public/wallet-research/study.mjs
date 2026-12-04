import {buildDeepLink} from '../deeplink.mjs'
import {locale,translateEnglish} from '../i18n/runtime.mjs'
export const studyWords={
 studyTitle:['交易表现研究','交易表現研究','Trading performance research'],follow:['关注钱包','關注錢包','Follow wallet'],following:['已关注 · 取消','已關注 · 取消','Following · Unfollow'],weekly:['每周 Telegram 更新','每週 Telegram 更新','Weekly Telegram update'],openings:['Telegram 新开仓提醒（约每分钟检查，不自动下单）','Telegram 新開倉提醒（約每分鐘檢查，不自動下單）','Telegram new-position alerts (checked about every minute; no automatic orders)'],signInFollow:['登录后关注','登入後關注','Sign in to follow'],linkTelegram:['连接 Telegram','連接 Telegram','Connect Telegram'],followError:['操作未完成，请重试','操作未完成，請重試','Could not complete. Try again.'],followLimit:['最多关注20个钱包','最多關注20個錢包','Follow up to 20 wallets'],
 delayComparison:['同期收益对比','同期收益對比','Same-window return comparison'],delayComparisonNote:['延迟模拟是独立每日新仓实验的收益率相加，不是连续复利跟单；钱包收益包含全账户表现。钱包日收益为同期官方 PnL 差÷起点权益；官方边界采样与分钟K线相差不足1分钟；模型含1bp Builder Fee。','延遲模擬是獨立每日新倉實驗的報酬率相加，不是連續複利跟單；錢包報酬包含全帳戶表現。錢包日報酬為同期官方 PnL 差÷起點權益；官方邊界採樣與分鐘K線相差不足1分鐘；模型含1bp Builder Fee。','Sum of independent daily new-position experiments, not continuous compounded copying. Wallet return covers the whole account. Wallet daily return is the change in official PnL divided by starting equity. Sample boundaries are rounded down by less than a minute for candles. Includes 1bp builder fee.'],
 cycleTitle:['完整平仓记录','完整平倉紀錄','Completed position cycles'],cycleNote:['从零仓到平仓；净盈亏已扣成交费用，不含资金费。仅显示可还原的完整周期，最多100笔。','從零倉到平倉；淨盈虧已扣成交費用，不含資金費。僅顯示可還原的完整週期，最多100筆。','Flat-to-flat cycles, after trading fees, excluding funding. Only reconstructable complete cycles, up to 100 shown.'],opened:['开仓','開倉','Opened'],closed:['平仓','平倉','Closed'],duration:['持仓时长','持倉時長','Holding time'],avgExit:['平仓均价','平倉均價','Average exit'],cycleNet:['净盈亏（不含资金费）','淨盈虧（不含資金費）','Net PnL (excl. funding)'],positiveMonths:['盈利采样月','獲利採樣月','Positive sampled months'],oldestFill:['最早可见成交','最早可見成交','Oldest observed fill'],excludedMarkets:['无法还原标的','無法還原標的','Excluded markets'],monthlyPnl:['月度采样收益','月度採樣報酬','Monthly sampled PnL'],closedCount:['已平仓周期','已平倉週期','Closed cycles'],winRate:['样本胜率','樣本勝率','Sample win rate'],exLargest:['去除最大盈利周期后净盈亏','去除最大獲利週期後淨盈虧','PnL excluding largest win'],concentration:['最大盈利占总盈利','最大獲利占總獲利','Largest win / gross wins'],equityDD:['30天采样权益最大回撤','30天採樣權益最大回撤','30d sampled equity max drawdown'],medianHold:['中位持仓时间','中位持倉時間','Median holding time'],
 completeSample:['可用样本','可用樣本','Available sample'],partialSample:['部分样本 · 接口上限或成交顺序缺口','部分樣本 · 介面上限或成交順序缺口','Partial sample · API limit or fill continuity gaps'],studyScope:['主账户永续；权益回撤含出入金影响，不是纯策略回撤；月度收益使用月界前最近的官方样本（最多偏离8天），并非精确自然月。','主帳戶永續；權益回撤含出入金影響，不是純策略回撤；月度報酬使用月界前最近的官方樣本（最多偏離8天），並非精確自然月。','Main-account perps. Equity drawdown includes deposits/withdrawals. Monthly PnL uses the last observed samples before month boundaries (up to 8 days earlier), not exact calendar-month PnL.'],observedFrom:['本次观察起点','本次觀察起點','Current observation start'],observedPnl:['观察后可用官方采样 PnL','觀察後可用官方採樣 PnL','Observed-period sampled PnL'],observedNote:['观察起点可能因历史中断重置，不代表首次入选。','觀察起點可能因歷史中斷重置，不代表首次入選。','Observation start may reset after gaps; not first-ever selection.'],
 noNewPositions:['无新开仓','無新開倉','No new positions'],insufficient:['样本不足','樣本不足','Insufficient sample'],walletActual:['钱包同期','錢包同期','Wallet'],delay30Short:['延迟30秒','延遲30秒','30s delay'],delay5Short:['延迟5分钟','延遲5分鐘','5m delay'],daysCovered:['有效日','有效日','valid days'],sampleFills:['成交样本','成交樣本','Sample fills'],sampleOrders:['不同订单','不同訂單','Distinct orders'],positionCount:['持仓标的','持倉標的','Position markets'],maxLeverage:['最高当前杠杆','最高目前槓桿','Max current leverage'],dailyFills:['24h成交样本','24h成交樣本','24h sample fills'],notional:['持仓总名义价值','持倉總名義價值','Gross position notional'],unavailable:['暂无可用数据','暫無可用資料','Unavailable'],long:['多','多','Long'],short:['空','空','Short'],chartTrade:['图表','圖表','Chart'],day:['天','天','d']
}
const tr=k=>{const v=studyWords[k];return v?(locale==='zh-Hans'?v[0]:locale==='zh-Hant'?v[1]:translateEnglish(v[2],locale)):k}
const $=id=>document.getElementById(id),finite=Number.isFinite
const money=v=>finite(v)?(v<0?'-':'')+'$'+Math.abs(v).toLocaleString('en-US',{maximumFractionDigits:2,minimumFractionDigits:2}):'—'
const pct=v=>finite(v)?(v>=0?'+':'')+v.toFixed(2)+'%':'—'
// Rates, shares and drawdowns are magnitudes, not returns: no sign.
const share=v=>finite(v)?v.toFixed(2)+'%':'—'
const date=t=>finite(t)?new Date(t).toISOString().replace('T',' ').slice(0,16)+' UTC':'—'
const duration=v=>!finite(v)?'—':v>=86400000?(v/86400000).toFixed(1)+'d':v>=3600000?(v/3600000).toFixed(1)+'h':(v/60000).toFixed(1)+'m'
function node(tag,text,cls){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n}
let study={},windows={},observation={},profileData={}
async function load(name,apply){for(const path of ['/wallet-research/live/'+name+'.json','/wallet-research/'+name+'.json'])try{const r=await fetch(path,{cache:'no-cache',signal:AbortSignal.timeout(8000)});if(!r.ok)continue;apply(await r.json());return}catch{}}
export const researchEvidence=()=>({study,windows})
const evidenceChanged=()=>document.dispatchEvent(new Event('wr-evidence-changed'))
const detail=document.querySelector('[data-wallet-detail]'),address=detail?.dataset.walletDetail
function selectWindow(a,n){return windows[a]?.[String(n)]}
function comparison(a,n,compact=false){
 const x=selectWindow(a,n),box=node('div',undefined,compact?'wr-compare-compact':'wr-compare-window')
 box.append(node('b',n+' '+tr('day')))
 if(!x){box.append(node('span',tr('insufficient'),'muted'));return box}
 const entries=[[tr('walletActual'),x.wallet_return_pct],[tr('delay30Short'),x['30s']],[tr('delay5Short'),x['5m']]]
 for(const [label,v] of entries){const row=node('span',undefined,'wr-compare-value');row.append(node('small',label),node('strong',finite(v)?pct(v):'—'));row.lastChild.dataset.direction=finite(v)?v>=0?'up':'down':'';box.append(row)}
 if(x.status!=='available')box.append(node('small',tr(x.status==='no_new_positions'?'noNewPositions':'insufficient')+' · '+x.valid_days+'/'+x.required_days+' '+tr('daysCovered'),'muted'))
 if(!compact&&finite(x.actual_start_ms)&&finite(x.actual_end_ms))box.append(node('small',date(x.actual_start_ms)+' → '+date(x.actual_end_ms),'muted'))
 return box
}
function renderComparisons(){
 for(const el of document.querySelectorAll('[data-wr-compare]')){const a=el.closest('[data-wallet]')?.dataset.wallet;const selected=document.querySelector('[data-period][aria-pressed=true]')?.dataset.period,n=selected==='day'?1:selected==='week'?7:30;el.replaceChildren(comparison(a,n,true))}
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
  button.onclick=async()=>{if(!session){try{sessionStorage.setItem('charts.wallet.follow.return',location.pathname+location.search)}catch{};location.href='/account/#wallet-follows';return}button.disabled=true;try{state=await request('wallet-follows',{address,follow:!current,weekly:false});render()}catch{button.disabled=false;root.textContent=tr('followError')}}
  if(!current)return
  const label=node('label'),check=node('input');check.type='checkbox';check.checked=!!current.weekly;check.disabled=!state.telegram.linked
  label.append(check,document.createTextNode(' '+tr('weekly')));root.append(label)
  const openingLabel=node('label'),openingCheck=node('input');openingCheck.type='checkbox';openingCheck.checked=current.open_since!=null;openingCheck.disabled=!state.telegram.linked
  openingLabel.append(openingCheck,document.createTextNode(' '+tr('openings')));root.append(openingLabel)
  openingCheck.onchange=async()=>{openingCheck.disabled=check.disabled=true;try{state=await request('wallet-follows',{address,follow:true,weekly:!!current.weekly,openings:openingCheck.checked});render()}catch{render();root.append(node('span',tr('followError')))}}
  if(!state.telegram.linked){const a=node('a',tr('linkTelegram'));a.href='/account/#notifications';a.onclick=()=>{try{sessionStorage.setItem('charts.wallet.follow.return',location.pathname+location.search)}catch{}};root.append(a)}
  check.onchange=async()=>{check.disabled=openingCheck.disabled=true;try{state=await request('wallet-follows',{address,follow:true,weekly:check.checked});render()}catch{render();root.append(node('span',tr('followError')))}}
 }
 try{session=await request('session');state=await request('wallet-follows')}catch{session=null}
 render()
}
void load('study',d=>{if(d.schema!=='charts.wallet-study.v1')throw Error('schema');study=d.wallets;renderStudy();evidenceChanged()})
if(detail){renderStudy();void load('profiles',d=>{if(d.schema!=='charts.wallet-profiles.v1')throw Error('schema');profileData=d.wallets;renderStudy()});void load('observation',d=>{if(d.schema!=='charts.wallet-observation.v1')throw Error('schema');observation=d.wallets;renderStudy()});void followUI()}
renderComparisons();void load('delay-windows',d=>{if(d.schema!=='charts.wallet-delay-windows.v1')throw Error('schema');windows=d.wallets;renderComparisons();evidenceChanged()})
document.querySelectorAll('[data-period]').forEach(b=>b.addEventListener('click',()=>queueMicrotask(renderComparisons)))
document.addEventListener('wr-period-changed',renderComparisons)
