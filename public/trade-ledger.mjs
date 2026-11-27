// Pure reconstruction of completed perpetual trades from Hyperliquid fills.
// A trade starts when an account's position in one market leaves zero and ends when it returns to zero.
// Fills that cross zero are split: the closing part ends one trade, the remainder opens the next.
// Nothing here estimates. Missing history is flagged, never silently filled.
const EPS=1e-9
const near0=x=>Math.abs(x)<EPS
const round=x=>Number(x.toFixed(9))
export const isSpotCoin=coin=>typeof coin==='string'&&(coin.startsWith('@')||coin.includes('/'))
const tid=f=>{const n=Number(String(f.key).slice(String(f.key).lastIndexOf(':')+1));return Number.isFinite(n)?n:0}
const order=(a,b)=>a.time-b.time||tid(a)-tid(b)
function begin(f,direction,openingMissing){
 return {id:f.account+':'+f.coin+':'+String(f.key).slice(String(f.key).lastIndexOf(':')+1),account:f.account,name:f.name??null,coin:f.coin,
  side:direction>0?'long':'short',openedAt:f.time,closedAt:null,status:'open',legs:[],entrySize:0,exitSize:0,entryNotional:0,exitNotional:0,
  pricePnl:0,fees:0,funding:0,fundingKnown:false,openingMissing,gap:false,maxSize:0,running:0}
}
function leg(t,kind,f,size,fee,pnl){
 t.legs.push({key:f.key,time:f.time,kind,price:f.price,size,fee,pnl,dir:f.dir})
 if(kind==='entry'){t.entrySize+=size;t.entryNotional+=size*f.price;t.running+=size}else{t.exitSize+=size;t.exitNotional+=size*f.price;t.running-=size}
 t.pricePnl+=pnl;t.fees+=fee;t.maxSize=Math.max(t.maxSize,t.running)
}
function finish(t,closedAt,now){
 t.closedAt=closedAt;t.status=closedAt===null?'open':'closed'
 t.avgEntry=t.entrySize>0?t.entryNotional/t.entrySize:null
 t.avgExit=t.exitSize>0?t.exitNotional/t.exitSize:null
 t.holdMs=(closedAt??now)-t.openedAt;t.fillCount=t.legs.length;delete t.running
}
function walk(list,out,now){
 let pos=0,t=null
 for(const f of list){
  const signed=f.side==='B'?f.size:-f.size,before=Number.isFinite(f.startPosition)?f.startPosition:pos
  if(Math.abs(before-pos)>EPS*Math.max(1,Math.abs(pos))){if(t)t.gap=true;pos=before}
  const fee=f.fee??0,pnl=f.pnl??0,after=round(before+signed)
  if(near0(before)){t=begin(f,Math.sign(signed),false);leg(t,'entry',f,f.size,fee,0)}
  else if(Math.sign(before)===Math.sign(signed)){
   if(!t){t=begin(f,Math.sign(before),true);t.running=Math.abs(before)}
   leg(t,'entry',f,f.size,fee,pnl)
  }else{
   if(!t){t=begin(f,Math.sign(before),true);t.running=Math.abs(before)}
   const closeSize=Math.min(Math.abs(before),f.size),openSize=round(f.size-closeSize),ratio=closeSize/f.size
   leg(t,'exit',f,closeSize,fee*ratio,pnl)
   if(near0(after)||openSize>EPS){finish(t,f.time,now);out.push(t);t=null}
   if(openSize>EPS){t=begin(f,Math.sign(after),false);leg(t,'entry',f,openSize,fee*(1-ratio),0)}
  }
  pos=after
 }
 if(t){finish(t,null,now);out.push(t)}
}
export function buildTrades(fills,{funding,fundingFrom={},fundingTo,now=Date.now()}={}){
 const groups=new Map();let spotFills=0
 for(const f of fills){
  if(isSpotCoin(f.coin)){spotFills++;continue}
  const k=f.account+'|'+f.coin;let g=groups.get(k);if(!g){g=[];groups.set(k,g)};g.push(f)
 }
 const trades=[]
 for(const list of groups.values())walk(list.sort(order),trades,now)
 const byKey=new Map()
 for(const t of trades){const k=t.account+'|'+t.coin;let g=byKey.get(k);if(!g){g=[];byKey.set(k,g)};g.push(t)}
 for(const t of trades){t.fundingKnown=Array.isArray(funding)&&fundingFrom[t.account]!==undefined&&fundingFrom[t.account]<=t.openedAt&&(!fundingTo||fundingTo[t.account]>=(t.closedAt??now))}
 if(Array.isArray(funding))for(const e of funding){
  for(const t of byKey.get(e.account+'|'+e.coin)??[])if(e.time>=t.openedAt&&(t.closedAt===null||e.time<=t.closedAt)){t.funding+=e.usdc;break}
 }
 for(const t of trades)t.net=t.pricePnl-t.fees+t.funding
 trades.sort((a,b)=>(b.closedAt??Infinity)-(a.closedAt??Infinity)||b.openedAt-a.openedAt)
 return {trades,spotFills}
}
export function summarizeTrades(trades){
 const closed=trades.filter(t=>t.status==='closed'),sum=k=>closed.reduce((n,t)=>n+t[k],0)
 return {count:trades.length,closed:closed.length,open:trades.length-closed.length,wins:closed.filter(t=>t.net>0).length,losses:closed.filter(t=>t.net<0).length,
  net:sum('net'),fees:sum('fees'),funding:sum('funding'),pricePnl:sum('pricePnl'),avgHoldMs:closed.length?sum('holdMs')/closed.length:0,
  incomplete:closed.filter(t=>t.openingMissing||t.gap||!t.fundingKnown).length}
}
// Chart period that fits the trade's life: long enough to see context, short enough to see the fills.
export function reviewPeriod(trade){
 const h=3600000,d=24*h
 return trade.holdMs<2*h?'1m':trade.holdMs<8*h?'5m':trade.holdMs<2*d?'15m':trade.holdMs<10*d?'1h':trade.holdMs<60*d?'4h':'1d'
}
export const tradeNotes=trade=>[trade.openingMissing?'opening-missing':null,trade.gap?'gap':null,!trade.fundingKnown?'funding-unsynced':null].filter(Boolean)
