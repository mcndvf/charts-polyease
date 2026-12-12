import {renderSignedIdentity,renderGuestIdentity,showIdentityDialog} from './wallet-identity-popup.mjs?v=wallet-guest-popup-20261207'
import {loginURL,googleLoginPending} from './login-entry.mjs'
import {walletLoginTrace} from './wallet-diagnostics.mjs'
import {buildWalletOpeningLink} from './deeplink.mjs'
import {setActionIcon} from './ui-action-icons.mjs'
import {sessionRetryDelay} from './v3/session-reader.mjs'
import {installModalPolicy,dismissModal} from './modal-policy.mjs'
import {gt,tradeSummary,createReferralPanel,recordGrowth,growthContext} from './wallet-growth.mjs'
import {t,locale,saveNotificationLocale} from './i18n/runtime.mjs'

// Keep authentication and cloud-workspace conflict resolution on the existing
// account API. The home page only combines the entry points.
export function mountConnection({isConnected,connectMarket,disconnectMarket,flush,notice,onSession=()=>{},onIdentity=()=>{},prepareWalletRestore=()=>{},isSleeping=()=>false,getTradeState=()=>({}),focusTrades=()=>{},openTradeMarket=()=>false,tradeMarketLabel=coin=>coin,openReadOnly=()=>{},openAssets=null,openingContext=()=>null,openingURL=()=>null,openTradeSetup=null,mountLookup=null,now=Date.now,loadWalletModule=()=>{const moduleURL='/account/wallet.mjs?v=wallet-guest-popup-20261207';return import(moduleURL)}}){
 const button=document.getElementById('connect'),dialog=document.getElementById('connection-dialog'),body=document.getElementById('connection-body')
 let walletExpanded=false,lookupForm=null;let session=null,busy=false,checked=false,epoch=0,cleanup=null,wallets=null,config=null,loadingWallets=null,restoreJob=null,lastGuestCheck=0,resumePending=false,sessionRetryAt=0
 const request=async(path,method='GET',data,expected=session)=>{
  const headers={...(expected?.binding?{'X-Charts-Session':expected.binding}:{}),...(data===undefined?{}:{'Content-Type':'application/json'})}
  const r=await fetch('/account/api/'+path,{method,headers,cache:'no-store',body:data===undefined?undefined:JSON.stringify(data),signal:AbortSignal.timeout(15000)})
  const result=await r.json();if(!r.ok)throw Object.assign(Error(result.error??'request_failed'),{status:r.status,retryAfter:r.headers.get('Retry-After')});return result
 }
 const referral=createReferralPanel({session:()=>session,getProvider:async expected=>{await loadWallets();return wallets?.referralProvider(expected.address,{locale})},onUpdate:()=>{if(dialog.open&&!busy)paint()}})
 const tip=document.getElementById('personal-trades-status'),tipText=document.getElementById('personal-trades-text'),tipClose=document.getElementById('personal-trades-dismiss');let dismissed=false;try{dismissed=localStorage.getItem('charts.trades.tip.dismissed')==='1'}catch{}
 const updateTrade=()=>{const info=getTradeState();if(tip){tip.hidden=!!dismissed||!session?.address;const text=(info.tracking&&info.active?gt('我的交易')+' · ':'')+tradeSummary(info);if(tipText.textContent!==text)tipText.textContent=text;if(!tipClose.title){tipClose.title=gt('关闭引导');tipClose.setAttribute('aria-label',gt('关闭引导'))}}if(session?.address&&info.status?.ready===info.status?.accounts&&info.status?.ready>0&&!info.status?.discoveryPending&&!info.status?.catalogError&&!info.status?.errors)recordGrowth('activated',session);}
 if(tipClose)tipClose.onclick=()=>{dismissed=true;try{localStorage.setItem('charts.trades.tip.dismissed','1')}catch{};updateTrade()};if(tipText)tipText.onclick=()=>{if(session?.address)focusTrades();else button.click()}
 recordGrowth('visit');recordGrowth('exposure');
 const setSession=(next,{deferWallet=false}={})=>{
  cleanup?.();cleanup=null;if(!next?.address||next.address!==session?.address)resumePending=false;session=next;if(!deferWallet)queueMicrotask(()=>{if(session===next)onIdentity(next)});onSession(deferWallet?null:next?.address??null,deferWallet?null:next);referral.reset(next);updateTrade();if(next?.address&&!deferWallet)recordGrowth('wallet_visit',next)
  window.dispatchEvent(new CustomEvent('charts:acquisition-session',{detail:{binding:next?.binding??null,address:next?.address??null}}))
  const address=next?.address
  setActionIcon(button,address?'wallet':'account',address?address.slice(0,6)+'…'+address.slice(-4):next?gt('账户'):gt('登录'))
  button.classList.toggle('primary',!next)
  button.title=(address?gt('钱包'):next?gt('账户'):gt('登录'))+(next?' · '+(address??next.username??''):'')
  button.setAttribute('aria-label',button.title)
  button.dataset.authenticated=String(!!next);button.dataset.wallet=String(!!address)
  button.setAttribute('aria-haspopup','dialog');button.setAttribute('aria-controls','connection-dialog');button.setAttribute('aria-expanded',String(!!dialog.open))
  document.getElementById('connection-title').textContent=address?gt('钱包'):next?gt('账户'):gt('登录')
  if(next?.binding&&next.notificationLocale!==locale)void saveNotificationLocale(locale,next.binding).catch(()=>{})
 }
 async function switchAccount(provider,expected,accounts,disconnected=false){
  if(isSleeping()||session!==expected||busy||!expected?.address||!disconnected&&accounts?.[0]?.toLowerCase()===expected.address)return
  ++epoch;busy=true
  // Invalidate the old wallet locally before any asynchronous logout/signature.
  setSession(null);checked=true;if(dialog.open)paint()
  notice(disconnected?t('已退出。'):t('请在钱包中确认登录签名。'))
  if(!disconnected&&dialog.open){const status=body.querySelector('.connection-feedback');if(status)status.textContent=t('请在钱包中确认登录签名。')}
  try{
   await loadWallets()
   const next=await wallets.switchWalletSession(provider,accounts,config.chainIds,request,expected,{disconnected,growth:growthContext(),onConnected:()=>recordGrowth('connected')})
   if(!next){notice(t('已退出。'));if(dialog.open){const status=body.querySelector('.connection-feedback');if(status)status.textContent=t('已退出。');paint()}return}
   setSession(next);observe(provider,next)
   if(dialog.open)dialog.close()
   notice(t('已登录。'));dismissed=false;updateTrade()
   if(!isConnected())void connectMarket()
  }catch(e){
   const message=errorText(e);notice(message,true)
   if(!disconnected&&!dialog.open){paint();showIdentityDialog(dialog,button)}
   if(dialog.open){walletExpanded=true;paint();const status=body.querySelector('.connection-feedback');if(status)status.textContent=message}
  }finally{busy=false;if(dialog.open)paint()}
 }
 function observe(provider,expected){
  cleanup?.();cleanup=null
  let active=true
  const change=accounts=>{if(!active||isSleeping())return;if(resumePending){if(!accounts?.[0])return;resumePending=false}void switchAccount(provider,expected,accounts)}
  const disconnect=()=>{if(active&&!resumePending)void switchAccount(provider,expected,[],true)}
  provider.on?.('accountsChanged',change);provider.on?.('disconnect',disconnect)
  cleanup=()=>{active=false;provider.removeListener?.('accountsChanged',change);provider.removeListener?.('disconnect',disconnect)}
 }
 async function loadWallets(){
  if(loadingWallets)return loadingWallets
  if(wallets&&config)return
  loadingWallets=(async()=>{
   await Promise.allSettled([request('wallet-config').then(value=>{config=value}),!wallets?loadWalletModule().then(value=>{wallets=value;wallets.subscribeWallets(()=>{if(dialog.open&&!busy)paint()})}):Promise.resolve()]);wallets?.configureWalletConnect(config)
  })().catch(()=>{}).finally(()=>{loadingWallets=null;if(dialog.open)paint()})
  return loadingWallets
 }
 // Guest visits get 204 instead of a 401 that every first page load logged as a
 // console error; the caller still sees the same sign-in-required outcome.
 async function probeSession(){
  const r=await fetch('/account/api/session',{cache:'no-store',headers:{'X-Charts-Session-Probe':'1'},signal:AbortSignal.timeout(15000)})
  if(r.status===204)throw Object.assign(Error('sign_in_required'),{status:401})
  const result=await r.json();if(!r.ok)throw Object.assign(Error(result.error??'request_failed'),{status:r.status,retryAfter:r.headers.get('Retry-After')});return result
 }
 function restore({force=false}={}){
  if(busy||isSleeping()||now()<sessionRetryAt)return
  if(!force&&!session&&checked&&now()-lastGuestCheck<5000)return restoreJob
  if(!restoreJob){const job=restoreSession().finally(()=>{if(restoreJob===job)restoreJob=null});restoreJob=job}
  return restoreJob
 }
 async function restoreSession(){
  if(busy)return
  const generation=++epoch,previous=session
  try{
   const next=await probeSession()
   if(generation!==epoch||busy)return
   checked=true;sessionRetryAt=0
   if(previous?.binding!==next.binding||previous?.address!==next.address||previous?.authType!==next.authType){
    setSession(next,{deferWallet:true})
   }
   const expected=session
   // Warm only the public venue catalogue while the wallet provider verifies
   // identity. Personal reads still wait for the existing identity checks.
   if(expected?.address&&previous?.binding!==expected.binding)void Promise.resolve().then(prepareWalletRestore).catch(()=>{})
   // Public candle and quote loading must not wait for an extension's
   // account RPC, WalletConnect restore, or a new wallet sign-in signature.
   // Personal account feeds still wait for the original identity checks below.
   if(previous?.binding!==next.binding&&!isConnected())void connectMarket()
   if(expected?.address&&expected.authType!=='google'&&(!cleanup||resumePending)){
     await loadWallets()
     if(generation!==epoch||session!==expected)return
     let remembered;try{remembered=sessionStorage.getItem('charts.wallet.provider')}catch{}
     const chosen=wallets?.walletChoices().find(w=>w.id===remembered)
     if(chosen){
      const provider=await wallets.resolveWallet(chosen,{locale,restore:true}).catch(()=>null)
      const accounts=provider?await provider.request({method:'eth_accounts'}).catch(()=>null):null
      if(generation!==epoch||session!==expected)return
      // A sleeping browser/phone may temporarily expose no accounts. Keep
      // the server-verified identity for read-only feeds; signing still
      // requires the existing provider/address verification.
      // Retry provider restoration on subsequent focus if still unavailable.
      if(!resumePending||Array.isArray(accounts)&&accounts[0]){
       resumePending=false
       if(Array.isArray(accounts)&&accounts[0]?.toLowerCase()!==next.address){await switchAccount(provider,expected,accounts);return}
      }
      if(provider)observe(provider,expected)
     }
   }
   if(generation===epoch&&session===expected){onSession(expected?.address??null,expected);onIdentity(expected);updateTrade();if(expected?.address){recordGrowth('wallet_visit',expected);const url=new URL(location.href);if(url.searchParams.get('wallet_permissions')==='1'){url.searchParams.delete('wallet_permissions');history.replaceState(history.state,'',url.pathname+url.search+url.hash);if(openTradeSetup)void openTradeSetup(expected)}const kind=url.searchParams.get('wallet_funds');if(['deposit','withdraw'].includes(kind)){url.searchParams.delete('wallet_funds');history.replaceState(history.state,'',url.pathname+url.search+url.hash);const {openWalletFunds}=await import('./wallet-funds-entry.mjs');void openWalletFunds(kind,{session:expected,getProvider:async()=>{const signed=await fundingSigner();return signed?.provider??null},isCurrent:()=>session?.binding===expected.binding&&session?.address===expected.address})}}}
  }catch(e){if(generation===epoch){if(e.status===429)sessionRetryAt=now()+sessionRetryDelay(e,now());else if(e.status===401){checked=true;lastGuestCheck=now();sessionRetryAt=0;setSession(null)}}}
  if(dialog.open)paint()
 }
 const errorText=e=>e?.message==='wallet_already_linked'?gt('此钱包已属于其他账户，不能自动合并。'):e?.code===4001?t('已取消钱包签名。'):e?.message==='wallet_account_changed'?t('钱包账户已切换，请重新登录。'):t('钱包登录失败，请重试。')
 async function login(chosen){
  if(busy||!wallets||!config)return
  const generation=++epoch;const linking=session?.authType==='google'&&!session?.address;busy=true;const status=body.querySelector('.connection-feedback');if(status)status.textContent='';paint()
  recordGrowth(linking?'link_wallet_choice':'wallet_choice',session)
  const trace=walletLoginTrace(event=>recordGrowth(event,session));trace.stage('provider')
  try{
   const provider=await wallets.resolveWallet(chosen,{locale,onStage:trace.stage});if(!provider)throw Error('wallet_unavailable')
   const next=await wallets.signInWallet(provider,config.chainIds,request,{link:linking,growth:growthContext(),onConnected:()=>recordGrowth('connected',session),onStage:trace.stage})
   trace.complete();if(generation!==epoch)return
   if(linking)recordGrowth('wallet_linked',session)
   setSession(next);checked=true
   try{sessionStorage.setItem('charts.wallet.provider',chosen.id)}catch{}
   observe(provider,next);dialog.close();dismissed=false;try{localStorage.removeItem('charts.trades.tip.dismissed')}catch{};updateTrade();focusTrades()
   if(!isConnected())void connectMarket()
  }catch(e){trace.fail(e);recordGrowth(e?.message==='wallet_unavailable'?'wallet_no_wallet':e?.code===4001?'wallet_rejected':'wallet_failed',session);notice(errorText(e),true);body.querySelector('.connection-feedback').textContent=errorText(e)}
  finally{busy=false;if(dialog.open)paint()}
 }
 async function logout(){
  if(busy||!session)return
  const expected=session;++epoch;busy=true
  try{await request('logout','POST',undefined,expected);setSession(null);try{if(sessionStorage.getItem('charts.wallet.provider')===wallets?.WALLETCONNECT_ID){sessionStorage.removeItem('charts.wallet.provider');void wallets.disconnectPhoneWallet()}}catch{};dialog.close();notice(t('已退出。'))}
  catch(e){notice(t('操作失败，请重试。'),true)}
  finally{busy=false;if(dialog.open)paint()}
 }
 function paint(){
  const feedback=body.querySelector('.connection-feedback')?.textContent??''
  const status=document.createElement('p');status.className='connection-feedback';status.setAttribute('role','status');status.textContent=feedback
  const text=document.createElement('p');text.className='muted';text.textContent=session?(session.address??session.username):gt('钱包签名仅验证身份，不授权资金或交易。')
  const opening=openingContext(),guest=!session&&!opening
  dialog.classList.toggle('signed-identity-popup',!!session&&!opening)
  dialog.classList.toggle('guest-identity-popup',guest)
  const focused=document.activeElement,restoreLookup=lookupForm?.contains(focused)
  body.replaceChildren()
  if(session&&!opening){const expected=session;renderSignedIdentity(body,{session,referral,busy,navigate:url=>{flush();location.href=url},portfolio:openAssets?()=>{dialog.close();openAssets()}:null,tradeSetup:()=>{dialog.close();void openTradeSetup?.(session)},logout,funds:{getProvider:async owner=>{await loadWallets();return session?.binding===owner.binding&&session?.address===owner.address?wallets?.fundingProvider(owner.address,{locale}):null},isCurrent:()=>session?.binding===expected.binding&&session?.address===expected.address}});body.append(status);return}
  if(guest){
   if(wallets&&config&&!wallets.walletChoices().some(w=>w.provider))recordGrowth('wallet_no_injected',session)
   if(!lookupForm&&mountLookup){mountLookup(body);lookupForm=body.querySelector('.wallet-lookup')}
   const choices=wallets?.walletChoices()??[]
   renderGuestIdentity(body,{choices,ready:!!(wallets&&config),busy,login,google:()=>{flush();location.href='/account/api/google-start'},googleEnabled:!!config?.googleEnabled,legacy:()=>{flush();location.href=loginURL(location.pathname+location.search+location.hash)},feedback,lookup:lookupForm,help:wallets&&config&&!choices.some(w=>w.provider)&&(matchMedia('(pointer: coarse)').matches||/Android|iPhone|iPad|iPod/i.test(navigator.userAgent))?host=>wallets.mountMobileWalletHelp(host,locale):null})
   if(restoreLookup&&focused?.isConnected)focused.focus({preventScroll:true})
   return
  }
  body.append(text)
  function action(id,label,run,primary=false,disabled=false,parent=body){
   const b=document.createElement('button');b.type='button';b.id=id;b.textContent=gt(label);b.className=primary?'primary':'';b.disabled=busy||disabled;b.onclick=run;parent.append(b);return b
  }
  const linking=session?.authType==='google'&&!session?.address
  if(opening){const title=document.createElement('strong');title.textContent=opening.coin+' · '+t(opening.side==='long'?'买入 / 做多':'卖出 / 做空');const p=document.createElement('p');p.textContent=t('连接成功后自动恢复此订单，不会自动下单。');body.append(title,p)}
  if(linking){const h=document.createElement('strong');h.className='connection-link-headline';h.textContent=opening?t('关联钱包并继续'):gt('关联 HL 钱包，查看我的历史成交');const p=document.createElement('p');p.textContent=gt('关联钱包后保留现有 Google 账户、图表和提醒。');body.append(h,p);recordGrowth('link_prompt_shown',session)}
  if(!session||linking){
   const choices=wallets?.walletChoices()??[]
   if(wallets&&config&&!choices.some(w=>w.provider))recordGrowth('wallet_no_injected',session)
   const options=document.createElement('div');options.id='connection-wallet-options';options.className='connection-wallet-options';options.hidden=guest&&!walletExpanded;body.append(options)
   if(choices.length){for(const w of choices)action('connection-wallet-'+choices.indexOf(w),w.id==='injected'?'浏览器钱包':w.name,()=>login(w),!guest,!config,options)}
   else if(!wallets)action('connection-wallet-help',loadingWallets?'正在检查会话…':'连接钱包',()=>{flush();location.href='/account/'},true,!!loadingWallets,options)
   if(wallets&&config&&!choices.some(w=>w.provider)){if(linking){const p=document.createElement('p');p.textContent=gt('使用 WalletConnect 关联现有账户；钱包内置浏览器可能不共享当前 Google 会话。');options.append(p)}else if(matchMedia('(pointer: coarse)').matches||/Android|iPhone|iPad|iPod/i.test(navigator.userAgent))wallets.mountMobileWalletHelp(options,locale,openingURL()??(opening?buildWalletOpeningLink({...opening,base:location.origin+'/'}):null))}
   if(!session){action('connection-google','使用 Google 账号登录',()=>{flush();location.href='/account/api/google-start'},false,!config?.googleEnabled);const p=document.createElement('p');p.className='muted';p.textContent=opening?t('Google 登录后仍需关联交易钱包。'):gt('Google 登录也可保存工作区和提醒。');body.append(p);action('connection-account','已有 Charts 密码账户',()=>{flush();location.href='/account/'})}
  }
  if(session){
   if(session.address){referral.render(body);if(openTradeSetup)action('connection-trade-setup','交易授权',()=>{dialog.close();void openTradeSetup(session)},true)}
   action('connection-sync','账户与同步',()=>{flush();location.href='/account/'},!session.address&&!linking)
   action('connection-notifications','通知设置',()=>{flush();location.href='/account/#notifications'})
   action('connection-logout','退出',logout)
  }
  body.append(status)
 }
 button.onclick=()=>{
  if(dialog.open){dialog.close();return}
  walletExpanded=false;lookupForm=null;if(!session?.address)recordGrowth('click',session);paint();showIdentityDialog(dialog,button)
  if((!session||session.authType==='google'&&!session.address)&&!config)void loadWallets()
  if(!session&&!busy)void restore({force:true})
 }
 document.getElementById('connection-close').onclick=()=>dialog.close()
 setSession(null)
 const returnURL=new URL(location.href);if(returnURL.searchParams.get('google_login')==='failed'){if(googleLoginPending(sessionStorage)){location.replace('/account/#login-failed')}returnURL.searchParams.delete('google_login');history.replaceState(null,'',returnURL);notice(t('Google 登录失败或已取消，请重试。'),true)}
 void restore()
 addEventListener('pageshow',e=>{if(e.persisted)void restore({force:true})})
 addEventListener('focus',()=>{void restore()})
 async function fundingSigner(){const s=session;if(!s?.address)return null;await loadWallets();const provider=await wallets?.fundingProvider(s.address,{locale});return provider&&session?.binding===s.binding&&session?.address===s.address?{provider,address:s.address}:null}
 async function signer(){const s=session;if(!s?.address)return null;await loadWallets();const provider=await wallets?.referralProvider(s.address,{locale});return provider&&session===s?{provider,address:s.address}:null}
 const marketButton=document.getElementById('market-connection');const updateMarketButton=()=>{if(marketButton)marketButton.textContent=gt(isConnected()?'断开行情':'连接行情')};if(marketButton){marketButton.onclick=()=>{void Promise.resolve(isConnected()?disconnectMarket():connectMarket()).finally(updateMarketButton)};updateMarketButton()}
 return {get busy(){return busy},get identity(){return session},pause(){resumePending=!!session?.address;++epoch;cleanup?.();cleanup=null;restoreJob=null},restore:()=>restore({force:true}),update(){updateMarketButton();if(dialog.open&&!busy)paint()},updateTrade,signer,fundingSigner,openTradeMarket}
}
