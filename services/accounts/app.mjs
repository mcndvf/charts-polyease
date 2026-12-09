import {installPullRefresh} from '../../public/pull-refresh.mjs'
import {mountWalletLookup} from '../../public/wallet-lookup.mjs'
import {firstVisitText} from '../../public/first-visit-copy.mjs'
import {rememberLoginReturn,clearLoginReturn,markGoogleLogin} from '../../public/login-entry.mjs'
import {readPageSession} from '../../public/page-session.mjs'
import {mountIANavigation} from '../../public/ia-navigation.mjs'
import {walletLoginTrace} from '../../public/wallet-diagnostics.mjs'
import {mountStandaloneIdle} from '../../public/idle-session.mjs'
import {gt,walletBenefits,createReferralPanel,recordGrowth,growthContext} from '../../public/wallet-growth.mjs'
import {mountTelegramSettings} from './telegram-ui.mjs'
import {mountFollowInbox,disableFollowPush,resumePendingFollow} from '../../public/follow-notifications.mjs'
import {mountFollowPanel} from './follow-panel.mjs'
import {t as uiText,tr as uiFormat,translateEnglish,baseLocale,initLocaleUI,configureChartLocale,locale,confirmUI} from "/i18n/runtime.mjs"
import {walletChoices,subscribeWallets,signInWallet,switchWalletSession,configureWalletConnect,resolveWallet,mountMobileWalletHelp,disconnectPhoneWallet,WALLETCONNECT_ID,referralProvider} from './wallet.mjs'


try{document.body.classList.toggle('light',JSON.parse(localStorage.getItem('charts-v1')??'null')?.theme==='light')}catch{}
initLocaleUI()
const $ = id => document.getElementById(id)
const accountCopy={
 '账户管理':['Account management','帳戶管理'],
 '账户功能':['Account sections','帳戶功能'],
 '保存工作区':['Save workspace','儲存工作區'],
 '加载工作区':['Load workspace','載入工作區'],
 '我的跟单':['My follows','我的跟單'],
 '参考汇率提醒':['Reference rate alerts','參考匯率提醒'],
 '暂无提醒规则。':['No alert rules.','暫無提醒規則。'],
 '暂无触发记录。':['No triggered alerts.','暫無觸發記錄。'],
 '启用':['Active','啟用'],'已触发':['Triggered','已觸發'],
}
function accountText(k){const v=accountCopy[k];return !v?uiText(k):baseLocale(locale)==='en'?translateEnglish(v[0],locale):locale==='zh-Hant'?v[1]:k}
for(const el of document.querySelectorAll('[data-account-copy]'))el.textContent=accountText(el.dataset.accountCopy)
$('account-section-nav').setAttribute('aria-label',accountText('账户功能'))

const returnPath=rememberLoginReturn(location.hash,sessionStorage)
const cancelLogin=$('login-return')
if(returnPath&&new URL(returnPath,location.origin).pathname==='/'){
 const host=$('login-lookup')
 if(host){host.hidden=false;mountWalletLookup(host,{compact:true,text:k=>firstVisitText(k,locale),read:async body=>{const r=await fetch('https://api.hyperliquid.xyz/info',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(12000)});if(!r.ok)throw Error('info_http_'+r.status);return r.json()}})}
}

if(returnPath&&cancelLogin){cancelLogin.hidden=false;$('login-return-row').hidden=false;cancelLogin.href=returnPath;cancelLogin.onclick=()=>{clearLoginReturn(sessionStorage);try{sessionStorage.removeItem('charts.wallet.follow.pending.v1');sessionStorage.removeItem('charts.wallet.follow.return')}catch{}}}
function returnAfterLogin(next){
 if(next?.binding){clearLoginReturn(sessionStorage);if(returnPath){location.replace(returnPath);return true}}
 return false
}
const form = $('credentials')
const workspace = $('workspace')
let session,idleClock
let followsVersion = 0, followsLoading = false, inboxRefresh
let referencePending
let revision = 0
let conflict
let busy = false
let walletConfig=null,providerCleanup=null
let walletChanged=false,switching=false
const referral=createReferralPanel({session:()=>session,getProvider:expected=>referralProvider(expected.address,{locale}),onUpdate:renderReferral})
function renderReferral(){const root=$('account-referral');if(!root)return;root.replaceChildren();root.hidden=!session?.address;if(!root.hidden)referral.render(root,{compact:true})}
recordGrowth('visit')
const telegramSettings=mountTelegramSettings($('notifications'),request,()=>session)

