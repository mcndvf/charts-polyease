// Observed receipt-order prices, one verified segment only.
// No interpolation of unobserved trades; generated levels are display only.
export const PRICE_CHART_VERSION='1.0.0';
export function priceCharts(payload,{mode='tick',box=1,reversal=3}={}){
 if(!['tick','range','renko','kagi','pnf'].includes(mode)||!Number.isFinite(box)||box<=0||!Number.isInteger(reversal)||reversal<1||reversal>20)throw Error('Invalid chart settings');
 const trades=payload.records.filter(r=>r.kind==='trade'),out=[];
 const push=x=>{if(out.length>=25000)throw Error('Output limit; increase box size');out.push(x)};
 if(!trades.length)return out;
 let anchor=trades[0].data.price,open=anchor,high=anchor,low=anchor,direction=0,leg=null;
 for(const [i,r] of trades.entries()){
  const price=r.data.price,meta={received:r.received,tradeTime:r.data.time,tradeId:r.data.tid,index:i};
  if(mode==='tick'){push({...meta,open:price,high:price,low:price,close:price});continue}
  if(mode==='range'){
   high=Math.max(high,price);low=Math.min(low,price);
   if(high-low>=box){push({...meta,open,high,low,close:price});open=high=low=price}
   continue;
  }
  if(mode==='renko'){
   const count=Math.floor(Math.abs(price-anchor)/box+1e-10),dir=Math.sign(price-anchor);
   if(count>25000-out.length)throw Error('Output limit; increase box size');
   for(let k=0;k<count;k++){const next=anchor+dir*box;if(next===anchor)throw Error('Box below numeric precision');push({...meta,open:anchor,high:Math.max(anchor,next),low:Math.min(anchor,next),close:next});anchor=next}
   continue;
  }
  const step=mode==='pnf'?box:0,level=step?anchor+Math.trunc((price-anchor)/step+Math.sign(price-anchor)*1e-10)*step:price;
  if(!leg){
   if(Math.abs(level-anchor)<box)continue;
   direction=Math.sign(level-anchor);leg={...meta,open:anchor,high:Math.max(anchor,level),low:Math.min(anchor,level),close:level,direction};continue;
  }
  if(direction*(level-leg.close)>0){leg={...leg,...meta,close:level,high:Math.max(leg.high,level),low:Math.min(leg.low,level)}}
  else if(direction*(leg.close-level)>=box*reversal){
   push(leg);const start=leg.close;direction=-direction;
   leg={...meta,open:start,close:level,high:Math.max(start,level),low:Math.min(start,level),direction};
  }
 }
 return out; // unfinished range/column/leg omitted
}
export function observedNextTrade(payload,{threshold,quantity=1,feeBps=0}={}){
 if(!Number.isFinite(threshold)||threshold<=0||!Number.isFinite(quantity)||quantity<=0||!Number.isFinite(feeBps)||feeBps<0||feeBps>1000)throw Error('Invalid replay settings');
 const trades=payload.records.filter(r=>r.kind==='trade'),fills=[];let holding=false,pending=null,entry=null,pnl=0;
 for(let i=0;i<trades.length;i++){
  const r=trades[i],price=r.data.price;
  if(pending==='buy'){entry=price;holding=true;fills.push({i,side:'buy',price,received:r.received,tradeId:r.data.tid})}
  if(pending==='sell'){holding=false;pnl+=quantity*(price-entry)-(price+entry)*quantity*feeBps/10000;fills.push({i,side:'sell',price,received:r.received,tradeId:r.data.tid});entry=null}
  pending=null;
  if(i){const prev=trades[i-1].data.price;if(!holding&&prev<threshold&&price>=threshold)pending='buy';if(holding&&prev>threshold&&price<=threshold)pending='sell'}
 }
 return {fills,realizedPnl:pnl,openQuantity:holding?quantity:0,pending,method:'next observed trade price proxy; no fill, liquidity, ordering completeness or executable return guarantee'};
}
