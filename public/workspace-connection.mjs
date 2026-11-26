import {offerReferral} from './hl-referral.mjs'
import {t,locale,saveNotificationLocale} from './i18n/runtime.mjs'

// Keep authentication and cloud-workspace conflict resolution on the existing
// account API. The home page only combines the entry points.
export function mountConnection({isConnected,connectMarket,disconnectMarket,flush,notice,onSession=()=>{}}){
 const button=document.getElementById('connect'),dialog=document.getElementById('connection-dialog'),body=document.getElementById('connection-body')
 let session=null,busy=false,checked=false,epoch=0,cleanup=null,wallets=null,config=null,loadingWallets=null,restoreJob=null
 const request=async(path,method='GET',data,expected=session)=>{
  const headers={...(expected?.binding?{'X-Charts-Session':expected.binding}:{}),...(data===undefined?{}:{'Content-Type':'application/json'})}
  const r=await fetch('/account/api/'+path,{method,headers,cache:'no-store',body:data===undefined?undefined:JSON.stringify(data),signal:AbortSignal.timeout(15000)})
  const result=await r.json();if(!r.ok)throw Object.assign(Error(result.error??'request_failed'),{status:r.status});return result
 }
 const setSession=next=>{
  cleanup?.();cleanup=null;session=next;onSession(null)
  const address=next?.address
  button.textContent=address?address.slice(0,6)+'…'+address.slice(-4):next?.authType==='google'&&next.username.length>18?next.username.slice(0,15)+'…':next?.username??t('连接钱包')
  button.title=next?(address??next.username)+' · '+t('账户与同步'):t('连接钱包')
  button.setAttribute('aria-label',next?t('账户与同步')+' · '+(address??next.username):t('连接钱包'))
  button.dataset.authenticated=String(!!next)
  document.getElementById('connection-title').textContent=t(next?'账户与同步':'连接钱包')
  if(next?.binding)void saveNotificationLocale(locale,next.binding).catch(()=>{})
 }
 function observe(provider,expected){
  cleanup?.();cleanup=null
  const change=accounts=>{
   if(session!==expected||Array.isArray(accounts)&&accounts[0]?.toLowerCase()===expected.address)return
   ++epoch;setSession(null)
   void request('logout','POST',undefined,expected).catch(()=>{})
   notice(t('钱包账户已切换，请重新登录。'),true);paint()
  }
  const disconnect=()=>change([])
  provider.on?.('accountsChanged',change);provider.on?.('disconnect',disconnect)
  cleanup=()=>{provider.removeListener?.('accountsChanged',change);provider.removeListener?.('disconnect',disconnect)}
 }
 async function loadWallets(){
  if(loadingWallets)return loadingWallets
  if(wallets&&config)return
  loadingWallets=(async()=>{
   const moduleURL='/account/wallet.mjs'
   await Promise.allSettled([request('wallet-config').then(value=>{config=value}),!wallets?import(moduleURL).then(value=>{wallets=value;wallets.subscribeWallets(()=>{if(dialog.open&&!busy)paint()})}):Promise.resolve()]);wallets?.configureWalletConnect(config)
  })().catch(()=>{}).finally(()=>{loadingWallets=null;if(dialog.open)paint()})
  return loadingWallets
 }
 function restore(){
  if(busy)return
  if(!restoreJob)restoreJob=restoreSession().finally(()=>{restoreJob=null})
  return restoreJob
 }
 async function restoreSession(){
  if(busy)return
  const generation=++epoch,previous=session
  try{
   const next=await request('session')
   if(generation!==epoch||busy)return
   checked=true
   if(previous?.binding!==next.binding){
    setSession(next)
   }
   const expected=session
   if(expected?.address&&!cleanup){
     await loadWallets()
     if(generation!==epoch||session!==expected)return
     let remembered;try{remembered=sessionStorage.getItem('charts.wallet.provider')}catch{}
     const chosen=wallets?.walletChoices().find(w=>w.id===remembered)
     if(chosen){
      const provider=await wallets.resolveWallet(chosen,{locale,restore:true}).catch(()=>null)
      const accounts=provider?await provider.request({method:'eth_accounts'}).catch(()=>null):null
      if(generation!==epoch||session!==expected)return
      if(Array.isArray(accounts)&&accounts[0]?.toLowerCase()!==next.address){++epoch;setSession(null);await request('logout','POST',undefined,next).catch(()=>{});notice(t('钱包账户已切换，请重新登录。'),true);paint();return}
      if(provider)observe(provider,expected)
     }
   }
   if(generation===epoch&&session===expected){onSession(expected?.address??null);if(previous?.binding!==next.binding&&!isConnected())void connectMarket()}
  }catch(e){if(generation===epoch&&e.status===401){checked=true;setSession(null)}}
  if(dialog.open)paint()
 }
 const errorText=e=>e?.code===4001?t('已取消钱包签名。'):e?.message==='wallet_account_changed'?t('钱包账户已切换，请重新登录。'):t('钱包登录失败，请重试。')
 async function login(chosen){
  if(busy||!wallets||!config)return
  const generation=++epoch;busy=true;paint()
  try{
   const provider=await wallets.resolveWallet(chosen,{locale});if(!provider)throw Error('wallet_unavailable')
   const next=await wallets.signInWallet(provider,config.chainIds,request)
   if(generation!==epoch)return
   setSession(next);checked=true
   try{sessionStorage.setItem('charts.wallet.provider',chosen.id)}catch{}
   observe(provider,next);onSession(next.address);dialog.close()
   void offerReferral({provider,address:next.address,active:()=>session===next,locale}).catch(()=>{})
   if(!isConnected())void connectMarket()
  }catch(e){notice(errorText(e),true);body.querySelector('.connection-feedback').textContent=errorText(e)}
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
  const text=document.createElement('p');text.className='muted';text.textContent=session?(session.address??session.username):t('钱包签名仅用于登录，不授权付款或交易。')
  body.replaceChildren(text)
  function action(id,label,run,primary=false,disabled=false){
   const b=document.createElement('button');b.type='button';b.id=id;b.textContent=t(label);b.className=primary?'primary':'';b.disabled=busy||disabled;b.onclick=run;body.append(b);return b
  }
  if(session){
   action('connection-sync','账户与同步',()=>{flush();location.href='/account/'},true)
   action('connection-notifications','通知设置',()=>{flush();location.href='/account/#notifications'})
   action('connection-logout','退出',logout)
  }else{
   const choices=wallets?.walletChoices()??[]
   if(choices.length){for(const w of choices)action('connection-wallet-'+choices.indexOf(w),w.id==='injected'?'浏览器钱包':w.name,()=>login(w),true,!config)}
   else if(!wallets)action('connection-wallet-help',loadingWallets?'正在检查会话…':'连接钱包',()=>{flush();location.href='/account/'},true,!!loadingWallets)
   if(wallets&&config&&!choices.some(w=>w.provider))wallets.mountMobileWalletHelp(body,locale)
   action('connection-google','使用 Google 账号登录',()=>{flush();location.href='/account/api/google-start'},false,!config?.googleEnabled)
   if(config&&!config.googleEnabled){const hint=document.createElement('small');hint.className='muted';hint.textContent=t('Google 登录暂未启用。');body.append(hint)}
   action('connection-account','已有 Charts 密码账户',()=>{flush();location.href='/account/'})
  }
  action('connection-market',isConnected()?'断开行情':'仅查看实时行情',()=>{dialog.close();void(isConnected()?disconnectMarket():connectMarket())})
  body.append(status)
 }
 button.onclick=()=>{
  if(dialog.open){dialog.close();return}
  paint();dialog.showModal()
  if(!session&&!config)void loadWallets()
  if(!checked&&!busy)void restore()
 }
 document.getElementById('connection-close').onclick=()=>dialog.close()
 setSession(null)
 const returnURL=new URL(location.href);if(returnURL.searchParams.get('google_login')==='failed'){returnURL.searchParams.delete('google_login');history.replaceState(null,'',returnURL);notice(t('Google 登录失败或已取消，请重试。'),true)}
 void restore()
 addEventListener('pageshow',e=>{if(e.persisted)void restore()})
 addEventListener('focus',()=>{void restore()})
 return {update(){if(dialog.open&&!busy)paint()}}
}
