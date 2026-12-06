import {installModalPolicy,dismissModal} from '../../public/modal-policy.mjs'
import {baseLocale,translateEnglish,translate} from '../i18n/runtime.mjs'
// Same browser-wallet discovery and SIWE request pattern as PolyEase, without trade methods.
const providers=new Map(),listeners=new Set()
let started=false
function walletModalHeading(title,locale,abort){const head=document.createElement('div');head.className='modal-head';const close=document.createElement('button');close.type='button';close.className='modal-close';close.textContent='×';close.setAttribute('aria-label',translate('关闭弹窗',locale));close.title=translate('关闭弹窗',locale);close.onclick=abort;head.append(title,close);return head}
function notify(){for(const listener of listeners)listener()}
export function walletChoices(){
 if(!started){
  started=true
  window.addEventListener('eip6963:announceProvider',event=>{
   const d=event.detail
   if(!d?.info?.uuid||typeof d.provider?.request!=='function')return
   const id=d.info.rdns||d.info.uuid
   if(typeof id!=='string'||id.length>200)return
   providers.set(id,{id,name:String(d.info.name??'Browser wallet').slice(0,80),provider:d.provider});notify()
  })
  window.dispatchEvent(new Event('eip6963:requestProvider'))
 }
 const choices=[...providers.values()]
 if(!choices.length&&typeof window.ethereum?.request==='function')choices.push({id:'injected',name:'Browser wallet',provider:window.ethereum})
 if(walletConnectConfig)choices.push({id:WALLETCONNECT_ID,name:'WalletConnect',provider:null})
 return choices
}
export function subscribeWallets(listener){listeners.add(listener);walletChoices();return ()=>listeners.delete(listener)}
const addr=/^0x[0-9a-fA-F]{40}$/
export async function signInWallet(provider,chainIds,request,{link=false,growth,onConnected=()=>{},onStage=()=>{},address:switchedAddress}={}){
 onStage('accounts')
 const accounts=switchedAddress?[switchedAddress]:await provider.request({method:'eth_requestAccounts'})
 const address=Array.isArray(accounts)?accounts[0]:null
 if(!addr.test(address??''))throw Error('invalid_wallet')
 // PolyEase authenticates with its configured SIWE chain, not the trading wallet's
 // current chain. An EOA signature has no transaction or chain-switch side effect.
 const chainId=chainIds[0]
 if(!Number.isSafeInteger(chainId))throw Error('wallet_unavailable')
 onConnected();onStage('challenge');const prefix=link?'wallet-link-':'wallet-';const ch=await request(prefix+'challenge','POST',{address,chainId})
 if(typeof ch.message!=='string')throw Error('wallet_auth_failed')
 onStage('signature')
 const signature=await (phoneProviders.has(provider)?signPhoneWallet(provider,ch.message,address):provider.request({method:'personal_sign',params:[ch.message,address]}))
 const current=await provider.request({method:'eth_accounts'})
 if(!Array.isArray(current)||current[0]?.toLowerCase()!==address.toLowerCase())throw Error('wallet_account_changed')
 onStage('verify')
 const session=await request(prefix+'verify','POST',{message:ch.message,signature,...(growth?{growth}:{})})
 if(session.address!==address.toLowerCase())throw Error('wallet_auth_failed')
 return session
}

// Same switch sequence as PolyEase: end the old identity, then sign in
// with the already-selected account. An empty accountsChanged event may
// mean the new account has not yet granted this origin permission.
export async function switchWalletSession(provider,accounts,chainIds,request,previous,{disconnected=false,growth,onConnected}={}){
 try{await request('logout','POST',undefined,previous)}
 catch(e){if(e?.status!==401&&e?.message!=='sign_in_required')throw e}
 if(disconnected)return null
 let address=Array.isArray(accounts)?accounts[0]:null
 if(!address){
  try{address=(await provider.request({method:'eth_requestAccounts'}))?.[0]}catch(e){if(e?.code===4001)throw e;return null}
 }
 if(!addr.test(address??''))return null
 const next=await signInWallet(provider,chainIds,request,{address,growth,onConnected})
 // Account can change while the verify HTTP response is in flight. Never
 // publish a session for an address that is no longer selected.
 const current=await provider.request({method:'eth_accounts'}).catch(()=>[])
 if(current?.[0]?.toLowerCase()!==next.address){
  await request('logout','POST',undefined,next)
  throw Error('wallet_account_changed')
 }
 return next
}