const messages = {
  invalid_credentials: uiText('用户名或密码无效。'),
  username_unavailable: uiText('该用户名已被使用。'),
  sign_in_required: uiText('请登录后重试。'),
  session_changed: uiText('此页面的会话已变更，请刷新页面。'),
  invalid_workspace: uiText('工作区格式无效。'),
  payload_too_large: uiText('工作区超过大小上限。'),
  workspace_too_large: uiText('工作区超过大小上限。'),
  invalid_wallet: uiText('钱包地址或网络无效。'),
  wallet_already_linked: gt('此钱包已属于其他账户，不能自动合并。'),
  wallet_auth_failed: uiText('钱包签名验证失败，请重新登录。'),
  invalid_wallet_signature: uiText('钱包签名格式无效。'),
  wallet_required: uiText('新账户请使用钱包登录。'),
  wallet_unavailable: uiText('未发现可用钱包。'),
  wallet_account_changed: uiText('钱包账户已切换，请重新登录。'),
  rate_limited: uiText('操作过于频繁，请稍后重试。'),
}

function status(text) {
  $('status').textContent = text
}

// Resolve only explicit account-section fragments. No automatic scrolling
// when background requests complete, so a user can continue editing.
const accountSections=new Set(['#notifications','#account-sync','#wallet-follows','#reference-panel'])
function scrollToAccountSection(){
 const hash=location.hash
 if(!accountSections.has(hash))return
 if(hash==='#reference-panel')$('reference-details').open=true
 requestAnimationFrame(()=>{
  const target=$(hash.slice(1))
  if(session&&location.hash===hash&&target&&!target.hidden&&!workspace.hidden)target.scrollIntoView({block:'start',behavior:'instant'})
 })
}
window.addEventListener('hashchange',()=>{if(session)scrollToAccountSection()})

function setSession(next) {
  providerCleanup?.();providerCleanup=null;walletChanged=false
  session = next;idleClock?.setWallet(!!next?.address)
  window.dispatchEvent(new CustomEvent('charts:acquisition-session',{detail:{binding:next?.binding??null,address:next?.address??null}}))
  revision = 0
  conflict = undefined
  $('save').textContent = accountText('保存工作区')
  const linking=session?.authType==='google'&&!session?.address
  $('wallet-login').hidden=Boolean(session)&&!linking
  $('wallet-login-title').textContent=gt(linking?'关联我的钱包':'连接钱包')
  $('wallet-sign-in').textContent=gt(linking?'关联我的钱包':'签名登录')
  $('wallet-link-explanation').hidden=!linking;$('wallet-link-explanation').textContent=gt('关联钱包后保留现有 Google 账户、图表和提醒。')
  $('wallet-benefits').hidden=Boolean(session)
  $('wallet-link-context').hidden=!linking
  referral.reset(next);renderReferral();if(next?.address)recordGrowth('wallet_visit',next);if(!next||linking)recordGrowth('exposure',next)
  $('legacy-login').hidden=Boolean(session)
  $('google-login').hidden=Boolean(session)
  form.querySelector('[value=register]').hidden=!walletConfig?.legacyRegistration
  $('legacy-login').open=!!walletConfig?.legacyRegistration
  workspace.hidden = !session
  $('account-identity-bar').hidden=!session
  $('account-section-nav').hidden=!session
  $('guest-migration').hidden=Boolean(session)
  $('account-intro-copy').hidden=Boolean(session)
  $('title').textContent=accountText(session?'账户管理':'登录');$('login-lookup').hidden=Boolean(session)||!returnPath||new URL(returnPath,location.origin).pathname!=='/'
  // Keep sync feedback beside the buttons, rather than below all follow cards.
  if(session)$('account-sync').append($('status'));else workspace.after($('status'))
  $('reference-panel').hidden=!session
  $('reference-summary').textContent=session?uiText('正在加载…'):''
  $('reference-status').textContent=session?uiText('正在加载…'):''
  $('reference-rules').replaceChildren();$('reference-events').replaceChildren()
  $('reference-details').open=Boolean(session&&location.hash==='#reference-panel')
  telegramSettings.reset()
  if(session)scrollToAccountSection()
  if(session) void refreshReference(session)
  $('wallet-follow-list').replaceChildren()
  $('wallet-follow-inbox').replaceChildren()
  inboxRefresh=undefined
  void refreshWalletFollows(session)
  const identity=$('identity');identity.textContent=session?(session.address?uiFormat`当前钱包 ${session.address.slice(0,6)}…${session.address.slice(-4)}`:uiFormat`当前账户 ${session.username}`):'';identity.title=session?.address??session?.username??'';identity.setAttribute('aria-label',session?.address?uiFormat`当前钱包 ${session.address}`:identity.textContent)
}

