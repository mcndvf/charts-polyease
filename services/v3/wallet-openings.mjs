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

// Leader exits from the same official fill window (no extra request).
// A full close (position reaches zero, flips included) is reported per fill;
// a large reduction (the window cut the position by at least half without
// closing it) is reported once per coin, keyed by a 6-hour bucket.
export const REDUCE_BUCKET=6*3600000
const num=s=>typeof s==='string'&&/^-?\d+(?:\.\d+)?$/.test(s)?Number(s):NaN
export function walletExits(rows,now){
 if(!Array.isArray(rows))throw Error('invalid_fill_response')
 const perp=c=>typeof c==='string'&&/^[A-Za-z0-9_.-]+(?::[A-Za-z0-9_.-]+)?$/.test(c)&&c.length<=40&&!c.startsWith('@')
 const fresh=rows.filter(r=>r&&Number.isSafeInteger(r.time)&&r.time>=now-OPENING_WINDOW&&r.time<=now&&perp(r.coin)&&['A','B'].includes(r.side)&&Number.isFinite(num(r.startPosition))&&num(r.sz)>0&&num(r.px)>0&&/^\d{1,20}$/.test(String(r.tid)))
 const closes=new Map(),reduce=new Map()
 for(const r of fresh.sort((a,b)=>a.time-b.time||String(a.tid).localeCompare(String(b.tid)))){
  const start=num(r.startPosition),delta=(r.side==='B'?1:-1)*num(r.sz),end=start+delta,tid=String(r.tid)
  if(start===0||Math.sign(delta)===Math.sign(start))continue // opening or adding
  const side=start>0?'long':'short'
  if(Math.abs(end)<1e-12||Math.sign(end)!==Math.sign(start)&&end!==0){
   closes.set(r.coin+':'+tid,{kind:'close',coin:r.coin,side,tid,time:r.time,price:num(r.px),size:Math.abs(start)});reduce.delete(r.coin);continue
  }
  const x=reduce.get(r.coin)??{kind:'reduce',coin:r.coin,side,from:Math.abs(start),to:Math.abs(start),time:r.time,price:num(r.px),tid}
  x.to=Math.abs(end);x.time=r.time;x.price=num(r.px);x.tid=tid;reduce.set(r.coin,x)
 }
 const big=[...reduce.values()].filter(x=>x.to<=x.from/2&&![...closes.values()].some(c=>c.coin===x.coin)).map(x=>({...x,bucket:Math.floor(x.time/REDUCE_BUCKET),reducedPct:Math.round((1-x.to/x.from)*100)}))
 return [...closes.values(),...big].sort((a,b)=>a.time-b.time)
}
export async function readWalletActivity(address,now,fetcher=fetch){
 const response=await fetcher('https://api.hyperliquid.xyz/info',{
  method:'POST',headers:{'Content-Type':'application/json'},signal:AbortSignal.timeout(5000),
  body:JSON.stringify({type:'userFillsByTime',user:address,startTime:now-OPENING_WINDOW,endTime:now,aggregateByTime:false})
 })
 if(!response.ok)throw Error('wallet_fills_http_'+response.status)
 const rows=await response.json()
 return {openings:walletOpenings(rows,now),exits:walletExits(rows,now)}
}
