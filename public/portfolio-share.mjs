// Only this projection reaches the image, caption and X intent. Private account
// names are deliberately absent, including when sharing a named subaccount.
import {userShareUrl} from './share-link.mjs'
import {SHARE_URL} from './chart-share.mjs'
import {portfolioPanelCopy} from './portfolio-panel-locale.mjs'

const numeric=value=>Number.isFinite(value)?value:null
const time=value=>Number.isFinite(value)&&Number.isFinite(new Date(value).getTime())?value:null
const timestamp=value=>value===null?'—':new Date(value).toISOString().slice(0,16).replace('T',' ')+' UTC'

export function freezePortfolioShare(input){
 const points=(input.series??[]).filter(p=>time(p.time)!==null).map(p=>
  Object.freeze({time:p.time,pnl:numeric(p.pnl),roi:numeric(p.roi),equity:numeric(p.equity)}))
 return Object.freeze({
  measure:['pnl','equity','roi'].includes(input.measure)?input.measure:'roi',
  period:['24h','7d','30d','all'].includes(input.period)?input.period:'30d',
  scope:['main','sub'].includes(input.scope)?input.scope:'all',
  address:/^0x[\da-f]{40}$/i.test(input.address)?input.address:null,
  from:time(input.from),to:time(input.to),capturedAt:time(input.capturedAt??Date.now()),
  openingFromFunding:input.openingFromFunding===true,ledgerPending:input.ledgerPending===true,stale:input.stale===true,approximate:input.approximate===true,roi:numeric(input.roi),pnl:numeric(input.pnl),equity:numeric(input.equity),
  roiMethod:input.roiMethod==='Modified Dietz'?'Modified Dietz':null,
  series:Object.freeze(points)
 })
}

export function portfolioShareCard(snapshot,options={},t=s=>s,locale='en'){
 const {from,to,stale}=snapshot
 const signed=new Intl.NumberFormat(locale,{signDisplay:'exceptZero',maximumFractionDigits:2})
 const unsigned=new Intl.NumberFormat(locale,{maximumFractionDigits:2})
 const measure=['pnl','equity','roi'].includes(options.measure)?options.measure:snapshot.measure
 const labels={pnl:t('净盈亏'),equity:t('权益'),roi:'ROI'}
 const allowed=measure==='roi'||(measure==='pnl'?options.amount===true:options.equity===true)
 const value=snapshot[measure]
 const address=options.address===true?snapshot.address:null
 const period=snapshot.period==='all'?t('全部'):snapshot.period
 const copy=portfolioPanelCopy(locale)
 const scope=snapshot.scope==='all'?copy.accounts:t(snapshot.scope==='main'?'主账户':'子账户')
 const title='CHATS · '+copy.title,context=scope+' · '+period
 const unavailable=measure==='roi'&&snapshot.ledgerPending?(locale.startsWith('zh')?'同步中':'Syncing'):t('Unavailable')
 const hidden=locale==='zh-Hans'?'金额已隐藏':locale==='zh-Hant'?'金額已隱藏':'Amount hidden'
 const series=value!==null?snapshot.series.filter(p=>from!==null&&to!==null&&p.time>=from&&p.time<=to&&Number.isFinite(p[measure])).map(p=>[p.time,p[measure]]):[]
 // A headline must describe the same observed endpoint as its curve.
 const matches=series.length>0&&series.at(-1)[0]===to&&series.at(-1)[1]===value
 const metric={label:labels[measure],value:!matches?unavailable:!allowed?hidden:measure==='roi'?signed.format(value)+'%':(measure==='equity'?unsigned:signed).format(value)+' USD',sign:matches&&measure!=='equity'?Math.sign(value):0}
 const metrics=[metric]
 const coverage=timestamp(from)+' — '+timestamp(to)
 const captured=t('Snapshot ⟦0⟧ UTC').replace('⟦0⟧',timestamp(snapshot.capturedAt).replace(' UTC',''))
 const method=measure==='roi'&&allowed&&matches?snapshot.roiMethod:null
 const status=[snapshot.openingFromFunding?(locale==='zh-Hans'?'期初本金已核验':locale==='zh-Hant'?'期初本金已核驗':'Verified initial funding'):null,stale?copy.stale:null,snapshot.approximate?(locale.startsWith('zh')?'近似汇总':'Approximate aggregate'):null].filter(Boolean).join(' · ')||null
 const plotSeries=allowed&&matches&&measure==='roi'?snapshot.series.filter(p=>p.time>=from&&p.time<=to&&(p.roi!==null||p.equity!==null)).map(p=>[p.time,p.roi]):series
 const firstValid=matches?series[0][0]:null
 // For a 30-day return with an unfunded prefix, show the observed
 // return series at full width without claiming that it spans 30 days.
 // The headline still describes the unchanged selected-period return.
 const cropPrefix=snapshot.period==='30d'&&measure==='roi'&&firstValid!==null&&firstValid>from&&firstValid<to
 const plotFrom=cropPrefix?firstValid:from
 const plotCoverage=cropPrefix?(locale==='zh-Hans'?'曲线区间：':locale==='zh-Hant'?'曲線區間：':'Curve: ')+timestamp(plotFrom)+' — '+timestamp(to):null
 const periodCoverage=cropPrefix?(locale==='zh-Hans'?'统计区间：':locale==='zh-Hant'?'統計區間：':'Statistics: ')+coverage:coverage
 const firstValidLabel=!cropPrefix&&firstValid!==null&&firstValid>from?(locale==='zh-Hans'?'首个有效数据：':locale==='zh-Hant'?'首個有效資料：':'First valid observation: ')+timestamp(firstValid):null
 const url=userShareUrl(SHARE_URL,'portfolio',locale)
 const disclaimer=t('历史数据，不构成交易信号。')
 const text=[title+' · '+context,metrics.map(m=>m.label+' '+m.value).join(' · '),method,periodCoverage,plotCoverage,captured,status,address,disclaimer,url].filter(Boolean).join('\n')
 return {url,disclaimer,title,context,coverage,captured,method,status,address,metrics,from,to,plotFrom,plotCoverage,periodCoverage,plotSeries:matches?plotSeries:[],showValues:allowed,firstValidLabel,
  formatTick:v=>measure==='roi'?signed.format(v)+'%':unsigned.format(v),
  measure,axisLabel:labels[measure]+(measure==='roi'?' (%)':' (USD)'),text,shareable:matches,series:matches?series:[]}
}

