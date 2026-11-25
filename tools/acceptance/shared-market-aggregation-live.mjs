// Read-only native-vs-aggregate oracle; no redistribution, no write to production.
import {normalizeHistory,intervals} from '../../public/market.mjs'
import {aggregateMinutes} from '../../public/markets/aggregation.mjs'
const symbols=['BTC','ETH','SOL','HYPE'],end=Math.floor(Date.now()/900000)*900000-1,start=end+1-180*60000
const wait=ms=>new Promise(r=>setTimeout(r,ms))
async function get(coin,period){
 const r=await fetch('https://api.hyperliquid.xyz/info',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({type:'candleSnapshot',req:{coin,interval:period,startTime:start,endTime:end}}),signal:AbortSignal.timeout(15000)})
 if(!r.ok)throw Error('HTTP '+r.status)
 const h=normalizeHistory(await r.json(),{coin,period});if(h.rejected||h.duplicates)throw Error('invalid native rows')
 return h.rows.filter(x=>x.timestamp>=start&&x.closeTime<=end)
}
const result=[]
for(const coin of symbols){
 const minuteRows=await get(coin,'1m');await wait(250)
 for(const period of ['5m','15m']){
  const native=await get(coin,period);await wait(250)
  const derived=aggregateMinutes({market:{type:'CRYPTO_PERP',session:'24x7 UTC',priceType:'TRADE'},period:'1m',interval:60000,rows:minuteRows,retrievedAt:Date.now(),id:'live-oracle'},period)
  const byTime=new Map(native.map(r=>[r.timestamp,r]));let exact=0,within=0,mismatch=[]
  for(const r of derived.rows){const n=byTime.get(r.timestamp);if(n&&['open','high','low','close','volume'].every(k=>r[k]===n[k]))exact++
   if(n&&['open','high','low','close'].every(k=>r[k]===n[k])&&Math.abs(r.volume-n.volume)<=1e-8*Math.max(1,n.volume))within++
   else mismatch.push({timestamp:r.timestamp,reason:n?'OHLC or volume mismatch':'missing native row'})}
  result.push({coin,period,minuteRows:minuteRows.length,native:native.length,derived:derived.rows.length,exact,within,excluded:derived.derivation.excluded.length,missingWhole:derived.derivation.missingWholeBuckets,mismatch})
 }
}
console.log(JSON.stringify({start:new Date(start).toISOString(),end:new Date(end).toISOString(),result},null,2))
