import {bookDetails,bookExecution} from './asset-details.mjs'
import {minimumOpenNotional,exactLimitPrice,snapChartLimitPrice,limitOpenMax,formatSize} from './hl-exchange.mjs'
import {followSettings,FOLLOW_DEFAULTS,FOLLOW_SETTINGS_KEY,storedFollowSettings,followStopPercent,followStopPrice,followAccount,followPlan,adverseDeviation,classifyLeaderFill,trackingPosition,completePositions} from './leader-chart.mjs'
import {installModalPolicy,dismissModal} from './modal-policy.mjs'
import {translate} from './i18n/runtime.mjs'
const h=(tag,text='',cls='')=>{const e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;return e}
const fmt=n=>Number.isFinite(n)?Number(n.toPrecision(8)).toLocaleString(undefined,{maximumFractionDigits:8}):'—'
const money=n=>Number.isFinite(n)?'$'+n.toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2}):'—'
const key=FOLLOW_SETTINGS_KEY
function explainFollowError(e,t){return ({follow_sync_pending:t('正在同步账户、仓位及挂单，数据就绪后自动更新。','Syncing account, positions and resting orders. This ticket updates automatically.'),follow_pending_orders:t('该账户该市场有未成交挂单，请先检查挂单，避免重复跟单。','Existing resting orders: review them first to avoid duplicate exposure.'),follow_equity_unavailable:t('正在同步权益快照，可等待自动更新或主动选择固定金额。','Syncing equity. Wait for the automatic update or explicitly choose a fixed amount.'),follow_no_leader_position:t('领头当前无仓位。','Leader has no current position.'),follow_fill_not_open:t('此成交不是开仓或加仓，不能作为反向开仓信号。','This fill is not an opening/addition.'),follow_order_unsupported:t('此订单类型暂不能直接复制。','This order type cannot be copied directly.'),no_position:t('没有可操作的对应仓位。','No matching position.'),follow_mixed:t('多空并存','Mixed'),mark_unavailable:t('当前市场价格暂不可用，请稍后重试。','Market price unavailable. Try again shortly.'),invalid_follow_settings:t('跟单参数无效，请检查金额、比例和止损设置。','Invalid follow settings. Check amount, ratio and stop loss.'),wallet_changed:t('交易钱包已切换，请重新打开。','Trading wallet changed. Open the ticket again.')})[e.message]??e.message}
export function openLeaderFollow({draft,leaderFeed,ownFeed,mark,prepare,guard,connect,lang,storage=localStorage,notify,positionProtection,capacity,readBook,adjustLeverage=null,watchWallet=null,track=()=>{}}){
 const t=(zh,en)=>translate(zh,lang)
 if(document.querySelector('.leader-follow-dialog[open]'))return
 const dialog=h('dialog','','leader-follow-dialog hub-ask hub-position-editor')
 const marketName=draft.coin.includes(':')?draft.coin.split(':').reverse().join(' · '):draft.coin;const title=h('h3',t('领头钱包跟单','Follow wallet')+' · '+marketName);title.title=draft.coin
 const close=h('button','×');close.type='button';close.className='hub-position-dismiss';close.setAttribute('aria-label',t('关闭弹窗','Close dialog'));close.onclick=()=>dismissModal(dialog)
 const head=h('div','','hub-position-heading');head.append(title,close)
 const info=h('p',t('参考钱包','Reference wallet')+' '+draft.wallet.slice(0,6)+'…'+draft.wallet.slice(-4),'hub-note')
 dialog.append(head,info)
 if(!ownFeed.active){
  dialog.append(h('p',t('连接或关联自己的交易钱包后继续，系统不会自动下单。','Connect or link your own trading wallet to continue. No order is sent automatically.')))
  const b=h('button',t('连接钱包并继续','Connect wallet and continue'),'primary');b.type='button';b.onclick=()=>{dialog.close();connect(draft)};dialog.append(b)
 }else{
  const settings=storedFollowSettings(storage);track('follow_open')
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
  const multiple=number(t('比例倍数','Ratio multiplier'),'multiple'),fixed=number(t('固定金额 USD','Fixed USD'),'fixed'),max=number(t('单笔名义上限（0 不限）','Order notional cap (0 off)'),'maxNotional'),lev=number(t('杠杆上限（0 不限）','Leverage cap (0 off)'),'maxLeverage'),dev=number(t('最大默认不利偏离 %','Default adverse deviation %'),'deviation'),stop=number(t('止损 %（0 关闭）','Stop loss % (0 off)'),'stopLoss')
  details.append(fields)
  // Sizing is a primary decision, not an advanced setting.
  const sizing=h('div','','hub-ticket leader-sizing');for(const input of [mode,multiple,fixed,stop,lev])sizing.append(input.parentElement)
  const minimum=h('button',t('使用最低下单金额','Use minimum order amount'));minimum.type='button';minimum.hidden=true
  const levFix=h('button','','leader-leverage-fix');levFix.type='button';levFix.hidden=true
  sizing.append(minimum,levFix)
  // Late entry: the user picks explicitly; watching the next opening is the recommended default.
  const lateBox=h('fieldset','','leader-late-entry');lateBox.hidden=true
  const lateTitle=h('legend',''),lateNote=h('p','','hub-note'),choices={}
  lateBox.append(lateTitle,lateNote)
  for(const [v,label] of [['watch',t('只关注下一次新开仓（推荐）','Watch the next new opening (recommended)')],['market',t('现在市价跟进','Follow now at market')],['leader',t('在领头入场价挂单等待','Rest an order at the leader entry')]]){const l=h('label','','leader-late-choice'),r=h('input');r.type='radio';r.name='leader-late-entry';r.value=v;choices[v]=r;const s=h('span',label);l.append(r,s);lateBox.append(l)}
  let entry=null
  for(const r of Object.values(choices))r.onchange=()=>{entry=r.value;editedMode=false;editedPrice=false;lastFailure='';track('follow_choice_'+entry);render()}
  dialog.append(lateBox,sizing)
  const kind=h('select');for(const [v,txt] of [['market',t('市价（IOC）','Market (IOC)')],['limit',t('限价（GTC）','Limit (GTC)')]]){const o=h('option',txt);o.value=v;kind.append(o)}
  const px=h('input');px.type='number';px.min='0';px.step='any'
  const orderField=h('label',t('订单类型','Order type'));orderField.append(kind)
  const priceField=h('label',t('限价','Limit price'));priceField.append(px)
  const go=h('button',t('预览订单','Review order'),'primary');go.type='button'
  const controls=h('div','','hub-ticket');controls.append(orderField,priceField)
  const fraction=h('select'),fractionField=h('label',t('平仓比例','Close fraction'))
  for(const n of [25,50,75,100]){const o=h('option',n+'%');o.value=String(n/100);fraction.append(o)}fraction.value='1';fractionField.append(fraction);fractionField.hidden=draft.kind!=='close';dialog.append(fractionField)
  const actions=h('div','','hub-actions');const cancel=h('button',t('取消','Cancel'));cancel.type='button';cancel.onclick=()=>dismissModal(dialog);actions.append(cancel,go)
  dialog.append(summary,controls,details,err,actions)
  const editor=h('div','','leader-follow-editor');editor.append(...dialog.children);dialog.append(editor)
  let editedMode=false,editedPrice=false,plan=null,snapshot=null,cap=null,capAccount=null,capAt=0,capBusy=false,capError='',submitting=false
  let attemptAt=0,retryAt=0,lastFailure='',temporaryMinimum=false,book=null,bookBusy=false,bookRetryAt=0
  async function loadBook(){
   if(!readBook||bookBusy||submitting||!dialog.open||Date.now()<bookRetryAt)return
   bookBusy=true;bookRetryAt=Date.now()+15000
   try{book=bookDetails(await readBook(draft.coin),draft.coin);if(book&&Date.now()-book.time>30000)book=null}
   catch(e){book=null;if(e.status===429)bookRetryAt=Date.now()+Math.max(60000,Number(e.retryAfter)*1000||0)}
   finally{bookBusy=false;if(dialog.open&&!submitting)render()}
  }
  async function loadCapacity(){
   const address=select.value
   if(!address||!capacity||capBusy||submitting||!dialog.open||Date.now()<retryAt||Date.now()-attemptAt<3000)return
   if(capAccount===address&&cap&&Date.now()-capAt<15000)return
   capBusy=true;attemptAt=Date.now()
   try{const value=await capacity(address,draft.coin);if(select.value!==address)return;cap=value;capAccount=address;capAt=Date.now();retryAt=0;capError=''}
   catch(e){if(select.value===address){cap=null;capError=e.message;const retry=Number(e.retryAfter);retryAt=Date.now()+Math.max(5000,e.status===429?(Number.isFinite(retry)&&retry>0?retry*1000:60000):5000)}}
   finally{capBusy=false;if(dialog.open&&!submitting)render()}
  }
  const read=()=>followSettings({mode:mode.value,multiple:Number(multiple.value),fixed:Number(fixed.value),maxNotional:Number(max.value),maxLeverage:Number(lev.value),deviation:Number(dev.value),stopLoss:Number(stop.value)})
  const explain=e=>explainFollowError(e,t)
  // First screen: only what decides the trade; every other figure stays one click away.
  const keyRows=new Set([t('本次操作','Action'),t('本次名义价值','Notional'),t('本次名义价值','Order notional'),t('入场价格对比（非盈利预测）','Entry comparison (not profit forecast)'),t('杠杆','Leverage'),t('预计保证金（不含费用）','Estimated margin (before fees)'),t('止损（随开仓提交）','Stop loss (sent with the order)'),t('止损','Stop loss'),t('盘口预估滑点','Estimated book slippage')])
  let allOpen=false
  const compactSummary=target=>{
   const rest=[...target.children].filter(r=>r.tagName==='DIV'&&!keyRows.has(r.firstChild?.textContent))
   if(!rest.length)return
   const more=h('details','','leader-follow-more')
   more.append(h('summary',t('全部参数','All details')+' ('+rest.length+')'),...rest);target.append(more)
  }
  // Keep live rows and the expandable details node stable while updating their values.
  const syncRows=(host,next)=>{
   const key=el=>el.tagName==='DETAILS'?'details':el.tagName==='SUMMARY'?'heading':el.firstChild?.textContent
   const prior=new Map([...host.children].map(el=>[key(el),el]))
   const items=[...next.children].map(n=>{
    const old=prior.get(key(n))
    if(!old){
     if(n.tagName==='DETAILS'){n.open=allOpen;n.ontoggle=()=>{allOpen=n.open}}
     return n
    }
    if(n.tagName==='DETAILS')syncRows(old,n)
    else if(n.tagName==='SUMMARY'){if(old.textContent!==n.textContent)old.textContent=n.textContent}
    else if(old.lastChild.textContent!==n.lastChild.textContent)old.lastChild.textContent=n.lastChild.textContent
    return old
   })
   const keep=new Set(items)
   for(const el of [...host.children])if(!keep.has(el))el.remove()
   for(let i=0;i<items.length;i++)if(host.children[i]!==items[i])host.insertBefore(items[i],host.children[i]??null)
  }
  const render=()=>{
   if(submitting)return
   const nextSummary=h('div')
   plan=null;snapshot=null;go.disabled=true;err.textContent=lastFailure;minimum.hidden=true;levFix.hidden=true
   try{
    if(ownFeed.master!==owner)throw Error(t('交易钱包已切换，请重新打开。','Trading wallet changed. Open the ticket again.'))
    const accounts=ownFeed.accounts().filter(a=>!a.provisional),prior=select.value,k=JSON.stringify(accounts.map(a=>[a.address,a.name]))
    if(select.dataset.key!==k){select.replaceChildren(...accounts.map(a=>{const o=h('option',(a.name||t('主账户','Main account'))+' · '+a.address.slice(0,6)+'…'+a.address.slice(-4));o.value=a.address;return o}));select.dataset.key=k;if(accounts.some(a=>a.address===prior))select.value=prior;else if(accounts.some(a=>a.address===draft.account))select.value=draft.account}
    const cfg=read();multiple.parentElement.hidden=cfg.mode!=='ratio';fixed.parentElement.hidden=cfg.mode!=='fixed';const leader=trackingPosition(leaderFeed,draft.coin),mine=followAccount(ownFeed,select.value,draft.coin),quote=cap&&capAccount===select.value&&Date.now()-capAt<=30000?cap.mark:mark(draft.coin)
    if(['order','fill'].includes(draft.kind)&&(draft.order?.account||draft.fill?.account)){const a=leaderFeed.accounts().find(x=>x.address===(draft.order?.account||draft.fill?.account));leader.equity=a?.portfolio?.value;leader.equityAt=a?.portfolio?.at}
    if(draft.kind==='protection'){
     const o=draft.order,p=mine.p
     if(!p||p.size*(o.side==='A'?1:-1)<=0||!o.positionTpsl||!['Take Profit Market','Stop Market'].includes(o.orderType))throw Error('follow_order_unsupported')
     const risk=positionProtection(mine.a,p);if(risk.status!=='ready')throw Error('follow_sync_pending')
     plan={action:'tpsl',side:p.side,trigger:{kind:o.orderType.startsWith('Take Profit')?'tp':'sl',price:o.triggerPx},target:p.size,delta:0};controls.hidden=true
    }else{
     controls.hidden=false
     plan=followPlan({leader,mine,settings:cfg,mark:quote,kind:draft.kind,order:draft.order,fill:draft.fill,entry:entry==='leader'?'leader':'market'})
     lateBox.hidden=!plan.late
     if(plan.late){
      const lp=leader.positions.length===1?leader.positions[0]:null
      lateTitle.textContent=t('你比领头晚了 ','You are late by ')+Math.abs(plan.deviation).toFixed(2)+'%'
      lateNote.textContent=t('领头入场 ','Leader entry ')+fmt(plan.reference)+' → '+t('现价 ','now ')+fmt(quote)+(lp&&Number.isFinite(lp.unrealizedPnl)?' · '+t('领头浮盈 ','Leader uPnL ')+money(lp.unrealizedPnl):'')+t('。追入已大幅盈利的仓位，风险收益通常不如等待下一次新开仓。','. Chasing a position that already moved usually has worse risk/reward than waiting for the next opening.')
      if(entry===null){entry='watch';choices.watch.checked=true}
      choices.leader.nextElementSibling.textContent=t('在领头入场价挂单等待','Rest an order at the leader entry')+' · '+t('距现价 ','')+Math.abs(plan.deviation).toFixed(2)+'%'+t('，可能长期不成交',' from price; may never fill')
     }else if(entry==='watch')entry=null
     if(plan.late&&entry==='watch'){
      nextSummary.replaceChildren();controls.hidden=true;details.hidden=true;sizing.hidden=true
      go.textContent=watchWallet?t('关注该钱包的新开仓','Watch new openings'):t('打开钱包研究页关注','Open wallet research to watch')
      go.disabled=false;plan={action:'watch'};snapshot=null;return
     }
     sizing.hidden=false;details.hidden=false;go.textContent=t('预览订单','Review order')
     if(draft.kind==='close'&&plan.action==='close'){plan.delta*=Number(fraction.value);plan.target=mine.size+plan.delta;plan.fraction*=Number(fraction.value)}
     if(!editedMode)kind.value=plan.mode??'market'
     const basisCap=capAccount===select.value?cap:null
     if(!editedPrice){const raw=plan.price??plan.reference??quote;px.value=String(basisCap&&draft.kind!=='order'?snapChartLimitPrice(raw,basisCap.szDecimals):raw)}
     if(cfg.mode==='fixed'&&draft.kind==='position'&&kind.value==='limit'&&Number(px.value)>0){
      const dir=leader.state==='long'?1:-1;plan.target=dir*cfg.fixed/Number(px.value);plan.delta=plan.target-mine.size
      plan.side=plan.delta>0?'long':'short';plan.action=Math.abs(plan.delta)<1e-10?'aligned':mine.size*plan.delta<0&&Math.abs(plan.delta)<=Math.abs(mine.size)?'close':'open'
      plan.fraction=plan.action==='close'?Math.abs(plan.delta/mine.size):null
     }
     priceField.hidden=kind.value!=='limit'
     if(draft.kind==='order'){kind.disabled=true;px.readOnly=true}
     if(kind.value==='limit'&&!(Number(px.value)>0))throw Error('invalid_price')
     const basis=kind.value==='limit'?Number(px.value):quote
     if(cfg.maxNotional>0&&Math.abs(plan.delta)*basis>cfg.maxNotional+1e-8){plan.delta=Math.sign(plan.delta)*cfg.maxNotional/basis;plan.target=mine.size+plan.delta;if(mine.size&&Math.sign(plan.delta)!==Math.sign(mine.size)&&Math.abs(plan.delta)<=Math.abs(mine.size)){plan.action='close';plan.fraction=Math.abs(plan.delta/mine.size)}}
     plan.mode=kind.value;plan.price=kind.value==='limit'?Number(px.value):null
    }
    snapshot={cfg,leader,mine,quote}
    const rows=[[t('领头仓位','Leader position'),({long:t('多','Long'),short:t('空','Short'),flat:t('无仓','Flat'),mixed:t('多空并存','Mixed'),pending:t('同步中','Syncing')})[leader.state]+' · '+(leader.ratio===null?'—':t('仓位占权益 ','Exposure ')+Math.round(leader.ratio)+'%')],[t('我的当前仓位','My current position'),fmt(mine.size)+' '+draft.coin],[t('预计目标仓位','Expected target'),fmt(plan.target)+' '+draft.coin],[t('本次操作','Action'),plan.action==='aligned'?t('已对齐','Aligned'):plan.action==='tpsl'?t('同步止盈止损','Copy protection'):(plan.action==='close'?t('只减仓','Reduce only'):plan.side==='long'?t('买入','Buy'):t('卖出','Sell'))+' '+fmt(Math.abs(plan.delta))],[t('本次名义价值','Order notional'),money(Math.abs(plan.delta)*(plan.price??quote))]]
    if(plan.reference){
     const deviation=adverseDeviation(plan.side,plan.reference,quote)
     rows.push([t('参考价格','Reference price'),fmt(plan.reference)],[t('当前参考价格','Current reference price'),fmt(quote)])
     if(Number.isFinite(deviation))rows.push([t('入场价格对比（非盈利预测）','Entry comparison (not profit forecast)'),(deviation>0?t('较差 ','Worse '):deviation<0?t('更优 ','Better '):t('相同 ','Equal '))+Math.abs(deviation).toFixed(2)+'%'])
    }
    if(draft.kind==='position'&&leader.positions.length===1){
     const p=leader.positions[0],a=leaderFeed.accounts().find(x=>x.address===p.account),risk=positionProtection(a,p)
     const verified=risk.status==='ready'&&a?.ordersAt&&Date.now()-a.ordersAt<=90000
     const pxText=orders=>orders.map(o=>fmt(o.triggerPx)).join(' / ')
     rows.push([t('领头杠杆','Leader leverage'),p.leverage?.value?p.leverage.value+'× · '+(p.leverage.type==='isolated'?t('逐仓','Isolated'):t('全仓','Cross')):'—'])
     const liq=p.liquidationPx>0&&quote>0?(p.size>0?quote-p.liquidationPx:p.liquidationPx-quote)/quote*100:null
     rows.push([t('领头强平距离','Leader liquidation distance'),Number.isFinite(liq)?liq.toFixed(2)+'%':'—'])
     for(const [k,label] of [['tp',t('领头止盈','Leader take profit')],['sl',t('领头止损','Leader stop loss')]])rows.push([label,verified?(risk[k].length?pxText(risk[k]):t('未发现对应挂单','None observed')):t('待核对','Unknown')])
    }
    if(plan.trigger)rows.push([plan.trigger.kind.toUpperCase(),fmt(plan.trigger.price)])
    nextSummary.replaceChildren(...rows.map(([label,value])=>{const r=h('div');r.append(h('span',label),h('strong',value));return r}))
    if(plan.action==='open'||plan.action==='close'){
     if(!cap||capAccount!==select.value||Date.now()-capAt>30000){err.textContent=capError?t('暂时无法获取交易额度，正在重试。','Trading capacity unavailable. Retrying.'):t('正在同步交易额度及价格精度…','Checking capacity and price precision…');void loadCapacity();return}
     const basis=plan.price??cap.mark
     if(plan.mode==='limit')exactLimitPrice(plan.price,cap.szDecimals)
     if(plan.action==='open'){
      const min=minimumOpenNotional(basis,cap.szDecimals),sideIndex=plan.side==='long'?0:1,ceiling=(plan.mode==='limit'?limitOpenMax(cap,basis):cap.max)[sideIndex]
      const amount=Math.abs(plan.delta)*basis
      const add=(label,value)=>{const r=h('div');r.append(h('span',label),h('strong',value));nextSummary.append(r)}
      add(t('最低下单金额','Minimum order'),money(min));add(t('可交易上限','Trading ceiling'),money(ceiling));add(t('杠杆','Leverage'),cap.leverage+'×')
      add(t('预计保证金（不含费用）','Estimated margin (before fees)'),money(amount/cap.leverage))
      plan.sl=null
      const stopPct=plan.mode==='market'?followStopPercent(cfg,Math.min(cap.leverage,cfg.maxLeverage||cap.leverage)):null
      if(stopPct){plan.sl=followStopPrice(plan.side,cap.mark,stopPct);add(t('止损（随开仓提交）','Stop loss (sent with the order)'),fmt(Number(plan.sl.toPrecision(6)))+' · -'+stopPct.toFixed(2)+'% · '+t('约亏 ','≈ loss ')+money(amount*stopPct/100))}
      else if(plan.mode==='limit')add(t('止损','Stop loss'),t('限价单无法附带止损，成交后请在持仓中设置','Limit orders cannot carry a stop; set it on the position after the fill'))
      else add(t('止损','Stop loss'),t('未设置','Off'))
      add(t('该方向可用保证金','Available margin for this side'),money(cap.available[sideIndex]))
      if(book&&Date.now()-book.time<=30000){
       add(t('盘口买一 / 卖一','Best bid / ask'),fmt(book.bid)+' / '+fmt(book.ask))
       if(plan.mode==='market'){
        const execution=bookExecution(book,plan.side==='long'?'buy':'sell',Math.abs(plan.delta))
        add(t('盘口预估成交价','Estimated book execution'),execution?.insufficient?t('可见深度不足','Insufficient visible depth'):fmt(execution?.vwap))
        add(t('盘口预估滑点','Estimated book slippage'),Number.isFinite(execution?.slippage)?execution.slippage.toFixed(3)+'%':'—')
       }
      }else add(t('盘口估算','Order-book estimate'),t('暂不可用，不影响订单复核','Unavailable; does not block order review'))
      let rounded=0;try{rounded=Number(formatSize(Math.abs(plan.delta),cap.szDecimals))*basis}catch{}
      if(amount<min||rounded<10){err.textContent=t('本次金额低于最低下单要求。请调整比例或金额，系统不会自动提高仓位。','Below minimum order. Adjust size; exposure is never increased automatically.');minimum.hidden=!(draft.kind==='position'&&!mine.size&&ceiling>=min&&(!cfg.maxNotional||cfg.maxNotional>=min));minimum.onclick=()=>{temporaryMinimum=true;mode.value='fixed';fixed.value=String(Math.ceil(min*100)/100);render()};return}
      if(amount>ceiling){err.textContent=t('金额超过可交易上限，请减少金额。','Amount exceeds trading capacity. Reduce size.');return}
      if(cfg.maxLeverage&&cap.leverage>cfg.maxLeverage){
       err.textContent=t('当前账户该市场杠杆 ','Your current leverage on this market is ')+cap.leverage+'×'+t('，高于跟单上限 ',', above your follow cap of ')+cfg.maxLeverage+'×'+t('。请先调低杠杆再跟单。','. Lower it before following.')
       if(adjustLeverage){levFix.hidden=false;levFix.textContent=t('将杠杆调至 ','Set leverage to ')+cfg.maxLeverage+'×';levFix.onclick=async()=>{levFix.disabled=true;try{track('follow_leverage_fix');await adjustLeverage(select.value,draft.coin,amount,cfg.maxLeverage)}finally{levFix.disabled=false;cap=null;capAccount=null;attemptAt=0;retryAt=0;render();void loadCapacity()}}}
       return
      }
     }
    }
    go.disabled=plan.action==='aligned'
    compactSummary(nextSummary)
   }catch(e){err.textContent=e.message==='invalid_price'?t('限价不符合交易所价格精度，请修改。','Limit price does not match exchange precision.'):explain(e);nextSummary.replaceChildren()}finally{syncRows(summary,nextSummary)}
  }
  const reset=()=>{lastFailure='';editedMode=editedPrice=false;render()}
  select.onchange=()=>{cap=null;capAccount=null;attemptAt=0;retryAt=0;reset();void loadCapacity()};details.oninput=()=>{lastFailure='';render()};sizing.oninput=()=>{lastFailure='';temporaryMinimum=false;render()};fraction.onchange=reset;kind.onchange=()=>{lastFailure='';editedMode=true;render()};px.oninput=()=>{lastFailure='';editedPrice=true;render()}
  go.onclick=async()=>{
   if(plan?.action==='watch'){
    go.disabled=true
    try{
     if(!watchWallet){location.href='/wallet-research/'+draft.wallet+'/#wr-follow';return}
     const r=await watchWallet(draft.wallet);track('follow_watch')
     if(r?.telegramLinked)notify?.(t('已关注，新开仓时会通过站内通知及 Telegram 提醒你。','Watching. New openings appear in-app and on Telegram.'),false)
     else notify?.(t('已关注。新开仓将显示在站内钱包提醒中。','Watching. New openings will appear in wallet alerts.'),false)
     dialog.close()
    }catch(e){err.textContent=t('关注失败，请稍后重试。','Could not watch this wallet. Try again.');go.disabled=false}
    return
   }
   if(!plan||!snapshot||go.disabled)return
   track('follow_preview')
   const p={...plan},s=snapshot;lastFailure=''
   if(!temporaryMinimum)try{storage.setItem(key,JSON.stringify(s.cfg))}catch{}
   submitting=true;go.disabled=true;cancel.disabled=true;close.disabled=true;err.textContent=t('正在核对订单…','Checking order…')
   dialog.setAttribute('data-modal-busy','')
   let failure=''
   try{const ok=await prepare(draft,p,s,false,{dialog,editor,backLabel:t('返回修改','Back to edit'),onError:msg=>{failure=msg}});if(ok){track('follow_submit');if(dialog.open)dialog.close()}}
   catch(e){failure=String(e.message)}
   finally{submitting=false;dialog.removeAttribute('data-modal-busy');cancel.disabled=close.disabled=false;if(dialog.open){render();if(failure){lastFailure=failure;err.textContent=failure}}}
  }
  const timer=setInterval(()=>{if(!dialog.open||submitting)return;void loadCapacity();void loadBook();render()},1500)
  dialog.addEventListener('close',()=>clearInterval(timer),{once:true})
  render();queueMicrotask(()=>{void loadCapacity();void loadBook()})
 }
 dialog.addEventListener('close',()=>dialog.remove(),{once:true});installModalPolicy(dialog);document.body.append(dialog);dialog.showModal()
}
export function followFillButton(f){return classifyLeaderFill(f)!==null}

