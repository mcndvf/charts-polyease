import {createUsageSender,browserTelemetryGate} from './usage-transport.mjs'
import {baseLocale,translateEnglish} from './i18n/runtime.mjs'
import {locale,t} from './i18n/runtime.mjs'
import {referralState,offerReferral,REFERRAL_URL,onboardingText,onboardingLink} from './hl-referral.mjs'
const copy={
 '暂时无法核实优惠状态。':['Fee benefit status unavailable.','暫時無法核實優惠狀態。'],
 '成交品种':['Traded markets','成交品種'], '近期成交总数':['Total recent fills','近期成交總數'], '选择品种查看真实买卖点（含主账户及子账户）':['Choose a market to see actual fills (main and subaccounts)','選擇品種查看真實買賣點（含主帳戶及子帳戶）'],
 '跨设备保存工作区':['Save workspace across devices','跨裝置儲存工作區'],
 '我的交易':['My trades','我的交易'], '开启你的专属交易工作台':['Your personal trading workspace','開啟你的專屬交易工作台'], '关联我的钱包':['Link my wallet','關聯我的錢包'], '在图表上查看自己的真实买卖点':['See your actual buys and sells on the chart','在圖表上查看自己的真實買賣點'], '连接钱包 · 查看我的交易':['Connect wallet · View my trades','連接錢包 · 查看我的交易'], '真实买卖记录（主账户及子账户）':['Actual fills (main and subaccounts)','真實買賣記錄（主帳戶及子帳戶）'], '云端工作区同步':['Cloud workspace sync','雲端工作區同步'], '全天候智能提醒（需配置）':['24/7 alerts (setup required)','全天候智慧提醒（需設定）'], '符合条件可享 Hyperliquid 手续费 4% 优惠':['Eligible users get a 4% Hyperliquid fee discount','符合條件可享 Hyperliquid 手續費 4% 優惠'], '买卖标记示例，不是你的真实成交':['Example trade markers, not your actual fills','買賣標記示例，不是你的真實成交'], '暂不登录，继续查看行情':['Continue viewing markets without signing in','暫不登入，繼續查看行情'], '关闭引导':['Dismiss tip','關閉引導'], '已验证交易钱包':['Verified trading wallet','已驗證交易錢包'], '关联钱包后保留现有 Google 账户、图表和提醒。':['Link a wallet to keep your Google account, charts and alerts.','關聯錢包後保留現有 Google 帳戶、圖表和提醒。'], '此钱包已属于其他账户，不能自动合并。':['This wallet belongs to another account; automatic merging is not allowed.','此錢包已屬於其他帳戶，不能自動合併。'], '正在同步个人成交…':['Syncing your fills…','正在同步個人成交…'], '部分成交数据尚未同步，请稍后查看。':['Some fill data is not synced yet. Check again shortly.','部分成交資料尚未同步，請稍後查看。'], '已同步近期成交，当前币种暂无成交。':['Recent fills synced; none for this market.','已同步近期成交，目前幣種暫無成交。'], '已同步，当前钱包暂无近期成交。':['Synced; no recent fills for this wallet.','已同步，目前錢包暫無近期成交。'], '当前市场近期成交':['Recent fills for this market','目前市場近期成交'], '部分历史范围有限':['Limited historical coverage','部分歷史範圍有限'], '查看交易图表':['View my trade chart','查看交易圖表'], '检查手续费优惠':['Check fee discount','檢查手續費優惠'], 'Hyperliquid 手续费福利':['Hyperliquid fee benefit','Hyperliquid 手續費福利'], '前 2500 万美元交易量基础手续费 4% 优惠；不适用于子账户或 Vault。':['4% base fee discount on the first $25M of eligible volume; excludes subaccounts and vaults.','前 2500 萬美元交易量基礎手續費 4% 優惠；不適用於子帳戶或 Vault。'], '正在检查官方状态…':['Checking official status…','正在檢查官方狀態…'], '可尝试领取，最终以官方绑定结果为准。':['You may try claiming; official attribution is definitive.','可嘗試領取，最終以官方綁定結果為準。'], '领取交易优惠':['Claim trading discount','領取交易優惠'], '已确认 CHATS 推荐关系':['CHATS referral confirmed','已確認 CHATS 推薦關係'], '已有其他推荐人，不会覆盖。':['Another referrer is already set and will not be replaced.','已有其他推薦人，不會覆蓋。'], '此账户暂不支持绑定。':['This account is not currently eligible.','此帳戶暫不支援綁定。'], '需在官方页面确认资格。':['Check eligibility on the official page.','需在官方頁面確認資格。'], '尚未激活，可通过官方邀请页开始。':['Not active yet; get started via the official referral page.','尚未啟用，可透過官方邀請頁開始。'], '暂时无法核实，可重新检查。':['Could not verify; check again.','暫時無法核實，可重新檢查。'], '刷新优惠状态':['Refresh discount status','重新整理優惠狀態'], '官方邀请页':['Official referral page','官方邀請頁'], 'Google 登录也可保存工作区和提醒。':['Google sign-in also supports workspaces and alerts.','Google 登入也可儲存工作區和提醒。'], '使用 WalletConnect 关联现有账户；钱包内置浏览器可能不共享当前 Google 会话。':['Use WalletConnect to link this account; wallet browsers may not share your Google session.','使用 WalletConnect 關聯現有帳戶；錢包內置瀏覽器可能不共用目前 Google 工作階段。'], '个人交易同步状态':['Personal trade sync status','個人交易同步狀態'], '钱包签名仅验证身份，不授权资金或交易。':['Wallet signing verifies identity only; no funds or trading permissions.','錢包簽名僅驗證身份，不授權資金或交易。']
}
export const gt=k=>baseLocale(locale)==='en'?(copy[k]?translateEnglish(copy[k][0],locale):t(k)):copy[k]?.[locale==='zh-Hant'?1:2]??t(k)
let visitor=null
try{visitor=localStorage.getItem('charts.growth.visitor');if(!/^[a-f0-9]{32}$/.test(visitor??'')){visitor=Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('');localStorage.setItem('charts.growth.visitor',visitor)}}catch{visitor=null}
export const growthContext=()=>visitor?{visitor,device:matchMedia('(pointer: coarse)').matches||innerWidth<=760?'mobile':'desktop'}:null
const sent=new Set(),pendingGrowth=new Map()
let growthTimer=null,growthStorage=null
try{if(typeof window!=='undefined')growthStorage=window.localStorage}catch{}
const growthSender=createUsageSender({storage:growthStorage,gate:browserTelemetryGate(),path:'/account/api/growth-event',key:'charts.growth-event.retry.v1'})
// Keep account-bound and guest events in separate batches. Flush at page exit;
// a failed request does not permanently suppress a later observation.
function flushGrowth(){
 clearTimeout(growthTimer);growthTimer=null
 for(const [group,batch] of pendingGrowth){
  pendingGrowth.delete(group)
  for(let i=0;i<batch.rows.length;i+=32){
   const rows=batch.rows.slice(i,i+32)
   const body={...batch.ctx,events:rows.map(x=>x.event)}
   const onFailure=()=>{for(const x of rows)sent.delete(x.key)}
   if(!growthSender.enqueue(body,{headers:batch.binding?{'X-Charts-Session':batch.binding}:undefined,onFailure}))onFailure()
  }
 }
}
if(typeof window!=='undefined')window.addEventListener('pagehide',()=>{flushGrowth();growthSender.pagehide()})
export function recordGrowth(event,session){
 const ctx=growthContext();if(!ctx)return
 const binding=session?.binding??null,day=new Date().toISOString().slice(0,10),group=JSON.stringify([binding,ctx.visitor,ctx.device,day]),key=group+':'+event
 if(sent.has(key))return
 sent.add(key)
 // Authenticated events are sent immediately to avoid crossing a wallet/login change.
 // Guest-only events share a short batch; existing server deduplication is authoritative.
 if(binding){flushGrowth();pendingGrowth.set(group,{ctx,binding,rows:[{key,event}]});flushGrowth();return}
 let batch=pendingGrowth.get(group);if(!batch)pendingGrowth.set(group,batch={ctx,binding,rows:[]})
 batch.rows.push({key,event})
 if(batch.rows.length>=32)flushGrowth()
 else if(growthTimer===null)growthTimer=setTimeout(flushGrowth,250)
}
export function walletBenefits(host){const wrap=document.createElement('div');wrap.className='wallet-benefits';const title=document.createElement('strong');title.textContent=gt('开启你的专属交易工作台');wrap.append(title);const preview=document.createElement('div');preview.className='wallet-benefit-preview';preview.setAttribute('aria-label',gt('买卖标记示例，不是你的真实成交'));const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 240 60');svg.setAttribute('aria-hidden','true');for(const [i,y] of [42,38,44,29,32,23,27,16,19,11].entries()){const line=document.createElementNS(ns,'line');line.setAttribute('x1',String(14+i*23));line.setAttribute('x2',String(14+i*23));line.setAttribute('y1',String(y-5));line.setAttribute('y2',String(y+12));line.setAttribute('stroke',i%3?'#18a58b':'#df6670');svg.append(line);const bar=document.createElementNS(ns,'rect');for(const [k,v] of Object.entries({x:10+i*23,y,width:8,height:9,rx:1,fill:i%3?'#18a58b':'#df6670'}))bar.setAttribute(k,String(v));svg.append(bar)}for(const [x,y,c,fill] of [[37,56,'B','#18a58b'],[198,10,'S','#df6670']]){const r=document.createElementNS(ns,'text');r.setAttribute('x',x);r.setAttribute('y',y);r.setAttribute('font-size','12');r.setAttribute('font-weight','700');r.setAttribute('fill',fill);r.textContent=c;svg.append(r)}const caption=document.createElement('small');caption.textContent=gt('买卖标记示例，不是你的真实成交');preview.append(svg,caption);wrap.append(preview);for(const k of ['真实买卖记录（主账户及子账户）','云端工作区同步','全天候智能提醒（需配置）','符合条件可享 Hyperliquid 手续费 4% 优惠']){const p=document.createElement('p');p.textContent='✓ '+gt(k);wrap.append(p)}host.append(wrap)}
export function tradeSummary({active,status,marketCount=0,total=0}={}){if(!active)return gt('在图表上查看自己的真实买卖点');if(!status||status.discoveryPending||(!status.ready&&!status.errors&&!status.catalogError))return gt('正在同步个人成交…');if(status.errors||status.catalogError||status.ready<status.accounts)return gt('部分成交数据尚未同步，请稍后查看。');const msg=marketCount?gt('当前市场近期成交')+' · '+marketCount:total?gt('已同步近期成交，当前币种暂无成交。'):gt('已同步，当前钱包暂无近期成交。');return msg+(status.partial?' · '+gt('部分历史范围有限'):'')}
const stateKeys={eligible:'可尝试领取，最终以官方绑定结果为准。',bound:'已确认 CHATS 推荐关系',existing:'已有其他推荐人，不会覆盖。',ineligible:'此账户暂不支持绑定。',uncertain:'需在官方页面确认资格。',inactive:'尚未激活，可通过官方邀请页开始。',unknown:'暂时无法核实，可重新检查。'}
export function createReferralPanel({session:current,getProvider,onUpdate=()=>{}}){let session=null,state=null,pending=null,epoch=0
 function reset(next){if(session?.address===next?.address&&session?.binding===next?.binding)return;session=next;state=null;pending=null;++epoch;if(next?.address)void refresh()}
 async function refresh(){
  if(!session?.address)return false
  if(pending)return pending
  const expected=session,generation=epoch,previous=state
  if(!state){state='loading';onUpdate()}
  const job=(async()=>{
   let value
   try{value=await referralState(expected.address);recordGrowth('referral_checked',expected);if(value==='eligible')recordGrowth('referral_candidate',expected)}
   catch{value='unknown'}
   if(epoch!==generation||current()?.binding!==expected.binding)return false
   recordGrowth('referral_state_'+value,expected)
   state=value==='unknown'&&previous?previous:value
   onUpdate()
   return value!=='unknown'
  })().finally(()=>{if(pending===job)pending=null})
  pending=job
  return job
 }
 function render(host,{compact=false}={}){
  if(!session?.address)return
  const card=document.createElement(compact?'div':'section');card.className=compact?'wallet-benefit-inline':'wallet-benefit-card'
  const title=document.createElement('strong');title.textContent=gt('Hyperliquid 手续费福利')
  const details=document.createElement('p');details.textContent=gt('前 2500 万美元交易量基础手续费 4% 优惠；不适用于子账户或 Vault。')
  const status=document.createElement(compact?'span':'p');status.dataset.referralState=state??'loading';status.setAttribute('role','status')
  status.textContent=compact&&state==='unknown'?gt('暂时无法核实优惠状态。'):state==='inactive'?onboardingText(locale)[0]:gt(state===null||state==='loading'?'正在检查官方状态…':stateKeys[state]??stateKeys.unknown)
  card.append(title)
  if(!compact)card.append(details)
  card.append(status)
  if(compact&&['eligible','inactive','uncertain','bound'].includes(state)){const note=document.createElement('small');note.className='wallet-benefit-terms';note.textContent=details.textContent;card.append(note)}
  if(state==='inactive'){const open=onboardingLink(locale);open.addEventListener('click',()=>recordGrowth('referral_claim',session));card.append(open)}
  if(state==='eligible'){const claim=document.createElement('button');claim.id='claim-hl-referral';claim.type='button';claim.className='primary';claim.textContent=gt('领取交易优惠');claim.onclick=async()=>{const expected=session;recordGrowth('referral_claim',expected);await offerReferral({address:expected.address,active:()=>current()?.binding===expected.binding,locale,getProvider:()=>getProvider(expected),onComplete:()=>void refresh()})};card.append(claim)}
  if(compact?state==='uncertain':!['bound','existing','inactive'].includes(state)){const a=document.createElement('a');a.href=REFERRAL_URL;a.target='_blank';a.rel='noopener noreferrer';a.textContent=gt('官方邀请页');card.append(a)}
  host.append(card)
 }
 return {reset,refresh,render}
}
