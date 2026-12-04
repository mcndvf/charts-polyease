// "My follows": followed research wallets with alert status, copy replication and a
// read-only comparison of the leader's current perp positions with the user's own.
// Public Hyperliquid info only; main venue; no order is placed from this panel.
import {positionResearchLink} from '../../public/wallet-research/position-layout.mjs'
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
export async function mountFollowPanel({root,wallets,me,zh,request,refresh,fetcher=fetch}){
 const t=(a,b)=>zh?a:b,el=(tag,text='',cls='')=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e}
 const money=v=>Number.isFinite(v)?(v<0?'-$':'+$')+Math.abs(v).toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2}):'—'
 const pct=v=>Number.isFinite(v)?(v>=0?'+':'')+v.toFixed(1)+'%':'—'
 root.replaceChildren()
 let replication={},mine=null,telegramLinked=false
 try{replication=(await (await fetcher('/wallet-research/replication.json',{cache:'no-cache'})).json())?.wallets??{}}catch{}
 try{telegramLinked=!!(await request('telegram','GET'))?.linked}catch{}
 if(me)try{mine=perpPositions(await info({type:'clearinghouseState',user:me},fetcher))}catch{mine=null}
 for(const w of wallets){
  const card=el('div','','follow-card'),head=el('div','','follow-head')
  const a=el('a',w.address.slice(0,10)+'…'+w.address.slice(-6));a.href='/wallet-research/'+w.address+'/';a.title=w.address
  const rep=replication[w.address],d30=rep?.evaluated>=5?rep.delays?.['30s']:null
  const chips=el('span','','follow-chips')
  chips.append(el('span',w.open_since!=null?t('开平仓提醒 ✓','Position alerts ✓'):t('开平仓提醒 关','Position alerts off'),'chip'+(w.open_since!=null?' on':'')))
  if(w.weekly)chips.append(el('span',t('周报 ✓','Weekly ✓'),'chip on'))
  if(d30)chips.append(el('span',t('30秒跟单复现 ','30s replication ')+pct(d30.sum_pct)+' · n='+rep.evaluated,'chip'))
  head.append(a,chips)
  const actions=el('div','','follow-actions')
  const toggle=el('button',w.open_since!=null?t('关闭开平仓提醒','Turn off alerts'):t('开启开平仓提醒','Turn on alerts'))
  toggle.type='button';toggle.disabled=!telegramLinked&&w.open_since==null;toggle.title=telegramLinked?'':t('请先在下方绑定 Telegram','Link Telegram below first')
  toggle.onclick=async()=>{toggle.disabled=true;try{await request('wallet-follows','POST',{address:w.address,follow:true,weekly:!!w.weekly,openings:w.open_since==null});await refresh()}catch{toggle.disabled=false}}
  const remove=el('button',t('取消关注','Unfollow'));remove.type='button'
  remove.onclick=async()=>{remove.disabled=true;try{await request('wallet-follows','POST',{address:w.address,follow:false,weekly:false});await refresh()}catch{remove.disabled=false}}
  actions.append(toggle,remove)
  const body=el('div','','follow-body');card.append(head,body,actions);root.append(card)
  body.textContent=t('正在读取持仓…','Loading positions…')
  void (async()=>{
   try{
    const leader=perpPositions(await info({type:'clearinghouseState',user:w.address},fetcher))??[]
    const rows=followRows(leader,mine??[],(mine??[]).map(p=>p.coin).filter(c=>!leader.some(p=>p.coin===c)&&rep?.cycles_detail?.some(x=>x.coin===c)))
    body.replaceChildren()
    if(!rows.length){body.append(el('p',t('领头当前无主场所永续持仓。开启提醒后，新开仓会第一时间通知你。','No main-venue perp positions right now. With alerts on you hear about the next opening.'),'muted'));return}
    const table=el('table','','follow-table'),hr=el('tr');for(const h of [t('市场','Market'),t('领头','Leader'),t('我','Me'),t('我的浮盈','My uPnL'),''])hr.append(el('th',h));table.append(hr)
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
   }catch{body.textContent=t('暂时无法读取领头持仓，请稍后刷新。','Leader positions unavailable; refresh later.')}
  })()
 }
 if(!wallets.length){const p=el('p',t('还没有关注的钱包。去钱包排行挑一个，开启开平仓提醒后就能第一时间跟上。','No followed wallets yet. Pick one in the wallet ranking and turn on position alerts.'),'muted');const go=el('a',t('打开钱包排行 →','Open wallet ranking →'));go.href='/wallet-research/';root.append(p,go)}
}
