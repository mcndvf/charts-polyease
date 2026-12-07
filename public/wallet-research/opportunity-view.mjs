import {pick,locale} from './i18n.mjs?v=1'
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
function status(m){return validation(m)&&currentCandidate(m)?t('样本外验证通过 · 当前条件满足','Out-of-sample validated · condition met'):currentCandidate(m)?t('研究条件满足 · 待验证','Research conditions met · validation pending'):sum(m,'qualified')?t('观察中 · 共识或时效不足','Observing · insufficient consensus or freshness'):t('观察中 · 专项样本不足','Observing · insufficient specialty evidence')}
function directionText(m){
 const q=sum(m,'qualified'),total=sum(m,'counts')
 if(!total)return t('暂无观察持仓','No observed positions')
 if(q===1)return n(m,'long','qualified')?t('单一专项钱包看多','One qualified long wallet'):t('单一专项钱包看空','One qualified short wallet')
 if(m.direction)return t('专项方向共识 · ','Specialty consensus · ')+sideLabel(m.direction)
 if(q>1)return t('专项方向分歧','Mixed specialty directions')
 return majority(m)?t('持仓人数偏','Position count leans ')+sideLabel(majority(m)):t('持仓方向分歧','Mixed positions')
}
const flowNet=(f,s,key='totals')=>{const a=f?.[key]?.[s];return a?a.open+a.add-a.reduce-a.close:null}
function evidenceLines(m){
 const f=m.flow[2],q=sum(m,'qualified'),l=n(m,'long'),sh=n(m,'short'),lc=f.intersection?.long??[],sc=f.intersection?.short??[]
 const refs=[]
 refs.push(t('持仓地址 多/空 ','Positions L/S ')+l+'/'+sh+' · '+t('名义额 ','Notional ')+money(m.notionals.long)+' / '+money(m.notionals.short))
 refs.push(t('专项交集 多/空 ','Qualified active L/S ')+lc.length+'/'+sc.length+' · '+t('全部4h净成交 多/空 ','All 4h net fills L/S ')+(f.coverage?money(flowNet(f,'long'))+' / '+money(flowNet(f,'short')):'—'))
 const conflicts=[]
 if(l+sh&&Math.sign(l-sh)*Math.sign(m.notionals.long-m.notionals.short)<0)conflicts.push(t('人数与名义金额方向相反','Address count and notional disagree'))
 if(f.coverage&&Math.sign(m.notionals.long-m.notionals.short)*Math.sign(flowNet(f,'long')-flowNet(f,'short'))<0)conflicts.push(t('存量名义金额与近期净成交方向相反','Position notional and recent net fills disagree'))
 if(q===1&&((n(m,'long','qualified')&&sh>l)||(n(m,'short','qualified')&&l>sh)))conflicts.push(t('单一专项钱包与多数持仓方向相反','One qualified wallet opposes the majority'))
 if(q<2)conflicts.push(t('专项合格地址不足2个','Fewer than two qualified addresses'))
 if(!dataFresh(m))conflicts.push(t('仓位或成交时效不足','Position or fill data too old'))
 return {refs,conflicts}
}
function dataFresh(m){return m.flow[2].end!=null&&Date.now()-m.flow[2].end<=15*60000&&m.wallets.some(w=>w.timely&&Date.now()-w.at<=30*60000)}
function evidenceBlock(m,compact=false){
 const {refs,conflicts}=evidenceLines(m),box=el('div',undefined,'wr-op-evidence')
 box.append(el('small',t('支持及现状：','Evidence: ') +refs.join(' · ')))
 box.append(el('small',t('反向证据 / 限制：','Counterevidence / limits: ')+(conflicts.length?conflicts.join('；'):t('未发现上述冲突，不代表无风险','No listed conflict detected; not risk-free')),'muted'))
 return box
}
const stages=[['open','新开仓','Opened'],['add','加仓','Added'],['reduce','减仓','Reduced'],['close','平仓','Closed']]
export function createOpportunityView(root,{watch,following}){
 let data=null,selected=null,query='',mode='opportunities',limit=matchMedia('(max-width:760px)').matches?5:20,windowIndex=2,failed=false
 const controls=el('div',undefined,'wr-op-controls'),search=el('input'),more=el('button'),info=el('p',undefined,'muted wr-op-info'),layout=el('div',undefined,'wr-op-layout'),list=el('div',undefined,'wr-op-list'),detail=el('div',undefined,'wr-panel wr-op-detail')
 search.type='search';search.placeholder=t('搜索标的（BTC、ETH…）','Search market (BTC, ETH…)');search.setAttribute('aria-label',search.placeholder)
 search.oninput=()=>{query=search.value.trim().toUpperCase();limit=matchMedia('(max-width:760px)').matches?5:20;render()}
 more.type='button';more.onclick=()=>{limit+=20;render()}
 controls.append(search);const left=el('div',undefined,'wr-op-left');left.append(list,more);layout.append(left,detail)
 const heading=el('h2',t('钱包动向','Wallet activity')),overview=el('div',undefined,'wr-op-grid wr-op-summary'),compare=el('details',undefined,'wr-op-method')
 root.append(heading,info,overview,compare,controls,layout)
 function renderDetail(m){
  detail.replaceChildren()
  if(!m){detail.append(el('p',t('选择标的查看研究证据。','Select a market to inspect evidence.')));return}
  detail.dataset.market=m.coin
  const head=el('div',undefined,'wr-op-between');head.append(el('h3',m.coin),el('small',status(m),'muted'));detail.append(head,evidenceBlock(m))
  const s=el('p',t('观察钱包的当前方向（非价格预测）','Observed wallet directions (not a price forecast)'),'muted');detail.append(s,bars(m))
  const stats=el('div',undefined,'wr-op-grid');stats.append(metric(t('多头名义价值','Long notional'),money(m.notionals.long)),metric(t('空头名义价值','Short notional'),money(m.notionals.short)),metric(t('专项证据合格钱包','Specialty-qualified addresses'),String(sum(m,'qualified'))),metric(t('专项方向','Qualified direction'),directionText(m)));detail.append(stats,bars(m,'qualified'))
  const entry=el('div',undefined,'wr-op-grid')
  for(const side of ['long','short']){
   const wallets=m.wallets.filter(w=>w.side===side),gap=median(wallets.map(w=>w.entry_advantage_pct)),label=sideLabel(side)+' · '+t('入场价格优势中位数','Median entry advantage')
   entry.append(metric(label,pct(gap,2)))
  }
  if(m.quote){
   entry.append(metric(t('统一盘口买一 / 卖一','Shared best bid / ask'),price(m.quote.bid)+' / '+price(m.quote.ask)),metric(t('盘口时间 / 年龄','Book timestamp / age'),stamp(m.quote.at)+' / '+age(m.quote.at)),metric(t('专项入场价格优势','Specialty entry advantage'),pct(m.quote.entry_advantage_pct,2)))
  }else entry.append(metric(t('统一盘口报价','Shared book quote'),t('未采集到合格报价','No qualifying quote')))
  detail.append(entry,el('small',t('正值表示相对领头成本的入场价格更有利，负值表示更不利；使用各钱包标记价快照，不是可成交报价，也不代表盈利概率。','Positive means a more favorable entry price than the leader; negative means less favorable. Wallet mark snapshots, not executable quotes or profit probabilities.'),'muted'))
  detail.append(el('p',t('每地址最多一票；实际控制人及外部对冲未知。部分场所不参与专项计票；超过30分钟的仓位仅供观察，不参与机会判断。','One vote per address; common ownership and external hedges unknown. Partial venues do not qualify; positions older than 30 minutes are descriptive only.'),'muted'))
  const vh=el('h4',t('类似机会的历史验证','Historical validation of similar opportunities'));detail.append(vh)
  for(const side of ['long','short']){
   const v=m.validation?.[side];const p=el('div',undefined,'wr-op-validation');p.append(sideNode(side),el('span',t('观察 / 完成 / 样本外：','Observed / evaluated / out-of-sample: ')+(v?.observed??0)+' / '+(v?.evaluated??0)+' / '+(v?.test_n??0)+' · '+t('已成熟缺失 ','Matured missing ')+(v?.mature_missing??0)))
   if(v?.validated&&v.stats){const a=v.stats;p.append(el('strong',t('历史盈利占比 ','Historical profitable share ')+rate(a.win)+' · '+t('单笔净期望 ','Mean net return ')+pct(a.mean,2)),el('small',t('平均盈利 / 亏损 ','Mean win / loss ')+pct(a.avg_win,2)+' / '+pct(a.avg_loss,2)+' · '+t('95%近似区间 ','Approx. 95% interval ')+a.interval.map(rate).join('–')))}
   else p.append(el('small',t('尚未通过独立时间样本验证，不提供胜率预测。','Independent chronological validation pending; no win-rate prediction.'),'muted'))
   detail.append(p)
  }
  const method=el('details',undefined,'wr-op-method');method.append(el('summary',t('验证口径','Validation method')),el('p',t('固定条件：至少2个专项合格地址、同向占比≥2/3，4小时内有同向新开或加仓。专项合格：近30天至少10个完整周期、去掉最大盈利仍为正、至少5个30秒复现且均值为正。按发布后5分钟及下一根1分钟开盘价入场，4小时后退出；计入估计费用、滑点和有覆盖的资金费（K线价格近似）。同一标的至少间隔5小时并需要新成交；前20次为前段，后至少20次样本外，正期望且成熟样本无缺失才显示。仓位年龄不超过30分钟，统一成交窗口年龄不超过15分钟；五组对照未完成前不发布质量排名。非实际收益。','Fixed condition: at least 2 specialty-qualified addresses, ≥2/3 directional agreement and a new open/add within 4h. Specialty: ≥10 complete cycles in 30d, positive excluding largest win, ≥5 positive-mean 30s replays. Enter at next 1m open after 5m from publication, exit 4h later; assumed fees/slippage and covered funding (bar-price approximation). ≥5h between events per market, new fill required; first 20 observations then ≥20 chronological holdout observations, positive mean and no missing matured outcomes required. Positions ≤30min old, common fill cutoff ≤15min old; no quality ranking before five-group comparison. Not actual returns.')));detail.append(method)
  const flowHead=el('div',undefined,'wr-op-between');flowHead.append(el('h4',t('最新真实成交动向','Recent observed fills')))
  const select=el('select');select.setAttribute('aria-label',t('资金动向时间窗口','Flow time window'))
  for(const [i,label] of ['15m','1h','4h','24h'].entries()){const o=el('option',label);o.value=i;select.append(o)}select.value=windowIndex;select.onchange=()=>{windowIndex=Number(select.value);renderDetail(m)};flowHead.append(select);detail.append(flowHead)
  const f=m.flow[windowIndex]
  detail.append(el('p',t('有完整成交覆盖的地址：','Addresses with verified fill coverage: ')+f.coverage+'/'+data.universe+' · '+t('统一窗口 ','Common window ')+stamp(f.start)+' — '+stamp(f.end)+' · '+t('数据年龄 ','Data age ')+age(f.end),'muted'))
  const fg=el('div',undefined,'wr-op-grid')
  for(const side of ['long','short']){
   const box=el('div',undefined,'wr-op-flow');box.append(sideNode(side))
   for(const [k,zh,en] of stages){const r=el('div',undefined,'wr-op-between');r.append(el('small',t(zh,en)),el('strong',f.coverage?money(f.totals[side][k]):'—'));box.append(r)}
   box.append(metric(t('净方向成交名义额','Net directional fill notional'),f.coverage?money(flowNet(f,side)):'—'))
   box.append(metric(t('专项持仓地址净成交','Qualified-position net fills'),f.qualified_coverage?.[side]?money(flowNet(f,side,'qualified_totals')):'—'))
   const matches=f.intersection?.[side]??[]
   box.append(metric(t('专项同向行为交集','Qualified same-side active intersection'),matches.length+' / '+n(m,side,'qualified')))
   for(const x of matches)box.append(el('small',short(x.address)+' · '+stamp(x.at)+' · '+money(x.notional)+(x.timely?'':' · '+t('仓位较旧','Older position')),'muted'))
   box.append(el('small',t('新开仓地址 ','Opening addresses ')+(f.coverage?f.open_wallets[side]:'—'),'muted'));fg.append(box)
  }
  detail.append(fg,el('p',t('以真实成交数量和价格计算；零只表示有覆盖样本内无该行为，非全市场。','Calculated from actual fill quantity and price; zero means no such action in covered samples, not the whole market.'),'muted'))
  const recent=el('details',undefined,'wr-op-method');recent.append(el('summary',t('最近订单成交（最多12组）','Recent order fills (up to 12 groups)')))
  for(const e of m.events){const r=el('div',undefined,'wr-op-between wr-op-event');const a=stages.find(x=>x[0]===e.action);r.append(el('small',stamp(e.time)+' · '+short(e.address)),sideNode(e.side,sideLabel(e.side)+' '+t(a[1],a[2])),el('small',money(e.notional)+(e.fills>1?' · '+e.fills+' '+t('笔拆分成交','fills'):'')));recent.append(r)}
  detail.append(recent,el('h4',t('支持与反对的钱包','Supporting and opposing wallets')),el('p',t('入场价格优势：正值表示当前入场价格比领头成本更有利，负值表示更不利；非入场推荐。历史周期收益已扣成交费、不含资金费；30秒复现近似且不含资金费。','Positive entry advantage means a more favorable entry than the leader; negative means less favorable, not an entry recommendation. Historical cycle returns exclude funding after trade fees; 30s replay is approximate and excludes funding.'),'muted'))
  const wallets=mode==='following'?m.wallets.filter(w=>following(w.address)):m.wallets
  for(const side of ['long','short']){
   detail.append(sideNode(side,sideLabel(side)+' · '+wallets.filter(w=>w.side===side).length))
   for(const w of wallets.filter(w=>w.side===side)){
    const card=el('article',undefined,'wr-op-wallet'),top=el('div',undefined,'wr-op-between'),a=el('a',short(w.address),'wr-link');a.href='/wallet-research/'+w.address+'/';top.append(a,el('small',w.history.qualified&&!w.partial?t('专项合格','Specialty-qualified'):t('未满足专项条件','Specialty not qualified'),'muted'));card.append(top)
    const h=w.history,metrics=el('div',undefined,'wr-op-grid')
    for(const [label,value] of [[t('近30天专项样本 / 胜率','30d specialty n / win rate'),h.n+' / '+rate(h.win)],[t('单周期净收益均值','Mean cycle return'),pct(h.mean,2)],[t('平均盈利 / 亏损','Mean win / loss'),pct(h.avg_win,2)+' / '+pct(h.avg_loss,2)],[t('30秒复现 n / 均值','30s replay n / mean'),h.replay.n+' / '+pct(h.replay.mean,2)],[t('账户30天ROI / 回撤','Account 30d ROI / DD'),pct(finite(w.roi)?w.roi*100:null)+' / '+rate(w.dd)],[t('领头成本 / 标记价','Leader entry / mark'),price(w.entry)+' / '+price(w.mark)],[t('入场价格优势','Entry price advantage'),pct(w.entry_advantage_pct,2)],[t('杠杆 / 名义价值','Leverage / notional'),(finite(w.leverage)?w.leverage+'×':'—')+' / '+money(w.notional)]])metrics.append(metric(label,value))
    card.append(metrics,el('small',(h.complete?t('完整样本','Complete sample'):t('部分或缺失样本','Partial or missing sample'))+' · '+(w.partial?t('部分场所','Partial venues'):t('仓位快照','Position snapshot'))+' '+stamp(w.at)+' · '+t('年龄 ','Age ')+age(w.at)+(Date.now()-w.at>30*60000?' · '+t('仅供观察','Observation only'):''),'muted'))
    const actions=el('div',undefined,'wr-op-actions'),chart=el('a',t('在图表研究','Research on chart'),'wr-action primary');chart.href=positionResearchLink(w.address,[m.coin]);actions.append(chart);watch(actions,w.address);card.append(actions);detail.append(card)
   }
  }
 }
 function render(){
  heading.textContent=mode==='following'?t('我的关注','My followed wallets'):t('钱包动向','Wallet activity')
  list.replaceChildren();overview.replaceChildren();compare.replaceChildren()
  if(!data||data.rule_version!=='wallet-evidence-v2'||Date.now()-data.generated_ms>15*60000||data.generated_ms>Date.now()+60000){info.textContent=failed||data?t('标的统计暂不可用，请查看钱包排行或稍后重试。','Market evidence unavailable; use wallet ranking or retry later.'):t('正在加载标的研究数据…','Loading market evidence…');renderDetail(null);more.hidden=true;return}
  info.textContent=t('仓位覆盖（2小时内） ','Position coverage (within 2h) ')+data.fresh+'/'+data.universe+' · '+t('仓位年龄 最新/中位/最旧 ','Position age newest/median/oldest ')+[data.position_newest_ms,data.position_median_ms,data.position_oldest_ms].map(age).join(' / ')+' · '+t('统计时间 ','Computed ')+stamp(data.generated_ms)
  const eligible=data.markets.filter(currentCandidate),validated=eligible.filter(m=>validation(m))
  overview.append(metric(t('满足研究条件（待验证）','Research conditions met (pending validation)'),String(eligible.length-validated.length)),metric(t('已验证机会','Validated opportunities'),String(validated.length)),metric(t('观察标的','Observation markets'),String(data.markets.length-eligible.length)),metric(t('30分钟内仓位覆盖','Position coverage within 30 min'),data.timely+'/'+data.universe),metric(t('统一成交截止时间','Common fill cutoff'),stamp(data.flow_cutoff_ms)),metric(t('成交数据年龄','Fill data age'),age(data.flow_cutoff_ms)))
  compare.append(el('summary',t('五组前瞻对照 · 尚未启用质量排名','Five prospective comparison groups · quality ranking disabled')))
  for(const [k,zh,en] of [['matched','同标的同方向匹配时点','Matched asset/side/time'],['trend','简单价格趋势','Simple price trend'],['all_consensus','全部钱包方向共识','All-wallet consensus'],['specialty','专项钱包共识','Specialty consensus'],['combined','专项＋行为＋价格','Specialty + action + price']]){
   const v=data.comparison?.[k];compare.append(el('p',t(zh,en)+' · '+t('观察/已完成/成熟缺失 ','Observed/evaluated/mature missing ')+(v?.observed??0)+' / '+(v?.evaluated??0)+' / '+(v?.mature_missing??0)+(v?.holdout?' · '+t('样本外 n/均值 ','Holdout n/mean ')+v.holdout_n+'/'+pct(v.holdout.mean,2):'')+(k==='matched'?' · '+t('匹配缺失 ','Missed matches ')+(v?.missed_controls??0):''),'muted'))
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
   b.append(head,bars(m),el('small',status(m),'muted'),evidenceBlock(m,true),el('small',t('专项合格 ','Qualified ')+sum(m,'qualified')+' · '+t('持仓地址 ','Position addresses ')+sum(m,'counts'),'muted'),el('small',t('近4小时新开仓地址 多/空 ','4h opening addresses L/S ')+m.flow[2].open_wallets.long+'/'+m.flow[2].open_wallets.short+' · '+t('覆盖 ','Coverage ')+m.flow[2].coverage+'/'+data.universe,'muted'))
   b.onclick=()=>{selected=m.coin;render();if(matchMedia('(max-width:760px)').matches)detail.scrollIntoView({block:'start'})};list.append(b)
  }
  if(!markets.length)list.append(el('p',mode==='following'?t('暂无关注钱包的当前标的；可从钱包排行关注。','No current markets from followed wallets; follow from wallet ranking.'):t('暂无匹配标的','No matching markets'),'muted'))
  renderDetail(markets.find(m=>m.coin===selected))
  more.hidden=markets.length<=limit;more.textContent=t('查看更多标的','Show more markets')+' · '+Math.min(limit,markets.length)+'/'+markets.length
 }
 return {apply(d){if(d?.schema!=='charts.wallet-opportunities.v1'||!Array.isArray(d.markets))throw Error('invalid opportunities');if(data?.generated_ms===d.generated_ms&&!failed){render();return;}data=d;failed=false;render()},fail(){failed=true;render()},setMode(m){mode=m;render()},refresh(){render()}}
}
