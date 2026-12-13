// Live order book and recent trades for the active Hyperliquid market, fed by the
// browser's existing direct Hyperliquid WebSocket (l2Book + trades channels).
// Rendering is throttled to one frame; nothing is relayed through a server.
const num=v=>{const n=Number(v);return Number.isFinite(n)?n:null}
export function bookLadder(levels,depth=12){
 const side=rows=>{let total=0;return (Array.isArray(rows)?rows:[]).slice(0,depth).flatMap(l=>{const px=num(l?.px),sz=num(l?.sz);if(px===null||sz===null||px<=0||sz<0)return [];total+=sz;return [{px,sz,total,raw:String(l.px)}]})}
 const bids=side(levels?.[0]),asks=side(levels?.[1])
 const bestBid=bids[0]?.px??null,bestAsk=asks[0]?.px??null
 const spread=bestBid!==null&&bestAsk!==null?bestAsk-bestBid:null
 const mid=spread!==null?(bestAsk+bestBid)/2:null
 return {bids,asks,spread,spreadPct:spread!==null&&mid>0?spread/mid*100:null,maxTotal:Math.max(bids.at(-1)?.total??0,asks.at(-1)?.total??0)}
}
const decimalsOf=raw=>{const i=String(raw).indexOf('.');return i<0?0:String(raw).length-i-1}
const sizeFormat=new Intl.NumberFormat('en',{maximumFractionDigits:4})
const compact=new Intl.NumberFormat('en',{notation:'compact',maximumFractionDigits:2})
export function createLiveBook(host,{t=s=>s,depth=8,maxTrades=40,onPick=null}={}){
 const doc=host.ownerDocument
 const el=(tag,cls,text)=>{const n=doc.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n}
 const tabs=el('div','live-book-tabs'),bookTab=el('button',null,t('盘口')),tradeTab=el('button',null,t('最新成交'))
 tabs.setAttribute('role','tablist');for(const b of [bookTab,tradeTab]){b.type='button';b.setAttribute('role','tab');tabs.append(b)}
 const head=el('div','live-book-head'),ladder=el('div','live-book-ladder'),tradeList=el('div','live-book-trades'),status=el('p','live-book-status')
 head.append(el('span',null,t('价格')),el('span',null,t('数量')),el('span',null,t('累计')))
 host.replaceChildren(tabs,head,ladder,tradeList,status)
 let lastLevels=null,coin=null,view='book',latest=null,trades=[],frame=0,decimals=null
 const select=v=>{view=v;bookTab.setAttribute('aria-selected',String(v==='book'));tradeTab.setAttribute('aria-selected',String(v==='trades'));ladder.hidden=head.hidden=v!=='book';tradeList.hidden=v!=='trades';paint()}
 bookTab.onclick=()=>select('book');tradeTab.onclick=()=>select('trades')
 // Hyperliquid habit: clicking a price level fills it as the limit price.
 const pick=e=>{const r=e.target.closest?.('.live-book-row[data-price]');if(!r||!onPick)return;if(e.type==='keydown'&&e.key!=='Enter'&&e.key!==' ')return;e.preventDefault();onPick(r.dataset.price,r.classList.contains('ask')?'ask':'bid')}
 ladder.addEventListener('click',pick);ladder.addEventListener('keydown',pick)
 const fmt=px=>{const d=decimals===null?undefined:Math.min(decimals,10);return px.toLocaleString('en',d===undefined?{maximumFractionDigits:10}:{minimumFractionDigits:d,maximumFractionDigits:d})}
 function row(level,kind,maxTotal){
  const r=el('div','live-book-row '+kind);r.style.setProperty('--depth',maxTotal>0?(level.total/maxTotal*100).toFixed(1)+'%':'0%')
  r.append(el('span','px',fmt(level.px)),el('span',null,sizeFormat.format(level.sz)),el('span',null,compact.format(level.total)))
  if(onPick){r.dataset.price=level.raw;r.tabIndex=0;r.setAttribute('role','button');r.title=t('点击填入限价')+' '+fmt(level.px)}
  return r
 }
 function paint(){
  if(frame)return
  frame=requestAnimationFrame(()=>{frame=0
   if(!coin){ladder.replaceChildren();tradeList.replaceChildren();return}
   if(view==='book'){
    if(!latest){ladder.replaceChildren();status.textContent=t('正在连接盘口…');return}
    const {bids,asks,spread,spreadPct,maxTotal}=latest
    const mid=el('div','live-book-spread');mid.textContent=spread===null?'—':t('价差')+' '+fmt(spread)+(spreadPct===null?'':' · '+spreadPct.toFixed(3)+'%')
    ladder.replaceChildren(...asks.slice().reverse().map(l=>row(l,'ask',maxTotal)),mid,...bids.map(l=>row(l,'bid',maxTotal)))
    status.textContent=''
   }else{
    tradeList.replaceChildren(...trades.map(x=>{const r=el('div','live-book-row trade '+(x.side==='B'?'bid':'ask'));r.append(el('span','px',fmt(x.px)),el('span',null,sizeFormat.format(x.sz)),el('span','time',new Date(x.time).toISOString().slice(11,19)));return r}))
    status.textContent=trades.length?'':t('等待成交…')
   }
  })
 }
 select('book')
 return {
  setCoin(next,supported=true){
   if(next===coin&&supported)return
   coin=supported?next:null;latest=null;lastLevels=null;trades=[];decimals=null
   status.textContent=supported?'':t('此市场暂无实时盘口，可在标的详情查看快照。');paint()
  },
  book(data){
   if(!coin||data?.coin!==coin)return
   lastLevels=data.levels;latest=bookLadder(data.levels,depth)
   const sample=[...latest.bids,...latest.asks].map(l=>decimalsOf(l.raw));if(sample.length)decimals=Math.max(...sample)
   if(view==='book')paint()
  },
  trades(data){
   if(!coin||!Array.isArray(data))return
   const next=data.filter(x=>x?.coin===coin).map(x=>({px:num(x.px),sz:num(x.sz),side:x.side,time:num(x.time)})).filter(x=>x.px!==null&&x.sz!==null&&x.time!==null)
   if(!next.length)return
   trades=[...next.reverse(),...trades].slice(0,maxTrades)
   if(view==='trades')paint()
  },
  setDepth(next){next=Math.max(1,Math.round(next));if(next===depth)return;depth=next;if(lastLevels)latest=bookLadder(lastLevels,depth);paint()},
  get depth(){return depth},
  get coin(){return coin}
 }
}
