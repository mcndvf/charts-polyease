import {followSettings,FOLLOW_DEFAULTS,followAccount,followPlan,adverseDeviation,classifyLeaderFill,trackingPosition,completePositions} from './leader-chart.mjs'
import {installModalPolicy} from './modal-policy.mjs'
const h=(tag,text='',cls='')=>{const e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;return e}
const fmt=n=>Number.isFinite(n)?Number(n.toPrecision(8)).toLocaleString(undefined,{maximumFractionDigits:8}):'—'
const money=n=>Number.isFinite(n)?'$'+n.toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2}):'—'
const key='charts.leader.follow.settings.v1'
export function openLeaderFollow({draft,leaderFeed,ownFeed,mark,prepare,guard,connect,lang,storage=localStorage,notify,positionProtection}){
 const t=(zh,en)=>lang?.startsWith('zh')?zh:en
 if(document.querySelector('.leader-follow-dialog[open]'))return
 const dialog=h('dialog','','leader-follow-dialog hub-ask hub-position-editor')
 const title=h('h3',t('领头钱包跟单','Follow wallet')+' · '+draft.coin)
 const close=h('button','×');close.type='button';close.className='hub-position-dismiss';close.setAttribute('aria-label',t('关闭','Close'));close.onclick=()=>dialog.close()
 const head=h('div','','hub-position-heading');head.append(title,close)
 const info=h('p',t('参考钱包','Reference wallet')+' '+draft.wallet.slice(0,6)+'…'+draft.wallet.slice(-4),'hub-note')
 dialog.append(head,info)
 if(!ownFeed.active){
  dialog.append(h('p',t('连接或关联自己的交易钱包后继续，系统不会自动下单。','Connect or link your own trading wallet to continue. No order is sent automatically.')))
  const b=h('button',t('连接钱包并继续','Connect wallet and continue'),'primary');b.type='button';b.onclick=()=>{dialog.close();connect(draft)};dialog.append(b)
 }else{
  let settings=FOLLOW_DEFAULTS;try{settings=followSettings(JSON.parse(storage.getItem(key)??'{}'))}catch{}
  const owner=ownFeed.master,select=h('select'),accountLabel=h('label',t('我的交易账户','My trading account'))
  for(const a of ownFeed.accounts().filter(a=>!a.provisional)){const opt=h('option',(a.name||t('主账户','Main account'))+' · '+a.address.slice(0,6)+'…'+a.address.slice(-4));opt.value=a.address;select.append(opt)}
  if(draft.account&&[...select.options].some(o=>o.value===draft.account))select.value=draft.account
  accountLabel.append(select);dialog.append(accountLabel)
  const summary=h('div','','leader-follow-summary'),err=h('p','','hub-position-error');err.setAttribute('role','status')
  const details=h('details','','leader-follow-settings'),detailTitle=h('summary',t('跟单设置','Follow settings'));details.append(detailTitle)
  const mode=h('select');for(const [v,txt] of [['ratio',t('按权益比例','Equity ratio')],['fixed',t('固定名义金额','Fixed notional')]]){const o=h('option',txt);o.value=v;mode.append(o)}mode.value=settings.mode
  const fields=h('div','','hub-ticket')
  const field=(label,input)=>{const el=h('label',label);el.append(input);fields.append(el)}
  field(t('跟单方式','Sizing mode'),mode)
  const number=(label,k)=>{const el=h('input');el.type='number';el.step='any';el.min='0';el.value=settings[k];field(label,el);return el}
  const multiple=number(t('比例倍数','Ratio multiplier'),'multiple'),fixed=number(t('固定金额 USD','Fixed USD'),'fixed'),max=number(t('单笔名义上限（0 不限）','Order notional cap (0 off)'),'maxNotional'),lev=number(t('杠杆上限（0 不限）','Leverage cap (0 off)'),'maxLeverage'),dev=number(t('最大默认不利偏离 %','Default adverse deviation %'),'deviation')
  details.append(fields)
  const kind=h('select');for(const [v,txt] of [['market',t('市价（IOC）','Market (IOC)')],['limit',t('限价（GTC）','Limit (GTC)')]]){const o=h('option',txt);o.value=v;kind.append(o)}
  const px=h('input');px.type='number';px.min='0';px.step='any'
  const orderField=h('label',t('订单类型','Order type'));orderField.append(kind)
  const priceField=h('label',t('限价','Limit price'));priceField.append(px)
  const go=h('button',t('预览订单','Review order'),'primary');go.type='button'
  const controls=h('div','','hub-ticket');controls.append(orderField,priceField)
  const fraction=h('select'),fractionField=h('label',t('平仓比例','Close fraction'))
  for(const n of [25,50,75,100]){const o=h('option',n+'%');o.value=String(n/100);fraction.append(o)}fraction.value='1';fractionField.append(fraction);fractionField.hidden=draft.kind!=='close';dialog.append(fractionField)
  const actions=h('div','','hub-actions');const cancel=h('button',t('取消','Cancel'));cancel.type='button';cancel.onclick=()=>dialog.close();actions.append(cancel,go)
  dialog.append(summary,controls,details,err,actions)
  let editedMode=false,editedPrice=false,plan=null,snapshot=null
  const read=()=>followSettings({mode:mode.value,multiple:Number(multiple.value),fixed:Number(fixed.value),maxNotional:Number(max.value),maxLeverage:Number(lev.value),deviation:Number(dev.value)})
  const explain=e=>({follow_sync_pending:t('账户或仓位仍在同步，请稍候重试。','Account or position is still syncing. Retry shortly.'),follow_pending_orders:t('该账户该市场有未成交挂单，请先检查挂单，避免重复跟单。','Existing resting orders: review them first to avoid duplicate exposure.'),follow_equity_unavailable:t('权益快照尚未更新，无法按比例计算。','A fresh equity snapshot is required for ratio sizing.'),follow_no_leader_position:t('领头当前无仓位。','Leader has no current position.'),follow_fill_not_open:t('此成交不是开仓或加仓，不能作为反向开仓信号。','This fill is not an opening/addition.'),follow_order_unsupported:t('此订单类型暂不能直接复制。','This order type cannot be copied directly.'),no_position:t('没有可操作的对应仓位。','No matching position.')})[e.message]??e.message
  const render=()=>{
   plan=null;snapshot=null;go.disabled=true;err.textContent=''
   try{
    if(ownFeed.master!==owner)throw Error(t('交易钱包已切换，请重新打开。','Trading wallet changed. Open the ticket again.'))
    const accounts=ownFeed.accounts().filter(a=>!a.provisional),prior=select.value,k=JSON.stringify(accounts.map(a=>[a.address,a.name]))
    if(select.dataset.key!==k){select.replaceChildren(...accounts.map(a=>{const o=h('option',(a.name||t('主账户','Main account'))+' · '+a.address.slice(0,6)+'…'+a.address.slice(-4));o.value=a.address;return o}));select.dataset.key=k;if(accounts.some(a=>a.address===prior))select.value=prior;else if(accounts.some(a=>a.address===draft.account))select.value=draft.account}
    const cfg=read(),leader=trackingPosition(leaderFeed,draft.coin),mine=followAccount(ownFeed,select.value,draft.coin),quote=mark(draft.coin)
    if(['order','fill'].includes(draft.kind)&&(draft.order?.account||draft.fill?.account)){const a=leaderFeed.accounts().find(x=>x.address===(draft.order?.account||draft.fill?.account));leader.equity=a?.portfolio?.value;leader.equityAt=a?.portfolio?.at}
    if(draft.kind==='protection'){
     const o=draft.order,p=mine.p
     if(!p||p.size*(o.side==='A'?1:-1)<=0||!o.positionTpsl||!['Take Profit Market','Stop Market'].includes(o.orderType))throw Error('follow_order_unsupported')
     const risk=positionProtection(mine.a,p);if(risk.status!=='ready')throw Error('follow_sync_pending')
     plan={action:'tpsl',side:p.side,trigger:{kind:o.orderType.startsWith('Take Profit')?'tp':'sl',price:o.triggerPx},target:p.size,delta:0};controls.hidden=true
    }else{
     controls.hidden=false
     plan=followPlan({leader,mine,settings:cfg,mark:quote,kind:draft.kind,order:draft.order,fill:draft.fill})
     if(draft.kind==='close'&&plan.action==='close'){plan.delta*=Number(fraction.value);plan.target=mine.size+plan.delta;plan.fraction*=Number(fraction.value)}
     if(!editedMode)kind.value=plan.mode??'market'
     if(!editedPrice)px.value=String(plan.price??plan.reference??quote)
     priceField.hidden=kind.value!=='limit'
     if(draft.kind==='order'){kind.disabled=true;px.readOnly=true}
     if(kind.value==='limit'&&!(Number(px.value)>0))throw Error('invalid_price')
     const basis=kind.value==='limit'?Number(px.value):quote
     if(cfg.maxNotional>0&&Math.abs(plan.delta)*basis>cfg.maxNotional+1e-8){plan.delta=Math.sign(plan.delta)*cfg.maxNotional/basis;plan.target=mine.size+plan.delta;if(mine.size&&Math.sign(plan.delta)!==Math.sign(mine.size)&&Math.abs(plan.delta)<=Math.abs(mine.size)){plan.action='close';plan.fraction=Math.abs(plan.delta/mine.size)}}
     plan.mode=kind.value;plan.price=kind.value==='limit'?Number(px.value):null
    }
    snapshot={cfg,leader,mine,quote}
    const rows=[[t('领头仓位','Leader position'),leader.state+' · '+(leader.ratio===null?'—':fmt(leader.ratio)+'%')],[t('我的当前仓位','My current position'),fmt(mine.size)+' '+draft.coin],[t('预计目标仓位','Expected target'),fmt(plan.target)+' '+draft.coin],[t('本次操作','Action'),plan.action==='aligned'?t('已对齐','Aligned'):plan.action==='tpsl'?t('同步止盈止损','Copy protection'):(plan.action==='close'?t('只减仓','Reduce only'):plan.side==='long'?t('买入','Buy'):t('卖出','Sell'))+' '+fmt(Math.abs(plan.delta))],[t('本次名义价值','Order notional'),money(Math.abs(plan.delta)*(plan.price??quote))]]
    if(plan.reference)rows.push([t('参考价格','Reference price'),fmt(plan.reference)],[t('不利偏离 %（负数更有利）','Adverse deviation % (negative favorable)'),fmt(adverseDeviation(plan.side,plan.reference,quote))])
    if(plan.trigger)rows.push([plan.trigger.kind.toUpperCase(),fmt(plan.trigger.price)])
    summary.replaceChildren(...rows.map(([label,value])=>{const r=h('div');r.append(h('span',label),h('strong',value));return r}))
    go.disabled=plan.action==='aligned'
   }catch(e){err.textContent=explain(e);summary.replaceChildren()}
  }
  const reset=()=>{editedMode=editedPrice=false;render()}
  select.onchange=reset;details.oninput=reset;fraction.onchange=reset;kind.onchange=()=>{editedMode=true;render()};px.oninput=()=>{editedPrice=true;render()}
  go.onclick=async()=>{
   if(!plan||!snapshot||go.disabled)return
   const p={...plan},s=snapshot
   try{storage.setItem(key,JSON.stringify(s.cfg))}catch{}
   dialog.close()
   const ok=await prepare(draft,p,s)
   if(ok)notify(t('订单已提交，核对账户更新。','Order submitted. Check the account update.'))
  }
  const timer=setInterval(()=>{if(!dialog.open)return;if(!dialog.contains(document.activeElement)||!['INPUT','SELECT'].includes(document.activeElement?.tagName))render()},1500)
  dialog.addEventListener('close',()=>clearInterval(timer),{once:true})
  render()
 }
 dialog.addEventListener('close',()=>dialog.remove(),{once:true});installModalPolicy(dialog);document.body.append(dialog);dialog.showModal()
}
export function followFillButton(f){return classifyLeaderFill(f)!==null}

