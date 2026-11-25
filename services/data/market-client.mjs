// Optional server-internal consumer of the same dedicated market process.
// Rights are separate from the public client route and neither is inferred.
import {checkEntitlement} from '../../public/data/registry.mjs'
export function createInternalMarketFetcher({enabled=false,publicOrigin,port=8801}={}){
 const allowed=['hyperliquid-rest','hyperliquid-ws'].every(id=>['serverPublic','serverInternal'].every(purpose=>checkEntitlement(id,purpose).allowed))
 if(!enabled||!allowed||typeof publicOrigin!=='string'||!Number.isInteger(port)||port<1||port>65535)return null
 return (url,options)=>{
  if(url!=='https://api.hyperliquid.xyz/info'||options?.method!=='POST')throw Error('invalid_internal_market_request')
  return fetch('http://127.0.0.1:'+port+'/gateway/market/info',{...options,headers:{...options.headers,origin:publicOrigin},redirect:'error'})
 }
}