export function openLeaderBatch({drafts,leaderFeed,ownFeed,mark,prepare,confirmBatch,connect,lang,notify,storage=localStorage}){
 const t=(zh,en)=>translate(zh,lang)
 if(!ownFeed.active){notify(t('请先连接交易钱包','Connect your trading wallet first'),true);return}
 if(document.querySelector('.leader-follow-dialog[open]'))return
 const d=h('dialog','','leader-follow-dialog hub-ask hub-position-editor'),owner=ownFeed.master
 const title=h('h3',t('对齐全部 · 选择市场','Align positions · select markets')),select=h('select'),list=h('div'),status=h('p','','hub-note'),go=h('button',t('预览所选订单','Review selected orders'),'primary'),cancel=h('button',t('取消','Cancel'))
 const accounts=ownFeed.accounts().filter(a=>!a.provisional)
 for(const a of accounts){const o=h('option',(a.name||t('主账户','Main account'))+' · '+a.address.slice(0,6)+'…'+a.address.slice(-4));o.value=a.address;select.append(o)}
 const cfg=storedFollowSettings(storage)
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
    if(plan.late)throw Error(t('入场比领头差 ','Late by ')+Math.abs(plan.deviation).toFixed(2)+'%'+t('，请在该市场图表中单独选择',' — choose on that market chart'))
    plans.set(draft.coin,{draft,plan,snapshot:{cfg,leader,mine,quote}})
    check.checked=chosen.has(draft.coin);check.onchange=()=>{if(check.checked)chosen.add(draft.coin);else chosen.delete(draft.coin);go.disabled=![...chosen].some(k=>plans.has(k))}
    label.append(check,document.createTextNode(draft.coin+' · '+fmt(mine.size)+' → '+fmt(plan.target)+' · '+money(Math.abs(plan.delta)*(plan.price??quote))+' · '+(plan.mode==='limit'?'GTC':'IOC')))
   }catch(e){check.disabled=true;label.append(check,document.createTextNode(draft.coin+' · '+explainFollowError(e,t)))}
   row.append(label);list.append(row)
  }
  go.disabled=![...chosen].some(k=>plans.has(k))
 }
 select.onchange=()=>{chosen.clear();render()}
 cancel.onclick=()=>dismissModal(d)
 go.onclick=async()=>{
  const selected=[...chosen].map(k=>plans.get(k)).filter(Boolean);if(!selected.length)return
  go.disabled=cancel.disabled=true;select.disabled=true
  const intents=[]
  for(const {draft,plan,snapshot} of selected){status.textContent=draft.coin;const result=await prepare(draft,plan,snapshot,true);if(!result){status.textContent=t('有订单无法通过检查，未发送任何订单。','An order did not pass review. No orders were sent.');go.disabled=cancel.disabled=select.disabled=false;return}intents.push(result)}
  d.close();await confirmBatch(intents)
 }
 d.append(title,h('p',t('仅处理领头当前持仓和本次跟踪中已确认平仓的市场。默认不勾选，逐项选择。市价开仓使用已保存的止损设置，最终确认逐笔显示止损。','Only current leader positions and observed leader closures. Select each market explicitly. Market entries use your saved stop setting; each stop is shown in final review.')),select,list,status,h('div','','hub-actions'));d.lastChild.append(cancel,go)
 d.onclose=()=>d.remove();installModalPolicy(d);document.body.append(d);render();d.showModal()
}