export function openLeaderBatch({drafts,leaderFeed,ownFeed,mark,prepare,confirmBatch,connect,lang,notify,storage=localStorage}){
 const t=(zh,en)=>lang?.startsWith('zh')?zh:en
 if(!ownFeed.active){notify(t('请先连接交易钱包','Connect your trading wallet first'),true);return}
 if(document.querySelector('.leader-follow-dialog[open]'))return
 const d=h('dialog','','leader-follow-dialog hub-ask hub-position-editor'),owner=ownFeed.master
 const title=h('h3',t('对齐全部 · 选择市场','Align positions · select markets')),select=h('select'),list=h('div'),status=h('p','','hub-note'),go=h('button',t('预览所选订单','Review selected orders'),'primary'),cancel=h('button',t('取消','Cancel'))
 const accounts=ownFeed.accounts().filter(a=>!a.provisional)
 for(const a of accounts){const o=h('option',(a.name||t('主账户','Main account'))+' · '+a.address.slice(0,6)+'…'+a.address.slice(-4));o.value=a.address;select.append(o)}
 let cfg=FOLLOW_DEFAULTS;try{cfg=followSettings(JSON.parse(storage.getItem(key)??'{}'))}catch{}
 const chosen=new Set(),plans=new Map()
 function render(){
  list.replaceChildren();plans.clear()
  for(const draft of drafts){
   const row=h('div','','leader-batch-choice'),label=h('label'),check=h('input');check.type='checkbox'
   try{
    if(ownFeed.master!==owner)throw Error('wallet_changed')
    const leader=trackingPosition(leaderFeed,draft.coin),mine=followAccount(ownFeed,select.value,draft.coin),quote=mark(draft.coin)
    const plan=followPlan({leader,mine,settings:cfg,mark:quote,kind:draft.kind})
    if(plan.action==='aligned')continue
    plans.set(draft.coin,{draft,plan,snapshot:{cfg,leader,mine,quote}})
    check.checked=chosen.has(draft.coin);check.onchange=()=>{if(check.checked)chosen.add(draft.coin);else chosen.delete(draft.coin);go.disabled=![...chosen].some(k=>plans.has(k))}
    label.append(check,document.createTextNode(draft.coin+' · '+fmt(mine.size)+' → '+fmt(plan.target)+' · '+money(Math.abs(plan.delta)*(plan.price??quote))+' · '+(plan.mode==='limit'?'GTC':'IOC')))
   }catch(e){check.disabled=true;label.append(check,document.createTextNode(draft.coin+' · '+e.message))}
   row.append(label);list.append(row)
  }
  go.disabled=![...chosen].some(k=>plans.has(k))
 }
 select.onchange=()=>{chosen.clear();render()}
 cancel.onclick=()=>d.close()
 go.onclick=async()=>{
  const selected=[...chosen].map(k=>plans.get(k)).filter(Boolean);if(!selected.length)return
  go.disabled=cancel.disabled=true;select.disabled=true
  const intents=[]
  for(const {draft,plan,snapshot} of selected){status.textContent=draft.coin;const result=await prepare(draft,plan,snapshot,true);if(!result){status.textContent=t('有订单无法通过检查，未发送任何订单。','An order did not pass review. No orders were sent.');go.disabled=cancel.disabled=select.disabled=false;return}intents.push(result)}
  d.close();await confirmBatch(intents)
 }
 d.append(title,h('p',t('仅处理领头当前持仓和本次跟踪中已确认平仓的市场。默认不勾选，逐项选择。','Only current leader positions and observed leader closures. Select each market explicitly.')),select,list,status,h('div','','hub-actions'));d.lastChild.append(cancel,go)
 d.onclose=()=>d.remove();installModalPolicy(d);document.body.append(d);render();d.showModal()
}
