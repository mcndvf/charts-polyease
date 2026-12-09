// An existing VPS public-profile observation can supply the explicitly selected
// fill before the browser's ordinary wallet feed finishes syncing. It never
// changes account state, trading data, the fill archive, or another wallet.
export function profileFillEvidence(profile,address,coin,time){
 if(profile?.schema!=='charts.wallet-profiles.v1'||profile.source!=='https://api.hyperliquid.xyz/info'||!/^0x[0-9a-f]{40}$/.test(address??'')||!Number.isSafeInteger(time))return []
 const section=profile.wallets?.[address]?.fills,rows=section?.data?.recent
 if(!Array.isArray(rows)||!Number.isFinite(Date.parse(section.captured_at)))return []
 return rows.filter(r=>r.coin===coin&&r.time===time&&['B','A'].includes(r.side)&&Number.isFinite(r.price)&&r.price>0&&Number.isFinite(r.size)&&r.size>0).map((r,i)=>({
  key:(typeof r.tid==='string'&&/^\d{1,24}$/.test(r.tid)||Number.isSafeInteger(r.tid)&&r.tid>=0)?address+':'+r.tid:address+':research:'+coin+':'+time+':'+i,account:address,name:null,coin,time,price:r.price,size:r.size,side:r.side,dir:r.direction??'',pnl:Number.isFinite(r.pnl)?r.pnl:null,fee:Number.isFinite(r.fee)?r.fee:null,feeToken:r.fee_token??''
 }))
}
const identity=f=>JSON.stringify([f.account,f.coin,f.time,f.side,f.price,f.size,f.fee])
export function withProfileFillEvidence(live,evidence){
 if(!evidence?.length)return live
 // Preserve multiplicity and prefer the original live fill records, including
 // their exchange trade IDs. Never count the same observation twice.
 const counts=new Map()
 for(const f of live){const k=identity(f);counts.set(k,(counts.get(k)??0)+1)}
 const extra=[]
 for(const f of evidence){const k=identity(f),n=counts.get(k)??0;if(n)counts.set(k,n-1);else extra.push(f)}
 return extra.length?[...live,...extra]:live
}
export async function loadProfileFillEvidence(address,coin,time,fetcher=fetch){
 for(const path of ['/wallet-research/live/profiles.json','/wallet-research/profiles.json']){
  try{const r=await fetcher(path,{cache:'no-cache',signal:AbortSignal.timeout(7000)});if(!r.ok)continue;const evidence=profileFillEvidence(await r.json(),address,coin,time);if(evidence.length)return evidence}catch{}
 }
 return []
}

export async function loadPositionFillEvidence(address,coins,fetcher=fetch){
 for(const path of ['/wallet-research/live/profiles.json','/wallet-research/profiles.json']){
  try{
   const r=await fetcher(path,{cache:'no-cache',signal:AbortSignal.timeout(7000)});if(!r.ok)continue
   const profile=await r.json(),section=profile.wallets?.[address]?.fills
   if(!Array.isArray(section?.data?.recent))continue
   const targets=new Map()
   for(const f of section.data.recent)if(coins.includes(f.coin))targets.set(JSON.stringify([f.coin,f.time]),f)
   return [...targets.values()].flatMap(f=>profileFillEvidence(profile,address,f.coin,f.time))
  }catch{}
 }
 return []
}

export function selectedHistoricalFill(fills,reference){
 if(!reference)return null
 const {wallet,coin,time,tid}=reference
 const matches=fills.filter(f=>f.account===wallet&&f.coin===coin&&f.time===time&&(tid==null||f.key===wallet+':'+tid))
 return matches.length===1?matches[0]:null
}
