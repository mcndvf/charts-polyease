import {installPullRefresh} from './pull-refresh.mjs'
import {locale} from './i18n/runtime.mjs'
import {createPortfolioPanel} from './portfolio-panel.mjs'
import {walletFundsButtons,openWalletFunds} from './wallet-funds-entry.mjs'
import {displayFills,fillNet,fillMarket,fillDirection,fillsCsv} from './fill-display.mjs'
import {buildTrades,summarizeTrades,reviewPeriod,tradeNotes,isSpotCoin} from './trade-ledger.mjs'
import {makeEntry,upsertEntry,removeEntry,entryFor,allTags,tagReview,exportJournal,importJournal,JOURNAL_LIMITS} from './trade-journal.mjs'
import {isAddress,normalizeAddress,accountBalance,aggregatePortfolioEquity,accountDisplaySnapshot,accountDisplayMoney,sharedCollateral,separateCollateral,positionProtection,normalizeOrders,positionWatchStatus,positionOverviewMetrics,summarizePositionMetrics,positionDisplayPrice,positionDisplaySize,positionDisplayPercent,sortPositionsByValue,protectionCoverageText} from './hl-account.mjs'
import {planClose,planTpsl,planProtectionChanges,executeProtectionReplacement,estimatePositionPnl,planCancel,planModify,amendableLimitOrder,verifiedLimitOrder,snapChartLimitPrice,planOpen,assetsFromMeta,describeIntent,executeIntent,builderUsable,MIN_NOTIONAL,tradeCapacity,checkOpenCapacity,minimumOpenNotional,exactLimitPrice,formatPrice,limitOpenMax,defaultOpenNotional,planLeverage,executeLeverage,estimatedMargin,perpDexOf,perpDexIndex,isPerpTradeCoin} from './hl-exchange.mjs'

import {followStopPercent,followStopPrice} from './leader-chart.mjs'
import {setActionIcon,setShareControl} from './ui-action-icons.mjs'
import {positionPnlSnapshot,fillPnlSnapshot} from './trade-pnl-share.mjs'
import {createCapacityReads,CAPACITY_REFRESH_MS,capacityRetryDelay} from './hl-capacity-reads.mjs'
import {describeMarket} from './market-catalog.mjs'
import {iconLabel} from './asset-icon.mjs'
import {installModalPolicy,modalCloseButton,modalHeading,dismissModal} from './modal-policy.mjs'
const marketIcon=(coin,label=coin,size=16)=>iconLabel(describeMarket(coin),label,size)

const h=(tag,props={},...kids)=>{const e=document.createElement(tag);for(const [k,v] of Object.entries(props)){if(k==='class')e.className=v;else if(k.startsWith('on'))e[k]=v;else if(v!==false&&v!==null&&v!==undefined)e.setAttribute(k,v===true?'':v)}e.append(...kids.flat().filter(x=>x!==null&&x!==undefined&&x!==false));return e}
const n=(x,d=2)=>x===null||x===undefined||!Number.isFinite(x)?'–':Math.abs(x)>=1000?x.toLocaleString(undefined,{maximumFractionDigits:d}):String(Number(x.toFixed(d+2)))
const balanceNumber=x=>accountDisplayMoney(x)
const signed=(x,d=2)=>x===null||x===undefined||!Number.isFinite(x)?'–':(x>0?'+':'')+n(x,d)
const cls=x=>x>0?'pos':x<0?'neg':''
const day=ms=>new Date(ms).toISOString().slice(0,10),stamp=ms=>new Date(ms).toISOString().slice(0,16).replace('T',' ')+'Z'
const short=a=>a.slice(0,6)+'…'+a.slice(-4)
const acct=(t,x)=>x.name===null||x.name===undefined?t('主账户'):(x.name||t('子账户'))+' · '+short(x.address??x.account)

