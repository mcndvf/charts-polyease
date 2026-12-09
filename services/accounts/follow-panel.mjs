// "My follows": followed research wallets with alert status, copy replication and a
// read-only comparison of the leader's current perp positions with the user's own.
// Public Hyperliquid info only; main venue; no order is placed from this panel.
import {positionResearchLink} from '../../public/wallet-research/position-layout.mjs'
import {t as localized} from '../../public/i18n/runtime.mjs'
const INFO='https://api.hyperliquid.xyz/info'
export function perpPositions(state){
 if(!Array.isArray(state?.assetPositions))return null
 return state.assetPositions.map(x=>x?.position).filter(p=>p&&typeof p.coin==='string'&&Number(p.szi)!==0).map(p=>({coin:p.coin,size:Number(p.szi),entry:Number(p.entryPx),upnl:Number(p.unrealizedPnl)}))
}
// One row per market held by the leader or by me (only markets the leader trades or
// recently held matter for following). relation: same | opposite | unfollowed | leaderClosed
export function followRows(leader,mine,recent=[]){
 const L=new Map(leader.map(p=>[p.coin,p])),M=new Map(mine.map(p=>[p.coin,p])),rows=[]
 for(const p of leader){const m=M.get(p.coin);rows.push({coin:p.coin,leader:p,mine:m??null,relation:!m?'unfollowed':Math.sign(m.size)===Math.sign(p.size)?'same':'opposite'})}
 for(const m of mine)if(!L.has(m.coin)&&recent.includes(m.coin))rows.push({coin:m.coin,leader:null,mine:m,relation:'leaderClosed'})
 return rows
}
async function info(body,fetcher){const r=await fetcher(INFO,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(8000)});if(!r.ok)throw Error('info_http_'+r.status);return r.json()}
export async function mountFollowPanel({root,wallets,me,zh,request,refresh,fetcher=fetch,previousBodies,selectedLeader,active=()=>true}){
 const t=(a,b)=>localized(a),el=(tag,text='',cls='')=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e}
 const money=v=>Number.isFinite(v)?(v<0?'-$':'+$')+Math.abs(v).toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2}):'—'
 const pct=v=>Number.isFinite(v)?(v>=0?'+':'')+v.toFixed(1)+'%':'—'
 root.replaceChildren()
 // Exchange-verified execution counts and only fully attributable completed cycles.
 try{const d=await request('follow-orders','GET');if(d.leaders?.length){const block=el('section','','follow-card'),title=el('h3',t('已核验跟单成交','Verified follow executions'));block.append(title)
 for(const l of d.leaders){const row=el('p'),link=el('a',l.leader.slice(0,10)+'…'+l.leader.slice(-6));link.href='/wallet-research/'+l.leader+'/';row.append(link,document.createTextNode(' · '+t('成交订单 ','Filled orders ')+l.filled_orders+' · '+t('核验中 ','Pending ')+l.pending+' · '+t('完整归因周期 ','Attributed cycles ')+l.cycles+' · '+t('已实现净盈亏 ','Realized net PnL ')+(l.realized==null?'—':money(l.realized))));block.append(row)}
 block.append(el('p',t('仅统计上线后带跟单标记且经交易所核验的成交；盈亏仅计入从空仓到平仓、全部成交均属于同一领头的完整周期，扣 USDC 成交费、不含资金费。混合仓位或外部成交不作收益归因。','Only exchange-verified tagged orders after rollout. PnL covers flat-to-flat cycles where every fill belongs to the same leader, net of USDC trading fees, excluding funding. Mixed or external fills are not attributed.'),'muted'));root.append(block)}}catch(error){if(previousBodies)throw error}
 let replication,mine=null,telegramLinked=false
 for(const path of ['/wallet-research/live/replication.json','/wallet-research/replication.json'])try{const r=await fetcher(path,{cache:'no-cache'});if(r.ok){replication=(await r.json())?.wallets??{};break}}catch{}
 if(previousBodies&&!replication)throw Error('replication_unavailable')
 try{telegramLinked=!!(await request('telegram','GET'))?.linked}catch(error){if(previousBodies)throw error}
 if(!active())return
 if(me&&(!previousBodies||selectedLeader))try{mine=perpPositions(await info({type:'clearinghouseState',user:me},fetcher));if(previousBodies&&!mine)throw Error('positions_unavailable')}catch(error){if(previousBodies)throw error}
 if(!active())return
 for(const w of wallets){
  const card=el('div','','follow-card'),head=el('div','','follow-head')
  const a=el('a',w.address.slice(0,10)+'…'+w.address.slice(-6));a.href='/wallet-research/'+w.address+'/';a.title=w.address
  card.dataset.followAddress=w.address
  const rep=replication?.[w.address],d30=rep?.evaluated>=5?rep.delays?.['30s']:null
  const chips=el('span','','follow-chips')
  chips.append(el('span',w.open_since!=null?t('Telegram 提醒 ✓','Telegram alerts ✓'):t('Telegram 提醒 关','Telegram alerts off'),'chip'+(w.open_since!=null?' on':'')))
  if(w.site_since!=null)chips.append(el('span',t('站内提醒 ✓','In-app alerts ✓'),'chip on'))
  if(w.weekly)chips.append(el('span',t('周报 ✓','Weekly ✓'),'chip on'))
  if(d30)chips.append(el('span',t('30秒跟单复现（近似） ','30s replication (approx.) ')+pct(d30.sum_pct)+' · n='+rep.evaluated,'chip'))
  head.append(a,chips)
  const actions=el('div','','follow-actions')
  const site=el('button',w.site_since!=null?t('关闭站内提醒','Turn off in-app alerts'):t('开启站内提醒','Turn on in-app alerts'));site.type='button';site.onclick=async()=>{site.disabled=true;try{await request('wallet-follows','POST',{address:w.address,follow:true,weekly:!!w.weekly,site:w.site_since==null});await refresh()}catch{site.disabled=false}}
  const toggle=el('button',w.open_since!=null?t('关闭 Telegram 提醒','Turn off Telegram alerts'):t('开启 Telegram 提醒','Turn on Telegram alerts'))
  toggle.type='button';toggle.disabled=!telegramLinked&&w.open_since==null;toggle.title=telegramLinked?'':t('请先在通知设置中绑定 Telegram','Link Telegram in notification settings first')
  toggle.onclick=async()=>{toggle.disabled=true;try{await request('wallet-follows','POST',{address:w.address,follow:true,weekly:!!w.weekly,openings:w.open_since==null});await refresh()}catch{toggle.disabled=false}}
  const remove=el('button',t('取消关注','Unfollow'));remove.type='button'
  remove.onclick=async()=>{remove.disabled=true;try{await request('wallet-follows','POST',{address:w.address,follow:false,weekly:false});await refresh()}catch{remove.disabled=false}}
  actions.append(site,toggle,remove)
  const body=el('div','','follow-body');card.append(head,body,actions);root.append(card)
  if(previousBodies&&selectedLeader!==w.address){
   // Reuse live comparison nodes at commit. Pulling the list must never
   // launch one HL request per followed wallet.
   if(!previousBodies.has(w.address))body.append(a.cloneNode(true))
   continue
  }
  body.textContent=t('正在读取持仓…','Loading positions…')
  const positions=(async()=>{
   try{
    const leader=perpPositions(await info({type:'clearinghouseState',user:w.address},fetcher))
    if(!leader)throw Error('leader_positions_unavailable')
    const rows=followRows(leader,mine??[],[])
    body.replaceChildren()
    if(!rows.length){body.append(el('p',t('领头当前无主场所永续持仓。开启提醒后，新开仓会第一时间通知你。','No main-venue perp positions right now. With alerts on you hear about the next opening.'),'muted'));return}
    const table=el('table','','follow-table'),hr=el('tr');for(const h of [t('市场','Market'),t('领头','Leader'),t('我','Me'),t('本人仓位浮盈（非跟单归因）','My position uPnL (not attributed to follow)'),''])hr.append(el('th',h));table.append(hr)
    const label={same:t('同向','Same side'),opposite:t('反向','Opposite'),unfollowed:t('未跟','Not following'),leaderClosed:t('领头已平仓','Leader closed')}
    for(const r of rows){
     const tr=el('tr','',r.relation),side=p=>p?(p.size>0?t('多 ','Long ')+Math.abs(p.size):t('空 ','Short ')+Math.abs(p.size)):'—'
     const go=el('a',r.relation==='leaderClosed'?t('同步平仓 →','Close with leader →'):t('图表跟单 →','Open chart →'))
     go.href=positionResearchLink(w.address,[r.coin])+(r.relation==='leaderClosed'?'&leader_closed='+encodeURIComponent(r.coin):'')
     for(const v of [r.coin,side(r.leader),side(r.mine)+' · '+label[r.relation],r.mine?money(r.mine.upnl):'—'])tr.append(el('td',v))
     const cell=el('td');cell.append(go);tr.append(cell);table.append(tr)
    }
    body.append(table)
    if(mine===null&&me)body.append(el('p',t('暂时无法读取你的持仓。','Your positions are unavailable right now.'),'muted'))
   }catch(error){if(previousBodies)throw error;body.textContent=t('暂时无法读取领头持仓，请稍后刷新。','Leader positions unavailable; refresh later.')}
  })()
  if(previousBodies)await positions
 }
 if(!wallets.length){const p=el('p',t('还没有关注的钱包。去钱包排行挑一个，开启开平仓提醒后就能第一时间跟上。','No followed wallets yet. Pick one in the wallet ranking and turn on position alerts.'),'muted');const go=el('a',t('打开钱包排行 →','Open wallet ranking →'));go.href='/wallet-research/';root.append(p,go)}
}
