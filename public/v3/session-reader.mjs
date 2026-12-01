// Share only concurrent session checks. A successful session is never cached,
// and no write is retried. A 429 carries an explicit read admission deadline.
export function sessionRetryDelay(error,now=Date.now()){
 if(error?.status!==429)return 0;
 const raw=error.retryAfter,seconds=raw==null||raw===''?NaN:Number(raw);
 const delay=Number.isFinite(seconds)?seconds*1000:raw?Date.parse(raw)-now:60000;
 return Math.max(1000,Number.isFinite(delay)?delay:60000);
}
export function createSessionSnapshotReader(fetcher=fetch,signInMessage='Sign in to load saved lists',{now=Date.now}={}){
 let pending=null,retryAt=0;
 return function readSessionSnapshot(){
  if(pending)return pending;
  const t=now();
  if(t<retryAt)return Promise.reject(Object.assign(Error(signInMessage),{status:429,retryAfter:String(Math.ceil((retryAt-t)/1000))}));
  pending=(async()=>{
   const auth=await fetcher('/account/api/session',{cache:'no-store',signal:AbortSignal.timeout(10000)});
   if(!auth.ok){
    const error=Object.assign(Error(signInMessage),{status:auth.status,retryAfter:auth.headers?.get('Retry-After')});
    if(error.status===429)retryAt=now()+sessionRetryDelay(error,now());
    throw error;
   }
   const snapshot=await auth.json();
   if(!snapshot?.binding)throw Error('Session unavailable');
   return snapshot;
  })().finally(()=>{pending=null});
  return pending;
 };
}
export function createSessionReader(fetcher=fetch,signInMessage='Sign in to load saved lists'){
 const read=createSessionSnapshotReader(fetcher,signInMessage);
 return async()=> (await read()).binding;
}
