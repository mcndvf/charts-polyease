import {installModalPolicy,dismissModal} from './modal-policy.mjs'
import {gt,walletBenefits,tradeSummary,createReferralPanel,recordGrowth,growthContext} from './wallet-growth.mjs'
import {t,locale,saveNotificationLocale} from './i18n/runtime.mjs'

// Keep authentication and cloud-workspace conflict resolution on the existing
// account API. The home page only combines the entry points.
export function mountConnection({isConnected,connectMarket,disconnectMarket,flush,notice,onSession=()=>{},onIdentity=()=>{},prepareWalletRestore=()=>{},isSleeping=()=>false,getTradeState=()=>({}),focusTrades=()=>{},openTradeMarket=()=>false,tradeMarketLabel=coin=>coin,openReadOnly=()=>{},loadWalletModule=()=>{const moduleURL='/account/wallet.mjs';return import(moduleURL)}}){
 const button=document.getElementById('connect'),dialog=document.getElementById('connection-dialog'),body=document.getElementById('connection-body')
 let session=null,busy=false,checked=false,epoch=0,cleanup=null,wallets=null,config=null,loadingWallets=null,restoreJob=null,lastGuestCheck=0,resumePending=false
 const request=async(path,method='GET',data,expected=session)=>{
  const headers={...(expected?.binding?{'X-Charts-Session':expected.binding}:{}),...(data===undefined?{}:{'Content-Type':'application/json'})}
  const r=await fetch('/account/api/'+path,{method,headers,cache:'no-store',body:data===undefined?undefined:JSON.stringify(data),signal:AbortSignal.timeout(15000)})
  const result=await r.json();if(!r.ok)throw Object.assign(Error(result.error??'request_failed'),{status:r.status});return result
 }
 const referral=createReferralPanel({session:()=>session,getProvider:async expected=>{await loadWallets();return wallets?.referralProvider(expected.address,{locale})},onUpdate:()=>{if(dialog.open&&!busy)paint()}})
 const tip=document.getElementById('personal-trades-status'),tipText=document.getElementById('personal-trades-text'),tipClose=document.getElementById('personal-trades-dismiss');let dismissed=false;try{dismissed=localStorage.getItem('charts.trades.tip.dismissed')==='1'}catch{}
 const updateTrade=()=>{const info=getTradeState();if(tip){tip.hidden=!!dismissed;const text=tradeSummary(info);if(tipText.textContent!==text)tipText.textContent=text;if(!tipClose.title){tipClose.title=gt('关闭引导');tipClose.setAttribute('aria-label',gt('关闭引导'))}}if(session?.address&&info.status?.ready===info.status?.accounts&&info.status?.ready>0&&!info.status?.discoveryPending&&!info.status?.catalogError&&!info.status?.errors)recordGrowth('activated',session);const line=body.querySelector('#connection-trade-status');if(line){line.textContent=tradeSummary(info);renderTradeMarkets(info)}}
 if(tipClose)tipClose.onclick=()=>{dismissed=true;try{localStorage.setItem('charts.trades.tip.dismissed','1')}catch{};updateTrade()};if(tipText)tipText.onclick=()=>{if(session?.address)focusTrades();else button.click()}
 recordGrowth('visit');recordGrowth('exposure');
 const setSession=(next,{deferWallet=false}={})=>{
  cleanup?.();cleanup=null;if(!next?.address||next.address!==session?.address)resumePending=false;session=next;if(!deferWallet)queueMicrotask(()=>{if(session===next)onIdentity(next)});onSession(deferWallet?null:next?.address??null);referral.reset(next);updateTrade();if(next?.address&&!deferWallet)recordGrowth('wallet_visit',next)
  if(next?.binding)window.dispatchEvent(new Event('charts:acquisition-session'))
  const address=next?.address
  button.textContent=gt('我的交易')
  button.title=gt('我的交易')+(next?' · '+(address??next.username):' · '+gt('在图表上查看自己的真实买卖点'))
  button.setAttribute('aria-label',button.title)
  button.dataset.authenticated=String(!!next);button.dataset.wallet=String(!!address)
  document.getElementById('connection-title').textContent=gt('我的交易')
  if(next?.binding)void saveNotificationLocale(locale,next.binding).catch(()=>{})
 }
 async function switchAccount(provider,expected,accounts,disconnected=false){
  if(isSleeping()||session!==expected||busy||!expected?.address||!disconnected&&accounts?.[0]?.toLowerCase()===expected.address)return
  ++epoch;busy=true
  // Invalidate the old wallet locally before any asynchronous logout/signature.
  setSession(null);checked=true;paint()
  notice(disconnected?t('已退出。'):t('请在钱包中确认登录签名。'))
  try{
   await loadWallets()
   const next=await wallets.switchWalletSession(provider,accounts,config.chainIds,request,expected,{disconnected,growth:growthContext(),onConnected:()=>recordGrowth('connected')})
   if(!next){notice(t('已退出。'));if(dialog.open)paint();return}
   setSession(next);observe(provider,next)
   if(dialog.open)dialog.close()
   notice(t('已登录。'));dismissed=false;updateTrade()
   if(!isConnected())void connectMarket()
  }catch(e){
   const message=errorText(e);notice(message,true)
   if(!disconnected&&!dialog.open){installModalPolicy(dialog);dialog.showModal()}
   if(dialog.open){paint();body.querySelector('.connection-feedback').textContent=message}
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
 function restore({force=false}={}){
  if(busy||isSleeping())return
  if(!force&&!session&&checked&&Date.now()-lastGuestCheck<5000)return restoreJob
  if(!restoreJob){const job=restoreSession().finally(()=>{if(restoreJob===job)restoreJob=null});restoreJob=job}
  return restoreJob
 }
 async function restoreSession(){
  if(busy)return
  const generation=++epoch,previous=session
  try{
   const next=await request('session')
   if(generation!==epoch||busy)return
   checked=true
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
   if(generation===epoch&&session===expected){onSession(expected?.address??null);onIdentity(expected);updateTrade();if(expected?.address)recordGrowth('wallet_visit',expected)}
  }catch(e){if(generation===epoch&&e.status===401){checked=true;lastGuestCheck=Date.now();setSession(null)}}
  if(dialog.open)paint()
 }
 const errorText=e=>e?.message==='wallet_already_linked'?gt('此钱包已属于其他账户，不能自动合并。'):e?.code===4001?t('已取消钱包签名。'):e?.message==='wallet_account_changed'?t('钱包账户已切换，请重新登录。'):t('钱包登录失败，请重试。')
 async function login(chosen){
  if(busy||!wallets||!config)return
  const generation=++epoch;const linking=session?.authType==='google'&&!session?.address;busy=true;paint()
  recordGrowth(linking?'link_wallet_choice':'wallet_choice',session)
  try{
   const provider=await wallets.resolveWallet(chosen,{locale});if(!provider)throw Error('wallet_unavailable')
   const next=await wallets.signInWallet(provider,config.chainIds,request,{link:linking,growth:growthContext(),onConnected:()=>recordGrowth('connected',session)})
   if(generation!==epoch)return
   if(linking)recordGrowth('wallet_linked',session)
   setSession(next);checked=true
   try{sessionStorage.setItem('charts.wallet.provider',chosen.id)}catch{}
   observe(provider,next);dialog.close();dismissed=false;try{localStorage.removeItem('charts.trades.tip.dismissed')}catch{};updateTrade();focusTrades()
   if(!isConnected())void connectMarket()
  }catch(e){recordGrowth(e?.message==='wallet_unavailable'?'wallet_no_wallet':e?.code===4001?'wallet_rejected':'wallet_failed',session);notice(errorText(e),true);body.querySelector('.connection-feedback').textContent=errorText(e)}
  finally{busy=false;if(dialog.open)paint()}
 }
 async function logout(){
  if(busy||!session)return
  const expected=session;++epoch;busy=true
  try{await request('logout','POST',undefined,expected);setSession(null);try{if(sessionStorage.getItem('charts.wallet.provider')===wallets?.WALLETCONNECT_ID){sessionStorage.removeItem('charts.wallet.provider');void wallets.disconnectPhoneWallet()}}catch{};dialog.close();notice(t('已退出。'))}
  catch(e){notice(t('操作失败，请重试。'),true)}
  finally{busy=false;if(dialog.open)paint()}
 }
 function renderTradeMarkets(info=getTradeState()){
  const root=body.querySelector('#connection-trade-markets');if(!root)return
  const items=info.markets??[],key=JSON.stringify(items.map(m=>[m.coin,m.count,tradeMarketLabel(m.coin)]))
  if(root.dataset.key===key)return;root.dataset.key=key;root.replaceChildren();root.hidden=!items.length
  if(!items.length)return
  const title=document.createElement('strong');title.textContent=gt('成交品种')+' · '+items.length+' · '+gt('近期成交总数')+' '+info.total;root.append(title)
  const help=document.createElement('p');help.textContent=gt('选择品种查看真实买卖点（含主账户及子账户）');root.append(help)
  const list=document.createElement('div');list.className='connection-trade-list'
  for(const m of items){const b=document.createElement('button');b.type='button';b.className='connection-trade-market';b.dataset.coin=m.coin;const label=document.createElement('span');label.textContent=tradeMarketLabel(m.coin);const count=document.createElement('span');count.textContent=String(m.count);b.append(label,count);b.onclick=async()=>{b.disabled=true;try{if(await openTradeMarket(m.coin)){dialog.close();focusTrades()}}finally{b.disabled=false}};list.append(b)}
  root.append(list)
 }
 function paint(){
  const feedback=body.querySelector('.connection-feedback')?.textContent??''
  const status=document.createElement('p');status.className='connection-feedback';status.setAttribute('role','status');status.textContent=feedback
  const text=document.createElement('p');text.className='muted';text.textContent=session?(session.address??session.username):gt('钱包签名仅验证身份，不授权资金或交易。')
  body.replaceChildren(text)
  function action(id,label,run,primary=false,disabled=false){
   const b=document.createElement('button');b.type='button';b.id=id;b.textContent=gt(label);b.className=primary?'primary':'';b.disabled=busy||disabled;b.onclick=run;body.append(b);return b
  }
  const linking=session?.authType==='google'&&!session?.address
  if(!session)walletBenefits(body)
  if(linking){const h=document.createElement('strong');h.className='connection-link-headline';h.textContent=gt('关联 HL 钱包，查看我的历史成交');const p=document.createElement('p');p.textContent=gt('关联钱包后保留现有 Google 账户、图表和提醒。');body.append(h,p);recordGrowth('link_prompt_shown',session)}
  if(!session||linking){
   const choices=wallets?.walletChoices()??[]
   if(wallets&&config&&!choices.some(w=>w.provider))recordGrowth('wallet_no_injected',session)
   if(choices.length){for(const w of choices)action('connection-wallet-'+choices.indexOf(w),w.id==='injected'?'浏览器钱包':w.name,()=>login(w),true,!config)}
   else if(!wallets)action('connection-wallet-help',loadingWallets?'正在检查会话…':'连接钱包',()=>{flush();location.href='/account/'},true,!!loadingWallets)
   if(wallets&&config&&!choices.some(w=>w.provider)){if(linking){const p=document.createElement('p');p.textContent=gt('使用 WalletConnect 关联现有账户；钱包内置浏览器可能不共享当前 Google 会话。');body.append(p)}else if(matchMedia('(pointer: coarse)').matches||/Android|iPhone|iPad|iPod/i.test(navigator.userAgent))wallets.mountMobileWalletHelp(body,locale)}
   if(!session){action('connection-readonly','粘贴地址查看',()=>{dialog.close();openReadOnly()});action('connection-google','使用 Google 账号登录',()=>{flush();location.href='/account/api/google-start'},false,!config?.googleEnabled);const p=document.createElement('p');p.className='muted';p.textContent=gt('Google 登录也可保存工作区和提醒。');body.append(p);action('connection-account','已有 Charts 密码账户',()=>{flush();location.href='/account/'})}
  }
  if(session){
   if(session.address){const p=document.createElement('p');p.id='connection-trade-status';p.textContent=tradeSummary(getTradeState());body.append(p);const markets=document.createElement('section');markets.id='connection-trade-markets';markets.className='connection-trade-markets';body.append(markets);renderTradeMarkets();action('connection-trades','查看交易图表',()=>{dialog.close();focusTrades()},true);referral.render(body)}
   action('connection-sync','账户与同步',()=>{flush();location.href='/account/'},!session.address&&!linking)
   action('connection-notifications','通知设置',()=>{flush();location.href='/account/#notifications'})
   action('connection-logout','退出',logout)
  }
  if(!session)action('connection-market',isConnected()?'断开行情':'暂不登录，继续查看行情',()=>{dialog.close();void(isConnected()?disconnectMarket():connectMarket())})
  else action('connection-market',isConnected()?'断开行情':'仅查看实时行情',()=>{dialog.close();void(isConnected()?disconnectMarket():connectMarket())})
  body.append(status)
 }
 button.onclick=()=>{
  if(dialog.open){dialog.close();return}
  if(!session?.address)recordGrowth('click',session);paint();installModalPolicy(dialog);dialog.showModal()
  if((!session||session.authType==='google'&&!session.address)&&!config)void loadWallets()
  if(!session&&!busy)void restore({force:true})
 }
 document.getElementById('connection-close').onclick=()=>dialog.close()
 setSession(null)
 const returnURL=new URL(location.href);if(returnURL.searchParams.get('google_login')==='failed'){returnURL.searchParams.delete('google_login');history.replaceState(null,'',returnURL);notice(t('Google 登录失败或已取消，请重试。'),true)}
 void restore()
 addEventListener('pageshow',e=>{if(e.persisted)void restore({force:true})})
 addEventListener('focus',()=>{void restore()})
 async function signer(){const s=session;if(!s?.address)return null;await loadWallets();const provider=await wallets?.referralProvider(s.address,{locale});return provider&&session===s?{provider,address:s.address}:null}
 return {get busy(){return busy},get identity(){return session},pause(){resumePending=!!session?.address;++epoch;cleanup?.();cleanup=null;restoreJob=null},restore:()=>restore({force:true}),update(){if(dialog.open&&!busy)paint()},updateTrade,signer}
}
