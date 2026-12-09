// In-app unread indicator and a user-controlled, account-scoped notification inbox.
import {t as localized,baseLocale,locale,translateEnglish} from './i18n/runtime.mjs'
import {setShareControl} from './ui-action-icons.mjs'
const label=(zh,a,b)=>localized(a)
const make=(tag,text)=>{const x=document.createElement(tag);if(text)x.textContent=text;return x}
const scope='/wallet-research/',worker=scope+'follow-push-sw.js'
export function mountFollowNoticeLink({root,getSession,request,zh,onData}){
 if(!root)return
 const a=make('a');a.href='/account/#wallet-follows';a.className='follow-notice-link';a.hidden=true;root.append(a)
 let busy=false
 const update=async()=>{if(busy)return;const s=getSession();if(!s?.binding){a.hidden=true;return}if(document.hidden)return
  busy=true;try{const d=await request(s,'wallet-notifications');if(getSession()?.binding!==s.binding)return
   a.textContent=label(zh(),'钱包提醒','Wallet alerts')+(d.unread?' ('+d.unread+')':'');a.hidden=false;onData?.(d)
  }catch{a.hidden=true;if(getSession()?.binding===s.binding)onData?.(null)}finally{busy=false}}
 void update();const timer=setInterval(update,60000)
 document.addEventListener('visibilitychange',update)
 return {update,close(){clearInterval(timer);document.removeEventListener('visibilitychange',update);a.remove()}}
}
export async function mountFollowInbox({root,request,zh,compact=false,active=()=>true}){
 if(!root||!active())return
 root.replaceChildren()
 const head=make('h3',label(zh,'关注钱包通知','Followed wallet alerts')),status=make('p'),list=make('div'),actions=make('div'),read=make('button',label(zh,'全部标为已读','Mark all read')),push=make('button',label(zh,'开启浏览器推送','Enable browser push')),off=make('button',label(zh,'关闭本设备推送','Disable push on this device'))
 status.className='muted';actions.className='follow-actions'
 read.type=push.type=off.type='button';actions.append(read,push,off)
 let disclosure,firstRender=true
 if(compact){
  disclosure=make('details');disclosure.className='follow-inbox-disclosure';const summary=make('summary'),title=make('span',label(zh,'关注钱包通知','Followed wallet alerts')),settings=make('span',baseLocale(locale)==='en'?translateEnglish('Push settings',locale):locale==='zh-Hant'?'推送設定':'推送设置');settings.className='muted follow-push-label';status.setAttribute('role','status');summary.append(title,status,settings);disclosure.append(summary,actions,list);root.append(disclosure)
 }else root.append(head,status,actions,list)
 const render=d=>{if(!active())return;status.textContent=label(zh,'未读 ','Unread ')+d.unread;read.disabled=!d.unread
  list.replaceChildren(...d.events.map(e=>{const row=make('p'),kind={open:label(zh,'新开仓','Opened'),close:label(zh,'平仓','Closed'),reduce:label(zh,'减仓','Reduced')}[e.kind]
   row.className=e.read_at?'muted':'follow-notice-unread';const a=make('a',e.coin+' · '+kind+' · '+label(zh,e.side==='long'?'多':'空',e.side)+' · '+e.price);a.href=e.url
   row.append(a,document.createTextNode(' · '+e.address.slice(0,10)+'… · '+new Date(e.event_at).toLocaleString()));if(e.share_url){const share=make('a',localized('分享'));share.href=e.share_url;share.className='wr-action';setShareControl(share,localized('分享'));row.append(document.createTextNode(' · '),share)}return row}))
  if(!d.events.length)list.append(make('p',label(zh,'暂无关注钱包通知。','No followed wallet alerts yet.')))
  if(disclosure&&firstRender){if(d.unread>0)disclosure.open=true;firstRender=false}}
 let pending
 const refresh=()=>pending??=(async()=>{try{render(await request('wallet-notifications','GET'))}catch{if(active())status.textContent=label(zh,'暂时无法读取通知。','Notifications unavailable.');return false}})().finally(()=>{pending=null})
 read.onclick=async()=>{try{render(await request('wallet-notifications','POST',{action:'read'}))}catch{status.textContent=label(zh,'操作失败，请重试。','Could not mark read.')}}
 const supports='serviceWorker'in navigator&&'PushManager'in window&&'Notification'in window
 let key=null
 try{key=(await request('wallet-push','GET')).publicKey}catch{}
 if(!active())return
 push.disabled=!supports||!key;off.disabled=!supports
 if(!supports||!key)push.title=label(zh,'当前浏览器或服务未开启 Web Push。','Web Push unavailable for this browser or service.')
 push.onclick=async()=>{push.disabled=true
  try{if(await Notification.requestPermission()!=='granted')throw Error('permission_denied')
   const registration=await navigator.serviceWorker.register(worker,{scope});if(!registration.active){await new Promise((resolve,reject)=>{const w=registration.installing??registration.waiting;if(!w)return reject(Error('worker_unavailable'));const timer=setTimeout(()=>reject(Error('worker_timeout')),10000);const ready=()=>{if(w.state==='activated'){clearTimeout(timer);resolve()}else if(w.state==='redundant'){clearTimeout(timer);reject(Error('worker_unavailable'))}};w.addEventListener('statechange',ready);ready()})}
   const old=await registration.pushManager.getSubscription(),bytes=Uint8Array.from(atob(key.replace(/-/g,'+').replace(/_/g,'/').padEnd(Math.ceil(key.length/4)*4,'=')),c=>c.charCodeAt(0))
   const sub=old??await registration.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:bytes})
   await request('wallet-push','POST',{action:'subscribe',subscription:sub.toJSON()});if(active())status.textContent=label(zh,'本设备浏览器推送已开启。','Browser push enabled on this device.')
  }catch{if(active())status.textContent=label(zh,'无法开启推送，请检查浏览器权限后重试。','Could not enable push. Check browser permission.')}finally{push.disabled=!supports||!key}}
 off.onclick=async()=>{off.disabled=true;try{await disableFollowPush(request);if(active())status.textContent=label(zh,'本设备推送已关闭。','Push disabled on this device.')}catch{if(active())status.textContent=label(zh,'关闭推送失败，请重试。','Could not disable push.')}finally{off.disabled=false}}
 await refresh()
 const timer=setInterval(()=>{if(!active()||!root.contains(list)){clearInterval(timer);return}if(!document.hidden)void refresh()},60000)
 return refresh
}
export async function disableFollowPush(request){
 if(!('serviceWorker'in navigator))return
 const r=await navigator.serviceWorker.getRegistration(scope);if(!r||!r.scope.endsWith(scope))return
 const sub=await r.pushManager.getSubscription();if(!sub)return
 await request('wallet-push','POST',{action:'unsubscribe',endpoint:sub.endpoint});await sub.unsubscribe()
}

const pendingKey='charts.wallet.follow.pending.v1'
export function rememberPendingFollow(address){
 if(!/^0x[0-9a-f]{40}$/.test(address??''))return
 try{sessionStorage.setItem(pendingKey,JSON.stringify({address,at:Date.now()}));sessionStorage.setItem('charts.wallet.follow.return',location.pathname+location.search)}catch{}
}
let resuming=false
export async function resumePendingFollow(request){
 if(resuming)return false
 let p;try{p=JSON.parse(sessionStorage.getItem(pendingKey)??'null')}catch{}
 if(!p||!/^0x[0-9a-f]{40}$/.test(p.address??'')||!Number.isFinite(p.at)||Date.now()-p.at>15*60000||Date.now()<p.at)return false
 resuming=true
 try{const d=await request('wallet-follows','GET'),prior=d.wallets.find(w=>w.address===p.address)
  await request('wallet-follows','POST',{address:p.address,follow:true,weekly:!!prior?.weekly,site:true,...(d.telegram?.linked?{openings:true}:{})})
  sessionStorage.removeItem(pendingKey);return true
 }catch{return false}finally{resuming=false}
}
