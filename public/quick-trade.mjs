import {setActionIcon} from './ui-action-icons.mjs'
import {capacityRequestDue,capacityRetryDelay} from './hl-capacity-reads.mjs'
export {capacityRetryDelay}
// Chart-local order controls. The account hub remains the only execution path.
import {MIN_NOTIONAL,perpDexOf,defaultOpenNotional,estimatedMargin,exactLimitPrice,formatPrice,limitOpenMax,minimumOpenNotional} from './hl-exchange.mjs'
import {installModalPolicy,modalCloseButton,modalHeading,dismissModal,askModal} from './modal-policy.mjs'
const PRESETS=[10,25,50,100,250],KEY='charts.quick-trade.v1'
const same=(a,b)=>typeof a==='string'&&typeof b==='string'&&a.toLowerCase()===b.toLowerCase()
const money=n=>Number.isFinite(n)?'$'+n.toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2}):'—'
const qty=n=>Number.isFinite(n)?n.toLocaleString(undefined,{maximumSignificantDigits:8}):'—'
function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e}
function button(cls,text,fn){const e=el('button',cls,text);e.type='button';e.onclick=fn;return e}
export function orderModeCapacity(cap,mode,limitPrice){
 if(!cap||mode!=='limit')return cap
 try{
  const px=Number(exactLimitPrice(Number(limitPrice),cap.szDecimals))
  return {...cap,max:limitOpenMax(cap,px),minimum:minimumOpenNotional(px,cap.szDecimals),quantityPrice:px}
 }catch{return null}
}
export function referenceLimitPrice(cap){
 if(!cap)return ''
 try{return exactLimitPrice(Number(formatPrice(cap.mark,cap.szDecimals)),cap.szDecimals)}catch{return ''}
}
export function createQuickTrade({t,accounts,master,preview,marketSupported,price,capacity,capacityEligible=()=>true,capacityPriority=()=>false,execute,editLeverage,managePosition,activate,notify,busy,storage=localStorage}){
 let wallet=null,preferences={},armed=false,running=false,views=new Map(),caps=new Map(),triggers=new Map(),receipts=new Map(),autoAccounts=new Map(),orderDrafts=new Map(),revision=0
 const validNumber=(n,min,max)=>Number.isFinite(n)&&n>=min&&n<=max
 function load(){
  const current=master()
  if(current===wallet)return
  wallet=current;armed=false;caps.clear();triggers.clear();receipts.clear();autoAccounts.clear();orderDrafts.clear();revision++;for(const v of views.values())feedback(v)
  preferences={}
  if(wallet)try{const data=JSON.parse(storage.getItem(KEY)||'{}')[wallet];if(data&&typeof data==='object')preferences=data}catch{}
 }
 const draft=coin=>orderDrafts.get(coin)??{mode:'market',price:''}
 function updateDraft(coin,patch){orderDrafts.set(coin,{...draft(coin),...patch})}
 function pref(coin,cap=null){
  const p=preferences[coin]??{},presets=Array.isArray(p.presets)&&p.presets.length===5&&p.presets.every(n=>validNumber(n,10,1e9))?p.presets:PRESETS
  // Old saved $10 selections represented the lowest preset, not a fixed order.
  const savedAmount=validNumber(p.amount,0,1e9),fallback=cap?defaultOpenNotional(cap):null
  const minimumMode=p.amountMode==='min'||(p.amountMode===undefined&&p.amount===MIN_NOTIONAL)||(!savedAmount&&cap&&fallback===cap.minimum)
  const percent=validNumber(p.percent,1,100)&&p.amountMode==='percent'?p.percent:null,percentSide=percent&&['long','short'].includes(p.percentSide)?p.percentSide:null
  const amount=percent&&cap?Math.floor((percentSide?cap.max[percentSide==='long'?0:1]:Math.min(...cap.max))*percent)/100:minimumMode?(cap&&cap.minimum<=Math.max(...cap.max)?cap.minimum:null):savedAmount?p.amount:fallback
  return {account:p.account,amount,minimumMode,percent,percentSide,unit:['notional','margin','size'].includes(p.unit)?p.unit:'notional',slippage:validNumber(p.slippage,.001,.1)?p.slippage:.01,presets}
 }
 function save(coin,patch){preferences[coin]={...preferences[coin],...patch};if(wallet)try{const all=JSON.parse(storage.getItem(KEY)||'{}');all[wallet]=preferences;storage.setItem(KEY,JSON.stringify(all))}catch{}}
 function selected(coin){const list=accounts(),p=pref(coin),owned=list.filter(a=>a.positions.some(x=>x.coin===coin))
  return list.find(a=>same(a.address,p.account))??(owned.length===1?owned[0]:list.find(a=>same(a.address,autoAccounts.get(coin)))??list.find(a=>same(a.address,wallet))??list[0])
 }
 const key=(a,c,p)=>JSON.stringify([wallet,a.address,c,p.slippage])
 function capFor(a,c,p){const k=key(a,c,p),v=caps.get(k);return v?.value&&Date.now()-v.at<30000?v.value:null}
 function request(a,c,p,force=false,priority=false){
  const k=key(a,c,p),prev=caps.get(k),rev=revision
  if(!capacityRequestDue(prev,priority,force))return
  const entry={at:prev?.value?prev.at:Date.now(),value:prev?.value??null,pending:true,priority};caps.set(k,entry)
  capacity(a.address,c,p.slippage,priority).then(value=>{if(revision===rev&&caps.get(k)===entry){entry.value=value;entry.at=value.observedAt??Date.now()}}).catch(e=>{if(revision===rev&&caps.get(k)===entry){entry.value=null;entry.at=Date.now();if(e?.status===429){entry.retryAt=Date.now()+capacityRetryDelay(e);entry.localLimited=e.rateLimitSource==='local'}}}).finally(()=>{entry.pending=false;if(revision===rev)paintAll(false)})
 }
 const canOpen=cap=>!!cap&&Math.max(...cap.max)>=cap.minimum
 function alternativeAccounts(list,a,coin,p){return list.filter(x=>!same(x.address,a.address)).map(account=>({account,cap:capFor(account,coin,p)}))}
 function chooseAccount(coin,list,a,p,cap,fetch,working){
  if(!a||!cap||canOpen(cap)||working)return
  const alternatives=alternativeAccounts(list,a,coin,p),funded=alternatives.find(x=>canOpen(x.cap))
  // Only initialize a new market once; never silently re-route a user's
  // selection, a position, or a previously initialized trading account.
  const safe=!p.account&&!autoAccounts.has(coin)&&!list.some(x=>x.positions.some(pos=>pos.coin===coin))&&list.every(x=>x.positionAt&&!x.positionError)&&!armed&&!document.querySelector('dialog[open]')&&!document.activeElement?.closest('.quick-trade')
  if(funded&&safe){autoAccounts.set(coin,funded.account.address);return funded.account}
  if(fetch&&!funded&&!alternatives.some(x=>caps.get(key(x.account,coin,p))?.pending)){
   // At most one alternative probe per market at a time, with a 60s retry
   // floor; existing selected-account checks retain their original cadence.
   const next=alternatives.find(x=>!x.cap&&(!caps.has(key(x.account,coin,p))||Date.now()-caps.get(key(x.account,coin,p)).at>=60000))
   if(next)request(next.account,coin,p)
  }
 }
 function label(a){return a.name==null?t('主账户'):(a.name||t('子账户'))+' · '+a.address.slice(0,6)+'…'+a.address.slice(-4)}
 function feedback(v,text='',error=false){v.feedback.textContent=text;v.feedback.hidden=!text;v.feedback.classList.toggle('error',error)}
 function paint(v,fetch,interactive=false){
  const {coin,root,account,amount,sell,buy,limit,settings,position,reduce,add,close,frac,mode,leverage,margin}=v
  root.hidden=!wallet||preview()||!marketSupported(coin)
  if(root.hidden)return
  fetch=fetch&&(interactive||capacityEligible(v.index,root))
  const list=accounts(),working=running||busy();let a=selected(coin),cap=a&&capFor(a,coin,pref(coin))
  const chosen=chooseAccount(coin,list,a,pref(coin),cap,fetch,working)
  if(chosen){a=chosen;cap=capFor(a,coin,pref(coin))}
  if(triggers.get(coin)?.account&&triggers.get(coin).account!==a?.address)triggers.delete(coin)
  const rawCap=cap,d=draft(coin),isLimit=d.mode==='limit'
  if(isLimit&&d.price===''&&!d.edited&&rawCap){const initial=referenceLimitPrice(rawCap);if(initial){updateDraft(coin,{price:initial});d.price=initial}}
  cap=orderModeCapacity(rawCap,d.mode,d.price)
  const p=pref(coin,cap)
  v.marketMode.setAttribute('aria-pressed',String(!isLimit));v.limitMode.setAttribute('aria-pressed',String(isLimit))
  v.marketMode.disabled=v.limitMode.disabled=working||!a
  v.limitRow.hidden=!isLimit
  v.limitInput.disabled=working||!a
  v.usePrice.disabled=working||!referenceLimitPrice(rawCap)
  if(document.activeElement!==v.limitInput&&v.limitInput.value!==d.price)v.limitInput.value=d.price
  root.dataset.orderMode=d.mode
  if(a&&!p.account&&!autoAccounts.has(coin)&&list.every(x=>x.positionAt&&!x.positionError)&&(canOpen(cap)||list.some(x=>x.positions.some(pos=>pos.coin===coin))))autoAccounts.set(coin,a.address)
  const opts=JSON.stringify(list.map(a=>[a.address,label(a)]))
  if(account.dataset.opts!==opts){account.replaceChildren(...list.map(a=>new Option(label(a),a.address)));account.dataset.opts=opts}
  account.value=a?.address??'';account.disabled=working||!a
  const max=cap?Math.max(...cap.max):0,min=cap?.minimum??MIN_NOTIONAL
  const presets=p.presets.map(n=>n<=min?'min':String(n))
  v.unit.value=p.unit;const unit=p.unit,converted=p.amount===null||!cap&&unit!=='notional'?'':unit==='margin'&&cap?p.amount/cap.leverage:unit==='size'&&cap?p.amount/(cap.quantityPrice??cap.mark):p.amount
  if(document.activeElement!==amount)amount.value=converted===''?'':String(Number(Number(converted).toPrecision(9)))
  amount.dataset.notional=p.amount===null?'':String(p.amount);amount.title=cap?t('可交易上限')+' · '+t('多')+' '+money(cap.max[0])+' / '+t('空')+' '+money(cap.max[1]):t('无法确认可交易金额');amount.disabled=working||!a||!cap&&unit!=='notional'
  v.unit.disabled=working||!cap;amount.setAttribute('aria-label',t(unit==='size'?'数量':unit==='margin'?'保证金':'名义价值'))
  v.percent.value=p.percentSide?'max-'+p.percentSide:p.percent?String(p.percent):''
  v.percent.disabled=working||!cap
  const chipKey=JSON.stringify([presets,cap?min:null])
  if(v.chips.dataset.key!==chipKey){
   v.chips.replaceChildren(...[...new Set(presets)].map(value=>{
    const isMin=value==='min',n=isMin?min:Number(value)
    const b=button('quick-preset',isMin?(cap?money(n):'—'):'$'+qty(n),()=>{feedback(v);save(coin,{amount:n,amountMode:isMin?'min':'fixed',unit:'notional'});paintAll(false)})
    b.dataset.amount=String(n);b.dataset.mode=isMin?'min':'fixed';if(isMin)b.title=t('最低金额')
    return b
   }));v.chips.dataset.key=chipKey
  }
  for(const b of v.chips.children){const n=Number(b.dataset.amount);b.disabled=working||!cap||n<min||n>max;b.setAttribute('aria-pressed',String(n===p.amount))}
  const raw=price(coin),reference=Number.isFinite(raw)&&raw>0?raw:cap?.mark
  const text=(el,value)=>{if(el.textContent!==value)el.textContent=value}
  const pos=a?.positions.find(x=>x.coin===coin)
  const action=side=>{if(!pos)return t(side==='long'?'买入 / 做多':'卖出 / 做空');if(pos.side===side)return t('加仓')+' · '+t(side==='long'?'多':'空');const q=cap&&p.amount!==null?p.amount/(cap.quantityPrice??cap.mark):0;return t(q>Math.abs(pos.size)?'预计反向开仓':q===Math.abs(pos.size)?'平仓':'减仓')}
  text(sell.firstChild,action('short'));text(buy.firstChild,action('long'))
  text(sell.lastChild,qty(isLimit?cap?.quantityPrice:reference));text(buy.lastChild,qty(isLimit?cap?.quantityPrice:reference))
  sell.disabled=working||!cap||p.amount===null||p.amount<min||p.amount>cap.max[1];buy.disabled=working||!cap||p.amount===null||p.amount<min||p.amount>cap.max[0]
  const pending=a&&caps.get(key(a,coin,p))?.pending
  limit.textContent=cap?t('最低金额')+' '+money(min)+' · '+t('可交易上限')+' · '+t('多')+' '+money(cap.max[0])+' / '+t('空')+' '+money(cap.max[1])+' · '+cap.leverage+'x'+(perpDexOf(coin)?' · '+cap.collateral:''):pending?t('正在检查余额…'):t('无法确认可交易金额')
  limit.title=limit.textContent+' · '+(isLimit?'GTC · '+t('限价单'):t('最大滑点')+' '+qty(p.slippage*100)+'% · IOC · '+t('参考价（非成交报价）'))
  const reason=side=>working?t('正在处理…'):isLimit&&rawCap&&!cap?t('请输入有效限价（符合价格精度）'):!cap?t('无法确认可交易金额'):p.amount>cap.max[side]?t('金额超过可交易上限')+' '+money(cap.max[side]):p.amount<min?t('按当前价格及数量精度，最低下单金额')+' '+money(min):t(isLimit?'限价单':'参考价（非成交报价）')
  sell.title=reason(1);buy.title=reason(0)
  const zero=!!cap&&max<min,alternative=zero&&a?alternativeAccounts(list,a,coin,p).map(x=>({...x,cap:orderModeCapacity(x.cap,d.mode,d.price)})).find(x=>canOpen(x.cap)):null
  const validation=isLimit&&rawCap&&!cap?t('请输入有效限价（符合价格精度）'):zero?t('当前账户在此市场的余额不足')+' · '+label(a)+' · '+(perpDexOf(coin)||'Hyperliquid')+' · '+t('可交易上限')+' '+money(max):cap&&p.amount===null?t('余额不足，无法达到最低下单金额'):cap&&p.amount<min?t('按当前价格及数量精度，最低下单金额')+' '+money(min):cap&&p.amount>max?t('金额超过可交易上限')+' '+money(max):''
  text(v.validation,validation);v.validation.hidden=!validation||working
  v.switchAccount.hidden=!alternative||working
  if(alternative){text(v.switchAccount,t('切换账户')+' · '+label(alternative.account)+' · '+money(Math.max(...alternative.cap.max)));v.switchAccount.dataset.account=alternative.account.address}
  else delete v.switchAccount.dataset.account
  leverage.disabled=working||!cap||!Number.isSafeInteger(cap.maxLeverage)
  text(leverage,cap?t(cap.leverageType==='cross'?'全仓':'逐仓')+' '+cap.leverage+'x ▾':t('杠杆')+' —')
  leverage.title=t('调整杠杆')
  const estimate=cap?estimatedMargin(p.amount,cap.leverage):null
  text(margin,cap?t('可用余额')+' '+money(Math.min(...cap.available))+' '+cap.collateral+' · '+t('预计初始保证金（不含费用）')+' '+(estimate===null?'—':money(estimate)+' '+cap.collateral):'')
  margin.title=margin.textContent
  settings.disabled=working||isLimit;mode.disabled=working||isLimit;v.triggerLine.disabled=working||isLimit
  const ts=triggers.get(coin)??{};text(v.triggerLine,t('下单附带止盈止损')+' · '+(ts.tp||ts.sl?'TP '+(ts.tp??'—')+' / SL '+(ts.sl??'—'):t('未设置')));v.triggerLine.hidden=isLimit;v.triggerLine.dataset.configured=String(!!(ts.tp||ts.sl));v.details.title=t('更多')+' · '+v.triggerLine.textContent
  mode.hidden=false;mode.textContent=t(isLimit?'确认交易':armed?'一键交易已开启':'确认交易');mode.title=isLimit?t('限价单不附带止盈止损'):' ';mode.setAttribute('aria-pressed',String(!isLimit&&armed));
  position.hidden=!pos
  if(pos){
   v.posText.textContent=(pos.side==='long'?t('多'):t('空'))+' '+qty(Math.abs(pos.size))
   v.posText.dataset.side=pos.side
   add.disabled=pos.side==='long'?buy.disabled:sell.disabled
   reduce.disabled=close.disabled=v.manage.disabled=working;reduce.title=close.title=t('市价单')
   frac.disabled=working
  }
  if(fetch&&a&&!working)request(a,coin,pref(coin),false,interactive?'capacity':capacityPriority(v.index,root))
 }
 function paintAll(fetch=true){load();if(preview())armed=false;const ordered=[...views.values()];if(fetch)ordered.sort((a,b)=>Number(!!capacityPriority(b.index,b.root))-Number(!!capacityPriority(a.index,a.root)));for(const v of ordered)paint(v,fetch)}
 function attachedDialog(v){
  load();const owner=wallet,coin=v.coin,a=selected(coin),current=triggers.get(coin)??{}
  const d=el('dialog','hub-ask quick-settings'),f=el('form');f.method='dialog'
  f.append(modalHeading(d,el('h3',null,t('下单附带止盈止损')+' · '+coin),t('关闭弹窗')),el('p','hub-note',t('只适用于下一次开仓订单，不是现有仓位保护。')))
  const field=(kind,key)=>{const l=el('label',null,t(key)),i=el('input');i.type='number';i.inputMode='decimal';i.min='0';i.step='any';i.value=current[kind]??'';l.append(i);f.append(l);return i}
  const tp=field('tp','止盈触发价'),sl=field('sl','止损触发价'),actions=el('div','hub-actions'),ok=button('primary',t('确认'),()=>{}),cancel=button('',t('取消'),()=>d.close())
  ok.type='submit';actions.append(cancel,ok);f.append(actions);d.append(f);document.body.append(d)
  f.onsubmit=e=>{e.preventDefault();if(wallet!==owner||selected(coin)?.address!==a?.address||preview())return d.close();if([tp,sl].some(i=>i.value!==''&&!(Number(i.value)>0)))return;triggers.set(coin,{account:a?.address,tp:tp.value?Number(tp.value):null,sl:sl.value?Number(sl.value):null});d.close();paintAll(false)}
  d.onclose=()=>d.remove();installModalPolicy(d);d.showModal()
 }
 function settingsDialog(v){
  load();const owner=wallet,coin=v.coin,a=selected(coin),cap=a&&capFor(a,coin,pref(coin)),p=pref(coin,cap)
  const d=el('dialog','hub-ask quick-settings'),f=el('form');f.method='dialog'
  const field=(label,value,min,max,step='any')=>{const l=el('label',null,label),i=el('input');i.type='number';i.value=value;i.min=String(min);if(max!==undefined)i.max=String(max);i.step=step;l.append(i);f.append(l);return i}
  f.append(el('h3',null,t('极速交易设置')+' · '+coin))
  const amount=field(t(perpDexOf(coin)?'名义价值':'金额 (USDC 名义价值)'),p.amount??'',cap?.minimum??MIN_NOTIONAL,cap?Math.max(...cap.max):undefined)
  const shownPresets=p.presets.map(n=>cap&&n<=cap.minimum?cap.minimum:n)
  const presets=shownPresets.map((n,i)=>field(t('快捷金额')+' '+(i+1)+(cap&&p.presets[i]<=cap.minimum?' · '+t('最低金额'):''),n,MIN_NOTIONAL,1e9))
  const slip=field(t('最大滑点 %'),p.slippage*100,.1,10,.1);const slipChoices=el('div','quick-slip-choices');for(const n of [.1,.5,1,2])slipChoices.append(button('',n+'%',()=>{slip.value=String(n)}));f.append(slipChoices)
  const current=triggers.get(coin)??{},tp=field(t('止盈触发价'),current.tp??'',0),sl=field(t('止损触发价'),current.sl??'',0)
  const l=el('label','quick-arm'),checkbox=el('input');checkbox.type='checkbox';checkbox.checked=armed;l.append(checkbox,t('一键交易（跳过确认）'))
  f.append(l,el('p','hub-warn',t('开启后，本标签页内已授权的交易可直接发送真实订单；余额仍会重新检查。')))
  const actions=el('div','hub-actions'),ok=button('primary',t('确认'),()=>{}),cancel=button('',t('取消'),()=>d.close());ok.type='submit';ok.value='ok';actions.append(cancel,ok);f.append(actions);const head=f.querySelector('h3');const bar=el('div','modal-head');head.replaceWith(bar);bar.append(head,modalCloseButton(d,t('关闭弹窗')));d.append(f);document.body.append(d)
  let confirming=false
  f.onsubmit=async e=>{
   e.preventDefault();if(confirming)return
   if(!wallet||wallet!==owner||preview())return d.close()
   const n=Number(amount.value),ps=presets.map((i,j)=>Number(i.value)===shownPresets[j]?p.presets[j]:Number(i.value)),s=Number(slip.value)/100
   if(!validNumber(n,0,1e9)||!ps.every(n=>validNumber(n,10,1e9))||!validNumber(s,.001,.1))return
   if(checkbox.checked&&!armed){confirming=true;let accepted=false;try{accepted=await askModal(t('确认开启一键交易？点击买卖按钮将直接提交真实订单。'),{title:t('确认开启一键交易？'),confirm:t('确认'),cancel:t('取消'),close:t('关闭弹窗'),outside:false})}finally{confirming=false}if(!accepted)return}
   if(!d.open||wallet!==owner||master()!==owner||preview()||selected(coin)?.address!==a?.address)return
   save(coin,{amount:n,amountMode:p.minimumMode&&n===p.amount?'min':'fixed',presets:ps,slippage:s});triggers.set(coin,{account:a?.address,tp:tp.value?Number(tp.value):null,sl:sl.value?Number(sl.value):null})
   armed=checkbox.checked;feedback(v);d.close();paintAll()
  }
  d.onclose=()=>d.remove();installModalPolicy(d);d.showModal()
 }
 async function submit(v,kind,side,fraction){
  load();if(running||busy()||!wallet||preview()||!marketSupported(v.coin))return
  const coin=v.coin,a=accounts().find(x=>x.address===v.account.value),d=draft(coin),isLimit=kind==='open'&&d.mode==='limit',base=pref(coin),rawCap=a&&capFor(a,coin,base),cap=orderModeCapacity(rawCap,isLimit?'limit':'market',d.price),p={...pref(coin,cap),amount:v.amount.dataset.notional===''?null:Number(v.amount.dataset.notional)},pos=a?.positions.find(x=>x.coin===coin)
  if(!a)return
  if(kind==='open'){
   if(isLimit&&rawCap&&!cap){feedback(v,t('请输入有效限价（符合价格精度）'),true);return}
   if(!cap||p.amount>cap.max[side==='long'?0:1]){const msg=t(cap?'金额超过可交易上限':'无法确认可交易金额');feedback(v,msg,true);notify(msg,true);request(a,coin,p,true,'capacity');return}
   if(p.amount===null||p.amount<cap.minimum){feedback(v,t('余额不足，无法达到最低下单金额'),true);return}
  }else if(!pos)return
  save(coin,{account:a.address});receipts.delete(coin);running=true;feedback(v,t('正在处理…'));activate(v.index);paintAll(false)
  try{
   const ts=triggers.get(coin)??{}
   const result=await execute(kind,kind==='open'?{account:a,coin,side,notional:p.amount,minimumMode:!isLimit&&p.minimumMode,slippage:p.slippage,...(isLimit?{orderMode:'limit',limitPrice:cap.quantityPrice,tp:null,sl:null}:{tp:ts.tp??null,sl:ts.sl??null})}:{...pos,slippage:p.slippage},{quick:true,oneClick:!isLimit&&armed,fraction,onNotice:(msg,error)=>{receipts.set(coin,{msg,error});feedback(v,msg,error)}})
   if(result&&kind==='open'&&!isLimit)triggers.delete(coin);if(!result&&!receipts.has(coin))feedback(v)
  }finally{running=false;const receipt=receipts.get(coin);if(receipt)feedback(v,receipt.msg,receipt.error);else feedback(v);if(wallet===a.address||accounts().some(x=>x.address===a.address))caps.delete(key(a,coin,p));paintAll()}
 }
 function mount(parent,coin,index,deferPaint=false){
  const root=el('div','quick-trade');root.addEventListener('pointerdown',e=>{e.stopPropagation();if(!root.hidden)activate(index)});
  const entry=el('div','quick-mobile-entry'),tradeEntry=button('quick-open-trade',t('交易')+' · '+coin,()=>openMobile()),dismiss=button('quick-mobile-close','×',()=>{closeMobile();tradeEntry.focus()});dismiss.setAttribute('aria-label',t('关闭弹窗'));dismiss.title=t('关闭弹窗');
  const closeMobile=()=>{root.classList.remove('mobile-trade-open');if(!document.querySelector('.quick-trade.mobile-trade-open'))document.body.classList.remove('mobile-trade-sheet-open')};
  const openMobile=()=>{activate(index);document.querySelectorAll('.quick-trade.mobile-trade-open').forEach(x=>x.classList.remove('mobile-trade-open'));root.classList.add('mobile-trade-open');document.body.classList.add('mobile-trade-sheet-open');dismiss.focus();paintAll()};
  entry.append(tradeEntry,dismiss);root.append(entry);root.addEventListener('keydown',e=>{if(e.key==='Escape'&&root.classList.contains('mobile-trade-open')){e.preventDefault();closeMobile();tradeEntry.focus()}});
  root.addEventListener('click',e=>e.stopPropagation());
  const line=el('div','quick-trade-line'),account=el('select','quick-account'),amount=el('input','quick-amount');amount.type='number';amount.inputMode='decimal';amount.min='0';amount.step='any';amount.placeholder='—'
  account.setAttribute('aria-label',t('账户'));amount.setAttribute('aria-label',t(perpDexOf(coin)?'名义价值':'金额 (USDC 名义价值)'))
  const msg=el('div','quick-feedback');msg.setAttribute('role','status');msg.hidden=true
  const validation=el('div','quick-capacity-warning error');validation.setAttribute('role','status');validation.hidden=true
  const switchAccount=button('quick-switch-account','',()=>{const next=accounts().find(x=>same(x.address,switchAccount.dataset.account));if(!next||running||busy())return;account.value=next.address;account.onchange()});switchAccount.hidden=true
  const v={root,coin,index,account,amount,feedback:msg,validation,switchAccount}
  const makeSide=(side,cls)=>{const b=button(cls,'',()=>void submit(v,'open',side));b.append(el('b'),el('small'));b.title=t('参考价（非成交报价）');return b}
  const sell=makeSide('short','quick-sell'),buy=makeSide('long','quick-buy'),settings=button('quick-settings-button','⚙',()=>settingsDialog(v))
  setActionIcon(settings,'settings');settings.title=t('极速交易设置');settings.setAttribute('aria-label',settings.title)
  const unit=el('select','quick-unit');for(const [value,label] of [['notional','名义价值'],['margin','保证金'],['size','数量']])unit.add(new Option(t(label),value));unit.setAttribute('aria-label',t('金额单位'))
  const percent=el('select','quick-percent');percent.add(new Option(t('比例'),''))
  for(const n of [10,25,50,75,100])percent.add(new Option(n+'%',String(n)));percent.add(new Option(t('最大金额')+' · '+t('多'),'max-long'));percent.add(new Option(t('最大金额')+' · '+t('空'),'max-short'));percent.title=t('按多空共同可交易上限计算')
  const details=button('quick-desktop-details','',()=>{
   const expanded=root.classList.toggle('desktop-trade-expanded')
   details.setAttribute('aria-expanded',String(expanded))
   detailWide.textContent=t('更多')+(expanded?' ▴':' ▾')
   detailNarrow.textContent=t('交易')+' · '+coin+(expanded?' ▴':' ▾')
  })
  const detailWide=el('span','quick-detail-wide',t('更多')+' ▾'),detailNarrow=el('span','quick-detail-narrow',t('交易')+' · '+coin+' ▾')
  details.append(detailWide,detailNarrow);details.setAttribute('aria-expanded','false');details.title=t('更多')
  line.append(sell,amount,buy,settings,details)
  const chips=el('div','quick-presets');const sub=el('div','quick-trade-sub'),limit=el('span','quick-capacity'),mode=button('quick-mode',t('确认交易'),async()=>{if(armed){armed=false;paintAll(false)}else{const owner=master();if(owner&&await askModal(t('确认开启一键交易？点击买卖按钮将直接提交真实订单。'),{title:t('确认开启一键交易？'),confirm:t('确认'),cancel:t('取消'),close:t('关闭弹窗'),outside:false})&&master()===owner&&wallet===owner&&!preview()){armed=true;paintAll(false)}}})
  const leverage=button('quick-leverage',t('杠杆')+' —',()=>{
   const a=accounts().find(x=>x.address===account.value),p=pref(coin)
   if(a)void editLeverage(a.address,coin,p.slippage,amount.dataset.notional===''?null:Number(amount.dataset.notional))
  }),margin=el('span','quick-margin')
  const modeRow=el('div','quick-order-modes');modeRow.setAttribute('role','group');modeRow.setAttribute('aria-label',t('订单类型'))
  const switchMode=next=>{load();if(!wallet||preview()||running||busy())return;updateDraft(coin,{mode:next});feedback(v);if(next==='limit'&&details.offsetParent&&!root.classList.contains('desktop-trade-expanded'))details.click();paintAll(false)}
  const marketMode=button('quick-order-mode',t('市价单'),()=>switchMode('market')),limitMode=button('quick-order-mode',t('限价单'),()=>switchMode('limit'))
  modeRow.append(marketMode,limitMode)
  const limitRow=el('div','quick-limit-row'),limitInput=el('input','quick-limit-price');limitInput.type='number';limitInput.inputMode='decimal';limitInput.min='0';limitInput.step='any';limitInput.placeholder='—';limitInput.setAttribute('aria-label',t('限价'))
  const usePrice=button('quick-use-price',t('标记价格'),()=>{const a=selected(coin),cap=a&&capFor(a,coin,pref(coin)),px=referenceLimitPrice(cap);if(px){updateDraft(coin,{price:px,edited:true});feedback(v);paintAll(false)}})
  limitRow.append(el('span','quick-limit-label',t('限价')),limitInput,usePrice,el('small','quick-limit-tif','GTC'))
  usePrice.title=t('标记价格')
  limitRow.title=t('未成交部分保留在订单簿，直至成交或撤单。限价单可立即成交。')
  limitRow.hidden=true
  limitInput.oninput=()=>{updateDraft(coin,{price:limitInput.value,edited:true});feedback(v);paintAll(false)}
  limitInput.onblur=()=>paintAll(false)
  sub.append(account,leverage,unit,percent,mode);const position=el('div','quick-position'),posText=el('span','quick-position-text'),frac=el('select','quick-reduce-fraction')
  for(const n of [25,50,75,100])frac.add(new Option(n+'%',String(n)));frac.value='50';frac.setAttribute('aria-label',t('平仓比例'))
  const add=button('quick-add',t('加仓'),()=>{const a=accounts().find(x=>x.address===account.value),pos=a?.positions.find(x=>x.coin===coin);if(pos)void submit(v,'open',pos.side)})
  const reduce=button('quick-reduce',t('减仓'),()=>void submit(v,'close',null,Number(frac.value)/100))
  const close=button('quick-close',t('平仓'),()=>void submit(v,'close',null,1))
  const manage=button('quick-manage',t('止盈止损'),async()=>{load();if(running||busy()||!wallet||preview())return;const a=accounts().find(x=>same(x.address,account.value)),pos=a?.positions.find(x=>x.coin===coin);if(!pos)return;const owner=wallet;receipts.delete(coin);running=true;feedback(v,t('正在处理…'));activate(v.index);paintAll(false);try{await managePosition?.(pos,(msg,error)=>{if(master()===owner){receipts.set(coin,{msg,error});feedback(v,msg,error)}})}finally{running=false;const receipt=master()===owner?receipts.get(coin):null;for(const view of views.values())if(view.coin===coin)feedback(view,receipt?.msg,receipt?.error);paintAll(false)}});position.append(posText,add,frac,reduce,close,manage);const info=el('div','quick-trade-info');info.append(limit,margin);const triggerLine=button('quick-trigger-line','',()=>attachedDialog(v));const orderBar=el('div','quick-order-bar');orderBar.append(modeRow,limitRow);root.append(orderBar,line,chips,sub,triggerLine,info,position,validation,switchAccount,msg)
  Object.assign(v,{sell,buy,settings,limit,chips,mode,position,posText,frac,add,reduce,close,manage,leverage,margin,unit,percent,triggerLine,details,marketMode,limitMode,limitRow,limitInput,usePrice})
  account.onchange=()=>{for(const view of views.values())if(view.coin===coin)feedback(view);triggers.delete(coin);receipts.delete(coin);save(coin,{account:account.value});paintAll()}
  amount.oninput=()=>{const a=selected(coin),cap=orderModeCapacity(a&&capFor(a,coin,pref(coin)),draft(coin).mode,draft(coin).price),raw=amount.value===''?0:Number(amount.value),n=unit.value==='margin'?raw*(cap?.leverage??0):unit.value==='size'?raw*(cap?.quantityPrice??cap?.mark??0):raw
   if(Number.isFinite(n)&&n>=0&&n<=1e9){save(coin,{amount:n,amountMode:'fixed'});feedback(v);paintAll(false)}else{save(coin,{amount:0,amountMode:'fixed'});paintAll(false)}}
  amount.onblur=()=>paintAll(false)
  unit.onchange=()=>{save(coin,{unit:unit.value});paintAll(false)}
  percent.onchange=()=>{const value=percent.value,n=value.startsWith('max-')?100:Number(value);if(n>0){save(coin,{amountMode:'percent',percent:n,percentSide:value.startsWith('max-')?value.slice(4):null});feedback(v);paintAll(false)}}
  root.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&!root.hidden){load();paint(v,true,true)}});root.addEventListener('focusin',()=>{if(!root.hidden){load();paint(v,true,true)}});parent.append(root);views.set(index,v);const receipt=receipts.get(coin);if(receipt)feedback(v,receipt.msg,receipt.error);if(!deferPaint)paintAll()
 }
 return {mount,unmount(index){views.delete(index)},closeMobile(){for(const v of views.values())v.root.classList.remove('mobile-trade-open');document.body.classList.remove('mobile-trade-sheet-open')},context(coin){load();const a=selected(coin),cap=a&&capFor(a,coin,pref(coin));return {...pref(coin,cap),account:a?.address,tp:triggers.get(coin)?.tp??null,sl:triggers.get(coin)?.sl??null}},selectAccount(coin,account){load();if(!wallet||!accounts().some(a=>a.address===account))return;if(selected(coin)?.address!==account){triggers.delete(coin);receipts.delete(coin);for(const v of views.values())if(v.coin===coin)feedback(v)}save(coin,{account});paintAll()},setContext(coin,patch){load();if(!wallet)return;const {tp,sl,...rest}=patch;save(coin,rest);if(tp!==undefined||sl!==undefined)triggers.set(coin,{account:selected(coin)?.address,tp:tp??null,sl:sl??null});paintAll(false)},invalidateCapacity(account,coin){for(const k of caps.keys()){const [,a,c]=JSON.parse(k);if(same(a,account)&&c===coin)caps.delete(k)}paintAll()},clear(){views.clear();document.body.classList.remove('mobile-trade-sheet-open')},refresh:paintAll,updatePrice(){paintAll(false)},reset(){armed=false;caps.clear();orderDrafts.clear();paintAll()}}
}
