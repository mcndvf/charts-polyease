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
 if(providers.size)return [...providers.values()]
 if(typeof window.ethereum?.request==='function')return [{id:'injected',name:'Browser wallet',provider:window.ethereum}]
 return []
}
export function subscribeWallets(listener){listeners.add(listener);walletChoices();return ()=>listeners.delete(listener)}
const addr=/^0x[0-9a-fA-F]{40}$/
export async function signInWallet(provider,chainIds,request){
 const accounts=await provider.request({method:'eth_requestAccounts'})
 const address=Array.isArray(accounts)?accounts[0]:null
 if(!addr.test(address??''))throw Error('invalid_wallet')
 // PolyEase authenticates with its configured SIWE chain, not the trading wallet's
 // current chain. An EOA signature has no transaction or chain-switch side effect.
 const chainId=chainIds[0]
 if(!Number.isSafeInteger(chainId))throw Error('wallet_unavailable')
 const ch=await request('wallet-challenge','POST',{address,chainId})
 if(typeof ch.message!=='string')throw Error('wallet_auth_failed')
 const signature=await provider.request({method:'personal_sign',params:[ch.message,address]})
 const current=await provider.request({method:'eth_accounts'})
 if(!Array.isArray(current)||current[0]?.toLowerCase()!==address.toLowerCase())throw Error('wallet_account_changed')
 const session=await request('wallet-verify','POST',{message:ch.message,signature})
 if(session.address!==address.toLowerCase())throw Error('wallet_auth_failed')
 return session
}
