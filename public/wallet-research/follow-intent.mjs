// All signed-out actions use the same wallet / Google chooser.
import {loginURL} from '../login-entry.mjs?v=1'
export const signInURL=loginURL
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
