import {installModalPolicy} from './modal-policy.mjs'
// Tab-local inactivity, never driven by programmatic activity or market updates.
export const idleLimit=wallet=> (wallet?30:20)*60000
export function createIdleClock({now=Date.now,setTimer=setTimeout,clearTimer=clearTimeout,wallet=false,canPause=()=>true,onPause=()=>{},onResume=()=>{}}={}){
 let last=now(),sleeping=false,timer=null,closed=false,checking=false
 const arm=(delay)=>{clearTimer(timer);if(!closed&&!sleeping)timer=setTimer(check,Math.max(0,delay))}
 function check(){if(closed||sleeping||checking)return;const remaining=last+idleLimit(wallet)-now();if(remaining>0)return arm(remaining);checking=true;let allowed;try{allowed=canPause()}finally{checking=false}if(!allowed)return arm(1000);sleeping=true;clearTimer(timer);onPause(idleLimit(wallet)/60000)}
 function activity(){if(closed||sleeping)return;check();if(!sleeping){last=now();arm(idleLimit(wallet))}}
 function resume(){if(closed||!sleeping)return false;sleeping=false;last=now();arm(idleLimit(wallet));onResume();return true}
 arm(idleLimit(wallet))
 return {check,activity,resume,setWallet(value){wallet=!!value;check()},get sleeping(){return sleeping},close(){closed=true;clearTimer(timer)}}
}
// One network gate per browser document. The gate runs before the other
// modules capture fetch. Abort pending reads, never replay signed writes.
let suspended=false,checkIdle=null
const pending=new Set()
export const pageSleeping=()=>suspended
export function pausePageNetwork(){suspended=true;for(const c of pending)c.abort();pending.clear()}
export function resumePageNetwork(){suspended=false}
if(typeof window!=='undefined'&&typeof globalThis.fetch==='function'){
 const original=globalThis.fetch.bind(globalThis)
 globalThis.fetch=async(input,init)=>{
  checkIdle?.();if(suspended)throw new DOMException('Workspace sleeping','AbortError')
  const url=typeof input==='string'?input:input?.url??String(input),method=(init?.method??input?.method??'GET').toUpperCase()
  // POST /info is a read. Never cancel a submitted exchange/account mutation.
  if(method!=='GET'&&method!=='HEAD'&&!/https:\/\/api(?:-ui)?\.hyperliquid\.xyz\/info(?:$|\?)/.test(url))return original(input,init)
  const c=new AbortController(),signal=init?.signal??input?.signal
  pending.add(c)
  try{return await original(input,{...init,signal:signal?AbortSignal.any([signal,c.signal]):c.signal})}
  finally{pending.delete(c)}
 }
}
export function mountIdleSession({t,canPause,onPause,onResume,wallet=false}){
 const d=document.createElement('dialog');d.id='charts-idle-dialog';d.className='charts-idle-dialog';d.setAttribute('aria-labelledby','charts-idle-title')
 const icon=document.createElement('div');icon.className='charts-idle-icon';icon.textContent='☾';icon.setAttribute('aria-hidden','true')
 const title=document.createElement('h2');title.id='charts-idle-title'
 const desc=document.createElement('p'),note=document.createElement('p'),button=document.createElement('button')
 note.className='charts-idle-note';button.type='button';button.className='charts-idle-resume'
 d.append(icon,title,desc,note,button);document.body.append(d)
 // Inline styles are applied as properties; existing CSP permits chart styling.
 Object.assign(d.style,{width:'min(400px,calc(100vw - 32px))',maxWidth:'calc(100vw - 32px)',boxSizing:'border-box',padding:'24px',border:'1px solid var(--line, #343d4b)',borderRadius:'14px',background:'var(--panel, #181d26)',color:'var(--text, #edf1f7)',textAlign:'center',boxShadow:'0 16px 60px #0008'})
 Object.assign(icon.style,{fontSize:'36px',lineHeight:'1.2',color:'var(--muted, #a4afbf)'})
 Object.assign(title.style,{fontSize:'21px',margin:'12px 0'})
 Object.assign(desc.style,{fontSize:'14px',lineHeight:'1.6',margin:'12px 0'})
 Object.assign(note.style,{fontSize:'12px',lineHeight:'1.6',color:'var(--muted, #a4afbf)'})
 Object.assign(button.style,{width:'100%',minHeight:'44px',border:'0',borderRadius:'8px',background:'#2466cc',color:'white',fontWeight:'600',marginTop:'12px'})
 const clock=createIdleClock({wallet,canPause,onPause:minutes=>{
  pausePageNetwork();document.documentElement.dataset.chartsIdle='true'
  title.textContent=t('工作区已休眠');desc.textContent=t('连续无操作，实时行情及账户更新已暂停。')+' ('+minutes+' '+t('分钟')+')'
  note.textContent=t('图表设置已保留；交易所已有订单及服务端提醒不受影响。')
  button.textContent=t('恢复实时行情');onPause?.();installModalPolicy(d,{outside:false,escape:false,canCancel:()=>false});d.showModal();button.focus()
 },onResume:()=>{resumePageNetwork();delete document.documentElement.dataset.chartsIdle;d.close();onResume?.()}})
 d.addEventListener('cancel',e=>e.preventDefault())
 d.addEventListener('close',()=>{if(clock.sleeping&&!d.open){installModalPolicy(d,{outside:false,escape:false,canCancel:()=>false});d.showModal()}})
 button.addEventListener('click',e=>{if(e.isTrusted)clock.resume()})
 const activity=e=>{if(e.isTrusted){clock.activity();if(clock.sleeping&&!d.contains(e.target)){e.preventDefault();e.stopImmediatePropagation()}}}
 for(const type of ['pointerdown','pointermove','wheel','keydown','touchstart','input','click'])document.addEventListener(type,activity,{capture:true,passive:false})
 checkIdle=clock.check;document.addEventListener('visibilitychange',clock.check,true);window.addEventListener('focus',clock.check,true);window.addEventListener('pageshow',clock.check,true)
 return clock
}

export function mountStandaloneIdle({t,canPause,onPause,onResume,sessionLookup=true,sessionReader=null,wallet=false}){
 const clock=mountIdleSession({t,canPause,onPause,onResume,wallet})
 if(sessionLookup)void (sessionReader?sessionReader():fetch('/account/api/session',{cache:'no-store',signal:AbortSignal.timeout(10000)}).then(r=>r.ok?r.json():null)).then(s=>clock.setWallet(!!s?.address)).catch(()=>{})
 return clock
}
