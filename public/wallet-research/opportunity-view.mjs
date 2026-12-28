import {entryExplanation,snapshotAge,evidenceLimits,marketSummary,unknown} from './plain-language.mjs?v=1'
import {pick,locale} from './i18n.mjs?v=site-i18n-20261207'
import {positionResearchLink} from './position-layout.mjs'
const t=(a,b)=>pick(a,b)
const el=(tag,txt,cls)=>{const n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;if(cls)n.className=cls;return n}
const finite=Number.isFinite, pct=(v,d=1)=>finite(v)?(v>0?'+':'')+v.toFixed(d)+'%':'—', rate=v=>finite(v)?(100*v).toFixed(1)+'%':'—'
const money=v=>finite(v)?(v<0?'−':'')+'$'+Math.abs(v).toLocaleString(locale,{notation:'compact',maximumFractionDigits:2}):'—'
const price=v=>finite(v)?v.toLocaleString(locale,{maximumFractionDigits:8}):'—'
const stamp=v=>finite(v)?new Date(v).toLocaleString(locale):'—'
const age=v=>finite(v)?Math.max(0,Math.floor((Date.now()-v)/60000))+' '+t('分钟','min'):'—'
const short=a=>a.slice(0,8)+'…'+a.slice(-6)
const sideLabel=s=>s==='long'?t('多头','Long'):s==='short'?t('空头','Short'):t('方向分歧','Mixed')
const tone=s=>s==='long'?'up':s==='short'?'down':''
const sideNode=(s,txt)=>{const n=el('strong',txt??sideLabel(s));n.dataset.direction=tone(s);return n}
const n=(m,s,key='counts')=>m[key]?.[s]??0
const sum=(m,key)=>n(m,'long',key)+n(m,'short',key)
const median=xs=>{const a=xs.filter(finite).sort((x,y)=>x-y);return a.length?(a[Math.floor((a.length-1)/2)]+a[Math.floor(a.length/2)])/2:null}
const majority=m=>n(m,'long')>n(m,'short')?'long':n(m,'short')>n(m,'long')?'short':null
function metric(label,value){const e=el('div',undefined,'wr-op-metric');e.append(el('small',label,'muted'),el('strong',value));return e}
function bars(m,key='counts'){
 const a=n(m,'long',key),b=n(m,'short',key),total=a+b,root=el('div',undefined,'wr-op-consensus'),labels=el('div',undefined,'wr-op-between'),track=el('div',undefined,'wr-op-track')
 labels.append(sideNode('long',t('多 ','Long ')+a),sideNode('short',t('空 ','Short ')+b))
 if(total){const long=el('span'),short=el('span');long.style.width=100*a/total+'%';short.style.width=100*b/total+'%';track.append(long,short)}
 root.append(labels,track);return root
}
function validation(m){
 const v=m.direction&&m.validation?.[m.direction];return v?.validated?v:null
}
function currentCandidate(m){if(!m.candidate||!dataFresh(m))return false;const q=m.wallets.filter(w=>w.history.qualified&&!w.partial&&Date.now()-w.at<=30*60000),same=q.filter(w=>w.side===m.direction);return same.length>=2&&same.length*3>=q.length*2&&m.flow[2].intersection?.[m.direction]?.some(v=>same.some(w=>w.address===v.address))}
function status(m){return validation(m)&&currentCandidate(m)?t('样本外验证通过 · 当前条件满足','Out-of-sample validated · condition met'):currentCandidate(m)?t('研究条件满足 · 待验证','Research conditions met · validation pending'):sum(m,'qualified')?t('继续观察 · 证据或时效不足','Observe · insufficient evidence or freshness'):t('继续观察 · 历史证据不足','Observe · insufficient historical evidence')}
function directionText(m){
 const q=sum(m,'qualified'),total=sum(m,'counts')
 if(!total)return t('暂无观察持仓','No observed positions')
 if(q===1)return n(m,'long','qualified')?t('仅1个历史证据合格的钱包持多','One historically qualified wallet is long'):t('仅1个历史证据合格的钱包持空','One historically qualified wallet is short')
 if(m.direction)return t('历史证据合格钱包方向一致 · ','Historically qualified wallets agree · ')+sideLabel(m.direction)
 if(q>1)return t('历史证据合格钱包方向不一致','Historically qualified wallets disagree')
 return majority(m)?t('持仓人数偏','Position count leans ')+sideLabel(majority(m)):t('持仓方向分歧','Mixed positions')
}
const flowNet=(f,s,key='totals')=>{const a=f?.[key]?.[s];return a?a.open+a.add-a.reduce-a.close:null}
function evidenceLines(m){
 const f=m.flow[2],q=sum(m,'qualified'),l=n(m,'long'),sh=n(m,'short'),lc=f.intersection?.long??[],sc=f.intersection?.short??[]
 const refs=[]
 refs.push(t('持仓钱包 多/空 ','Position wallets L/S ')+l+'/'+sh+' · '+t('持仓金额（含杠杆） ','Position value (incl. leverage) ')+money(m.notionals.long)+' / '+money(m.notionals.short))
 refs.push(t('历史证据合格钱包近期同向开仓或加仓（多/空） ','Qualified wallets with recent same-side openings/additions (L/S) ')+(f.qualified_coverage?.long?lc.length:unknown())+'/'+(f.qualified_coverage?.short?sc.length:unknown())+' · '+t('全部4小时净增减仓金额 多/空 ','All 4h net position changes L/S ')+(f.coverage?money(flowNet(f,'long'))+' / '+money(flowNet(f,'short')):unknown()))
 const conflicts=[]
 if(l+sh&&Math.sign(l-sh)*Math.sign(m.notionals.long-m.notionals.short)<0)conflicts.push(t('人数较多的一方，持仓金额反而较小','The more numerous side has less position value'))
 if(f.coverage&&Math.sign(m.notionals.long-m.notionals.short)*Math.sign(flowNet(f,'long')-flowNet(f,'short'))<0)conflicts.push(t('原有持仓金额与近期增减仓方向不一致','Existing positions and recent changes point in different directions'))
 if(q===1&&((n(m,'long','qualified')&&sh>l)||(n(m,'short','qualified')&&l>sh)))conflicts.push(t('唯一历史证据合格的钱包与多数钱包方向相反','The only historically qualified wallet opposes the majority'))
 if(q<2)conflicts.push(t('历史证据合格的钱包不足2个','Fewer than two historically qualified wallets'))
 if(!dataFresh(m))conflicts.push(t('部分数据较旧，不能作为当前机会依据','Data too old for a current opportunity'))
 return {refs,conflicts}
}
function dataFresh(m){return m.flow[2].end!=null&&Date.now()-m.flow[2].end<=15*60000&&m.wallets.some(w=>w.timely&&Date.now()-w.at<=30*60000)}
function foldRaw(refs){const d=el('details',undefined,'wr-plain-fold');d.append(el('summary',t('查看原始统计数字','View underlying statistics')),el('small',refs.join(' · ')));return d}
function evidenceBlock(m,compact=false){
 const {refs,conflicts}=evidenceLines(m),box=el('div',undefined,'wr-op-evidence')
 box.append(el('p',marketSummary(m,money),'wr-plain-summary'))
 const f=m.flow[2]
 const changes=['long','short'].map(side=>{const v=f.totals?.[side];if(!v)return '';const items=stages.filter(([k])=>v[k]>0).map(([k,zh,en])=>t(zh,en)+' '+money(v[k]));return sideLabel(side)+'：'+(items.length?items.join('、'):t('已覆盖钱包未记录增减仓','No position changes in covered wallets'))})
 box.append(el('small',f.coverage?t('近4小时真实成交（仅覆盖 ','Actual trades in 4h (coverage ')+f.coverage+t('个钱包）：',' wallets): ')+changes.join('；'):t('近4小时没有可用成交数据','No usable trade data for the last 4h'),'muted'))
 if(!compact){const q=m.wallets.filter(w=>w.history.qualified&&!w.partial);const covered=(f.qualified_coverage?.long??0)+(f.qualified_coverage?.short??0);const matches=(f.intersection?.long?.length??0)+(f.intersection?.short?.length??0);box.append(el('small',q.length?(covered?t('有足够历史证据的钱包中，已确认近期同向开仓或加仓：','Historically qualified wallets with confirmed same-side openings/additions: ')+matches+t('个；成交记录覆盖 ','; trade records cover ')+covered+'/'+q.length:t('有历史证据的钱包尚无可用成交记录，无法确认近期行为','Trade records unavailable for historically qualified wallets; recent behavior unconfirmed')):t('暂无足够历史证据的钱包，无法确认其近期行为','No historically qualified wallets to assess for recent behavior'),'muted'))}
 if(!compact)box.append(foldRaw(refs))
 box.append(el('small',t('需要注意：','What to watch: ')+(conflicts.length?conflicts.join('；'):t('未发现上述冲突，不代表无风险','No listed conflict detected; not risk-free')),'muted'))
 return box
}
const stages=[['open','新开仓','Opened'],['add','加仓','Added'],['reduce','减仓','Reduced'],['close','平仓','Closed']]
export function createOpportunityView(root,{watch,following,followInfo=()=>({loading:true}),detailURL=a=>'/wallet-research/'+a+'/',discover=()=>{},login=()=>{},market=null}){
 const opened=new Set();let showAllWallets=false;let lastDetail=null
 const fold=(key,title,...children)=>{const d=el('details',undefined,'wr-plain-fold');d.open=opened.has(key);d.append(el('summary',title),...children);d.ontoggle=()=>{if(!d.isConnected)return;if(d.open)opened.add(key);else opened.delete(key)};return d}
 let data=null,selected=market,query=market?.toUpperCase()??'',mode='opportunities',limit=matchMedia('(max-width:760px)').matches?5:20,windowIndex=2,failed=false
 const controls=el('div',undefined,'wr-op-controls'),search=el('input'),more=el('button'),info=el('p',undefined,'muted wr-op-info'),layout=el('div',undefined,'wr-op-layout'),list=el('div',undefined,'wr-op-list'),detail=el('div',undefined,'wr-panel wr-op-detail')
 search.type='search';search.placeholder=t('搜索标的（BTC、ETH…）','Search market (BTC, ETH…)');search.setAttribute('aria-label',search.placeholder);if(market)search.value=market
 search.oninput=()=>{query=search.value.trim().toUpperCase();limit=matchMedia('(max-width:760px)').matches?5:20;render()}
 more.type='button';more.onclick=()=>{limit+=20;render()}
 controls.append(search);const left=el('div',undefined,'wr-op-left');left.append(list,more);layout.append(left,detail)
 const heading=el('h2',t('钱包动向','Wallet activity')),overview=el('div',undefined,'wr-op-grid wr-op-summary'),compare=el('details',undefined,'wr-op-method')
 const technical=el('details',undefined,'wr-plain-fold'),technicalTitle=el('summary',t('数据更新时间与研究方法','Data freshness and research methods')),followPanel=el('div',undefined,'wr-follow-overview');technical.append(technicalTitle,compare);root.append(heading,info,overview,technical,followPanel,controls,layout)
 function renderDetail(m){
  detail.replaceChildren()
  if(!m){detail.append(el('p',t('选择标的查看研究证据。','Select a market to inspect evidence.')));return}
  if(lastDetail!==m.coin){opened.clear();showAllWallets=false;lastDetail=m.coin}
  detail.dataset.market=m.coin
  const head=el('div',undefined,'wr-op-between');head.append(el('h3',m.coin),el('small',status(m),'muted'));detail.append(head,evidenceBlock(m))
  const limits=evidenceLimits(m);if(!currentCandidate(m)&&limits.length)detail.append(el('p',t('为什么还不是交易机会？','Why is this not a research opportunity yet?')+' '+limits.join('；'),'wr-plain-notice'))
  if(!m.quote||Date.now()-m.quote.at>5*60000)detail.append(el('small',t('没有及时的统一盘口报价，实际入场价格需要在图表核对。','No fresh shared bid/ask; check the actual entry price on the chart.'),'muted'))
  const candidates=m.wallets.filter(w=>mode!=='following'||following(w.address))
  const primary=candidates.find(w=>w.history.qualified&&!w.partial)??candidates[0]
  if(primary){const quick=el('div',undefined,'wr-op-actions'),link=el('a',t('查看⟦0⟧买卖点','View ⟦0⟧ entries & exits').replace('⟦0⟧',m.coin),'wr-action primary');link.href=positionResearchLink(primary.address,[m.coin]);quick.append(link);watch(quick,primary.address);detail.append(el('small',t('以下操作对应钱包 ','Actions for wallet ')+short(primary.address)+t('，仅打开研究图表，不会自动下单。',', opens a research chart; no automatic orders.'),'muted'),quick)}
  const s=el('p',t('观察钱包的当前方向（非价格预测）','Observed wallet directions (not a price forecast)'),'muted');detail.append(s,bars(m))
  const stats=el('div',undefined,'wr-op-grid');stats.append(metric(t('多头持仓金额（含杠杆）','Long position value (incl. leverage)'),money(m.notionals.long)),metric(t('空头持仓金额（含杠杆）','Short position value (incl. leverage)'),money(m.notionals.short)),metric(t('该标的历史证据合格钱包','Wallets with sufficient market-specific history'),String(sum(m,'qualified'))),metric(t('历史证据合格钱包方向','Historically qualified wallet direction'),sum(m,'qualified')?directionText(m):t('暂无','None')));detail.append(stats,bars(m,'qualified'))
  const entry=el('div',undefined,'wr-op-grid')
  for(const side of ['long','short']){
   const wallets=m.wallets.filter(w=>w.side===side),gap=median(wallets.map(w=>w.entry_advantage_pct)),label=sideLabel(side)+' · '+t('相对典型开仓均价（快照中位数）','Compared with typical entry (snapshot median)')
   entry.append(metric(label,entryExplanation(gap,side)))
  }
  if(m.quote){
   entry.append(metric(t('统一盘口买一 / 卖一','Shared best bid / ask'),price(m.quote.bid)+' / '+price(m.quote.ask)),metric(t('盘口报价更新时间','Book quote time'),stamp(m.quote.at)+' / '+age(m.quote.at)+(Date.now()-m.quote.at>5*60000?t(' · 已过期',' · Stale'):'')),metric(t('相对合格钱包开仓价的价格优势','Entry advantage vs qualified wallets'),pct(m.quote.entry_advantage_pct,2)))
  }else entry.append(metric(t('统一盘口报价','Shared book quote'),t('暂无可用报价','Quote unavailable')))
  detail.append(entry,el('small',t('以上价格差以各钱包记录的标记价计算，不是实时可成交价，也不代表盈利概率。标记价是交易所用于计算持仓盈亏的参考价。','Comparisons use each wallet’s recorded mark price, not a live executable price or probability of profit. Mark price is the exchange’s reference for position PnL.'),'muted'))
  detail.append(el('p',t('每个钱包地址只计一次，不确定它们是否属于同一交易者，也不知道其他平台的仓位。数据不完整的钱包不参与历史证据合格计数；超过30分钟的仓位只供观察。','Each wallet address counts once; shared ownership and positions on other platforms are unknown. Incomplete venue coverage is excluded from qualified counts; positions older than 30 minutes are observation only.'),'muted'))
  const history=el('div'),vh=el('h4',t('类似机会的模拟结果（不是实盘收益）','Simulated results of similar opportunities (not actual returns)'));history.append(vh)
  for(const side of ['long','short']){
   const v=m.validation?.[side];const p=el('div',undefined,'wr-op-validation');p.append(sideNode(side),el('span',t('记录次数 / 已算出结果 / 后续独立检验次数：','Recorded / results available / later independent tests: ')+(v?.observed??unknown())+' / '+(v?.evaluated??unknown())+' / '+(v?.test_n??unknown())+' · '+t('已到期但缺少结果 ','Due but missing results ')+(v?.mature_missing??unknown())))
   if(v?.validated&&v.stats){const a=v.stats;p.append(el('strong',t('历史盈利占比 ','Historical profitable share ')+rate(a.win)+' · '+t('单笔净期望 ','Mean net return ')+pct(a.mean,2)),el('small',t('平均盈利 / 亏损 ','Mean win / loss ')+pct(a.avg_win,2)+' / '+pct(a.avg_loss,2)+' · '+t('95%近似区间 ','Approx. 95% interval ')+a.interval.map(rate).join('–')))}
   else p.append(el('small',t('尚未通过独立时间样本验证，不提供胜率预测。','Independent chronological validation pending; no win-rate prediction.'),'muted'))
   history.append(p)
  }
  const method=el('details',undefined,'wr-op-method');method.append(el('summary',t('研究条件与模拟计算方式','Research conditions and simulation method')),el('p',t('固定条件：至少2个专项合格地址、同向占比≥2/3，4小时内有同向新开或加仓。专项合格：近30天至少10个完整周期、去掉最大盈利仍为正、至少5个30秒复现且均值为正。按发布后5分钟及下一根1分钟开盘价入场，4小时后退出；计入估计费用、滑点和有覆盖的资金费（K线价格近似）。同一标的至少间隔5小时并需要新成交；前20次为前段，后至少20次样本外，正期望且成熟样本无缺失才显示。仓位年龄不超过30分钟，统一成交窗口年龄不超过15分钟；五组对照未完成前不发布质量排名。非实际收益。','Fixed condition: at least 2 specialty-qualified addresses, ≥2/3 directional agreement and a new open/add within 4h. Specialty: ≥10 complete cycles in 30d, positive excluding largest win, ≥5 positive-mean 30s replays. Enter at next 1m open after 5m from publication, exit 4h later; assumed fees/slippage and covered funding (bar-price approximation). ≥5h between events per market, new fill required; first 20 observations then ≥20 chronological holdout observations, positive mean and no missing matured outcomes required. Positions ≤30min old, common fill cutoff ≤15min old; no quality ranking before five-group comparison. Not actual returns.')));history.append(method)
  const flowSection=el('section',undefined,'wr-plain-flow');const flowHead=el('div',undefined,'wr-op-between');flowHead.append(el('h4',t('最新真实成交动向','Recent observed fills')))
  const select=el('select');select.setAttribute('aria-label',t('资金动向时间窗口','Flow time window'))
  for(const [i,label] of ['15m','1h','4h','24h'].entries()){const o=el('option',label);o.value=i;select.append(o)}select.value=windowIndex;select.onchange=()=>{windowIndex=Number(select.value);opened.add('flow');renderDetail(m)};flowHead.append(select);flowSection.append(flowHead)
  const f=m.flow[windowIndex]
  flowSection.append(el('p',t('以下记录覆盖的钱包：','Wallets covered by these records: ')+f.coverage+'/'+data.universe+' · '+t('统一统计时段 ','Common time window ')+stamp(f.start)+' — '+stamp(f.end)+' · '+t('数据年龄 ','Data age ')+age(f.end)+(finite(f.end)&&Date.now()-f.end>15*60000?t(' · 已超过机会判断时效',' · Too old for opportunity assessment'):''),'muted'))
  const fg=el('div',undefined,'wr-op-grid')
  for(const side of ['long','short']){
   const box=el('div',undefined,'wr-op-flow');box.append(sideNode(side))
   for(const [k,zh,en] of stages){const r=el('div',undefined,'wr-op-between');r.append(el('small',t(zh,en)),el('strong',f.coverage?money(f.totals[side][k]):'—'));box.append(r)}
   box.append(metric(t('净增减仓金额（开仓＋加仓－减仓－平仓）','Net position change (open + add − reduce − close)'),f.coverage?money(flowNet(f,side)):'—'))
   box.append(metric(t('历史证据合格钱包的净增减仓金额','Net position change of historically qualified wallets'),f.qualified_coverage?.[side]?money(flowNet(f,side,'qualified_totals')):'—'))
   const matches=f.intersection?.[side]??[]
   box.append(metric(t('合格钱包中已确认近期同向开仓或加仓','Qualified wallets with confirmed recent same-side openings or additions'),f.qualified_coverage?.[side]?matches.length+' / '+n(m,side,'qualified'):unknown()))
   for(const x of matches)box.append(el('small',short(x.address)+' · '+stamp(x.at)+' · '+money(x.notional)+(x.timely?'':' · '+t('仓位较旧','Older position')),'muted'))
   box.append(el('small',t('新开仓的钱包数量 ','Wallets opening positions ')+(f.coverage?f.open_wallets[side]:'—'),'muted'));fg.append(box)
  }
  flowSection.append(fg,el('p',t('以真实成交数量和价格计算；零只表示有覆盖样本内无该行为，非全市场。','Calculated from actual fill quantity and price; zero means no such action in covered samples, not the whole market.'),'muted'))
  const recent=el('details',undefined,'wr-op-method');recent.append(el('summary',t('最近订单成交（最多12组）','Recent order fills (up to 12 groups)')))
  for(const e of m.events){const r=el('div',undefined,'wr-op-between wr-op-event');const a=stages.find(x=>x[0]===e.action);r.append(el('small',stamp(e.time)+' · '+short(e.address)),sideNode(e.side,sideLabel(e.side)+' '+t(a[1],a[2])),el('small',money(e.notional)+(e.fills>1?' · '+e.fills+' '+t('笔拆分成交','fills'):'')));recent.append(r)}
  flowSection.append(recent);const walletsSection=el('section');walletsSection.append(el('h4',t('持有该标的的钱包','Wallets holding this market')),el('p',t('以下为同标的、同方向的历史完整交易表现。历史收益已扣成交费，不含资金费；模拟跟单采用历史价格近似计算，也不含资金费，不是实际跟单收益。','These are historical completed trades in the same market and side. Returns deduct trading fees but exclude funding; copy simulations use approximate historical prices and exclude funding, not actual follower returns.'),'muted'))
  const wallets=mode==='following'?m.wallets.filter(w=>following(w.address)):m.wallets
  const preferred=wallets.filter(w=>w.history.qualified&&!w.partial),cards=el('div')
  const makeWallet=(w)=>{const side=w.side
    const card=el('article',undefined,'wr-op-wallet'),top=el('div',undefined,'wr-op-between'),a=el('a',short(w.address),'wr-link');a.href=detailURL(w.address);top.append(a,el('small',w.history.qualified&&!w.partial?t('历史证据达到研究门槛','Historical evidence meets research threshold'):t('历史证据尚未达到门槛','Historical evidence below threshold'),'muted'));card.append(top)
    const h=w.history,metrics=el('div',undefined,'wr-op-grid')
    for(const [label,value] of [[t('近30天该标的同方向完整交易次数 / 胜率','30d same-market, same-side completed trades / win rate'),h.n+' / '+rate(h.win)],[t('平均每次完整交易收益率（扣成交费、不含资金费）','Mean completed-trade return (after trading fees, excludes funding)'),pct(h.mean,2)],[t('盈利交易平均收益 / 亏损交易平均亏损','Mean winning / losing trade return'),pct(h.avg_win,2)+' / '+pct(h.avg_loss,2)],[t('延迟30秒模拟跟单次数 / 平均收益','30s delayed simulated copy trades / mean return'),h.replay.n+' / '+pct(h.replay.mean,2)],[t('账户30天收益率 / 资金回撤','Account 30d return / equity drawdown'),pct(finite(w.roi)?w.roi*100:null)+' / '+rate(w.dd)],[t('开仓均价 / 记录的标记价','Average entry / recorded mark price'),price(w.entry)+' / '+price(w.mark)],[t('同方向入场价格比较','Same-side entry comparison'),entryExplanation(w.entry_advantage_pct,side)],[t('杠杆 / 持仓金额','Leverage / position value'),(finite(w.leverage)?w.leverage+'×':'—')+' / '+money(w.notional)]])metrics.append(metric(label,value))
    const overview=el('div',undefined,'wr-op-grid');overview.append(metric(t('交易方向','Position side'),sideLabel(side)),metric(t('近30天同标的同方向交易次数 / 胜率','30d same-market, same-side trades / win rate'),h.n+' / '+rate(h.win)),metric(t('平均交易收益率（不含资金费）','Mean trade return (excl. funding)'),pct(h.mean,2)),metric(t('延迟30秒模拟平均收益（非实盘）','Mean simulated return, 30s delay (not actual)'),pct(h.replay.mean,2)));card.append(overview,el('p',entryExplanation(w.entry_advantage_pct,side),'wr-plain-summary'),el('small',(h.complete?t('完整样本','Complete sample'):t('部分或缺失样本','Partial or missing sample'))+' · '+(w.partial?t('部分场所','Partial venues'):t('仓位快照','Position snapshot'))+' '+stamp(w.at)+' · '+snapshotAge(w.at),'muted'))
    const actions=el('div',undefined,'wr-op-actions'),chart=el('a',t('查看⟦0⟧买卖点','View ⟦0⟧ entries & exits').replace('⟦0⟧',m.coin),'wr-action primary');chart.href=positionResearchLink(w.address,[m.coin]);actions.append(chart);watch(actions,w.address);card.append(actions,fold('wallet:'+w.address,t('完整交易与风险数据','Full trading and risk figures'),metrics));return card
  }
  // Show qualified wallets and one representative of each remaining side first;
  // all others remain available without forcing dozens of expanded cards.
  const first=[...preferred.slice(0,3)]
  for(const side of ['long','short']){const w=wallets.find(x=>x.side===side&&!first.includes(x));if(w&&first.length<4)first.push(w)}
  first.forEach(w=>cards.append(makeWallet(w)))
  walletsSection.append(cards)
  const rest=wallets.filter(w=>!first.includes(w))
  if(rest.length){const moreWallets=el('button',t('查看其余 ','Show remaining ')+rest.length+t(' 个钱包',' wallets'),'wr-plain-more');moreWallets.type='button';const holder=el('div');const reveal=()=>{holder.replaceChildren();if(showAllWallets)rest.forEach(w=>holder.append(makeWallet(w)));moreWallets.textContent=showAllWallets?t('收起其余钱包','Collapse remaining wallets'):t('查看其余 ','Show remaining ')+rest.length+t(' 个钱包',' wallets')};moreWallets.onclick=()=>{showAllWallets=!showAllWallets;reveal()};reveal();walletsSection.append(moreWallets,holder)}
  detail.append(walletsSection,fold('flow',t('查看近期真实成交与开平仓金额','View recent actual trades and position changes'),flowSection),fold('validation',t('查看模拟验证结果及计算方法','View simulation results and methodology'),history))
 }
 function render(){
  heading.textContent=mode==='following'?t('我的关注','My followed wallets'):t('钱包动向','Wallet activity')
  list.replaceChildren();overview.replaceChildren();compare.replaceChildren();followPanel.replaceChildren();technical.hidden=mode==='following';overview.hidden=mode==='following';controls.hidden=false;layout.hidden=false
  if(mode==='following'){
   const state=followInfo(),wallets=state.wallets??[]
   info.textContent=t('追踪已关注交易者的新开仓、减仓和平仓提醒。关注不会自动交易。','Track openings, reductions and closes of followed traders. Following never places orders.')
   const a=(label,fn)=>{const b=el('button',label,'wr-action');b.type='button';b.onclick=fn;return b}
   if(state.loading||!state.logged||state.error||!wallets.length){
    controls.hidden=true;layout.hidden=true;more.hidden=true
    followPanel.append(el('h3',state.loading?t('正在读取关注列表…','Loading follows…'):state.error?t('关注列表暂时无法读取','Follows temporarily unavailable'):!state.logged?t('登录后查看我的关注','Sign in to see your follows'):t('你还没有关注交易者','You have not followed a trader yet')))
    if(!state.loading&&!state.error){followPanel.append(el('p',t('发现值得学习的钱包后，关注下一次开仓，而不是追随已经发生的交易。','Follow the next opening of a trader you want to study rather than chasing a past trade.')));if(!state.logged)followPanel.append(a(t('登录并管理我的关注','Sign in and manage follows'),login));followPanel.append(a(t('发现值得研究的钱包','Find wallets to study'),discover))}
    return
   }
   followPanel.append(el('h3',wallets.length+t(' 个已关注钱包',' followed wallets')))
   const alerts=el('a',t('查看新交易提醒和通知设置','View trade alerts and notification settings'),'wr-action');alerts.href='/account/#wallet-follows';followPanel.append(alerts)
   const alertsData=state.alerts,events=alertsData?.events?.filter(e=>wallets.some(w=>w.address===e.address))??[]
   const recentAlerts=el('section',undefined,'wr-plain-recent-alerts');recentAlerts.append(el('h4',t('最新交易提醒','Latest trade alerts')))
   if(!alertsData)recentAlerts.append(el('p',t('提醒暂未读取到，请在通知中心核对。','Alerts not available yet; check the notification center.'),'muted'))
   else if(!events.length)recentAlerts.append(el('p',t('暂无新交易提醒；没有提醒不代表钱包没有交易。','No new trade alerts; this does not prove there were no trades.'),'muted'))
   else for(const e of events.slice(0,5)){const kind={open:t('新开仓','Opened'),reduce:t('减仓','Reduced'),close:t('平仓','Closed')}[e.kind]??t('交易行为','Trade action'),row=el('p'),link=el('a',e.coin+' · '+kind+' · '+sideLabel(e.side)+' · '+price(e.price),'wr-link');link.href=e.url;row.append(link,el('small',' · '+short(e.address)+' · '+stamp(e.event_at)+(e.read_at?'':' · '+t('未读','Unread')),'muted'));recentAlerts.append(row)}
   followPanel.append(recentAlerts)
   for(const w of wallets){const row=el('div',undefined,'wr-plain-follow-row'),link=el('a',short(w.address),'wr-link');link.href=detailURL(w.address);const markets=data&&Date.now()-data.generated_ms<=15*60000?data.markets.filter(m=>m.wallets.some(x=>x.address===w.address)):[];row.append(link,el('small',(w.site_since!=null?t('站内提醒已开启','In-app alerts on'):t('站内提醒未开启','In-app alerts off'))+' · '+(w.open_since!=null?t('Telegram交易提醒已开启','Telegram trade alerts on'):t('Telegram交易提醒未开启','Telegram trade alerts off'))),el('small',markets.length?markets.map(m=>m.coin).join(' / '):t('暂无可用的观察持仓记录（并不代表已平仓）','No available observed positions (not proof of a closed position)')));watch(row,w.address);followPanel.append(row)}
  }
  if(!data||data.rule_version!=='wallet-evidence-v2'||Date.now()-data.generated_ms>15*60000||data.generated_ms>Date.now()+60000){info.textContent=failed||data?t('最新标的统计暂不可用，请查看收益排行或稍后重试。','Latest market data unavailable; view performance ranking or retry later.'):t('正在加载标的研究数据…','Loading market evidence…');renderDetail(null);more.hidden=true;return}
  const technicalInfo=t('仓位覆盖（2小时内） ','Position coverage (within 2h) ')+data.fresh+'/'+data.universe+' · '+t('仓位年龄 最新/中位/最旧 ','Position age newest/median/oldest ')+[data.position_newest_ms,data.position_median_ms,data.position_oldest_ms].map(age).join(' / ')+' · '+t('统计时间 ','Computed ')+stamp(data.generated_ms)
  const eligible=data.markets.filter(currentCandidate),validated=eligible.filter(m=>validation(m))
  if(mode!=='following'){
   info.textContent=t('追踪公开钱包，了解交易者持有什么、最近做了什么以及历史表现。','Track public wallets to see positions, recent actions and historical performance.')
   overview.append(metric(t('满足研究条件（尚未证明盈利）','Research conditions met (profitability unproven)'),String(eligible.length-validated.length)),metric(t('通过独立验证的机会','Independently validated opportunities'),String(validated.length)),metric(t('正在观察的标的','Markets under observation'),String(data.markets.length-eligible.length)))
   overview.append(el('p',eligible.length?t('部分标的满足研究条件，可查看理由与风险；不代表交易建议。','Some markets meet the research conditions; inspect evidence and risks, not trade recommendations.'):t('暂未发现满足研究条件的机会。仍可查看交易者的持仓、历史买卖点，或关注下一次开仓。','No market currently meets the research conditions. You can still study positions, past trades or follow future openings.'),'wr-plain-notice'))
   overview.append(el('p',t('最近30分钟内更新持仓的钱包：','Wallets with positions updated within 30 min: ')+data.timely+'/'+data.universe+' · '+t('成交统计截至 ','Trades through ')+stamp(data.flow_cutoff_ms)+'（'+age(data.flow_cutoff_ms)+t('前）',' ago)'),'muted'))
  }
  technical.replaceChildren(technicalTitle,el('p',technicalInfo,'muted'),compare)
  compare.append(el('summary',t('五种交易方法的后续模拟对比（暂未排名）','Five prospective trading simulations (not ranked yet)')))
  for(const [k,zh,en] of [['matched','同标的同方向匹配时点','Matched asset/side/time'],['trend','简单价格趋势','Simple price trend'],['all_consensus','全部钱包方向共识','All-wallet consensus'],['specialty','专项钱包共识','Specialty consensus'],['combined','专项＋行为＋价格','Specialty + action + price']]){
   const v=data.comparison?.[k];compare.append(el('p',t(zh,en)+' · '+t('记录/已算出结果/到期缺失 ','Recorded/results available/due but missing ')+(v?.observed??unknown())+' / '+(v?.evaluated??unknown())+' / '+(v?.mature_missing??unknown())+(v?.holdout?' · '+t('后续独立检验次数/平均收益 ','Later independent tests / mean return ')+v.holdout_n+'/'+pct(v.holdout.mean,2):'')+(k==='matched'?' · '+t('匹配缺失 ','Missed matches ')+(v?.missed_controls??unknown()):''),'muted'))
  }
  compare.append(el('p',t('固定时段前瞻采样；匹配对照采用次日同标的同方向时点。价格条件使用同一时点买一/卖一报价（有时间戳，非保证成交价），趋势使用已完成1分钟K线。未达到独立样本条件不发布质量排名。','Fixed prospective slots; matched control uses the next-day same asset/side time. Price condition uses timestamped best bid/ask (not a guaranteed fill); trend uses completed 1m bars. Quality ranking is withheld pending independent evidence.'),'muted'))
  const markets=data.markets.filter(m=>m.coin.toUpperCase().includes(query)&&(mode!=='following'||m.wallets.some(w=>following(w.address))))
  if(!markets.some(m=>m.coin===selected))selected=markets[0]?.coin??null
  const ordered=[...markets.filter(currentCandidate),...markets.filter(m=>!currentCandidate(m))]
  const visible=ordered.slice(0,limit)
  let section=null
  for(const m of visible){
   const next=currentCandidate(m)?'candidate':'observe'
   if(next!==section){section=next;list.append(el('h4',next==='candidate'?t('满足研究条件（待验证）','Research conditions met (pending validation)'):t('观察标的','Observation markets'),'wr-op-section-label'))}
   const b=el('button',undefined,'wr-op-row');b.type='button';b.setAttribute('aria-pressed',String(m.coin===selected));b.dataset.market=m.coin
   const head=el('div',undefined,'wr-op-between');head.append(el('strong',m.coin),el('small',directionText(m),'muted'))
   b.append(head,bars(m),el('small',status(m),'muted'),evidenceBlock(m,true),el('small',t('近4小时新开仓钱包数 多/空 ','Wallets with new openings in 4h L/S ')+(m.flow[2].coverage?m.flow[2].open_wallets.long+'/'+m.flow[2].open_wallets.short:unknown())+' · '+t('记录覆盖 ','Coverage ')+m.flow[2].coverage+'/'+data.universe,'muted'))
   b.onclick=()=>{selected=m.coin;render();if(matchMedia('(max-width:760px)').matches)detail.scrollIntoView({block:'start'})};list.append(b)
  }
  if(!markets.length)list.append(el('p',mode==='following'?t('暂无关注钱包的当前标的；可从钱包排行关注。','No current markets from followed wallets; follow from wallet ranking.'):t('暂无匹配标的','No matching markets'),'muted'))
  renderDetail(markets.find(m=>m.coin===selected))
  more.hidden=markets.length<=limit;more.textContent=t('查看更多标的','Show more markets')+' · '+Math.min(limit,markets.length)+'/'+markets.length
 }
 return {apply(d){if(d?.schema!=='charts.wallet-opportunities.v1'||!Array.isArray(d.markets))throw Error('invalid opportunities');if(data?.generated_ms===d.generated_ms&&!failed){render();return;}data=d;failed=false;render()},fail(){failed=true;render()},setMode(m){if(mode!==m){query='';search.value='';selected=null;opened.clear();showAllWallets=false}mode=m;render()},refresh(){render()}}
}
