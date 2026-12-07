import {ensureIdentityDialog,showIdentityDialog,renderSignedIdentity,renderGuestIdentity} from './wallet-identity-popup.mjs?v=wallet-guest-popup-20261207'
import {createReferralPanel,gt,recordGrowth,growthContext} from './wallet-growth.mjs'
import {readPageSession} from './page-session.mjs'
import {locale} from './i18n/runtime.mjs'
import {setActionIcon} from './ui-action-icons.mjs'
import {loginURL,rememberLoginReturn,markGoogleLogin} from './login-entry.mjs'

export function mountSecondaryWalletPopup(anchor){
 let session=null,dialog=null,busy=false,revision=0,initialized=false,feedback='',wallets=null,config=null,loading=null,cleanup=null,observed=null,restoring=null
 const accountPage=location.pathname==='/account/'
 const getWallets=()=>{const url='/account/wallet.mjs?v=wallet-guest-popup-20261207';return import(url)}
 const request=async(path,method='GET',data,expected=session)=>{
  const r=await fetch('/account/api/'+path,{method,headers:{...(expected?.binding?{'X-Charts-Session':expected.binding}:{}),...(data===undefined?{}:{'Content-Type':'application/json'})},body:data===undefined?undefined:JSON.stringify(data),cache:'no-store',signal:AbortSignal.timeout(15000)})
  const result=await r.json();if(!r.ok)throw Object.assign(Error(result.error??'request_failed'),{status:r.status})
  return result
 }
 async function loadWallets(){
  if(wallets&&config)return
  if(!loading)loading=Promise.all([getWallets(),request('wallet-config')]).then(([w,c])=>{wallets=w;config=c;wallets.configureWalletConnect(config);wallets.subscribeWallets(()=>{if(dialog?.open&&!busy)paint()})}).finally(()=>{loading=null})
  return loading
 }
 function publish(next){update(next);referral.reset(next);window.dispatchEvent(new CustomEvent('charts:acquisition-session',{detail:{binding:next?.binding??null,address:next?.address??null}}))}
 function errorText(e){return gt(e?.code===4001?'已取消钱包签名。':e?.message==='wallet_account_changed'?'钱包账户已切换，请重新登录。':'钱包登录失败，请重试。')}
 function open(){dialog=ensureIdentityDialog();paint();if(!dialog.open)showIdentityDialog(dialog,anchor)}
 function remember(chosen){try{sessionStorage.setItem('charts.wallet.provider',chosen.id)}catch{}}
 async function login(chosen){
  if(busy||!wallets||!config)return
  busy=true;++revision;feedback=gt('请在钱包中确认登录签名。');paint()
  try{
   const provider=await wallets.resolveWallet(chosen,{locale});if(!provider)throw Error('wallet_unavailable')
   const next=await wallets.signInWallet(provider,config.chainIds,request,{growth:growthContext(),onConnected:()=>recordGrowth('connected')})
   remember(chosen);publish(next);if(accountPage){location.reload();return}observe(provider,next);dialog.close()
  }catch(e){feedback=errorText(e);open()}
  finally{busy=false;if(dialog?.open)paint()}
 }
 async function switchAccount(provider,expected,accounts,disconnected=false){
  if(busy||session?.binding!==expected.binding||!expected.address||(!disconnected&&accounts?.[0]?.toLowerCase()===expected.address))return
  busy=true;++revision;publish(null);feedback=disconnected?'':gt('请在钱包中确认登录签名。')
  if(!disconnected)open()
  try{
   const next=await wallets.switchWalletSession(provider,accounts,config.chainIds,request,expected,{disconnected,growth:growthContext(),onConnected:()=>recordGrowth('connected')})
   if(next){publish(next);observe(provider,next);if(dialog?.open)dialog.close()}
   else if(dialog?.open){feedback=gt('已退出。');paint()}
  }catch(e){feedback=errorText(e);if(!disconnected)open()}
  finally{busy=false;if(dialog?.open)paint()}
 }
 function observe(provider,expected){
  cleanup?.();observed=expected.binding
  let active=true
  const changed=a=>{if(active)void switchAccount(provider,expected,a)}
  const disconnected=()=>{if(active)void switchAccount(provider,expected,[],true)}
  provider.on?.('accountsChanged',changed);provider.on?.('disconnect',disconnected)
  cleanup=()=>{active=false;provider.removeListener?.('accountsChanged',changed);provider.removeListener?.('disconnect',disconnected);observed=null}
 }
 async function restoreProvider(expected){
  if(accountPage||busy||!expected?.address||expected.authType==='google'||observed===expected.binding||restoring)return
  restoring=(async()=>{
   await loadWallets()
   let remembered;try{remembered=sessionStorage.getItem('charts.wallet.provider')}catch{}
   const choices=wallets.walletChoices(),chosen=choices.find(w=>w.id===remembered)
   if(chosen){
    const provider=await wallets.resolveWallet(chosen,{locale,restore:true}).catch(()=>null)
    const accounts=await provider?.request({method:'eth_accounts'}).catch(()=>null)
    if(busy||session?.binding!==expected.binding||!provider)return
    if(Array.isArray(accounts)&&accounts[0]?.toLowerCase()!==expected.address)await switchAccount(provider,expected,accounts)
    else observe(provider,expected)
   }else for(const w of choices.filter(w=>w.provider)){
    const accounts=await w.provider.request({method:'eth_accounts'}).catch(()=>[])
    if(busy||session?.binding!==expected.binding)return
    if(accounts?.[0]?.toLowerCase()===expected.address){remember(w);observe(w.provider,expected);break}
   }
  })().catch(()=>{}).finally(()=>{restoring=null})
  return restoring
 }
 function google(){
  // Reuse the existing account-page return validation, including deep links.
  rememberLoginReturn(loginURL(location.pathname+location.search+location.hash).slice('/account/'.length),sessionStorage)
  markGoogleLogin(sessionStorage);location.assign('/account/api/google-start?return=%2Faccount%2F')
 }

 const referral=createReferralPanel({session:()=>session,getProvider:async expected=>{
  const [wallets,config]=await Promise.all([getWallets(),request('wallet-config')]);wallets.configureWalletConnect(config)
  if(session?.binding!==expected.binding||session?.address!==expected.address)return null
  return wallets.referralProvider(expected.address,{locale})
 },onUpdate:()=>{if(dialog?.open)paint()}})
 function update(next){
  const changed=session?.binding!==next?.binding||session?.address!==next?.address
  if(changed){cleanup?.();cleanup=null}
  session=next?.binding?next:null
  const address=session?.address
  anchor.href=session?'/account/':loginURL(location.pathname+location.search+location.hash)
  setActionIcon(anchor,address?'wallet':'account',address?address.slice(0,6)+'…'+address.slice(-4):session?gt('账户'):gt('登录'))
  anchor.classList.toggle('site-signed-in',!!session)
  anchor.title=(address?gt('钱包'):session?gt('账户'):gt('登录'))+(session?' · '+(address??session.username??''):'')
  anchor.setAttribute('aria-label',anchor.title)
  anchor.setAttribute('aria-haspopup','dialog');anchor.setAttribute('aria-controls','connection-dialog');anchor.setAttribute('aria-expanded',String(!!dialog?.open))
  if(changed&&dialog?.open){referral.reset(session);paint()}
 }
 async function refresh(){
  if(busy)return
  const token=++revision
  try{const next=await readPageSession();if(token===revision){update(next);void restoreProvider(next)}}
  catch(e){if(token===revision&&e.status===401&&e.message!=='session_changed')update(null)}
  finally{if(token===revision)initialized=true}
 }
 function navigate(url){dialog.close();location.assign(url)}
 async function logout(){
  if(busy||!session)return
  const expected=session,local=document.getElementById('logout')
  if(location.pathname==='/account/'&&local){dialog.close();local.click();return}
  busy=true;feedback='';paint()
  try{
   await request('logout','POST',undefined,expected)
   update(null);referral.reset(null)
   try{const wallets=await getWallets();if(sessionStorage.getItem('charts.wallet.provider')===wallets.WALLETCONNECT_ID){sessionStorage.removeItem('charts.wallet.provider');void wallets.disconnectPhoneWallet()}}catch{}
   window.dispatchEvent(new CustomEvent('charts:acquisition-session',{detail:{binding:null,address:null}}))
   location.reload()
  }catch{feedback=gt('操作失败，请重试。')}
  finally{busy=false;if(dialog?.open)paint()}
 }
 function paint(){
  if(!dialog)return
  const expected=session,body=dialog.querySelector('#connection-body');body.replaceChildren()
  if(!session){
   const choices=wallets?.walletChoices()??[]
   renderGuestIdentity(body,{choices,ready:!!(wallets&&config),busy,login,google,googleEnabled:!!config?.googleEnabled,legacy:()=>navigate(loginURL(location.pathname+location.search+location.hash)),feedback,help:wallets&&config&&!choices.some(w=>w.provider)&&(matchMedia('(pointer: coarse)').matches||/Android|iPhone|iPad|iPod/i.test(navigator.userAgent))?host=>wallets.mountMobileWalletHelp(host,locale):null})
   return
  }
  renderSignedIdentity(body,{session,referral,busy,navigate,tradeSetup:()=>navigate('/?wallet_permissions=1'),logout,funds:{open:document.querySelector('meta[http-equiv="Content-Security-Policy"]')?kind=>navigate('/?wallet_funds='+kind):null,getProvider:async expected=>{const [wallets,config]=await Promise.all([getWallets(),request('wallet-config')]);wallets.configureWalletConnect(config);if(session?.binding!==expected.binding||session?.address!==expected.address)return null;return wallets.fundingProvider(expected.address,{locale})},isCurrent:()=>session?.binding===expected.binding&&session?.address===expected.address}})
  if(feedback){const status=document.createElement('p');status.setAttribute('role','status');status.textContent=feedback;body.append(status)}
 }
 anchor.addEventListener('click',e=>{
  if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
  e.preventDefault()
  dialog=ensureIdentityDialog();if(dialog.open){dialog.close();return}
  feedback='';referral.reset(session);open()
  if(!session){recordGrowth('click');void loadWallets().then(()=>{if(dialog.open)paint()}).catch(()=>{feedback=gt('钱包登录失败，请重试。');if(dialog.open)paint()})}
  if(!initialized&&!busy)void refresh()
 })
 window.addEventListener('charts:acquisition-session',e=>{
  if(busy)return
  ++revision
  update(e.detail?.binding===session?.binding?{...session,...e.detail}:e.detail);initialized=true
  if(e.detail?.binding)void refresh()
 })
 window.addEventListener('focus',()=>void refresh())
 window.addEventListener('pageshow',e=>{if(e.persisted)void refresh()})
 document.addEventListener('charts:locale-changed',()=>{update(session);if(dialog?.open)paint()})
 update(null);void refresh()
}
