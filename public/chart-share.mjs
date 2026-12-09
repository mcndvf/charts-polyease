// Share the actual painted chart, including native overlay canvases and subplots.
// No reconstruction from OHLC, no upload, no credentials, no DOM screenshot service.
import {buildDeepLink} from './deeplink.mjs'
export const SHARE_URL='https://chats.polyease.app'
export function shareMarketUrl(coin,period){return SHARE_URL+buildDeepLink({coin,period})}
// Direction, exact UTC time and execution price of one selected public fill.
const FILL_DIRECTIONS={'Open Long':'开多','Close Long':'平多','Open Short':'开空','Close Short':'平空','Long > Short':'多转空','Short > Long':'空转多'}
export function fillShareDetail(fill,{t=s=>s,quote='USD'}={}){
 if(!Number.isFinite(fill?.time)||!Number.isFinite(fill.price)||fill.price<=0||!['A','B'].includes(fill.side))throw Error('invalid_fill')
 const direction=FILL_DIRECTIONS[fill.dir]??(fill.side==='B'?'买入':'卖出')
 const time=new Date(fill.time).toISOString().replace('T',' ').slice(0,19)+' UTC'
 return t(direction)+' · '+time+' · '+t('成交价')+' '+fill.price.toLocaleString('en-US',{maximumFractionDigits:8})+' '+quote
}
export function captureChart(m,{title,palette,brand,disclaimer='Historical data. Not a trading signal.',detail=null,comparisons=[],documentRef=document}){
 const body=m.canvas.parentElement,rect=body.getBoundingClientRect()
 const w=Math.round(rect.width),h=Math.round(rect.height)
 if(!w||!h||!m.chart.getDataList().length)throw Error('NO_CHART')
 // Preserve the visible range and aspect; use the native pixel density with a
 // bounded output size so encoding can finish within mobile user activation.
 const scale=Math.min(3,Math.max(1,devicePixelRatio||1,1200/w),2400/Math.max(w,h+100))
 const out=documentRef.createElement('canvas'),measure=out.getContext('2d')
 measure.font='600 11px system-ui,sans-serif'
 const items=[];let x0=10,y0=0
 for(const item of comparisons){const text=String(item.label),width=Math.min(w-20,measure.measureText(text).width+25);if(x0+width>w-8&&x0>10){x0=10;y0+=18}items.push({...item,x:x0,y:y0,width});x0+=width}
 const head=35+(items.length?y0+22:0),foot=detail?78:56
 out.width=Math.round(w*scale);out.height=Math.round((h+head+foot)*scale)
 const c=out.getContext('2d');if(!c)throw Error('NO_CANVAS')
 c.scale(scale,scale);c.fillStyle=palette.bg;c.fillRect(0,0,w,h+head+foot)
 c.save();c.translate(0,head);c.beginPath();c.rect(0,0,w,h);c.clip()
 // KLineChart and ObservedView both use stacked, positioned canvases.
 // DOM order is the native main/overlay painting order. Ignore UI controls.
 for(const layer of m.canvas.querySelectorAll('canvas')){
  const r=layer.getBoundingClientRect(),style=getComputedStyle(layer)
  if(!layer.width||!layer.height||!r.width||!r.height||style.visibility==='hidden'||style.display==='none')continue
  c.drawImage(layer,r.left-rect.left,r.top-rect.top,r.width,r.height)
 }
 // Independent comparison price axes are DOM text, not chart canvases.
 for(const rail of m.axisRails?.querySelectorAll('.independent-axis')??[]){
  const r=rail.getBoundingClientRect();if(!r.width||!r.height)continue
  c.fillStyle=palette.bg;c.fillRect(r.left-rect.left,r.top-rect.top,r.width,r.height)
  c.strokeStyle=palette.border;c.beginPath();c.moveTo(r.left-rect.left,r.top-rect.top);c.lineTo(r.left-rect.left,r.bottom-rect.top);c.stroke()
  c.fillStyle=getComputedStyle(rail).color;c.textBaseline='middle'
  for(const label of rail.querySelectorAll('b,span')){
   const a=label.getBoundingClientRect();c.font=(label.tagName==='B'?'600 ':'')+'10px system-ui,sans-serif'
   c.fillText(label.textContent,a.left-rect.left,a.top-rect.top+a.height/2,Math.max(1,r.width-5))
  }
 }
 c.restore()
 c.fillStyle=palette.panel;c.fillRect(0,0,w,head);c.fillRect(0,h+head,w,foot)
 c.strokeStyle=palette.border;c.beginPath();c.moveTo(0,head-.5);c.lineTo(w,head-.5);c.moveTo(0,h+head+.5);c.lineTo(w,h+head+.5);c.stroke()
 c.textBaseline='middle';c.fillStyle=palette.text;c.font='600 12px system-ui,sans-serif'
 // Keep the complete market/period label legible even on small phones.
 let label=title
 while(label.length>1&&c.measureText(label).width>w-20)label=label.slice(0,-1)
 c.fillText(label===title?label:label.slice(0,-1)+'…',10,17.5,w-20)
 for(const item of items){c.fillStyle=item.color;c.fillRect(item.x,35+item.y+5,12,3);c.fillStyle=palette.text;c.font='600 11px system-ui,sans-serif';c.fillText(item.label,item.x+17,35+item.y+7,Math.max(1,item.width-22))}
 const domain='chats.polyease.app',size=14
 c.font='600 '+size+'px system-ui,sans-serif';const tw=c.measureText(domain).width,mark=20,gap=7,x=Math.max(8,w-12-tw-mark-gap),y=head+h+17
 if(brand?.complete&&brand.naturalWidth)c.drawImage(brand,x,y-mark/2,mark,mark)
 else {c.fillStyle='#1652f0';c.fillRect(x,y-mark/2,mark,mark);c.strokeStyle='#fff';c.lineWidth=1.7;c.beginPath();c.moveTo(x+4,y+5);c.lineTo(x+8,y);c.lineTo(x+11,y+2);c.lineTo(x+16,y-5);c.stroke()}
 c.fillStyle=palette.text;c.fillText(domain,x+mark+gap,y)
 // A selected public fill keeps its exact direction, UTC time and price on the image itself.
 if(detail){c.font='600 12px system-ui,sans-serif';c.fillText(detail,10,head+h+42,w-20)}
 c.font='500 12px system-ui,sans-serif';c.fillText(disclaimer,10,head+h+(detail?64:42),w-20)
 return {canvas:out,plot:{x:0,y:head,width:w,height:h},scale}
}
export function chartShareFile(canvas,filename){
 // Synchronous encoding intentionally keeps the original click activation,
 // unlike a toBlob/await/render pipeline on mobile Safari.
 const url=canvas.toDataURL('image/png'),base64=url.split(',')[1]
 if(!base64)throw Error('EMPTY_IMAGE')
 const bytes=Uint8Array.from(atob(base64),x=>x.charCodeAt(0))
 return new File([bytes],filename,{type:'image/png'})
}
export function sharePayload(file,text){return {files:[file],text}}
export function supportsFileShare(nav,file){
 try{return typeof nav.share==='function'&&typeof nav.canShare==='function'&&nav.canShare({files:[file]})}catch{return false}
}
export function xIntent(text){return 'https://x.com/intent/tweet?'+new URLSearchParams({text})}

