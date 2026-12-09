import {installPullRefresh} from './pull-refresh.mjs'
import {readPageSession} from './page-session.mjs'
import {walletFundsButtons,openWalletFunds} from './wallet-funds-entry.mjs'
import {installModalPolicy,modalCloseButton,dismissModal} from './modal-policy.mjs'
import {actionIcon} from './ui-action-icons.mjs'
import {gt} from './wallet-growth.mjs'
import {baseLocale,locale,translateEnglish} from './i18n/runtime.mjs'

const labels={
 '复制钱包地址':['Copy wallet address','複製錢包地址'],
 '已复制':['Copied','已複製'],
 '我的跟单':['My follows','我的跟單'],
 '参考汇率提醒':['Reference rate alerts','參考匯率提醒'],
 '退出登录':['Sign out','退出登入']
}
function text(key){const v=labels[key];return v?baseLocale(locale)==='en'?translateEnglish(v[0],locale):locale==='zh-Hant'?v[1]:key:gt(key)}
function el(tag,cls,content){const n=document.createElement(tag);if(cls)n.className=cls;if(content!==undefined)n.textContent=content;return n}

export function ensureIdentityDialog(){
 let dialog=document.getElementById('connection-dialog')
 if(dialog)return dialog
 dialog=el('dialog');dialog.id='connection-dialog';dialog.setAttribute('aria-labelledby','connection-title')
 const head=el('div','connection-head'),title=el('strong',null,text('账户'));title.id='connection-title'
 const close=modalCloseButton(dialog,text('关闭弹窗'));close.id='connection-close'
 const body=el('div');body.id='connection-body'
 head.append(title,close);dialog.append(head,body);document.body.append(dialog)
 return dialog
}
export function showIdentityDialog(dialog,anchor){
 const rect=anchor.getBoundingClientRect(),width=Math.min(380,innerWidth-24)
 dialog.style.setProperty('--identity-top',Math.round(rect.bottom+6)+'px')
 dialog.style.setProperty('--identity-left',Math.max(12,Math.min(rect.right-width,innerWidth-width-12))+'px')
 installModalPolicy(dialog)
 anchor.setAttribute('aria-expanded','true')
 dialog.addEventListener('close',()=>anchor.setAttribute('aria-expanded','false'),{once:true})
 dialog.showModal()
}
const identityRefresh = new WeakMap()
export function renderSignedIdentity(host,{session,referral,navigate,portfolio,tradeSetup,logout,funds,busy=false}){
 const dialog=host.closest('dialog')
 if(!identityRefresh.has(host)){
  installPullRefresh(host,{locale:()=>locale,resolve:()=>dialog?.open&&dialog.classList.contains('signed-identity-popup')?identityRefresh.get(host):null})
 }
 identityRefresh.set(host,!busy&&session.address?{
  key:'wallet-popup:'+session.binding,surface:host,refresh:async()=>{
   const checked=await readPageSession()
   if(checked.binding!==session.binding||checked.address!==session.address||identityRefresh.get(host)?.key!=='wallet-popup:'+session.binding)return false
   return referral.refresh()
  }
 }:null)
 dialog?.classList.remove('guest-identity-popup');dialog?.classList.add('signed-identity-popup')
 const title=dialog?.querySelector('#connection-title');if(title)title.textContent=text(session.address?'钱包':'账户')
 const identity=el('div','identity-profile'),mark=el('div','identity-mark')
 mark.append(actionIcon(session.address?'wallet':'account'))
 const info=el('div','identity-info')
 info.append(el('strong',null,text(session.address?'已验证交易钱包':'已登录。')))
 const value=el('div','identity-address',session.address??session.username??(session.authType==='google'?'Google':text('账户')))
 info.append(value);identity.append(mark,info)
 if(session.address){
  const copy=el('button','identity-copy');copy.type='button';copy.setAttribute('aria-label',text('复制钱包地址'));copy.title=text('复制钱包地址');copy.append(actionIcon('copy'))
  copy.onclick=async()=>{try{await navigator.clipboard.writeText(session.address);copy.title=text('已复制');copy.setAttribute('aria-label',copy.title);copy.replaceChildren(actionIcon('check'));setTimeout(()=>{if(copy.isConnected){copy.title=text('复制钱包地址');copy.setAttribute('aria-label',copy.title);copy.replaceChildren(actionIcon('copy'))}},1500)}catch{const range=document.createRange();range.selectNodeContents(value);const selection=window.getSelection();selection?.removeAllRanges();selection?.addRange(range)}}
  identity.append(copy)
 }
 host.append(identity)
 if(session.address&&funds)host.append(walletFundsButtons(kind=>funds.open?funds.open(kind):void openWalletFunds(kind,{session,...funds})))
 const actions=el('div','identity-actions')
 function row(id,key,icon,run,extra=''){
  const b=el('button','identity-row '+extra);b.id=id;b.type='button';b.disabled=busy;b.append(actionIcon(icon),el('span',null,text(key)))
  if(extra!=='identity-logout')b.append(actionIcon('chevron'))
  b.onclick=run;actions.append(b);return b
 }
 if(session.address)row('connection-assets','账户资产','chart',portfolio??(()=>navigate('/?nav=assets')))
 if(session.address)row('connection-trade-setup','交易授权','shield',tradeSetup)
 else if(session.authType==='google'||!session.authType)row('connection-link-wallet','关联我的钱包','wallet',()=>navigate('/account/'))
 row('connection-sync','账户与同步','layout',()=>navigate('/account/#account-sync'))
 row('connection-notifications','通知设置','alert',()=>navigate('/account/#notifications'))
 row('connection-follows','我的跟单','watch',()=>navigate('/account/#wallet-follows'))
 row('connection-reference','参考汇率提醒','chart',()=>navigate('/account/#reference-panel'))
 host.append(actions)
 if(session.address){const benefit=el('div','identity-benefit');referral.render(benefit);host.append(benefit)}
 const footer=el('div','identity-footer');row('connection-logout','退出登录','logout',logout,'identity-logout');footer.append(actions.lastElementChild);host.append(footer)
}

