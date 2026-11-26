import {baseLocale,translateEnglish} from '../../public/i18n/runtime.mjs'
// Same browser-wallet discovery and SIWE request pattern as PolyEase, without trade methods.
const providers=new Map(),listeners=new Set()
let started=false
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
export async function signInWallet(provider,chainIds,request,{link=false,growth,onConnected=()=>{}}={}){
 const accounts=await provider.request({method:'eth_requestAccounts'})
 const address=Array.isArray(accounts)?accounts[0]:null
 if(!addr.test(address??''))throw Error('invalid_wallet')
 // PolyEase authenticates with its configured SIWE chain, not the trading wallet's
 // current chain. An EOA signature has no transaction or chain-switch side effect.
 const chainId=chainIds[0]
 if(!Number.isSafeInteger(chainId))throw Error('wallet_unavailable')
 onConnected();const prefix=link?'wallet-link-':'wallet-';const ch=await request(prefix+'challenge','POST',{address,chainId})
 if(typeof ch.message!=='string')throw Error('wallet_auth_failed')
 const signature=await provider.request({method:'personal_sign',params:[ch.message,address]})
 const current=await provider.request({method:'eth_accounts'})
 if(!Array.isArray(current)||current[0]?.toLowerCase()!==address.toLowerCase())throw Error('wallet_account_changed')
 const session=await request(prefix+'verify','POST',{message:ch.message,signature,...(growth?{growth}:{})})
 if(session.address!==address.toLowerCase())throw Error('wallet_auth_failed')
 return session
}

