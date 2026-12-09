import {positionPnlSnapshot} from './trade-pnl-share.mjs'
import {setShareControl} from './ui-action-icons.mjs'
import {accountDisplaySnapshot,accountDisplayMoney,positionOverviewMetrics,summarizePositionMetrics,positionProtection} from './hl-account.mjs'
import {completePositions} from './leader-chart.mjs'
export function leaderAccountSnapshot(feed){
 const accounts=feed.accounts(),status=feed.status(),positions=feed.positions(),complete=completePositions(status)
 const display=accountDisplaySnapshot(accounts,status),metrics=summarizePositionMetrics(accounts,complete)
 const gross=metrics.long===null||metrics.short===null?null:metrics.long+metrics.short
 const equity=display.equity?.value
 return {...display,complete,positions,gross,long:metrics.long,short:metrics.short,net:metrics.net,margin:metrics.margin,leverage:complete&&gross!==null&&equity>0?gross/equity:null,netRatio:complete&&metrics.net!==null&&equity>0?metrics.net/equity*100:null,positionAt:complete?Math.min(...accounts.map(a=>a.positionAt)):null}
}
export function leaderFillAction(f){
 if(f.dir==='Open Long'||f.dir==='Open Short')return f.startPosition===0?(f.dir==='Open Long'?'openLong':'openShort'):Number.isFinite(f.startPosition)&&Math.sign(f.startPosition)===(f.dir==='Open Long'?1:-1)?'add':f.dir
 if(f.dir==='Close Long'||f.dir==='Close Short'){
  if(!Number.isFinite(f.startPosition)||!Number.isFinite(f.size)||Math.sign(f.startPosition)!==(f.dir==='Close Long'?1:-1))return f.dir
  const delta=Math.abs(f.startPosition)-f.size,tolerance=Math.max(1e-12,Math.abs(f.startPosition)*1e-10)
  return Math.abs(delta)<=tolerance?'close':delta>0?'reduce':f.dir
 }
 return f.dir|| (f.side==='B'?'buy':'sell')
}
const actionLabels={'Open Long':['开多','Open long'],'Open Short':['开空','Open short'],'Close Long':['平多','Close long'],'Close Short':['平空','Close short'],openLong:['新开多仓','Open long'],openShort:['新开空仓','Open short'],add:['加仓','Increase position'],close:['平仓','Close position'],reduce:['减仓','Reduce position'],buy:['买入','Buy'],sell:['卖出','Sell']}
const el=(tag,text='',className='')=>{const n=document.createElement(tag);if(text)n.textContent=text;if(className)n.className=className;return n}
const money=(x,signed=false)=>accountDisplayMoney(x,{signed,full:true})
const num=x=>Number.isFinite(x)?x.toLocaleString(undefined,{maximumFractionDigits:8}):'—'
const pct=x=>Number.isFinite(x)?x.toFixed(1)+'%':'—'
const stamp=x=>x?new Date(x).toLocaleString():'—'
export function mountLeaderAccountPanel({host,feed,fills,address,t,market,onMarket,onOwner,onOpen,ownConnected,onShare}){
 let owner='leader',tab='positions',page=1,key='',scheduled=0
 const button=(text,fn)=>{const b=el('button',text);b.type='button';b.onclick=fn;return b}
 const panel=el('section','','leader-account-panel'),switcher=el('div','','leader-account-switch')
 const leader=button(t('领头钱包','Leader wallet'),()=>setOwner('leader')),mine=button(t('我的钱包','My wallet'),()=>setOwner('mine'))
 switcher.append(leader,mine);host.querySelector("#mobile-sidebar-head").after(switcher,panel)
 const ownEmpty=el('p',t('连接自己的钱包后查看账户资产和持仓。','Connect your wallet to view your assets and positions.'),'leader-account-status');switcher.after(ownEmpty)
 const identity=el('div','','leader-account-identity');identity.append(el('b',address.slice(0,6)+'…'+address.slice(-4)),el('small',t('只读研究','Read-only research')));identity.firstChild.title=address
 const summary=el('div','','wallet-watch-grid leader-account-grid'),timing=el('small','','leader-account-status'),bar=el('div','','leader-exposure-bar'),long=el('span');bar.append(long)
 const direction=el('div','','leader-exposure-label'),tabs=el('div','','leader-account-tabs'),body=el('div','','leader-account-body'),status=el('p','','leader-account-status')
 const controls=Object.fromEntries([['positions',t('持仓','Positions')],['orders',t('挂单','Orders')],['fills',t('交易记录','Trades')]].map(([id,label])=>[id,button(label,()=>{tab=id;page=1;key='';update()})]))
 tabs.append(...Object.values(controls));panel.append(identity,summary,timing,direction,bar,tabs,status,body)
 const compact=button(t('领头钱包 · 同步中','Leader wallet · syncing'),()=>{setOwner('leader');onOpen()});let touchY=null;compact.addEventListener('touchstart',e=>{touchY=e.touches[0]?.clientY??null},{passive:true});compact.addEventListener('touchend',e=>{if(touchY!==null&&touchY-(e.changedTouches[0]?.clientY??touchY)>24){setOwner('leader');onOpen()}touchY=null},{passive:true});compact.id='leader-account-mobile';compact.className='leader-account-mobile';compact.setAttribute('aria-controls','watch-sidebar');compact.setAttribute('aria-expanded','false')
 const setOwner=next=>{owner=next;onOwner(owner);key='';update()}
 const update=()=>{
  const current=market(),sig=JSON.stringify([owner,tab,page,feed.version,fills.version,current,ownConnected()])
  if(sig===key)return;key=sig
  const s=leaderAccountSnapshot(feed),accounts=feed.accounts(),orderReady=s.complete&&accounts.every(a=>a.ordersAt&&!a.ordersError&&!a.ordersIncomplete?.length)
  const orders=feed.orders(),fs=fills.status(),coverage=fills.coverage()
  const fillReady=fs.accounts>0&&!fs.discoveryPending&&!fs.catalogError&&!fs.errors&&coverage.length===fs.accounts&&coverage.every(c=>c.complete&&!c.loading&&!c.partial)
  leader.setAttribute('aria-pressed',String(owner==='leader'));mine.setAttribute('aria-pressed',String(owner==='mine'))
  panel.hidden=owner!=='leader';ownEmpty.hidden=owner!=='mine'||ownConnected()
  compact.textContent=t('领头钱包','Leader wallet')+' · '+(s.complete?s.positions.length+' '+t('持仓','positions'):t('同步中','Syncing'))+' · '+t('权益','Equity')+' '+accountDisplayMoney(s.equity?.value)+' ▴'
  if(owner!=='leader')return
  const fields=[[t('钱包总权益','Wallet equity'),money(s.equity?.value)],[t('未实现盈亏','Unrealized PnL'),money(s.pnl,true)],[t('USDC 可用余额','Available USDC'),money(s.balances.available)],[t('USDC 总余额','Total USDC'),money(s.balances.total)],[t('总持仓名义价值','Gross notional'),money(s.gross)],[t('已用保证金','Margin used'),money(s.margin)],[t('实际账户杠杆','Gross / equity'),Number.isFinite(s.leverage)?s.leverage.toFixed(2)+'×':'—'],[t('净方向敞口','Net notional'),money(s.net,true)],[t('净方向敞口 / 权益','Net / equity'),pct(s.netRatio)]]
  summary.replaceChildren(...fields.map(([label,value],i)=>{const cell=el('div'),v=el('strong',value);if(i===1)v.dataset.direction=s.pnl>0?'profit':s.pnl<0?'loss':'flat';cell.append(el('small',label),v);return cell}))
  timing.textContent=t('持仓更新','Positions updated')+' '+stamp(s.positionAt)+' · '+t('权益快照','Equity snapshot')+' '+stamp(s.equity?.at)+' · '+t('余额更新','Balance updated')+' '+stamp(s.balances.at)
  const ratio=s.gross>0?s.long/s.gross*100:null
  direction.replaceChildren(el('span',t('多头','Long')+' '+pct(ratio)+' · '+money(s.long)),el('span',t('空头','Short')+' '+pct(ratio===null?null:100-ratio)+' · '+money(s.short)))
  bar.hidden=ratio===null;long.style.width=(ratio??0)+'%'
  controls.positions.textContent=t('持仓','Positions')+' ('+(s.complete?s.positions.length:'…')+')'
  controls.orders.textContent=t('挂单','Orders')+' ('+(orderReady?orders.length:'…')+')'
  controls.fills.textContent=t('交易记录','Trades')+' ('+fills.total()+')'
  for(const [id,b] of Object.entries(controls))b.setAttribute('aria-pressed',String(id===tab))
  const row=(coin,detail,amount,extra=[],account=null,when=null)=>{const d=el('div','','leader-account-row watchRow');d.classList.toggle('selected-watch',coin===current);const b=button(coin,()=>onMarket(coin,when));b.className='watch-symbol leader-account-market';b.setAttribute('aria-current',String(coin===current));const line=el('div','','leader-account-row-top');line.append(b,el('small',detail),el('strong',amount));d.append(line);line.onclick=e=>{if(!e.target.closest('button'))onMarket(coin,when)};if(account)d.append(el('small',account,'leader-account-status'));if(extra.length){const more=el('details'),sum=el('summary',t('详情','Details')),grid=el('div','','leader-account-row-details');for(const [k,v] of extra){const c=el('div');c.append(el('small',k),el('strong',v));grid.append(c)}more.append(sum,grid);d.append(more)}return d}
  // Preserve expanded rows and focus across live feed updates.
  const expanded=new Set([...body.querySelectorAll('details[open]')].map(d=>d.parentElement.dataset.key)),focused=document.activeElement?.closest('.leader-account-row')?.dataset.key
  let rows=[]
  if(tab==='positions'){
   status.textContent=s.complete?(s.positions.length?t('仓位占比按总名义持仓价值计算','Position share of gross notional'):t('当前无持仓','No open positions')):t('持仓同步中或部分账户读取失败，汇总待确认。','Positions syncing or incomplete; totals unconfirmed.')
   rows=[...s.positions].sort((a,b)=>(Math.abs(b.positionValue??0)-Math.abs(a.positionValue??0))).map(p=>{const m=positionOverviewMetrics(p),risk=positionProtection(accounts.find(a=>a.address===p.account),p),protection=kind=>risk[kind].length?risk[kind].map(o=>num(o.triggerPx)).join(' / '):risk.status==='ready'?t('未设置','Not set'):'—';const d=row(p.coin,t(p.side==='long'?'多':'空',p.side==='long'?'Long':'Short')+' · '+pct(s.gross>0&&m.value!==null?m.value/s.gross*100:null)+' · '+num(p.leverage?.value)+'×',money(p.unrealizedPnl,true),[[t('持仓价值','Notional'),money(m.value)],[t('持仓数量','Size'),num(m.size)],[t('开仓均价','Entry'),num(m.entry)],[t('标记价格','Mark'),num(m.mark)],[t('保证金','Margin'),money(m.margin)],['ROE',pct(m.roe)],[t('强平价','Liquidation'),num(m.liq)],[t('止盈','Take profit'),protection('tp')],[t('止损','Stop loss'),protection('sl')]],p.account.slice(0,6)+'…'+p.account.slice(-4));d.dataset.key=JSON.stringify([p.account,p.dex,p.coin]);d.querySelector('.leader-account-row-top>small').dataset.side=p.side;d.querySelector('strong').dataset.direction=p.unrealizedPnl>0?'profit':p.unrealizedPnl<0?'loss':'flat';const a=accounts.find(a=>a.address===p.account),snapshot=a?.positionAt&&!a.positionError&&!a.provisional?positionPnlSnapshot(p,{address:p.account,research:true,capturedAt:a.positionAt}):null;if(snapshot&&onShare){const share=button(t('分享','Share'),e=>{e.stopPropagation();onShare(snapshot)});setShareControl(share,t('分享','Share'),{compact:true});d.querySelector('.leader-account-row-top').append(share);d.classList.add('leader-share-row')}return d})
  }else if(tab==='orders'){
   status.textContent=orderReady?(orders.length?'':t('当前无挂单','No open orders')):t('挂单同步中或部分市场未确认。','Orders syncing or some markets unconfirmed.')
   rows=[...orders].sort((a,b)=>(b.time??0)-(a.time??0)).map(o=>{const d=row(o.coin,t(o.side==='B'?'买入':'卖出',o.side==='B'?'Buy':'Sell')+' · '+o.orderType,num(o.trigger?o.triggerPx:o.price),[[t('数量','Size'),num(o.size)],[t('限价','Limit price'),num(o.price)],[t('触发价格','Trigger price'),num(o.triggerPx)],[t('只减仓','Reduce only'),o.reduceOnly?t('是','Yes'):t('否','No')],[t('时间','Time'),stamp(o.time)]],o.account.slice(0,6)+'…'+o.account.slice(-4));d.dataset.key=o.account+':'+o.oid;return d})
  }else{
   const all=fills.all().sort((a,b)=>b.time-a.time||String(b.key).localeCompare(String(a.key)))
   status.textContent=(fillReady?t('已加载交易记录','Loaded trades'):t('历史同步中或交易所覆盖有限；以下为已加载记录。','History syncing or exchange coverage limited; loaded trades below.'))+' · '+all.length
   rows=all.slice(0,page*50).map(f=>{const a=actionLabels[leaderFillAction(f)],d=row(f.coin,(a?t(...a):f.dir)+' · '+num(f.size),num(f.price),[[t('成交时间','Fill time'),stamp(f.time)],[t('成交金额','Fill notional'),money(f.price*f.size)],[t('已实现盈亏','Realized PnL'),money(f.pnl,true)],[t('手续费','Fee'),num(f.fee)+' '+f.feeToken],[t('成交前仓位','Position before fill'),num(f.startPosition)]],stamp(f.time)+' · '+f.account.slice(0,6)+'…'+f.account.slice(-4),f.time);d.dataset.key=f.key;return d})
   if(all.length>page*50)rows.push(button(t('显示更多交易','Show more trades'),()=>{page++;key='';update()}))
  }
  body.replaceChildren(...rows)
  for(const d of body.querySelectorAll('details'))if(expanded.has(d.parentElement.dataset.key))d.open=true
  if(focused) [...body.querySelectorAll('.leader-account-row')].find(d=>d.dataset.key===focused)?.querySelector('button')?.focus({preventScroll:true})
 }
 return {compact,setOwner,update,get tab(){return tab},request(){if(!scheduled)scheduled=requestAnimationFrame(()=>{scheduled=0;update()})}}
}