export function renderPortfolioCard(card,palette,documentRef=document){
 const canvas=documentRef.createElement('canvas')
 canvas.width=1600;canvas.height=900
 const c=canvas.getContext('2d')
 if(!c)throw Error('NO_CANVAS')
 const {bg,panel,text,muted,line,up,down}=palette
 const ink=sign=>sign>0?up:sign<0?down:text
 const label=(value,x,y,size,color,width=1456,weight=500)=>{
  c.font=weight+' '+size+'px system-ui,sans-serif';c.fillStyle=color;c.fillText(value,x,y,width)
 }
 c.fillStyle=bg;c.fillRect(0,0,1600,900)
 c.fillStyle=panel;c.fillRect(0,0,1600,146);c.fillRect(0,776,1600,124)
 label(card.title,72,68,40,text,950,700)
 label(card.context,72,119,30,muted)
 const cell=1456/card.metrics.length
 card.metrics.forEach((m,i)=>{
  label(m.label,72+i*cell,212,28,muted,cell-24)
  label(m.value,72+i*cell,303,76,ink(m.sign),cell-24,650)
 })
 label([card.axisLabel,card.method,card.status].filter(Boolean).join(' · '),72,388,25,muted)
 const left=240,right=1318,top=423,bottom=677
 const values=card.series.filter(([,v])=>Number.isFinite(v))
 // Keep internal missing observations as gaps, never invented zeroes.
 const start=card.plotFrom??card.from,end=card.to
 if(values.length&&Number.isFinite(start)&&Number.isFinite(end)&&end>start){
  let min=values[0][1],max=min
  for(const [,v] of values){min=Math.min(min,v);max=Math.max(max,v)}
  if(card.measure==='roi'){min=Math.min(0,min);max=Math.max(0,max)}
  const y=v=>max===min?(top+bottom)/2:bottom-(v-min)/(max-min)*(bottom-top)
  const x=ts=>left+(ts-start)/(end-start)*(right-left)
  const ticks=[...new Set([min,max,...(min<0&&max>0&&Math.min(-min,max)/(max-min)>0.14?[0]:[])])]
  for(const tick of ticks){
   c.strokeStyle=line;c.lineWidth=2;c.beginPath();c.moveTo(left,y(tick));c.lineTo(right,y(tick));c.stroke()
   if(card.showValues){c.textAlign='right';label(card.formatTick(tick),left-12,y(tick)+8,24,muted,156);c.textAlign='left'}
  }
  const stroke=card.measure==='equity'?text:ink(Math.sign(values.at(-1)[1]))
  c.strokeStyle=stroke;c.lineWidth=6;c.lineJoin='round';c.lineCap='round';c.beginPath()
  let previous=false
  for(const [ts,v] of card.plotSeries){
   if(ts<start||v===null){previous=false;continue}
   if(previous)c.lineTo(x(ts),y(v));else c.moveTo(x(ts),y(v))
   previous=true
  }
  c.stroke()
  const [last,value]=values.at(-1)
  c.fillStyle=stroke;c.fillRect(x(last)-4,y(value)-4,8,8)
  if(card.showValues)label(card.metrics[0].value,right+16,y(value)+8,24,muted,194)
  if(card.plotCoverage||card.firstValidLabel)label(card.plotCoverage||card.firstValidLabel,72,710,24,muted)
 }
 label(card.periodCoverage??card.coverage,72,739,27,muted)
 label(card.captured,72,811,24,muted,1030)
 if(card.address)label(card.address,72,848,24,text,1040)
 label(card.disclaimer,72,884,25,muted,1456)
 c.textAlign='right';label('chats.polyease.app',1528,850,29,text,430,650)
 return canvas
}

export function portfolioSharePalette(){
 const style=getComputedStyle(document.body),color=name=>style.getPropertyValue('--'+name).trim()
 return {bg:color('bg'),panel:color('panel'),line:color('line'),text:color('text'),muted:color('muted'),up:color('market-up'),down:color('market-down')}
}