async function request(path, method = 'GET', body, bound=session) {
  const headers = {}
  if(walletChanged&&!['logout','wallet-config','wallet-challenge','wallet-verify'].includes(path))throw Error('wallet_account_changed')
  const expected=bound
  if (bound) headers['X-Charts-Session'] = bound.binding
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  const response = await fetch('/account/api/' + path, {
    method, headers, body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(15_000),
  })
  const result = await response.json()
  if (!response.ok) {
    throw Object.assign(new Error(result.error), { currentRevision: result.currentRevision,status:response.status })
  }
  if(path==='workspace'&&(expected!==session||walletChanged))throw Error('wallet_account_changed')
  return result
}

async function run(action) {
  if (busy||switching) return
  busy = true
  const buttons = [...document.querySelectorAll('button')]
  buttons.forEach(button => { button.disabled = true })
  try {
    await action()
  } catch (error) {
    if(switching||error.message==='wallet_account_changed')return
    if (error.message === 'sign_in_required') setSession(null)
    if (error.message === 'revision_conflict') {
      conflict = error.currentRevision
      $('save').textContent = uiText('替换账户工作区')
      status(uiFormat`账户工作区已有版本 ${conflict}。可加载该版本，或确认替换。`)
    } else {
      status(messages[error.message] ?? uiText('操作失败，请检查本地服务和浏览器存储后重试。'))
    }
  } finally {
    busy = false
    buttons.forEach(button => { button.disabled = switching })
    refreshWalletChoices()
  }
}

form.addEventListener('submit', event => {
  event.preventDefault()
  const { username, password } = Object.fromEntries(new FormData(form))
  form.elements.password.value = ''
  run(async () => {
    const next=await request(event.submitter?.value ?? 'login', 'POST', { username, password });if(returnAfterLogin(next))return;setSession(next)
    status(uiText('已登录。'))
  })
})

$('logout').onclick = () => run(async () => {
  try{await disableFollowPush((path,method,body)=>request(path,method,body))}catch{}
  await request('logout', 'POST')
  setSession(null)
  try{if(sessionStorage.getItem('charts.wallet.provider')===WALLETCONNECT_ID){sessionStorage.removeItem('charts.wallet.provider');void disconnectPhoneWallet()}}catch{}
  status(uiText('已退出。'))
})

$('save').onclick = () => run(async () => {
  const owner=session
  const {workspaceJSON,workspaceKey,workspaceLimit,readWalletLayout,applyWalletLayout}=await import('/workspace.mjs')
  const raw = localStorage.getItem(workspaceKey)
  if (raw === null) return status(uiText('请先打开图表以建立浏览器工作区。'))
  if (new TextEncoder().encode(raw).length > workspaceLimit) throw new Error('workspace_too_large')
  let value
  try { value = JSON.parse(raw) } catch { throw new Error('invalid_workspace') }
  const layout=readWalletLayout(localStorage,owner?.address);if(layout)applyWalletLayout(value,layout)
  workspaceJSON(value)
  if(session!==owner||walletChanged)throw Error('wallet_account_changed')
  if (conflict !== undefined && !await confirmUI(uiFormat`用浏览器工作区替换 ${session.username} 的版本 ${conflict}？`)) return
  if(session!==owner||walletChanged)throw Error('wallet_account_changed')
  const saved = await request('workspace', 'PUT', { revision: conflict ?? revision, workspace: value },owner)
  revision = saved.revision
  conflict = undefined
  $('save').textContent = accountText('保存工作区')
  status(uiFormat`已保存版本 ${revision}。`)
})

