// A page chooses its market transport once. Never silently fall back from an
// enabled shared feed on individual upstream failures or throttling.
export const DIRECT_INFO='https://api.hyperliquid.xyz/info',DIRECT_WS='wss://api.hyperliquid.xyz/ws'
let choice
const direct={mode:'direct',info:DIRECT_INFO,ws:DIRECT_WS}
export async function marketTransport(){
 if(typeof window==='undefined'||!globalThis.location)return direct
 if(!choice)choice=(async()=>{
  const shared={mode:'shared',info:'/gateway/market/info',ws:(location.protocol==='https:'?'wss:':'ws:')+'//'+location.host+'/gateway/market/ws'}
  let prior=false;try{prior=sessionStorage.getItem('charts.shared-market')==='1'}catch{}
  try{
   const r=await fetch('/gateway/market/status',{cache:'no-store',signal:AbortSignal.timeout(2000)})
   if(r.ok){const status=await r.json();if(status?.enabled===true){try{sessionStorage.setItem('charts.shared-market','1')}catch{}return shared}
    if(status?.enabled===false){try{sessionStorage.removeItem('charts.shared-market')}catch{}return direct}}
  }catch{}
  return prior?shared:direct
 })()
 return choice
}
export function sourceObservedAt(response,receivedAt=Date.now()){
 const raw=response.headers?.get('X-Market-Observed-At'),t=Number(raw)
 return raw!==null&&raw!==undefined&&Number.isSafeInteger(t)&&t>0&&t<=receivedAt?t:receivedAt
}
