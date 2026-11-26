import {marketTransport,marketFetch,sourceObservedAt} from '../market-transport.mjs';
import {intervals,normalizeHistory,summarizeBars,market,isSpotMarket} from '../market.mjs';
import {calculate,OPERATIONS} from './engine.mjs';
export async function cryptoResearch({coin,period,n,op,fetcher=fetch,now=Date.now,knownMarkets=null}){
 if(!(['BTC','ETH','SOL','HYPE'].includes(coin)||knownMarkets instanceof Set&&knownMarkets.has(coin)&&(isSpotMarket(coin)||typeof coin==='string'&&/^(?:xyz:)?[A-Za-z0-9._-]{1,30}$/.test(coin)))||!['1h','4h','1d'].includes(period)||!Number.isInteger(n)||n<2||n>250||!OPERATIONS.includes(op))throw Error('无效 Crypto 查询参数');
 const interval=intervals[period],start=now();
 const transport=await marketTransport();
 const res=await marketFetch(transport.info,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({type:'candleSnapshot',req:{coin,interval:period,startTime:start-(n+2)*interval,endTime:start}}),signal:AbortSignal.timeout(15000)},fetcher);
 if(!res.ok)throw Error('Hyperliquid HTTP '+res.status);
 const raw=await res.text(),retrieved=now();
 if(raw.length>2e6)throw Error('数据过大');
 const data=JSON.parse(raw),observedAt=sourceObservedAt(res,retrieved),times=new Map(data.map(r=>[Number(r.t),Number.isSafeInteger(r._marketObservedAt)?Math.min(r._marketObservedAt,retrieved):observedAt]));
 const {rows,rejected,duplicates}=normalizeHistory(data,{coin,period});
 if(rejected||duplicates)throw Error('存在无效或重复行情');
 const closed=rows.filter(r=>r.closeTime<Math.min(start,times.get(r.timestamp)??observedAt)).slice(-n);
 if(!closed.length||summarizeBars(closed,interval).length)throw Error('没有连续的已结束 K 线');
 const digest=[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(raw)))].map(x=>x.toString(16).padStart(2,'0')).join('');
 const result=calculate(closed.map(r=>({date:new Date(r.closeTime).toISOString(),value:r.close,rawValue:String(r.close)})),op,n);
 return {result,source:market(coin).id,period,retrievedAt:new Date(retrieved).toISOString(),sha256:digest,excludedOpen:rows.filter(r=>r.closeTime>=start).length,semantics:'Completed candle close prices only; range is close-price range, not intrabar highs/lows. '+transport.mode+' transport. Historical availability not independently verified.'};
}