$('load').onclick = () => run(async () => {
  const owner=session
  const {workspaceJSON,workspaceKey,writeWalletLayout}=await import('/workspace.mjs')
  if(session!==owner||walletChanged)throw Error('wallet_account_changed')
  if (!await confirmUI(uiFormat`用 ${session.username} 的账户工作区替换此浏览器的图表工作区？`)) return
  if(session!==owner||walletChanged)throw Error('wallet_account_changed')
  const before = localStorage.getItem(workspaceKey)
  const saved = await request('workspace','GET',undefined,owner)
  if (saved.workspace === null) return status(uiText('此账户还没有保存工作区。'))
  if (localStorage.getItem(workspaceKey) !== before) return status(uiText('浏览器工作区已在其他页面变更，请重新加载。'))
  localStorage.setItem(workspaceKey, workspaceJSON(saved.workspace))
  writeWalletLayout(localStorage,owner?.address,saved.workspace)
  localStorage.setItem('charts.workspace.explicit-save.v1','1')
  revision = saved.revision
  conflict = undefined
  $('save').textContent = accountText('保存工作区')
  status(uiFormat`已加载版本 ${revision}。返回图表查看。`)
})

function refreshWalletChoices(){
 const select=$('wallet-choice'),old=select.value,choices=walletChoices()
 select.replaceChildren(...choices.map(w=>new Option(w.id==='injected'?uiText('浏览器钱包'):w.name,w.id)))
 if(choices.some(w=>w.id===old))select.value=old
 $('wallet-sign-in').disabled=busy||switching||!walletConfig||!choices.length
 $('wallet-unavailable').hidden=!!walletConfig||choices.some(w=>w.provider)
 const help=$('wallet-mobile-help');if(help){help.replaceChildren();help.hidden=!walletConfig||choices.some(w=>w.provider);if(!help.hidden){if(session?.authType==='google'&&!session.address){const p=document.createElement('p');p.textContent=gt('使用 WalletConnect 关联现有账户；钱包内置浏览器可能不共享当前 Google 会话。');help.append(p)}else mountMobileWalletHelp(help,locale)}}
 $('google-sign-in').disabled=busy||switching||!walletConfig?.googleEnabled
 $('google-unavailable').hidden=!walletConfig||!!walletConfig.googleEnabled
}
async function switchAccount(provider,expected,accounts,disconnected=false){
 if(switching||session!==expected||!expected?.address||!disconnected&&accounts?.[0]?.toLowerCase()===expected.address)return
 switching=true;setSession(null);walletChanged=true;refreshWalletChoices()
 status(uiText(disconnected?'已退出。':'请在钱包中确认登录签名。'))
 try{
  const next=await switchWalletSession(provider,accounts,walletConfig.chainIds,request,expected,{disconnected,growth:growthContext(),onConnected:()=>recordGrowth('connected')})
  if(next){setSession(next);observeWallet(provider,next.address);status(uiText('已登录。'))}
  else status(uiText('已退出。'))
 }catch(e){status(e?.code===4001?uiText('已取消钱包签名。'):messages[e?.message]??uiText('钱包登录失败，请重试。'))}
 finally{switching=false;walletChanged=false;refreshWalletChoices()}
}
function observeWallet(provider,address){
 const expected=session
 const changed=accounts=>void switchAccount(provider,expected,accounts)
 const disconnected=()=>void switchAccount(provider,expected,[],true)
 provider.on?.('accountsChanged',changed);provider.on?.('disconnect',disconnected)
 providerCleanup=()=>{provider.removeListener?.('accountsChanged',changed);provider.removeListener?.('disconnect',disconnected)}
}
$('wallet-sign-in').onclick=()=>run(async()=>{
 const linking=session?.authType==='google'&&!session?.address;recordGrowth('click',session)
 const chosen=walletChoices().find(w=>w.id===$('wallet-choice').value)
 const trace=walletLoginTrace(event=>recordGrowth(event,session));trace.stage('provider')
 try{
  if(!chosen||!walletConfig)throw Error('wallet_unavailable')
  const provider=await resolveWallet(chosen,{locale,onStage:trace.stage});if(!provider)throw Error('wallet_unavailable')
  const next=await signInWallet(provider,walletConfig.chainIds,request,{link:linking,growth:growthContext(),onConnected:()=>recordGrowth('connected',session),onStage:trace.stage})
  trace.complete();try{sessionStorage.setItem('charts.wallet.provider',chosen.id)}catch{};if(returnAfterLogin(next))return;setSession(next);observeWallet(provider,next.address);status(uiText('已登录。'))
  refreshWalletChoices()
 }catch(e){trace.fail(e);if(e?.code===4001){status(uiText('已取消钱包签名。'));return}throw e}
})
$('google-sign-in').onclick=()=>{if(walletConfig?.googleEnabled&&!busy){markGoogleLogin(sessionStorage);location.href='/account/api/google-start?return=%2Faccount%2F'}}
walletBenefits($('wallet-benefits'));subscribeWallets(refreshWalletChoices)
run(async () => {
  const initialSession=readPageSession();initialSession.catch(()=>{});
  walletConfig=await request('wallet-config');configureWalletConnect(walletConfig)
  refreshWalletChoices()
  try{
    const next=await initialSession;if(returnAfterLogin(next))return;setSession(next);status(uiText('已登录。'))
    if(session?.address&&session.authType!=='google'){
      let remembered;try{remembered=sessionStorage.getItem('charts.wallet.provider')}catch{}
      const chosen=walletChoices().find(w=>w.id===remembered),expected=session
      if(chosen){
        const provider=await resolveWallet(chosen,{locale,restore:true}).catch(()=>null)
        const accounts=provider?await provider.request({method:'eth_accounts'}).catch(()=>null):null
        if(session===expected&&Array.isArray(accounts)&&accounts[0]?.toLowerCase()!==expected.address){
          await switchAccount(provider,expected,accounts)
        }else if(session===expected&&provider)observeWallet(provider,expected.address)
      }
    }
  }
  catch(error){if(error.message!=='sign_in_required')throw error;setSession(null);status(location.hash==='#login-failed'?uiText('Google 登录失败或已取消，请重试。'):uiText('请选择登录方式。'))}
})

