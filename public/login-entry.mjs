// Canonical guest login chooser. Return destinations are local public page paths,
// never account APIs or arbitrary external redirects.
const key='charts.login.return.v1',googleKey='charts.login.google.v1',ttl=15*60*1000
export function loginReturn(path){
 if(typeof path!=='string'||path.length>1800||!path.startsWith('/')||path.startsWith('//')||/[\\\x00-\x20\x7f]/.test(path))return null
 try{
  const u=new URL(path,'https://charts.invalid')
  if(u.origin!=='https://charts.invalid'||u.pathname.startsWith('/account/')||u.pathname==='/account'||/%(?:2f|5c|00)/i.test(u.pathname)||!u.pathname.endsWith('/'))return null
  if(!/^\/(?:[A-Za-z0-9_.-]+\/)*$/.test(u.pathname))return null
  return u.pathname+u.search+u.hash
 }catch{return null}
}
export function loginURL(path){const back=loginReturn(path);return back?'/account/#login?return='+encodeURIComponent(back):'/account/'}
export function rememberLoginReturn(hash,storage,now=Date.now()){
 const requested=hash.startsWith('#login?')?loginReturn(new URLSearchParams(hash.slice(7)).get('return')):null
 try{
  if(requested){storage.setItem(key,JSON.stringify({path:requested,at:now}));return requested}
  if(hash!=='#login'&&hash!=='#login-failed'&&(hash||!googleLoginPending(storage,now))){clearLoginReturn(storage);return null}
  const v=JSON.parse(storage.getItem(key)??'null')
  if(v&&Number.isFinite(v.at)&&now>=v.at&&now-v.at<=ttl&&loginReturn(v.path))return loginReturn(v.path)
  storage.removeItem(key)
 }catch{}
 return requested
}
export function markGoogleLogin(storage,now=Date.now()){try{storage.setItem(googleKey,String(now))}catch{}}
export function googleLoginPending(storage,now=Date.now()){try{const v=Number(storage.getItem(googleKey));return v>0&&now>=v&&now-v<=ttl}catch{return false}}
export function clearLoginReturn(storage){try{storage.removeItem(key);storage.removeItem(googleKey)}catch{}}
