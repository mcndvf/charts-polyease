// Share the actual painted chart, including native overlay canvases and subplots.
// No reconstruction from OHLC, no upload, no credentials, no DOM screenshot service.
export const SHARE_URL='https://chats.polyease.app'
export function captureChart(m,{title,palette,brand,comparisons=[],documentRef=document}){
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
 const head=35+(items.length?y0+22:0),foot=38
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
 c.font='600 '+size+'px system-ui,sans-serif';const tw=c.measureText(domain).width,mark=20,gap=7,x=Math.max(8,w-12-tw-mark-gap),y=head+h+foot/2
 if(brand?.complete&&brand.naturalWidth)c.drawImage(brand,x,y-mark/2,mark,mark)
 else {c.fillStyle='#1652f0';c.fillRect(x,y-mark/2,mark,mark);c.strokeStyle='#fff';c.lineWidth=1.7;c.beginPath();c.moveTo(x+4,y+5);c.lineTo(x+8,y);c.lineTo(x+11,y+2);c.lineTo(x+16,y-5);c.stroke()}
 c.fillStyle=palette.text;c.fillText(domain,x+mark+gap,y)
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
