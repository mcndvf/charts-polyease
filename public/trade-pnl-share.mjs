// Project the already-displayed exchange values. Never fetch, reconstruct an
// unknown entry/ROE, or put a private account identifier into the public URL.
import {fillNet} from './fill-display.mjs'
import {positionOverviewMetrics} from './hl-account.mjs'
import {shareMarketUrl} from './chart-share.mjs'
const positive=x=>Number.isFinite(x)&&x>0?x:null
const time=x=>Number.isFinite(x)&&Number.isFinite(new Date(x).getTime())?x:null
const addr=x=>typeof x==='string'&&/^0x[0-9a-f]{40}$/i.test(x)?x:null
const coin=x=>typeof x==='string'&&x.length>0&&x.length<=100?x:null
export function positionPnlSnapshot(p,{address=p?.account,research=false,capturedAt}={}){
 if(!coin(p?.coin)||!['long','short'].includes(p.side)||!Number.isFinite(p.unrealizedPnl))return null
 const m=positionOverviewMetrics(p)
 if(!m.size||!m.entry||!m.mark)return null
 return Object.freeze({kind:'position',coin:p.coin,side:p.side,pnl:p.unrealizedPnl,roe:m.roe,entry:m.entry,mark:m.mark,leverage:positive(p.leverage?.value),size:m.size,address:addr(address),research,capturedAt:time(capturedAt)})
}
export function researchPnlSnapshot(p,{address,capturedAt}={}){
 if(!coin(p?.coin)||!Number.isFinite(p.pnl)||!Number.isFinite(p.size)||!p.size||!positive(p.entry))return null
 // Public snapshots lack exchange ROE; mark uses the existing notional per unit.
 return Object.freeze({kind:'position',coin:p.coin,side:p.size>0?'long':'short',pnl:p.pnl,roe:null,entry:p.entry,mark:positive(p.notional)?p.notional/Math.abs(p.size):null,leverage:positive(p.leverage),size:Math.abs(p.size),address:addr(address),research:true,capturedAt:time(capturedAt)})
}
export function fillPnlSnapshot(f,{research=false}={}){
 const dir={'Close Long':'平多','Close Short':'平空','Long > Short':'多转空','Short > Long':'空转多','Sell':'卖'}[f?.dir]
 const pnl=f&&fillNet(f)
 if(!dir||!coin(f.coin)||!Number.isFinite(pnl)||!positive(f.price)||!positive(f.size)||time(f.time)===null)return null
 // Reversals and grouped fills retain the exact displayed execution direction,
 // weighted fill price and net PnL; they are not a reconstructed full trade.
 return Object.freeze({kind:'fill',coin:f.coin,direction:dir,pnl,roe:null,entry:null,mark:null,price:f.price,leverage:null,size:f.size,fillCount:positive(f.fillCount)??1,address:addr(f.account),research,capturedAt:f.time})
}
export function spotPnlSnapshot({coin:market,size,entryNtl,price,address,capturedAt,research=false,marketLabel}={}){
 if(!coin(market)||!positive(size)||!positive(entryNtl)||!positive(price))return null
 const pnl=price*size-entryNtl,roe=pnl/entryNtl*100
 if(!Number.isFinite(pnl)||!Number.isFinite(roe))return null
 return Object.freeze({kind:'spot',coin:market,marketLabel,side:null,pnl,roe,entry:entryNtl/size,mark:price,leverage:null,size,address:addr(address),research,capturedAt:time(capturedAt)})
}
export function tradePnlCard(s,options={},t=x=>x,locale='en'){
 const format=(v,signed=false)=>new Intl.NumberFormat(locale,{maximumSignificantDigits:15,...(signed?{signDisplay:'exceptZero'}:{})}).format(v)
 const value=(v,signed=false)=>Number.isFinite(v)?format(v,signed):'—'
 const isFill=s.kind==='fill',isSpot=s.kind==='spot'
 const context=['Hyperliquid',s.research?t('钱包研究'):null,t(isFill?'成交记录':isSpot?'现货':'当前持仓'),isFill?t(s.direction):s.side?t(s.side==='long'?'多':'空'):null,s.leverage?value(s.leverage)+'×':null].filter(Boolean).join(' · ')
 const pnlLabel=t(isFill?'成交净盈亏':'未实现盈亏')
 const pct=new Intl.NumberFormat(locale,{minimumFractionDigits:1,maximumFractionDigits:1,signDisplay:'exceptZero'});const headline=s.roe!==null?{label:isSpot?t('收益率'):'ROE',value:pct.format(s.roe)+'%',sign:Math.sign(s.roe)}:{label:pnlLabel,value:options.amount===true?value(s.pnl,true)+' USDC':'—',sign:options.amount===true?Math.sign(s.pnl):0}
 const fields=[]
 if(s.roe!==null&&options.amount===true)fields.push({label:pnlLabel,value:value(s.pnl,true)+' USDC',sign:Math.sign(s.pnl)})
 if(s.entry!==null)fields.push({label:t('开仓均价'),value:value(s.entry)})
 if(s.mark!==null)fields.push({label:t(isSpot?'中间价':'标记价格'),value:value(s.mark)})
 if(isFill){fields.push({label:t('成交价'),value:value(s.price)});fields.push({label:t('成交笔数'),value:value(s.fillCount)})}
 if(options.size===true&&s.size!==null)fields.push({label:t(isFill?'数量':'持仓数量'),value:value(s.size)})
 const address=options.address===true?s.address:null
 const captured=s.capturedAt===null?null:t(isFill?'成交时间':'数据快照')+' · '+new Date(s.capturedAt).toISOString().replace('T',' ').slice(0,19)+' UTC'
 const disclaimer=t('历史数据，不构成交易信号。')
 // Generic public market URL: never include an opted-out wallet or trade ID.
 let url='https://chats.polyease.app/'
 try{const u=new URL(shareMarketUrl(s.coin,'1h'));u.searchParams.set('app-lang',locale);url=u.href}catch{}
 const title='CHATS · '+(s.marketLabel||s.coin)
 const text=[title,context,headline.label+' '+headline.value,...fields.map(f=>f.label+' '+f.value),captured,address,disclaimer,url].filter(Boolean).join('\n')
 return {title,market:s.marketLabel||s.coin,context,headline,fields,address,captured,disclaimer,url,text,shareable:s.roe!==null||options.amount===true}
}
// Social cards intentionally have a fixed dark poster palette in either UI
// theme. Decorations describe the card's PnL sign, never a price forecast.
export const TRADE_PNL_DEFAULT_VARIANT='B'
export function renderTradePnlCard(card,_palette,documentRef=document,variant=TRADE_PNL_DEFAULT_VARIANT){
 const canvas=documentRef.createElement('canvas');canvas.width=1200;canvas.height=630
 const c=canvas.getContext('2d');if(!c)throw Error('NO_CANVAS')
 c.textAlign='left';c.textBaseline='alphabetic';c.direction='ltr'
 const sign=card.headline.sign
 const accent=sign>0?'#50e9b2':sign<0?'#ff8798':'#c9d8e7'
 const glow=sign>0?'#14795d':sign<0?'#743342':'#3d5267'
 const deep=sign>0?'#0b302a':sign<0?'#331b29':'#202e40'
 const text='#f2f7fb',muted='#b4c5d1',line='#344650'
 const rgba=(hex,a)=>hex+Math.round(a*255).toString(16).padStart(2,'0')
 const ink=s=>s>0?'#50e9b2':s<0?'#ff8798':text
 const draw=(v,x,y,size,color,w=1090,bold=false)=>{
  // Reduce font size instead of stretching/clipping the true numeric value.
  const font=n=>(bold?'700 ':'500 ')+n+'px system-ui,sans-serif'
  c.font=font(size);const width=c.measureText(v).width
  if(width>w){let n=Math.max(1,Math.floor(size*w/width));c.font=font(n);while(n>1&&c.measureText(v).width>w)c.font=font(--n)}
  c.fillStyle=color;c.fillText(v,x,y,w)
 }
 const gradient=c.createLinearGradient(0,0,1200,630)
 gradient.addColorStop(0,'#07131e');gradient.addColorStop(.52,'#091820');gradient.addColorStop(1,deep)
 c.fillStyle=gradient;c.fillRect(0,0,1200,630)
 const light=c.createRadialGradient(1015,208,10,1015,208,470)
 light.addColorStop(0,rgba(glow,.72));light.addColorStop(1,rgba(glow,0));c.fillStyle=light;c.fillRect(0,0,1200,630)
 // Test A: PnL-sign arrow. Test B: asset medallion with abstract orbital lines.
 // These geometric ornaments contain no time axis, market samples or curve.
 c.save();c.beginPath();c.rect(824,12,365,333);c.clip()
 if(variant==='A'){
  for(let i=0;i<10;i++){c.beginPath();c.ellipse(1000,175,90+i*21,70+i*19,-.6,0,Math.PI*2);c.strokeStyle=rgba(accent,.1);c.lineWidth=1.5;c.stroke()}
  c.translate(1010,177);c.rotate(sign>0?-Math.PI/4:sign<0?Math.PI/4:0)
  c.beginPath()
  if(sign===0){c.roundRect(-94,-15,188,30,15)}
  else{c.moveTo(-115,-25);c.lineTo(30,-25);c.lineTo(30,-65);c.lineTo(115,0);c.lineTo(30,65);c.lineTo(30,25);c.lineTo(-115,25);c.closePath()}
  const a=c.createLinearGradient(-115,65,115,-65);a.addColorStop(0,rgba(accent,.12));a.addColorStop(1,rgba(accent,.7));c.fillStyle=a;c.fill()
  c.strokeStyle=rgba(accent,.85);c.lineWidth=2;c.stroke()
 }else{
  for(let i=0;i<12;i++){
   c.beginPath();c.ellipse(1020,176,82+i*23,68+i*18,-.34,0,Math.PI*2)
   c.strokeStyle=rgba(accent,.18-i*.009);c.lineWidth=1.4;c.stroke()
  }
  c.beginPath();c.ellipse(1020,176,143,49,-.43,0,Math.PI*2);c.strokeStyle=rgba(accent,.75);c.lineWidth=2;c.stroke()
  const market=String(card.market||card.title.replace(/^CHATS · /,''))
  const isBtc=/^BTC(?:\/USDC)?$/.test(market)
  const emblem=isBtc?'₿':market.split(':').at(-1).split('/')[0]
  const medal=c.createLinearGradient(949,100,1090,252)
  medal.addColorStop(0,isBtc?'#ffe4a0':'#345568');medal.addColorStop(.44,isBtc?'#d48a20':deep);medal.addColorStop(1,isBtc?'#794309':'#0b1c28')
  c.beginPath();c.arc(1020,176,77,0,Math.PI*2);c.fillStyle=medal;c.fill();c.strokeStyle=isBtc?'#ffe1a1':rgba(accent,.9);c.lineWidth=3;c.stroke()
  c.beginPath();c.arc(1020,176,68,0,Math.PI*2);c.strokeStyle=isBtc?'#f3bd60':rgba(accent,.35);c.lineWidth=1.5;c.stroke()
  c.textAlign='center';c.textBaseline='middle';draw(emblem,1020,179,isBtc?87:32,text,122,true);c.textAlign='left';c.textBaseline='alphabetic'
 }
 c.restore()
 // Keep all decoration away from the exact financial data.
 const lower=c.createLinearGradient(0,350,1200,630);lower.addColorStop(0,'#091820');lower.addColorStop(1,deep);c.fillStyle=lower;c.fillRect(0,350,1200,280)
 c.fillStyle=rgba(accent,.45);c.fillRect(48,349,1104,2)
 c.fillStyle=line;c.fillRect(48,521,1104,1)
 c.strokeStyle=rgba(accent,.44);c.lineWidth=2;c.strokeRect(1,1,1198,628)
 // The actual CHATS mark is the blue square and white line from /icon.svg.
 c.fillStyle='#1652f0';c.beginPath();c.roundRect(48,30,36,36,9);c.fill()
 c.save();c.translate(48,30);c.scale(36/28,36/28);c.beginPath();c.moveTo(7,19.5);c.lineTo(12,13);c.lineTo(15.5,16.5);c.lineTo(21,9);c.strokeStyle='#fff';c.lineWidth=2.4;c.lineCap='round';c.lineJoin='round';c.stroke();c.restore()
 draw('CHATS',98,57,31,text,330,true)
 draw(card.market||card.title.replace(/^CHATS · /,''),48,127,52,text,748,true)
 draw(card.context,48,165,26,muted,748)
 draw(card.headline.label,48,218,28,muted,760)
 draw(card.headline.value,48,321,card.headline.value.endsWith('%')?140:112,accent,758,true)
 const columns=Math.min(3,Math.max(1,card.fields.length)),width=1104/columns
 const firstY=card.fields.length<=3?407:384
 card.fields.forEach((f,i)=>{
  const x=48+(i%columns)*width,y=firstY+Math.floor(i/columns)*78
  if(i%columns){c.fillStyle=line;c.fillRect(x-14,y-19,1,62)}
  draw(f.label,x,y,24,muted,width-28)
  draw(f.value,x,y+36,35,ink(f.sign),width-28,true)
 })
 if(card.captured)draw(card.captured,48,549,22,muted)
 if(card.address)draw(card.address,48,575,22,text,1104)
 draw(card.disclaimer,48,608,21,muted,710)
 c.textAlign='right';draw('chats.polyease.app',1152,608,27,text,365,true)
 return canvas
}
