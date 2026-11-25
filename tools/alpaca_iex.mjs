import {open} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
export function normalizeIex(symbol,data,retrievedAt){
 if(!/^[A-Z][A-Z0-9.-]{0,14}$/.test(symbol)||!Array.isArray(data)||!data.length||!Number.isSafeInteger(retrievedAt))throw Error('Invalid IEX response');
 const rows=data.map(r=>{const timestamp=Date.parse(r.t);if(!Number.isSafeInteger(timestamp)||![r.o,r.h,r.l,r.c,r.v].every(Number.isFinite)||r.l<=0||r.h<Math.max(r.o,r.c)||r.l>Math.min(r.o,r.c)||r.v<0)throw Error('Invalid bar');return{timestamp,closeTime:timestamp+86400000-1,open:r.o,high:r.h,low:r.l,close:r.c,volume:r.v}}).filter(r=>r.closeTime<retrievedAt).sort((a,b)=>a.timestamp-b.timestamp);
 if(!rows.length||new Set(rows.map(r=>r.timestamp)).size!==rows.length)throw Error('No completed unique bars');
 return{schema:'charts.market_history.v1',market:{symbol,venue:'IEX',source:'Alpaca Stock Bars feed=iex',currency:'USD',type:'EQUITY',priceType:'TRADE',session:'Provider daily aggregate; conservative 24h completion window; session boundaries unverified',adjustment:'raw'},period:'1d',retrievedAt,rows};
}
export async function downloadIex({symbol,start,end,key,secret,fetcher=fetch,now=Date.now()}){
 if(!/^[A-Z][A-Z0-9.-]{0,14}$/.test(symbol)||!/^\d{4}-\d{2}-\d{2}$/.test(start)||!/^\d{4}-\d{2}-\d{2}$/.test(end)||Date.parse(start)>=Date.parse(end)||!key||!secret)throw Error('Invalid parameters or missing local Alpaca credentials');
 const u=new URL('https://data.alpaca.markets/v2/stocks/'+encodeURIComponent(symbol)+'/bars');for(const[k,v]of Object.entries({timeframe:'1Day',start,end,feed:'iex',adjustment:'raw',limit:'10000',sort:'asc'}))u.searchParams.set(k,v);
 const r=await fetcher(u,{headers:{'APCA-API-KEY-ID':key,'APCA-API-SECRET-KEY':secret},redirect:'error',signal:AbortSignal.timeout(20000)});
 if(!r.ok)throw Error('Alpaca HTTP '+r.status);const d=await r.json();if(d.next_page_token)throw Error('Range exceeds one bounded request; shorten dates');
 return normalizeIex(symbol,d.bars,now);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const [symbol,start,end,path]=process.argv.slice(2);if(!path)throw Error('Usage: node tools/alpaca_iex.mjs SYMBOL START END OUT.json');
 const data=await downloadIex({symbol,start,end,key:process.env.APCA_API_KEY_ID,secret:process.env.APCA_API_SECRET_KEY});
 const f=await open(path,'wx',0o600);try{await f.writeFile(JSON.stringify(data,null,2))}finally{await f.close()}console.log('Saved '+data.rows.length+' IEX daily bars to local file.');
}

