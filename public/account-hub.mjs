import {buildTrades,summarizeTrades,reviewPeriod,tradeNotes} from './trade-ledger.mjs'
import {makeEntry,upsertEntry,removeEntry,entryFor,allTags,tagReview,exportJournal,importJournal,JOURNAL_LIMITS} from './trade-journal.mjs'
import {isAddress,normalizeAddress,spotUsdcBalance,positionProtection} from './hl-account.mjs'
import {planClose,planTpsl,estimatePositionPnl,planCancel,planOpen,assetsFromMeta,describeIntent,executeIntent,builderUsable,MIN_NOTIONAL,tradeCapacity,checkOpenCapacity,minimumOpenNotional,defaultOpenNotional,planLeverage,executeLeverage,estimatedMargin,perpDexOf,perpDexIndex,isPerpTradeCoin} from './hl-exchange.mjs'

const h=(tag,props={},...kids)=>{const e=document.createElement(tag);for(const [k,v] of Object.entries(props)){if(k==='class')e.className=v;else if(k.startsWith('on'))e[k]=v;else if(v!==false&&v!==null&&v!==undefined)e.setAttribute(k,v===true?'':v)}e.append(...kids.flat().filter(x=>x!==null&&x!==undefined&&x!==false));return e}
const n=(x,d=2)=>x===null||x===undefined||!Number.isFinite(x)?'–':Math.abs(x)>=1000?x.toLocaleString(undefined,{maximumFractionDigits:d}):String(Number(x.toFixed(d+2)))
const signed=(x,d=2)=>x===null||x===undefined||!Number.isFinite(x)?'–':(x>0?'+':'')+n(x,d)
const cls=x=>x>0?'pos':x<0?'neg':''
const day=ms=>new Date(ms).toISOString().slice(0,10),stamp=ms=>new Date(ms).toISOString().slice(0,16).replace('T',' ')+'Z'
const short=a=>a.slice(0,6)+'…'+a.slice(-4)
const acct=(t,x)=>x.name===null||x.name===undefined?t('主账户'):(x.name||t('子账户'))+' · '+short(x.address??x.account)