// Guest and signed-in identities use the same dialog shell and action rows.
export function renderGuestIdentity(host,{choices=[],ready=false,busy=false,login,google,googleEnabled=false,legacy,help,feedback='',lookup=null}){
 const dialog=host.closest('dialog')
 if(identityRefresh.has(host))identityRefresh.set(host,null)
 dialog?.classList.remove('signed-identity-popup');dialog?.classList.add('guest-identity-popup')
 const title=dialog?.querySelector('#connection-title');if(title)title.textContent=gt('登录')
 const profile=el('div','identity-profile'),mark=el('div','identity-mark'),info=el('div','identity-info')
 mark.append(actionIcon('account'));info.append(el('strong',null,gt('登录账户')),el('div','identity-address',gt('Google 登录也可保存工作区和提醒。')));profile.append(mark,info);host.append(profile)
 const actions=el('div','identity-actions')
 function row(id,label,icon,run,disabled=false,primary=false){
  const b=el('button','identity-row'+(primary?' guest-primary':''));b.type='button';b.id=id;b.disabled=busy||disabled;b.append(actionIcon(icon),el('span',null,label),actionIcon('chevron'));b.onclick=run;actions.append(b)
 }
 if(ready&&choices.length){for(const [i,w] of choices.entries())row('connection-wallet-'+i,w.id==='injected'?gt('浏览器钱包'):w.name,'wallet',()=>login(w),false,true)}
 else row('connection-wallet-help',ready?gt('未发现可用钱包。'):gt('正在检查会话…'),'wallet',()=>{},true)
 row('connection-google',gt('使用 Google 账号登录'),'account',google,!googleEnabled)
 row('connection-account',gt('已有 Charts 密码账户'),'layout',legacy)
 host.append(actions)
 if(help)help(host)
 const benefits=el('div','connection-benefits');for(const k of ['真实买卖记录（主账户及子账户）','云端工作区同步','全天候智能提醒（需配置）','符合条件可享 Hyperliquid 手续费 4% 优惠'])benefits.append(el('span',null,'✓ '+gt(k)));host.append(benefits)
 const footer=el('div','identity-footer')
 footer.append(el('p','connection-security',gt('钱包签名仅验证身份，不授权资金或交易。')))
 const status=el('p','connection-feedback',feedback);status.setAttribute('role','status');footer.append(status);host.append(footer)
 if(lookup)host.append(lookup)
}
