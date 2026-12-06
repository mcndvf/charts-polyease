// First-visit inline hint; chart remains fully usable.
// Shown on a visitor's first day only, never over a deep link, and closable for good.
import {firstVisitText} from './first-visit-copy.mjs'
import {firstVisitDay,FIRST_VISIT_KEY} from './first-visit-day.mjs'
export const INTRO_KEY='charts.intro.v1'
export {FIRST_VISIT_KEY}
export function shouldShowIntro(storage,search,now=Date.now()){
 try{
  const q=new URLSearchParams(search??'')
  if(['research_wallet','coin','ref','tracking','migrate','nav'].some(k=>q.has(k)))return false
  if(storage.getItem(INTRO_KEY)==='dismissed')return false
  return firstVisitDay(storage,now)===new Date(now).toISOString().slice(0,10)
 }catch{return false}
}
export function mountFirstVisit({host,locale,storage=localStorage,search=location.search,read,onCharts=()=>{},onMigrate=()=>{},walletsHref='/wallet-research/',track=()=>{}}){
 if(!host||!shouldShowIntro(storage,search))return null
 const text=k=>firstVisitText(k,locale)
 const card=document.createElement('section');card.className='first-visit';card.setAttribute('aria-labelledby','first-visit-title')
 const close=document.createElement('button');close.type='button';close.className='first-visit-close';close.textContent='×';close.setAttribute('aria-label',text('close'))
 const title=document.createElement('span');title.id='first-visit-title';title.textContent=locale==='zh-Hans'?'无需登录即可看行情 · 搜索标的开始':locale==='zh-Hant'?'無需登入即可看行情 · 搜尋標的開始':locale==='en'?'No sign-in needed · Search a market to start':text('title');title.title=text('sub');
 const done=()=>{try{storage.setItem(INTRO_KEY,'dismissed')}catch{};card.remove();track('intro_dismiss')}
 close.onclick=done;card.append(title,close);host.prepend(card);track('intro_shown');return card
}
