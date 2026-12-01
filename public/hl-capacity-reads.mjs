// Only simultaneous display reads. No completed balance/capacity cache.
// Separate user/market/session object; a foreground read cannot inherit a
// background lane's admission failure. Forced execution reads never join.
export function createCapacityReads(read){
 let pending=new WeakMap()
 return {
  clear(){pending=new WeakMap()},
  get(scope,account,coin,priority=false,{fresh=false}={}){
   if(fresh||priority===true||!scope||typeof scope!=='object')return read(account,coin,priority)
   let jobs=pending.get(scope)
   if(!jobs){jobs=new Map();pending.set(scope,jobs)}
   const key=JSON.stringify([account,coin,priority]),foreground=JSON.stringify([account,coin,'account'])
   const prior=jobs.get(key)??(!priority?jobs.get(foreground):null)
   if(prior)return prior.then(raw=>structuredClone(raw))
   const job=Promise.resolve().then(()=>read(account,coin,priority)).finally(()=>{if(jobs.get(key)===job)jobs.delete(key)})
   jobs.set(key,job);return job
  }
 }
}