export function mountAccountHub(deps){
 const {t,accountFeed,fillFeed,openTradeMarket=()=>false,tradeMarketLabel=coin=>coin,getJournal,setJournal,validDrawings,snapshotDrawings,restoreDrawings,reviewTrade,openCoin,getSigner,api,builder:builderConfig,activeCoin=()=>null,track=()=>{},previewAddress,previewState,archive}=deps
 const dialog=h('dialog',{id:'account-hub',class:'account-hub','aria-label':t('交易')})
 const body=h('div',{class:'hub-body'})
 let tab='overview',tagFilter='',recentLimit=10,tradeFilters={coin:'',account:'',side:'',state:'',days:''},tradeLimit=200,expanded=new Set(),message='',exec=null,orderView=null,managedPosition=null,initialOrderMode='market',initialLimitPrice=null,initialOpeningSide=null,opening=null
 const say=(m,err=false)=>{message=m;render();if(err)track('hub_error')}
 const tabs=[['overview',t('持仓')],['orders',t('挂单')],['trades',t('历史成交')],['review',t('交易复盘')],['assets',t('资产')]]
 const resize=h('div',{class:'hub-resize',role:'separator','aria-orientation':'horizontal','aria-label':t('调整图表大小 · 自选列表'),tabindex:'0'})
 const selectTab=id=>{if(mode==='position')setMode('full');if(opening){deps.openingDismiss?.(opening);opening=null;dialog.classList.remove('hub-opening')}orderView=null;managedPosition=null;tab=id;dialog.classList.remove('hub-collapsed');syncControls();if(id==='overview'||id==='assets')accountFeed.refreshBalances?.();track('hub_tab_'+id);render();if(id==='assets')accountFeed.requestPortfolio?.()}
 const tabList=h('div',{class:'hub-tab-list',role:'tablist'},...tabs.map(([id,label])=>h('button',{type:'button',role:'tab','data-tab':id,onclick:()=>selectTab(id)},label)))
 const collapse=h('button',{type:'button',class:'hub-collapse',onclick:()=>{if(mode==='full')setMode('dock');dialog.classList.toggle('hub-collapsed');syncControls()}},'−')
 const maximize=h('button',{type:'button',class:'hub-maximize',onclick:()=>{setMode(mode==='full'?'dock':'full');if(mode==='dock')size(preferredHeight)}},'□')
 const close=h('button',{type:'button',class:'hub-close','aria-label':t('关闭弹窗'),title:t('关闭弹窗'),onclick:()=>dialog.close()},'×')
 const order=h('button',{type:'button',class:'hub-order-entry','data-tab':'order',onclick:()=>selectTab('order')},t('下单'))
 const heading=h('strong',{},t('交易'))
 const back=h('button',{type:'button',class:'hub-return-chart',onclick:()=>dialog.close()},'‹ '+t('返回图表'))
 const allPositions=h('button',{type:'button',class:'hub-all-positions',onclick:()=>{managedPosition=null;orderView=null;accountSelection='';accountExpansion.clear();tab='overview';setMode('full');render();body.scrollTop=0}},t('查看全部持仓'))
 const split=h('button',{type:'button',class:'hub-split',onclick:()=>{setMode('dock');size(preferredHeight)}},t('与图表同时显示'))
 const nav=h('div',{class:'hub-tabs'},h('div',{class:'hub-toolbar'},back,heading,h('div',{class:'hub-window-controls'},allPositions,split,order,collapse,maximize,close)),tabList)
 const mobile=()=>document.body.classList.contains('mobile-workspace')
 let drag=null,preferredHeight=320
 const size=height=>{const parent=dialog.parentElement?.clientHeight??innerHeight;preferredHeight=Math.max(144,Math.min(height,Math.max(144,parent-150)));dialog.style.setProperty('--hub-height',preferredHeight+'px');resize.setAttribute('aria-valuenow',String(Math.round(preferredHeight)));resize.setAttribute('aria-valuemin','144');resize.setAttribute('aria-valuemax',String(Math.max(144,parent-150)))}
 resize.onpointerdown=e=>{if(e.button!==0||mobile()||dialog.classList.contains('hub-maximized'))return;drag={y:e.clientY,height:dialog.clientHeight,id:e.pointerId};resize.setPointerCapture(e.pointerId);e.preventDefault()}
 resize.onpointermove=e=>{if(drag?.id===e.pointerId)size(drag.height+drag.y-e.clientY)}
 resize.onpointerup=resize.onpointercancel=()=>{drag=null}
 resize.onkeydown=e=>{if(!['ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();size(dialog.clientHeight+(e.key==='ArrowUp'?32:-32))}
 const syncControls=()=>{const collapsed=dialog.classList.contains('hub-collapsed'),max=dialog.classList.contains('hub-maximized');setActionIcon(collapse,collapsed?'expand':'collapse');collapse.setAttribute('aria-label',t(collapsed?'展开':'收起'));collapse.title=t(collapsed?'展开':'收起');setActionIcon(maximize,max?'restore':'fullscreen');maximize.title=t(max?'恢复':'最大化');maximize.setAttribute('aria-label',maximize.title);for(const id of ['account-hub-open','mobile-hub'])document.getElementById(id)?.setAttribute('aria-expanded',String(dialog.open))}
 let mode='dock'
 const setMode=next=>{
  const modal=next==='position'
  if(dialog.open&&dialog.matches(':modal')!==modal)dialog.close()
  mode=next;dialog.dataset.mode=next
  dialog.classList.toggle('hub-maximized',next==='full')
  dialog.classList.remove('hub-collapsed')
  back.hidden=next!=='full';allPositions.hidden=!modal;split.hidden=next!=='full'||mobile()
  heading.textContent=t(modal?'管理持仓':'交易')
  if(!dialog.open){if(modal)dialog.showModal();else dialog.show()}
  syncControls()
 }
 const show=(next='full')=>{
  if(document.getElementById('view-chart')?.hidden)document.getElementById('tab-chart')?.click()
  setMode(next)
  if(next==='dock'&&!mobile())size(preferredHeight)
  if(mobile()||next==='position'){heading.tabIndex=-1;heading.focus({preventScroll:true})}
 }
 dialog.append(resize,nav,body)
 dialog.addEventListener('close',()=>{if(dialog.open)return;if(opening)deps.openingDismiss?.(opening);opening=null;dialog.classList.remove('hub-opening');orderView=null;managedPosition=null;initialOpeningSide=null;dialog.classList.remove('hub-maximized','hub-collapsed');delete dialog.dataset.mode;mode='dock';syncControls()})
 dialog.addEventListener('keydown',e=>{if(e.key==='Escape'&&!dialog.querySelector('dialog[open]')){e.preventDefault();dialog.close()}})
 const chartView=document.getElementById('view-chart'),dock=document.getElementById('mobile-dock')
 if(chartView&&dock)chartView.insertBefore(dialog,dock);else document.body.append(dialog)
 syncControls()
 let pendingRender=false,previewExpanded=false;const venueExpanded=new Set();const accountExpansion=new Map();let accountSelection="",accountScope=""
 dialog.addEventListener('focusout',()=>setTimeout(()=>{if(pendingRender&&dialog.open&&!(document.activeElement&&dialog.contains(document.activeElement)&&/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName))){pendingRender=false;render()}},0))

 function trades(){const f=fillFeed.all?.()??[];return buildTrades(f,{funding:accountFeed.funding(),fundingFrom:accountFeed.fundingFrom(),fundingTo:accountFeed.fundingTo?.()}).trades.sort((a,b)=>(b.closedAt??Infinity)-(a.closedAt??Infinity)||b.openedAt-a.openedAt)}

 // ---- overview (P0)
 function statusLine(){
  if(!accountFeed.active)return h('p',{class:'hub-status'},t('未连接钱包或只读地址'));
  const s=accountFeed.status(),cov=fillFeed.coverage?.()??[]
  const synced=s.syncedAt?t('已同步到')+' '+new Date(s.syncedAt).toTimeString().slice(0,5):t('同步中…')
  const from=cov.filter(c=>c.from).map(c=>c.from).sort((a,b)=>a-b)[0]
  const partial=cov.some(c=>c.partial)
  return h('p',{class:'hub-status'},synced+' · '+(from?t('成交覆盖自')+' '+day(from)+(partial?' ('+t('仅交易所保留的最近 10,000 笔')+')':''):t('暂无成交')),s.catalogError?' · '+t('账户范围读取失败，稍后重试'):s.errors?' · '+t('部分账户读取失败，稍后重试'):'')
 }
 function previewBox(){
  const p=previewState()
  const input=h('input',{type:'text',placeholder:'0x…',autocomplete:'off','aria-label':t('只读预览钱包地址'),maxlength:'42',value:p??''})
  const start=()=>{const a=normalizeAddress(input.value.trim());if(!a)return say(t('地址格式不正确'),true);previewAddress(a);track('hub_preview');say(t('只读预览已开启，不计入已登录账户'))};const go=h('button',{type:'button',onclick:start},t('只读预览'));input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();start()}};const paste=h('button',{type:'button',onclick:async()=>{try{const a=normalizeAddress((await navigator.clipboard.readText()).trim());if(!a){input.focus();return}input.value=a;start()}catch{input.focus();say(t('无法读取剪贴板，请手动粘贴地址'));body.querySelector('.hub-preview input')?.focus()}}},t('粘贴地址查看'))
  const off=p?h('button',{type:'button',onclick:()=>{previewAddress(null);say('')}},t('退出预览')):null
  return h('div',{class:'hub-preview'},input,paste,go,off,p?h('p',{class:'hub-note'},t('正在预览')+' '+short(p)+' · '+t('仅读取公开数据，不能下单，也不计入你的账户')):null)
 }
 const signerAvailable=async()=>{try{return await getSigner()}catch{return null}}
 function protectionCell(a,p,manage=false){
  const risk=positionProtection(a,p)
  const part=(kind,orders)=>h('div',{class:'hub-protection-kind','data-kind':kind},h('span',{class:'hub-protection-label'},t(kind==='tp'?'止盈':'止损')),
   orders.length?orders.map(o=>{const estimate=estimatePositionPnl(o.positionTpsl?p:{...p,size:Math.sign(p.size)*Math.min(Math.abs(p.size),Math.abs(o.size))},o.triggerPx)
    return h('div',{class:'hub-protection-order'},h('strong',{},positionDisplayPrice(o.triggerPx)),h('small',{},protectionCoverageText(o,p,t)),
     manage&&estimate!==null?h('small',{class:cls(estimate)},t('预计平仓盈亏')+' '+signed(estimate,4)+' USD'):null,
     manage&&!previewState()?h('button',{type:'button',onclick:()=>prepare('cancel',o)},t('撤单')):null)}):h('small',{},t(risk.status==='ready'?'未设置':risk.status==='pending'?'同步中…':'状态未确认')))
  return h('div',{class:'hub-protection','data-status':risk.status},part('tp',risk.tp),part('sl',risk.sl),risk.status!=='ready'&&(risk.tp.length||risk.sl.length)?h('small',{class:'hub-note'},t('挂单状态待确认')):null)
 }
 const amount=x=>Number.isFinite(x)?accountDisplayMoney(x).slice(1)+' USDC':'—'
 const costAmount=x=>Number.isFinite(x)?x.toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2})+' USDC':'–'
 const positionSize=(p,m)=>m.size===null?'—':positionDisplaySize(m.size)+' '+p.coin.split(':').pop()
 const fundingAmount=x=>accountDisplayMoney(x,{signed:true})
 const percent=positionDisplayPercent
 function positionAlert(p){
  if(!deps.positionPriceAlert||previewState()||!accountFeed.active||!isPerpTradeCoin(p.coin)||!currentAccount(p.account)||currentAccount(p.account).provisional)return
  const owner=accountFeed.master,d=h('dialog',{class:'hub-ask position-price-alert','aria-label':t('持仓预警')})
  const price=h('input',{type:'number',inputmode:'decimal',min:'0',step:'any',required:true,placeholder:t('输入触发价格'),'aria-label':t('触发价')})
  const direction=h('select',{'aria-label':t('方向')},h('option',{value:'below',selected:p.side==='long'},t('低于或等于')),h('option',{value:'above',selected:p.side==='short'},t('高于或等于')))
  const message=h('p',{class:'hub-note',role:'status'}),go=h('button',{type:'button',class:'primary',disabled:true},t('预览预警规则'))
  const valid=()=>Number.isFinite(Number(price.value))&&Number(price.value)>0&&price.value!==''
  price.oninput=()=>{go.disabled=!valid()}
  go.onclick=()=>{if(!valid()||previewState()||accountFeed.master!==owner||!accountFeed.positions(p.coin).some(x=>sameAddress(x.account,p.account)&&x.side===p.side&&x.dex===p.dex)){message.textContent=t('持仓已变化，请重新确认订单。');return}deps.positionPriceAlert({coin:p.coin,direction:direction.value,price:Number(price.value)})}
  const m=positionOverviewMetrics(p)
  d.append(h('div',{class:'modal-head'},h('h3',{},t('持仓预警')+' · '+p.coin),modalCloseButton(d,t('关闭弹窗'))),h('p',{class:'hub-note'},t(p.side==='long'?'多':'空')+' · '+t('开仓均价')+' '+positionDisplayPrice(m.entry)+' · '+t('强平价')+' '+positionDisplayPrice(m.liq)),h('p',{class:'hub-note'},t('按自选价格创建收盘价预警；不随持仓变化自动调整，也不会下单。')),h('label',{},t('方向'),direction),h('label',{},t('触发价'),price),message,h('div',{class:'hub-actions'},h('button',{type:'button',onclick:()=>dismissModal(d)},t('取消')),go))
  installModalPolicy(d);d.addEventListener('close',()=>d.remove(),{once:true});document.body.append(d);d.showModal()
 }
 function pnlShare(snapshot){
  if(!snapshot||!deps.shareTradePnl)return null
  const button=h('button',{type:'button',class:'hub-pnl-share',onclick:e=>{e.stopPropagation();deps.shareTradePnl(snapshot)}})
  return setShareControl(button,t('分享'),{compact:true})
 }
 function sharePosition(a,p){
  return !a?.provisional&&!a?.positionError&&a?.positionAt?pnlShare(positionPnlSnapshot(p,{address:a.address,research:!!previewState(),capturedAt:a.positionAt})):null
 }
 function positionRow(a,p){
  const m=positionOverviewMetrics(p),canAct=!previewState()&&isPerpTradeCoin(p.coin)
  const cell=(key,label,value,sub=null,color='')=>h('td',{class:'hub-overview-field hub-position-'+key,'data-field':key},
   h('span',{class:'hub-mobile-field-label'},t(label)),h('span',{class:'hub-position-number '+color},value),sub)
  const secondary=(label,value,color='')=>h('small',{class:'hub-position-secondary '+color},h('span',{},t(label)+' '),value)
  const market=h('div',{class:'hub-position-market'},h('button',{type:'button',class:'link',onclick:()=>{openCoin(p.coin);dialog.close()}},marketIcon(p.coin)),
   h('span',{class:'hub-position-side '+(p.side==='long'?'pos':'neg')},t(p.side==='long'?'多':'空')+(Number.isFinite(p.leverage?.value)?' · '+n(p.leverage.value)+'x':'')))
  const mode=p.leverage?.type==='cross'?t('全仓'):p.leverage?.type==='isolated'?t('逐仓'):'–'
  return h('tr',{class:'hub-position-row','data-coin':p.coin},
   h('td',{class:'hub-position-market-cell'},market,protectionCell(a,p)),
   cell('size','持仓数量',positionSize(p,m)),
   cell('cost','持仓成本',costAmount(m.cost)),
   cell('value','持仓价值',amount(m.value)),
   cell('entry','开仓均价',positionDisplayPrice(m.entry)),
   cell('mark','标记价格',positionDisplayPrice(m.mark)),
   h('td',{class:'hub-overview-field hub-position-pnl','data-field':'pnl'},
    h('div',{class:'hub-position-pnl-metric'},
     h('div',{class:'hub-position-pnl-value'},h('span',{class:'hub-mobile-field-label'},t('未实现盈亏')),h('span',{class:'hub-position-number '+cls(p.unrealizedPnl),title:accountDisplayMoney(p.unrealizedPnl,{signed:true,full:true})},accountDisplayMoney(p.unrealizedPnl,{signed:true}))),
     secondary('ROE',percent(m.roe,true),cls(m.roe)),sharePosition(a,p))),
   cell('margin','保证金',amount(m.margin),h('small',{class:'hub-position-secondary'},mode)),
   cell('funding','资金费',fundingAmount(m.funding),null,cls(m.funding)),
   cell('liq','强平价',positionDisplayPrice(m.liq),secondary('距离强平',percent(m.distance),m.distance!==null&&m.distance<=0?'neg':'')),
   h('td',{class:'hub-position-actions'},h('div',{class:'hub-actions'},canAct?[h('button',{type:'button',onclick:()=>{managedPosition={owner:accountFeed.master,coin:p.coin,account:p.account,dex:p.dex};orderView=null;tab='overview';render();show('position');body.scrollTop=0}},t('管理')),h('button',{type:'button',onclick:()=>prepare('close',p)},t('平仓')),h('button',{type:'button',onclick:()=>prepare('tpsl',p)},t('止盈止损')),...(deps.positionPriceAlert?[h('button',{type:'button',onclick:()=>positionAlert(p)},t('持仓预警'))]:[])]:null)))
 }
 function orderRows(a){
  return a.orders.map(o=>{
   const kind=o.orderType?.startsWith('Take Profit')?t('止盈'):o.orderType?.startsWith('Stop')?t('止损'):o.orderType||t('限价单')
   return h('li',{class:'hub-order-item'},h('div',{},h('strong',{},marketIcon(o.coin,o.coin+' · '+kind)),h('small',{},t(o.side==='B'?'买':'卖')+' · '+(o.positionTpsl?t('整个仓位'):n(o.size,6))+' · '+t(o.trigger?'触发价':'价格')+' '+n(o.trigger?o.triggerPx:o.price,6)+' · #'+o.oid)),previewState()||!isPerpTradeCoin(o.coin)?null:h('div',{class:'hub-order-actions'},amendableLimitOrder(o)?h('button',{type:'button',onclick:()=>prepare('modify',o)},t('编辑')):null,h('button',{type:'button',onclick:()=>prepare('cancel',o)},t('撤单'))))
  })
 }
 function ordersTab(){
  const list=accountFeed.accounts()
  return [statusLine(),h('h3',{},t('当前挂单')),...list.map(a=>h('section',{class:'hub-account'},h('h3',{},acct(t,a)),a.ordersError||a.ordersIncomplete?.length||!a.ordersAt?h('p',{class:'hub-note'},t('挂单状态待确认')):null,a.orders.length?h('ul',{class:'hub-orders'},...orderRows(a)):h('p',{class:'hub-note'},t(a.ordersAt&&!a.ordersError&&!a.ordersIncomplete?.length?'当前无挂单':'同步中…'))))]
 }
 // The floating chart badge aggregates accounts. List each actual owner
 // separately and reuse the existing position actions, never infer an order
 // account from the net size shown on the badge.
 function positionOverview(coin,selection){
  const positions=accountFeed.positions(coin).filter(p=>!selection?.account||sameAddress(p.account,selection.account)&&p.dex===selection.dex)
  const out=[h('h3',{},marketIcon(coin,t('管理持仓')+' · '+coin,28))]
  for(const a of accountFeed.accounts()){
   const rows=positions.filter(p=>p.account===a.address)
   if(!rows.length)continue
   out.push(h('section',{class:'hub-account','data-position-account':a.address},h('h3',{},acct(t,a)),
    ...rows.map(p=>h('div',{class:'hub-managed-position'},
     h('div',{class:'hub-managed-metrics'},...[['市场',p.coin],['方向',t(p.side==='long'?'多':'空')],['持仓数量',positionSize(p,positionOverviewMetrics(p))],['持仓成本',costAmount(positionOverviewMetrics(p).cost)],['开仓均价',positionDisplayPrice(positionOverviewMetrics(p).entry)],['未实现盈亏',accountDisplayMoney(p.unrealizedPnl,{signed:true})],['标记价格',positionDisplayPrice(positionOverviewMetrics(p).mark)],['持仓价值',amount(positionOverviewMetrics(p).value)],['保证金',amount(positionOverviewMetrics(p).margin)],['ROE',percent(positionOverviewMetrics(p).roe,true)],['当前持仓累计资金费',fundingAmount(positionOverviewMetrics(p).funding)],['强平价',positionDisplayPrice(positionOverviewMetrics(p).liq)],['距离强平',percent(positionOverviewMetrics(p).distance)],['杠杆',p.leverage?t(p.leverage.type==='cross'?'全仓':'逐仓')+' '+p.leverage.value+'x':'—']].map(([k,v])=>h('div',{},h('small',{},t(k)),h('strong',{class:k==='未实现盈亏'?cls(p.unrealizedPnl)+' hub-pnl-inline':''},v,k==='未实现盈亏'?sharePosition(a,p):null)))),
     h('div',{class:'hub-protection-card'},h('div',{class:'hub-managed-heading'},h('h4',{},t('止盈止损')),h('button',{type:'button',onclick:async()=>{if(await prepare('tpsl',p)&&mode==='position')dialog.close()}},t('修改止盈止损'))),protectionCell(a,p,true),h('p',{class:'hub-note'},t('预计盈亏按开仓价与触发价计算，不含手续费、资金费及实际成交滑点。'))),
     h('div',{class:'hub-actions hub-managed-actions'},h('button',{type:'button',onclick:()=>{managedPosition={owner:accountFeed.master,coin:p.coin,account:p.account,dex:p.dex,side:p.side};initialOpeningSide=p.side;tab='order';orderView=null;render();body.scrollTop=0}},t('加仓')),h('button',{type:'button',onclick:async()=>{if(await prepare('close',p)&&mode==='position')dialog.close()}},t('减仓')+' / '+t('平仓')),...(deps.positionPriceAlert?[h('button',{type:'button',onclick:()=>positionAlert(p)},t('持仓预警'))]:[]))))))

  }
  if(!positions.length)out.push(h('p',{class:'hub-note'},t(positionWatchStatus(accountFeed.status(),0).message)))
  return out
 }
 function ownFunds(){
  const owner=deps.openingIdentity?.()
  if(owner?.address&&owner.binding&&!previewState()&&sameAddress(owner.address,accountFeed.master))return walletFundsButtons(kind=>void openWalletFunds(kind,{session:owner,getProvider:async()=>{const signer=await deps.getFundingSigner?.();return sameAddress(signer?.address,owner.address)?signer.provider:null},isCurrent:()=>{const current=deps.openingIdentity?.();return current?.binding===owner.binding&&sameAddress(current?.address,owner.address)&&!previewState()},readInfo:body=>api(body,true,true),refresh:()=>accountFeed.refreshBalances?.()}))
  return null
 }
 let portfolioPanel=null,assetsOwner=null,assetsBinding=null,assetsScope='',assetsFunds=null
 installPullRefresh(body,{locale:()=>locale,resolve:target=>{
  if(!dialog.open||!mobile()||!accountFeed.active||dialog.classList.contains('hub-collapsed')||
     !['overview','assets','orders','trades'].includes(tab)||target.closest('.hub-preview-details,.hub-journal,.portfolio-history-chart'))return null
  const owner=tab==='assets'?normalizeAddress(deps.portfolioOwner?.()):accountFeed.master
  if(!owner)return null
  const section=tab==='assets'&&(target.closest('.portfolio-panel')||owner!==accountFeed.master)?'portfolio':tab
  const scope=section==='portfolio'?assetsScope:tab==='overview'?managedPosition?.account||accountSelection:tab==='assets'?accountSelection:''
  return {key:[owner,section,scope].join(':'),surface:body,
   refresh:signal=>section==='trades'?fillFeed.refreshView():accountFeed.refreshView(section,scope,{signal})}
 }})
 function assetsView(){
  const owner=normalizeAddress(deps.portfolioOwner?.()),identity=deps.openingIdentity?.()
  const binding=identity?.binding
  // Drop filters and controls immediately when their verified subject changes.
  if(owner!==assetsOwner||binding!==assetsBinding){
   assetsOwner=owner;assetsBinding=binding;assetsScope='';portfolioPanel=null;assetsFunds=null
  }
  if(!owner)return [h('div',{class:'hub-actions'},h('button',{type:'button',class:'primary',onclick:()=>{dialog.close();document.getElementById('connect')?.click()}},t('连接或关联 Hyperliquid 钱包')))]
  const source=accountFeed.portfolioSource(owner)??{accounts:[],status:{accountDiscoveryPending:true}}
  if(assetsScope&&!source.accounts.some(a=>a.address===assetsScope))assetsScope=''
  portfolioPanel??=createPortfolioPanel({t,onShare:snapshot=>{if(assetsOwner===normalizeAddress(deps.portfolioOwner?.()))deps.sharePortfolio?.(snapshot)},onShareUpdate:snapshot=>{if(assetsOwner===normalizeAddress(deps.portfolioOwner?.()))deps.updatePortfolioShare?.(snapshot)}})
  if(portfolioPeriod){portfolioPanel.setPeriod(portfolioPeriod);portfolioPeriod=null}
  if(!previewState()&&owner===accountFeed.master&&binding)assetsFunds??=ownFunds()
  else assetsFunds=null
  // The headline follows live balances; history and returns keep their sampled interval.
  const equityRows=assetsScope?source.accounts.filter(a=>a.address===assetsScope):source.accounts
  const equityReady=assetsScope?equityRows.length===1:!source.status.accountDiscoveryPending&&!source.status.accountCatalogError&&source.accounts.length===source.status.accounts
  const panel=portfolioPanel.render({owner,...source,equity:aggregatePortfolioEquity(equityRows,equityReady),scope:assetsScope,funds:assetsFunds,onScope:value=>{assetsScope=value;render()}})
  const details=(!previewState()&&owner===accountFeed.master)?overview(true):[]
  return [panel,...details]
 }
 let portfolioPeriod=null
 function overview(assetsOnly=false){
  const sum=accountFeed.summary(),list=accountFeed.accounts()
  const out=[statusLine()]
  if(!accountFeed.active)return [...out,h('div',{class:'hub-actions'},h('button',{type:'button',class:'primary',onclick:()=>{dialog.close();track('hub_connect_click');document.getElementById('connect')?.click()}},t('连接或关联 Hyperliquid 钱包'))),h('p',{},t('登录钱包或输入公开地址后，这里显示余额、持仓和挂单。')),h('div',{class:'hub-preview-details'},h('strong',{},t('只读预览')),h('p',{class:'hub-note'},t('仅读取公开数据，不能下单，也不计入你的账户')),previewBox())]
  out[0].append(' · '+t('账户')+': '+t('全部')+' ('+list.length+')')
  const status=accountFeed.status(),scopeReady=!status.discoveryPending&&!status.catalogError
  const display=accountDisplaySnapshot(list,status),{balances,pnl}=display
  const pm=summarizePositionMetrics(list,scopeReady&&!status.positionErrors&&status.positionReady===status.accounts)
  const separate=list.filter(separateCollateral),allSeparate=list.length>0&&separate.length===list.length
  const cashLabel=t(display.cashLabel),perpLabel=t('主市场永续权益')
  const availableLabel=t('USDC 可用余额'),holdLabel=t('USDC 占用余额')
  const balanceTime=at=>at?t('余额更新于')+' '+new Date(at).toLocaleTimeString():t('余额同步中…')
  const balanceStale=at=>at&&Date.now()-at>30000?' · '+t('余额待更新'):''
  const isolatedEquity=scopeReady&&separate.length&&separate.every(a=>Number.isFinite(a.summary?.accountValue))?separate.reduce((v,a)=>v+a.summary.accountValue,0):null
  const modeLabel=a=>t(({unifiedAccount:'统一账户',portfolioMargin:'组合保证金账户',disabled:'独立账户',default:'默认账户模式',dexAbstraction:'DEX 抽象账户'})[a.mode]??'账户模式待确认')
  const metric=(label,value,klass='',isSigned=false)=>h('span',{class:'hub-main-metric '+klass},h('small',{},label),h('strong',{class:isSigned?cls(value):'',title:accountDisplayMoney(value,{signed:isSigned,full:true})},accountDisplayMoney(value,{signed:isSigned})))
  if(assetsOnly)out.push(h('div',{class:'hub-summary hub-main-summary'},metric(cashLabel,balances.total,'hub-cash-balance'),metric(availableLabel,balances.available,'hub-available-balance'),metric(t('未实现盈亏'),pnl,'hub-unrealized',true)))
  else out.push(h('h2',{class:'hub-positions-title'},t('当前持仓')),h('div',{class:'hub-summary hub-main-summary'},h('span',{class:'hub-main-metric'},h('small',{},t('持仓数')),h('strong',{},positionWatchStatus(status,sum.positions).count)),metric(t('持仓名义'),sum.notional),metric(t('未实现盈亏'),pnl,'hub-unrealized',true)))

  if(assetsOnly)out.push(h('div',{class:'hub-overview-summary'},h('span',{class:'hub-hold-balance',title:accountDisplayMoney(balances.hold,{full:true})},holdLabel+' '+balanceNumber(balances.hold)),separate.length?h('span',{},t(allSeparate?'主市场永续权益':'独立账户主市场永续权益')+' '+n(isolatedEquity)):null,h('span',{},t('持仓名义')+' '+n(sum.notional)),h('span',{},t('持仓数')+' '+positionWatchStatus(status,sum.positions).count)))
  out.push(h('div',{class:'hub-overview-summary'},h('span',{},t('总持仓保证金')+' '+amount(pm.margin)),h('span',{class:cls(pm.funding)},t('当前持仓累计资金费')+' '+fundingAmount(pm.funding)),h('span',{},t('多头名义')+' '+amount(pm.long)),h('span',{},t('空头名义')+' '+amount(pm.short)),h('span',{class:cls(pm.net)},t('净方向敞口')+' '+fundingAmount(pm.net))))
  if(assetsOnly)out.push(h('p',{class:'hub-note hub-balance-time'},(status.accountDiscoveryPending||status.accountCatalogError?t('正在汇总全部账户余额'):balanceTime(balances.at))+balanceStale(balances.at)))
  // Only the presentation is filtered; the summary above always covers all accounts.
  const scope=String(accountFeed.master??'')+'|'+String(!!previewState())+'|'+String(assetsOnly)
  if(accountScope!==scope){accountScope=scope;accountSelection='';accountExpansion.clear()}
  if(accountSelection&&!list.some(a=>a.address===accountSelection))accountSelection=''
  const picker=h('select',{class:'hub-account-select','aria-label':t('账户'),onchange:e=>{accountSelection=e.target.value;if(accountSelection)accountExpansion.set(accountSelection,true);render();body.scrollTop=0;body.querySelector('.hub-account-toggle')?.focus()}},
   h('option',{value:'',selected:!accountSelection},t('全部')+' · '+list.length),
   ...list.map(a=>h('option',{value:a.address,selected:accountSelection===a.address},acct(t,a))))
  out.push(h('div',{class:'hub-account-picker'},h('strong',{},t('账户')+' ('+list.length+')'),picker))
  for(const a of list.filter(a=>!accountSelection||a.address===accountSelection)){
   const balance=accountBalance(a),label=t(separateCollateral(a)?'现货 USDC 余额':'USDC 总余额')
   const isOpen=accountExpansion.get(a.address)??(!!accountSelection||assetsOnly&&(list.length===1||list.length<=2&&a.positions.length>0)||!assetsOnly&&a.positions.length>0)
   const accountPnl=a.positionAt&&!a.positionError&&a.positions.every(p=>Number.isFinite(p.unrealizedPnl))?a.positions.reduce((v,p)=>v+p.unrealizedPnl,0):null
   const count=a.positionAt&&!a.positionError?String(a.positions.length):a.positions.length?String(a.positions.length):'—'
   const accountMetric=(name,value,klass='')=>h('span',{class:'hub-account-metric'},h('small',{},name),h('strong',{class:klass},value))
   const contentId='hub-account-detail-'+a.address
   const toggle=h('button',{type:'button',class:'hub-account-toggle','aria-expanded':String(isOpen),'aria-controls':contentId,onclick:e=>{const next=e.currentTarget.getAttribute('aria-expanded')!=='true';accountExpansion.set(a.address,next);e.currentTarget.setAttribute('aria-expanded',String(next));document.getElementById(contentId).hidden=!next}},
    h('span',{class:'hub-account-identity'},h('span',{class:'hub-account-chevron','aria-hidden':'true'}),h('span',{class:'hub-account-name'},h('strong',{},acct(t,a)+(a.error?' ⚠':'')),h('small',{},modeLabel(a)))),
    h('span',{class:'hub-account-metrics'+(assetsOnly?'':' hub-position-account-metrics')},...(assetsOnly?[accountMetric(label,balanceNumber(balance.total)),accountMetric(availableLabel,balanceNumber(balance.available))]:[]),accountMetric(t('未实现盈亏'),accountDisplayMoney(accountPnl,{signed:true}),cls(accountPnl)),accountMetric(t('持仓数'),count)))
   const card=h('section',{class:'hub-account hub-account-group','data-account':a.address},h('h3',{class:'hub-account-heading'},toggle))
   const detail=h('div',{class:'hub-account-detail',id:contentId,hidden:!isOpen},
    assetsOnly?h('p',{class:'hub-account-balance'},h('strong',{title:accountDisplayMoney(balance.total,{full:true})},label+' '+balanceNumber(balance.total)),' · ',h('span',{class:'hub-available-balance',title:accountDisplayMoney(balance.available,{full:true})},availableLabel+' '+balanceNumber(balance.available)),' · ',h('span',{class:'hub-hold-balance',title:accountDisplayMoney(balance.hold,{full:true})},holdLabel+' '+balanceNumber(balance.hold))):null,
    assetsOnly?h('p',{class:'hub-note hub-balance-time'},balanceTime(balance.at)+balanceStale(balance.at)):null,
    assetsOnly&&separateCollateral(a)?h('p',{class:'hub-note'},perpLabel+' '+n(a.summary?.accountValue)+' · '+t('可提')+' '+n(a.summary?.withdrawable)+' · '+t('保证金占用')+' '+n(a.summary?.marginUsed)):null,
    assetsOnly&&a.spot.some(b=>b.coin!=='USDC')?h('div',{class:'hub-spot-assets'},h('p',{class:'hub-note'},t(sharedCollateral(a)?'其他账户资产':'其他现货资产')),...a.spot.filter(b=>b.coin!=='USDC').map(b=>{const snap=!a.spotError&&!a.provisional&&a.spotAt?deps.spotShareSnapshot?.(a,b):null;return h('div',{class:'hub-spot-share-row'},iconLabel({coin:b.coin,source:'spot',ticker:b.coin,tokenIndex:b.tokenIndex},b.coin+' '+n(b.total,4),16),snap?h('span',{class:'hub-pnl-inline'},h('small',{},t('未实现盈亏')),h('strong',{class:cls(snap.pnl)},accountDisplayMoney(snap.pnl,{signed:true})),h('small',{},percent(snap.roe,true)),pnlShare(snap)):null)})):null)
   if(assetsOnly&&separateCollateral(a)){
    const venues=Object.entries(a.venueSummaries??{}).filter(([dex])=>dex!=='')
    if(venues.length)detail.append(h('details',{class:'hub-venue-balances',open:venueExpanded.has(a.address),ontoggle:e=>{if(e.target.isConnected){if(e.target.open)venueExpanded.add(a.address);else venueExpanded.delete(a.address)}}},h('summary',{},t('其他永续市场保证金')+' · '+venues.length),...venues.map(([dex,v])=>h('p',{class:'hub-note'},dex+' · '+t('权益')+' '+n(v.at?v.accountValue:null)+' · '+t('可提')+' '+n(v.at?v.withdrawable:null)+' · '+t('保证金占用')+' '+n(v.at?v.marginUsed:null)+(v.at&&Date.now()-v.at>90000?' · '+t('余额待更新'):'')))))
   }
   if(!assetsOnly)detail.append(a.positions.length?h('table',{class:'hub-table hub-positions-table','aria-label':t('当前持仓')},h('thead',{},h('tr',{},...['市场','持仓数量','持仓成本','持仓价值','开仓均价','标记价格','未实现盈亏','保证金','资金费','强平价',''].map(x=>h('th',{scope:'col'},x?t(x):'')))),h('tbody',{},...sortPositionsByValue(a.positions).map(p=>positionRow(a,p)))):h('p',{class:'hub-note'},a.positionAt&&!a.positionError?t('当前无持仓'):t('读取中…')))
   if(a.orders.length)detail.append(h('button',{type:'button',onclick:()=>{tab='orders';render()}},t('当前挂单')+' · '+a.orders.length))
   card.append(detail);out.push(card)
  }
  if(!assetsOnly&&deps.allowPreview?.()!==false)out.push(h('details',{class:'hub-preview-details',open:!!previewState()||previewExpanded,ontoggle:e=>{previewExpanded=e.target.open}},h('summary',{},t('只读预览')),previewBox()))
  if(!assetsOnly){const statusNode=out.shift();const extra=out.find(node=>node.classList.contains('hub-overview-summary'));if(extra){out.splice(out.indexOf(extra),1);out.push(extra)}out.push(statusNode)}
  return out
 }

 // ---- trades (P1) + journal (P3)
 function tradeRow(tr,journal){
  const entry=entryFor(journal,tr),open=expanded.has(tr.id),notes=tradeNotes(tr)
  const row=h('li',{class:'hub-trade'},
   h('button',{type:'button',class:'hub-trade-head','aria-expanded':String(open),onclick:()=>{open?expanded.delete(tr.id):expanded.add(tr.id);render()}},
    h('b',{},marketIcon(tr.coin,fillMarket(tr.coin))),' · '+acct(t,tr)+' · ',h('span',{class:tr.side==='long'?'pos':'neg'},tr.side==='long'?t('多'):t('空')),' · ',stamp(tr.openedAt),tr.status==='open'?' · '+t('持仓中'):'',' · ',h('span',{class:cls(tr.net)},signed(tr.net)),entry?.tags?.length?' · #'+entry.tags.join(' #'):''))
  if(open){
   row.append(h('dl',{class:'hub-breakdown'},
    h('dt',{},t('价格盈亏')),h('dd',{class:cls(tr.pricePnl)},signed(tr.pricePnl)),
    h('dt',{},t('手续费')),h('dd',{class:cls(-tr.fees)},signed(-tr.fees)),
    h('dt',{},t('资金费')),h('dd',{class:cls(tr.funding)},tr.fundingKnown?signed(tr.funding):t('未同步')),
    h('dt',{},t('净盈亏')),h('dd',{class:cls(tr.net)},signed(tr.net)),
    h('dt',{},t('均价')),h('dd',{},n(tr.avgEntry,4)+' → '+(tr.avgExit?n(tr.avgExit,4):'–')),
    h('dt',{},t('最大仓位')),h('dd',{},n(tr.maxSize,4)),
    h('dt',{},t('持仓时长')),h('dd',{},n(tr.holdMs/3600000,1)+' h'),
    h('dt',{},t('成交笔数')),h('dd',{},String(tr.fillCount))),
    notes.length?h('p',{class:'hub-note'},notes.map(k=>({'opening-missing':t('开仓记录超出可读取范围'),gap:t('中间有成交缺口'),'funding-unsynced':t('资金费尚未同步完整')})[k]).join(' · ')):null,
    h('div',{class:'hub-actions'},h('button',{type:'button',onclick:()=>{track('trade_review');dialog.close();reviewTrade({coin:tr.coin,period:reviewPeriod(tr),t:tr.openedAt,id:tr.id})}},t('在图上复盘')),
     entry?.drawings?.length?h('button',{type:'button',onclick:()=>{dialog.close();openCoin(tr.coin);restoreDrawings(entry.drawings,tr.coin);track('journal_restore')}},t('恢复当时的绘图')):null),
    journalEditor(tr,entry,journal))
  }
  return row
 }
 function journalEditor(tr,entry,journal){
  const note=h('textarea',{maxlength:String(JOURNAL_LIMITS.note),rows:'3','aria-label':t('为什么做这笔'),placeholder:t('为什么做这笔？')},entry?.note??'')
  const tags=h('input',{type:'text','aria-label':t('标签，逗号分隔'),placeholder:t('标签，逗号分隔'),value:(entry?.tags??[]).join(', ')})
  const snap=h('input',{type:'checkbox',id:'snap-'+tr.id});const snapLabel=h('label',{for:'snap-'+tr.id},t('保存当前图上的绘图快照'))
  return h('div',{class:'hub-journal','data-trade':tr.id},note,tags,h('div',{},snap,snapLabel),h('button',{type:'button',onclick:()=>{
   try{
    const drawings=snap.checked?snapshotDrawings(tr.coin):entry?.drawings
    const next=upsertEntry(journal,makeEntry(tr,{note:note.value,tags:tags.value.split(/[,，]/),drawings,period:reviewPeriod(tr)}),validDrawings)
    setJournal(next);track('journal_save');say(t('已保存笔记'))
   }catch(e){say(e.message==='journal_full'?t('笔记已满，请先删除旧记录'):t('笔记无效'),true)}
  }},t('保存笔记')),entry?h('button',{type:'button',onclick:()=>{setJournal(removeEntry(journal,entry.id));say(t('已删除笔记'))}},t('删除笔记')):null)
 }
 function tradesTab(){
  const journal=getJournal(),all=trades(),shown=all.filter(x=>(!tagFilter||entryFor(journal,x)?.tags.includes(tagFilter))&&(!tradeFilters.coin||x.coin===tradeFilters.coin)&&(!tradeFilters.account||x.account===tradeFilters.account)&&(!tradeFilters.side||x.side===tradeFilters.side)&&(!tradeFilters.state||x.status===tradeFilters.state)&&(!tradeFilters.days||(x.closedAt??x.openedAt)>=Date.now()-Number(tradeFilters.days)*86400000)),s=summarizeTrades(shown)
  const filter=(key,label,options)=>h('label',{},t(label),h('select',{'aria-label':t(label),onchange:e=>{tradeFilters[key]=e.target.value;tradeLimit=200;render()}},h('option',{value:''},t('全部')),...options.map(([v,l])=>h('option',{value:v,selected:tradeFilters[key]===v},l))))
  const filters=h('div',{class:'hub-trade-filters'},filter('coin','市场',[...new Set(all.map(x=>x.coin))].map(v=>[v,fillMarket(v)])),filter('account','账户',[...new Map(all.map(x=>[x.account,acct(t,x)])).entries()]),filter('side','方向',[['long',t('多')],['short',t('空')]]),filter('state','状态',[['open',t('持仓中')],['closed',t('已平仓')]]),filter('days','时间范围',[[1,t('最近24小时')],[7,t('最近7天')],[30,t('最近30天')],[90,t('最近90天')]].map(([v,l])=>[String(v),l])))
  const cov=fillFeed.coverage?.()??[]
  const toggle=h('input',{type:'checkbox',id:'archive-opt',checked:archive.enabled()?true:false,onchange:async e=>{archive.set(e.target.checked);if(!e.target.checked)await archive.clear();say(e.target.checked?t('将在本机保存成交历史'):t('已清除本机成交历史'))}})
  const tagSel=h('select',{'aria-label':t('按标签筛选'),onchange:e=>{tagFilter=e.target.value;render()}},h('option',{value:''},t('全部标签')),...allTags(journal).map(([tag,c])=>h('option',{value:tag,selected:tag===tagFilter},'#'+tag+' ('+c+')')))
  const recent=displayFills((fillFeed.all?.()??[]).filter(f=>(!tradeFilters.coin||f.coin===tradeFilters.coin)&&(!tradeFilters.account||f.account===tradeFilters.account)&&(!tradeFilters.days||f.time>=Date.now()-Number(tradeFilters.days)*86400000)))
  const exact=x=>Number.isFinite(x)?x.toLocaleString(undefined,{maximumFractionDigits:15}):'—'
  const exactSigned=x=>Number.isFinite(x)?(x>0?'+':'')+exact(x):'—'
  const columns=['成交时间','市场','账户','方向','价格','数量','成交金额','手续费','价格盈亏','成交净盈亏']
  const cell=(label,content,extra='')=>h('td',{class:extra},h('small',{class:'hub-fill-mobile-label'},t(label)),content)
  const exportCsv=()=>{const url=URL.createObjectURL(new Blob(['\ufeff',fillsCsv(recent)],{type:'text/csv;charset=utf-8'}));h('a',{href:url,download:'chats-fills.csv'}).click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
  const recentSection=h('section',{class:'hub-account hub-recent-fills'},h('div',{class:'hub-fills-heading'},h('h3',{},t('最近成交')),h('button',{type:'button',disabled:!recent.length,onclick:exportCsv},t('导出 CSV'))),
   h('div',{class:'hub-fills-wrap'},h('table',{class:'hub-table hub-fills-table','aria-label':t('最近成交')},h('thead',{},h('tr',{},...columns.map(x=>h('th',{scope:'col'},t(x))))),
   h('tbody',{},...recent.slice(0,recentLimit).map(f=>{
    const net=fillNet(f),displayPrice=f.fillCount>1?Number(f.price.toPrecision(5)):f.price
    return h('tr',{class:'hub-fill-row','data-coin':f.coin,'data-fill-count':f.fillCount},
     cell('成交时间',new Date(f.time).toLocaleString()),
     cell('市场',marketIcon(f.coin,fillMarket(f.coin)),'hub-fill-market'),
     cell('账户',acct(t,f)),cell('方向',h('span',{class:f.side==='B'?'pos':'neg'},t(fillDirection(f)))),
     cell('价格',h('span',{title:exact(f.price)},exact(displayPrice))),
     cell('数量',exact(f.size)),cell('成交金额',exact(f.notional)+(isSpotCoin(f.coin)&&!f.coin.endsWith('/USDC')?'':' USDC')),
     cell('手续费',Number.isFinite(f.fee)?exact(f.fee)+(f.feeToken?' '+f.feeToken:''):'—'),
     cell('价格盈亏',h('span',{class:cls(f.pnl)},exactSigned(f.pnl))),
     cell('成交净盈亏',h('span',{class:'hub-pnl-inline'},h('span',{class:cls(net)},exactSigned(net)+(net==null?'':' USDC')),pnlShare(fillPnlSnapshot(f,{research:!!previewState()}))),'hub-fill-net'))
   })))),recent.length?null:h('p',{class:'hub-note'},t('暂无成交')),recent.length>recentLimit?h('button',{type:'button',onclick:()=>{recentLimit+=20;render()}},t('加载更多')):null)
  const markets=fillFeed.markets?.()??[]
  const marketNav=h('section',{class:'hub-trade-markets'},h('strong',{},t('成交品种')),h('div',{class:'hub-trade-market-list'},...markets.map(m=>h('button',{type:'button',onclick:async()=>{if(await openTradeMarket(m.coin)){dialog.close();document.getElementById('tab-chart')?.click()}}},tradeMarketLabel(m.coin)+' · '+m.count))))
  return [statusLine(),marketNav,h('div',{class:'hub-summary'},h('span',{},t('交易')+' '+s.count),h('span',{},t('胜')+' '+s.wins+' / '+t('负')+' '+s.losses),h('span',{class:cls(s.net)},t('净盈亏')+' '+signed(s.net)),h('span',{},t('价格盈亏')+' '+signed(s.pricePnl)),h('span',{},t('手续费')+' '+n(s.fees)),h('span',{},t('资金费')+' '+(shown.some(x=>x.status==='closed'&&!x.fundingKnown)?t('未同步'):signed(s.funding))),s.incomplete?h('span',{class:'hub-note'},s.incomplete+' '+t('笔数据不完整')):null),
   filters,recentSection,tagSel,shown.length?h('ul',{class:'hub-trades'},...shown.slice(0,tradeLimit).map(x=>tradeRow(x,journal))):h('p',{},cov.some(c=>c.loading)?t('正在读取成交历史…'):t('暂无成交')),shown.length>tradeLimit?h('button',{type:'button',onclick:()=>{tradeLimit+=200;render()}},t('加载更多')):null,
   h('p',{class:'hub-note'},h('span',{},toggle),h('label',{for:'archive-opt'},' '+t('在本机保存成交历史（仅存于此浏览器，可随时清除）')))]
 }
 function reviewTab(){
  const journal=getJournal(),all=trades(),tags=allTags(journal)
  const file=h('input',{type:'file',accept:'application/json','aria-label':t('导入笔记'),onchange:async e=>{const f=e.target.files?.[0];if(!f)return;try{setJournal(importJournal(await f.text(),journal,validDrawings));say(t('已导入笔记'))}catch{say(t('导入失败：文件无效或超出上限'),true)}}})
  const stats=summarizeTrades(all);return [h('div',{class:'hub-summary'},h('span',{},t('交易')+' '+stats.count),h('span',{},t('胜')+' '+stats.wins+' / '+t('负')+' '+stats.losses),h('span',{class:cls(stats.net)},t('净盈亏')+' '+signed(stats.net))),h('p',{class:'hub-note'},t('笔记与标签随工作区同步；绘图快照只保存绘图，不保存行情。')),
   tags.length?h('ul',{class:'hub-tags'},...tags.map(([tag,c])=>{const r=tagReview(journal,all,tag);return h('li',{},h('button',{type:'button',class:'link',onclick:()=>{tagFilter=tag;tab='trades';render()}},'#'+tag),' · '+c+' · '+t('胜率')+' '+(r.closed?Math.round(r.wins/r.closed*100)+'%':'–')+' · '+t('净盈亏')+' '+signed(r.net))})):h('p',{},t('还没有标签。')+' '+t('历史成交')+' → '+t('保存笔记')),
   h('div',{class:'hub-actions'},h('button',{type:'button',onclick:()=>{const a=h('a',{href:URL.createObjectURL(new Blob([exportJournal(journal)],{type:'application/json'})),download:'trade-journal.json'});a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}},t('导出笔记')),file)]
 }


 // ---- order ticket for the chart's market (P4 open)
 function openingSummary(draft){
  const price=h('strong',{},'—'),current=h('strong',{},'—'),difference=h('strong',{},'—')
  const view=h('section',{class:'hub-opening-summary'},h('h3',{},marketIcon(draft.coin,draft.coin+' · '+t(draft.side==='long'?'买入 / 做多':'卖出 / 做空'),28)),h('p',{class:'hub-note'},t('关注钱包')+' · '+short(draft.wallet)+' · '+new Date(draft.time).toLocaleString()),h('div',{class:'hub-opening-quotes'},h('div',{},h('small',{},t('钱包成交价')),price),h('div',{},h('small',{},t('参考现价')),current),h('div',{},h('small',{},t('价格变化')),difference)),h('p',{class:'hub-note'},t('仅参考历史成交，按你的账户和当前市场价格下单。')))
  const update=mark=>{mark=mark??draft.currentPrice;const p=draft.fillPrice;price.textContent=p>0?n(p,6):draft.fillChecked?t('暂无数据'):t('正在加载…');current.textContent=mark>0?n(mark,6):'—';difference.textContent=p>0&&mark>0?signed((mark/p-1)*100,2)+'%':'—'}
  update(null);return {view,update}
 }
 const orderCoin=()=>managedPosition?.coin??activeCoin()
 // Visitors without a wallet see the order ticket they would use (disabled), with the
 // connect action where the submit button sits, instead of an empty panel.
 function guestOrderPreview(coin){
  const label=coin?tradeMarketLabel(coin):'',title=t('下单')+(label?' · '+label:''),guestLimit=initialLimitPrice;initialLimitPrice=null
  const connect=()=>{dialog.close();track('hub_connect_click');document.getElementById('connect')?.click()}
  const ticket=h('fieldset',{class:'hub-guest-ticket',disabled:true},h('legend',{},title),
   h('div',{class:'hub-guest-sides'},h('button',{type:'button',class:'hub-guest-buy'},t('买入 / 做多')),h('button',{type:'button',class:'hub-guest-sell'},t('卖出 / 做空'))),
   h('label',{},t('订单类型'),h('select',{},h('option',{selected:!guestLimit},t('市价单')),h('option',{selected:!!guestLimit},t('限价')))),
   ...(guestLimit?[h('label',{},t('限价'),h('input',{type:'text',class:'hub-guest-limit',value:guestLimit}))]:[]),
   h('label',{},t('数量'),h('input',{type:'text',inputmode:'decimal',placeholder:'0.00'})),
   h('label',{},t('杠杆'),h('input',{type:'text',placeholder:'—'})))
  return [h('p',{},t('登录钱包后，可在当前图表的市场直接下单。')),ticket,
   h('div',{class:'hub-actions'},h('button',{type:'button',class:'primary hub-guest-connect',onclick:connect},t('连接或关联 Hyperliquid 钱包'))),
   h('p',{class:'hub-note'},t('符合官方条件时，前 2500 万美元交易量享受基础手续费 4% 优惠（不适用于子账户或 Vault）。'))]
 }
 function orderTab(){
  const coin=orderCoin(),focused=mode==='position'&&!!managedPosition
  if(previewState())return [h('p',{},t('只读预览中不能下单。'))]
  if(opening&&coin!==opening.coin)return [openingSummary(opening).view,h('button',{type:'button',class:'primary',onclick:()=>deps.openingResume?.()},t('返回原订单'))]
  if(!accountFeed.active){
   if(opening){const draft=opening,google=deps.openingIdentity?.()?.authType==='google';return [openingSummary(draft).view,h('p',{},t(google?'Google 账户已登录，关联交易钱包即可继续下单。':'连接交易钱包即可继续此订单。')),h('p',{class:'hub-note'},t('连接成功后自动恢复此订单，不会自动下单。')),h('div',{class:'hub-actions hub-opening-action'},h('button',{type:'button',class:'primary',onclick:()=>{deps.openingConnect?.(draft);dialog.close();track('hub_connect_click')}},t(google?'关联钱包并继续':'连接钱包并继续')))]}
   return guestOrderPreview(coin)
  }
  if(!coin)return [h('p',{},t('请先在图表中选择市场'))]
  if(!isPerpTradeCoin(coin))return [h('p',{},t('该市场暂不支持在图上执行'))]
  const owner=accountFeed.master,context=focused?{account:managedPosition.account}:deps.tradeContext?.(coin)??{}
  const saveContext=patch=>{if(!focused)deps.setTradeContext?.(coin,patch)}
  if(orderView?.owner===owner&&orderView.coin===coin){orderView.refresh();return orderView.content}
  const openingSide=opening?.side??(focused?managedPosition.side:initialOpeningSide);initialOpeningSide=null
  const summary=opening?openingSummary(opening):null
  const acctSel=h('select',{'aria-label':t('账户')})
  const positionLine=h('p',{class:'hub-note'}),openingAccount=h('p',{class:'hub-note hub-opening-account'}),amountLabel=h('span',{},t('交易金额（仓位价值）'))
  const notional=h('input',{type:'number',inputmode:'decimal',min:String(MIN_NOTIONAL),step:'any',placeholder:opening?t('输入交易金额'):'—','aria-label':t(perpDexOf(coin)?'名义价值':'金额 (USDC 名义价值)')})
  const unit=h('select',{'aria-label':t('金额单位')},...[['notional','名义价值'],['margin','保证金'],['size','数量']].map(([v,k])=>h('option',{value:v,selected:openingSide?v==='notional':context.unit===v},t(k))))
  const slip=h('input',{type:'number',min:'0.1',max:'10',step:'0.1',value:String((context.slippage??.01)*100),'aria-label':t('最大滑点 %')})
  const orderMode=h('select',{'aria-label':t('订单类型')},h('option',{value:'market',selected:initialOrderMode==='market'},t('市价单')),h('option',{value:'limit',selected:initialOrderMode==='limit'},t('限价单')+' (GTC)'))
  initialOrderMode='market'
  if(orderMode.value==='limit'&&unit.value==='size')unit.value='notional'
  const limitPrice=h('input',{type:'number',inputmode:'decimal',step:'any',min:'0',placeholder:'—','aria-label':t('限价')})
  const isLimit=()=>orderMode.value==='limit',basis=()=>isLimit()?Number(limitPrice.value):cap?.mark,orderSlip=()=>isLimit()?.01:Number(slip.value)/100
  const modeButtons=h('div',{class:'hub-order-modes',role:'group','aria-label':t('订单类型')})
  const marketMode=h('button',{type:'button',onclick:()=>{if(orderMode.value!=='market'){orderMode.value='market';orderMode.onchange()}}},t('市价单'))
  const limitMode=h('button',{type:'button',onclick:()=>{if(orderMode.value!=='limit'){orderMode.value='limit';orderMode.onchange()}}},t('限价单'))
  modeButtons.append(marketMode,limitMode)
  const usePrice=h('button',{type:'button',onclick:()=>{if(!cap)return;try{limitPrice.value=exactLimitPrice(Number(formatPrice(cap.mark,cap.szDecimals)),cap.szDecimals);limitPrice.oninput()}catch{}}},t('标记价格'))
  let priceEdited=false
  const applyLimit=price=>{if(!(Number(price)>0))return;if(orderMode.value!=='limit'){orderMode.value='limit';orderMode.onchange?.()}limitPrice.value=String(price);priceEdited=true;limitPrice.oninput?.()}
  const tp=h('input',{type:'number',step:'any',min:'0',value:openingSide?'':context.tp??'',placeholder:t('留空则不设置'),'aria-label':t('止盈触发价')}),sl=h('input',{type:'number',step:'any',min:'0',value:openingSide?'':context.sl??'',placeholder:t('留空则不设置'),'aria-label':t('止损触发价')})
  const leverageButton=h('button',{type:'button',class:'hub-leverage-button',onclick:()=>void editLeverage(acctSel.value,coin,Number(slip.value)/100,canonicalAmount)},t('杠杆')+' —'),marginLine=h('p',{class:'hub-note hub-order-margin'}),limits=h('p',{class:'hub-note hub-order-capacity',role:'status'},t('正在检查余额…')),feedback=h('p',{class:'hub-note hub-order-feedback',role:'status'})
  let cap=null,job=0,lastAt=0,retryAt=0,pending=false,manual=!!openingSide||context.amount!=null,localBusy=false,err='',timer,canonicalAmount=openingSide?null:context.amount??null;notional.value=canonicalAmount??''
  const displayAmount=()=>{if(document.activeElement===notional)return;const value=canonicalAmount===null?'':unit.value==='margin'&&cap?canonicalAmount/cap.leverage:unit.value==='size'&&cap?canonicalAmount/(basis()||cap.mark):canonicalAmount;notional.value=value===''?'':String(Number(Number(value).toPrecision(9)))}
  const current=()=>orderView===view&&accountFeed.master===owner&&!previewState()&&orderCoin()===coin
  const cash=x=>'$'+x.toFixed(2)
  function validate(){
   summary?.update(cap?.mark)
   const amount=canonicalAmount??0,sideMax=cap?(isLimit()?limitOpenMax(cap,basis()):cap.max):[0,0],max=opening?sideMax[openingSide==='long'?0:1]:Math.max(...sideMax)
   let validPrice=true,min=cap?.minimum??MIN_NOTIONAL
   if(isLimit()){try{exactLimitPrice(basis(),cap?.szDecimals);min=minimumOpenNotional(basis(),cap.szDecimals)}catch{validPrice=false}}
   limitField.hidden=!isLimit();slipField.hidden=isLimit();tpField.hidden=slField.hidden=isLimit()
   if(cap)limits.textContent=opening?t('最低金额')+' '+cash(min)+' · '+t('可交易上限')+' '+cash(max):t('最低金额')+' '+(validPrice?cash(min):'—')+' · '+t('可交易上限')+' · '+t('多')+' '+cash(sideMax[0])+' / '+t('空')+' '+cash(sideMax[1])+' · '+cap.leverage+'x · '+cap.collateral
   marketMode.setAttribute('aria-pressed',String(!isLimit()));limitMode.setAttribute('aria-pressed',String(isLimit()))
   marketMode.disabled=limitMode.disabled=orderMode.disabled=limitPrice.disabled=localBusy||executing
   usePrice.disabled=localBusy||executing||!cap
   note.textContent=isLimit()?t('未成交部分保留在订单簿，直至成交或撤单。限价单可立即成交。')+' '+t('限价单不附带止盈止损') : marketNote
   if(builderConfig)note.textContent+=' '+t('通过本页下单包含')+' '+(builderConfig.f/10)+' bp '+t('界面费用。')
   const reason=i=>localBusy||executing?t('正在处理…'):!cap?t(pending?'正在检查余额…':'无法确认可交易金额'):!validPrice?t('请输入有效限价（符合价格精度）'):amount<min||!Number.isFinite(amount)?t('按当前价格及数量精度，最低下单金额')+' '+cash(min):amount>sideMax[i]?t('金额超过可交易上限')+' '+cash(sideMax[i]):''
   for(const [button,i] of [[buy,0],[sell,1]]){const why=reason(i);button.disabled=!!why;button.title=why}
   feedback.textContent=err||(!validPrice&&cap?t('请输入有效限价（符合价格精度）'):'')||(!localBusy&&cap&&(amount<min||amount>max||!Number.isFinite(amount))?(max<min?t('余额不足，无法达到最低下单金额'):amount<min?t('按当前价格及数量精度，最低下单金额')+' '+cash(min):t('金额超过可交易上限')+' '+cash(max)):'')
   notional.disabled=!cap||localBusy;unit.disabled=!cap||localBusy||(isLimit()&&!validPrice);notional.min='0';notional.removeAttribute('max')
   acctSel.disabled=focused||localBusy||executing
   leverageButton.disabled=localBusy||executing||!cap||!Number.isSafeInteger(cap.maxLeverage)
   leverageButton.textContent=cap?t(cap.leverageType==='cross'?'全仓':'逐仓')+' '+cap.leverage+'x ▾':t('杠杆')+' —'
   const margin=cap&&notional.value!==''?estimatedMargin(amount,cap.leverage):null
   marginLine.textContent=cap?t('可用余额')+' '+cash(opening?cap.available[openingSide==='long'?0:1]:Math.min(...cap.available))+' '+cap.collateral+' · '+t('预计初始保证金（不含费用）')+' '+(margin===null?'—':cash(margin)+' '+cap.collateral):''
  }
  async function refreshCapacity(force=false){
   if(!current()||localBusy||executing||!acctSel.value)return
   if(Date.now()<retryAt||!force&&(pending||Date.now()-lastAt<CAPACITY_REFRESH_MS))return
   const slippage=orderSlip(),account=acctSel.value,id=++job
   cap=null;pending=true;limits.textContent=t('正在检查余额…');validate()
   try{
    if(!(slippage>=.001&&slippage<=.1))throw Error('invalid_slippage')
    const next=await capacity(account,coin,slippage,'capacity',force)
    if(!current()||id!==job)return
    cap=next;lastAt=next.observedAt??Date.now();retryAt=0
    if(isLimit()&&!priceEdited&&!limitPrice.value){try{limitPrice.value=exactLimitPrice(Number(formatPrice(cap.mark,cap.szDecimals)),cap.szDecimals)}catch{}}
    limits.textContent=t('最低金额')+' '+cash(cap.minimum)+' · '+t('可交易上限')+' · '+t('多')+' '+cash(cap.max[0])+' / '+t('空')+' '+cash(cap.max[1])+' · '+cap.leverage+'x · '+cap.collateral
    if(!manual)canonicalAmount=defaultOpenNotional(cap);displayAmount()
   }catch(e){if(current()&&id===job){lastAt=Date.now();retryAt=lastAt+capacityRetryDelay(e,lastAt);limits.textContent=errorText(t,e);if(!manual){canonicalAmount=null;notional.value=''}}}
   finally{if(current()&&id===job){pending=false;validate()}}
  }
  function refresh(){
   const accounts=accountFeed.accounts().filter(a=>!focused||sameAddress(a.address,context.account)),before=acctSel.value
   const key=JSON.stringify(accounts.map(a=>[a.address,acct(t,a)]))
   if(acctSel.dataset.key!==key){acctSel.replaceChildren(...accounts.map(a=>h('option',{value:a.address},acct(t,a))));acctSel.dataset.key=key;if(accounts.some(a=>a.address===before))acctSel.value=before;else if(accounts.some(a=>a.address===context.account))acctSel.value=context.account}
   const selectedAccount=accounts.find(a=>a.address===acctSel.value)
   openingAccount.textContent=selectedAccount?t('我的交易钱包')+' · '+acct(t,selectedAccount)+' · '+short(selectedAccount.address):t('正在检查余额…')
   const ps=accountFeed.positions(coin).filter(p=>p.account===acctSel.value)
   positionLine.textContent=t('当前持仓')+': '+(ps.length?ps.map(p=>(p.side==='long'?t('多'):t('空'))+' '+n(Math.abs(p.size),4)+' @ '+n(p.entryPx,4)).join(' | '):t('当前无持仓'))
   if(before!==acctSel.value){manual=!!openingSide||context.amount!=null;err='';lastAt=0;retryAt=0;pending=false;++job;cap=null;canonicalAmount=openingSide?null:context.amount??null;displayAmount()}
   void refreshCapacity();validate()
  }
  const go=side=>async()=>{
   if(!current()||localBusy||!cap||(openingSide&&side!==openingSide)||(side==='long'?buy:sell).disabled)return
   const a=currentAccount(acctSel.value);if(!a||focused&&(!sameAddress(a.address,context.account)||!accountFeed.positions(coin).some(p=>sameAddress(p.account,a.address)&&p.dex===managedPosition.dex&&p.side===side)))return
   saveContext({account:a.address,amount:canonicalAmount,amountMode:'fixed',unit:unit.value,slippage:Number(slip.value)/100,tp:tp.value?Number(tp.value):null,sl:sl.value?Number(sl.value):null});err='';localBusy=true;validate();track('order_ticket_'+side)
   try{const result=await prepare('open',{account:a,coin,side,notional:canonicalAmount,slippage:orderSlip(),orderMode:orderMode.value,limitPrice:isLimit()?basis():null,tp:!isLimit()&&tp.value?Number(tp.value):null,sl:!isLimit()&&sl.value?Number(sl.value):null},{onNotice:msg=>{err=msg},openingReview:!!opening});if(result&&focused){dialog.close();return}if(result&&!isLimit()){tp.value=sl.value='';saveContext({tp:null,sl:null})}}
   finally{localBusy=false;if(current()){lastAt=0;void refreshCapacity(true);validate()}}
  }
  const buy=h('button',{type:'button',class:'buy',onclick:go('long')},opening?t('预览做多订单'):t('买入 / 做多')),sell=h('button',{type:'button',class:'sell',onclick:go('short')},opening?t('预览做空订单'):t('卖出 / 做空'))
  acctSel.onchange=()=>{if(!focused)deps.selectTradeAccount?.(coin,acctSel.value);tp.value=sl.value='';manual=!!openingSide;err='';lastAt=0;retryAt=0;pending=false;++job;cap=null;canonicalAmount=null;notional.value='';refresh()}
  notional.oninput=()=>{manual=true;err='';const raw=notional.value===''?0:Number(notional.value);canonicalAmount=unit.value==='margin'?raw*(cap?.leverage??0):unit.value==='size'?raw*(basis()||0):raw;if(!Number.isFinite(canonicalAmount)||canonicalAmount<0)canonicalAmount=0;saveContext({amount:canonicalAmount,amountMode:'fixed',unit:unit.value});validate()}
  unit.onchange=()=>{amountLabel.textContent=t(unit.value==='margin'?'保证金':unit.value==='size'?'数量':'交易金额（仓位价值）');saveContext({unit:unit.value});displayAmount();validate()}
  slip.oninput=()=>{if(Number(slip.value)>=.1&&Number(slip.value)<=10)saveContext({slippage:Number(slip.value)/100});err='';cap=null;++job;pending=Date.now()>=retryAt;if(pending)limits.textContent=t('正在检查余额…');validate();clearTimeout(timer);timer=setTimeout(()=>{if(!current())return;pending=false;lastAt=0;void refreshCapacity();validate()},250)}
  tp.onchange=sl.onchange=()=>saveContext({tp:tp.value?Number(tp.value):null,sl:sl.value?Number(sl.value):null})
  const presetRow=h('div',{class:'hub-order-presets'},...[10,25,50,75,100].map(v=>h('button',{type:'button',onclick:()=>{if(!cap)return;canonicalAmount=Math.floor((opening?(isLimit()?limitOpenMax(cap,basis()):cap.max)[openingSide==='long'?0:1]:Math.min(...(isLimit()?limitOpenMax(cap,basis()):cap.max)))*v)/100;manual=true;saveContext({amount:canonicalAmount,amountMode:'fixed',unit:unit.value});displayAmount();validate()}},v+'%')))
  const marketNote=t('市价单以 IOC 限价成交，超出滑点部分不成交；杠杆沿用该账户在此市场的当前设置。下单前会显示完整确认。'),note=h('p',{class:'hub-note'})
  const limitField=h('label',{},t('限价'),' ',h('div',{class:'hub-limit-input'},limitPrice,usePrice)),slipField=h('label',{},t('最大滑点 %'),' ',slip),tpField=h('label',{},t('止盈触发价'),' ',tp),slField=h('label',{},t('止损触发价'),' ',sl)
  limitPrice.oninput=()=>{priceEdited=true;err='';displayAmount();validate()}
  orderMode.onchange=()=>{if(isLimit()&&!priceEdited&&!limitPrice.value&&cap){try{limitPrice.value=exactLimitPrice(Number(formatPrice(cap.mark,cap.szDecimals)),cap.szDecimals)}catch{}}if(isLimit()&&unit.value==='size'&&!(basis()>0))unit.value='notional';err='';displayAmount();cap=null;++job;pending=false;lastAt=0;void refreshCapacity(true);validate()}
  const content=opening?[summary.view,openingAccount,positionLine,h('div',{class:'hub-opening-balance'},marginLine,leverageButton),limits,h('div',{class:'hub-ticket'},h('label',{},amountLabel,h('div',{class:'hub-order-amount'},notional,unit))),presetRow,feedback,h('details',{class:'hub-opening-advanced'},h('summary',{},t('高级设置')),h('div',{class:'hub-ticket'},h('label',{},t('账户'),acctSel),modeButtons,limitField,slipField,tpField,slField),note),h('div',{class:'hub-actions hub-opening-action'},openingSide==='long'?buy:sell)]:[h('h3',{},marketIcon(coin,t('下单')+' · '+coin,28)),...(openingSide?[h('p',{class:'hub-warn'},t(openingSide==='long'?'买入 / 做多':'卖出 / 做空')+' · '+t('下单前会显示完整确认。'))]:[]),positionLine,leverageButton,modeButtons,limits,marginLine,
   h('div',{class:'hub-ticket'},h('label',{},t('账户'),' ',acctSel),h('label',{},t('金额'),' ',h('div',{class:'hub-order-amount'},notional,unit)),limitField,slipField,tpField,slField),
   presetRow,feedback,h('div',{class:'hub-actions'},...(openingSide?[openingSide==='long'?buy:sell]:[buy,sell])),
   note]
  const view=orderView={owner,coin,content,refresh,applyLimit,reloadCapacity:()=>void refreshCapacity(true)};refresh()
  if(initialLimitPrice!==null){const price=initialLimitPrice;initialLimitPrice=null;queueMicrotask(()=>applyLimit(price))}
  return content
 }
 // ---- execution (P4)
 // Attach the builder only when its account is funded; read the user's approval from chain, not local state.
 let builderEquity=null
 async function resolveBuilder(user){
  if(!builderConfig)return {builder:null,needsApproval:false}
  try{
   if(builderEquity===null){const st=await api({type:'clearinghouseState',user:builderConfig.b},true,true);builderEquity=Number(st?.marginSummary?.accountValue)||0}
   const approvedMax=await api({type:'maxBuilderFee',user,builder:builderConfig.b},true,true)
   const u=builderUsable({builder:builderConfig,builderEquity,approvedMax})
   if(!u.use){track('builder_skipped');return {builder:null,needsApproval:false}}
   return {builder:builderConfig,needsApproval:u.needsApproval}
  }catch{track('builder_unavailable');return {builder:null,needsApproval:false}}
 }
 let executing=false
 const dexAssets=new Map(),dexJobs=new Map();let dexCatalog=null,dexCatalogJob=null
 async function marketAssets(coin,force=false,priority=false){
  if(!isPerpTradeCoin(coin))throw Error('asset_unavailable')
  const dex=perpDexOf(coin),cached=dexAssets.get(dex)
  if(!force&&cached&&Date.now()-cached.at<300000)return cached
  if(dexJobs.has(dex))return dexJobs.get(dex)
  const job=(async()=>{
   let idx=0
   const direct=force||priority===true||executing
   if(dex){
    if(!dexCatalog||Date.now()-dexCatalog.at>=300000){
     dexCatalogJob??=api({type:'perpDexs'},direct,priority).then(rows=>(dexCatalog={rows,at:rows.sourceObservedAt??Date.now()})).finally(()=>{dexCatalogJob=null})
     await dexCatalogJob
    }
    idx=perpDexIndex(dexCatalog.rows,dex)
   }
   const meta=await api({type:'meta',...(dex?{dex}:{})},direct,priority)
   const assets=assetsFromMeta(meta,{dex,dexIndex:idx})
   let collateral='USDC',collateralAt=Infinity
   if(dex&&meta.collateralToken!==0){
    const spot=await api({type:'spotMeta'},direct,priority),token=spot?.tokens?.find(t=>t.index===meta.collateralToken)
    collateralAt=spot.sourceObservedAt??Date.now()
    if(typeof token?.name!=='string'||!token.name)throw Error('asset_unavailable')
    collateral=token.name
   }
   const entry={at:Math.min(meta.sourceObservedAt??Date.now(),dex?dexCatalog.at:Infinity,collateralAt),assets,collateral};dexAssets.set(dex,entry);return entry
  })().finally(()=>dexJobs.delete(dex))
  dexJobs.set(dex,job);return job
 }
 async function resolveAsset(coin,force=false,priority=false){
  const m=await marketAssets(coin,force,priority)
  if(!Object.hasOwn(m.assets,coin))throw Error('asset_unavailable')
  return {...m.assets[coin],collateral:m.collateral}
 }
 const capacityReads=createCapacityReads((account,coin,priority)=>api({type:'activeAssetData',user:account,coin},true,priority),{validate:(raw,account,coin)=>tradeCapacity(raw,{account,coin})})
 async function capacity(account,coin,slippage,priority=false,fresh=false){
  // Invalidate outstanding display joins when entering an explicit trade
  // verification. The confirmation path always reads the exchange afresh.
  if(priority===true||fresh)capacityReads.clear()
  const owner=accountFeed.master,scope=currentAccount(account)
  const asset=await resolveAsset(coin,false,priority)
  if(accountFeed.master!==owner||currentAccount(account)!==scope)throw Error('account_unavailable')
  const raw=await capacityReads.get(!previewState()&&!scope?.provisional&&!executing&&deps.tradeAllowed?.()!==false?scope:null,account,coin,priority,{fresh})
  const cap=tradeCapacity(raw,{account,coin,slippage})
  return {...cap,observedAt:raw.displayObservedAt??raw.sourceObservedAt??Date.now(),minimum:minimumOpenNotional(cap.mark,asset.szDecimals),szDecimals:asset.szDecimals,collateral:asset.collateral,maxLeverage:asset.maxLeverage,isolatedOnly:!!asset.isolatedOnly}
 }
 function currentAccount(address){return accountFeed.accounts().find(a=>sameAddress(a.address,address))}
 function assertSession(signer,account){
  if(previewState()||!sameAddress(signer.address,accountFeed.master)||!currentAccount(account)||currentAccount(account).provisional)throw Error('account_unavailable')
 }
 // Shared leverage editor for the chart and advanced ticket. Always bind
 // the confirmed write to the selected wallet, account and full market ID.
 async function editLeverage(account,coin,slippage,notional,preset=null){
  if(executing||previewState()||deps.tradeAllowed?.()===false)return
  executing=true;capacityReads.clear();deps.quickUpdate?.()
  let attempted=false,signer,d
  try{
   signer=await signerAvailable();if(!signer)throw Error('account_unavailable')
   assertSession(signer,account)
   const asset=await resolveAsset(coin,false,true),cap=await capacity(account,coin,slippage,true)
   assertSession(signer,account)
   if(!Number.isSafeInteger(asset.maxLeverage)||asset.maxLeverage<1)throw Error('invalid_leverage')
   const initialMode=asset.isolatedOnly?'isolated':cap.leverageType
   const cross=h('input',{type:'radio',name:'leverage-margin-mode',value:'cross',checked:initialMode==='cross',disabled:asset.isolatedOnly})
   const isolated=h('input',{type:'radio',name:'leverage-margin-mode',value:'isolated',checked:initialMode==='isolated'})
   const mode=h('fieldset',{class:'hub-leverage-modes'},h('legend',{},t('保证金模式')),
    h('div',{class:'hub-leverage-mode-grid'},h('label',{},cross,h('span',{},h('strong',{},t('全仓')),h('small',{},t('共享可用保证金')))),
     h('label',{},isolated,h('span',{},h('strong',{},t('逐仓')),h('small',{},t('保证金独立分配'))))))
   const modeValue=()=>cross.checked?'cross':'isolated'
   const slider=h('input',{type:'range',min:1,max:asset.maxLeverage,step:1,value:Math.min(Number.isSafeInteger(preset)&&preset>=1?preset:cap.leverage,asset.maxLeverage),'aria-label':t('杠杆')})
   const number=h('input',{type:'number',min:1,max:asset.maxLeverage,step:1,value:slider.value,'aria-label':t('杠杆倍数')})
   const status=h('p',{role:'status',class:'hub-note hub-leverage-status'}),estimate=h('strong',{class:'hub-leverage-estimate-value','aria-live':'polite'})
   const go=h('button',{type:'button',class:'hub-leverage-submit'},t('确认修改')),cancel=h('button',{type:'button'},t('取消'))
   const ticks=[...new Set([1,...[.25,.5,.75].map(f=>Math.round(asset.maxLeverage*f)).filter(v=>v>1&&v<asset.maxLeverage),asset.maxLeverage])]
   const scale=h('div',{class:'hub-leverage-scale','aria-hidden':'true'},...ticks.map(v=>h('span',{style:'left:'+(asset.maxLeverage===1?0:(v-1)/(asset.maxLeverage-1)*100)+'%'},v+'x')))
   const sync=()=>{const value=Number(number.value),m=estimatedMargin(notional,value),valid=Number.isSafeInteger(value)&&value>=1&&value<=asset.maxLeverage
    go.disabled=!valid||modeValue()==='cross'&&asset.isolatedOnly||value===cap.leverage&&modeValue()===cap.leverageType
    number.setAttribute('aria-invalid',String(!valid))
    slider.style.setProperty('--leverage-progress',(asset.maxLeverage===1?0:(Number(slider.value)-1)/(asset.maxLeverage-1)*100)+'%')
    estimate.textContent=!valid||m===null?'—':m.toFixed(2)+' '+cap.collateral
   }
   slider.oninput=()=>{number.value=slider.value;sync()};number.oninput=()=>{slider.value=number.value;sync()};mode.onchange=sync
   d=h('dialog',{class:'hub-ask hub-leverage-dialog','aria-label':t('调整杠杆')},
    h('header',{class:'hub-leverage-header'},h('h3',{},marketIcon(coin,t('调整杠杆')+' · '+coin,28)),h('p',{class:'hub-note'},acct(t,currentAccount(account))+' · '+short(account))),
    h('div',{class:'hub-leverage-current'},h('div',{},h('span',{},t('当前杠杆')),h('strong',{},t(cap.leverageType==='cross'?'全仓':'逐仓')+' '+cap.leverage+'x')),h('div',{},h('span',{},t('最大杠杆')),h('strong',{},asset.maxLeverage+'x'))),
    mode,asset.isolatedOnly?h('p',{class:'hub-note hub-leverage-restriction'},t('该市场仅支持逐仓')):null,
    h('section',{class:'hub-leverage-controls'},h('div',{class:'hub-leverage-input'},h('label',{},t('杠杆倍数')),h('div',{class:'hub-leverage-number'},number,h('span',{},'x'))),h('div',{class:'hub-leverage-track'},slider,scale)),
    h('div',{class:'hub-leverage-summary'},h('div',{},h('span',{},t('名义价值')),h('strong',{},Number.isFinite(notional)?notional.toFixed(2)+' '+cap.collateral:'—')),h('div',{},h('span',{},t('预计初始保证金（不含费用）')),estimate)),
    h('p',{class:'hub-warn hub-leverage-warning'},t('修改将影响该账户此市场的现有及后续仓位，可能改变保证金和强平风险；不会发送买卖订单。')),
    status,h('div',{class:'hub-actions'},cancel,go))
   sync()
   const header=d.querySelector('.hub-leverage-header');modalHeading(d,header.querySelector('h3'),t('关闭弹窗'));const closeButton=header.querySelector('.modal-close')
   await new Promise(resolve=>{
    let sending=false
    installModalPolicy(d,{outside:false,canCancel:()=>!sending,onCancel:()=>d.close()})
    idleDismiss=()=>{if(sending)return false;d.close();return true}
    cancel.onclick=()=>dismissModal(d)
    d.oncancel=e=>{if(sending)e.preventDefault()}
    d.onclose=()=>{idleDismiss=null;d.remove();resolve()}
    go.onclick=async()=>{
     if(sending||go.disabled||deps.tradeAllowed?.()===false)return
     sending=true;go.disabled=cancel.disabled=closeButton.disabled=mode.disabled=slider.disabled=number.disabled=true
     const value=Number(number.value),selectedMode=modeValue()
     try{
      assertSession(signer,account)
      const intent=planLeverage({account:currentAccount(account),coin,asset,leverage:value,mode:selectedMode})
      const session=await deps.exchangeSession(signer)
      if(!session.ready){status.textContent=t('请在钱包中批准一个临时代理密钥（仅用于本次交易，不转移资金）…');await session.approveAgent()}
      assertSession(signer,account)
      const client=await session.client();assertSession(signer,account)
      attempted=true;status.textContent=t('正在处理…')
      await executeLeverage(intent,client,{confirmed:true})
      // Do not resend on any failure. Verify the exchange's actual setting.
      status.textContent=t('正在同步账户…')
      let verified=false
      for(let i=0;i<2;i++){
       if(i)await new Promise(r=>setTimeout(r,800))
       assertSession(signer,account)
       const fresh=await capacity(account,coin,slippage,true)
       if(fresh.leverage===value&&fresh.leverageType===selectedMode){verified=true;break}
      }
      deps.quickNotice?.(t(verified?'杠杆已更新':'杠杆修改已提交，等待交易所同步'),!verified)
      void accountFeed.refreshPosition({account,coin})
      d.close()
     }catch(e){
      status.textContent=(attempted?t('请核对最新杠杆设置后再操作')+' · ':'')+errorText(t,e)
      // Once the write may have been sent, require a fresh editor before retry.
      if(attempted){cancel.textContent=t('关闭弹窗')}else{mode.disabled=slider.disabled=number.disabled=false;sync()}
     }finally{sending=false;cancel.disabled=closeButton.disabled=false}
    }
    document.body.append(d);d.showModal()
   })
  }catch(e){deps.quickNotice?.(errorText(t,e),true)}
  finally{
   capacityReads.clear();executing=false
   if(attempted){deps.leverageChanged?.(account,coin);if(orderView?.owner===accountFeed.master&&orderView.coin===coin)orderView.reloadCapacity()}
   deps.quickUpdate?.()
  }
 }
 async function prepare(kind,subject,{oneClick=false,quick=false,fraction=null,onNotice,triggerDraft=null,limitDraft=null,openingReview=false,followGuard=null,collect=false,reviewHost=null,followWallet=null}={}){
  if(executing||deps.tradeAllowed?.()===false){if(reviewHost)onNotice?.(t('正在处理…'),true);return false}
  executing=true;capacityReads.clear()
  try{
   const signer=await signerAvailable();if(!signer)throw Error(t('请先登录钱包，才能在图上执行'))
   const address=kind==='open'?subject.account?.address:subject.account
   assertSession(signer,address)
   const asset=await resolveAsset(subject.coin,false,true)
   const fee=['cancel','modify'].includes(kind)?{builder:null,needsApproval:false}:await resolveBuilder(signer.address)
   let intent,cap,requested
   if(kind==='open'){
    const account=currentAccount(address)
    cap=await capacity(address,subject.coin,subject.slippage,true)
    requested=subject.minimumMode===true?cap.minimum:subject.followSize?subject.followSize*(subject.orderMode==='limit'?subject.limitPrice:cap.mark):subject.notional
    if(subject.maxLeverage>0&&cap.leverage>subject.maxLeverage)throw Error('follow_leverage_limit')
    if(subject.maxNotional>0&&requested>subject.maxNotional+1e-8)throw Error('follow_amount_limit')
    if(subject.orderMode==='limit')oneClick=false
    // A dynamic minimum is an explicit selection. If it has risen since the
    // click, show the updated order for confirmation even in one-click mode.
    if(subject.minimumMode===true&&requested>subject.notional)oneClick=false
    if(followGuard&&requested<minimumOpenNotional(subject.orderMode==='limit'?subject.limitPrice:cap.mark,asset.szDecimals)){const e=Error('notional_too_small');e.minimum=minimumOpenNotional(subject.orderMode==='limit'?subject.limitPrice:cap.mark,asset.szDecimals);throw e}
    checkOpenCapacity(cap,subject.side,requested)
    const sl=followGuard&&subject.orderMode==='market'&&Number.isFinite(subject.followStopLoss)?followStopPrice(subject.side,cap.mark,followStopPercent({stopLoss:subject.followStopLoss},cap.leverage)):subject.sl
    try{intent=planOpen({...subject,sl,notional:requested,account,asset,mark:cap.mark,builder:fee.builder,leverage:cap.leverageType+' '+cap.leverage+'x'})}
    catch(e){if(e.message==='notional_too_small'||e.message==='invalid_size'&&requested<cap.minimum){const err=Error('notional_too_small');err.minimum=cap.minimum;throw err}throw e}
    checkOpenCapacity(cap,subject.side,requested,intent)
    const pos=accountFeed.positions(subject.coin).find(p=>sameAddress(p.account,address)&&p.dex===perpDexOf(subject.coin))
   intent.summary.beforeSize=pos?.size??0
   intent.summary.afterSize=intent.summary.beforeSize+(subject.side==='long'?1:-1)*Number(intent.summary.size)
   if(pos&&pos.side!==subject.side||intent.summary.tp||intent.summary.sl)oneClick=false
   intent.capacity={requested,side:subject.side,slippage:subject.slippage,max:(subject.orderMode==='limit'?limitOpenMax(cap,subject.limitPrice):cap.max)[subject.side==='long'?0:1],leverage:cap.leverage,mode:cap.leverageType}
   }else if(kind==='modify'){
    const current=await readModifyOrder(subject)
    intent=limitDraft===null?await askModify(current,asset):planModify({order:current,asset,price:snapChartLimitPrice(limitDraft,asset.szDecimals),size:current.size})
    oneClick=false
   }else{
    const dex=perpDexOf(subject.coin),mark=kind==='cancel'?null:Number((await api({type:'allMids',...(dex?{dex}:{})},true,true))?.[subject.coin])
    if(kind==='close'){
     const p=accountFeed.positions(subject.coin).find(x=>sameAddress(x.account,address)&&x.dex===subject.dex)
     if(!p||p.size*subject.size<=0)throw Error('no_position')
     intent=fraction===null?await askClose(p,mark,fee.builder,asset):planClose({position:p,asset,mark,fraction,slippage:subject.slippage??.03,builder:fee.builder,orderMode:subject.orderMode??'market',limitPrice:subject.limitPrice??null});if(intent){intent.summary.entryPx=p.entryPx;intent.summary.estimatedPnl=estimatePositionPnl({...p,size:Math.sign(p.size)*Number(intent.summary.size)},mark)}
    }else if(kind==='tpsl'){
     const p=accountFeed.positions(subject.coin).find(x=>sameAddress(x.account,address)&&x.dex===subject.dex)
     if(!p||p.size*subject.size<=0)throw Error('no_position')
     intent=await askTpsl(p,mark,fee.builder,asset,triggerDraft)
    }
    else {intent=planCancel({orders:[subject],assets:{[subject.coin]:asset}});intent.summary.orderDetails=[subject]}
   }
   if(!intent)return false
   if(followGuard){await followGuard();intent.followGuard=followGuard;oneClick=false;if(followWallet&&['open','close'].includes(kind))intent.followWallet=followWallet}
   intent.needsBuilderApproval=fee.needsApproval
   intent.summary.collateral=asset.collateral
   if(collect)return {intent,signer}
   const session=oneClick?await deps.exchangeSession(signer):null
   if(oneClick&&session.ready&&!fee.needsApproval){
    await sendIntent(intent,signer,()=>{},false);onNotice?.(message,false);return true
   }
   const confirmed=await confirmIntent(intent,signer,openingReview,reviewHost);if(confirmed)onNotice?.(message,false);return confirmed
  }catch(e){if(quick){const msg=isRateLimit(e)?stageLabel(e.tradeStage)+' · '+t('交易所请求限流（HTTP 429）')+' · '+(e.tradeStage==='order'?t('请先核对成交记录，勿重复提交。'):t('订单尚未发送。'))+(e.tradeStage==='order'?'':' · '+rateDelay(e)+'s '+t('后可重试')):errorText(t,e);deps.quickNotice?.(msg,true);onNotice?.(msg,true)}else if(onNotice)onNotice(errorText(t,e),true);else say(errorText(t,e),true);return false}
  finally{capacityReads.clear();executing=false;deps.quickUpdate?.()}
 }
 const sameAddress=(a,b)=>typeof a==='string'&&typeof b==='string'&&a.toLowerCase()===b.toLowerCase()
 // Position editors only prepare an intent; the existing confirmation sends it.
 let idleDismiss=null
 async function readModifyOrder(subject){
  const raw=await api({type:'orderStatus',user:subject.account,oid:subject.oid},true,true)
  return verifiedLimitOrder(subject,raw)
 }
 function askModify(order,asset){
  return new Promise(resolve=>{
   const title=t('编辑')+' · '+t('限价单')+' · '+order.coin
   const d=h('dialog',{class:'hub-ask hub-position-editor hub-modify-editor','aria-label':title})
   const price=h('input',{type:'number',inputmode:'decimal',step:'any',min:'0',value:String(order.price),'aria-label':t('限价')})
   const size=h('input',{type:'number',inputmode:'decimal',step:'any',min:'0',value:String(order.size),'aria-label':t('数量')})
   const status=h('p',{class:'hub-position-error',role:'status','aria-live':'polite'}),total=h('strong',{})
   const go=h('button',{type:'submit',class:'hub-position-next'},t('下一步')),cancel=h('button',{type:'button',onclick:()=>d.close()},t('取消'))
   const form=h('form',{novalidate:true},modalHeading(d,h('h3',{},title),t('关闭弹窗')),
    h('p',{class:'hub-note'},acct(t,{name:order.name,address:order.account})+' · '+t(order.side==='B'?'买入 / 做多':'卖出 / 做空')+' · '+order.tif+' · #'+order.oid+(order.reduceOnly?' · '+t('只减仓平仓'):'')),
    h('label',{class:'hub-position-field'},h('span',{},t('限价')),h('div',{class:'hub-position-input'},price,h('span',{},'USD'))),
    h('label',{class:'hub-position-field'},h('span',{},t('数量')),h('div',{class:'hub-position-input'},size,h('span',{},order.coin))),
    h('div',{class:'hub-position-summary'},h('div',{},h('span',{},t('名义价值')),total)),status,h('div',{class:'hub-actions'},cancel,go))
   let result=null
   const sync=()=>{let intent=null;status.textContent='';try{intent=planModify({order,asset,price:Number(price.value),size:Number(size.value)})}catch(e){status.textContent=errorText(t,e)}
    total.textContent=Number(price.value)>0&&Number(size.value)>0?'$'+n(Number(price.value)*Number(size.value),2):'—';go.disabled=!intent;return intent}
   form.oninput=sync;form.onsubmit=e=>{e.preventDefault();const intent=sync();if(intent){result=intent;d.close()}}
   installModalPolicy(d);d.append(form);document.body.append(d);idleDismiss=()=>{d.close();return true};d.onclose=()=>{idleDismiss=null;d.remove();resolve(result)};sync();d.showModal()
  })
 }
 function positionEditor(title,p,mark,content,read,update){
  return new Promise(resolve=>{
   const d=h('dialog',{class:'hub-ask hub-position-editor','aria-label':title})
   const a=currentAccount(p.account),side=p.size>0?'long':'short'
   const value=(label,text,extra='')=>h('div',{},h('span',{},label),h('strong',{class:extra},text))
   const status=h('p',{class:'hub-position-error',role:'status','aria-live':'polite'})
   const go=h('button',{type:'submit',class:'hub-position-next'},t('下一步')),cancel=h('button',{type:'button',onclick:()=>d.close()},t('取消'))
   const form=h('form',{novalidate:true},
    h('div',{class:'hub-position-heading'},h('div',{},h('h3',{},marketIcon(p.coin,title,28)),h('p',{class:'hub-note'},a?acct(t,a):short(p.account))),h('button',{type:'button',class:'hub-position-dismiss','aria-label':t('关闭弹窗'),onclick:()=>d.close()},'×')),
    h('div',{class:'hub-position-context'},value(t('当前持仓'),t(side==='long'?'多':'空')+' '+n(Math.abs(p.size),6)+' '+p.coin,'hub-position-'+side),value(t('当前价'),n(mark,6)),value(t('开仓价'),n(p.entryPx,6)),value(t('未实现盈亏'),signed(p.unrealizedPnl)+' '+(Number.isFinite(p.unrealizedPnl)?'USD':''),p.unrealizedPnl>0?'hub-position-profit':p.unrealizedPnl<0?'hub-position-loss':'')),
    ...content,status,h('div',{class:'hub-actions'},cancel,go))
   let result=null
   const sync=()=>{let intent=null,error=''
    try{intent=read()}catch(e){error=errorText(t,e)}
    go.disabled=!intent;status.textContent=error;status.classList.toggle('hub-note-neutral',error===t('没有新增设置，现有挂单保持不变。')||error===t('请至少设置止盈或止损'));update(intent)
    return intent
   }
   form.addEventListener('input',sync);form.addEventListener('change',sync)
   installModalPolicy(d)
   form.onsubmit=e=>{e.preventDefault();const intent=sync();if(intent){result=intent;d.close()}}
   d.append(form);document.body.append(d);idleDismiss=()=>{d.close();return true};d.onclose=()=>{idleDismiss=null;d.remove();resolve(result)}
   sync();d.showModal()
  })
 }
 async function askClose(p,mark,builder,asset){
  const choices=[25,50,75,100],radios=choices.map(v=>h('input',{type:'radio',name:'close-fraction',value:v,checked:v===100}))
  const fractions=h('fieldset',{class:'hub-position-fractions'},h('legend',{},t('平仓比例')),h('div',{class:'hub-position-options'},...radios.map((r,i)=>h('label',{},r,h('span',{},choices[i]+'%')))))
  const slip=h('input',{type:'number',inputmode:'decimal',min:'0.1',max:'10',step:'0.1',value:'3','aria-label':t('最大滑点 %')})
  const qty=h('strong',{}),remaining=h('strong',{}),limit=h('strong',{}),notional=h('strong',{}),pnl=h('strong',{})
  const row=(label,v)=>h('div',{},h('span',{},t(label)),v)
  const summary=h('div',{class:'hub-position-summary','aria-live':'polite'},row('平仓数量',qty),row('剩余仓位',remaining),row('预计平仓名义价值',notional),row('保护限价',limit),row('预计平仓盈亏',pnl))
  return positionEditor(t('平仓')+' · '+p.coin,p,mark,[fractions,h('label',{class:'hub-position-field'},h('span',{},t('最大滑点')),h('div',{class:'hub-position-input'},slip,h('span',{},'%'))),h('p',{class:'hub-note'},t('以 IOC 限价只减仓，未成交部分自动取消。')),summary],
   ()=>{if(!slip.validity.valid||slip.value==='')throw Error('invalid_slippage');return planClose({position:p,asset,mark,fraction:Number(radios.find(r=>r.checked)?.value)/100,slippage:Number(slip.value)/100,builder})},
   intent=>{const s=intent?.summary;slip.setAttribute('aria-invalid',String(!slip.validity.valid||slip.value===''))
    qty.textContent=s?s.size+' '+p.coin:'—';remaining.textContent=s?n(Math.max(0,Math.abs(p.size)-Number(s.size)),6)+' '+p.coin:'—'
    notional.textContent=s?'≈ $'+n(Number(s.size)*mark,2):'—';limit.textContent=s?s.limitPrice:'—';const estimate=s?estimatePositionPnl({...p,size:Math.sign(p.size)*Number(s.size)},mark):null;pnl.textContent=estimate===null?'—':signed(estimate,4)+' USD';pnl.className=cls(estimate)})
 }
 const protectionKey=r=>JSON.stringify(['tp','sl'].map(k=>r[k].filter(o=>o.positionTpsl).map(o=>[o.oid,o.triggerPx,o.orderType]).sort((a,b)=>a[0]-b[0])))
 async function askTpsl(p,mark,builder,asset,triggerDraft=null){
  const long=p.size>0,risk=positionProtection(currentAccount(p.account),p)
  const existing={tp:risk.tp.filter(o=>o.positionTpsl),sl:risk.sl.filter(o=>o.positionTpsl)}
  const originalKey=protectionKey(risk)
  const field=(kind,above)=>{
   const label=t(kind==='tp'?'止盈触发价':'止损触发价'),hint=t(above?'必须高于当前价':'必须低于当前价')
   const active=existing[kind],single=active.length===1?active[0]:null,locked=active.length>0&&(!single||single.orderType!==(kind==='tp'?'Take Profit Market':'Stop Market'))
   const input=h('input',{type:'number',inputmode:'decimal',step:'any',min:'0',value:!locked&&triggerDraft?.kind===kind&&Number.isFinite(triggerDraft.price)?String(triggerDraft.price):single?String(single.triggerPx):'',readonly:locked,placeholder:locked?t('已有多笔整仓挂单'):t('留空则不设置'),'aria-label':label})
   const partial=risk[kind].filter(o=>!o.positionTpsl)
   const existingNote=active.length?h('p',{class:'hub-note hub-existing-trigger'},t('已设置')+' · '+active.map(o=>n(o.triggerPx,6)).join(' / ')+(locked?' · '+t('不能直接修改多个或限价整仓挂单，请单独撤单。'):'')):null
   const partialNote=partial.length?h('p',{class:'hub-note'},partial.map(o=>protectionCoverageText(o,p,t)+' · '+positionDisplayPrice(o.triggerPx)).join(' / ')):null
   const mode=h('select',{class:'hub-trigger-mode','aria-label':t('金额单位'),disabled:locked},...[['price','价格'],['percent','价格涨跌百分比'],['pnl','预计盈亏金额'],...(p.marginUsed>0?[['roe','保证金收益率']]:[])].map(([v,k])=>h('option',{value:v},t(k))))
   const alternate=h('input',{type:'number',inputmode:'decimal',step:'any',min:'0',hidden:true,'aria-label':t('金额单位')})
   const presets=h('div',{class:'hub-trigger-presets'},...(kind==='tp'?[1,2,3,5,10]:[.5,1,2,3,5]).map(v=>h('button',{type:'button',disabled:locked,onclick:()=>{mode.value='percent';mode.onchange();alternate.value=String(v);alternate.oninput()}},v+'%')))
   // Alternate inputs use favorable/adverse distance from entry; real mark side is still checked.
   const sign=(kind==='tp'?1:-1)*(long?1:-1),base=p.entryPx
   const toPrice=value=>mode.value==='percent'?base*(1+sign*value/100):mode.value==='pnl'?base+sign*value/Math.abs(p.size):base+sign*value*p.marginUsed/100/Math.abs(p.size)
   const fromPrice=value=>{const delta=(value-base)*sign;return mode.value==='percent'?delta/base*100:mode.value==='pnl'?delta*Math.abs(p.size):delta*Math.abs(p.size)/p.marginUsed*100}
   mode.onchange=()=>{alternate.hidden=mode.value==='price';if(!alternate.hidden)alternate.value=input.value&&base>0?String(Number(fromPrice(Number(input.value)).toPrecision(8))):''}
   alternate.oninput=()=>{const v=Number(alternate.value);input.value=alternate.value!==''&&base>0&&Number.isFinite(v)&&v>=0?String(Number(toPrice(v).toPrecision(12))):'';input.dispatchEvent(new Event('input',{bubbles:true}))}
   const distance=h('small',{class:'hub-position-distance'}),pnl=h('strong',{class:'hub-position-estimated-pnl','aria-live':'polite'},'—')
   const refresh=()=>{const v=Number(input.value),unchanged=single&&v===single.triggerPx,valid=locked||unchanged||!input.validity.badInput&&(input.value===''||Number.isFinite(v)&&v>0&&(above?v>mark:v<mark))
    input.setAttribute('aria-invalid',String(!valid));distance.textContent=valid&&input.value!==''&&mark>0?t('较当前价')+' '+signed((v/mark-1)*100,2)+'%':''
    let estimate=null
    if(single&&unchanged)estimate=estimatePositionPnl(p,single.triggerPx)
    else if(!locked&&valid&&input.value!==''){
     try{const summary=planTpsl({position:p,asset,mark,[kind]:v}).summary;estimate=estimatePositionPnl(p,Number(summary[kind]))}catch{}
    }
    pnl.classList.toggle('hub-position-profit',estimate!==null&&estimate>0);pnl.classList.toggle('hub-position-loss',estimate!==null&&estimate<0)
    pnl.textContent=estimate===null?'—':(estimate>0?'+':estimate<0?'−':'')+(estimate!==0&&Math.abs(estimate)<0.000001?'<0.000001':Math.abs(estimate).toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:6}))+' USD'
   }
   const content=h('div',{class:'hub-position-trigger hub-position-'+kind},h('label',{class:'hub-position-field'},h('span',{},label),h('div',{class:'hub-position-input'},input,h('span',{},'USD'))),locked?null:h('div',{class:'hub-trigger-alternate'},mode,alternate,presets),h('div',{class:'hub-position-hint'},h('small',{},locked?t('现有整仓挂单'):hint),distance),existingNote,partialNote,h('div',{class:'hub-position-pnl-preview'},h('span',{},t('预计平仓盈亏')),pnl))
   return {input,content,refresh,locked,single}
  }
  const tp=field('tp',long),sl=field('sl',!long)
  const price=f=>{if(f.locked)return null;if(f.input.validity.badInput)throw Error('invalid_trigger');if(f.input.value==='')return null;const v=Number(f.input.value);return f.single&&v===f.single.triggerPx?null:v}
  return positionEditor(t('止盈止损')+' · '+p.coin,p,mark,[tp.content,sl.content,h('p',{class:'hub-position-note'},t('对整个仓位生效，触发后按市价成交')+'。 '+t('可单独设置止盈或止损。')+' '+t('预计盈亏按开仓价与触发价计算，不含手续费、资金费及实际成交滑点。'))],
   ()=>{const latest=positionProtection(currentAccount(p.account),p)
    if(latest.status!=='ready'||protectionKey(latest)!==originalKey||risk.status!=='ready')throw Error('protection_unconfirmed')
    const tpx=price(tp),slx=price(sl)
    if(tpx===null&&slx===null&&(existing.tp.length||existing.sl.length))throw Error('no_new_trigger')
    const intent=planProtectionChanges({position:p,asset,mark,changes:{tp:tpx,sl:slx},existing,builder})
    intent.protectionKey=originalKey
    intent.summary.retainedTp=intent.summary.tp===null?existing.tp.map(o=>o.triggerPx):[]
    intent.summary.retainedSl=intent.summary.sl===null?existing.sl.map(o=>o.triggerPx):[]
    return intent
   },()=>{tp.refresh();sl.refresh()})
 }
 // Confirmation lines in the interface language; numbers come straight from the planned action.
 function localLines(intent){
  const s=intent.summary,a=currentAccount(s.account),out=[[t('账户'),(a?acct(t,a)+' · ':'')+short(s.account)+(s.subAccount?' ('+t('子账户')+')':'')]]
  const sideText=x=>x==='long'?t('多'):t('空'),pct=x=>(x*100).toFixed(1)+'%'
  if(s.kind==='open'){
   out.push([t('市场'),s.coin],[t('方向'),s.side==='long'?t('买入 / 做多'):t('卖出 / 做空')],[t('数量'),s.size+' (≈ $'+s.notional.toFixed(2)+')'],
    [t('成交方式'),(s.orderMode==='limit'?t('限价单')+' (GTC)':t('IOC 限价'))+' '+s.limitPrice+' · '+t('当前价')+' '+s.mark+(s.orderMode==='limit'?'':' · '+t('最大滑点')+' '+pct(s.slippage))])
   if(intent.capacity)out.push([t('杠杆'),t(intent.capacity.mode==='cross'?'全仓':'逐仓')+' '+intent.capacity.leverage+'x'],[t('预计初始保证金（不含费用）'),estimatedMargin(s.notional,intent.capacity.leverage).toFixed(2)+' '+s.collateral])
   else if(s.leverage)out.push([t('杠杆'),s.leverage])
   if(s.beforeSize!==undefined){const before=s.beforeSize,after=s.afterSize,format=x=>x===0?t('当前无持仓'):sideText(x>0?'long':'short')+' '+n(Math.abs(x),6)
    out.push([t('预计仓位变化'),format(before)+' → '+format(after)+(s.orderMode==='limit'?' · '+t('全部成交后'):'')])}
   if(intent.capacity)out.push([t('可交易上限'),'$'+intent.capacity.max.toFixed(2)])
   if(s.tp||s.sl)out.push([t('止盈'),s.tp??'–'],[t('止损'),s.sl??'–'])
  }else if(s.kind==='close'){
   out.push([t('市场'),s.coin],[t('持仓'),sideText(s.side)+' '+s.positionSize],[t('操作'),t('只减仓平仓')+' '+s.size],[t('平仓比例'),(Number(s.size)/s.positionSize*100).toFixed(1)+'%'],[t('剩余仓位'),n(Math.max(0,s.positionSize-Number(s.size)),6)],[t('预计平仓盈亏'),s.estimatedPnl==null?'—':signed(s.estimatedPnl,4)+' USD'],[t('成交方式'),(s.orderMode==='limit'?t('限价单')+' (GTC)':t('IOC 限价'))+' '+s.limitPrice+' · '+t('当前价')+' '+s.mark+(s.orderMode==='limit'?'':' · '+t('最大滑点')+' '+pct(s.slippage))])
  }else if(s.kind==='tpsl'){
   out.push([t('市场'),s.coin],[t('持仓'),sideText(s.side)+' '+s.positionSize],[t('止盈'),s.tp??(s.retainedTp?.length?t('保留现有设置')+' · '+s.retainedTp.join(' / '):'–')],[t('止损'),s.sl??(s.retainedSl?.length?t('保留现有设置')+' · '+s.retainedSl.join(' / '):'–')],[t('说明'),t('对整个仓位生效，触发后按市价成交')])
   for(const r of intent.replacements??[])out.push([t(r.kind==='tp'?'止盈':'止损')+' · '+t('原挂单'),n(r.oldPrice,6)+' → '+s[r.kind]])
  }else if(s.kind==='modify'){
   out.push([t('操作'),t('编辑')+' · '+t('限价单')+' #'+s.oid],[t('市场'),s.coin],[t('方向'),s.side==='long'?t('买入 / 做多'):t('卖出 / 做空')],[t('价格'),s.oldPrice+' → '+s.limitPrice],[t('数量'),s.oldSize+' → '+s.size],[t('名义价值'),'$'+s.notional.toFixed(2)],[t('成交方式'),s.tif+(s.reduceOnly?' · '+t('只减仓平仓'):'')])
  }else if(s.kind==='cancel'){
   out.push([t('操作'),t('撤销挂单')+' '+s.count+' · '+s.coins.join(', ')]);for(const o of s.orderDetails??[])out.push([o.orderType?.startsWith('Take Profit')?t('止盈'):o.orderType?.startsWith('Stop')?t('止损'):o.orderType||t('挂单'),n(o.trigger?o.triggerPx:o.price,6)+' · '+(o.positionTpsl?t('整个仓位'):n(o.size,6))+' · #'+o.oid])
  }
  if(s.collateral&&s.kind!=='cancel')out.push([t('保证金币种'),s.collateral])
  return out
 }
 // After a successful send: say what the exchange reported, then refresh quickly until the account reflects it.
 const settlementTimers=new Map()
 function settle(intent,res,positionBefore){
  const s=intent.summary,f=res.statuses.find(x=>x?.filled)?.filled,rest=res.statuses.find(x=>x?.resting)
  const completedOpening=opening&&s.kind==='open'&&s.coin===opening.coin&&s.side===opening.side
  const head={open:s.orderMode==='limit'?t('限价单'):t('开仓'),close:t('平仓'),tpsl:t('止盈止损'),cancel:t('撤单'),modify:t('编辑')+' · '+t('限价单')}[s.kind]??''
  say(f?head+' · '+(s.coin??s.coins?.join(', ')??'')+' · '+t(Number(f.totalSz)<Number(s.size)?'部分成交':'已成交')+' '+f.totalSz+' @ '+f.avgPx+' · '+t('正在同步账户…'):rest?head+' · '+(s.coin??'')+' · '+t('已挂单')+' · '+t('正在同步账户…'):head+' · '+t('已提交')+' · '+t('正在同步账户…'))
  if(s.kind==='close'||s.kind==='open'){tab=s.orderMode==='limit'&&rest?'orders':'overview';orderView=null;if(completedOpening){deps.openingDismiss?.(opening);opening=null;dialog.classList.remove('hub-opening');render()}else if(s.orderMode==='limit')render()}
  const owner=accountFeed.master,key=s.account,previous=settlementTimers.get(key)
  if(previous)clearTimeout(previous.timer)
  const snapshot=()=>JSON.stringify([accountFeed.positions(s.coin).filter(p=>sameAddress(p.account,key)).map(p=>p.size),accountFeed.orders().filter(o=>sameAddress(o.account,key)).map(o=>[o.oid,o.triggerPx,o.price,o.size]).sort((a,b)=>a[0]-b[0])])
  const before=snapshot(),job={timer:null};settlementTimers.set(key,job)
  // One immediate targeted refresh; subsequent updates use the regular account
  // feed. Do not start five overlapping forced polls for each consecutive trade.
  if(s.kind==='close'&&f&&Number(f.totalSz)>0&&Number.isFinite(positionBefore)){
   const expectedSize=Math.sign(positionBefore)*Math.max(0,Math.abs(positionBefore)-Number(f.totalSz))
   void accountFeed.refreshPosition({account:key,coin:s.coin,expectedSize}).then(updated=>{
    if(!updated||accountFeed.master!==owner||settlementTimers.get(key)!==job)return
    clearTimeout(job.timer);settlementTimers.delete(key)
    message=message.replace(' · '+t('正在同步账户…'),' · '+t('账户已更新'));render()
   })
  }else accountFeed.refresh({funding:false,account:key,orders:s.kind==='modify'||s.kind==='cancel'||s.kind==='tpsl'||!!rest||!!s.tp||!!s.sl})
  job.timer=setTimeout(()=>{if(settlementTimers.get(key)!==job)return
   settlementTimers.delete(key);if(accountFeed.master!==owner)return
   message=message.replace(' · '+t('正在同步账户…'),' · '+(snapshot()!==before?t('账户已更新'):t('请稍后刷新确认')));render()
  },2500)
 }
 async function sendIntent(intent,signer,status,allowApproval){
  const address=intent.summary.account
  assertSession(signer,address)
  let stage='agent'
  try{
  const session=await deps.exchangeSession(signer)
  if(!session.ready){
   if(!allowApproval)throw Error('agent_not_approved')
   status(t('请在钱包中批准一个临时代理密钥（仅用于本次交易，不转移资金）…'));await session.approveAgent()
  }
  stage='builder'
  if(intent.summary.builder&&intent.needsBuilderApproval){
   if(!allowApproval)throw Error('confirmation_required')
   status(t('请在钱包中批准构建者费用上限…'))
   let ok=false;try{const r=await session.approveBuilder({builder:intent.summary.builder,maxFeeRate:deps.builderMaxRate});ok=!r||r.status==='ok'}catch(err){if(isRateLimit(err)||err?.code===4001||/reject|denied/i.test(String(err?.message))){if(!isRateLimit(err))track('builder_approval_denied');throw err}}
   if(ok){intent.needsBuilderApproval=false;track('builder_approved')}else{track('builder_rejected');builderEquity=0;const {builder:_x,...rest}=intent.action;intent={...intent,action:rest,summary:{...intent.summary,builder:null}};status(t('构建者费用暂不可用，本单不收取界面费用。'))}
  }
  let positionBefore=null
  async function recheck(){
   assertSession(signer,address)
   if(intent.followGuard)await intent.followGuard()
   if(intent.originalOrder)await readModifyOrder(intent.originalOrder)
   if(intent.capacity){
    const c=intent.capacity,cap=await capacity(address,intent.summary.coin,c.slippage,true)
    if(cap.leverage!==c.leverage||cap.leverageType!==c.mode)throw Error('leverage_changed')
    checkOpenCapacity(cap,c.side,c.requested,intent)
    const before=intent.summary.beforeSize;const pos=accountFeed.positions(intent.summary.coin).find(p=>sameAddress(p.account,address)&&p.dex===perpDexOf(intent.summary.coin))
    if(before!==undefined&&Math.abs((pos?.size??0)-before)>1e-9)throw Error('position_changed')
   }
   if(['close','tpsl'].includes(intent.summary.kind)){
    const dex=perpDexOf(intent.summary.coin),fresh=await api({type:'clearinghouseState',user:address,...(dex?{dex}:{})},true,true)
    const size=Number(fresh?.assetPositions?.find(x=>x.position?.coin===intent.summary.coin)?.position?.szi)
    if(!Number.isFinite(size)||size===0||(size>0?'long':'short')!==intent.summary.side||intent.summary.kind==='close'&&Math.abs(size)<Number(intent.summary.size))throw Error('no_position')
    if(intent.summary.kind==='close'){if(intent.followGuard&&Math.abs(size)!==intent.summary.positionSize)throw Error('position_changed');positionBefore=size}
    if(intent.protectionKey!==undefined){
     const p=accountFeed.positions(intent.summary.coin).find(x=>sameAddress(x.account,address)&&x.dex===dex)
     const a=currentAccount(address),raw=await api({type:'frontendOpenOrders',user:address,...(dex?{dex}:{})},true,true)
     const r=p&&a&&positionProtection({...a,orders:normalizeOrders(a,raw,dex),ordersAt:Date.now(),ordersError:false,ordersIncomplete:[]},p)
     if(!r||r.status!=='ready'||protectionKey(r)!==intent.protectionKey)throw Error('protection_unconfirmed')
    }
   }
   assertSession(signer,address)
  }
  // Only after user confirmation, tag the actual exchange order for verifiable
  // follow attribution. Analytics failure must never prevent a valid trade.
  if(intent.followWallet&&intent.action.type==='order'&&deps.registerFollowOrder&&['open','close'].includes(intent.summary.kind)){
   const first=intent.action.orders[0],stop=intent.action.orders.find(o=>o.t?.trigger?.tpsl==='sl')
   try{const ids=await deps.registerFollowOrder({leader:intent.followWallet,wallet:address.toLowerCase(),coin:intent.summary.coin,side:first.b?'B':'A',kind:intent.summary.kind,protect:!!stop})
    if(/^0x[0-9a-f]{32}$/.test(ids?.cloid??'')){first.c=ids.cloid;if(stop&&/^0x[0-9a-f]{32}$/.test(ids.stopCloid??''))stop.c=ids.stopCloid}
   }catch{}
   assertSession(signer,address)
  }
  stage='recheck';status(t('正在复核账户余额…'))
  await recheck()
  const client=await session.client();assertSession(signer,address)
  stage='order';status(t('正在发送…'))
  let res,submittedBuilder=!!intent.action.builder
  if(intent.replacements?.length){
   const s=intent.summary,dex=perpDexOf(s.coin)
   try{res=await executeProtectionReplacement(intent,client,{confirmed:true,recheck:async replacement=>{
    assertSession(signer,address)
    const a=currentAccount(address),p=accountFeed.positions(s.coin).find(x=>sameAddress(x.account,address)&&x.dex===dex)
    const raw=await api({type:'frontendOpenOrders',user:address,...(dex?{dex}:{})},true,true)
    const risk=p&&positionProtection({...a,orders:normalizeOrders(a,raw,dex),ordersAt:Date.now(),ordersError:false,ordersIncomplete:[]},p)
    if(!risk||risk.status!=='ready'||!risk[replacement.kind].some(o=>o.positionTpsl&&o.oid===replacement.oid&&o.triggerPx===replacement.oldPrice))throw Error('protection_unconfirmed')
    const fresh=await api({type:'clearinghouseState',user:address,...(dex?{dex}:{})},true,true)
    const size=Number(fresh?.assetPositions?.find(x=>x.position?.coin===s.coin)?.position?.szi)
    const mark=Number((await api({type:'allMids',...(dex?{dex}:{})},true,true))?.[s.coin]),px=Number(s[replacement.kind]),above=replacement.kind==='tp'?s.side==='long':s.side==='short'
    if(!size||(size>0?'long':'short')!==s.side||!(mark>0)||!(above?px>mark:px<mark))throw Error('protection_unconfirmed')
   }})}catch(e){accountFeed.refresh({funding:false,account:address,orders:true});const err=Error('protection_replace_incomplete');err.cause=e;throw err}
  }else res=await executeIntent(intent,client,{confirmed:true})
  if(!intent.replacements?.length&&!res.ok&&intent.action.builder&&res.errors.some(e=>/builder/i.test(e))&&res.statuses.every(x=>x&&typeof x==='object'&&'error' in x)){
   track('builder_rejected');builderEquity=0;const {builder:_b,...rest}=intent.action
   stage='recheck';await recheck();stage='order';res=await executeIntent({...intent,action:rest},client,{confirmed:true});submittedBuilder=false
  }
  if(builderConfig&&intent.action.type==='order'&&res.statuses.some(x=>x?.filled))track(submittedBuilder?'builder_fill_attached':'builder_fill_missing')
  track(res.ok?'exec_ok':'exec_fail')
  if(!res.ok){if(res.statuses.some(x=>x?.filled||x?.resting)){accountFeed.refresh({funding:false,account:address,orders:true});throw Error('partial_order_result')}throw Error(res.errors.join('; '))}
  settle(intent,res,positionBefore);deps.quickNotice?.(message)
  }catch(e){e.tradeStage=stage;throw e}
 }
 // A batch is a user-reviewed list of existing exchange intents, not an
 // automatic copy strategy. Every order is rechecked and reported separately.
 async function confirmFollowBatch(items){
  if(executing||!items.length||deps.tradeAllowed?.()===false)return false
  executing=true
  return new Promise(resolve=>{
   const d=h('dialog',{class:'hub-confirm','aria-label':t('确认下单')})
   const rows=items.map(({intent})=>h('section',{class:'leader-batch-result'},h('h3',{},intent.summary.coin),h('dl',{class:'hub-breakdown'},...localLines(intent).flatMap(([k,v])=>[h('dt',{},k),h('dd',{},String(v))])),h('p',{class:'hub-note',role:'status'},'—')))
   const close=h('button',{type:'button',onclick:()=>d.close()},t('取消')),go=h('button',{type:'button',class:'primary'},t('确认并提交订单'))
   const status=h('p',{role:'status',class:'hub-note'}),head=h('h3',{},t('请核对后确认'))
   d.append(head,h('p',{class:'hub-warn'},t('这会向 Hyperliquid 发送真实订单。订单由本标签页内的临时代理密钥签名，关闭页面即失效；你的主钱包私钥不会离开钱包。')),...rows,status,h('div',{class:'hub-actions'},close,go))
   let sending=false,completed=false
   installModalPolicy(d,{outside:false,canCancel:()=>!sending,onCancel:()=>d.close()})
   idleDismiss=()=>{if(sending)return false;d.close();return true}
   go.onclick=async()=>{
    if(sending||go.disabled||deps.tradeAllowed?.()===false)return
    sending=true;go.disabled=close.disabled=true
    let ok=0
    for(const [i,item] of items.entries()){
     const line=rows[i].lastChild
     try{await sendIntent(item.intent,item.signer,msg=>{line.textContent=msg},true);line.textContent=message;ok++}
     catch(e){line.textContent=errorText(t,e);if(e.tradeStage==='order'){for(const rest of rows.slice(i+1))rest.lastChild.textContent=t('订单尚未发送。');break}}
    }
    completed=ok===items.length;sending=false;close.disabled=false;close.textContent=t('关闭弹窗');status.textContent=ok+' / '+items.length
   }
   d.oncancel=e=>{if(sending)e.preventDefault()};d.onclose=()=>{executing=false;idleDismiss=null;capacityReads.clear();d.remove();deps.quickUpdate?.();resolve(completed)}
   document.body.append(d);d.showModal()
  })
 }
 function isRateLimit(e){return e?.status===429||e?.response?.status===429||/^(?:HTTP )?429(?:\b|$)/.test(String(e?.message))}
 function rateDelay(e){const raw=e.retryAfter??e.response?.headers?.get('Retry-After');const n=Number(raw);return Math.max(1,raw&&Number.isFinite(n)?n:raw&&Number.isFinite(Date.parse(raw))?Math.ceil((Date.parse(raw)-Date.now())/1000):60)}
 function stageLabel(stage){return t(({agent:'代理密钥授权',builder:'构建者费用授权',recheck:'余额复核',order:'订单发送'})[stage]??'下单')}
 function confirmIntent(intent,signer,openingReview=false,reviewHost=null){
  return new Promise(resolve=>{
   const lines=localLines(intent)
   const labels={account:t('账户'),market:t('市场'),position:t('持仓'),action:t('操作'),'take profit':t('止盈'),'stop loss':t('止损'),note:t('说明'),leverage:t('杠杆'),'builder fee':t('构建者费用')}
   const status=h('p',{class:'hub-note',role:'status'})
   const d=reviewHost?.dialog??h('dialog',{class:'hub-confirm','aria-label':t('确认下单')})
   const editor=reviewHost?.editor,content=editor?h('section',{class:'leader-inline-confirm'}):d
   const go=h('button',{type:'button',class:'primary','data-modal-confirm':true},t(openingReview?'确认并提交订单':'确认并签名发送')),cancel=h('button',{type:'button','data-modal-cancel':true,onclick:()=>dismissModal(d)},editor?reviewHost.backLabel:t('取消'))
   const heading=h('div',{class:'modal-head'},h('h3',{},marketIcon(intent.summary.coin??intent.summary.coins?.[0],t('请核对后确认'),28)),modalCloseButton(d,t('关闭弹窗')))
   content.append(heading,h('dl',{class:'hub-breakdown'},...lines.flatMap(([k,v])=>[h('dt',{},k),h('dd',{},String(v))])),
    h('p',{class:'hub-warn'},t('这会向 Hyperliquid 发送真实订单。订单由本标签页内的临时代理密钥签名，关闭页面即失效；你的主钱包私钥不会离开钱包。')),...(openingReview?[h('p',{class:'hub-note'},t('确认后，如需授权，请在钱包中依次确认交易授权和费用授权，然后返回本页查看订单结果。'))]:[]),...(intent.replacements?.length?[h('p',{class:'hub-warn'},t('将撤销原挂单并重新创建整仓保护，期间可能暂时无保护；若失败请检查挂单状态。'))]:[]),status,h('div',{class:'hub-actions'},cancel,go))
   let cooldownTimer=null,inFlight=false,completed=false,finished=false,orderUncertain=false
   const finish=()=>{if(finished)return;finished=true;idleDismiss=null;clearInterval(cooldownTimer);d.removeEventListener('close',finish);if(editor){content.remove();editor.hidden=false;d.classList.remove('hub-confirm');if(d.open){installModalPolicy(d);if(completed||orderUncertain)d.close()}}else d.remove();resolve(completed)}
   const back=()=>{if(inFlight)return;if(editor)finish();else d.close()}
   installModalPolicy(d,{outside:false,onCancel:back,canCancel:()=>!inFlight})
   idleDismiss=()=>{if(inFlight)return false;d.close();return true}
   go.onclick=async()=>{
    if(inFlight||go.disabled||deps.tradeAllowed?.()===false)return
    inFlight=true;go.disabled=true;cancel.disabled=true;heading.querySelector('.modal-close').disabled=true;status.textContent=t('正在处理…')
    try{
     await sendIntent(intent,signer,text=>{status.textContent=text},true)
     completed=true;d.close()
    }catch(e){
     const stage=e.tradeStage;orderUncertain=stage==='order';cancel.disabled=false;if(orderUncertain)cancel.textContent=t('关闭弹窗')
     if(isRateLimit(e)){
      const until=Date.now()+rateDelay(e)*1000
      const tick=()=>{const left=Math.max(0,Math.ceil((until-Date.now())/1000))
       status.textContent=stageLabel(stage)+' · '+t('交易所请求限流（HTTP 429）')+' · '+(stage==='order'?t('请先核对成交记录，勿重复提交。'):t('订单尚未发送。'))+(left?' · '+left+'s '+t('后可重试'):stage==='order'?'':' · '+t('可重新确认'))
       if(!left){clearInterval(cooldownTimer);cooldownTimer=null;go.disabled=stage==='order';go.textContent=t('重新确认')}
      }
      tick();if(cooldownTimer===null&&until>Date.now())cooldownTimer=setInterval(tick,1000)
     }else{status.textContent=stageLabel(stage)+' · '+errorText(t,e)+causeText(e,signer);go.disabled=stage==='order'&&(!!intent.followGuard||intent.summary.kind==='modify'||!!intent.replacements?.length||e.message==='partial_order_result')}
     track(/sign the typed data/i.test(String(e?.message))?'exec_sign_failed':'exec_fail')
    }finally{inFlight=false;heading.querySelector('.modal-close').disabled=false}
   }
   d.addEventListener('close',finish,{once:true})
   if(editor){d.removeAttribute('data-modal-busy');editor.hidden=true;d.classList.add('hub-confirm');d.append(content);content.querySelector('button')?.focus({preventScroll:true})}
   else{document.body.append(d);d.showModal()}
   track('exec_confirm_open')
  })
 }
 // Wallet errors arrive wrapped; show the innermost reason, its code and which wallet answered so failures can be diagnosed.
 function causeText(e,signer){
  const parts=[];let c=e?.cause,n=0
  while(c&&n++<4){const m=c.shortMessage||c.details||c.message;if(m&&!parts.includes(String(m)))parts.push(String(m).slice(0,160));if(c.code!==undefined)parts.push('code '+c.code);c=c.cause}
  const p=signer?.provider,w=p?.session?.peer?.metadata?.name??(p?.isRabby?'Rabby':p?.isOkxWallet||p?.isOKExWallet?'OKX':p?.isCoinbaseWallet?'Coinbase':p?.isTrust?'Trust':p?.isMetaMask?'MetaMask':null)
  return (parts.length?' · '+parts.join(' · '):'')+(w?' · '+w:'')
 }
 const errorText=(t,e)=>e?.message==='notional_too_small'&&Number.isFinite(e.minimum)?t('按当前价格及数量精度，最低下单金额')+' $'+e.minimum.toFixed(2):({order_changed:t('挂单状态未确认或已变化，请关闭窗口后重新打开。'),limit_attached_triggers:t('限价单不附带止盈止损'),asset_unavailable:t('该市场暂不支持在图上执行'),dex_unsupported:t('该市场暂不支持在图上执行'),no_position:t('没有可操作的持仓'),mark_unavailable:t('无法获取当前价'),tp_wrong_side:t('止盈价应在现价有利一侧'),sl_wrong_side:t('止损价应在现价不利一侧'),no_trigger:t('请至少设置止盈或止损'),no_new_trigger:t('没有新增设置，现有挂单保持不变。'),ambiguous_protection:t('不能直接修改多个或限价整仓挂单，请单独撤单。'),protection_replace_incomplete:t('替换未完成，请检查真实挂单后再操作。'),position_changed:t('持仓已变化，请重新确认订单。'),partial_order_result:t('部分订单已执行，其他订单失败。请检查持仓及挂单，不要重复提交。'),protection_unconfirmed:t('挂单状态未确认或已变化，请关闭窗口后重新打开。'),invalid_trigger:t('请输入有效的正数价格'),invalid_price:t('请输入有效的正数价格'),invalid_size:t('数量过小'),invalid_slippage:t('滑点范围 0.1%–10%'),notional_too_small:t('最小下单金额 10 USDC'),capacity_unavailable:t('无法确认可交易金额'),insufficient_balance:t('金额超过可交易上限'),account_unavailable:t('请选择账户'),invalid_side:t('请选择方向'),invalid_leverage:t('杠杆倍数超出市场允许范围'),invalid_margin_mode:t('该市场不支持所选保证金模式'),leverage_changed:t('杠杆已变化，请取消并重新下单'),leverage_update_failed:t('杠杆修改失败')})[e?.message]??(String(e?.message??e).slice(0,160))

 function pendingFields(){
  const fields=[]
  for(const node of body.querySelectorAll('.hub-journal input,.hub-journal textarea,.hub-preview input')){
   const checked=node.type==='checkbox',value=checked?node.checked:node.value
   if(value===(checked?node.defaultChecked:node.defaultValue))continue
   fields.push({trade:node.closest('.hub-journal')?.dataset.trade,type:node.type,value})
  }
  return fields
 }
 function render(){
  const owner=accountFeed.master??'',drafts=dialog.dataset.tab===tab&&body.dataset.owner===owner?pendingFields():[]
  body.dataset.owner=owner
  const scrollTop=dialog.dataset.tab===tab?body.scrollTop:0,scrollLeft=dialog.dataset.tab===tab?body.scrollLeft:0
  dialog.dataset.tab=tab
  if(tab!=='order'||previewState()||!accountFeed.active)orderView=null
  if(managedPosition&&(managedPosition.owner!==accountFeed.master||previewState())){managedPosition=null;if(mode==='position'&&dialog.open){dialog.close();return}}
  for(const b of nav.querySelectorAll('[data-tab]'))b.setAttribute('aria-selected',String(b.dataset.tab===tab))
  const content=tab==='order'?orderTab():tab==='orders'?ordersTab():tab==='trades'?tradesTab():tab==='review'?reviewTab():tab==='assets'?assetsView():managedPosition?positionOverview(managedPosition.coin,managedPosition):overview()
  if(tab==='assets'&&content.length===body.children.length&&content.every((node,i)=>node===body.children[i]))return
  body.replaceChildren(...(previewState()&&tab!=='assets'?[h('div',{class:'hub-preview-banner'},h('strong',{},t('只读预览')+' · '+short(previewState())),h('button',{type:'button',onclick:()=>{previewAddress(null);say('')}},t('退出预览')))]:[]),...(message?[h('p',{class:'hub-message',role:'status'},message)]:[]),...content.flat().filter(x=>x!==null&&x!==undefined&&x!==false))
  for(const field of drafts){
   const parent=field.trade?[...body.querySelectorAll('.hub-journal')].find(el=>el.dataset.trade===field.trade):body.querySelector('.hub-preview')
   const node=parent?.querySelector(field.type==='textarea'?'textarea':'input[type="'+field.type+'"]')
   if(node){if(field.type==='checkbox')node.checked=field.value;else node.value=field.value}
  }
  body.scrollTop=scrollTop;body.scrollLeft=scrollLeft
 }
 return {prepare,confirmFollowBatch,capacity,editLeverage,canIdle(){return !executing||!!idleDismiss?.()},get busy(){return executing},openPosition(coin,selection=null){if(previewState()||!accountFeed.active||!isPerpTradeCoin(coin)||!accountFeed.positions(coin).some(p=>!selection||sameAddress(p.account,selection.account)&&p.dex===selection.dex))return;if(opening){deps.openingDismiss?.(opening);opening=null;dialog.classList.remove('hub-opening')}managedPosition={owner:accountFeed.master,coin,...(selection?{account:selection.account,dex:selection.dex}:{})};orderView=null;message='';tab='overview';render();show('position');body.scrollTop=0;track('hub_open')},open(initial,options={}){if(opening&&opening!==options.opening)deps.openingDismiss?.(opening);managedPosition=null;orderView=null;opening=options.opening??null;dialog.classList.toggle('hub-opening',!!opening);initialOrderMode=options.orderMode==='limit'||options.limitPrice>0?'limit':'market';initialLimitPrice=options.limitPrice>0?String(options.limitPrice):null;initialOpeningSide=['long','short'].includes(options.openingSide)?options.openingSide:null;message='';tab=options.focusPreview?'overview':initial??'overview';if(tab==='assets')portfolioPeriod=options.period??'30d';if(tab==='overview'){accountSelection='';accountExpansion.clear();accountFeed.refreshBalances?.()}render();show(opening||tab==='order'?'dock':'full');body.scrollTop=0;if(tab==='assets')accountFeed.requestPortfolio?.();if(opening&&!mobile())size(Math.min(570,Math.round((dialog.parentElement?.clientHeight??innerHeight)*.68)));if(options.focusPreview){const details=body.querySelector('.hub-preview-details');if(details)details.open=true;body.querySelector('.hub-preview input')?.focus()}track('hub_open')},update(){if(!dialog.open)return;if(tab==='assets'){render();return}if(tab==='order'){if(orderView?.owner===accountFeed.master&&orderView.coin===orderCoin()&&!previewState())orderView.refresh();else render();return}const a=document.activeElement;if(a&&dialog.contains(a)&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)&&a.type!=='checkbox'&&a.type!=='file'){pendingRender=true;const d=accountDisplaySnapshot(accountFeed.accounts(),accountFeed.status());for(const [selector,value,isSigned] of [['.hub-cash-balance',d.balances.total,false],['.hub-main-summary .hub-available-balance',d.balances.available,false],['.hub-unrealized',d.pnl,true],['.hub-equity-snapshot',d.equity?.value,false]]){const el=body.querySelector(selector+' strong');if(el){el.textContent=accountDisplayMoney(value,{signed:isSigned});el.title=accountDisplayMoney(value,{signed:isSigned,full:true});if(isSigned)el.className=cls(value)}}const time=body.querySelector(':scope > .hub-balance-time');if(time)time.textContent=d.balances.at?t('余额更新于')+' '+new Date(d.balances.at).toLocaleTimeString()+(Date.now()-d.balances.at>30000?' · '+t('余额待更新'):''):t('余额同步中…');const et=body.querySelector('.hub-equity-time');if(et)et.textContent=d.equity?' · '+new Date(d.equity.at).toLocaleString():' · '+t('权益同步中');return}render()},close:()=>dialog.close(),isOpen:()=>dialog.open,fillLimitPrice(price){if(!(Number(price)>0))return;if(dialog.open&&tab==='order'&&orderView&&orderView.coin===orderCoin()&&accountFeed.active&&!previewState()){orderView.applyLimit(String(price));return}this.open('order',{limitPrice:price})}}
}
