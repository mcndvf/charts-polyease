import {infoFetch} from '../../public/market-transport.mjs';
import {normalizeHistory,summarizeBars} from '../../public/market.mjs';
export const minuteAssets=Object.freeze(['BTC','ETH','SOL','HYPE']);
const source='Hyperliquid Info candleSnapshot (local)',minute=60000;
export const minuteSeries=coin=>JSON.stringify([coin,'Hyperliquid',source,'USD','CRYPTO_PERP','TRADE','24x7 UTC','none','1m']);
export async function collectMinuteHistory(store,coin,{fetcher=fetch,now=Date.now}={}){
 if(!minuteAssets.includes(coin))throw Error('Unsupported minute asset');
 const t=now(),lastEnd=Math.floor(t/minute)*minute-1,old=store.asOf(minuteSeries(coin),t);
 const last=old?JSON.parse(old.raw).rows.at(-1):null;
 if(last?.closeTime===lastEnd)return {coin,reused:true,rows:0,last:last.timestamp};
 // Overlap two minutes; after a prolonged outage request only the exchange's available range.
 const startTime=Math.max(lastEnd+1-5000*minute,last?last.timestamp-minute:lastEnd+1-5000*minute);
 const response=await infoFetch('https://api.hyperliquid.xyz/info',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({type:'candleSnapshot',req:{coin,interval:'1m',startTime,endTime:lastEnd}}),signal:AbortSignal.timeout(20000)},fetcher);
 if(!response.ok)throw Error('Minute history HTTP '+response.status);
 const raw=await response.text();if(Buffer.byteLength(raw)>4e6)throw Error('Minute response exceeds limit');
 const n=normalizeHistory(JSON.parse(raw),{coin,period:'1m'}),captured=now();
 if(n.rejected||n.duplicates)throw Error('Invalid minute candles');
 const rows=n.rows.filter(r=>r.closeTime<=lastEnd&&r.closeTime<captured);
 if(!rows.length||rows.some(r=>r.timestamp%minute))throw Error('No aligned elapsed minutes');
 // Preserve genuine gaps: never infer missing candles.
 const gaps=summarizeBars(rows,minute),gapBefore=last?Math.max(0,(rows[0].timestamp-last.timestamp)/minute-1):null;
 const record=await store.add(JSON.stringify({schema:'charts.market_history.v1',market:{symbol:coin,venue:'Hyperliquid',source,currency:'USD',type:'CRYPTO_PERP',priceType:'TRADE',session:'24x7 UTC',adjustment:'none'},period:'1m',retrievedAt:captured,rows,provenance:'elapsed, exchange confirmation not verified'}));
 return {coin,reused:false,rows:rows.length,first:rows[0].timestamp,last:rows.at(-1).timestamp,missing:gaps.length,gapBefore,completeThrough:rows.at(-1).closeTime===lastEnd,captured:record.captured};
}
