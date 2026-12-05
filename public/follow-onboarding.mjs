// New wallet users: three steps to a first, small, protected follow. Steps are derived
// from real state (follows, alert consent, a confirmed follow order); dismissible.
import {t as localized} from './i18n/runtime.mjs'
export const ONBOARDING_KEY='charts.follow.onboarding.v1'
export function onboardingSteps({follows,submitted}){
 const any=follows.length>0,alerts=follows.some(f=>f.open_since!=null)
 return [{id:'pick',done:any},{id:'alerts',done:alerts},{id:'first',done:!!submitted}]
}
export function shouldShowOnboarding(steps,state){return !state?.dismissed&&steps.some(s=>!s.done)}
export function markFollowSubmitted(storage){try{const s=JSON.parse(storage.getItem(ONBOARDING_KEY)??'{}');s.submitted=true;storage.setItem(ONBOARDING_KEY,JSON.stringify(s))}catch{}}
export async function mountFollowOnboarding({owner,zh,storage=localStorage,fetcher=fetch,host=document.body}){
 document.querySelector('.follow-onboarding')?.remove()
 if(!owner?.address||!owner.binding)return null
 let state={};try{state=JSON.parse(storage.getItem(ONBOARDING_KEY)??'{}')??{}}catch{}
 if(state.dismissed)return null
 let follows=[]
 try{const r=await fetcher('/account/api/wallet-follows',{headers:{'X-Charts-Session':owner.binding},cache:'no-store'});if(!r.ok)return null;follows=(await r.json()).wallets??[]}catch{return null}
 const steps=onboardingSteps({follows,submitted:state.submitted})
 if(!shouldShowOnboarding(steps,state))return null
 const t=(a,b)=>localized(a),el=(tag,text='',cls='')=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e}
 const copy={pick:[t('挑一个值得跟的钱包','Pick a wallet worth following'),t('看胜率、回撤和"跟单复现"，选延迟跟单后仍盈利的钱包。','Check win rate, drawdown and copy replication; prefer wallets that stay profitable with delay.'),'/wallet-research/',t('打开钱包排行','Open ranking')],
  alerts:[t('开平仓提醒（可选）','Position alerts (optional)'),t('可直接在跟踪图表中跟单，无需开启提醒。若想接收新开仓和平仓消息，可配置站内或 Telegram 提醒。','Trade directly on tracking charts without alerts. Optionally enable in-app or Telegram opening and exit notifications.'),'/account/#wallet-follows',t('去开启','Turn on')],
  first:[t('在图表中跟单','Follow on the chart'),t('在图表核对领头仓位与实时价格，设置金额、杠杆和止损后预览订单。','Check the leader position and live price on the chart, set size, leverage and stop, then preview.'),'/wallet-research/',t('选择钱包跟单','Choose and follow')]}
 const card=el('aside','','follow-onboarding'),head=el('div','','follow-onboarding-head')
 const close=el('button','×');close.type='button';close.setAttribute('aria-label',t('不再显示','Dismiss'))
 close.onclick=()=>{state.dismissed=true;try{storage.setItem(ONBOARDING_KEY,JSON.stringify(state))}catch{};card.remove()}
 head.append(el('strong',t('3 步跟上第一个高手','3 steps to your first follow')),el('span',steps.filter(s=>s.done).length+'/3','muted'),close)
 const list=el('ol')
 for(const s of steps){const [title,body,href,cta]=copy[s.id],li=el('li','',s.done?'done':'');li.append(el('b',(s.done?'✓ ':'')+title),el('p',body));if(!s.done){const a=el('a',cta+' →');a.href=href;li.append(a)}list.append(li)}
 card.append(head,list);host.append(card);return card
}
