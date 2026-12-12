import {requirePineHistory,pineRunCancelled} from './workspace-pine.mjs'
import {historyRetryDelay} from './market-transport.mjs'
// A Pine run may recover once from a temporary HTTP history outage.
// Use the same feed reader and its cooldown; never retry an actual 429.
export async function retryPineHistory(read,{current=()=>true,retryAt=()=>0,now=Date.now,wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))}={}){
 const check=()=>{if(!current())throw Object.assign(Error('Pine history session changed'),{pineStage:'data',cancelled:true})}
 const attempt=async()=>{check();try{return await requirePineHistory(read())}finally{check()}}
 try{return await attempt()}
 catch(error){
  if(pineRunCancelled(error))throw error
  const status=error?.status??(error?.message==='market_endpoint_unavailable'?503:Number(/^(?:(?:Financial data|Financial catalog|Economic timeline) )?HTTP (408|5[0-9]{2})$/.exec(error?.message??'')?.[1]))
  if(status!==408&&!(status>=500&&status<=599))throw error
  const t=now(),delay=Math.max(15000,historyRetryDelay({status,retryAfter:error.retryAfter},1,t),retryAt()-t)
  if(!Number.isFinite(delay)||delay>30000)throw error
  await wait(delay);check()
  // Another pane may have extended the same feed's cooldown during the wait.
  if(retryAt()>now())throw error
  return attempt()
 }
}
