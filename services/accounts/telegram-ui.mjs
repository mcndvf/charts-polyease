import QRCode from 'qrcode'
import {baseLocale,translateEnglish,LOCALE_NAMES,confirmUI} from '/i18n/runtime.mjs'
export function mountTelegramSettings(panel,request,getSession){
 const zh=()=>baseLocale(document.documentElement.lang)!=='en',tw=()=>document.documentElement.lang==='zh-Hant',copy=(cn,en,traditional=cn)=>zh()?tw()?traditional:cn:translateEnglish(en)
 let epoch=0,timer=null,busy=false,link=null,state=null,reuseChecked=false,localeSynced=false
 const el=(tag,text)=>{const e=document.createElement(tag);if(text)e.textContent=text;return e}
 const clear=()=>{clearTimeout(timer);timer=null}
 const button=(text,action,disabled=false)=>{const b=el('button',text);b.type='button';b.disabled=disabled||busy;b.onclick=action;return b}
 function paint(message=''){
  const heading=el('div');heading.className='account-card-heading'
  const title=el('div');title.append(el('h2',copy('通知设置','Notification settings','通知設定')),el('p',copy('接收行情与分析规则提醒，无需交易钱包。','Receive market and analysis alerts without a trading wallet.','接收行情與分析規則提醒，無需交易錢包。')));heading.append(title)
  const channel=el('div');channel.className='telegram-channel'
  const icon=el('span');icon.className='telegram-mark';icon.setAttribute('aria-hidden','true')
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('width','24');svg.setAttribute('height','24');svg.setAttribute('fill','none');svg.setAttribute('stroke','currentColor');svg.setAttribute('stroke-width','1.7');svg.setAttribute('stroke-linejoin','round');svg.setAttribute('stroke-linecap','round')
  const path=document.createElementNS(svg.namespaceURI,'path');path.setAttribute('d','M22 2 9 15m13-13-7 20-4-9-9-4 20-7Z');svg.append(path);icon.append(svg)
  const identity=el('div');identity.className='telegram-identity';identity.append(el('strong','Telegram'))
  channel.append(icon,identity)
  panel.replaceChildren(heading,channel)

  const status=el('p',message||(!state?.configured?copy('通知服务暂不可用。','Notification service unavailable.','通知服務暫不可用。'):state.linked?copy('已绑定','Connected','已綁定')+(state.username?' · @'+state.username:''):copy('未绑定','Not connected','未綁定')));status.setAttribute('role','status');status.className='telegram-status';status.dataset.state=state?.linked?'linked':state?.configured?'idle':'unavailable';identity.append(status)
  if(!state)return
  const controls=el('div');controls.className='controls telegram-controls';panel.append(controls)
  const action=(label,name,confirmText)=>{const b=button(label,async()=>{
   const owner=getSession(),before=state;if(confirmText&&(!await confirmUI(confirmText)||owner!==getSession()||before!==state))return
   let popup=null
   // Open within the actual click gesture; if blocked, the link and QR remain.
   if(name==='link')try{popup=window.open('about:blank','_blank');if(popup)popup.opener=null}catch{}
   void mutate(name,popup)
  },!state.configured&&name!=='unlink');if(['link','test'].includes(name))b.classList.add('primary');return b}
  if(state.linked){
   controls.append(action(copy('发送测试消息','Send test message','發送測試訊息'),'test'),action(copy('解除绑定','Disconnect','解除綁定'),'unlink',copy('仅解除 Chats 的 Telegram 绑定及提醒授权？','Disconnect only Chats Telegram and its alert consent?','僅解除 Chats 的 Telegram 綁定及提醒授權？')))
   if(state.test)panel.append(el('p',copy('最近测试：','Last test: ','最近測試：')+({SENT:copy('已发送','Sent','已發送'),PENDING:copy('等待发送','Queued','等待發送'),SENDING:copy('发送中','Sending','發送中'),FAILED:copy('发送失败','Failed','發送失敗'),UNKNOWN:copy('发送结果未知，未自动重试','Unknown; not automatically retried','發送結果未知，未自動重試'),CANCELED:copy('已取消','Canceled','已取消')}[state.test.status]??state.test.status)))
  }else{
   controls.append(action(copy('绑定 Telegram','Connect Telegram','綁定 Telegram'),'link'))
   if(state.canReuse&&state.reuse!=='PENDING')controls.append(action(copy('查找已有 PolyEase 绑定','Find existing PolyEase connection','尋找已有 PolyEase 綁定'),'reuse'))
   if(state.reuse==='PENDING')panel.append(el('p',copy('正在查找已有绑定…','Checking existing connection…','正在尋找已有綁定…')))
   if(state.reuse==='AVAILABLE')controls.append(action(copy('确认复用已有绑定','Confirm reuse','確認重用已有綁定'),'confirm-reuse',copy('允许 Chats 使用同一已验证钱包已有的 Telegram 接收提醒？','Allow Chats to use the Telegram connected to the same verified wallet?','允許 Chats 使用同一已驗證錢包已有的 Telegram 接收提醒？')))
   if(state.reuse==='UNAVAILABLE')panel.append(el('p',copy('未找到已有绑定，可直接绑定 Telegram。','No matching connection. Connect Telegram directly.','未找到已有綁定，可直接綁定 Telegram。')))
   if(link&&link.expires>Date.now()){
    const qr=el('div');qr.className='telegram-qr';panel.append(qr)
    const a=el('a',copy('打开 Telegram 并点击 Start','Open Telegram and press Start','開啟 Telegram 並點擊 Start'));a.href=link.url;a.target='_blank';a.rel='noopener noreferrer';qr.append(a)
    const canvas=el('canvas');canvas.setAttribute('aria-label',copy('使用手机扫描绑定二维码','Scan with your phone','使用手機掃描綁定二維碼'));qr.append(canvas);void QRCode.toCanvas(canvas,link.url,{width:180,margin:2}).catch(()=>canvas.remove())
    qr.append(el('p',copy('手机可直接打开链接；电脑可扫码。完成后自动更新。','Open on mobile or scan the QR code. Status updates automatically.','手機可直接開啟連結；電腦可掃碼。完成後自動更新。')))
   }
  }
  const language=el('p',copy('通知语言：','Notification language: ','通知語言：')+(LOCALE_NAMES[state.locale]??'简体中文'));language.className='telegram-language';panel.append(language)
 }
 async function refresh(expected=epoch){
  clear();const session=getSession();if(!session||expected!==epoch)return
  try{const next=await request('telegram');if(expected!==epoch||session!==getSession())return;state=next;if(!localeSynced){const language=document.documentElement.lang;if(next.locale!==language){state=await request('telegram','POST',{action:'locale',locale:language});if(expected!==epoch||session!==getSession())return}localeSynced=true}if(state.linked)link=null;paint()
   if(state.configured&&state.canReuse&&!state.linked&&!state.pending&&!state.reuse&&!reuseChecked){reuseChecked=true;void mutate('reuse');return}
   if(state.pending||state.reuse==='PENDING'||['PENDING','SENDING'].includes(state.test?.status))timer=setTimeout(()=>void refresh(expected),3000)
  }catch(e){if(expected===epoch){state=null;paint(copy('无法读取通知设置，请刷新页面。','Could not load notification settings. Refresh the page.','無法讀取通知設定，請重新整理。'))}}
 }
 async function mutate(action,popup=null){
  if(busy||!getSession()){popup?.close();return}busy=true;clear();const expected=epoch,session=getSession()
  try{
   const r=await request('telegram','POST',{action,locale:document.documentElement.lang})
   if(expected!==epoch||session!==getSession()){popup?.close();return}
   if(action==='link'){if(!/^https:\/\/t\.me\/[A-Za-z0-9_]{5,32}\?start=charts_[A-Za-z0-9_-]{32}$/.test(r.url))throw Error('invalid_link');link=r;if(popup&&!popup.closed)try{popup.location.replace(r.url)}catch{popup.close()}}
   else {state=r;if(action==='unlink'){link=null;reuseChecked=true}}
   busy=false;await refresh(expected)
  }catch(e){popup?.close();if(expected===epoch){busy=false;paint(copy('操作失败：','Operation failed: ','操作失敗：')+e.message)}}
  finally{if(expected===epoch)busy=false}
 }
 return {reset(){++epoch;clear();link=null;state=null;busy=false;reuseChecked=false;localeSynced=false;panel.hidden=!getSession();if(getSession()){paint();void refresh()}},refresh}
}
