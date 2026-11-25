import {loadArchive} from '../archive/engine.mjs';
// Observed snapshots only; no interpolation or inferred resting orders.
export async function observedHeatmap(bundle){
 const {hash,payload}=await loadArchive(bundle);
 const frames=payload.records.filter(r=>r.kind==='book').map(r=>({received:r.received,time:r.data.time,bids:r.data.bids,asks:r.data.asks}));
 const min=frames.reduce((v,f)=>Math.min(v,...f.bids.map(x=>x.price),...f.asks.map(x=>x.price)),Infinity);
 const max=frames.reduce((v,f)=>Math.max(v,...f.bids.map(x=>x.price),...f.asks.map(x=>x.price)),-Infinity);
 return {hash,coin:payload.coin,start:payload.start_ms,end:payload.end_ms,frames,priceMin:Number.isFinite(min)?min:null,priceMax:Number.isFinite(max)?max:null,coverage:'observed snapshots only'};
}
export function paintHeatmap(canvas,model){
 const w=Math.max(1,canvas.clientWidth),h=280,dpr=globalThis.devicePixelRatio||1;
 canvas.width=w*dpr;canvas.height=h*dpr;const ctx=canvas.getContext('2d');ctx.scale(dpr,dpr);
 if(!model.frames.length){ctx.fillStyle='#888';ctx.fillText('No observed order-book snapshots',10,20);return}
 const span=model.priceMax-model.priceMin||1,duration=model.end-model.start||1;
 let maxSize=0;for(const f of model.frames)for(const l of [...f.bids,...f.asks])maxSize=Math.max(maxSize,l.size);
 for(const f of model.frames){
  const x=10+(f.received-model.start)/duration*(w-20);
  for(const [side,levels] of [['bid',f.bids],['ask',f.asks]])for(const l of levels){
   const y=10+(model.priceMax-l.price)/span*(h-30),alpha=Math.max(.12,Math.log1p(l.size)/Math.log1p(maxSize||1));
   ctx.fillStyle=side==='bid'?'rgba(22,156,131,'+alpha+')':'rgba(215,76,92,'+alpha+')';ctx.fillRect(x,y,2,2);
  }
 }
 ctx.fillStyle='#888';ctx.font='11px system-ui';ctx.fillText(String(model.priceMax),10,10);ctx.fillText(String(model.priceMin),10,h-12);
}
