// New wallet users: three steps to a first, small, protected follow. Steps are derived
// from real state (follows, alert consent, a confirmed follow order); dismissible.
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
 const t=(a,b)=>zh?a:b,el=(tag,text='',cls='')=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e}
 const copy={pick:[t('挑一个值得跟的钱包','Pick a wallet worth following'),t('看胜率、回撤和"跟单复现"，选延迟跟单后仍盈利的钱包。','Check win rate, drawdown and copy replication; prefer wallets that stay profitable with delay.'),'/wallet-research/',t('打开钱包排行','Open ranking')],
  alerts:[t('开启开平仓提醒','Turn on position alerts'),t('绑定 Telegram 后，领头新开仓和平仓都会第一时间通知你，不用追已经涨完的仓位。','Link Telegram to hear about the next opening and every exit, instead of chasing old positions.'),'/account/#wallet-follows',t('去开启','Turn on')],
  first:[t('用最低金额跟一笔','Follow once with the minimum'),t('默认 5× 杠杆上限和止损，先用约 $11 熟悉流程。','Defaults cap leverage at 5× with a stop; start with about $11.'),'/wallet-research/',t('选择钱包跟单','Choose and follow')]}
 const card=el('aside','','follow-onboarding'),head=el('div','','follow-onboarding-head')
 const close=el('button','×');close.type='button';close.setAttribute('aria-label',t('不再显示','Dismiss'))
 close.onclick=()=>{state.dismissed=true;try{storage.setItem(ONBOARDING_KEY,JSON.stringify(state))}catch{};card.remove()}
 head.append(el('strong',t('3 步跟上第一个高手','3 steps to your first follow')),el('span',steps.filter(s=>s.done).length+'/3','muted'),close)
 const list=el('ol')
 for(const s of steps){const [title,body,href,cta]=copy[s.id],li=el('li','',s.done?'done':'');li.append(el('b',(s.done?'✓ ':'')+title),el('p',body));if(!s.done){const a=el('a',cta+' →');a.href=href;li.append(a)}list.append(li)}
 card.append(head,list);host.append(card);return card
}