// Freeze the private DOM overlay geometry and values at the same instant as
// the public chart. Never copy account names, addresses, titles or controls.
export function snapshotShareOverlays(m,{coin,quote='USD',includeMarkers=true,includePosition=true,formatAmount=String}={}){
 const rect=m.canvas.parentElement.getBoundingClientRect()
 const bounds=m.walletMarkers?.getBoundingClientRect()
 const markers=[]
 if(includeMarkers&&m.walletMarkers?.isConnected&&m.walletMarkers.dataset.shareCoin===coin&&bounds?.width>0&&bounds.height>0){
  for(const el of m.walletMarkers.querySelectorAll('.wallet-fill-marker')){
   const r=el.getBoundingClientRect(),style=getComputedStyle(el)
   if(!r.width||!r.height||style.visibility==='hidden'||style.display==='none')continue
   const x=r.left+r.width/2-rect.left,y=r.top+r.height/2-rect.top
   if(x<bounds.left-rect.left||x>bounds.right-rect.left||y<bounds.top-rect.top||y>bounds.bottom-rect.top)continue
   const value=Number(el.dataset.shareValue)
   markers.push({selected:el.hasAttribute?.('data-selected-fill')===true,x,y,width:r.width,height:r.height,text:el.textContent,side:el.dataset.side,color:style.backgroundColor,ink:style.color,amount:Number.isFinite(value)&&value>=0?value:null})
  }
 }
 const badge=m.positionBadge
 const position=includePosition&&badge?.isConnected&&badge.dataset.shareCoin===coin&&getComputedStyle(badge).visibility!=='hidden'?{
  notional:badge.querySelector('.pt-value')?.textContent||'',
  pnl:badge.querySelector('.pt-pnl b')?.textContent||''
 }:null
 return {markers,position,quote,formatAmount}
}
// Compose a new image from the immutable chart snapshot. Neither option changes
// the live chart or performs a new account or market request.
export function renderShareOptions(base,overlays,{markers=false,amounts=false,palette,labels,documentRef=document}={}){
 const {canvas,plot,scale}=base
 const fills=overlays.markers
 const money=n=>overlays.formatAmount(n,overlays.quote)
 const rows=[]
 if(amounts){
  for(const side of ['B','A']){
   const group=fills.filter(f=>f.side===side&&f.amount!==null)
   if(group.length)rows.push((side==='B'?labels.buy:labels.sell)+' · '+labels.tradeValue+' '+money(group.reduce((n,f)=>n+f.amount,0)))
  }
  if(overlays.position?.notional)rows.push(labels.notional+' '+overlays.position.notional)
  if(overlays.position?.pnl&&overlays.position.pnl!=='—')rows.push(labels.pnl+' '+overlays.position.pnl)
 }
 if(!markers&&!rows.length)return canvas
 const band=rows.length?12+rows.length*19:0
 const out=documentRef.createElement('canvas')
 out.width=canvas.width;out.height=canvas.height+Math.round(band*scale)
 const c=out.getContext('2d'),split=Math.round((plot.y+plot.height)*scale)
 c.drawImage(canvas,0,0,canvas.width,split,0,0,canvas.width,split)
 c.drawImage(canvas,0,split,canvas.width,canvas.height-split,0,split+Math.round(band*scale),canvas.width,canvas.height-split)
 c.scale(scale,scale)
 if(markers){
  c.save();c.beginPath();c.rect(plot.x,plot.y,plot.width,plot.height);c.clip()
  for(const f of fills){
   const x=f.x,y=f.y+plot.y,r=f.height/2,w=Math.max(f.width,f.height)
   c.beginPath();c.roundRect(x-w/2,y-r,w,2*r,r)
   c.fillStyle=f.color;c.fill();c.strokeStyle=palette.bg;c.lineWidth=1;c.stroke()
   c.font='700 11px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=f.ink;c.fillText(f.text,x,y,w-4)
  }
  if(amounts){
   // Preserve every marker. Place amounts in free space, and always retain the
   // side totals in the summary even when a dense cluster has no label room.
   const occupied=fills.map(f=>({x:f.x-f.width/2,y:f.y+plot.y-f.height/2,w:f.width,h:f.height}))
   const intersects=(a,b)=>a.x<b.x+b.w+2&&a.x+a.w+2>b.x&&a.y<b.y+b.h+2&&a.y+a.h+2>b.y
   for(const f of fills){
    if(f.amount===null)continue
    const text=money(f.amount),x=f.x,y=f.y+plot.y,h=17
    c.font='600 10px system-ui,sans-serif';const w=Math.min(plot.width-4,c.measureText(text).width+10)
    const candidates=[[x+f.width/2+3,y-h/2],[x-f.width/2-w-3,y-h/2],[x-w/2,y+f.height/2+3],[x-w/2,y-f.height/2-h-3]]
    const box=candidates.map(([x,y])=>({x,y,w,h})).find(b=>b.x>=plot.x+2&&b.x+b.w<=plot.width-2&&b.y>=plot.y+2&&b.y+b.h<=plot.y+plot.height-2&&!occupied.some(a=>intersects(a,b)))
    if(!box)continue
    occupied.push(box);c.fillStyle=palette.panel;c.beginPath();c.roundRect(box.x,box.y,w,h,4);c.fill();c.strokeStyle=f.color;c.stroke();c.textAlign='center';c.fillStyle=palette.text;c.fillText(text,box.x+w/2,box.y+h/2,w-6)
   }
  }
  c.restore()
 }
 if(rows.length){
  const y=plot.y+plot.height;c.fillStyle=palette.panel;c.fillRect(0,y,plot.width,band)
  c.strokeStyle=palette.border;c.beginPath();c.moveTo(0,y+.5);c.lineTo(plot.width,y+.5);c.stroke()
  c.font='600 11px system-ui,sans-serif';c.textBaseline='middle';c.textAlign='left';c.fillStyle=palette.text
  rows.forEach((text,i)=>c.fillText(text,10,y+15+i*19,Math.max(1,plot.width-20)))
 }
 return out
}
