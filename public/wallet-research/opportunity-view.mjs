import {pick,locale} from './i18n.mjs?v=1'
import {positionResearchLink} from './position-layout.mjs'
const t=(a,b)=>pick(a,b)
const el=(tag,txt,cls)=>{const n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;if(cls)n.className=cls;return n}
const finite=Number.isFinite, pct=(v,d=1)=>finite(v)?(v>0?'+':'')+v.toFixed(d)+'%':'—', rate=v=>finite(v)?(100*v).toFixed(1)+'%':'—'
const money=v=>finite(v)?(v<0?'−':'')+'$'+Math.abs(v).toLocaleString(locale,{notation:'compact',maximumFractionDigits:2}):'—'
const price=v=>finite(v)?v.toLocaleString(locale,{maximumFractionDigits:8}):'—'
const stamp=v=>finite(v)?new Date(v).toLocaleString(locale):'—'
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
function status(m){return validation(m)&&m.candidate?t('样本外验证通过 · 当前条件满足','Out-of-sample validated · condition met'):m.candidate?t('研究条件满足 · 待验证','Research conditions met · validation pending'):sum(m,'qualified')?t('专项证据有限或信号未确认','Limited specialty evidence or unconfirmed signal'):t('专项样本不足','Insufficient specialty evidence')}
const stages=[['open','新开仓','Opened'],['add','加仓','Added'],['reduce','减仓','Reduced'],['close','平仓','Closed']]
export function createOpportunityView(root,{watch,following}){
 let data=null,selected=null,query='',mode='opportunities',limit=matchMedia('(max-width:760px)').matches?5:20,windowIndex=2,failed=false
 const controls=el('div',undefined,'wr-op-controls'),search=el('input'),more=el('button'),info=el('p',undefined,'muted wr-op-info'),layout=el('div',undefined,'wr-op-layout'),list=el('div',undefined,'wr-op-list'),detail=el('div',undefined,'wr-panel wr-op-detail')
 search.type='search';search.placeholder=t('搜索标的（BTC、ETH…）','Search market (BTC, ETH…)');search.setAttribute('aria-label',search.placeholder)
 search.oninput=()=>{query=search.value.trim().toUpperCase();limit=matchMedia('(max-width:760px)').matches?5:20;render()}
 more.type='button';more.onclick=()=>{limit+=20;render()}
 controls.append(search);const left=el('div',undefined,'wr-op-left');left.append(list,more);layout.append(left,detail)
 const heading=el('h2',t('当前交易机会','Current trading opportunities'))
 root.append(heading,info,controls,layout)
 function renderDetail(m){
  detail.replaceChildren()
  if(!m){detail.append(el('p',t('选择标的查看研究证据。','Select a market to inspect evidence.')));return}
  detail.dataset.market=m.coin
  const head=el('div',undefined,'wr-op-between');head.append(el('h3',m.coin),el('small',status(m),'muted'));detail.append(head)
  const s=el('p',t('观察钱包的当前方向（非价格预测）','Observed wallet directions (not a price forecast)'),'muted');detail.append(s,bars(m))
  const stats=el('div',undefined,'wr-op-grid');stats.append(metric(t('多头名义价值','Long notional'),money(m.notionals.long)),metric(t('空头名义价值','Short notional'),money(m.notionals.short)),metric(t('专项证据合格钱包','Specialty-qualified addresses'),String(sum(m,'qualified'))),metric(t('专项方向','Qualified direction'),sideLabel(m.direction)));detail.append(stats,bars(m,'qualified'))
  const entry=el('div',undefined,'wr-op-grid')
  for(const side of ['long','short']){
   const wallets=m.wallets.filter(w=>w.side===side),gap=median(wallets.map(w=>w.price_gap_pct)),label=sideLabel(side)+' · '+t('价格偏离中位数','Median price gap')
   entry.append(metric(label,pct(gap,2)))
  }
  detail.append(entry,el('small',t('偏离值越大，入场价与领头越不同；负值也可能是方向失效。按钱包快照计算，不构成入场建议。','Larger gaps mean less comparable entry prices; negative gaps can also reflect a failing thesis. Snapshot-based, not entry advice.'),'muted'))
  detail.append(el('p',t('每地址最多一票；实际控制人及外部对冲未知。部分场所或过期快照不参与合格计票。','One vote per address; common ownership and external hedges unknown. Partial or stale positions do not qualify.'),'muted'))
  const vh=el('h4',t('类似机会的历史验证','Historical validation of similar opportunities'));detail.append(vh)
  for(const side of ['long','short']){
   const v=m.validation?.[side];const p=el('div',undefined,'wr-op-validation');p.append(sideNode(side),el('span',t('观察 / 完成 / 样本外：','Observed / evaluated / out-of-sample: ')+(v?.observed??0)+' / '+(v?.evaluated??0)+' / '+(v?.test_n??0)+' · '+t('已成熟缺失 ','Matured missing ')+(v?.mature_missing??0)))
   if(v?.validated&&v.stats){const a=v.stats;p.append(el('strong',t('历史盈利占比 ','Historical profitable share ')+rate(a.win)+' · '+t('单笔净期望 ','Mean net return ')+pct(a.mean,2)),el('small',t('平均盈利 / 亏损 ','Mean win / loss ')+pct(a.avg_win,2)+' / '+pct(a.avg_loss,2)+' · '+t('95%近似区间 ','Approx. 95% interval ')+a.interval.map(rate).join('–')))}
   else p.append(el('small',t('尚未通过独立时间样本验证，不提供胜率预测。','Independent chronological validation pending; no win-rate prediction.'),'muted'))
   detail.append(p)
  }
  const method=el('details',undefined,'wr-op-method');method.append(el('summary',t('验证口径','Validation method')),el('p',t('固定条件：至少2个专项合格地址、同向占比≥2/3，4小时内有同向新开或加仓。专项合格：近30天至少10个完整周期、去掉最大盈利仍为正、至少5个30秒复现且均值为正。按发布后5分钟及下一根1分钟开盘价入场，4小时后退出；计入估计费用、滑点和有覆盖的资金费（K线价格近似）。同一标的至少间隔5小时并需要新成交；前20次为前段，后至少20次样本外，正期望且成熟样本无缺失才显示。90天滚动观察；非实际收益。','Fixed condition: at least 2 specialty-qualified addresses, ≥2/3 directional agreement and a new open/add within 4h. Specialty: ≥10 complete cycles in 30d, positive excluding largest win, ≥5 positive-mean 30s replays. Enter at next 1m open after 5m from publication, exit 4h later; assumed fees/slippage and covered funding (bar-price approximation). ≥5h between events per market, new fill required; first 20 observations then ≥20 chronological holdout observations, positive mean and no missing matured outcomes required. Rolling 90d observations; not actual returns.')));detail.append(method)
  const flowHead=el('div',undefined,'wr-op-between');flowHead.append(el('h4',t('最新真实成交动向','Recent observed fills')))
  const select=el('select');select.setAttribute('aria-label',t('资金动向时间窗口','Flow time window'))
  for(const [i,label] of ['15m','1h','4h','24h'].entries()){const o=el('option',label);o.value=i;select.append(o)}select.value=windowIndex;select.onchange=()=>{windowIndex=Number(select.value);renderDetail(m)};flowHead.append(select);detail.append(flowHead)
  const f=m.flow[windowIndex]
  detail.append(el('p',t('有完整成交覆盖的地址：','Addresses with verified fill coverage: ')+f.coverage+'/'+data.universe+' · '+t('各地址窗口结束 ','Wallet window ends ')+stamp(f.as_of_min)+' — '+stamp(f.as_of_max),'muted'))
  const fg=el('div',undefined,'wr-op-grid')
  for(const side of ['long','short']){
   const box=el('div',undefined,'wr-op-flow');box.append(sideNode(side))
   for(const [k,zh,en] of stages){const r=el('div',undefined,'wr-op-between');r.append(el('small',t(zh,en)),el('strong',f.coverage?money(f.totals[side][k]):'—'));box.append(r)}
   box.append(metric(t('净方向成交名义额','Net directional fill notional'),f.coverage?money(f.totals[side].open+f.totals[side].add-f.totals[side].reduce-f.totals[side].close):'—'));box.append(el('small',t('新开仓地址 ','Opening addresses ')+(f.coverage?f.open_wallets[side]:'—'),'muted'));fg.append(box)
  }
  detail.append(fg,el('p',t('以真实成交数量和价格计算；零只表示有覆盖样本内无该行为，非全市场。','Calculated from actual fill quantity and price; zero means no such action in covered samples, not the whole market.'),'muted'))
  const recent=el('details',undefined,'wr-op-method');recent.append(el('summary',t('最近成交事件（最多12条）','Recent fill events (up to 12)')))
  for(const e of m.events){const r=el('div',undefined,'wr-op-between wr-op-event');const a=stages.find(x=>x[0]===e.action);r.append(el('small',stamp(e.time)+' · '+short(e.address)),sideNode(e.side,sideLabel(e.side)+' '+t(a[1],a[2])),el('small',money(e.notional)));recent.append(r)}
  detail.append(recent,el('h4',t('支持与反对的钱包','Supporting and opposing wallets')),el('p',t('价格差为同向价格变动：正值表示已向持仓有利方向移动，负值可能意味着趋势失效；非入场推荐。历史周期收益已扣成交费、不含资金费；30秒复现近似且不含资金费。','Positive price gap means price moved in the leader’s favor; negative may reflect a failing thesis, not an entry recommendation. Historical cycle returns exclude funding after trade fees; 30s replay is approximate and excludes funding.'),'muted'))
  const wallets=mode==='following'?m.wallets.filter(w=>following(w.address)):m.wallets
  for(const side of ['long','short']){
   detail.append(sideNode(side,sideLabel(side)+' · '+wallets.filter(w=>w.side===side).length))
   for(const w of wallets.filter(w=>w.side===side)){
    const card=el('article',undefined,'wr-op-wallet'),top=el('div',undefined,'wr-op-between'),a=el('a',short(w.address),'wr-link');a.href='/wallet-research/'+w.address+'/';top.append(a,el('small',w.history.qualified&&!w.partial?t('专项合格','Specialty-qualified'):t('未满足专项条件','Specialty not qualified'),'muted'));card.append(top)
    const h=w.history,metrics=el('div',undefined,'wr-op-grid')
    for(const [label,value] of [[t('近30天专项样本 / 胜率','30d specialty n / win rate'),h.n+' / '+rate(h.win)],[t('单周期净收益均值','Mean cycle return'),pct(h.mean,2)],[t('平均盈利 / 亏损','Mean win / loss'),pct(h.avg_win,2)+' / '+pct(h.avg_loss,2)],[t('30秒复现 n / 均值','30s replay n / mean'),h.replay.n+' / '+pct(h.replay.mean,2)],[t('账户30天ROI / 回撤','Account 30d ROI / DD'),pct(finite(w.roi)?w.roi*100:null)+' / '+rate(w.dd)],[t('领头成本 / 标记价','Leader entry / mark'),price(w.entry)+' / '+price(w.mark)],[t('同向价格偏离','Directional price gap'),pct(w.price_gap_pct,2)],[t('杠杆 / 名义价值','Leverage / notional'),(finite(w.leverage)?w.leverage+'×':'—')+' / '+money(w.notional)]])metrics.append(metric(label,value))
    card.append(metrics,el('small',(h.complete?t('完整样本','Complete sample'):t('部分或缺失样本','Partial or missing sample'))+' · '+(w.partial?t('部分场所','Partial venues'):t('仓位快照','Position snapshot'))+' '+stamp(w.at),'muted'))
    const actions=el('div',undefined,'wr-op-actions'),chart=el('a',t('在图表研究','Research on chart'),'wr-action primary');chart.href=positionResearchLink(w.address,[m.coin]);actions.append(chart);watch(actions,w.address);card.append(actions);detail.append(card)
   }
  }
 }
 function render(){
  heading.textContent=mode==='following'?t('我的关注','My followed wallets'):t('当前交易机会','Current trading opportunities')
  list.replaceChildren()
  if(!data||Date.now()-data.generated_ms>15*60000||data.generated_ms>Date.now()+60000){info.textContent=failed||data?t('标的统计暂不可用，请查看钱包排行或稍后重试。','Market evidence unavailable; use wallet ranking or retry later.'):t('正在加载标的研究数据…','Loading market evidence…');renderDetail(null);more.hidden=true;return}
  info.textContent=t('仓位覆盖 ','Position coverage ')+data.fresh+'/'+data.universe+' · '+t('部分场所 ','Partial venues ')+data.partial+' · '+t('统计时间 ','Computed ')+stamp(data.generated_ms)+' · '+t('非交易推荐','Not trade recommendations')
  const markets=data.markets.filter(m=>m.coin.toUpperCase().includes(query)&&(mode!=='following'||m.wallets.some(w=>following(w.address))))
  if(!markets.some(m=>m.coin===selected))selected=markets[0]?.coin??null
  const visible=markets.slice(0,limit)
  for(const m of visible){
   const b=el('button',undefined,'wr-op-row');b.type='button';b.setAttribute('aria-pressed',String(m.coin===selected));b.dataset.market=m.coin
   const head=el('div',undefined,'wr-op-between');head.append(el('strong',m.coin),sideNode(m.direction??majority(m),m.direction?t('专项','Qualified ') +sideLabel(m.direction):t('持仓','Positions ') +sideLabel(majority(m))))
   b.append(head,bars(m),el('small',status(m),'muted'),el('small',t('专项合格 ','Qualified ')+sum(m,'qualified')+' · '+t('持仓地址 ','Position addresses ')+sum(m,'counts'),'muted'),el('small',t('近4小时新开仓地址 多/空 ','4h opening addresses L/S ')+m.flow[2].open_wallets.long+'/'+m.flow[2].open_wallets.short+' · '+t('覆盖 ','Coverage ')+m.flow[2].coverage+'/'+data.universe,'muted'))
   b.onclick=()=>{selected=m.coin;render();if(matchMedia('(max-width:760px)').matches)detail.scrollIntoView({block:'start'})};list.append(b)
  }
  if(!markets.length)list.append(el('p',mode==='following'?t('暂无关注钱包的当前标的；可从钱包排行关注。','No current markets from followed wallets; follow from wallet ranking.'):t('暂无匹配标的','No matching markets'),'muted'))
  renderDetail(markets.find(m=>m.coin===selected))
  more.hidden=markets.length<=limit;more.textContent=t('查看更多标的','Show more markets')+' · '+Math.min(limit,markets.length)+'/'+markets.length
 }
 return {apply(d){if(d?.schema!=='charts.wallet-opportunities.v1'||!Array.isArray(d.markets))throw Error('invalid opportunities');if(data?.generated_ms===d.generated_ms&&!failed)return;data=d;failed=false;render()},fail(){failed=true;render()},setMode(m){mode=m;render()},refresh(){render()}}
}
