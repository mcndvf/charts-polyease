// Reuse only identical in-flight reads; preserve the existing five-minute
// success/HTTP-negative cache and retry network failures on the next visit.
export function createRelatedMarketLookup(fetcher=fetch,now=Date.now){
 const cache=new Map(),pending=new Map()
 return async function lookup(c){
  const hit=cache.get(c);if(hit&&hit.until>now())return hit.market
  if(pending.has(c))return pending.get(c)
  const job=Promise.resolve().then(async()=>{
   try{const r=await fetcher('/account/api/related-market?coin='+encodeURIComponent(c),{credentials:'same-origin'});const market=r.ok?(await r.json()).market??null:null;cache.set(c,{market,until:now()+5*60000});return market}
   catch{return null}
  }).finally(()=>pending.delete(c))
  pending.set(c,job);return job
 }
}
const firstVisitKey='charts.first-visit-day',dismissKey='charts.pm-related.dismissed-until'
// The prediction-market card is a cross-sell, not the reason anyone opened Charts:
// keep it off a visitor's first day and honour a dismissal for two weeks.
export function relatedMarketEligible(storage,now=Date.now()){
 try{
  const today=new Date(now).toISOString().slice(0,10)
  let first=storage?.getItem(firstVisitKey)
  if(!/^\d{4}-\d{2}-\d{2}$/.test(first??'')){first=today;storage?.setItem(firstVisitKey,today)}
  if(first>=today)return false
  return !(Number(storage?.getItem(dismissKey))>now)
 }catch{return false}
}
export function dismissRelatedMarket(storage,now=Date.now()){try{storage?.setItem(dismissKey,String(now+14*86400000))}catch{}}
// Chart coin -> one live related prediction market on PolyEase. Shows nothing when there is no match.
export function mountRelatedMarket({el,getCoin,t,track=()=>{},fetcher=fetch,interval=1500,startDelay=0,storage=null,eligible=()=>true}){
 if(!el)return {update(){}}
 if(!eligible()){el.hidden=true;return {update(){},pause(){},resume(){}}}
 const lookup=createRelatedMarketLookup(fetcher);let coin=null,dismissed=false,seq=0,timer=null,paused=false
 const link=document.createElement('a'),close=document.createElement('button')
 link.target='_blank';link.rel='noopener';link.className='pm-related-link'
 close.type='button';close.textContent='×';close.setAttribute('aria-label',t('关闭弹窗'))
 close.onclick=()=>{dismissed=true;el.hidden=true;dismissRelatedMarket(storage);track('pm_market_dismiss')}
 link.onclick=()=>track('pm_market_click')
 el.append(link,close)
 async function update(){
  const c=getCoin();if(paused||dismissed||!c||c===coin)return
  coin=c;const my=++seq
  if(!/^[A-Z]{2,8}$/.test(c)){el.hidden=true;return}
  const m=await lookup(c);if(my!==seq)return
  if(!m){el.hidden=true;return}
  link.href='/account/api/trade-handoff?market='+encodeURIComponent(m.slug)
  link.replaceChildren()
  const tag=document.createElement('b');tag.textContent=t('预测市场')
  const q=document.createElement('span');q.textContent=m.question+(m.probability!==null?' · Yes '+Math.round(m.probability*100)+'%':'')
  const go=document.createElement('span');go.className='pm-related-go';go.textContent=t('在 PolyEase 交易 →')
  link.append(tag,q,go);el.hidden=false;track('pm_market_shown')
 }
 let startupTimer=null;const start=()=>{timer=setInterval(()=>void update(),interval);void update()};if(startDelay)startupTimer=setTimeout(start,startDelay);else start()
 return {update,pause(){paused=true;++seq;clearTimeout(startupTimer);clearInterval(timer);timer=null},resume(){if(!paused)return;paused=false;coin=null;start()}}
}
