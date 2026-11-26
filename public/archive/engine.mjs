import {market,isSpotMarket} from '../market.mjs';
export async function loadArchive(bundle){
 const raw=bundle?.payload_json;if(typeof raw!=='string'||!(/^[a-f0-9]{64}$/).test(bundle.sha256)||raw.length>40e6)throw Error('Invalid archive');
 const hash=[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(raw)))].map(b=>b.toString(16).padStart(2,'0')).join('');
 if(hash!==bundle.sha256)throw Error('Archive integrity mismatch');
 const p=JSON.parse(raw);if(p.schema!=='charts.observed_market_archive.v1'||!(isSpotMarket(p.coin)||(/^[A-Z0-9][A-Z0-9:_-]{0,39}$/).test(p.coin))||p.source!==market(p.coin).id||p.completeness!=='observed_only_no_exchange_sequence_guarantee'||!Number.isSafeInteger(p.start_ms)||!Number.isSafeInteger(p.end_ms)||p.end_ms<p.start_ms||!Array.isArray(p.records)||p.records.length>25000)throw Error('Invalid metadata');
 let last=p.start_ms;const ids=new Set();
 for(const r of p.records){if(!Number.isSafeInteger(r.received)||r.received<last||r.received>p.end_ms||!r.data||!['trade','book','context'].includes(r.kind))throw Error('Invalid record');last=r.received;
  if(r.kind==='trade'){const d=r.data,id=d.time+':'+d.tid;if(d.coin!==p.coin||!Number.isSafeInteger(d.time)||!Number.isSafeInteger(d.tid)||!Number.isFinite(d.price)||d.price<=0||!Number.isFinite(d.size)||d.size<=0||![null,'A','B'].includes(d.side)||ids.has(id))throw Error('Invalid trade');ids.add(id)}
  if(r.kind==='book'){const d=r.data;if(!Number.isSafeInteger(d.time)||!Array.isArray(d.bids)||!Array.isArray(d.asks)||[...d.bids,...d.asks].some(v=>!Number.isFinite(v.price)||v.price<=0||!Number.isFinite(v.size)||v.size<=0||!Number.isSafeInteger(v.orders)||v.orders<0))throw Error('Invalid book')}
 }
 return {hash,payload:p}
}
export function frameAt(p,n){if(!Number.isInteger(n)||n<0||n>p.records.length)throw Error('Invalid position');let book=null,trade=null,context=null,tradeCount=0,delta=0,unknown=0;for(const r of p.records.slice(0,n)){if(r.kind==='book')book=r;if(r.kind==='context')context=r;if(r.kind==='trade'){trade=r;tradeCount++;if(r.data.side==='B')delta+=r.data.size;else if(r.data.side==='A')delta-=r.data.size;else unknown+=r.data.size}}
 return{book,trade,context,tradeCount,delta,unknown,received:n?p.records[n-1].received:p.start_ms}
}

export function segmentIndex(items){
 const ordered=[...new Map(items.map(x=>[x.hash,x])).values()].sort((a,b)=>a.payload.start_ms-b.payload.start_ms);
 if(ordered.some(x=>x.payload.source!==ordered[0]?.payload.source))throw Error('不同市场不可混合回放');
 return ordered.map((x,i)=>({...x,gapMs:i?Math.max(0,x.payload.start_ms-ordered[i-1].payload.end_ms):null,overlap:i?x.payload.start_ms<ordered[i-1].payload.end_ms:false}));
}
