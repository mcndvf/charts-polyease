import {createChartShareDialog} from '../chart-share-dialog.mjs?v=trade-pnl-visual-20261209'
import {geometry} from './experience.mjs'
import {t as uiText,locale} from '../i18n/runtime.mjs'
import {userShareUrl} from '../share-link.mjs'
import {isLocale} from '../i18n/locales.mjs'
import {walletShareView} from './share-view.mjs'
export function walletShareURL(address,language=locale,period='month',curve='pnl',captured,profileCaptured){
 if(!/^0x[a-f0-9]{40}$/.test(address))throw Error('invalid_wallet')
 const lang=isLocale(language)?language:'en'
 const view=walletShareView(new URLSearchParams({period,curve}))
 const params=new URLSearchParams({period:view.period??'month',curve:view.curve??'pnl'})
 // Version the link with the already loaded public snapshot, not the visitor.
 const revision=[captured,profileCaptured].map(v=>Number.isFinite(Date.parse(v))?Math.floor(Date.parse(v)/1000):0)
 params.set('pv','2-'+revision.join('-'))
 return userShareUrl('/'+lang+'/wallet-research/'+address+'/?'+params,'wallet',lang)
}
const dialog=typeof document==='undefined'?null:document.getElementById('chart-share-dialog')
let show
if(dialog){
 // Use the same localized strings, dialog and controller as the workspace.
 const walker=document.createTreeWalker(dialog,NodeFilter.SHOW_TEXT)
 while(walker.nextNode()){const n=walker.currentNode,raw=n.nodeValue;if(raw.trim())n.nodeValue=raw.replace(raw.trim(),()=>uiText(raw.trim()))}
 for(const el of dialog.querySelectorAll('[title],[aria-label],[alt]'))for(const attr of ['title','aria-label','alt'])if(el.hasAttribute(attr))el.setAttribute(attr,uiText(el.getAttribute(attr)))
 show=createChartShareDialog({t:uiText,mobileWorkspace:()=>matchMedia('(max-width: 760px), (max-width: 900px) and (pointer: coarse), (max-height: 500px) and (pointer: coarse)').matches})
}
export function showWalletShare({address,periodKey,curveKey,period,curveLabel,series,pnl,roi,equity,captured,profileCaptured,t}){
 if(!show)return
 try{
  const g=geometry(series,1060,260,12)
  if(!g)throw Error('NO_CHART')
  const canvas=document.createElement('canvas');canvas.width=1200;canvas.height=630
  const c=canvas.getContext('2d'),theme=getComputedStyle(document.body),color=k=>theme.getPropertyValue('--'+k).trim()
  c.fillStyle=color('bg');c.fillRect(0,0,1200,630)
  c.fillStyle=color('panel');c.fillRect(0,0,1200,105);c.fillRect(0,561,1200,69)
  c.fillStyle=color('text');c.font='600 32px system-ui';c.fillText('CHATS · Hyperliquid '+t('wallet'),45,45,1110)
  c.fillStyle=color('muted');c.font='22px monospace';c.fillText(address,45,80)
  c.font='22px system-ui';c.fillText(period+' · '+t('officialPnl'),45,145);c.fillText(period+' · ROI',470,145);c.fillText(t('equity'),820,145)
  c.font='600 37px system-ui'
  c.fillStyle=color(pnl.startsWith('-')?'market-down':'market-up');c.fillText(pnl,45,191,410)
  c.fillStyle=color(roi.startsWith('-')?'market-down':'market-up');c.fillText(roi,470,191,320)
  c.fillStyle=color('text');c.fillText(equity,820,191,335)
  c.font='600 21px system-ui';c.fillText(period+' · '+curveLabel,45,236)
  c.save();c.translate(70,249)
  c.strokeStyle=color('line');c.lineWidth=1
  for(let i=0;i<=4;i++){const y=12+236*i/4;c.beginPath();c.moveTo(12,y);c.lineTo(1048,y);c.stroke()}
  c.strokeStyle=color(g.data.at(-1)[1]>=g.data[0][1]?'market-up':'market-down');c.lineWidth=4;c.beginPath();g.points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()
  c.restore();c.fillStyle=color('muted');c.font='20px system-ui'
  c.fillText(new Date(g.start).toISOString().slice(0,10),70,535);c.textAlign='right';c.fillText(new Date(g.end).toISOString().slice(0,10),1130,535);c.textAlign='left'
  c.font='15px system-ui';c.fillText(t('source')+' · '+(captured??'—'),45,583,1110)
  c.fillText(t('profileSource')+' · '+(profileCaptured??'—'),45,606,850);c.textAlign='right';c.fillText('chats.polyease.app',1155,606);c.textAlign='left'
  c.font='bold 16px system-ui';c.fillText(uiText('历史数据，不构成交易信号。'),45,626,1110)
  const url=walletShareURL(address,locale,periodKey,curveKey,captured,profileCaptured)
  show({canvas},null,'PolyEase-wallet-'+address.slice(0,10)+'.png','Hyperliquid '+t('wallet')+' '+address.slice(0,10)+'…'+address.slice(-6)+'\n'+period+' PnL '+pnl+' · ROI '+roi+'\n'+url,null,{url})
 }catch{const b=document.getElementById('share-image');if(b)b.title=uiText('生成分享图片失败，请重试。')}
}

export function showResearchPositionShare(snapshot){if(show&&snapshot)show.tradePnl(snapshot)}
