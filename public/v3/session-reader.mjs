// Share only a concurrent session check within one panel instance. Never retain
// a binding after the request settles, so later reads still verify the session.
export function createSessionReader(fetcher=fetch,signInMessage='Sign in to load saved lists'){
 let pending=null;
 return function readSession(){
  if(!pending){
   pending=(async()=>{
    const auth=await fetcher('/account/api/session',{cache:'no-store'});
    if(!auth.ok)throw Error(signInMessage);
    const {binding}=await auth.json();
    if(!binding)throw Error('Session unavailable');
    return binding;
   })().finally(()=>{pending=null});
  }
  return pending;
 };
}
