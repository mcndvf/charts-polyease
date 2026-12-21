// Agent-wallet session for on-chart execution. The master wallet never signs orders: it signs one
// approveAgent (and optionally approveBuilderFee) message; orders are signed by a throwaway agent key
// held only in this page's memory, with exchange-verified expiration.
const LEGACY_KEY='charts.exchange.agent.v1'
// Clear pre-upgrade credentials immediately, including tabs that never trade again.
function clearLegacy(storage){try{(storage??globalThis.sessionStorage)?.removeItem(LEGACY_KEY)}catch{}}
clearLegacy()
export const DEFAULT_AGENT_TTL=8*3600000
export const EXTENDED_AGENT_TTL=24*3600000
export const CHATS_AGENT_NAME='charts.polyease'
// Signs through the wallet's own eth_signTypedData_v4. viem's typed-data validator rejects Hyperliquid's
// "HyperliquidTransaction:ApproveAgent" type name, so the request goes to the wallet unchanged instead.
export function providerWallet(provider,address){
 return {
  async signTypedData(params){
   const payload=JSON.stringify({domain:params.domain,types:params.types,primaryType:params.primaryType,message:params.message},(_,v)=>typeof v==='bigint'?v.toString():v)
   return provider.request({method:'eth_signTypedData_v4',params:[address,payload]})
  },
  async getAddresses(){return [address]},
  async getChainId(){return Number.parseInt(await provider.request({method:'eth_chainId'}),16)}
 }
}
export function createExchangeSession({provider,address,loadSdk=()=>import('./exchange.bundle.mjs'),storage,now=Date.now,verifyExpiry}={}){
 clearLegacy(storage)
 let sdk=null,approved=null,cached=null,generation=0,approving=false
 const sdkReady=async()=>sdk??=await loadSdk()
 const clear=()=>{approved=null;cached=null;generation++}
 // Expiry drops the signer without invalidating an approval already in progress (forget/replacement still do).
 const read=()=>{if(approved&&approved.expiresAt<=now()){approved=null;cached=null}return approved}
 const masterClient=async()=>{
  if(!provider||!address)throw Error('wallet_unavailable')
  const s=await sdkReady()
  return new s.ExchangeClient({transport:new s.HttpTransport(),wallet:providerWallet(provider,address)})
 }
 return {
  get ready(){return read()!==null},
  get expiresAt(){return read()?.expiresAt??null},
  get agentAddress(){return read()?.agent??null},
  // Require the signed exchange-side bound and confirm it before keeping the signer.
  async approveAgent({ttlMs=DEFAULT_AGENT_TTL,name=CHATS_AGENT_NAME,verify=verifyExpiry}={}){
   if(!Number.isSafeInteger(ttlMs)||ttlMs<=0||ttlMs>EXTENDED_AGENT_TTL||name!==CHATS_AGENT_NAME)throw Error('invalid_agent_duration')
   if(typeof verify!=='function')throw Error('agent_expiry_unverified')
   if(approving)throw Error('agent_approval_pending')
   approving=true
   const attempt=generation
   try{
    const s=await sdkReady(),agent=s.privateKeyToAccount(s.generatePrivateKey()),expiresAt=now()+ttlMs
    if(attempt!==generation)throw Error('agent_not_approved')
    const res=await(await masterClient()).approveAgent({agentAddress:agent.address,agentName:name+' valid_until '+expiresAt})
    if(res?.status!=='ok')throw Error('agent_rejected')
    // The exchange replaced the named agent. Invalidate all old local clients.
    if(attempt!==generation)throw Error('agent_not_approved')
    clear()
    const id=generation
    if(await verify({agent:agent.address,expiresAt,name})!==true||expiresAt<=now()||id!==generation)throw Error('agent_expiry_unverified')
    approved={account:agent,agent:agent.address,expiresAt,id}
    return {agent:agent.address,expiresAt}
   }finally{approving=false}
  },
  async approveBuilder({builder,maxFeeRate}){
   if(!builder||!/^0x[0-9a-fA-F]{40}$/.test(builder.b)||!/^\d+(\.\d+)?%$/.test(maxFeeRate))throw Error('invalid_builder')
   return (await masterClient()).approveBuilderFee({builder:builder.b,maxFeeRate})
  },
  async client(){
   const stored=read();if(!stored)throw Error('agent_not_approved')
   const s=await sdkReady()
   if(read()!==stored)throw Error('agent_not_approved')
   if(!cached){
    const id=stored.id
    // Even callers holding an older client cannot sign after expiry/forget/replacement.
    const wallet={address:stored.agent,async signTypedData(params){
     const current=read()
     if(!current||current.id!==id)throw Error('agent_not_approved')
     return current.account.signTypedData(params)
    }}
    cached=new s.ExchangeClient({transport:new s.HttpTransport(),wallet})
   }
   return cached
  },
  forget(){clear()}
 }
}
