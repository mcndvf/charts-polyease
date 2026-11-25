import {t as uiText,tr as uiFormat} from "../i18n/runtime.mjs"
import {aggregateSessionMinutes} from '../market-calendar.mjs'
import {intervals,validBar} from '../market.mjs';
const minute=60000,weekOrigin=Date.UTC(1970,0,5);
export const AGGREGATION_VERSION='1.0.0';
export const AGGREGATION_PERIODS=['5m','15m','1h','4h','1d','1w'];
// Deliberately limited to declared 24/7 UTC trade bars. No exchange calendar
// inference, no cross-market aggregation, no synthetic missing bars.
export function aggregateMinutes(snapshot,target){
 if(snapshot?.calendar&&snapshot.period==='1m'&&['5m','15m','1h','4h','1d'].includes(target)){
  const result=aggregateSessionMinutes(snapshot,intervals[target]/60000)
  return {schema:'charts.market_history.v1',market:{...snapshot.market},period:target,retrievedAt:snapshot.retrievedAt,rows:result.rows,calendar:{...snapshot.calendar},derivation:{algorithm:result.algorithm,version:result.algorithm,inputSha256:snapshot.id,sourcePeriod:'1m',targetPeriod:target,observedRows:snapshot.rows.length,excluded:result.excluded,missingWholeBuckets:null,finality:'elapsed-not-exchange-confirmed'}}
 }
 if(snapshot?.period!=='1m'||snapshot.interval!==minute||!['CRYPTO_SPOT','CRYPTO_PERP'].includes(snapshot.market?.type)||snapshot.market.session!=='24x7 UTC'||snapshot.market.priceType!=='TRADE'||!AGGREGATION_PERIODS.includes(target))throw Error(uiText('仅支持声明 24x7 UTC 的 Crypto 逐分钟成交 K 线'));
 const interval=intervals[target],origin=target==='1w'?weekOrigin:0,n=interval/minute;
 if(!Array.isArray(snapshot.rows)||!snapshot.rows.length||snapshot.rows.length>15000)throw Error(uiText('无效源记录'));
 let previous=-1;const groups=new Map();
 for(const r of snapshot.rows){
  if(!validBar(r)||r.timestamp%minute!==0||r.timestamp<=previous||r.closeTime!==r.timestamp+minute-1||r.closeTime>=snapshot.retrievedAt)throw Error(uiText('源记录不连续排序、未结束或未对齐分钟'));
  previous=r.timestamp;
  const t=Math.floor((r.timestamp-origin)/interval)*interval+origin;
  if(!groups.has(t))groups.set(t,[]);
  groups.get(t).push(r);
 }
 const rows=[],excluded=[];
 for(const [t,group] of groups){
  if(group.length!==n||group[0].timestamp!==t||group.at(-1).closeTime!==t+interval-1){excluded.push({timestamp:t,observed:group.length,expected:n});continue}
  const volume=group.reduce((a,r)=>a+r.volume,0);
  const out={timestamp:t,closeTime:t+interval-1,open:group[0].open,high:Math.max(...group.map(r=>r.high)),low:Math.min(...group.map(r=>r.low)),close:group.at(-1).close,volume};
  if(group.every(r=>r.turnover!==undefined))out.turnover=group.reduce((a,r)=>a+r.turnover,0);
  if(!validBar(out))throw Error(uiText('聚合结果超出数值范围'));
  rows.push(out);
 }
 return {schema:'charts.market_history.v1',market:{...snapshot.market},period:target,retrievedAt:snapshot.retrievedAt,rows,
  derivation:{algorithm:'complete-utc-minute-aggregation',version:AGGREGATION_VERSION,inputSha256:snapshot.id,sourcePeriod:'1m',targetPeriod:target,originMs:origin,observedRows:snapshot.rows.length,excluded,missingWholeBuckets:Math.floor(([...groups.keys()].at(-1)-[...groups.keys()][0])/interval)+1-groups.size,finality:'elapsed-not-exchange-confirmed'}};
}
// Display-only synthetic OHLC: no volume/turnover or trading-price claims.
export function heikinAshi(rows,interval){
 let prev,sourceTime;
 return rows.map(r=>{
  if(!validBar(r))throw Error(uiText('无效源K线'));
  if(sourceTime!==undefined&&r.timestamp-sourceTime!==interval)prev=undefined;
  const close=(r.open+r.high+r.low+r.close)/4,open=prev?(prev.open+prev.close)/2:(r.open+r.close)/2;
  const next={timestamp:r.timestamp,open,close,high:Math.max(r.high,open,close),low:Math.min(r.low,open,close)};
  sourceTime=r.timestamp;prev=next;return next;
 });
}
