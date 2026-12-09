import {installPullRefresh} from '../../pull-refresh.mjs'
import {DIRECT_INFO,infoFetch} from '../../market-transport.mjs'
import {locale,pick} from '../i18n.mjs?v=site-i18n-20261207'
import {experienceWords} from '../experience-labels.mjs'
import {walletRankingLabel} from '../labels.mjs'
import {geometry} from '../experience.mjs'
import {detailAddress,readPublicWalletDetail} from '../lookup-detail-data.mjs?v=1'
import {mountIANavigation} from '../../ia-navigation.mjs?v=site-i18n-20261207'
import {translate} from '../../i18n/runtime.mjs'
import {fillShareAction} from '../fill-share.mjs'
const $=id=>document.getElementById(id)
const words={...experienceWords,title:['钱包详情','錢包詳情','Wallet details'],chart:['进入图表跟单','進入圖表跟單','Open chart trading'],equity:['账户权益','帳戶權益','Account equity'],fills:['近期成交','近期成交','Recent fills'],time:['时间','時間','Time'],price:['价格','價格','Price'],pnl:['已实现盈亏','已實現盈虧','Realized PnL'],scope:['仅展示公开数据。此钱包没有已发布的跟单模拟研究数据，不代表盈利或亏损。','僅展示公開資料。此錢包沒有已發布的跟單模擬研究資料，不代表獲利或虧損。','Public data only. No published copy simulation research for this wallet; this does not imply profit or loss.'],day:['1天','1天','1 day'],week:['7天','7天','7 days'],month:['30天','30天','30 days'],allTime:['全部历史','全部歷史','All time']}
const t=k=>k==='share'?translate('分享',locale):k==='back'?'‹ '+walletRankingLabel(locale):words[k]?pick(words[k][0],words[k][2],words[k][1]):k
const num=v=>v!==null&&v!==undefined&&v!==''&&Number.isFinite(Number(v))?Number(v):null
const money=v=>num(v)===null?'—':(v<0?'-':'')+'$'+Math.abs(v).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})
const quantity=v=>num(v)===null?'—':Number(v).toLocaleString('en-US',{maximumFractionDigits:8})
const addr=detailAddress(location.search)
document.documentElement.lang=locale;document.documentElement.dir=locale==='ar'?'rtl':'ltr'
document.querySelectorAll('[data-copy]').forEach(el=>el.textContent=t(el.dataset.copy))
document.querySelectorAll('[data-period]').forEach(el=>el.textContent=t(el.dataset.period))
document.title=t('title')+(addr?' · '+addr.slice(0,6)+'…'+addr.slice(-4):'')+' | PolyEase Charts'
mountIANavigation()
let data,period='month',curve='pnl'
function rows(id,items,empty,cols,format){
 const root=$(id);root.replaceChildren()
 if(!items.length){const tr=root.insertRow(),td=tr.insertCell();td.colSpan=cols;td.textContent=empty;return}
 for(const item of items){const tr=root.insertRow();for(const value of format(item))tr.insertCell().append(value)}
}
function renderCurve(){
 const p=data?.portfolio[period]
 $('lookup-pnl-label').textContent=t(period)+' · '+t('pnlCurve')
 $('lookup-pnl').textContent=money(p?.pnl.at(-1)?.[1]);$('lookup-volume').textContent=money(p?.volume);$('lookup-dd').textContent=money(p?.drawdown)
 const host=$('lookup-curve');host.replaceChildren()
 const g=geometry(p?.[curve],760,240,30)
 if(!g){host.textContent=t('noCurve');return}
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg')
 svg.setAttribute('viewBox','0 0 760 240');svg.setAttribute('class','wr-full-curve');svg.setAttribute('role','img');svg.setAttribute('aria-label',t(curve==='pnl'?'pnlCurve':'equityCurve'))
 const make=(tag,attrs)=>{const el=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);svg.append(el);return el}
 for(let i=0;i<=4;i++){const y=30+45*i;make('line',{x1:30,x2:730,y1:y,y2:y,class:'wr-grid'});make('text',{x:34,y:y-4,class:'wr-axis'}).textContent=money(g.max-(g.max-g.min)*i/4)}
 make('polyline',{points:g.points.map(p=>p.join(',')).join(' '),fill:'none',stroke:'var(--ux-accent)','stroke-width':2.5})
 host.append(svg)
}
function render(){
 $('lookup-detail').hidden=false
 $('lookup-equity').textContent=money(data.equity)
 $('lookup-coverage').textContent=t('queried')+': '+(data.checked.join(', ')||'—')+(data.failed.length?' · '+t('failed')+': '+data.failed.join(', '):'')+(!data.venuesKnown?' · '+pick('HIP-3 场所列表暂不可用','HIP-3 venue list unavailable'):'')
 rows('lookup-positions',data.positions,data.checked.length?t('noPositionsFound'):pick('暂无可用数据','Unavailable'),7,p=>[p.coin,p.size>0?t('long'):t('short'),quantity(Math.abs(p.size)),money(p.entry),money(p.notional),money(p.pnl),p.leverage===null?'—':p.leverage+'×'])
 $('lookup-fill-note').textContent=pick('近7天成交样本，最多展示50笔。','7-day fill sample, latest 50 shown.')+(data.capped?' '+t('capped'):'')
 const side=s=>translate({'Open Long':'开多','Close Long':'平多','Open Short':'开空','Close Short':'平空','Buy':'买入','Sell':'卖出'}[s]??s??'—',locale)
 rows('lookup-fills',data.fills,data.fillsAvailable?t('noFills'):pick('暂无可用数据','Unavailable'),7,f=>[new Date(f.time).toLocaleString(locale),f.coin,side(f.dir),money(f.px),quantity(f.sz),money(f.closedPnl),fillShareAction(addr,f,data.fills,locale)])
 const chart=$('lookup-chart');chart.hidden=!data.link;if(data.link)chart.href=data.link
 $('lookup-status').textContent=(data.checked.length||data.fillsAvailable||Object.keys(data.portfolio).length)?pick('官方公开数据','Official public data')+' · '+new Date().toLocaleString(locale):pick('暂时无法读取，请稍后再试。','Could not read it right now. Try again shortly.')
 renderCurve()
}
for(const b of document.querySelectorAll('[data-period]'))b.onclick=()=>{period=b.dataset.period;for(const x of document.querySelectorAll('[data-period]'))x.setAttribute('aria-pressed',String(x===b));renderCurve()}
for(const b of document.querySelectorAll('[data-curve]'))b.onclick=()=>{curve=b.dataset.curve;for(const x of document.querySelectorAll('[data-curve]'))x.setAttribute('aria-pressed',String(x===b));renderCurve()}
if(!addr)$('lookup-status').textContent=pick('钱包地址无效，请返回钱包排行重新搜索。','Invalid wallet address. Return to wallet rankings and search again.')
else{
 $('lookup-address').textContent=addr
 let pending
 function refresh(signal){
  if(pending)return pending
  const timeout=AbortSignal.timeout(12000),readSignal=signal?AbortSignal.any([signal,timeout]):timeout
  pending=readPublicWalletDetail(addr,async body=>{
   const response=await infoFetch(DIRECT_INFO,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:readSignal})
   if(!response.ok)throw Error('info_http_'+response.status)
   return response.json()
  }).then(next=>{
   if(readSignal.aborted||data&&(next.failed.length||!next.venuesKnown||!next.fillsAvailable||Object.keys(data.portfolio).some(period=>!next.portfolio[period])))return false
   data=next;render()
   return !!(data.checked.length||data.fillsAvailable||Object.keys(data.portfolio).length)
  }).catch(()=>false).finally(()=>{pending=null})
  return pending
 }
 void refresh().then(ok=>{if(!ok)$('lookup-status').textContent=pick('暂时无法读取，请稍后再试。','Could not read it right now. Try again shortly.')})
 installPullRefresh(document,{locale:()=>locale,resolve(target){
  const surface=target.closest('.wr-heading,#lookup-detail section,#lookup-detail')
  return surface&&!target.closest('#lookup-curve')?{key:addr,surface,refresh}:null
 }})
}
