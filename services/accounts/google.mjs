import {createHash,randomBytes,createPublicKey,verify,timingSafeEqual} from 'node:crypto'
const random=()=>randomBytes(32).toString('base64url')
const token=/^[A-Za-z0-9_-]{43}$/
const same=(a,b)=>typeof a==='string'&&typeof b==='string'&&Buffer.byteLength(a)===Buffer.byteLength(b)&&timingSafeEqual(Buffer.from(a),Buffer.from(b))
const digest=x=>createHash('sha256').update(x).digest('base64url')
const authURL='https://accounts.google.com/o/oauth2/v2/auth'
const tokenURL='https://oauth2.googleapis.com/token'
const keysURL='https://www.googleapis.com/oauth2/v3/certs'
export function createGoogleLogin({origin,clientId,clientSecret,fetcher=fetch,now=Date.now}={}){
 const enabled=!!(clientId&&clientSecret&&origin?.startsWith('https://'))
 const redirectURI=origin+'/account/api/google-callback',cookieName='__Secure-charts_google_state'
 const attempts=new Map(),ttl=10*60*1000
 const stateCookie=(state,age)=>cookieName+'='+state+'; Path=/account/api/google-callback; HttpOnly; Secure; SameSite=Lax; Max-Age='+age
 let keys=null,keyExpiry=0
 async function getKey(kid){
  if(!keys||now()>=keyExpiry||!keys.some(k=>k.kid===kid)){
   const r=await fetcher(keysURL,{signal:AbortSignal.timeout(5000),redirect:'error'})
   if(!r.ok)throw Error('google_keys_unavailable')
   const d=await r.json();if(!Array.isArray(d.keys))throw Error('google_keys_unavailable')
   keys=d.keys;keyExpiry=now()+Math.min(3600000,Math.max(1000,Number(/max-age=(\d+)/i.exec(r.headers.get('cache-control')??'')?.[1]??300)*1000))
  }
  const key=keys.find(k=>k.kid===kid&&k.kty==='RSA'&&(!k.alg||k.alg==='RS256')&&(!k.use||k.use==='sig'))
  if(!key)throw Error('google_invalid_identity')
  return createPublicKey({key,format:'jwk'})
 }
 // Only same-site research and account pages may be returned to after sign-in.
 const returnPattern=/^\/(?:wallet-research\/(?:0x[0-9a-f]{40}\/)?|account\/)(?:\?[A-Za-z0-9_=&%.,:-]{0,200})?$/
 function begin(returnTo=null){
  if(!enabled)throw Error('google_unavailable')
  for(const [k,v] of attempts)if(v.expires<=now())attempts.delete(k)
  if(attempts.size>=4096)throw Error('rate_limited')
  const state=random(),nonce=random(),verifier=random()
  attempts.set(state,{nonce,verifier,expires:now()+ttl,returnTo:typeof returnTo==='string'&&returnPattern.test(returnTo)?returnTo:null})
  const url=new URL(authURL)
  url.search=new URLSearchParams({client_id:clientId,redirect_uri:redirectURI,response_type:'code',scope:'openid email',state,nonce,code_challenge:digest(verifier),code_challenge_method:'S256',prompt:'select_account'}).toString()
  return {url:url.toString(),cookie:stateCookie(state,ttl/1000)}
 }
 async function finish(query,cookieHeader){
  if(!enabled)throw Error('google_unavailable')
  const state=query.get('state'),cookies=(cookieHeader??'').split(';').map(x=>x.trim()).filter(x=>x.startsWith(cookieName+'='))
  const browserState=cookies.length===1?cookies[0].slice(cookieName.length+1):''
  if(!token.test(state??'')||!same(state,browserState)||query.getAll('state').length!==1)throw Error('google_invalid_state')
  const attempt=attempts.get(state);attempts.delete(state)
  if(!attempt||attempt.expires<=now())throw Error('google_invalid_state')
  const code=query.get('code')
  if(query.has('error')||query.getAll('code').length!==1||!code||code.length>4096)throw Error('google_cancelled')
  const response=await fetcher(tokenURL,{method:'POST',redirect:'error',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({code,client_id:clientId,client_secret:clientSecret,redirect_uri:redirectURI,grant_type:'authorization_code',code_verifier:attempt.verifier}),signal:AbortSignal.timeout(8000)})
  if(!response.ok)throw Error('google_exchange_failed')
  const {id_token:jwt}=await response.json()
  if(typeof jwt!=='string'||jwt.length>16384)throw Error('google_invalid_identity')
  const parts=jwt.split('.');if(parts.length!==3||parts.some(x=>!x||!/^[A-Za-z0-9_-]+$/.test(x)))throw Error('google_invalid_identity')
  const [h,p,s]=parts,header=JSON.parse(Buffer.from(h,'base64url')),claims=JSON.parse(Buffer.from(p,'base64url'))
  if(header.alg!=='RS256'||typeof header.kid!=='string'||header.kid.length>128)throw Error('google_invalid_identity')
  if(!verify('RSA-SHA256',Buffer.from(h+'.'+p),await getKey(header.kid),Buffer.from(s,'base64url')))throw Error('google_invalid_identity')
  const sec=Math.floor(now()/1000)
  if(!['https://accounts.google.com','accounts.google.com'].includes(claims.iss)||claims.aud!==clientId||(claims.azp!==undefined&&claims.azp!==clientId)||!Number.isSafeInteger(claims.exp)||claims.exp<=sec||!Number.isSafeInteger(claims.iat)||claims.iat>sec+60||!same(claims.nonce,attempt.nonce)||typeof claims.sub!=='string'||!claims.sub||claims.sub.length>255)throw Error('google_invalid_identity')
  const email=claims.email_verified===true&&typeof claims.email==='string'&&claims.email.length<=254?claims.email:null
  return {subject:claims.sub,email,returnTo:attempt.returnTo??null}
 }
 return {enabled,begin,finish,clearCookie:()=>stateCookie('',0)}
}
