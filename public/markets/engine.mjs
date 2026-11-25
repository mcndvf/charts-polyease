import {validateCalendar,calendarAudit,nyseCoreCalendar} from '../market-calendar.mjs'
import { intervals, validBar } from '../market.mjs';
import { calculateIndicator, INDICATOR_VERSION } from '../indicators.mjs';
const MARKETS=['EQUITY','ETF','INDEX','FX','FUTURE','OPTION','CRYPTO_SPOT','CRYPTO_PERP','BOND'];
const PRICE_TYPES=['TRADE','MID','MARK','INDEX','REFERENCE','BID','ASK'];
export async function parseMarketFile(text, now=Date.now()) {
 if(typeof text!=='string'||text.length>12e6)throw Error('File too large');
 const p=JSON.parse(text),m=p?.market;
 const label=v=>typeof v==='string'&&v.trim().length>0&&v.length<=120&&!/[\u0000-\u001f]/.test(v);
 if(p.schema!=='charts.market_history.v1'||!m||!['symbol','venue','source','currency','session','adjustment'].every(k=>label(m[k]))||!MARKETS.includes(m.type)||!PRICE_TYPES.includes(m.priceType)||!Object.hasOwn(intervals,p.period)||!Array.isArray(p.rows)||!p.rows.length||p.rows.length>15000)throw Error('Invalid explicit market identity or rows');
 if(!Number.isSafeInteger(p.retrievedAt)||p.retrievedAt>now||p.retrievedAt<0)throw Error('Invalid retrieval time');
 const interval=intervals[p.period];let previous=-1;
 const rows=p.rows.map(r=>{
  if(!validBar(r)||r.timestamp<=previous||!Number.isSafeInteger(r.closeTime)||r.closeTime<r.timestamp||r.closeTime>=p.retrievedAt)throw Error('Invalid, unordered or unclosed bar');
  if(r.timestamp<previous+1)throw Error('Overlapping bars');
  previous=r.closeTime;
  return {timestamp:r.timestamp,closeTime:r.closeTime,open:r.open,high:r.high,low:r.low,close:r.close,volume:r.volume,...(r.turnover===undefined?{}:{turnover:r.turnover})};
 });
 const identity=Object.fromEntries(['symbol','venue','source','currency','type','priceType','session','adjustment'].map(k=>[k,m[k]]));
 const calendar=p.calendar!==undefined?validateCalendar(p.calendar,m.venue):m.venue==='NYSE'&&m.session==='NYSE CORE'&&['EQUITY','ETF'].includes(m.type)?nyseCoreCalendar():null
 const calendarQuality=calendarAudit(rows,calendar,interval)
 const hash=[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text)))].map(v=>v.toString(16).padStart(2,'0')).join('');
 return {id:hash,market:identity,period:p.period,interval,retrievedAt:p.retrievedAt,rows,provenance:'user_supplied_unverified',calendarVerified:false,calendar,calendarQuality,engineVersion:INDICATOR_VERSION};
}
export function researchValues(snapshot){const {rows,interval}=snapshot;return {sma:calculateIndicator(rows,'SMA',[20],interval).at(-1)?.p0??null,rsi:calculateIndicator(rows,'RSI',[14],interval).at(-1)?.p0??null};}

