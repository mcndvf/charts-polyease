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
 return {title,context,headline,fields,address,captured,disclaimer,url,text,shareable:s.roe!==null||options.amount===true}
}
export function renderTradePnlCard(card,palette,documentRef=document){
 const canvas=documentRef.createElement('canvas');canvas.width=1200;canvas.height=630
 const c=canvas.getContext('2d');if(!c)throw Error('NO_CANVAS')
 const {bg,panel,text,muted,line,up,down}=palette
 const ink=s=>s>0?up:s<0?down:text
 const draw=(v,x,y,size,color,w=1090,bold=false)=>{c.font=(bold?'650 ':'500 ')+size+'px system-ui,sans-serif';c.fillStyle=color;c.fillText(v,x,y,w)}
 c.fillStyle=bg;c.fillRect(0,0,1200,630);c.fillStyle=panel;c.fillRect(0,0,1200,122);c.fillRect(0,514,1200,116)
 draw(card.title,52,55,40,text,1090,true);draw(card.context,52,100,26,muted)
 draw(card.headline.label,52,169,28,muted)
 draw(card.headline.value,52,260,80,ink(card.headline.sign),1090,true)
 c.fillStyle=line;c.fillRect(52,290,1096,2)
 const width=1096/3
 card.fields.forEach((f,i)=>{const x=52+(i%3)*width,y=325+Math.floor(i/3)*92;draw(f.label,x,y,23,muted,width-16);draw(f.value,x,y+38,31,ink(f.sign),width-16,true)})
 if(card.captured)draw(card.captured,52,547,22,muted)
 if(card.address)draw(card.address,52,576,22,text,1090)
 draw(card.disclaimer,52,611,19,muted,780)
 c.textAlign='right';draw('chats.polyease.app',1148,611,21,text,300,true)
 return canvas
}
