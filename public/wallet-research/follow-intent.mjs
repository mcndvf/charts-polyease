// Signed-out follow: sign in with Google and return to the same research page (the pending
// follow itself is kept by follow-notifications.mjs); Telegram links in one tap.
export function signInURL(path){return '/account/api/google-start?return='+encodeURIComponent(path)}
const TELEGRAM=/^https:\/\/t\.me\/[A-Za-z0-9_]{5,64}\?start=charts_[A-Za-z0-9_-]{20,64}$/
export async function telegramLinkURL(binding,fetcher=fetch){
 const r=await fetcher('/account/api/telegram',{method:'POST',headers:{'Content-Type':'application/json','X-Charts-Session':binding},body:JSON.stringify({action:'link'}),cache:'no-store'})
 if(!r.ok)throw Error('telegram_link_failed')
 const d=await r.json();if(!TELEGRAM.test(d?.url??''))throw Error('telegram_link_invalid')
 return d.url
}
// Open the window synchronously (popup blockers), then point it at the bot once the link exists.
export async function openTelegramLink(binding,{fetcher=fetch,open=(...a)=>globalThis.open?.(...a),go=url=>{location.href=url}}={}){
 const w=open('about:blank','_blank')
 try{const url=await telegramLinkURL(binding,fetcher);if(w&&!w.closed)w.location.href=url;else go(url);return url}
 catch(e){try{w?.close()}catch{};throw e}
}
