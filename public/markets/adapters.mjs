import {intervals} from '../market.mjs';
import {parseMarketFile} from './engine.mjs';
const sha=async text=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text)))].map(x=>x.toString(16).padStart(2,'0')).join('');
const numeric=x=>{if(typeof x!=='number'&&(typeof x!=='string'||!/^\d+(?:\.\d+)?(?:[eE][+-]?\d+)?$/.test(x)))throw Error('Invalid numeric field');const n=Number(x);if(!Number.isFinite(n)||n<0)throw Error('Invalid numeric value');return n};
const integer=x=>{const n=numeric(x);if(!Number.isSafeInteger(n))throw Error('Invalid timestamp');return n};
export async function convertExchangeHistory(raw,{adapter,symbol,currency,period,timeUnit,retrievedAt,permittedLocalUse},now=Date.now()){
 if(permittedLocalUse!==true)throw Error('Confirm permitted local use');
 if(typeof raw!=='string'||new TextEncoder().encode(raw).length>8e6||!(/^[A-Z0-9]{1,32}$/).test(currency??'')||!(/^[A-Z0-9-]{2,40}$/).test(symbol??'')||!Number.isSafeInteger(retrievedAt)||retrievedAt>now||!Object.hasOwn(intervals,period)||period==='1w')throw Error('Invalid source settings');
 const ms=intervals[period],rows=[];let venue,type='CRYPTO_SPOT',source;
 if(adapter==='binance-spot'||adapter==='binance-usdm'){
  venue='Binance';source='Binance Vision '+(adapter==='binance-spot'?'Spot':'USD-M perpetual (user declared)');
  if(adapter==='binance-usdm'){type='CRYPTO_PERP';if(timeUnit!=='ms')throw Error('USD-M requires milliseconds')}
  if(!['ms','us'].includes(timeUnit)||!symbol.endsWith(currency)||symbol===currency)throw Error('Explicit Binance symbol, quote and timestamp unit required');
  const scale=timeUnit==='us'?1000:1;
  const lines=raw.trim().split(/\r?\n/);
  if(lines[0]?.startsWith('open_time,'))lines.shift();
  if(!lines.length||lines.length>15000)throw Error('Invalid row count');
  for(const line of lines){
   const x=line.split(',');if(x.length!==12)throw Error('Expected 12 Binance columns');
   const a=integer(x[0]),b=integer(x[6]);
   if(a%scale||b!==a+ms*scale-1)throw Error('Unaligned or invalid inclusive source end');
   const timestamp=a/scale;
   rows.push({timestamp,closeTime:timestamp+ms-1,open:numeric(x[1]),high:numeric(x[2]),low:numeric(x[3]),close:numeric(x[4]),volume:numeric(x[5]),turnover:numeric(x[7])});
  }
 }else if(adapter==='coinbase-exchange'){
  venue='Coinbase Exchange';source='Coinbase Exchange candles';
  if(!symbol.endsWith('-'+currency)||!['1m','5m','15m','1h','1d'].includes(period)||timeUnit!=='s')throw Error('Explicit Coinbase product, quote and seconds required');
  const data=JSON.parse(raw);if(!Array.isArray(data)||!data.length||data.length>15000)throw Error('Invalid candle array');
  for(const x of data){if(!Array.isArray(x)||x.length!==6)throw Error('Expected six Coinbase fields including volume');const timestamp=integer(x[0])*1000;rows.push({timestamp,closeTime:timestamp+ms-1,low:numeric(x[1]),high:numeric(x[2]),open:numeric(x[3]),close:numeric(x[4]),volume:numeric(x[5])})}
 }else throw Error('Unsupported adapter');
 rows.sort((a,b)=>a.timestamp-b.timestamp);
 if(rows.some((r,i)=>r.timestamp%ms!==0||r.closeTime>=retrievedAt||(i&&r.timestamp<=rows[i-1].timestamp)))throw Error('Duplicate, unaligned or unelapsed source bar');
 const result={schema:'charts.market_history.v1',market:{symbol,venue,source,currency,type,priceType:'TRADE',session:'24x7 UTC',adjustment:'none'},period,retrievedAt,rows,derivation:{adapter,version:'1.0.0',inputSha256:await sha(raw),timeUnit,sourceIdentity:'user declared',availability:'local conversion time; source provenance unverified',missingBars:rows.slice(1).reduce((n,r,i)=>n+(r.timestamp-rows[i].timestamp)/ms-1,0)}};
 await parseMarketFile(JSON.stringify(result),now);return result;
}
