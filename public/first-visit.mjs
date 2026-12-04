// First-visit card: one sentence on what Charts is for, three ways in, and a wallet lookup.
// Shown on a visitor's first day only, never over a deep link, and closable for good.
import {firstVisitText} from './first-visit-copy.mjs'
import {mountWalletLookup} from './wallet-lookup.mjs'
export const INTRO_KEY='charts.intro.v1',FIRST_VISIT_KEY='charts.first-visit-day'
export function shouldShowIntro(storage,search,now=Date.now()){
 try{
  const q=new URLSearchParams(search??'')
  if(['research_wallet','coin','ref','tracking','migrate'].some(k=>q.has(k)))return false
  if(storage.getItem(INTRO_KEY)==='dismissed')return false
  const today=new Date(now).toISOString().slice(0,10)
  let first=storage.getItem(FIRST_VISIT_KEY)
  if(!/^\d{4}-\d{2}-\d{2}$/.test(first??'')){first=today;storage.setItem(FIRST_VISIT_KEY,today)}
  return first===today
 }catch{return false}
}
export function mountFirstVisit({host,locale,storage=localStorage,search=location.search,read,onCharts=()=>{},onMigrate=()=>{},walletsHref='/wallet-research/',track=()=>{}}){
 if(!host||!shouldShowIntro(storage,search))return null
 const text=k=>firstVisitText(k,locale)
 const card=document.createElement('section');card.className='first-visit';card.setAttribute('aria-labelledby','first-visit-title')
 const close=document.createElement('button');close.type='button';close.className='first-visit-close';close.textContent='×';close.setAttribute('aria-label',text('close'))
 const title=document.createElement('h2');title.id='first-visit-title';title.textContent=text('title')
 const sub=document.createElement('p');sub.textContent=text('sub')
 const actions=document.createElement('div');actions.className='first-visit-actions'
 const done=event=>{try{storage.setItem(INTRO_KEY,'dismissed')}catch{};card.remove();track(event)}
 const charts=document.createElement('button');charts.type='button';charts.className='primary';charts.textContent=text('charts');charts.onclick=()=>{done('intro_charts');onCharts()}
 const wallets=document.createElement('a');wallets.href=walletsHref;wallets.className='first-visit-link';wallets.textContent=text('wallets');wallets.onclick=()=>{try{storage.setItem(INTRO_KEY,'dismissed')}catch{};track('intro_wallets')}
 const migrate=document.createElement('button');migrate.type='button';migrate.textContent=text('migrate');migrate.onclick=()=>{done('intro_migrate');onMigrate()}
 actions.append(charts,wallets,migrate)
 close.onclick=()=>done('intro_dismiss')
 card.append(close,title,sub,actions)
 if(read)mountWalletLookup(card,{text,read,compact:true,track,navigate:url=>{try{storage.setItem(INTRO_KEY,'dismissed')}catch{};location.assign(url)}})
 host.append(card);track('intro_shown')
 return card
}