function refreshReference(expected=session) {
  if(referencePending?.owner===expected)return referencePending.promise
  const promise=readReference(expected).finally(()=>{if(referencePending?.promise===promise)referencePending=undefined})
  referencePending={owner:expected,promise}
  return promise
}
async function readReference(expected) {
  if(!expected)return
  try{
    const r=await request('reference-alerts','GET',undefined,expected)
    if(session!==expected)return
    $('reference-summary').textContent=accountText('启用')+' '+r.rules.filter(x=>x.enabled).length+' · '+accountText('已触发')+' '+r.events.length
    $('reference-status').textContent=uiText('后台检查中，数据源 ECB statistics')
    $('reference-rules').replaceChildren(...r.rules.map(x=>{
      const row=document.createElement('p')
      row.textContent=x.currency+' '+x.op+' '+x.threshold+' · '+(x.enabled?uiText('等待触发'):uiText('已停止'))+' · '+x.after_date+uiText(' 后 ')
      if(x.enabled){const b=document.createElement('button');b.textContent=uiText('停止');b.onclick=()=>run(async()=>{await request('reference-cancel','POST',{id:x.id});await refreshReference()});row.append(b)}
      return row
    }))
    $('reference-events').replaceChildren(...r.events.map(x=>{const row=document.createElement('p');row.textContent=x.evidence.identity+' · '+x.evidence.observationDate+' · '+x.evidence.rawValue+uiText(' · 检测 ')+new Date(x.created_ms).toISOString()+' · SHA-256 '+x.evidence.sourceSha256;return row}))
    if(!r.rules.length)$('reference-rules').textContent=accountText('暂无提醒规则。')
    if(!r.events.length)$('reference-events').textContent=accountText('暂无触发记录。')
  }catch(e){if(session===expected)$('reference-status').textContent=uiText('加载失败，请重试');return false}
}
$('reference-form').onsubmit=e=>{e.preventDefault();run(async()=>{const d=Object.fromEntries(new FormData(e.target));await request('reference-alerts','POST',{...d,threshold:Number(d.threshold)});await refreshReference()})}
$('reference-refresh').onclick=()=>run(async()=>refreshReference())

