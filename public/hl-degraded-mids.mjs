// Degraded public quotes only. Never feed this aggregate into transaction
// validation. The full snapshot is worthwhile only for several used venues;
// retain per-DEX reads for narrow scopes or incomplete/unsupported snapshots.
const venue=coin=>coin.includes(':')?coin.split(':',1)[0]:''
const object=x=>x&&typeof x==='object'&&!Array.isArray(x)
const validPrice=x=>(typeof x==='number'||typeof x==='string'&&x.trim()!=='')&&Number.isFinite(Number(x))&&Number(x)>0
export function createDegradedMidsReader({now=Date.now,minVenues=4}={}){
 let retryBatchAt=0
 return async function read(dexes,{load,apply,current,required=[]}){
  const requested=[...new Set(dexes)],groups=new Map()
  if(requested.length>=minVenues&&now()>=retryBatchAt&&current()){
   try{
    const raw=await load('ALL_DEXS')
    if(!current())return
    if(!object(raw))throw Error('invalid_all_dex_mids')
    const observed=raw.sourceObservedAt??now()
    for(const dex of requested)groups.set(dex,Object.create(null))
    for(const [coin,value] of Object.entries(raw)){
     const group=groups.get(venue(coin))
     if(group&&validPrice(value))group[coin]=value
    }
    for(const dex of requested){
     const group=groups.get(dex)
     if(!Object.keys(group).length||required.some(coin=>venue(coin)===dex&&!Object.hasOwn(group,coin)))groups.delete(dex)
     else Object.defineProperty(group,'sourceObservedAt',{value:observed,enumerable:false})
    }
    if(groups.size<requested.length)retryBatchAt=now()+300000
   }catch(e){
    // The old per-venue path remains the fallback. Avoid repeating an
    // unsupported aggregate every 15 seconds. A shared quota denial cannot
    // be repaired by sending more reads in the same polling cycle.
    if(e?.status===429)return
    retryBatchAt=now()+300000
   }
  }
  for(const dex of requested){
   if(!current())break
   try{
    const raw=groups.has(dex)?groups.get(dex):await load(dex)
    if(!current())break
    apply(raw,dex)
   }catch{}
  }
 }
}
