import {installModalPolicy,modalCloseButton,dismissModal} from './modal-policy.mjs'
import {infoFetch,historyRetryDelay} from './market-transport.mjs'
import {baseLocale,translateEnglish} from './i18n/runtime.mjs'
export const REFERRAL_CODE='CHATS'
export const REFERRAL_URL='https://app.hyperliquid.xyz/join/CHATS'
// First-time users enter the official CHATS onboarding flow in one click.
const onboardingCopy={
 'zh-Hans':['首次开通 Hyperliquid，可在官方邀请流程中使用 CHATS 领取优惠，无需返回 Charts 绑定。','领取优惠并开通 Hyperliquid'],
 'zh-Hant':['首次開通 Hyperliquid，可在官方邀請流程中使用 CHATS 領取優惠，無需返回 Charts 綁定。','領取優惠並開通 Hyperliquid'],
 en:['Use CHATS in the official Hyperliquid onboarding flow. No need to return to Charts to link the referral.','Get discount and open Hyperliquid'],
 es:['Usa CHATS al abrir tu cuenta en Hyperliquid. No necesitas volver a Charts para vincular la invitación.','Obtener descuento y abrir Hyperliquid'],
 ko:['Hyperliquid 공식 가입 과정에서 CHATS를 사용하세요. 추천 코드 연결을 위해 Charts로 돌아올 필요가 없습니다.','할인 받고 Hyperliquid 시작하기'],
 'pt-BR':['Use CHATS no cadastro oficial da Hyperliquid. Não é necessário voltar ao Charts para vincular a indicação.','Receber desconto e abrir Hyperliquid'],
 tr:['Hyperliquid resmi kayıt sürecinde CHATS kodunu kullanın. Davet bağlantısı için Charts’a dönmeniz gerekmez.','İndirim al ve Hyperliquid’i aç'],
 de:['Nutze CHATS bei der offiziellen Hyperliquid-Anmeldung. Für die Zuordnung musst du nicht zu Charts zurückkehren.','Rabatt erhalten und Hyperliquid öffnen'],
 ja:['Hyperliquid の公式登録手続きで CHATS を使用してください。紹介コードの紐付けのために Charts に戻る必要はありません。','割引を受けて Hyperliquid を開く'],
 fr:['Utilisez CHATS lors de votre inscription officielle sur Hyperliquid. Inutile de revenir sur Charts pour associer le parrainage.','Obtenir la réduction et ouvrir Hyperliquid'],
 vi:['Sử dụng CHATS trong quy trình mở tài khoản chính thức của Hyperliquid. Không cần quay lại Charts để liên kết mã giới thiệu.','Nhận ưu đãi và mở Hyperliquid'],
 id:['Gunakan CHATS saat mendaftar di Hyperliquid resmi. Tidak perlu kembali ke Charts untuk menautkan rujukan.','Dapatkan diskon dan buka Hyperliquid'],
 ru:['Используйте CHATS при регистрации на Hyperliquid. Возвращаться в Charts для привязки приглашения не нужно.','Получить скидку и открыть Hyperliquid'],
 th:['ใช้ CHATS ในขั้นตอนเปิดบัญชีทางการของ Hyperliquid โดยไม่ต้องกลับมายัง Charts เพื่อผูกรหัสแนะนำ','รับส่วนลดและเปิด Hyperliquid'],
 hi:['Hyperliquid की आधिकारिक खाता खोलने की प्रक्रिया में CHATS का उपयोग करें। रेफ़रल जोड़ने के लिए Charts पर लौटना आवश्यक नहीं है।','छूट पाएं और Hyperliquid खोलें'],
 ar:['استخدم CHATS عند فتح حسابك عبر Hyperliquid الرسمي. لا حاجة للعودة إلى Charts لربط الإحالة.','احصل على الخصم وافتح Hyperliquid'],
 uk:['Використайте CHATS під час офіційної реєстрації на Hyperliquid. Повертатися до Charts для прив’язки запрошення не потрібно.','Отримати знижку та відкрити Hyperliquid']
}
export const onboardingText=locale=>onboardingCopy[locale]??onboardingCopy.en
export function onboardingLink(locale){
 const a=document.createElement('a');a.id='hl-referral-onboarding';a.className='hl-referral-onboarding primary';a.href=REFERRAL_URL;a.target='_blank';a.rel='noopener noreferrer';a.textContent=onboardingText(locale)[1];return a
}
const addressPattern=/^0x[0-9a-f]{40}$/i
const sameAddress=(a,b)=>typeof a==='string'&&a.toLowerCase()===b.toLowerCase()
const endpoint='https://api.hyperliquid.xyz'
const referralRetry=new Map(),referralPending=new Map()
async function post(path,body,fetcher){
 const key=path==='/info'&&fetcher===globalThis.fetch?body.type+'|'+body.user?.toLowerCase():null
 const deadline=key?referralRetry.get(key):null
 if(deadline&&deadline>Date.now())throw Object.assign(Error('referral_unavailable'),{status:429,retryAfter:String(Math.ceil((deadline-Date.now())/1000))})
 const options={method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(12000)}
 const response=await (path==='/info'?infoFetch(endpoint+path,options,fetcher,{module:'referral',waitForRefund:true,waitForBudget:4000}):fetcher(endpoint+path,options))
 if(!response.ok){const e=Object.assign(Error('referral_unavailable'),{status:response.status,retryAfter:response.headers?.get('Retry-After'),rateLimitSource:response.headers?.get('X-Charts-Rate-Limit')});if(key&&e.status===429){if(referralRetry.size>=128)referralRetry.clear();referralRetry.set(key,Date.now()+historyRetryDelay(e))}throw e}
 return response.json()
}
const confirmed=r=>r?.referredBy?.code===REFERRAL_CODE&&addressPattern.test(r.referredBy.referrer??'')
export async function referralState(address,fetcher=fetch){
 const key=fetcher===globalThis.fetch&&typeof address==='string'?address.toLowerCase():null
 if(key&&referralPending.has(key))return referralPending.get(key)
 const job=readReferralState(address,fetcher);if(key)referralPending.set(key,job)
 try{return await job}finally{if(key&&referralPending.get(key)===job)referralPending.delete(key)}
}
async function readReferralState(address,fetcher){
 if(!addressPattern.test(address))throw Error('invalid_wallet')
 const r=await post('/info',{type:'referral',user:address},fetcher)
 if(confirmed(r))return 'bound'
 if(r?.referredBy)return 'existing'
 if(r?.referredBy!==null||typeof r.cumVlm!=='string'||!r.cumVlm.trim()||!Number.isFinite(Number(r.cumVlm))||Number(r.cumVlm)<0)return 'unknown'
 // $10k is the documented code-creation threshold, not a proven binding rule. Do not claim ineligibility.
 if(Number(r.cumVlm)>=10000)return 'uncertain'
 const role=await post('/info',{type:'userRole',user:address},fetcher)
 return role?.role==='user'?'eligible':role?.role==='missing'?'inactive':'ineligible'
}
export async function bindReferral({provider,address,active=()=>true,fetcher=fetch,now=Date.now}){
 const current=async()=>active()&&sameAddress((await provider.request({method:'eth_accounts'}))?.[0],address)&&active()
 if(!await current())throw Error('wallet_account_changed')
 const state=await referralState(address,fetcher)
 if(state==='bound')return 'bound'
 if(state!=='eligible')return state
 if(!await current())throw Error('wallet_account_changed')
 const {createL1ActionHash,recoverTypedDataAddress}=await import('./referral-signing.bundle.mjs')
 const nonce=now(),action={type:'setReferrer',code:REFERRAL_CODE}
 const domain={name:'Exchange',version:'1',chainId:1337,verifyingContract:'0x0000000000000000000000000000000000000000'}
 const types={Agent:[{name:'source',type:'string'},{name:'connectionId',type:'bytes32'}]}
 const message={source:'a',connectionId:createL1ActionHash({action,nonce})}
 const typed={domain,types,primaryType:'Agent',message}
 const sig=await provider.request({method:'eth_signTypedData_v4',params:[address,JSON.stringify({...typed,types:{EIP712Domain:[{name:'name',type:'string'},{name:'version',type:'string'},{name:'chainId',type:'uint256'},{name:'verifyingContract',type:'address'}],...types}})]})
 if(!/^0x[0-9a-f]{130}$/i.test(sig??'')||!sameAddress(await recoverTypedDataAddress({...typed,signature:sig}),address))throw Error('invalid_wallet_signature')
 if(!await current())throw Error('wallet_account_changed')
 let v=parseInt(sig.slice(130),16);if(v<2)v+=27
 if(v!==27&&v!==28)throw Error('invalid_wallet_signature')
 const result=await post('/exchange',{action,nonce,signature:{r:sig.slice(0,66),s:'0x'+sig.slice(66,130),v}},fetcher)
 if(result?.status!=='ok')throw Error('referral_rejected')
 // An accepted action is not proof of attribution: check the official state.
 for(let i=0;i<3;i++){
  if(i)await new Promise(resolve=>setTimeout(resolve,650))
  if(confirmed(await post('/info',{type:'referral',user:address},fetcher)))return 'bound'
 }
 return 'unconfirmed'
}

