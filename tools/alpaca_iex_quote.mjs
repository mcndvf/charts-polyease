import {open} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
export async function latestIex({symbols,key,secret,fetcher=fetch,now=Date.now}){
 if(!Array.isArray(symbols)||symbols.length<1||symbols.length>30||new Set(symbols).size!==symbols.length||symbols.some(s=>typeof s!=='string'||!/^[A-Z][A-Z0-9.-]{0,14}$/.test(s))||!key||!secret)throw Error('Invalid symbols or missing local credentials');
 const u=new URL('https://data.alpaca.markets/v2/stocks/quotes/latest');u.searchParams.set('symbols',symbols.join(','));u.searchParams.set('feed','iex');u.searchParams.set('currency','USD');
 const r=await fetcher(u,{headers:{'APCA-API-KEY-ID':key,'APCA-API-SECRET-KEY':secret},redirect:'error',signal:AbortSignal.timeout(15000)});
 if(!r.ok)throw Error('Alpaca HTTP '+r.status);
 const raw=await r.text(),retrievedAt=now();if(raw.length>1e6)throw Error('Response too large');
 const d=JSON.parse(raw);if(!d.quotes||typeof d.quotes!=='object'||Array.isArray(d.quotes))throw Error('Invalid quote response');
 const quotes=symbols.map(symbol=>{
  const q=Object.hasOwn(d.quotes,symbol)?d.quotes[symbol]:null,t=Date.parse(q?.t);
  if(!q||!Number.isFinite(t)||t>retrievedAt||![q.bp,q.ap,q.bs,q.as].every(Number.isFinite)||q.bp<=0||q.ap<=0||q.ap<q.bp||q.bs<0||q.as<0)return{symbol,status:'unavailable'};
  return{symbol,status:'observed',quoteTime:q.t,ageMs:retrievedAt-t,bid:q.bp,ask:q.ap,bidSize:q.bs,askSize:q.as,bidVenue:q.bx??null,askVenue:q.ax??null};
 });
 return {schema:'charts.iex_quote_snapshot.v1',source:'Alpaca IEX latest quotes',feed:'iex',currency:'USD',retrievedAt,sha256:createHash('sha256').update(raw).digest('hex'),quotes,raw};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const [list,path]=process.argv.slice(2);if(!path||!list)throw Error('Usage: node tools/alpaca_iex_quote.mjs AAPL,SPY /private/quotes.json');
 const data=await latestIex({symbols:list.split(','),key:process.env.APCA_API_KEY_ID,secret:process.env.APCA_API_SECRET_KEY});
 const f=await open(path,'wx',0o600);try{await f.writeFile(JSON.stringify(data,null,2))}finally{await f.close()}
 console.log(JSON.stringify(data.quotes,null,2));
}
