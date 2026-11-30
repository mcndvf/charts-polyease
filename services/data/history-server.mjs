// Optional shared closed-history endpoint. The existing source entitlement
// registry is the authority; unknown/conditional permissions fail closed.
import {createServer} from 'node:http'
import {pathToFileURL} from 'node:url'
import {createHistoryStore} from './history-store.mjs'
import {createHistoryArchive,validateHistoryRange,nativeHistoryAvailable} from '../../public/history-archive.mjs'
import {checkEntitlement} from '../../public/data/registry.mjs'
import {binanceMarket,intervals,hyperliquidCandleRequest,hyperliquidWeeksFromDays} from '../../public/market.mjs'
import {createBinanceClient} from '../../public/binance-market.mjs'
import {createBudget} from './market-hub.mjs'
const source=coin=>binanceMarket(coin)?coin.startsWith('BINANCE:SPOT:')?'binance-spot':'binance-usdm':'hyperliquid-rest'
const allowed=coin=>checkEntitlement(source(coin),'serverPublic').allowed
export function createHistoryServer({database,enabled=false,entitled=allowed,fetcher=fetch,now=Date.now,port=0}={}){
 if(!database)throw Error('History database path required')
 const store=createHistoryStore(database,{now}),budget=createBudget({limit:600,concurrency:2,maxQueue:32,now})
 const binance=createBinanceClient({fetcher,now}),fetchPage=async(spec,start,end)=>{
  if(!enabled||!entitled(spec.coin))throw Error('source_not_authorized')
  if(binanceMarket(spec.coin))return binance.request(spec.coin,spec.period,start,end)
  const interval=spec.period==='1w'?'1d':spec.period
  return budget.run(20+Math.ceil(Math.min(5000,(end-start+1)/intervals[interval])/60),async()=>{
   const r=await fetcher('https://api.hyperliquid.xyz/info',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({type:'candleSnapshot',req:hyperliquidCandleRequest({coin:spec.coin,interval:spec.period,startTime:start,endTime:end})}),signal:AbortSignal.timeout(15000),redirect:'error'})
   if(r.status===429){budget.cooldown();throw Error('upstream_limited')}if(!r.ok)throw Error('upstream_http')
   const text=await r.text();if(text.length>4*1024*1024)throw Error('upstream_too_large');const raw=JSON.parse(text);return spec.period==='1w'?hyperliquidWeeksFromDays(raw,now()):raw
  })
 }
 const archive=createHistoryArchive({store,fetchPage,now,canFetch:nativeHistoryAvailable})
 const pending=new Map()
 const server=createServer(async(req,res)=>{
  const json=(status,body)=>{res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(body))}
  if(req.method!=='GET'||!req.url.startsWith('/history/api/candles?'))return json(404,{error:'not_found'})
  try{
   const u=new URL(req.url,'http://localhost'),spec={coin:u.searchParams.get('coin'),period:u.searchParams.get('period')},start=Number(u.searchParams.get('start')),end=Number(u.searchParams.get('end'))
   if(!enabled||!entitled(spec.coin))return json(403,{error:'source_not_authorized'})
   validateHistoryRange(spec,start,end,now())
   const key=JSON.stringify([spec.coin,spec.period,start,end])
   if(!pending.has(key)){
    if(pending.size>=8)return json(503,{error:'history_busy'})
    const task=archive.get(spec,start,end).finally(()=>pending.delete(key));pending.set(key,task)
   }
   try{json(200,await pending.get(key))}catch(e){json(503,{error:String(e.message).slice(0,100)})}
  }catch(e){json(400,{error:String(e.message).slice(0,100)})}
 })
 server.requestTimeout=60000;server.headersTimeout=10000
 return {server,store,close:()=>{budget.close();store.close()},port}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const {server,close}=createHistoryServer({database:process.env.CHARTS_HISTORY_DB,enabled:process.env.CHARTS_HISTORY_ENABLED==='1'})
 process.on('SIGTERM',()=>server.close(()=>{close();process.exit(0)}))
 server.listen(Number(process.env.CHARTS_HISTORY_PORT||8802),'127.0.0.1')
}