// Shared opt-in shown only after successful wallet authentication. No private
// keys, trading permissions, automatic signature requests or login dependency.
const referralLabels={
 "领取 Hyperliquid 交易优惠": [
  "Claim Hyperliquid trading discount",
  "領取 Hyperliquid 交易優惠"
 ],
 "符合官方条件时，前 2500 万美元交易量享受基础手续费 4% 优惠（不适用于子账户或 Vault）。": [
  "Eligible users receive a 4% base fee discount on their first $25M in volume (excluding subaccounts and vaults).",
  "符合官方條件時，前 2500 萬美元交易量享受基礎手續費 4% 優惠（不適用於子帳戶或 Vault）。"
 ],
 "邀请码 CHATS：确认后将 Chats 设为您的 Hyperliquid 推荐人，Chats 可获得官方推荐奖励。推荐关系不可随意更改；无需付款或交易授权。": [
  "Code CHATS: confirming sets Chats as your Hyperliquid referrer. Chats may receive official referral rewards. The referral cannot be freely changed; no payment or trading authorization is required.",
  "邀請碼 CHATS：確認後將 Chats 設為您的 Hyperliquid 推薦人，Chats 可獲得官方推薦獎勵。推薦關係不可隨意更改；無需付款或交易授權。"
 ],
 "确认并领取优惠": [
  "Confirm and claim discount",
  "確認並領取優惠"
 ],
 "暂不领取，继续使用": [
  "Not now, continue",
  "暫不領取，繼續使用"
 ],
 "前往 Hyperliquid 官方邀请页": [
  "Open official Hyperliquid referral page",
  "前往 Hyperliquid 官方邀請頁"
 ],
 "您的 Hyperliquid 账户尚未激活，可通过官方邀请页完成注册。": [
  "Your Hyperliquid account is not active yet. Use the official referral page to get started.",
  "您的 Hyperliquid 帳戶尚未啟用，可透過官方邀請頁完成註冊。"
 ],
 "请在钱包中确认推荐关系签名。": [
  "Confirm the referral signature in your wallet.",
  "請在錢包中確認推薦關係簽名。"
 ],
 "Hyperliquid 已确认绑定 CHATS。": [
  "Hyperliquid confirmed CHATS attribution.",
  "Hyperliquid 已確認綁定 CHATS。"
 ],
 "该钱包已有推荐人或不符合绑定条件。": [
  "This wallet has a referrer or is not eligible.",
  "該錢包已有推薦人或不符合綁定條件。"
 ],
 "尚未确认绑定，请通过官方邀请页检查或稍后重试。": [
  "Referral not confirmed. Check the official referral page or retry later.",
  "尚未確認綁定，請透過官方邀請頁檢查或稍後重試。"
 ],
 "未完成绑定。可重试或使用官方邀请页，登录不受影响。": [
  "Referral not completed. Retry or use the official referral page. Your sign-in is unaffected.",
  "未完成綁定。可重試或使用官方邀請頁，登入不受影響。"
 ],
 "完成": [
  "Done",
  "完成"
 ]
}
export async function offerReferral({provider,getProvider,address,active,locale,fetcher=fetch,onComplete=()=>{}}){
 const t=key=>baseLocale(locale)==='en'?translateEnglish(referralLabels[key]?.[0]??key,locale):referralLabels[key]?.[locale==='zh-Hant'?1:2]??key
 let state
 try{state=await referralState(address,fetcher)}catch{onComplete();return}
 if(!active()||!['eligible','inactive'].includes(state)||document.getElementById('hl-referral-dialog')){onComplete();return}
 const dialog=document.createElement('dialog');dialog.id='hl-referral-dialog';dialog.setAttribute('aria-labelledby','hl-referral-title')
 const title=document.createElement('h2');title.id='hl-referral-title';title.textContent=t('领取 Hyperliquid 交易优惠')
 const text=document.createElement('p');text.textContent=t('符合官方条件时，前 2500 万美元交易量享受基础手续费 4% 优惠（不适用于子账户或 Vault）。')
 const disclosure=document.createElement('p');disclosure.className='muted';disclosure.textContent=t('邀请码 CHATS：确认后将 Chats 设为您的 Hyperliquid 推荐人，Chats 可获得官方推荐奖励。推荐关系不可随意更改；无需付款或交易授权。')
 const status=document.createElement('p');status.setAttribute('role','status');status.className='muted'
 const actions=document.createElement('div');actions.className='hl-referral-actions'
 const accept=document.createElement('button');accept.type='button';accept.className='primary';accept.textContent=t('确认并领取优惠');accept.hidden=state!=='eligible'
 const close=document.createElement('button');close.type='button';close.textContent=t('暂不领取，继续使用');close.onclick=()=>dismissModal(dialog)
 const link=document.createElement('a');link.href=REFERRAL_URL;link.target='_blank';link.rel='noopener noreferrer';link.textContent=t('前往 Hyperliquid 官方邀请页')
 if(state==='inactive'){status.textContent=onboardingText(locale)[0];link.textContent=onboardingText(locale)[1];link.className='hl-referral-onboarding primary'}
 const head=document.createElement('div');head.className='modal-head';head.append(title,modalCloseButton(dialog,t('关闭弹窗')))
 actions.append(close,accept);dialog.append(head,text,disclosure,status,actions,link);document.body.append(dialog)
 dialog.addEventListener('close',()=>{dialog.remove();onComplete()},{once:true})
 accept.onclick=async()=>{
  accept.disabled=close.disabled=head.querySelector('.modal-close').disabled=true;status.textContent=t('请在钱包中确认推荐关系签名。')
  try{
   const signer=provider??await getProvider?.();if(!signer)throw Error('wallet_unavailable');const result=await bindReferral({provider:signer,address,active:()=>active()&&dialog.open,fetcher})
   if(!dialog.open)return
   if(result==='bound'){status.textContent=t('Hyperliquid 已确认绑定 CHATS。');accept.hidden=true;close.textContent=t('完成');link.hidden=true}
   else if(result==='existing'||result==='ineligible'){status.textContent=t('该钱包已有推荐人或不符合绑定条件。');accept.hidden=true}
   else status.textContent=t('尚未确认绑定，请通过官方邀请页检查或稍后重试。')
  }catch{if(dialog.open)status.textContent=t('未完成绑定。可重试或使用官方邀请页，登录不受影响。')}
  finally{accept.disabled=close.disabled=head.querySelector('.modal-close').disabled=false}
 }
 installModalPolicy(dialog,{canCancel:()=>!accept.disabled});dialog.showModal()
}