idleClock=mountStandaloneIdle({t:uiText,sessionLookup:false,wallet:!!session?.address,canPause:()=>!busy&&!switching,onResume(){if(session)void refreshReference(session)}})

async function refreshWalletFollows(expected=session,{pull=false,leader,signal}={}){
 const root=$('wallet-follows'),list=$('wallet-follow-list'),back=$('wallet-follow-return');if(!root||!list||!back)return
 const version=++followsVersion
 const active=()=>session===expected&&version===followsVersion&&!signal?.aborted
 let dest;try{dest=sessionStorage.getItem('charts.wallet.follow.return')}catch{}
 const valid=typeof dest==='string'&&/^\/wallet-research\/(?:0x[0-9a-f]{40}\/)?(?:\?[^#]*)?$/.test(dest)
 back.hidden=!valid;if(valid)back.href=dest
 root.hidden=!expected&&!valid
 followsLoading=!!expected
 if(!expected)return
 try{
  if(!pull)await resumePendingFollow((path,method,body)=>request(path,method,body,expected));if(session!==expected)return
  const d=await request('wallet-follows','GET',undefined,expected);if(session!==expected)return
  if(!pull)void mountFollowInbox({root:$('wallet-follow-inbox'),compact:true,zh:String(locale).startsWith('zh'),request:(path,method,body)=>request(path,method,body,expected),active:()=>session===expected}).then(update=>{if(session===expected)inboxRefresh=update})
  // "My follows": alert status, replication and leader-vs-me positions per followed wallet.
  if(!active())return false
  const rows=document.createDocumentFragment()
  const previousBodies=pull?new Map([...list.querySelectorAll('[data-follow-address]')].map(card=>[card.dataset.followAddress,card.querySelector('.follow-body')])):null
  await mountFollowPanel({root:rows,active,previousBodies,selectedLeader:leader,wallets:d.wallets,me:expected.address??null,zh:String(locale).startsWith('zh'),request:(path,method,body)=>request(path,method,body,expected),refresh:()=>refreshWalletFollows(expected)})
  if(!active())return false
  for(const card of rows.querySelectorAll('[data-follow-address]')){
   const address=card.dataset.followAddress,prior=previousBodies?.get(address)
   if(prior&&address!==leader)card.querySelector('.follow-body').replaceWith(prior)
  }
  list.replaceChildren(rows)
 }catch{if(active()&&!list.childNodes.length)list.textContent=uiText('加载失败，请重试');return false}
 finally{if(version===followsVersion)followsLoading=false}
}

installPullRefresh(workspace,{locale:()=>locale,resolve(target){
 if(!session||busy||switching||walletChanged)return
 const owner=session
 const reference=target.closest('#reference-details[open]')
 if(reference)return {key:'reference:'+owner.binding,surface:reference,refresh:()=>refreshReference(owner)}
 const surface=target.closest('[data-follow-address],#wallet-follow-inbox,#wallet-follows')
 if(!surface||followsLoading)return
 if(surface.id==='wallet-follow-inbox')return inboxRefresh&&{key:'inbox:'+owner.binding,surface,refresh:inboxRefresh}
 const leader=surface.dataset.followAddress
 return {key:'follows:'+owner.binding+':'+(leader??''),surface,refresh:signal=>refreshWalletFollows(owner,{pull:true,leader,signal})}
}})

// Keep both authentication methods above the wallet-provider explanation.
{const google=document.getElementById('google-login'),wallet=document.getElementById('wallet-login');if(google&&wallet)wallet.before(google);mountIANavigation()}
