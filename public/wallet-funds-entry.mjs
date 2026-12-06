import {actionIcon} from './ui-action-icons.mjs'
import {locale,translateEnglish} from './i18n/runtime.mjs'
export function fundsText(zh,en,tw=zh){return locale==='zh-Hans'?zh:locale==='zh-Hant'?tw:translateEnglish(en,locale)}
export function walletFundsButtons(open){
 const row=document.createElement('div');row.className='wallet-funds-actions'
 for(const [kind,label,icon] of [['deposit',fundsText('充值','Deposit'),'deposit'],['withdraw',fundsText('提现','Withdraw','提現'),'withdraw']]){
  const b=document.createElement('button');b.type='button';b.className=kind==='deposit'?'primary':'';b.dataset.funds=kind;b.append(actionIcon(icon),document.createTextNode(label));b.onclick=()=>open(kind);row.append(b)
 }
 return row
}
export async function openWalletFunds(kind,options){
 const url='/wallet-funds.mjs'
 try{await (await import(url)).openFunds(kind,options)}catch(e){console.warn('Wallet funds unavailable',e);const {askModal}=await import('./modal-policy.mjs');await askModal(fundsText('资金操作暂不可用，请重试。','Funds actions are temporarily unavailable. Please retry.','資金操作暫不可用，請重試。'),{title:fundsText('钱包','Wallet','錢包'),confirm:fundsText('关闭','Close','關閉'),notice:true})}
}
