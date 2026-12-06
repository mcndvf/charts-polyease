import {ensureIdentityDialog,showIdentityDialog,renderSignedIdentity} from './wallet-identity-popup.mjs'
import {createReferralPanel,gt} from './wallet-growth.mjs'
import {readPageSession} from './page-session.mjs'
import {locale} from './i18n/runtime.mjs'
import {setActionIcon} from './ui-action-icons.mjs'
import {loginURL} from './login-entry.mjs'

export function mountSecondaryWalletPopup(anchor){
 let session=null,dialog=null,busy=false,revision=0,initialized=false,feedback=''
 const getWallets=()=>{const url='/account/wallet.mjs';return import(url)}
 const request=async(path,method='GET',expected=session)=>{
  const r=await fetch('/account/api/'+path,{method,headers:expected?.binding?{'X-Charts-Session':expected.binding}:{},cache:'no-store',signal:AbortSignal.timeout(15000)})
  if(!r.ok)throw Object.assign(Error('request_failed'),{status:r.status})
  return r.json()
 }
 const referral=createReferralPanel({session:()=>session,getProvider:async expected=>{
  const [wallets,config]=await Promise.all([getWallets(),request('wallet-config')]);wallets.configureWalletConnect(config)
  if(session?.binding!==expected.binding||session?.address!==expected.address)return null
  return wallets.referralProvider(expected.address,{locale})
 },onUpdate:()=>{if(dialog?.open)paint()}})
 function update(next){
  const changed=session?.binding!==next?.binding||session?.address!==next?.address
  session=next?.binding?next:null
  const address=session?.address
  anchor.href=session?'/account/':loginURL(location.pathname+location.search+location.hash)
  setActionIcon(anchor,address?'wallet':'account',address?address.slice(0,6)+'…'+address.slice(-4):session?gt('账户'):gt('登录'))
  anchor.classList.toggle('site-signed-in',!!session)
  anchor.title=(address?gt('钱包'):session?gt('账户'):gt('登录'))+(session?' · '+(address??session.username??''):'')
  anchor.setAttribute('aria-label',anchor.title)
  if(session){anchor.setAttribute('aria-haspopup','dialog');anchor.setAttribute('aria-controls','connection-dialog');anchor.setAttribute('aria-expanded',String(!!dialog?.open))}
  else{anchor.removeAttribute('aria-haspopup');anchor.removeAttribute('aria-controls');anchor.removeAttribute('aria-expanded')}
  if(changed&&dialog?.open){dialog.close();feedback='';referral.reset(null)}
 }
 async function refresh(){
  const token=++revision
  try{const next=await readPageSession();if(token===revision)update(next)}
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
   await request('logout','POST',expected)
   update(null);referral.reset(null)
   try{const wallets=await getWallets();if(sessionStorage.getItem('charts.wallet.provider')===wallets.WALLETCONNECT_ID){sessionStorage.removeItem('charts.wallet.provider');void wallets.disconnectPhoneWallet()}}catch{}
   window.dispatchEvent(new CustomEvent('charts:acquisition-session',{detail:{binding:null,address:null}}))
   location.reload()
  }catch{feedback=gt('操作失败，请重试。')}
  finally{busy=false;if(dialog?.open)paint()}
 }
 function paint(){
  if(!dialog||!session)return
  const expected=session,body=dialog.querySelector('#connection-body');body.replaceChildren()
  renderSignedIdentity(body,{session,referral,busy,navigate,tradeSetup:()=>navigate('/?wallet_permissions=1'),logout,funds:{open:document.querySelector('meta[http-equiv="Content-Security-Policy"]')?kind=>navigate('/?wallet_funds='+kind):null,getProvider:async expected=>{const [wallets,config]=await Promise.all([getWallets(),request('wallet-config')]);wallets.configureWalletConnect(config);if(session?.binding!==expected.binding||session?.address!==expected.address)return null;return wallets.fundingProvider(expected.address,{locale})},isCurrent:()=>session?.binding===expected.binding&&session?.address===expected.address}})
  if(feedback){const status=document.createElement('p');status.setAttribute('role','status');status.textContent=feedback;body.append(status)}
 }
 anchor.addEventListener('click',async e=>{
  if(!session&&initialized)return
  if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
  e.preventDefault()
  if(!initialized)await refresh()
  if(!session){location.assign(anchor.href);return}
  dialog=ensureIdentityDialog();if(dialog.open){dialog.close();return}
  feedback='';referral.reset(session);paint();showIdentityDialog(dialog,anchor)
 })
 window.addEventListener('charts:acquisition-session',e=>{
  ++revision
  update(e.detail?.binding===session?.binding?{...session,...e.detail}:e.detail);initialized=true
  if(e.detail?.binding)void refresh()
 })
 window.addEventListener('focus',()=>void refresh())
 window.addEventListener('pageshow',e=>{if(e.persisted)void refresh()})
 document.addEventListener('charts:locale-changed',()=>{update(session);if(dialog?.open)paint()})
 void refresh()
}
