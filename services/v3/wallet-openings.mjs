// Read-only official Hyperliquid fills. A new position starts at zero;
// additions, closing trades, spot trades and ambiguous reversals are excluded.
export const OPENING_WINDOW=5*60000
export function walletOpenings(rows,now){
 if(!Array.isArray(rows))throw Error('invalid_fill_response')
 const out=new Map()
 for(const r of rows){
  if(!r||!Number.isSafeInteger(r.time)||r.time<now-OPENING_WINDOW||r.time>now)continue
  if(typeof r.coin!=='string'||! /^[A-Za-z0-9_.-]+(?::[A-Za-z0-9_.-]+)?$/.test(r.coin)||r.coin.length>40)continue
  if(typeof r.startPosition!=='string'||! /^-?0(?:\.0+)?$/.test(r.startPosition))continue
  const side=r.dir==='Open Long'&&r.side==='B'?'long':r.dir==='Open Short'&&r.side==='A'?'short':null
  const tid=String(r.tid),price=Number(r.px),size=Number(r.sz)
  if(!side||! /^\d{1,20}$/.test(tid)||!Number.isFinite(price)||price<=0||!Number.isFinite(size)||size<=0)continue
  out.set(r.coin+':'+tid,{coin:r.coin,side,tid,time:r.time,price,size})
 }
 return [...out.values()].sort((a,b)=>a.time-b.time)
}
export async function readWalletOpenings(address,now,fetcher=fetch){
 const response=await fetcher('https://api.hyperliquid.xyz/info',{
  method:'POST',headers:{'Content-Type':'application/json'},signal:AbortSignal.timeout(5000),
  body:JSON.stringify({type:'userFillsByTime',user:address,startTime:now-OPENING_WINDOW,endTime:now,aggregateByTime:false})
 })
 if(!response.ok)throw Error('wallet_fills_http_'+response.status)
 return walletOpenings(await response.json(),now)
}