// Port of PolyEase src/lib/wallet/registry.ts and WalletPicker/WalletConnectDialog.
// Deliberately request only read/identity/referral signing methods, never transaction methods.
export const WALLETCONNECT_ID='walletconnect'
const SIGN_METHODS=['eth_requestAccounts','eth_accounts','eth_chainId','personal_sign','eth_signTypedData_v4']
export function walletConnectOptions(projectId,chainIds,origin){
 if(!/^[a-f0-9]{32}$/i.test(projectId??'')||!chainIds?.length)throw Error('wallet_unavailable')
 return {projectId,chains:[chainIds[0]],optionalChains:[...new Set([1,...chainIds])],methods:['personal_sign'],optionalMethods:[...SIGN_METHODS],events:['accountsChanged','chainChanged'],optionalEvents:['accountsChanged','chainChanged'],showQrModal:false,metadata:{name:'PolyEase Charts',description:'Read-only Hyperliquid charts and personal trade analysis',url:origin,icons:[origin+'/apple-touch-icon.png']}}
}
// Funding is a separate, explicitly requested Arbitrum session. Login retains
// its original identity-only permissions and its own storage namespace.
export function fundingWalletConnectOptions(projectId,origin){
 if(!/^[a-f0-9]{32}$/i.test(projectId??''))throw Error('wallet_unavailable')
 return {projectId,chains:[42161],methods:['eth_signTypedData_v4','eth_sendTransaction'],optionalMethods:['eth_accounts','eth_requestAccounts','eth_chainId','eth_call','eth_estimateGas'],events:['accountsChanged','chainChanged'],showQrModal:false,customStoragePrefix:'charts-funds',storageOptions:{database:'charts-wallet-funds',table:'walletconnect'},metadata:{name:'PolyEase Charts · Funds',description:'Explicit USDC deposit and withdrawal',url:origin,icons:[origin+'/apple-touch-icon.png']}}
}
let walletConnectConfig=null,wcPromise=null,fundingPromise=null
const phoneProviders=new WeakSet()
export function configureWalletConnect(config){
 const id=config?.walletConnectProjectId
 const next=/^[a-f0-9]{32}$/i.test(id??'')&&config?.chainIds?.length?{id,chains:config.chainIds}:null
 if(JSON.stringify(next)!==JSON.stringify(walletConnectConfig)){walletConnectConfig=next;wcPromise=null;fundingPromise=null;notify()}
}
const loadSDK=()=>{const url='/walletconnect.bundle.mjs';return import(url)}
async function phoneProvider(){
 if(!walletConnectConfig)return null
 const {id,chains}=walletConnectConfig
 if(!wcPromise){let timer;const init=loadSDK().then(({EthereumProvider})=>EthereumProvider.init(walletConnectOptions(id,chains,location.origin)));const pending=Promise.race([init,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Object.assign(Error('wallet_unavailable'),{name:'TimeoutError'})),15000)})]).finally(()=>clearTimeout(timer));wcPromise=pending;pending.catch(()=>{if(wcPromise===pending)wcPromise=null})}
 return wcPromise.then(p=>{if(p)phoneProviders.add(p);return p})
}
const labels={
 '打开手机钱包':['Open phone wallet','開啟手機錢包'],
 '扫码或连接手机钱包':['Scan or connect phone wallet','掃碼或連接手機錢包'],
 '用支持 WalletConnect 的钱包扫描二维码，或在本机钱包中打开。':['Scan with a WalletConnect-compatible wallet, or open the wallet on this device.','用支援 WalletConnect 的錢包掃描 QR Code，或在本機錢包中開啟。'],
 '正在生成连接二维码…':['Preparing connection QR code…','正在產生連接 QR Code…'],
 '在钱包 App 中打开':['Open in wallet app','在錢包 App 中開啟'],
 '复制连接链接':['Copy pairing link','複製連接連結'],
 '复制网页链接':['Copy page link','複製網頁連結'],
 '已复制':['Copied','已複製'],
 '复制失败':['Copy failed','複製失敗'],
 '取消连接':['Cancel connection','取消連接'],
 '未发现浏览器钱包？在手机钱包内打开 Charts：':['No browser wallet detected? Open Charts in your phone wallet:','未發現瀏覽器錢包？在手機錢包內開啟 Charts：']
}
const label=(key,locale)=>baseLocale(locale)==='en'?translateEnglish(labels[key]?.[0]??key,locale):labels[key]?.[locale==='zh-Hant'?1:2]??key
function mobileWalletTarget(href,publicOrderLink=null){
 const u=new URL(href);if(!['https:','http:'].includes(u.protocol))throw Error('invalid_wallet_url')
 // Do not pass account/session query parameters to a third-party wallet app.
 const order=publicOrderLink?new URL(publicOrderLink,u.origin):null
 const validOrder=order&&order.origin===u.origin&&order.pathname==='/'&&!order.username&&!order.password&&!order.hash&&[...order.searchParams.keys()].length===7&&new Set(order.searchParams.keys()).size===7&&/^0x[0-9a-f]{40}$/.test(order.searchParams.get('wallet_open')??'')&&/^[A-Za-z0-9_.:-]{1,40}$/.test(order.searchParams.get('coin')??'')&&/^\d{12,13}$/.test(order.searchParams.get('t')??'')&&['long','short'].includes(order.searchParams.get('side'))&&order.searchParams.get('ref')==='trade'&&order.searchParams.get('view')==='live'&&order.searchParams.get('period')==='5m'
 const q=order?.searchParams,kind=q?.get('follow_kind'),coin=q?.get('follow_coin'),markets=(q?.get('research_positions')??'').split(','),address=v=>/^0x[0-9a-f]{40}$/.test(v??''),market=v=>/^(?:[A-Za-z0-9_-]{1,32}:)?[A-Za-z0-9_.-]{1,40}$/.test(v??'')
 const keys=['research_wallet','research_positions','follow_kind','follow_coin',...(kind==='position'?[]:kind==='fill'?['follow_source','follow_time','follow_tid']:['follow_source','follow_oid'])]
 const validFollow=order&&order.origin===u.origin&&order.pathname==='/'&&!order.username&&!order.password&&!order.hash&&['position','order','protection','fill'].includes(kind)&&[...q.keys()].length===keys.length&&keys.every(k=>q.getAll(k).length===1)&&address(q.get('research_wallet'))&&market(coin)&&markets.length<=16&&new Set(markets).size===markets.length&&markets.includes(coin)&&markets.every(market)&&(kind==='position'||address(q.get('follow_source'))&&(kind==='fill'?/^\d{12,13}$/.test(q.get('follow_time'))&&/^\d{1,24}$/.test(q.get('follow_tid')):/^\d{1,16}$/.test(q.get('follow_oid'))&&Number.isSafeInteger(Number(q.get('follow_oid')))))
 return (validOrder||validFollow?order.href:null)??u.origin+(u.pathname==='/account/'?'/account/':'/')
}
export function mobileWalletLinks(href,publicOrderLink=null){
 const target=mobileWalletTarget(href,publicOrderLink),hostPath=target.replace(/^https?:\/\//,'')
 return [{name:'MetaMask',url:'https://metamask.app.link/dapp/'+hostPath},{name:'Coinbase Wallet',url:'https://go.cb-w.com/dapp?cb_url='+encodeURIComponent(target)},{name:'Trust Wallet',url:'https://link.trustwallet.com/open_url?coin_id=60&url='+encodeURIComponent(target)}]
}
export function mountMobileWalletHelp(root,locale,publicOrderLink=null){
 const wrap=document.createElement('div');wrap.className='wallet-mobile-help'
 const hint=document.createElement('p');hint.className='muted';hint.textContent=label('未发现浏览器钱包？在手机钱包内打开 Charts：',locale);wrap.append(hint)
 for(const item of mobileWalletLinks(location.href,publicOrderLink)){const a=document.createElement('a');a.href=item.url;a.rel='noopener noreferrer';a.textContent=item.name;wrap.append(a)}
 const copy=document.createElement('button');copy.type='button';copy.textContent=label('复制网页链接',locale);copy.onclick=async()=>{try{await navigator.clipboard.writeText(mobileWalletTarget(location.href,publicOrderLink));copy.textContent=label('已复制',locale)}catch{copy.textContent=label('复制失败',locale)}};wrap.append(copy);root.append(wrap);return wrap
}
export function metaMaskPairingLink(uri){if(typeof uri!=='string'||!uri.startsWith('wc:'))throw Error('invalid_pairing_uri');return 'metamask://wc?uri='+encodeURIComponent(uri)}
export async function pairPhoneWallet(providerPromise,{locale,qrEncoder,root=document.body,onStage=()=>{},reset=()=>{wcPromise=null}}={}){
 const d=document.createElement('dialog');d.className='charts-walletconnect';d.id='walletconnect-dialog';d.setAttribute('aria-labelledby','wc-title')
 const title=document.createElement('h2');title.id='wc-title';title.textContent=label('扫码或连接手机钱包',locale)
 const hint=document.createElement('p');hint.textContent=label('用支持 WalletConnect 的钱包扫描二维码，或在本机钱包中打开。',locale)
 const qr=document.createElement('img');qr.alt='WalletConnect QR';qr.width=240;qr.height=240;qr.hidden=true
 const status=document.createElement('p');status.setAttribute('role','status');status.textContent=label('正在生成连接二维码…',locale)
 const link=document.createElement('a');link.hidden=true;link.textContent=label('在钱包 App 中打开',locale)
 const metamask=document.createElement('a');metamask.id='wc-metamask';metamask.hidden=true;metamask.textContent='MetaMask';
 const copy=document.createElement('button');copy.type='button';copy.hidden=true;copy.textContent=label('复制连接链接',locale)
 const cancel=document.createElement('button');cancel.type='button';cancel.textContent=label('取消连接',locale)
 d.append(walletModalHeading(title,locale,()=>dismissModal(d)),hint,qr,status,metamask,link,copy,cancel);root.append(d)
 let rejectPair,live=true,uri=null,finished=false,timer,provider
 const cancelled=new Promise((_,reject)=>{rejectPair=reject})
 const abandon=error=>{if(!live||finished)return;reset();try{provider?.signer?.abortPairingAttempt?.()}catch{};rejectPair(error)}
 const abort=()=>abandon(Object.assign(Error('cancelled'),{code:4001}))
 cancel.onclick=()=>dismissModal(d);d.addEventListener('close',abort);installModalPolicy(d,{outside:false,onCancel:abort})
 copy.onclick=async()=>{try{if(uri)await navigator.clipboard.writeText(uri);copy.textContent=label('已复制',locale)}catch{copy.textContent=label('复制失败',locale)}}
 const onUri=async value=>{if(!live||typeof value!=='string'||!value.startsWith('wc:'))return;clearTimeout(timer);uri=value;link.href=value;link.hidden=false;metamask.href=metaMaskPairingLink(value);metamask.hidden=false;copy.hidden=false;status.textContent='';try{const encode=qrEncoder??(await loadSDK()).toDataURL;const src=await encode(value,{margin:1,width:240,errorCorrectionLevel:'M'});if(live&&uri===value){qr.src=src;qr.hidden=false}}catch{}}
 try{
  // Display progress synchronously from the user's click, even during SDK initialization.
  d.showModal()
  provider=await Promise.race([Promise.resolve(providerPromise),cancelled])
  if(!provider)throw Error('wallet_unavailable')
  onStage('pairing')
  timer=setTimeout(()=>abandon(Object.assign(Error('wallet_unavailable'),{name:'TimeoutError'})),18000)
  let linked=false
  linked=(await Promise.race([Promise.resolve().then(()=>provider.request({method:'eth_accounts'})).catch(()=>[]),cancelled]))?.length>0
  if(linked){finished=true;return provider}
  provider.on?.('display_uri',onUri)
  const connection=Promise.resolve().then(()=>provider.connect())
  connection.then(()=>{if(!live&&!finished)void Promise.resolve(provider.disconnect?.()).catch(()=>{})},()=>{})
  await Promise.race([connection,cancelled]);finished=true;return provider
 }finally{live=false;clearTimeout(timer);provider?.removeListener?.('display_uri',onUri);if(d.open)d.close();d.remove()}
}
const signatureCopy={
 'zh-Hans':'请在钱包 App 中确认登录签名。签名后返回本页。',
 'zh-Hant':'請在錢包 App 中確認登入簽名。簽名後返回本頁。',
 en:'Confirm the sign-in signature in your wallet app, then return here.',
 es:'Confirma la firma de inicio de sesión en tu billetera y vuelve a esta página.',
 ko:'지갑 앱에서 로그인 서명을 승인한 후 이 페이지로 돌아오세요.',
 'pt-BR':'Confirme a assinatura de login no aplicativo da carteira e volte a esta página.',
 tr:'Cüzdan uygulamanızda oturum açma imzasını onaylayın ve bu sayfaya dönün.',
 de:'Bestätige die Anmeldesignatur in deiner Wallet-App und kehre zu dieser Seite zurück.',
 ja:'ウォレットアプリでログイン署名を承認してから、このページに戻ってください。',
 fr:'Confirmez la signature de connexion dans votre portefeuille, puis revenez sur cette page.',
 vi:'Xác nhận chữ ký đăng nhập trong ứng dụng ví, sau đó quay lại trang này.',
 id:'Konfirmasi tanda tangan masuk di aplikasi dompet, lalu kembali ke halaman ini.',
 ru:'Подтвердите подпись для входа в приложении кошелька и вернитесь на эту страницу.',
 th:'ยืนยันลายเซ็นเข้าสู่ระบบในแอปกระเป๋าเงิน แล้วกลับมาที่หน้านี้',
 hi:'वॉलेट ऐप में लॉगिन हस्ताक्षर की पुष्टि करें, फिर इस पेज पर लौटें।',
 ar:'أكّد توقيع تسجيل الدخول في تطبيق المحفظة، ثم عُد إلى هذه الصفحة.',
 uk:'Підтвердьте підпис для входу в застосунку гаманця, а потім поверніться на цю сторінку.'
}
async function signPhoneWallet(provider,message,address){
 const locale=document.documentElement.lang,d=document.createElement('dialog')
 d.id='walletconnect-sign-dialog';d.className='charts-walletconnect';d.setAttribute('aria-labelledby','wc-sign-title')
 const title=document.createElement('h2');title.id='wc-sign-title';title.textContent=translate('签名登录',locale)
 const hint=document.createElement('p');hint.setAttribute('role','status');hint.textContent=signatureCopy[locale]??signatureCopy.en
 const disclaimer=document.createElement('p');disclaimer.textContent=translate('钱包签名仅用于登录，不授权付款或交易。',locale)
 d.append(walletModalHeading(title,locale,()=>dismissModal(d)),hint,disclaimer)
 // Only a known MetaMask peer gets a MetaMask app-open shortcut. No untrusted peer URLs.
 if(/metamask/i.test(provider.session?.peer?.metadata?.name??'')){const a=document.createElement('a');a.href='metamask://';a.textContent='MetaMask';d.append(a)}
 const cancel=document.createElement('button');cancel.type='button';cancel.textContent=label('取消连接',locale);d.append(cancel)
 let rejectCancel,timer
 const cancelled=new Promise((_,reject)=>{rejectCancel=reject})
 const abort=()=>rejectCancel(Object.assign(Error('cancelled'),{code:4001}))
 cancel.onclick=()=>dismissModal(d);installModalPolicy(d,{outside:false,onCancel:abort})
 document.body.append(d)
 try{d.showModal();timer=setTimeout(()=>rejectCancel(Object.assign(Error('wallet_unavailable'),{name:'TimeoutError'})),120000);return await Promise.race([Promise.resolve().then(()=>provider.request({method:'personal_sign',params:[message,address]})),cancelled])}
 finally{clearTimeout(timer);if(d.open)d.close();d.remove()}
}
export async function resolveWallet(choice,{locale,restore=false,onStage=()=>{}}={}){
 if(!choice)return null
 if(choice.id!==WALLETCONNECT_ID)return choice.provider
 if(restore){const p=await phoneProvider();return p?.session?p:null}
 onStage('sdk');return pairPhoneWallet(phoneProvider(),{locale,onStage})
}
export async function disconnectPhoneWallet(){const pending=wcPromise;wcPromise=null;if(pending)try{const p=await pending;if(p.session)await p.disconnect()}catch{}}

// Explicit referral claim may reconnect a selected wallet, never sign with a different address.
export async function referralProvider(address,{locale}={}){
 let remembered;try{remembered=sessionStorage.getItem('charts.wallet.provider')}catch{}
 const choices=walletChoices();const ordered=[...choices].sort((a,b)=>Number(b.id===remembered)-Number(a.id===remembered));
 for(const w of ordered){const p=await resolveWallet(w,{locale,restore:true}).catch(()=>null);if(p&&(await p.request({method:'eth_accounts'}).catch(()=>[]))?.[0]?.toLowerCase()===address)return p}
 const choice=ordered.find(w=>w.id===remembered)??(ordered.length===1?ordered[0]:ordered.find(w=>w.id===WALLETCONNECT_ID));if(!choice)return null
 const p=await resolveWallet(choice,{locale});const accounts=await p?.request({method:'eth_requestAccounts'});return accounts?.[0]?.toLowerCase()===address?p:null
}

// Only called by a user's explicit funds action, never at login or on page load.
// A mobile in-app browser may expose window.ethereum alongside EIP-6963 wallets,
// or lose its remembered provider ID after a page transition.
export async function fundingInjectedProvider(address,choices,legacy,remembered,{timeout=8000}={}){
 const candidates=choices.filter(w=>w.id!==WALLETCONNECT_ID&&typeof w.provider?.request==='function')
 if(typeof legacy?.request==='function'&&!candidates.some(w=>w.provider===legacy))candidates.push({id:'injected',provider:legacy})
 const matches=accounts=>accounts?.[0]?.toLowerCase()===address.toLowerCase()
 const request=(p,method)=>{let timer;return Promise.race([Promise.resolve().then(()=>p.request({method})),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('wallet_timeout')),timeout)})]).finally(()=>clearTimeout(timer))}
 const ordered=[...candidates].sort((a,b)=>Number(b.id===remembered)-Number(a.id===remembered))
 const results=await Promise.all(ordered.map(async w=>({w,accounts:await request(w.provider,'eth_accounts').catch(()=>null)})))
 const match=results.find(r=>matches(r.accounts));if(match)return match.w.provider
 const selected=ordered.find(w=>w.id===remembered)??(remembered!==WALLETCONNECT_ID?(ordered.length===1?ordered[0]:ordered.find(w=>w.provider===legacy)):null)
 if(!selected)return null
 const accounts=await request(selected.provider,'eth_requestAccounts')
 if(!matches(accounts))throw Error('wallet_changed')
 return selected.provider
}
export async function fundingProvider(address,{locale}={}){
 let remembered;try{remembered=sessionStorage.getItem('charts.wallet.provider')}catch{}
 const p=await fundingInjectedProvider(address,walletChoices(),window.ethereum,remembered);if(p)return p
 if(!walletConnectConfig)throw Error('wallet_unavailable')
 if(!fundingPromise){let timer;const init=loadSDK().then(({EthereumProvider})=>EthereumProvider.init(fundingWalletConnectOptions(walletConnectConfig.id,location.origin)));const pending=Promise.race([init,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('wallet_timeout')),15000)})]).finally(()=>clearTimeout(timer));fundingPromise=pending;pending.catch(()=>{if(fundingPromise===pending)fundingPromise=null})}
 const phone=await pairPhoneWallet(fundingPromise,{locale,reset:()=>{fundingPromise=null}})
 if((await phone.request({method:'eth_accounts'}))?.[0]?.toLowerCase()!==address.toLowerCase()){try{await phone.disconnect()}catch{};fundingPromise=null;throw Error('wallet_changed')}
 return phone
}