export function mountAccountHub(deps){
 const {t,accountFeed,fillFeed,getJournal,setJournal,validDrawings,snapshotDrawings,restoreDrawings,reviewTrade,openCoin,getSigner,api,builder:builderConfig,activeCoin=()=>null,track=()=>{},previewAddress,previewState,archive}=deps
 const dialog=h('dialog',{id:'account-hub',class:'account-hub','aria-label':t('账户与交易')})
 const body=h('div',{class:'hub-body'})
 let tab='overview',tagFilter='',expanded=new Set(),message='',exec=null,orderView=null,managedPosition=null
 const say=(m,err=false)=>{message=m;render();if(err)track('hub_error')}
 const tabs=[['order',t('下单')],['overview',t('账户总览')],['trades',t('我的交易')],['review',t('复盘标签')]]
 const nav=h('div',{class:'hub-tabs',role:'tablist'},...tabs.map(([id,label])=>h('button',{type:'button',role:'tab','data-tab':id,onclick:()=>{if(id!==tab)orderView=null;managedPosition=null;tab=id;track('hub_tab_'+id);render()}},label)),h('button',{type:'button',class:'hub-close','aria-label':t('关闭'),onclick:()=>dialog.close()},'×'))
 dialog.append(nav,body)
 dialog.addEventListener('close',()=>{orderView=null;managedPosition=null})
 document.body.append(dialog)
 let pendingRender=false
 dialog.addEventListener('focusout',()=>setTimeout(()=>{if(pendingRender&&dialog.open&&!(document.activeElement&&dialog.contains(document.activeElement)&&/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName))){pendingRender=false;render()}},0))

 function trades(){const f=fillFeed.all?.()??[];return buildTrades(f,{funding:accountFeed.funding(),fundingFrom:accountFeed.fundingFrom()}).trades.sort((a,b)=>(b.closedAt??Infinity)-(a.closedAt??Infinity)||b.openedAt-a.openedAt)}

 // ---- overview (P0)
 function statusLine(){
  const s=accountFeed.status(),cov=fillFeed.coverage?.()??[]
  const synced=s.syncedAt?t('已同步到')+' '+new Date(s.syncedAt).toTimeString().slice(0,5):t('同步中…')
  const from=cov.filter(c=>c.from).map(c=>c.from).sort((a,b)=>a-b)[0]
  const partial=cov.some(c=>c.partial)
  return h('p',{class:'hub-status'},synced+' · '+(from?t('成交覆盖自')+' '+day(from)+(partial?' ('+t('仅交易所保留的最近 10,000 笔')+')':''):t('暂无成交')),s.errors?' · '+t('部分账户读取失败，稍后重试'):'')
 }
 function previewBox(){
  const p=previewState()
  const input=h('input',{type:'text',placeholder:'0x…',autocomplete:'off','aria-label':t('只读预览钱包地址'),maxlength:'42',value:p??''})
  const go=h('button',{type:'button',onclick:()=>{const a=normalizeAddress(input.value.trim());if(!a)return say(t('地址格式不正确'),true);previewAddress(a);track('hub_preview');say(t('只读预览已开启，不计入已登录账户'))}},t('只读预览'))
  const off=p?h('button',{type:'button',onclick:()=>{previewAddress(null);say('')}},t('退出预览')):null
  return h('div',{class:'hub-preview'},input,go,off,p?h('p',{class:'hub-note'},t('正在预览')+' '+short(p)+' · '+t('仅读取公开数据，不能下单，也不计入你的账户')):null)
 }
 const signerAvailable=async()=>{try{return await getSigner()}catch{return null}}
 function protectionCell(a,p,manage=false){
  const risk=positionProtection(a,p)
  const part=(kind,orders)=>h('div',{class:'hub-protection-kind','data-kind':kind},h('span',{class:'hub-protection-label'},t(kind==='tp'?'止盈':'止损')),
   orders.length?orders.map(o=>{const estimate=estimatePositionPnl(o.positionTpsl?p:{...p,size:Math.sign(p.size)*Math.min(Math.abs(p.size),Math.abs(o.size))},o.triggerPx)
    return h('div',{class:'hub-protection-order'},h('strong',{},n(o.triggerPx,6)),h('small',{},o.positionTpsl?t('整个仓位'):t('部分仓位')+' '+n(Math.abs(o.size),6)),
     manage&&estimate!==null?h('small',{class:cls(estimate)},t('预计平仓盈亏')+' '+signed(estimate,4)+' USD'):null,
     manage&&!previewState()?h('button',{type:'button',onclick:()=>prepare('cancel',o)},t('撤单')):null)}):h('small',{},t(risk.status==='ready'?'未设置':risk.status==='pending'?'同步中…':'状态未确认')))
  return h('div',{class:'hub-protection','data-status':risk.status},part('tp',risk.tp),part('sl',risk.sl),risk.status!=='ready'&&(risk.tp.length||risk.sl.length)?h('small',{class:'hub-note'},t('挂单状态待确认')):null)
 }
 function positionRow(a,p,manage=false){
  const canAct=!previewState()&&isPerpTradeCoin(p.coin)
  return h('tr',{},h('td',{class:manage?'':'hub-protection-cell'},h('button',{type:'button',class:'link',onclick:()=>{openCoin(p.coin);dialog.close()}},p.coin),manage?null:protectionCell(a,p)),
   h('td',{class:p.side==='long'?'pos':'neg'},p.side==='long'?t('多'):t('空')),h('td',{},n(Math.abs(p.size),4)),h('td',{},n(p.entryPx,4)),
   h('td',{class:cls(p.unrealizedPnl)},signed(p.unrealizedPnl)),h('td',{},p.liquidationPx===null?'–':n(p.liquidationPx,4)),
   h('td',{class:'hub-actions'},canAct?[h('button',{type:'button',onclick:()=>prepare('close',p)},t('平仓')),h('button',{type:'button',onclick:()=>prepare('tpsl',p)},t('止盈止损'))]:null))
 }
 function orderRows(a){
  return a.orders.map(o=>h('li',{},o.coin+' · '+(o.side==='B'?t('买'):t('卖'))+' '+n(o.size,4)+' @ '+(o.trigger?o.triggerCondition||('trigger '+n(o.triggerPx,4)):n(o.price,4))+' · '+(o.positionTpsl?'TP/SL':o.orderType||'Limit')+(o.reduceOnly?' · reduce-only':''),
   previewState()||!isPerpTradeCoin(o.coin)?null:h('button',{type:'button',onclick:()=>prepare('cancel',o)},t('撤单'))))
 }
 // The floating chart badge aggregates accounts. List each actual owner
 // separately and reuse the existing position actions, never infer an order
 // account from the net size shown on the badge.
 function positionOverview(coin,selection){
  const positions=accountFeed.positions(coin).filter(p=>!selection?.account||sameAddress(p.account,selection.account)&&p.dex===selection.dex)
  const out=[h('h3',{},t('管理持仓')+' · '+coin),h('button',{type:'button',onclick:()=>{managedPosition=null;render()}},t('账户总览'))]
  for(const a of accountFeed.accounts()){
   const rows=positions.filter(p=>p.account===a.address)
   if(!rows.length)continue
   out.push(h('section',{class:'hub-account','data-position-account':a.address},h('h3',{},acct(t,a)),
    ...rows.map(p=>h('div',{class:'hub-protection-card'},h('h4',{},t('止盈止损')),protectionCell(a,p,true),h('p',{class:'hub-note'},t('预计盈亏按开仓价与触发价计算，不含手续费、资金费及实际成交滑点。')))),
    h('table',{class:'hub-table'},h('thead',{},h('tr',{},...[t('市场'),t('方向'),t('数量'),t('开仓价'),t('未实现盈亏'),t('强平价'),''].map(x=>h('th',{},x)))),h('tbody',{},...rows.map(p=>positionRow(a,p,true))))))
  }
  if(!positions.length)out.push(h('p',{class:'hub-note'},t('当前无持仓')))
  return out
 }
 function overview(){
  const sum=accountFeed.summary(),list=accountFeed.accounts()
  const out=[statusLine(),previewBox()]
  if(!accountFeed.active)return [...out,h('p',{},t('登录钱包或输入公开地址后，这里显示余额、持仓和挂单。')),h('div',{class:'hub-actions'},h('button',{type:'button',class:'primary',onclick:()=>{dialog.close();track('hub_connect_click');document.getElementById('connect')?.click()}},t('连接或关联 HL 钱包')))]
  const status=accountFeed.status(),cash=status.discoveryPending||status.catalogError?null:spotUsdcBalance(list)
  const cashLabel=t('现货 USDC 余额'),perpLabel=t('主市场永续权益')
  out.push(h('div',{class:'hub-summary'},h('span',{class:'hub-cash-balance'},h('strong',{},cashLabel+' '+n(cash,4))),h('span',{},perpLabel+' '+n(sum.equity)),h('span',{class:cls(sum.unrealizedPnl)},t('未实现盈亏')+' '+signed(sum.unrealizedPnl)),h('span',{},t('持仓名义')+' '+n(sum.notional)),h('span',{},t('持仓数')+' '+sum.positions)))
  for(const a of list){
   const card=h('section',{class:'hub-account'},h('h3',{},acct(t,a)+(a.error?' ⚠':'')),
    h('p',{class:'hub-account-balance'},h('strong',{},cashLabel+' '+n(spotUsdcBalance([a]),4))),
    h('p',{class:'hub-note'},perpLabel+' '+n(a.summary?.accountValue)+' · '+t('可提')+' '+n(a.summary?.withdrawable)+' · '+t('保证金占用')+' '+n(a.summary?.marginUsed)),
    a.spot.some(b=>b.coin!=='USDC')?h('p',{class:'hub-note'},t('其他现货资产')+' '+a.spot.filter(b=>b.coin!=='USDC').map(b=>b.coin+' '+n(b.total,4)).join(', ')):null)
   card.append(a.positions.length?h('table',{class:'hub-table'},h('thead',{},h('tr',{},...[t('市场'),t('方向'),t('数量'),t('开仓价'),t('未实现盈亏'),t('强平价'),''].map(x=>h('th',{},x)))),h('tbody',{},...a.positions.map(p=>positionRow(a,p)))):h('p',{class:'hub-note'},a.at?t('当前无持仓'):t('读取中…')))
   if(a.orders.length)card.append(h('h4',{},t('挂单与止盈止损')),h('ul',{class:'hub-orders'},...orderRows(a)))
   out.push(card)
  }
  return out
 }

 // ---- trades (P1) + journal (P3)
 function tradeRow(tr,journal){
  const entry=entryFor(journal,tr),open=expanded.has(tr.id),notes=tradeNotes(tr)
  const row=h('li',{class:'hub-trade'},
   h('button',{type:'button',class:'hub-trade-head','aria-expanded':String(open),onclick:()=>{open?expanded.delete(tr.id):expanded.add(tr.id);render()}},
    h('b',{},tr.coin),' ',h('span',{class:tr.side==='long'?'pos':'neg'},tr.side==='long'?t('多'):t('空')),' · ',stamp(tr.openedAt),tr.status==='open'?' · '+t('持仓中'):'',' · ',h('span',{class:cls(tr.net)},signed(tr.net)),entry?.tags?.length?' · #'+entry.tags.join(' #'):''))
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
  return h('div',{class:'hub-journal'},note,tags,h('div',{},snap,snapLabel),h('button',{type:'button',onclick:()=>{
   try{
    const drawings=snap.checked?snapshotDrawings(tr.coin):entry?.drawings
    const next=upsertEntry(journal,makeEntry(tr,{note:note.value,tags:tags.value.split(/[,，]/),drawings,period:reviewPeriod(tr)}),validDrawings)
    setJournal(next);track('journal_save');say(t('已保存笔记'))
   }catch(e){say(e.message==='journal_full'?t('笔记已满，请先删除旧记录'):t('笔记无效'),true)}
  }},t('保存笔记')),entry?h('button',{type:'button',onclick:()=>{setJournal(removeEntry(journal,entry.id));say(t('已删除笔记'))}},t('删除笔记')):null)
 }
 function tradesTab(){
  const journal=getJournal(),all=trades(),shown=tagFilter?all.filter(x=>entryFor(journal,x)?.tags.includes(tagFilter)):all,s=summarizeTrades(shown)
  const cov=fillFeed.coverage?.()??[]
  const toggle=h('input',{type:'checkbox',id:'archive-opt',checked:archive.enabled()?true:false,onchange:async e=>{archive.set(e.target.checked);if(!e.target.checked)await archive.clear();say(e.target.checked?t('将在本机保存成交历史'):t('已清除本机成交历史'))}})
  const tagSel=h('select',{'aria-label':t('按标签筛选'),onchange:e=>{tagFilter=e.target.value;render()}},h('option',{value:''},t('全部标签')),...allTags(journal).map(([tag,c])=>h('option',{value:tag,selected:tag===tagFilter},'#'+tag+' ('+c+')')))
  return [statusLine(),h('div',{class:'hub-summary'},h('span',{},t('交易')+' '+s.count),h('span',{},t('胜')+' '+s.wins+' / '+t('负')+' '+s.losses),h('span',{class:cls(s.net)},t('净盈亏')+' '+signed(s.net)),h('span',{},t('手续费')+' '+n(s.fees)),h('span',{},t('资金费')+' '+signed(s.funding)),s.incomplete?h('span',{class:'hub-note'},s.incomplete+' '+t('笔数据不完整')):null),
   tagSel,all.length?h('ul',{class:'hub-trades'},...shown.slice(0,200).map(x=>tradeRow(x,journal))):h('p',{},cov.some(c=>c.loading)?t('正在读取成交历史…'):t('暂无成交')),
   h('p',{class:'hub-note'},h('span',{},toggle),h('label',{for:'archive-opt'},' '+t('在本机保存成交历史（仅存于此浏览器，可随时清除）')))]
 }
 function reviewTab(){
  const journal=getJournal(),all=trades(),tags=allTags(journal)
  const file=h('input',{type:'file',accept:'application/json','aria-label':t('导入笔记'),onchange:async e=>{const f=e.target.files?.[0];if(!f)return;try{setJournal(importJournal(await f.text(),journal,validDrawings));say(t('已导入笔记'))}catch{say(t('导入失败：文件无效或超出上限'),true)}}})
  return [h('p',{class:'hub-note'},t('笔记与标签随工作区同步；绘图快照只保存绘图，不保存行情。')),
   tags.length?h('ul',{class:'hub-tags'},...tags.map(([tag,c])=>{const r=tagReview(journal,all,tag);return h('li',{},h('button',{type:'button',class:'link',onclick:()=>{tagFilter=tag;tab='trades';render()}},'#'+tag),' · '+c+' · '+t('胜率')+' '+(r.closed?Math.round(r.wins/r.closed*100)+'%':'–')+' · '+t('净盈亏')+' '+signed(r.net))})):h('p',{},t('还没有标签。在「我的交易」里为一笔交易写下原因并加标签。')),
   h('div',{class:'hub-actions'},h('button',{type:'button',onclick:()=>{const a=h('a',{href:URL.createObjectURL(new Blob([exportJournal(journal)],{type:'application/json'})),download:'trade-journal.json'});a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}},t('导出笔记')),file)]
 }


 // ---- order ticket for the chart's market (P4 open)
 function orderTab(){
  const coin=activeCoin()
  if(previewState())return [h('p',{},t('只读预览中不能下单。'))]
  if(!accountFeed.active)return [h('p',{},t('登录钱包后，可在当前图表的市场直接下单。')),h('div',{class:'hub-actions'},h('button',{type:'button',class:'primary',onclick:()=>{dialog.close();track('hub_connect_click');document.getElementById('connect')?.click()}},t('连接或关联 HL 钱包')))]
  if(!coin)return [h('p',{},t('请先在图表中选择市场'))]
  if(!isPerpTradeCoin(coin))return [h('p',{},t('该市场暂不支持在图上执行'))]
  const owner=accountFeed.master
  if(orderView?.owner===owner&&orderView.coin===coin){orderView.refresh();return orderView.content}
  const acctSel=h('select',{'aria-label':t('账户')})
  const positionLine=h('p',{class:'hub-note'})
  const notional=h('input',{type:'number',min:String(MIN_NOTIONAL),step:'any',placeholder:'—','aria-label':t(perpDexOf(coin)?'名义价值':'金额 (USDC 名义价值)')})
  const slip=h('input',{type:'number',min:'0.1',max:'10',step:'0.1',value:'1','aria-label':t('最大滑点 %')})
  const tp=h('input',{type:'number',step:'any',min:'0',placeholder:t('留空则不设置'),'aria-label':t('止盈触发价')}),sl=h('input',{type:'number',step:'any',min:'0',placeholder:t('留空则不设置'),'aria-label':t('止损触发价')})
  const leverageButton=h('button',{type:'button',class:'hub-leverage-button',onclick:()=>void editLeverage(acctSel.value,coin,Number(slip.value)/100,notional.value===''?null:Number(notional.value))},t('杠杆')+' —'),marginLine=h('p',{class:'hub-note hub-order-margin'}),limits=h('p',{class:'hub-note hub-order-capacity',role:'status'},t('正在检查余额…')),feedback=h('p',{class:'hub-note hub-order-feedback',role:'status'})
  let cap=null,job=0,lastAt=0,pending=false,manual=false,localBusy=false,err='',timer
  const current=()=>orderView===view&&accountFeed.master===owner&&!previewState()&&activeCoin()===coin
  const cash=x=>'$'+x.toFixed(2)
  function validate(){
   const amount=Number(notional.value),max=cap?Math.max(...cap.max):0,min=cap?.minimum??MIN_NOTIONAL
   const reason=i=>localBusy||executing?t('正在处理…'):!cap?t(pending?'正在检查余额…':'无法确认可交易金额'):amount<min||!Number.isFinite(amount)?t('按当前价格及数量精度，最低下单金额')+' '+cash(min):amount>cap.max[i]?t('金额超过可交易上限')+' '+cash(cap.max[i]):''
   for(const [button,i] of [[buy,0],[sell,1]]){const why=reason(i);button.disabled=!!why;button.title=why}
   feedback.textContent=err||(!localBusy&&cap&&(amount<min||amount>max||!Number.isFinite(amount))?(max<min?t('余额不足，无法达到最低下单金额'):amount<min?t('按当前价格及数量精度，最低下单金额')+' '+cash(min):t('金额超过可交易上限')+' '+cash(max)):'')
   notional.disabled=!cap||localBusy;notional.min=String(min)
   if(cap)notional.max=String(max);else notional.removeAttribute('max')
   acctSel.disabled=localBusy||executing
   leverageButton.disabled=localBusy||executing||!cap||!Number.isSafeInteger(cap.maxLeverage)
   leverageButton.textContent=cap?t(cap.leverageType==='cross'?'全仓':'逐仓')+' '+cap.leverage+'x ▾':t('杠杆')+' —'
   const margin=cap&&notional.value!==''?estimatedMargin(amount,cap.leverage):null
   marginLine.textContent=cap?t('可用余额')+' '+cash(Math.min(...cap.available))+' '+cap.collateral+' · '+t('预计初始保证金（不含费用）')+' '+(margin===null?'—':cash(margin)+' '+cap.collateral):''
  }
  async function refreshCapacity(force=false){
   if(!current()||localBusy||executing||!acctSel.value)return
   if(!force&&(pending||Date.now()-lastAt<15000))return
   const slippage=Number(slip.value)/100,account=acctSel.value,id=++job
   cap=null;pending=true;limits.textContent=t('正在检查余额…');validate()
   try{
    if(!(slippage>=.001&&slippage<=.1))throw Error('invalid_slippage')
    const next=await capacity(account,coin,slippage)
    if(!current()||id!==job)return
    cap=next
    limits.textContent=t('最低金额')+' '+cash(cap.minimum)+' · '+t('可交易上限')+' · '+t('多')+' '+cash(cap.max[0])+' / '+t('空')+' '+cash(cap.max[1])+' · '+cap.leverage+'x · '+cap.collateral
    if(!manual)notional.value=defaultOpenNotional(cap)??''
   }catch(e){if(current()&&id===job){limits.textContent=errorText(t,e);if(!manual)notional.value=''}}
   finally{if(current()&&id===job){pending=false;lastAt=Date.now();validate()}}
  }
  function refresh(){
   const accounts=accountFeed.accounts(),before=acctSel.value
   const key=JSON.stringify(accounts.map(a=>[a.address,acct(t,a)]))
   if(acctSel.dataset.key!==key){acctSel.replaceChildren(...accounts.map(a=>h('option',{value:a.address},acct(t,a))));acctSel.dataset.key=key;if(accounts.some(a=>a.address===before))acctSel.value=before}
   const ps=accountFeed.positions(coin).filter(p=>p.account===acctSel.value)
   positionLine.textContent=t('当前持仓')+': '+(ps.length?ps.map(p=>(p.side==='long'?t('多'):t('空'))+' '+n(Math.abs(p.size),4)+' @ '+n(p.entryPx,4)).join(' | '):t('当前无持仓'))
   if(before!==acctSel.value){manual=false;err='';lastAt=0;pending=false;++job;cap=null;notional.value=''}
   void refreshCapacity();validate()
  }
  const go=side=>async()=>{
   if(!current()||localBusy||!cap)return
   const a=currentAccount(acctSel.value);if(!a)return
   err='';localBusy=true;validate();track('order_ticket_'+side)
   try{await prepare('open',{account:a,coin,side,notional:Number(notional.value),slippage:Number(slip.value)/100,tp:tp.value?Number(tp.value):null,sl:sl.value?Number(sl.value):null},{onNotice:msg=>{err=msg}})}
   finally{localBusy=false;if(current()){lastAt=0;void refreshCapacity(true);validate()}}
  }
  const buy=h('button',{type:'button',class:'buy',onclick:go('long')},t('买入 / 做多')),sell=h('button',{type:'button',class:'sell',onclick:go('short')},t('卖出 / 做空'))
  acctSel.onchange=()=>{manual=false;err='';lastAt=0;pending=false;++job;cap=null;notional.value='';refresh()}
  notional.oninput=()=>{manual=true;err='';validate()}
  slip.oninput=()=>{err='';cap=null;++job;pending=true;limits.textContent=t('正在检查余额…');validate();clearTimeout(timer);timer=setTimeout(()=>void refreshCapacity(true),250)}
  const content=[h('h3',{},t('下单')+' · '+coin),positionLine,leverageButton,limits,marginLine,
   h('div',{class:'hub-ticket'},h('label',{},t('账户'),' ',acctSel),h('label',{},t(perpDexOf(coin)?'名义价值':'金额 (USDC 名义价值)'),' ',notional),h('label',{},t('最大滑点 %'),' ',slip),h('label',{},t('止盈触发价'),' ',tp),h('label',{},t('止损触发价'),' ',sl)),
   feedback,h('div',{class:'hub-actions'},buy,sell),
   h('p',{class:'hub-note'},t('市价单以 IOC 限价成交，超出滑点部分不成交；杠杆沿用该账户在此市场的当前设置。下单前会显示完整确认。')+(builderConfig?' '+t('通过本页下单包含')+' '+(builderConfig.f/10)+' bp '+t('界面费用。'):''))]
  const view=orderView={owner,coin,content,refresh,reloadCapacity:()=>void refreshCapacity(true)};refresh();return content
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
  }catch{return {builder:null,needsApproval:false}}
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
   if(dex){
    if(!dexCatalog||Date.now()-dexCatalog.at>=300000){
     dexCatalogJob??=api({type:'perpDexs'},true,priority).then(rows=>(dexCatalog={rows,at:Date.now()})).finally(()=>{dexCatalogJob=null})
     await dexCatalogJob
    }
    idx=perpDexIndex(dexCatalog.rows,dex)
   }
   const meta=await api({type:'meta',...(dex?{dex}:{})},true,priority)
   const assets=assetsFromMeta(meta,{dex,dexIndex:idx})
   let collateral='USDC'
   if(dex&&meta.collateralToken!==0){
    const spot=await api({type:'spotMeta'},true,priority),token=spot?.tokens?.find(t=>t.index===meta.collateralToken)
    if(typeof token?.name!=='string'||!token.name)throw Error('asset_unavailable')
    collateral=token.name
   }
   const entry={at:Date.now(),assets,collateral};dexAssets.set(dex,entry);return entry
  })().finally(()=>dexJobs.delete(dex))
  dexJobs.set(dex,job);return job
 }
 async function resolveAsset(coin,force=false,priority=false){
  const m=await marketAssets(coin,force,priority)
  if(!Object.hasOwn(m.assets,coin))throw Error('asset_unavailable')
  return {...m.assets[coin],collateral:m.collateral}
 }
 async function capacity(account,coin,slippage,priority=false){
  const asset=await resolveAsset(coin,false,priority)
  const cap=tradeCapacity(await api({type:'activeAssetData',user:account,coin},true,priority),{account,coin,slippage})
  return {...cap,minimum:minimumOpenNotional(cap.mark,asset.szDecimals),collateral:asset.collateral,maxLeverage:asset.maxLeverage,isolatedOnly:!!asset.isolatedOnly}
 }
 function currentAccount(address){return accountFeed.accounts().find(a=>sameAddress(a.address,address))}
 function assertSession(signer,account){
  if(previewState()||!sameAddress(signer.address,accountFeed.master)||!currentAccount(account))throw Error('account_unavailable')
 }
 // Shared leverage editor for the chart and advanced ticket. Always bind
 // the confirmed write to the selected wallet, account and full market ID.
 async function editLeverage(account,coin,slippage,notional){
  if(executing||previewState())return
  executing=true;deps.quickUpdate?.()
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
   const slider=h('input',{type:'range',min:1,max:asset.maxLeverage,step:1,value:Math.min(cap.leverage,asset.maxLeverage),'aria-label':t('杠杆')})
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
    h('header',{class:'hub-leverage-header'},h('h3',{},t('调整杠杆')+' · '+coin),h('p',{class:'hub-note'},acct(t,currentAccount(account))+' · '+short(account))),
    h('div',{class:'hub-leverage-current'},h('div',{},h('span',{},t('当前杠杆')),h('strong',{},t(cap.leverageType==='cross'?'全仓':'逐仓')+' '+cap.leverage+'x')),h('div',{},h('span',{},t('最大杠杆')),h('strong',{},asset.maxLeverage+'x'))),
    mode,asset.isolatedOnly?h('p',{class:'hub-note hub-leverage-restriction'},t('该市场仅支持逐仓')):null,
    h('section',{class:'hub-leverage-controls'},h('div',{class:'hub-leverage-input'},h('label',{},t('杠杆倍数')),h('div',{class:'hub-leverage-number'},number,h('span',{},'x'))),h('div',{class:'hub-leverage-track'},slider,scale)),
    h('div',{class:'hub-leverage-summary'},h('div',{},h('span',{},t('名义价值')),h('strong',{},Number.isFinite(notional)?notional.toFixed(2)+' '+cap.collateral:'—')),h('div',{},h('span',{},t('预计初始保证金（不含费用）')),estimate)),
    h('p',{class:'hub-warn hub-leverage-warning'},t('修改将影响该账户此市场的现有及后续仓位，可能改变保证金和强平风险；不会发送买卖订单。')),
    status,h('div',{class:'hub-actions'},cancel,go))
   sync()
   await new Promise(resolve=>{
    let sending=false
    cancel.onclick=()=>d.close()
    d.oncancel=e=>{if(sending)e.preventDefault()}
    d.onclose=()=>{d.remove();resolve()}
    go.onclick=async()=>{
     if(sending||go.disabled)return
     sending=true;go.disabled=cancel.disabled=mode.disabled=slider.disabled=number.disabled=true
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
      if(attempted){cancel.textContent=t('关闭')}else{mode.disabled=slider.disabled=number.disabled=false;sync()}
     }finally{sending=false;cancel.disabled=false}
    }
    document.body.append(d);d.showModal()
   })
  }catch(e){deps.quickNotice?.(errorText(t,e),true)}
  finally{
   executing=false
   if(attempted){deps.leverageChanged?.(account,coin);if(orderView?.owner===accountFeed.master&&orderView.coin===coin)orderView.reloadCapacity()}
   deps.quickUpdate?.()
  }
 }
 async function prepare(kind,subject,{oneClick=false,quick=false,fraction=null,onNotice}={}){
  if(executing)return false
  executing=true
  try{
   const signer=await signerAvailable();if(!signer)throw Error(t('请先登录钱包，才能在图上执行'))
   const address=kind==='open'?subject.account?.address:subject.account
   assertSession(signer,address)
   const asset=await resolveAsset(subject.coin,false,true)
   const fee=kind==='cancel'?{builder:null,needsApproval:false}:await resolveBuilder(signer.address)
   let intent,cap,requested
   if(kind==='open'){
    const account=currentAccount(address)
    cap=await capacity(address,subject.coin,subject.slippage,true)
    requested=subject.minimumMode===true?cap.minimum:subject.notional
    // A dynamic minimum is an explicit selection. If it has risen since the
    // click, show the updated order for confirmation even in one-click mode.
    if(subject.minimumMode===true&&requested>subject.notional)oneClick=false
    checkOpenCapacity(cap,subject.side,requested)
    try{intent=planOpen({...subject,notional:requested,account,asset,mark:cap.mark,builder:fee.builder,leverage:cap.leverageType+' '+cap.leverage+'x'})}
    catch(e){if(e.message==='notional_too_small'||e.message==='invalid_size'&&requested<cap.minimum){const err=Error('notional_too_small');err.minimum=cap.minimum;throw err}throw e}
    checkOpenCapacity(cap,subject.side,requested,intent)
    intent.capacity={requested,side:subject.side,slippage:subject.slippage,max:cap.max[subject.side==='long'?0:1],leverage:cap.leverage,mode:cap.leverageType}
   }else{
    const dex=perpDexOf(subject.coin),mark=kind==='cancel'?null:Number((await api({type:'allMids',...(dex?{dex}:{})},true,true))?.[subject.coin])
    if(kind==='close'){
     const p=accountFeed.positions(subject.coin).find(x=>sameAddress(x.account,address)&&x.dex===subject.dex)
     if(!p||p.size*subject.size<=0)throw Error('no_position')
     intent=fraction===null?await askClose(p,mark,fee.builder,asset):planClose({position:p,asset,mark,fraction,slippage:subject.slippage??.03,builder:fee.builder})
    }else if(kind==='tpsl'){
     const p=accountFeed.positions(subject.coin).find(x=>sameAddress(x.account,address)&&x.dex===subject.dex)
     if(!p||p.size*subject.size<=0)throw Error('no_position')
     intent=await askTpsl(p,mark,fee.builder,asset)
    }
    else intent=planCancel({orders:[subject],assets:{[subject.coin]:asset}})
   }
   if(!intent)return false
   intent.needsBuilderApproval=fee.needsApproval
   intent.summary.collateral=asset.collateral
   const session=oneClick?await deps.exchangeSession(signer):null
   if(oneClick&&session.ready&&!fee.needsApproval){
    await sendIntent(intent,signer,()=>{},false);return true
   }
   await confirmIntent(intent,signer);return true
  }catch(e){if(quick){const msg=isRateLimit(e)?stageLabel(e.tradeStage)+' · '+t('交易所请求限流（HTTP 429）')+' · '+(e.tradeStage==='order'?t('请先核对成交记录，勿重复提交。'):t('订单尚未发送。')):errorText(t,e);deps.quickNotice?.(msg,true);onNotice?.(msg,true)}else if(onNotice)onNotice(errorText(t,e),true);else say(errorText(t,e),true);return false}
  finally{executing=false;deps.quickUpdate?.()}
 }
 const sameAddress=(a,b)=>typeof a==='string'&&typeof b==='string'&&a.toLowerCase()===b.toLowerCase()
 // Position editors only prepare an intent; the existing confirmation sends it.
 function positionEditor(title,p,mark,content,read,update){
  return new Promise(resolve=>{
   const d=h('dialog',{class:'hub-ask hub-position-editor','aria-label':title})
   const a=currentAccount(p.account),side=p.size>0?'long':'short'
   const value=(label,text,extra='')=>h('div',{},h('span',{},label),h('strong',{class:extra},text))
   const status=h('p',{class:'hub-position-error',role:'status','aria-live':'polite'})
   const go=h('button',{type:'submit',class:'hub-position-next'},t('下一步')),cancel=h('button',{type:'button',onclick:()=>d.close()},t('取消'))
   const form=h('form',{novalidate:true},
    h('div',{class:'hub-position-heading'},h('div',{},h('h3',{},title),h('p',{class:'hub-note'},a?acct(t,a):short(p.account))),h('button',{type:'button',class:'hub-position-dismiss','aria-label':t('关闭'),onclick:()=>d.close()},'×')),
    h('div',{class:'hub-position-context'},value(t('当前持仓'),t(side==='long'?'多':'空')+' '+n(Math.abs(p.size),6)+' '+p.coin,'hub-position-'+side),value(t('当前价'),n(mark,6)),value(t('开仓价'),n(p.entryPx,6)),value(t('未实现盈亏'),signed(p.unrealizedPnl)+' '+(Number.isFinite(p.unrealizedPnl)?'USD':''),p.unrealizedPnl>0?'hub-position-profit':p.unrealizedPnl<0?'hub-position-loss':'')),
    ...content,status,h('div',{class:'hub-actions'},cancel,go))
   let result=null
   const sync=()=>{let intent=null,error=''
    try{intent=read()}catch(e){error=errorText(t,e)}
    go.disabled=!intent;status.textContent=error;update(intent)
    return intent
   }
   form.addEventListener('input',sync);form.addEventListener('change',sync)
   form.onsubmit=e=>{e.preventDefault();const intent=sync();if(intent){result=intent;d.close()}}
   d.append(form);document.body.append(d);d.onclose=()=>{d.remove();resolve(result)}
   sync();d.showModal()
  })
 }
 async function askClose(p,mark,builder,asset){
  const choices=[25,50,75,100],radios=choices.map(v=>h('input',{type:'radio',name:'close-fraction',value:v,checked:v===100}))
  const fractions=h('fieldset',{class:'hub-position-fractions'},h('legend',{},t('平仓比例')),h('div',{class:'hub-position-options'},...radios.map((r,i)=>h('label',{},r,h('span',{},choices[i]+'%')))))
  const slip=h('input',{type:'number',inputmode:'decimal',min:'0.1',max:'10',step:'0.1',value:'3','aria-label':t('最大滑点 %')})
  const qty=h('strong',{}),remaining=h('strong',{}),limit=h('strong',{}),notional=h('strong',{})
  const row=(label,v)=>h('div',{},h('span',{},t(label)),v)
  const summary=h('div',{class:'hub-position-summary','aria-live':'polite'},row('平仓数量',qty),row('剩余仓位',remaining),row('预计平仓名义价值',notional),row('保护限价',limit))
  return positionEditor(t('平仓')+' · '+p.coin,p,mark,[fractions,h('label',{class:'hub-position-field'},h('span',{},t('最大滑点')),h('div',{class:'hub-position-input'},slip,h('span',{},'%'))),h('p',{class:'hub-note'},t('以 IOC 限价只减仓，未成交部分自动取消。')),summary],
   ()=>{if(!slip.validity.valid||slip.value==='')throw Error('invalid_slippage');return planClose({position:p,asset,mark,fraction:Number(radios.find(r=>r.checked)?.value)/100,slippage:Number(slip.value)/100,builder})},
   intent=>{const s=intent?.summary;slip.setAttribute('aria-invalid',String(!slip.validity.valid||slip.value===''))
    qty.textContent=s?s.size+' '+p.coin:'—';remaining.textContent=s?n(Math.max(0,Math.abs(p.size)-Number(s.size)),6)+' '+p.coin:'—'
    notional.textContent=s?'≈ $'+n(Number(s.size)*mark,2):'—';limit.textContent=s?s.limitPrice:'—'})
 }
 const protectionKey=r=>JSON.stringify(['tp','sl'].map(k=>r[k].filter(o=>o.positionTpsl).map(o=>[o.oid,o.triggerPx,o.orderType]).sort((a,b)=>a[0]-b[0])))
 async function askTpsl(p,mark,builder,asset){
  const long=p.size>0,risk=positionProtection(currentAccount(p.account),p)
  const existing={tp:risk.tp.filter(o=>o.positionTpsl),sl:risk.sl.filter(o=>o.positionTpsl)}
  const originalKey=protectionKey(risk)
  const field=(kind,above)=>{
   const label=t(kind==='tp'?'止盈触发价':'止损触发价'),hint=t(above?'必须高于当前价':'必须低于当前价')
   const active=existing[kind],single=active.length===1?active[0]:null,locked=active.length>0
   const input=h('input',{type:'number',inputmode:'decimal',step:'any',min:'0',value:single?String(single.triggerPx):'',readonly:locked,placeholder:locked?t('已有多笔整仓挂单'):t('留空则不设置'),'aria-label':label})
   const partial=risk[kind].filter(o=>!o.positionTpsl)
   const existingNote=locked?h('p',{class:'hub-note hub-existing-trigger'},t('已设置')+' · '+active.map(o=>n(o.triggerPx,6)).join(' / ')+' · '+t('如需修改，请先撤销对应挂单。')):null
   const partialNote=partial.length?h('p',{class:'hub-note'},t('部分仓位')+' · '+partial.map(o=>n(o.triggerPx,6)).join(' / ')):null
   const distance=h('small',{class:'hub-position-distance'}),pnl=h('strong',{class:'hub-position-estimated-pnl','aria-live':'polite'},'—')
   const refresh=()=>{const v=Number(input.value),valid=locked||!input.validity.badInput&&(input.value===''||Number.isFinite(v)&&v>0&&(above?v>mark:v<mark))
    input.setAttribute('aria-invalid',String(!valid));distance.textContent=valid&&input.value!==''&&mark>0?t('较当前价')+' '+signed((v/mark-1)*100,2)+'%':''
    let estimate=null
    if(single)estimate=estimatePositionPnl(p,single.triggerPx)
    else if(!locked&&valid&&input.value!==''){
     try{const summary=planTpsl({position:p,asset,mark,[kind]:v}).summary;estimate=estimatePositionPnl(p,Number(summary[kind]))}catch{}
    }
    pnl.classList.toggle('hub-position-profit',estimate!==null&&estimate>0);pnl.classList.toggle('hub-position-loss',estimate!==null&&estimate<0)
    pnl.textContent=estimate===null?'—':(estimate>0?'+':estimate<0?'−':'')+(estimate!==0&&Math.abs(estimate)<0.000001?'<0.000001':Math.abs(estimate).toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:6}))+' USD'
   }
   const content=h('div',{class:'hub-position-trigger hub-position-'+kind},h('label',{class:'hub-position-field'},h('span',{},label),h('div',{class:'hub-position-input'},input,h('span',{},'USD'))),h('div',{class:'hub-position-hint'},h('small',{},locked?t('现有整仓挂单'):hint),distance),existingNote,partialNote,h('div',{class:'hub-position-pnl-preview'},h('span',{},t('预计平仓盈亏')),pnl))
   return {input,content,refresh,locked}
  }
  const tp=field('tp',long),sl=field('sl',!long)
  const price=f=>{if(f.locked)return null;if(f.input.validity.badInput)throw Error('invalid_trigger');return f.input.value===''?null:Number(f.input.value)}
  return positionEditor(t('止盈止损')+' · '+p.coin,p,mark,[tp.content,sl.content,h('p',{class:'hub-position-note'},t('对整个仓位生效，触发后按市价成交')+'。 '+t('可单独设置止盈或止损。')+' '+t('预计盈亏按开仓价与触发价计算，不含手续费、资金费及实际成交滑点。'))],
   ()=>{const latest=positionProtection(currentAccount(p.account),p)
    if(latest.status!=='ready'||protectionKey(latest)!==originalKey||risk.status!=='ready')throw Error('protection_unconfirmed')
    const tpx=price(tp),slx=price(sl)
    if(tpx===null&&slx===null&&(tp.locked||sl.locked))throw Error('no_new_trigger')
    const intent=planTpsl({position:p,asset,mark,tp:tpx,sl:slx,builder})
    intent.protectionKey=originalKey
    intent.summary.retainedTp=existing.tp.map(o=>o.triggerPx)
    intent.summary.retainedSl=existing.sl.map(o=>o.triggerPx)
    return intent
   },()=>{tp.refresh();sl.refresh()})
 }
 // Confirmation lines in the interface language; numbers come straight from the planned action.
 function localLines(intent){
  const s=intent.summary,a=currentAccount(s.account),out=[[t('账户'),(a?acct(t,a)+' · ':'')+short(s.account)+(s.subAccount?' ('+t('子账户')+')':'')]]
  const sideText=x=>x==='long'?t('多'):t('空'),pct=x=>(x*100).toFixed(1)+'%'
  if(s.kind==='open'){
   out.push([t('市场'),s.coin],[t('方向'),s.side==='long'?t('买入 / 做多'):t('卖出 / 做空')],[t('数量'),s.size+' (≈ $'+s.notional.toFixed(2)+')'],
    [t('成交方式'),t('IOC 限价')+' '+s.limitPrice+' · '+t('当前价')+' '+s.mark+' · '+t('最大滑点')+' '+pct(s.slippage)])
   if(intent.capacity)out.push([t('杠杆'),t(intent.capacity.mode==='cross'?'全仓':'逐仓')+' '+intent.capacity.leverage+'x'],[t('预计初始保证金（不含费用）'),estimatedMargin(s.notional,intent.capacity.leverage).toFixed(2)+' '+s.collateral])
   else if(s.leverage)out.push([t('杠杆'),s.leverage])
   if(intent.capacity)out.push([t('可交易上限'),'$'+intent.capacity.max.toFixed(2)])
   if(s.tp||s.sl)out.push([t('止盈'),s.tp??'–'],[t('止损'),s.sl??'–'])
  }else if(s.kind==='close'){
   out.push([t('市场'),s.coin],[t('持仓'),sideText(s.side)+' '+s.positionSize],[t('操作'),t('只减仓平仓')+' '+s.size],[t('成交方式'),t('IOC 限价')+' '+s.limitPrice+' · '+t('当前价')+' '+s.mark+' · '+t('最大滑点')+' '+pct(s.slippage)])
  }else if(s.kind==='tpsl'){
   out.push([t('市场'),s.coin],[t('持仓'),sideText(s.side)+' '+s.positionSize],[t('止盈'),s.tp??(s.retainedTp?.length?t('保留现有设置')+' · '+s.retainedTp.join(' / '):'–')],[t('止损'),s.sl??(s.retainedSl?.length?t('保留现有设置')+' · '+s.retainedSl.join(' / '):'–')],[t('说明'),t('对整个仓位生效，触发后按市价成交')])
  }else if(s.kind==='cancel'){
   out.push([t('操作'),t('撤销挂单')+' '+s.count+' · '+s.coins.join(', ')])
  }
  if(s.collateral&&s.kind!=='cancel')out.push([t('保证金币种'),s.collateral])
  return out
 }
 // After a successful send: say what the exchange reported, then refresh quickly until the account reflects it.
 const settlementTimers=new Map()
 function settle(intent,res,positionBefore){
  const s=intent.summary,f=res.statuses.find(x=>x?.filled)?.filled,rest=res.statuses.find(x=>x?.resting)
  const head={open:t('开仓'),close:t('平仓'),tpsl:t('止盈止损'),cancel:t('撤单')}[s.kind]??''
  say(f?head+' · '+t('已成交')+' '+f.totalSz+' @ '+f.avgPx+' · '+t('正在同步账户…'):rest?head+' · '+t('已挂单')+' · '+t('正在同步账户…'):head+' · '+t('已提交')+' · '+t('正在同步账户…'))
  if(s.kind==='close'||s.kind==='open'){tab='overview';orderView=null}
  const owner=accountFeed.master,key=s.account,previous=settlementTimers.get(key)
  if(previous)clearTimeout(previous.timer)
  const snapshot=()=>JSON.stringify(accountFeed.positions(s.coin).filter(p=>sameAddress(p.account,key)).map(p=>p.size))+accountFeed.orders().filter(o=>sameAddress(o.account,key)).length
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
  }else accountFeed.refresh({funding:false,account:key,orders:s.kind==='cancel'||s.kind==='tpsl'||!!rest||!!s.tp||!!s.sl})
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
   let ok=false;try{const r=await session.approveBuilder({builder:intent.summary.builder,maxFeeRate:deps.builderMaxRate});ok=!r||r.status==='ok'}catch(err){if(isRateLimit(err)||err?.code===4001||/reject|denied/i.test(String(err?.message)))throw err}
   if(ok){intent.needsBuilderApproval=false;track('builder_approved')}else{track('builder_rejected');builderEquity=0;const {builder:_x,...rest}=intent.action;intent={...intent,action:rest,summary:{...intent.summary,builder:null}};status(t('构建者费用暂不可用，本单不收取界面费用。'))}
  }
  let positionBefore=null
  async function recheck(){
   assertSession(signer,address)
   if(intent.capacity){
    const c=intent.capacity,cap=await capacity(address,intent.summary.coin,c.slippage,true)
    if(cap.leverage!==c.leverage||cap.leverageType!==c.mode)throw Error('leverage_changed')
    checkOpenCapacity(cap,c.side,c.requested,intent)
   }
   if(['close','tpsl'].includes(intent.summary.kind)){
    const dex=perpDexOf(intent.summary.coin),fresh=await api({type:'clearinghouseState',user:address,...(dex?{dex}:{})},true,true)
    const size=Number(fresh?.assetPositions?.find(x=>x.position?.coin===intent.summary.coin)?.position?.szi)
    if(!Number.isFinite(size)||size===0||(size>0?'long':'short')!==intent.summary.side||intent.summary.kind==='close'&&Math.abs(size)<Number(intent.summary.size))throw Error('no_position')
    if(intent.summary.kind==='close')positionBefore=size
    if(intent.protectionKey!==undefined){
     const p=accountFeed.positions(intent.summary.coin).find(x=>sameAddress(x.account,address)&&x.dex===dex)
     const r=p&&positionProtection(currentAccount(address),p)
     if(!r||r.status!=='ready'||protectionKey(r)!==intent.protectionKey)throw Error('protection_unconfirmed')
    }
   }
   assertSession(signer,address)
  }
  stage='recheck';status(t('正在复核账户余额…'))
  await recheck()
  const client=await session.client();assertSession(signer,address)
  stage='order';status(t('正在发送…'))
  let res=await executeIntent(intent,client,{confirmed:true})
  if(!res.ok&&intent.action.builder&&res.errors.some(e=>/builder/i.test(e))&&res.statuses.every(x=>x&&typeof x==='object'&&'error' in x)){
   track('builder_rejected');builderEquity=0;const {builder:_b,...rest}=intent.action
   stage='recheck';await recheck();stage='order';res=await executeIntent({...intent,action:rest},client,{confirmed:true})
  }
  track(res.ok?'exec_ok':'exec_fail')
  if(!res.ok)throw Error(res.errors.join('; '))
  settle(intent,res,positionBefore);deps.quickNotice?.(message)
  }catch(e){e.tradeStage=stage;throw e}
 }
 function isRateLimit(e){return e?.status===429||e?.response?.status===429||/^(?:HTTP )?429(?:\b|$)/.test(String(e?.message))}
 function rateDelay(e){const raw=e.retryAfter??e.response?.headers?.get('Retry-After');const n=Number(raw);return Math.max(1,raw&&Number.isFinite(n)?n:raw&&Number.isFinite(Date.parse(raw))?Math.ceil((Date.parse(raw)-Date.now())/1000):60)}
 function stageLabel(stage){return t(({agent:'代理密钥授权',builder:'构建者费用授权',recheck:'余额复核',order:'订单发送'})[stage]??'下单')}
 function confirmIntent(intent,signer){
  return new Promise(resolve=>{
   const lines=localLines(intent)
   const labels={account:t('账户'),market:t('市场'),position:t('持仓'),action:t('操作'),'take profit':t('止盈'),'stop loss':t('止损'),note:t('说明'),leverage:t('杠杆'),'builder fee':t('构建者费用')}
   const status=h('p',{class:'hub-note',role:'status'})
   const d=h('dialog',{class:'hub-confirm','aria-label':t('确认下单')})
   const go=h('button',{type:'button'},t('确认并签名发送')),cancel=h('button',{type:'button',onclick:()=>d.close()},t('取消'))
   d.append(h('h3',{},t('请核对后确认')),h('dl',{class:'hub-breakdown'},...lines.flatMap(([k,v])=>[h('dt',{},k),h('dd',{},String(v))])),
    h('p',{class:'hub-warn'},t('这会向 Hyperliquid 发送真实订单。订单由本标签页内的临时代理密钥签名，关闭页面即失效；你的主钱包私钥不会离开钱包。')),status,h('div',{class:'hub-actions'},go,cancel))
   let cooldownTimer=null,inFlight=false
   go.onclick=async()=>{
    if(inFlight||go.disabled)return
    inFlight=true;go.disabled=true;cancel.disabled=true;status.textContent=t('正在处理…')
    try{
     await sendIntent(intent,signer,text=>{status.textContent=text},true)
     d.close()
    }catch(e){
     const stage=e.tradeStage;cancel.disabled=false
     if(isRateLimit(e)){
      const until=Date.now()+rateDelay(e)*1000
      const tick=()=>{const left=Math.max(0,Math.ceil((until-Date.now())/1000))
       status.textContent=stageLabel(stage)+' · '+t('交易所请求限流（HTTP 429）')+' · '+(stage==='order'?t('请先核对成交记录，勿重复提交。'):t('订单尚未发送。'))+(left?' · '+left+'s '+t('后可重试'):stage==='order'?'':' · '+t('可重新确认'))
       if(!left){clearInterval(cooldownTimer);cooldownTimer=null;go.disabled=stage==='order';go.textContent=t('重新确认')}
      }
      tick();if(cooldownTimer===null&&until>Date.now())cooldownTimer=setInterval(tick,1000)
     }else{status.textContent=stageLabel(stage)+' · '+errorText(t,e)+causeText(e,signer);go.disabled=false}
     track(/sign the typed data/i.test(String(e?.message))?'exec_sign_failed':'exec_fail')
    }finally{inFlight=false}
   }
   d.oncancel=e=>{if(inFlight)e.preventDefault()};d.onclose=()=>{clearInterval(cooldownTimer);d.remove();resolve()}
   document.body.append(d);d.showModal();track('exec_confirm_open')
  })
 }
 // Wallet errors arrive wrapped; show the innermost reason, its code and which wallet answered so failures can be diagnosed.
 function causeText(e,signer){
  const parts=[];let c=e?.cause,n=0
  while(c&&n++<4){const m=c.shortMessage||c.details||c.message;if(m&&!parts.includes(String(m)))parts.push(String(m).slice(0,160));if(c.code!==undefined)parts.push('code '+c.code);c=c.cause}
  const p=signer?.provider,w=p?.session?.peer?.metadata?.name??(p?.isRabby?'Rabby':p?.isOkxWallet||p?.isOKExWallet?'OKX':p?.isCoinbaseWallet?'Coinbase':p?.isTrust?'Trust':p?.isMetaMask?'MetaMask':null)
  return (parts.length?' · '+parts.join(' · '):'')+(w?' · '+w:'')
 }
 const errorText=(t,e)=>e?.message==='notional_too_small'&&Number.isFinite(e.minimum)?t('按当前价格及数量精度，最低下单金额')+' $'+e.minimum.toFixed(2):({asset_unavailable:t('该市场暂不支持在图上执行'),dex_unsupported:t('该市场暂不支持在图上执行'),no_position:t('没有可操作的持仓'),mark_unavailable:t('无法获取当前价'),tp_wrong_side:t('止盈价应在现价有利一侧'),sl_wrong_side:t('止损价应在现价不利一侧'),no_trigger:t('请至少设置止盈或止损'),no_new_trigger:t('没有新增设置，现有挂单保持不变。'),protection_unconfirmed:t('挂单状态未确认或已变化，请关闭窗口后重新打开。'),invalid_trigger:t('请输入有效的正数价格'),invalid_price:t('请输入有效的正数价格'),invalid_size:t('数量过小'),invalid_slippage:t('滑点范围 0.1%–10%'),notional_too_small:t('最小下单金额 10 USDC'),capacity_unavailable:t('无法确认可交易金额'),insufficient_balance:t('金额超过可交易上限'),account_unavailable:t('请选择账户'),invalid_side:t('请选择方向'),invalid_leverage:t('杠杆倍数超出市场允许范围'),invalid_margin_mode:t('该市场不支持所选保证金模式'),leverage_changed:t('杠杆已变化，请取消并重新下单'),leverage_update_failed:t('杠杆修改失败')})[e?.message]??(String(e?.message??e).slice(0,160))

 function render(){
  if(tab!=='order'||previewState()||!accountFeed.active)orderView=null
  if(managedPosition&&(managedPosition.owner!==accountFeed.master||previewState()))managedPosition=null
  for(const b of nav.querySelectorAll('[data-tab]'))b.setAttribute('aria-selected',String(b.dataset.tab===tab))
  const content=tab==='order'?orderTab():tab==='trades'?tradesTab():tab==='review'?reviewTab():managedPosition?positionOverview(managedPosition.coin,managedPosition):overview()
  body.replaceChildren(...(message?[h('p',{class:'hub-message',role:'status'},message)]:[]),...content.flat().filter(x=>x!==null&&x!==undefined&&x!==false))
 }
 return {prepare,capacity,editLeverage,get busy(){return executing},openPosition(coin,selection=null){if(previewState()||!accountFeed.active||!isPerpTradeCoin(coin)||!accountFeed.positions(coin).some(p=>!selection||sameAddress(p.account,selection.account)&&p.dex===selection.dex))return;managedPosition={owner:accountFeed.master,coin,...(selection?{account:selection.account,dex:selection.dex}:{})};orderView=null;message='';tab='overview';render();if(!dialog.open)dialog.showModal();track('hub_open')},open(initial){managedPosition=null;orderView=null;message='';tab=initial??(accountFeed.active&&!previewState()?'order':'overview');render();if(!dialog.open)dialog.showModal();track('hub_open')},update(){if(!dialog.open)return;if(tab==='order'){if(orderView?.owner===accountFeed.master&&orderView.coin===activeCoin()&&!previewState())orderView.refresh();else render();return}const a=document.activeElement;if(a&&dialog.contains(a)&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)&&a.type!=='checkbox'&&a.type!=='file'){pendingRender=true;return}render()},isOpen:()=>dialog.open}
}
