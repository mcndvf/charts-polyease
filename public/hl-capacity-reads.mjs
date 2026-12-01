// Share display snapshots only within the existing 15s refresh interval.
// Never reuse a completed or pending display read for execution verification.
export const CAPACITY_REFRESH_MS=15000
export function capacityRetryDelay(error,now=Date.now()){
 if(error?.status!==429)return 0
 const raw=error.retryAfter,seconds=raw==null||raw===''?NaN:Number(raw)
 return Math.max(1000,Number.isFinite(seconds)?seconds*1000:raw&&Number.isFinite(Date.parse(raw))?Date.parse(raw)-now:60000)
}
// A local background denial must not block a newly active pane from using
// its own protected admission lane. Upstream cooldown is never bypassed.
export function capacityRequestDue(previous,priority,force=false,now=Date.now()){
 if(previous?.pending)return false
 const promoted=priority==='capacity'&&previous?.priority===false&&previous?.localLimited
 if(promoted)return true
 if(previous?.retryAt>now)return false
 return force||!previous||now-previous.at>=CAPACITY_REFRESH_MS
}
export function createCapacityReads(read,{now=Date.now,validate=()=>{}}={}){
 let scopes=new WeakMap()
 const copy=(raw,at)=>{const out=structuredClone(raw);if(out&&typeof out==='object')Object.defineProperty(out,'displayObservedAt',{value:at});return out}
 return {
  clear(){scopes=new WeakMap()},
  get(scope,account,coin,priority=false,{fresh=false}={}){
   if(fresh||priority===true||!scope||typeof scope!=='object')return read(account,coin,priority)
   let state=scopes.get(scope)
   if(!state){state={jobs:new Map(),snapshots:new Map(),retry:new Map()};scopes.set(scope,state)}
   const key=JSON.stringify([account,coin]),lane=JSON.stringify([account,coin,priority]),foreground=JSON.stringify([account,coin,'capacity'])
   const t=now(),saved=state.snapshots.get(key)
   if(saved&&t>=saved.at&&t-saved.at<CAPACITY_REFRESH_MS)return Promise.resolve(copy(saved.raw,saved.at))
   const prior=state.jobs.get(lane)??(!priority?state.jobs.get(foreground):null)
   if(prior)return prior.then(({raw,at})=>copy(raw,at))
   const retry=state.retry.get(lane)
   if(retry&&t<retry.until)return Promise.reject(Object.assign(new Error(retry.error.message),{status:429,retryAfter:String(Math.ceil((retry.until-t)/1000)),rateLimitSource:retry.error.rateLimitSource}))
   const job=Promise.resolve().then(()=>read(account,coin,priority)).then(raw=>{
    validate(raw,account,coin)
    const received=now(),source=raw?.sourceObservedAt,at=Number.isFinite(source)&&source<=received?source:received
    const previous=state.snapshots.get(key)
    if(!previous||at>=previous.at)state.snapshots.set(key,{raw:structuredClone(raw),at})
    state.retry.delete(lane)
    return {raw,at}
   }).catch(error=>{
    const delay=capacityRetryDelay(error,now())
    if(delay)state.retry.set(lane,{until:now()+delay,error})
    throw error
   }).finally(()=>{if(state.jobs.get(lane)===job)state.jobs.delete(lane)})
   state.jobs.set(lane,job);return job.then(({raw,at})=>copy(raw,at))
  }
 }
}
