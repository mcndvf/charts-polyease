// Agent-wallet session for on-chart execution. The master wallet never signs orders: it signs one
// approveAgent (and optionally approveBuilderFee) message; orders are signed by a throwaway agent key
// kept only in this tab's sessionStorage, bound to the master address, and removable at any time.
const KEY='charts.exchange.agent.v1'
const same=(a,b)=>typeof a==='string'&&typeof b==='string'&&a.toLowerCase()===b.toLowerCase()
export function createExchangeSession({provider,address,loadSdk=()=>import('./exchange.bundle.mjs'),storage=globalThis.sessionStorage,now=Date.now}={}){
 let sdk=null,cached=null
 const sdkReady=async()=>sdk??=await loadSdk()
 const read=()=>{try{const v=JSON.parse(storage.getItem(KEY)??'null');return v&&same(v.master,address)&&/^0x[0-9a-f]{64}$/i.test(v.key)&&Number.isFinite(v.expiresAt)&&v.expiresAt>now()?v:null}catch{return null}}
 const masterClient=async()=>{
  if(!provider||!address)throw Error('wallet_unavailable')
  const s=await sdkReady()
  const wallet=s.createWalletClient({account:address,transport:s.custom(provider)})
  return new s.ExchangeClient({transport:new s.HttpTransport(),wallet})
 }
 return {
  get ready(){return read()!==null},
  get expiresAt(){return read()?.expiresAt??null},
  // Requires the person's wallet signature; stores the agent key only after Hyperliquid accepts it.
  async approveAgent({ttlMs=8*3600000,name='charts.polyease'}={}){
   const s=await sdkReady(),key=s.generatePrivateKey(),agent=s.privateKeyToAccount(key)
   const res=await(await masterClient()).approveAgent({agentAddress:agent.address,agentName:name})
   if(res?.status&&res.status!=='ok')throw Error('agent_rejected')
   storage.setItem(KEY,JSON.stringify({master:address,key,agent:agent.address,expiresAt:now()+ttlMs}));cached=null
   return {agent:agent.address,expiresAt:now()+ttlMs}
  },
  async approveBuilder({builder,maxFeeRate}){
   if(!builder||!/^0x[0-9a-fA-F]{40}$/.test(builder.b)||!/^\d+(\.\d+)?%$/.test(maxFeeRate))throw Error('invalid_builder')
   return (await masterClient()).approveBuilderFee({builder:builder.b,maxFeeRate})
  },
  async client(){
   const stored=read();if(!stored)throw Error('agent_not_approved')
   const s=await sdkReady()
   return cached&&cached.key===stored.key?cached.client:(cached={key:stored.key,client:new s.ExchangeClient({transport:new s.HttpTransport(),wallet:s.privateKeyToAccount(stored.key)})}).client
  },
  forget(){try{storage.removeItem(KEY)}catch{};cached=null}
 }
}
