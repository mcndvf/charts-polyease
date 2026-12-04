import {chartShareFile} from '../chart-share.mjs'
const button=document.getElementById('share-image')
button?.addEventListener('click',()=>{
 const card=document.getElementById('share-card'),canvas=document.createElement('canvas')
 canvas.width=1200;canvas.height=630
 const c=canvas.getContext('2d'),theme=getComputedStyle(document.body),color=k=>theme.getPropertyValue('--'+k).trim();c.fillStyle=color('bg');c.fillRect(0,0,1200,630)
 c.fillStyle=color('blue');c.font='bold 28px system-ui';c.fillText('PolyEase Charts · 钱包研究',48,65)
 c.fillStyle=color('text');c.font='23px monospace';c.fillText(button.dataset.wallet,48,114)
 c.font='22px system-ui';c.fillText(card.querySelector('p').textContent,48,164)
 const lines=[...card.querySelectorAll('tr')].map(r=>[...r.cells].map(x=>x.textContent))
 lines.forEach((r,i)=>{c.font=i?'26px system-ui':'bold 24px system-ui';c.fillStyle=i?color('text'):color('muted');r.forEach((s,j)=>c.fillText(s,[48,360,850][j],220+i*58,440))})
 c.fillStyle=color('muted');c.font='21px system-ui';c.fillText(card.querySelector('p:last-child').textContent,48,545)
 c.fillText('Hyperliquid 官方数据 · 历史表现不代表未来收益 · chats.polyease.app',48,590,1100)
 const file=chartShareFile(canvas,'wallet-'+button.dataset.wallet.slice(0,10)+'.png')
 const url=URL.createObjectURL(file),a=document.createElement('a');a.href=url;a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
})
