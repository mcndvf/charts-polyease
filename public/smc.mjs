// OHLCV price-action conventions. Events are emitted on the confirming candle.
export function calculateSmc(rows, [swing=3, lookback=80, tolerance=10]=[]) {
 const out=[], zones=[], highs=[], lows=[]; let trend=0, lastHigh, lastLow;
 const addZone=(kind,direction,upper,lower,index)=>{zones.push({kind,direction,upper,lower,start:index,active:true});if(zones.length>48)zones.shift()};
 for(let i=0;i<rows.length;i++){
  const r=rows[i],prev=rows[i-1],event={zones:[]};
  if(i>=2){
   if(r.low>rows[i-2].high)addZone('FVG',1,r.low,rows[i-2].high,i);
   if(r.high<rows[i-2].low)addZone('FVG',-1,rows[i-2].low,r.high,i);
  }
  // A pivot at k is first available after swing candles to its right have closed.
  const k=i-swing;
  if(k>=swing){
   const window=rows.slice(k-swing,i+1),p=rows[k];
   if(window.every((v,j)=>j===swing||v.high<p.high)){
    const prior=highs.at(-1),eps=p.high*tolerance/10000;
    if(prior&&k-prior.index<=lookback&&Math.abs(prior.price-p.high)<=eps)event.equalHigh=p.high;
    highs.push({price:p.high,index:k});lastHigh=p.high;
   }
   if(window.every((v,j)=>j===swing||v.low>p.low)){
    const prior=lows.at(-1),eps=p.low*tolerance/10000;
    if(prior&&k-prior.index<=lookback&&Math.abs(prior.price-p.low)<=eps)event.equalLow=p.low;
    lows.push({price:p.low,index:k});lastLow=p.low;
   }
  }
  while(highs.length&&highs[0].index<i-lookback)highs.shift();
  while(lows.length&&lows[0].index<i-lookback)lows.shift();
  if(prev&&Number.isFinite(lastHigh)&&prev.close<=lastHigh&&r.close>lastHigh){
   event.structure=trend<0?'CHoCH':'BOS';event.direction=1;event.level=lastHigh;trend=1;lastHigh=undefined;
   const j=rows.slice(Math.max(0,i-lookback),i).findLastIndex(v=>v.close<v.open);
   if(j>=0){const b=rows[Math.max(0,i-lookback)+j];addZone('OB',1,b.high,b.low,i)}
  }else if(prev&&Number.isFinite(lastLow)&&prev.close>=lastLow&&r.close<lastLow){
   event.structure=trend>0?'CHoCH':'BOS';event.direction=-1;event.level=lastLow;trend=-1;lastLow=undefined;
   const j=rows.slice(Math.max(0,i-lookback),i).findLastIndex(v=>v.close>v.open);
   if(j>=0){const b=rows[Math.max(0,i-lookback)+j];addZone('OB',-1,b.high,b.low,i)}
  }
  const hi=highs.at(-1),lo=lows.at(-1);
  if(hi&&i>hi.index&&r.high>hi.price&&r.close<hi.price)event.sweep=-1;
  else if(lo&&i>lo.index&&r.low<lo.price&&r.close>lo.price)event.sweep=1;
  for(const z of zones){if(z.active&&i>z.start&&(z.direction>0?r.close<z.lower:r.close>z.upper)){z.active=false;z.end=i}if(i-z.start<=lookback)event.zones.push({...z})}
  out.push(event);
 }
 return out;
}

export function drawSmc({ctx,kLineDataList,indicator,visibleRange,bounding,xAxis,yAxis}){
 const from=Math.max(0,Math.floor(visibleRange.from)),to=Math.min(kLineDataList.length,Math.ceil(visibleRange.to));
 const data=indicator.result??[];if(!data.length)return true;
 const zones=data[Math.min(to,data.length)-1]?.zones??[];
 ctx.save();ctx.beginPath();ctx.rect(0,0,bounding.width,bounding.height);ctx.clip();ctx.font='11px sans-serif';ctx.lineWidth=1;
 for(const z of zones){if(z.end!==undefined&&z.end<from)continue;const x=xAxis.convertToPixel(Math.max(from,z.start)),end=xAxis.convertToPixel(Math.min(to-1,z.end??to-1));const a=yAxis.convertToPixel(z.upper),b=yAxis.convertToPixel(z.lower);if(![x,end,a,b].every(Number.isFinite))continue;const color=z.direction>0?'#17a991':'#db765e';ctx.fillStyle=color+(z.active?'30':'13');ctx.fillRect(x,Math.min(a,b),Math.max(1,end-x),Math.abs(b-a));ctx.strokeStyle=color;ctx.setLineDash(z.active?[]:[4,3]);ctx.strokeRect(x,Math.min(a,b),Math.max(1,end-x),Math.abs(b-a));ctx.setLineDash([]);ctx.fillStyle=color;ctx.fillText(z.kind+(z.active?'':' ×'),x+3,Math.min(a,b)-3)}
 let labels=0;for(let i=from;i<to&&labels<80;i++){const e=data[i];if(!e)continue;const x=xAxis.convertToPixel(i);for(const [label,price,color] of [[e.structure,e.level,e.direction>0?'#17a991':'#db765e'],[e.equalHigh?'EQH':null,e.equalHigh,'#aa83f4'],[e.equalLow?'EQL':null,e.equalLow,'#aa83f4'],[e.sweep?'SWEEP':null,e.sweep<0?kLineDataList[i].high:kLineDataList[i].low,'#e3aa42']]){if(!label||!Number.isFinite(price))continue;const y=yAxis.convertToPixel(price);if(!Number.isFinite(y))continue;ctx.fillStyle=color;ctx.fillText(label,x+3,y-5);labels++}}
 ctx.restore();return true;
}
