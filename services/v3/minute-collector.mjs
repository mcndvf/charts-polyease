// Private-use minute cache collector. No customer data or public feed.
// Share the existing SQLite archive and rate limiter, and never run alongside
// the legacy minute writer. Independent of slow chain/stability research.
import {createLocalHistory} from '../data/local-history.mjs'
import {createWeightedFetcher} from '../../public/v3/data-session.mjs'
import {collectMinuteHistory,minuteAssets} from './minute-history.mjs'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {startPrivateLiveWriter} from './private-live-source.mjs'
export function startMinuteCollector({store,fetcher=fetch,now=Date.now,interval=2000,retry=5000,settleMs=0,collect=collectMinuteHistory,onResult=()=>{}}){
 if(!Number.isSafeInteger(interval)||interval<1000||!Number.isSafeInteger(retry)||retry<2000||!Number.isSafeInteger(settleMs)||settleMs<0||settleMs>5000)throw Error('Invalid collector cadence')
 const rate=createWeightedFetcher({fetcher,budget:600,now})
 const last=new Map(),retryAt=new Map();let busy=false,closed=false
 async function tick(){
  if(busy||closed)return;busy=true
  try{
   const at=now(),target=Math.floor(at/60000)*60000-1
   // A close observed within the first second has been revised by the source.
   // Delay the initial capture, not its availability timestamp. This is a
   // local settling interval, not a claim of exchange finality.
   if(at-target-1<settleMs)return
   await Promise.all(minuteAssets.map(async coin=>{
    if(last.get(coin)===target||now()<(retryAt.get(coin)??0))return
    try{
     const result=await collect(store,coin,{now,fetcher:(url,opts)=>rate.fetcher(url,{...opts,signal:undefined})})
     const complete=(result.completeThrough===true||result.reused===true)&&result.last===target-59999
     if(complete)last.set(coin,target)
     else retryAt.set(coin,now()+retry)
     onResult({coin,target,complete,captured:result.captured??null,delayMs:complete&&result.captured!==undefined?result.captured-target-1:null,reused:!!result.reused})
    }catch(e){retryAt.set(coin,now()+retry);onResult({coin,target,error:e.message})}
   }))
  }finally{busy=false}
 }
 const timer=setInterval(()=>void tick(),interval);void tick()
 return {tick,close(){closed=true;clearInterval(timer)},get busy(){return busy}}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 process.umask(0o077)
 const [dir,permission]=process.argv.slice(2)
 if(!dir||permission!=='--permitted-local-use')throw Error('Usage: minute-collector.mjs PRIVATE_DIR --permitted-local-use')
 const store=createLocalHistory({database:join(dir,'v3-minute.sqlite')})
 const collector=startMinuteCollector({store,settleMs:3000,onResult:r=>console.log(JSON.stringify({...r,settleMs:3000}))})
 const live=startPrivateLiveWriter({file:join(dir,'v3-forming.json'),onStatus:r=>console.log(JSON.stringify({live:r}))})
 let stopping=false
 function shutdown(){if(stopping)return;stopping=true;collector.close();live.close();const timer=setInterval(()=>{if(!collector.busy){clearInterval(timer);store.close();process.exitCode=0}},50)}
 process.on('SIGTERM',shutdown);process.on('SIGINT',shutdown)
}
