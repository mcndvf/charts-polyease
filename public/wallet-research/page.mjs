import {chartPalette,paletteTone} from '../chart-palette.mjs'
import {locale,translateEnglish} from '../i18n/runtime.mjs'
import {walletRankingLabel} from './labels.mjs'
const $=id=>document.getElementById(id)
const words={
 charts:['图表','圖表','Charts'],ranking:['钱包排行','錢包排行','Wallets'],back:['返回图表','返回圖表','Back to charts'],
 disclaimer:['仅供研究和学习 · 历史表现不代表未来收益','僅供研究和學習 · 歷史表現不代表未來收益','For research and learning only · Past performance does not predict future returns'],
 title:['Hyperliquid 钱包排行榜','Hyperliquid 錢包排行榜','Hyperliquid wallet rankings'],
 subtitle:['研究公开钱包交易表现，按官方近30天 PnL 排序。用户自行学习和判断。','研究公開錢包交易表現，按官方近30天 PnL 排序。使用者自行學習和判斷。','Study public wallet performance, ranked by official 30-day PnL. Make your own decisions.'],
 researchOnly:['仅展示公开钱包数据，非跟单推荐。未返回的数据以 — 表示。','僅展示公開錢包資料，非跟單推薦。未返回的資料以 — 表示。','Public wallet data, not copy-trading recommendations. Missing data is shown as —.'],
 source:['Hyperliquid 官方排行榜数据','Hyperliquid 官方排行榜資料','Official Hyperliquid leaderboard'],
 snapshot:['数据快照','資料快照','Data snapshot'],fresh:['最近更新','最近更新','Recently updated'],cached:['最近可用快照','最近可用快照','Last available snapshot'],
 wallet:['钱包','錢包','Wallet'],walletCount:['个钱包','個錢包','wallets'],monthPnl:['30天 PnL','30天 PnL','30d PnL'],monthRoi:['30天 ROI','30天 ROI','30d ROI'],weekPnl:['7天 PnL','7天 PnL','7d PnL'],equity:['账户权益','帳戶權益','Account equity'],
 delay30:['30秒延迟模拟','30秒延遲模擬','30s simulation'],delay5:['5分钟延迟模拟','5分鐘延遲模擬','5m simulation'],chartTrade:['图表','圖表','Chart'],search:['搜索钱包地址','搜尋錢包地址','Search wallet address'],noMatches:['没有匹配的钱包','沒有符合的錢包','No matching wallets'],
 detail:['钱包交易研究','錢包交易研究','Wallet research'],openChart:['在 CHATS 图表查看交易记录','在 CHATS 圖表查看交易紀錄','View trades in CHATS'],share:['保存分享图片','儲存分享圖片','Save share image'],history:['公开历史表现','公開歷史表現','Public performance'],
 period:['区间','區間','Period'],officialPnl:['官方 PnL','官方 PnL','Official PnL'],officialRoi:['官方 ROI','官方 ROI','Official ROI'],day:['1天','1天','1 day'],week:['7天','7天','7 days'],month:['30天','30天','30 days'],allTime:['全部历史','全部歷史','All time'],asOf:['截至','截至','As of'],
 delay:['延迟收益模拟','延遲收益模擬','Delayed return simulation'],delayNote:['收益采用交易所排行榜口径，不代表跟单收益。以下模拟仅供研究。','收益採用交易所排行榜口徑，不代表跟單收益。以下模擬僅供研究。','Exchange leaderboard returns are not follower returns. Simulations are for research only.'],delayTime:['延迟','延遲','Delay'],simReturn:['模拟收益率','模擬收益率','Simulated return'],'30s':['30秒','30秒','30 seconds'],'5m':['5分钟','5分鐘','5 minutes'],
 window:['延迟模拟窗口','延遲模擬窗口','Simulation window'],method:['数据与模拟说明','資料與模擬說明','Data and methodology'],
 methodText:['假设初始资金 $1,000，按窗口起点钱包权益固定比例，仅跟随窗口内新开永续仓位。采用延迟后首个1分钟开盘价（额外0–59.999秒取整误差），按窗口末完成K线收盘价估值。计入假设吃单费、滑点及官方资金费率；不模拟最小订单、杠杆限制、强平或 Builder Fee。无新开仓不代表盈利或亏损。','假設初始資金 $1,000，按窗口起點錢包權益固定比例，僅跟隨窗口內新開永續倉位。採用延遲後首個1分鐘開盤價（額外0–59.999秒取整誤差），按窗口末完成K線收盤價估值。計入假設吃單費、滑點及官方資金費率；不模擬最小訂單、槓桿限制、強平或 Builder Fee。無新開倉不代表盈利或虧損。','Hypothetical $1,000 capital, fixed proportional sizing from starting equity, new perpetual positions only. Execution uses the first 1-minute open after the delay (0–59.999s extra rounding); valuation uses the last completed close. Assumed taker fees and slippage plus official funding; excludes minimum order sizes, leverage limits, liquidations and Builder Fee. No new positions does not indicate profit or loss.'],
 noPositions:['无新开仓','無新開倉','No new positions'],unavailable:['暂无可用数据','暫無可用資料','Unavailable'],theme:['切换主题','切換主題','Switch theme']
}
const t=k=>k==='ranking'?walletRankingLabel(locale):words[k]?(locale==='zh-Hans'?words[k][0]:locale==='zh-Hant'?words[k][1]:translateEnglish(words[k][2],locale)):k
function theme(){
 let mode='dark',direction='standard'
 try{mode=JSON.parse(localStorage.getItem('charts-v1')??'null')?.theme==='light'?'light':'dark';direction=localStorage.getItem('charts.direction.v1')??'standard'}catch{}
 const p=chartPalette(mode,direction,paletteTone())
 document.body.classList.toggle('light',mode==='light');document.body.dataset.tone=p.tone;document.body.dataset.direction=direction
 for(const [key,value] of Object.entries({bg:p.bg,panel:p.panel,line:p.border,text:p.text,muted:p.muted,blue:p.accent,'ux-accent':p.accent,'market-up':p.up,'market-down':p.down,risk:p.risk,reward:p.reward}))document.body.style.setProperty('--'+key,value)
 const b=$('wr-theme');b.textContent=mode==='light'?'☾':'☀';b.title=t('theme');b.setAttribute('aria-label',t('theme'))
 return mode
}
theme()
$('wr-theme').onclick=()=>{try{const state=JSON.parse(localStorage.getItem('charts-v1')??'null')??{};state.theme=theme()==='light'?'dark':'light';localStorage.setItem('charts-v1',JSON.stringify(state));theme()}catch{}}
document.documentElement.lang=locale;document.documentElement.dir=locale==='ar'?'rtl':'ltr'
document.querySelectorAll('[data-wr-text]').forEach(el=>el.textContent=t(el.dataset.wrText))
const search=$('wr-search')
if(search){search.placeholder=t('search');search.setAttribute('aria-label',t('search'))}
const rows=$('wr-rows'),detail=document.querySelector('[data-wallet-detail]')
const addressSet=new Set(rows?[...rows.children].map(r=>r.dataset.wallet):[detail?.dataset.walletDetail].filter(Boolean))
const value=(r,field)=>{if(field==='equity')return r.equity;const [period,key]=field.split('.');return r.periods?.[period]?.[key]}
const finite=v=>typeof v==='number'&&Number.isFinite(v)
const money=v=>!finite(v)?'—':(v<0?'-':'')+'$'+Math.abs(v).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})
const percent=(v,scale=100,digits=2)=>!finite(v)?'—':(v>=0?'+':'')+(v*scale).toFixed(digits)+'%'
function setNumber(el,v,text){el.textContent=text;el.dataset.direction=finite(v)?v>0?'up':v<0?'down':'':''}
function filter(){if(!rows)return;const q=(search?.value??'').trim().toLowerCase();let n=0;for(const row of rows.children){row.hidden=!row.dataset.wallet.includes(q);if(!row.hidden)n++}$('wr-count').textContent=n;$('wr-empty').hidden=n!==0}
search?.addEventListener('input',filter)
function validate(data){
 if(data?.schema!=='charts.public-wallet-research.v1'||!Array.isArray(data.wallets)||!Number.isFinite(Date.parse(data.captured_at)))throw Error('invalid snapshot')
 const map=new Map(data.wallets.map(r=>[r.address,r]))
 if(map.size!==data.wallets.length||[...addressSet].some(a=>!map.has(a)))throw Error('incomplete snapshot')
 return map
}
function applyBoard(data){
 const map=validate(data)
 const apply=(el,r)=>{for(const cell of el.querySelectorAll('[data-wr-field]')){const f=cell.dataset.wrField,v=value(r,f);setNumber(cell,v,f.endsWith('.roi')?percent(v):money(v))}}
 if(rows){
  const byAddress=new Map([...rows.children].map(r=>[r.dataset.wallet,r]))
  for(const [i,r] of data.wallets.entries()){const row=byAddress.get(r.address);if(!row)continue;row.querySelector('[data-wr-rank]').textContent=i+1;apply(row,r);rows.append(row)}
  filter()
 }else if(detail)apply(detail,map.get(detail.dataset.walletDetail))
 for(const el of document.querySelectorAll('[data-wr-captured]'))el.textContent=data.captured_at
 const age=Date.now()-Date.parse(data.captured_at),fresh=age>=-60000&&age<2*3600000
 const status=$('wr-status');status.dataset.fresh=String(fresh);status.textContent=t(fresh?'fresh':'cached')
}
function applyDelay(data){
 if(data?.schema!=='charts.wallet-delay.v1'||!data.results||!Number.isFinite(data.start_ms)||!Number.isFinite(data.end_ms))throw Error('invalid replay')
 for(const el of document.querySelectorAll('[data-wr-delay]')){
  const a=el.closest('[data-wallet],[data-wallet-detail]')?.dataset;const r=data.results[a?.wallet??a?.walletDetail]
  const v=r?.[el.dataset.wrDelay]?.return_pct
  setNumber(el,v,r?.status==='available'&&finite(v)?percent(v,1,4):t(r?.status==='no_new_positions'?'noPositions':'unavailable'))
 }
 for(const el of document.querySelectorAll('[data-wr-window]'))el.textContent=new Date(data[el.dataset.wrWindow==='start'?'start_ms':'end_ms']).toISOString().slice(0,16)+'Z'
}
async function load(name,apply){
 // VPS runtime first. Committed snapshot remains available if runtime or upstream is unavailable.
 for(const path of ['/wallet-research/live/'+name+'.json','/wallet-research/'+name+'.json']){
  try{const response=await fetch(path,{cache:'no-cache',signal:AbortSignal.timeout(7000)});if(!response.ok)throw Error('HTTP '+response.status);apply(await response.json());return}catch{}
 }
}
void load('snapshot',applyBoard)
void load('delay',applyDelay)