// Port of PolyEase src/lib/wallet/registry.ts and WalletPicker/WalletConnectDialog.
// Deliberately request only read/identity/referral signing methods, never transaction methods.
export const WALLETCONNECT_ID='walletconnect'
const SIGN_METHODS=['eth_requestAccounts','eth_accounts','eth_chainId','personal_sign','eth_signTypedData_v4']
export function walletConnectOptions(projectId,chainIds,origin){
 if(!/^[a-f0-9]{32}$/i.test(projectId??'')||!chainIds?.length)throw Error('wallet_unavailable')
 return {projectId,chains:[chainIds[0]],optionalChains:[...new Set([1,...chainIds])],methods:['personal_sign'],optionalMethods:[...SIGN_METHODS],events:['accountsChanged','chainChanged'],optionalEvents:['accountsChanged','chainChanged'],showQrModal:false,metadata:{name:'PolyEase Charts',description:'Read-only Hyperliquid charts and personal trade analysis',url:origin,icons:[origin+'/apple-touch-icon.png']}}
}
let walletConnectConfig=null,wcPromise=null
export function configureWalletConnect(config){
 const id=config?.walletConnectProjectId
 const next=/^[a-f0-9]{32}$/i.test(id??'')&&config?.chainIds?.length?{id,chains:config.chainIds}:null
 if(JSON.stringify(next)!==JSON.stringify(walletConnectConfig)){walletConnectConfig=next;wcPromise=null;notify()}
}
const loadSDK=()=>{const url='/walletconnect.bundle.mjs';return import(url)}
async function phoneProvider(){
 if(!walletConnectConfig)return null
 const {id,chains}=walletConnectConfig
 if(!wcPromise){let timer;const init=loadSDK().then(({EthereumProvider})=>EthereumProvider.init(walletConnectOptions(id,chains,location.origin)));const pending=Promise.race([init,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('wallet_unavailable')),15000)})]).finally(()=>clearTimeout(timer));wcPromise=pending;pending.catch(()=>{if(wcPromise===pending)wcPromise=null})}
 return wcPromise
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
export function mobileWalletLinks(href){
 const u=new URL(href);if(!['https:','http:'].includes(u.protocol))throw Error('invalid_wallet_url')
 // Do not pass account/session query parameters to a third-party wallet app.
 const target=u.origin+(u.pathname==='/account/'?'/account/':'/'),hostPath=target.replace(/^https?:\/\//,'')
 return [{name:'MetaMask',url:'https://metamask.app.link/dapp/'+hostPath},{name:'Coinbase Wallet',url:'https://go.cb-w.com/dapp?cb_url='+encodeURIComponent(target)},{name:'Trust Wallet',url:'https://link.trustwallet.com/open_url?coin_id=60&url='+encodeURIComponent(target)}]
}
export function mountMobileWalletHelp(root,locale){
 const wrap=document.createElement('div');wrap.className='wallet-mobile-help'
 const hint=document.createElement('p');hint.className='muted';hint.textContent=label('未发现浏览器钱包？在手机钱包内打开 Charts：',locale);wrap.append(hint)
 for(const item of mobileWalletLinks(location.href)){const a=document.createElement('a');a.href=item.url;a.rel='noopener noreferrer';a.textContent=item.name;wrap.append(a)}
 const copy=document.createElement('button');copy.type='button';copy.textContent=label('复制网页链接',locale);copy.onclick=async()=>{try{await navigator.clipboard.writeText(location.origin+(location.pathname==='/account/'?'/account/':'/'));copy.textContent=label('已复制',locale)}catch{copy.textContent=label('复制失败',locale)}};wrap.append(copy);root.append(wrap);return wrap
}
export async function pairPhoneWallet(provider,{locale,qrEncoder,root=document.body}={}){
 const d=document.createElement('dialog');d.className='charts-walletconnect';d.id='walletconnect-dialog';d.setAttribute('aria-labelledby','wc-title')
 const title=document.createElement('h2');title.id='wc-title';title.textContent=label('扫码或连接手机钱包',locale)
 const hint=document.createElement('p');hint.textContent=label('用支持 WalletConnect 的钱包扫描二维码，或在本机钱包中打开。',locale)
 const qr=document.createElement('img');qr.alt='WalletConnect QR';qr.width=240;qr.height=240;qr.hidden=true
 const status=document.createElement('p');status.setAttribute('role','status');status.textContent=label('正在生成连接二维码…',locale)
 const link=document.createElement('a');link.hidden=true;link.textContent=label('在钱包 App 中打开',locale)
 const copy=document.createElement('button');copy.type='button';copy.hidden=true;copy.textContent=label('复制连接链接',locale)
 const cancel=document.createElement('button');cancel.type='button';cancel.textContent=label('取消连接',locale)
 d.append(title,hint,qr,status,link,copy,cancel);root.append(d)
 let rejectPair,live=true,uri=null,finished=false,timer
 const cancelled=new Promise((_,reject)=>{rejectPair=reject})
 const abandon=error=>{if(!live||finished)return;wcPromise=null;try{provider.signer?.abortPairingAttempt?.()}catch{};rejectPair(error)}
 const abort=()=>abandon(Object.assign(Error('cancelled'),{code:4001}))
 cancel.onclick=abort;d.addEventListener('cancel',e=>{e.preventDefault();abort()});d.addEventListener('close',abort)
 copy.onclick=async()=>{try{if(uri)await navigator.clipboard.writeText(uri);copy.textContent=label('已复制',locale)}catch{copy.textContent=label('复制失败',locale)}}
 const onUri=async value=>{if(!live||typeof value!=='string'||!value.startsWith('wc:'))return;clearTimeout(timer);uri=value;link.href=value;link.hidden=false;copy.hidden=false;status.textContent='';try{const encode=qrEncoder??(await loadSDK()).toDataURL;const src=await encode(value,{margin:1,width:240,errorCorrectionLevel:'M'});if(live&&uri===value){qr.src=src;qr.hidden=false}}catch{}}
 provider.on?.('display_uri',onUri)
 try{d.showModal();timer=setTimeout(()=>abandon(Error('wallet_unavailable')),18000);const connection=Promise.resolve().then(()=>provider.connect());connection.then(()=>{if(!live&&!finished)void Promise.resolve(provider.disconnect?.()).catch(()=>{})},()=>{});await Promise.race([connection,cancelled]);finished=true}
 finally{live=false;clearTimeout(timer);provider.removeListener?.('display_uri',onUri);if(d.open)d.close();d.remove()}
}
export async function resolveWallet(choice,{locale,restore=false}={}){
 if(!choice)return null
 if(choice.id!==WALLETCONNECT_ID)return choice.provider
 const p=await phoneProvider();if(!p)return null
 if(restore){if(!p.session)return null;return p}
 let linked=false;try{linked=(await p.request({method:'eth_accounts'}))?.length>0}catch{}
 if(!linked)await pairPhoneWallet(p,{locale})
 return p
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
