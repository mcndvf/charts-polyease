import {initialChartSpec,firstChartRead} from './first-chart-read.mjs'
import {marketFetch,DIRECT_INFO,sourceObservedAt} from './market-transport.mjs'
try{
 const spec=initialChartSpec({search:location.search,hash:location.hash,hidden:document.hidden,storage:localStorage,session:sessionStorage})
 firstChartRead().start(spec,async body=>{
  const response=await marketFetch(DIRECT_INFO,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(15000)},fetch,{priority:'chart',chartHistory:true,waitForRefund:true,module:'chart-history'})
  if(!response.ok){const e=new Error('HTTP '+response.status);e.status=response.status;e.retryAfter=response.headers.get('Retry-After');e.rateLimitSource=response.headers.get('X-Charts-Rate-Limit');throw e}
  const raw=await response.json()
  if(raw&&typeof raw==='object')Object.defineProperty(raw,'sourceObservedAt',{value:sourceObservedAt(response),enumerable:false})
  return raw
 })
}catch{}
