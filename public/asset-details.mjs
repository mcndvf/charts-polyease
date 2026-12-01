import {XYZ_CONTRACT_SPECS} from './xyz-contract-specs.mjs'
// Read-only symbol details. Never infer an underlying identity from an unverified ticker.
export const finite=n=>typeof n==='number'&&Number.isFinite(n)
const positive=n=>finite(n)&&n>0
const numeric=n=>n!==null&&n!==undefined&&n!==''&&Number.isFinite(Number(n))?Number(n):null
export function contractDetails(entry,perp){
 if(!perp)return null
 const mark=positive(entry.mark)?entry.mark:null,reference=positive(entry.referencePrice)?entry.referencePrice:null
 return {mark,reference,basis:mark&&reference?(mark/reference-1)*100:null,notional:mark&&finite(entry.openInterest)&&entry.openInterest>=0?mark*entry.openInterest:null}
}
// Compare actual closed trade candles only. Exact interval coverage is required;
// no interpolation, partial bars, or nearest available substitutions.
export function marketPerformance(series,now=Date.now()){
 const durations=[['1h',3600000],['24h',86400000],['7d',604800000],['30d',2592000000],['90d',7776000000]]
 const candidates=series.flatMap(({rows,interval})=>{
  if(!Number.isSafeInteger(interval)||interval<=0||!Array.isArray(rows)||!rows.length)return []
  let i=rows.length-1
  while(i>=0&&rows[i].closeTime>=now)i--
  if(i<0)return []
  const end=rows[i].closeTime+1
  if(!Number.isSafeInteger(end)||now-end>interval)return []
  let start=i
  while(start>0&&rows[start].timestamp-rows[start-1].timestamp===interval&&rows[start-1].closeTime+1===rows[start].timestamp)start--
  return [{rows,interval,i,start,end}]
 }).sort((a,b)=>b.end-a.end||a.interval-b.interval)
 function window(ms){
  for(const s of candidates){
   if(ms%s.interval!==0)continue
   const n=ms/s.interval,j=s.i-n+1
   if(j<s.start||s.rows[j].timestamp!==s.end-ms||!positive(s.rows[j].open)||!positive(s.rows[s.i].close))continue
   return {change:(s.rows[s.i].close/s.rows[j].open-1)*100,asOf:s.end,rows:s.rows.slice(j,s.i+1)}
  }
  return null
 }
 const changes=durations.map(([label,ms])=>{const x=window(ms);return {label,change:x?.change??null,asOf:x?.asOf??null}})
 const day=window(86400000)
 const range=day&&day.rows.every(r=>positive(r.low)&&positive(r.high))?{low:Math.min(...day.rows.map(r=>r.low)),high:Math.max(...day.rows.map(r=>r.high)),asOf:day.asOf}:null
 return {changes,range}
}
export function bookDetails(raw,coin,binance=false,now=Date.now()){
 if(!raw||(!binance&&raw.coin!==coin))return null
 const bid=numeric(binance?(raw.bids?.[0]?.[0]??raw.bidPrice):raw.levels?.[0]?.[0]?.px),ask=numeric(binance?(raw.asks?.[0]?.[0]??raw.askPrice):raw.levels?.[1]?.[0]?.px)
 const bidSize=numeric(binance?(raw.bids?.[0]?.[1]??raw.bidQty):raw.levels?.[0]?.[0]?.sz),askSize=numeric(binance?(raw.asks?.[0]?.[1]??raw.askQty):raw.levels?.[1]?.[0]?.sz)
 const time=binance?(numeric(raw.time)??now):numeric(raw.time)
 if(!positive(bid)||!positive(ask)||ask<bid||!positive(time)||time>now+60000)return null
 const parse=(rows,side)=>{if(!Array.isArray(rows)||!rows.length)return [];const out=rows.slice(0,20).map(x=>({price:numeric(Array.isArray(x)?x[0]:x?.px),size:numeric(Array.isArray(x)?x[1]:x?.sz)}));return out.every((x,i)=>positive(x.price)&&positive(x.size)&&(!i||(side==='bid'?out[i-1].price>x.price:out[i-1].price<x.price)))?out:[]}
 const bids=parse(binance?raw.bids:raw.levels?.[0],'bid'),asks=parse(binance?raw.asks:raw.levels?.[1],'ask')
 return {bid,ask,bidSize:positive(bidSize)?bidSize:null,askSize:positive(askSize)?askSize:null,spread:(ask-bid)/((ask+bid)/2)*100,time,bids,asks}
}

// Simulate a base-asset market order against one verified L2 snapshot.
export function bookExecution(book,side,amount){
 if(!book||!['buy','sell'].includes(side)||!positive(amount))return null
 const levels=side==='buy'?book.asks:book.bids
 if(!Array.isArray(levels)||!levels.length)return null
 let remaining=amount,notional=0
 for(const level of levels){const filled=Math.min(remaining,level.size);notional+=filled*level.price;remaining-=filled;if(remaining<=1e-10)break}
 if(remaining>1e-10)return {insufficient:true,available:amount-remaining}
 const vwap=notional/amount,top=levels[0].price
 return {insufficient:false,vwap,notional,slippage:Math.abs(vwap/top-1)*100}
}

// Exact provider namespace and underlying classification. Never map native tokens
// with a stock-like ticker to a company. Calendar is only the regular session.
import {nyseCoreCalendar,sessionAt,validateCalendar} from './market-calendar.mjs'
import {wallToUtc} from './profile-session.mjs'
import {XYZ_REFERENCES,XYZ_SOURCE,XYZ_PREIPO_SOURCE,XYZ_HOLIDAYS} from './xyz-reference.mjs'
const words=s=>new Set(s.split(' '))
const usEquity=words('TSLA NVDA HOOD INTC PLTR COIN META AAPL MSFT ORCL GOOGL AMZN AMD MU SNDK MSTR CRCL NFLX COST LLY TSM RIVN BABA USAR CRWV GME HIMS DKNG LITE BX MRVL RKLB EWZ ZM EBAY ARM ASML BB DELL IBM AVGO NOW NBIS WDC NOK BE QCOM STRC AMAT GEV IREN NET CRWD RDDT AAOI MRNA BMNR CVX TLT LRCX UMC TWST GLW TTWO ICE PANW COHR CRDO STX VST TER CIEN MELI SMCI SOFI CIFR IONQ GPRO')
const usFunds=words('URNM EWY EWJ EWZ EWT XLE SMH KORU SOXL SOXS MAGS XBI TLT TQQQ DRAM SNXX KSTR LYTE NCLD GDX IGV DRV')
const usIndices=words('XYZ100 SP500')
const krEquity=words('SKHX SMSN HYUNDAI')
const jpEquity=words('SOFTBANK KIOXIA')
const krHolidays=words('2026-12-25 2026-12-31')
const jpHolidays=words('2026-01-01 2026-01-02 2026-01-12 2026-02-11 2026-02-23 2026-03-20 2026-04-29 2026-05-04 2026-05-05 2026-05-06 2026-07-20 2026-08-11 2026-09-21 2026-09-22 2026-09-23 2026-10-12 2026-11-03 2026-11-23 2026-12-31 2027-01-01 2027-01-11 2027-02-11 2027-02-23 2027-03-22 2027-04-29 2027-05-03 2027-05-04 2027-05-05 2027-07-19 2027-08-11 2027-09-20 2027-09-23 2027-10-11 2027-11-03 2027-11-23 2027-12-31')
const calendarSources={
 US:'https://www.nyse.com/trade/hours-calendars',
 NASDAQ:'https://www.nasdaq.com/market-activity/stock-market-holiday-schedule',
 KRX:'https://global.krx.co.kr/contents/GLB/06/0602/0602020204/GLB0602020204T1.jsp',
 JPX:'https://www.jpx.co.jp/english/corporate/about-jpx/calendar/index.html',
 HK:'https://www.hkex.com.hk/Services/Trading-hours-and-Severe-Weather-Arrangements/Trading-Hours/Securities-Market?sc_lang=en',
 CN:'https://english.sse.com.cn/start/trading/schedule/',
 IN:'https://betanseapi.nseindia.com/static/market-data/market-timings',
 FX:'https://www.oanda.com/us-en/trading/hours-of-operation/'
}
const calendarCache=new Map()
function asianCalendar(venue){
 if(calendarCache.has(venue))return calendarCache.get(venue)
 // KRX future coverage is deliberately bounded to confirmed December 2026 dates.
 const kr=venue==='KRX',jp=venue==='JPX',zone=({KRX:'Asia/Seoul',JPX:'Asia/Tokyo',HK:'Asia/Hong_Kong',CN:'Asia/Shanghai',IN:'Asia/Kolkata'})[venue],start=jp?Date.UTC(2026,0,1):Date.UTC(2026,10,30),end=jp?Date.UTC(2028,0,1):Date.UTC(2027,0,1)
 const holidays=kr?krHolidays:jp?jpHolidays:venue==='CN'?new Set():words('2026-12-25'),slots=kr?[[540,930]]:jp?[[540,690],[750,930]]:venue==='HK'?[[570,720],[780,960]]:venue==='CN'?[[570,690],[780,900]]:[[555,930]],sessions=[]
 for(let t=start;t<end;t+=86400000){const d=new Date(t);if([0,6].includes(d.getUTCDay())||holidays.has(d.toISOString().slice(0,10)))continue
  for(const [a,b] of (venue==='HK'&&['2026-12-24','2026-12-31'].includes(d.toISOString().slice(0,10))?slots.slice(0,1):slots))sessions.push({open:wallToUtc(t+a*60000,zone),close:wallToUtc(t+b*60000,zone)})
 }
 const c=validateCalendar({schema:'charts.session_calendar.v1',venue,zone,source:calendarSources[venue],coverageStart:wallToUtc(start,zone),coverageEnd:wallToUtc(end,zone),sessions},venue)
 calendarCache.set(venue,c);return c
}
function underlyingVenue(entry){
 const spec=Object.hasOwn(XYZ_REFERENCES,entry.coin)?XYZ_REFERENCES[entry.coin]:null
 if(spec&&spec[2]===entry.category){if(spec[4]===true)return null;const type=spec[3];if(type==='US'||type==='US_EXT')return 'US';if(type==='KRX_EXT'||type==='KR_INDEX')return 'KRX';if(type==='JPX_EXT'||type==='JP_INDEX')return 'JPX';if(type==='FX')return 'FX';if(['HK','CN','IN'].includes(type))return type;if(spec[1]?.startsWith('HKEX:'))return 'HK';if(spec[1]?.startsWith('SSE'))return 'CN';return null}
 const {coin,category,ticker}=entry
 // Explicitly mapped listed references only. No substring or same-ticker matching.
 const dex=entry.dex
 if(!['xyz','para','io'].includes(dex)||coin!==dex+':'+ticker)return null
 if(category==='stock'){
  if(krEquity.has(ticker)&&['xyz','io'].includes(dex))return 'KRX'
  if(jpEquity.has(ticker)&&dex==='xyz')return 'JPX'
  if((usEquity.has(ticker)||ticker==='SKHY')&&!(ticker==='TSM'&&dex!=='xyz'))return 'US'
 }
 if(category==='etf'&&usFunds.has(ticker))return 'US'
 if(dex==='xyz'&&category==='index'){
  if(usIndices.has(ticker))return 'US'
  if(ticker==='KR200')return 'KRX'
  if(ticker==='JP225')return 'JPX'
 }
 if(dex==='xyz'&&category==='forex'&&['EUR','GBP','JPY'].includes(ticker))return 'FX'
 return null
}
export function underlyingSession(entry,now=Date.now()){
 const venue=underlyingVenue(entry)
 if(!venue)return {status:'Unverified',venue:null}
 if(venue==='FX'){
  const p=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',weekday:'short',hour:'numeric',minute:'numeric',hourCycle:'h23'}).formatToParts(now).map(x=>[x.type,x.value]))
  const minute=Number(p.hour)*60+Number(p.minute),open=p.weekday==='Sun'?minute>=1020:p.weekday==='Fri'?minute<1020:p.weekday!=='Sat'
  return {status:open?'Typical FX session':'Outside typical FX session',venue,source:'https://docs.trade.xyz/perpetuals/markets/fx'}
 }
 const calendar=venue==='US'?nyseCoreCalendar():asianCalendar(venue),s=sessionAt(calendar,now)
 const source=venue==='US'&&XYZ_REFERENCES[entry.coin]?.[1]?.startsWith('Nasdaq:')?calendarSources.NASDAQ:calendarSources[venue]
 if(s.status==='unknown')return {status:'Unverified',venue:source===calendarSources.NASDAQ?'NASDAQ':venue,source}
 const next=calendar.sessions.find(x=>x.open>now)
 return {status:s.status==='open'?'Regular session':'Outside regular session',venue:source===calendarSources.NASDAQ?'NASDAQ':venue,source,nextOpen:next?.open??null,close:s.close??null}
}
const categoryProfile={crypto:'Digital asset',stock:'Company equity',etf:'Exchange-traded fund',index:'Market index',commodity:'Commodity',forex:'Currency reference'}
const nativeProfiles={BTC:['Decentralized digital currency','Bitcoin'],ETH:['Smart-contract blockchain','Ethereum'],SOL:['Smart-contract blockchain','Solana'],HYPE:['Native network token','Hyperliquid'],DOGE:['Decentralized digital currency','Dogecoin'],BNB:['Native network token','BNB'],XRP:['Native network token','XRP']}
// Short, sourced themes are only attached to exact provider identities.
const themes={
 'xyz:NBIS':['AI cloud and GPU infrastructure','https://nebius.com/about'],
 'xyz:IREN':['AI cloud infrastructure','https://iren.com/'],
 'xyz:NVDA':['AI computing and semiconductor systems','https://www.nvidia.com/en-us/about-nvidia/'],
 'xyz:AMD':['Semiconductors and data-center computing','https://www.amd.com/en/corporate.html'],
 'xyz:CRWV':['AI cloud infrastructure','https://www.coreweave.com/about-us'],
 'xyz:MSFT':['Cloud software and enterprise computing','https://www.microsoft.com/en-us/about'],
 'xyz:AMZN':['E-commerce and cloud computing','https://www.aboutamazon.com/'],
 'xyz:GOOGL':['Internet services and cloud computing','https://abc.xyz/'],
 'xyz:TSLA':['Electric vehicles and energy products','https://www.tesla.com/about'],
 'xyz:COIN':['Digital-asset exchange and services','https://www.coinbase.com/about'],
 'xyz:PLTR':['Data analytics software','https://www.palantir.com/about/'],
 'BTC':['Bitcoin network currency','https://bitcoin.org/en/'],
 'ETH':['Ethereum network and smart contracts','https://ethereum.org/en/'],
 'SOL':['Solana network and applications','https://solana.com/'],
 'HYPE':['Hyperliquid network token','https://hyperliquid.gitbook.io/hyperliquid-docs/']
}
export const relatedSymbols=Object.freeze({'xyz:NBIS':['xyz:CRWV','xyz:IREN','xyz:NVDA','io:NBIS'],'xyz:NVDA':['xyz:AMD','xyz:NBIS'],'BTC':['ETH','SOL'],'ETH':['BTC','SOL'],'SOL':['BTC','ETH']})
export function contractSnapshot(entry){
 const spec=Object.hasOwn(XYZ_CONTRACT_SPECS,entry.coin)?XYZ_CONTRACT_SPECS[entry.coin]:null
 if(!spec||spec[0]!==entry.category)return null
 const [,isolated,maxLeverage,discoveryBound,resetCount,fundingMultiplier,markClamp]=spec
 return {margin:isolated?'Isolated':'Cross margin available',maxLeverage,discoveryBound,resetCount,fundingMultiplier,markClamp,source:XYZ_SOURCE,asOf:'2026-11-30'}
}
// Curated factual themes for verified reference identities; no ticker-only fallback.
const themeGroups={
 'AI cloud infrastructure':'IREN BIRD SHAZ',
 'Semiconductors':'INTC TSM SKHX SMSN ARM ASML QCOM AMAT GIGADEV UMC LRCX CAMBRICON AVGO MRVL',
 'Flash storage':'SNDK KIOXIA',
 'Cloud software and enterprise computing':'ORCL IBM DELL NOW ZM',
 'Internet services and cloud computing':'BABA',
 'Electric vehicles and energy products':'RIVN HYUNDAI',
 'Digital-asset exchange and services':'CRCL',
 'Digital asset':'MSTR STRC BMNR PURRDAT',
 'Market index':'SP500 XYZ100 JP225 KR200 NIFTY',
 'Commodity':'BRENTOIL CL NATGAS GOLD SILVER PLATINUM PALLADIUM COPPER HO',
 'Currency reference':'JPY EUR GBP',
 'Exchange-traded fund':'URNM EWY EWJ EWT EWZ DRAM XLE SMH KORU LYTE NCLD SOXL SOXS MAGS XBI KSTR SNXX TLT MUU',

}
const themeByCoin=new Map(Object.entries(themeGroups).flatMap(([theme,ids])=>ids.split(' ').map(id=>['xyz:'+id,theme])))
const themeFor=coin=>themeByCoin.get(coin)
const semiconductor=words('NVDA INTC AMD MU SKHX SKHY SMSN TSM ASML ARM AVGO QCOM MRVL AMAT LRCX UMC CXMT CAMBRICON GIGADEV')
const storage=words('SNDK KIOXIA')
const fundProfiles={
 SNXX:{name:'Tradr 2X Long SNDK Daily ETF',underlying:'Sandisk (SNDK)',leverage:2,source:'https://www.tradretfs.com/snxx'},
 SOXL:{name:'Direxion Daily Semiconductor Bull 3X ETF',underlying:'NYSE Semiconductor Index',leverage:3,source:'https://www.direxion.com/product/daily-semiconductor-bull-bear-3x-etfs'},
 SOXS:{name:'Direxion Daily Semiconductor Bear 3X ETF',underlying:'NYSE Semiconductor Index',leverage:-3,source:'https://www.direxion.com/product/daily-semiconductor-bull-bear-3x-etfs'},
 TQQQ:{name:'ProShares UltraPro QQQ',underlying:'Nasdaq-100 Index',leverage:3,source:'https://www.proshares.com/our-etfs/leveraged-and-inverse/tqqq'}
}
export function assetProfile(entry){
 const {coin,ticker,dex,source,category}=entry
 const base={kind:categoryProfile[category]??null,name:entry.names?.find(n=>n!==ticker&&n!==coin&&n!==entry.pair&&n!==coin.split(':').at(-1))??null}
 if(dex===''&&(source===undefined||source==='')&&coin===ticker&&category==='crypto'&&Object.hasOwn(nativeProfiles,ticker)){
  const [description,name]=nativeProfiles[ticker];return {...base,name,description:themes[coin]?.[0]??description,website:themes[coin]?.[1],underlying:ticker}
 }
 const official=Object.hasOwn(XYZ_REFERENCES,coin)?XYZ_REFERENCES[coin]:null
 if(official&&official[2]===category){
  const specific=Object.hasOwn(fundProfiles,ticker)?fundProfiles[ticker]:{}
  return {...base,name:specific.name??official[0],underlying:official[1],description:themes[coin]?.[0]??themeFor(coin),website:themes[coin]?.[1],investors:coin==='xyz:NBIS'?'https://nebius.com/investor-hub':undefined,source:specific.source??(official.length>4?XYZ_PREIPO_SOURCE:XYZ_SOURCE),preIPO:official[4]===true,...(category==='stock'&&['xyz:NBIS','xyz:CRWV','xyz:IREN','xyz:SHAZ','xyz:BIRD'].includes(coin)?{sector:'AI cloud infrastructure'}:category==='stock'&&semiconductor.has(ticker)?{sector:'Semiconductors'}:category==='stock'&&storage.has(ticker)?{sector:'Flash storage'}:{}),...(specific.underlying?{fundTarget:specific.underlying,leverage:specific.leverage}:{})}
 }
 if(coin===dex+':'+ticker&&['xyz','io','para'].includes(dex)){
  if(category==='etf'&&dex==='xyz'&&Object.hasOwn(fundProfiles,ticker))return {...base,...fundProfiles[ticker]}
  if(category==='stock'&&semiconductor.has(ticker))return {...base,sector:'Semiconductors'}
  if(category==='stock'&&storage.has(ticker))return {...base,sector:'Flash storage'}
 }
 return {...base,underlying:entry.pair??entry.ticker??coin}
}

// Published external oracle coverage, not live trading permission. The published
// holiday table applies to 2026; do not extrapolate it to other years.
export function externalSession(entry,now=Date.now()){
 const spec=Object.hasOwn(XYZ_REFERENCES,entry.coin)?XYZ_REFERENCES[entry.coin]:null
 if(!spec||spec[2]!==entry.category||spec[4]===true||!spec[3])return null
 const type=spec[3]
 const zones={US_EXT:'America/New_York',FUT:'America/New_York',FUT_BRENT:'America/New_York',FX:'America/New_York',KRX_EXT:'Asia/Seoul',JPX_EXT:'Asia/Tokyo',HK:'Asia/Hong_Kong',CN:'Asia/Shanghai',IN:'Asia/Kolkata'}
 const zone=zones[type]
 if(!zone)return null
 const parts=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',weekday:'short',hour:'numeric',minute:'numeric',hourCycle:'h23'}).formatToParts(now).map(x=>[x.type,x.value]))
 const date=parts.year+'-'+parts.month+'-'+parts.day,minute=+parts.hour*60+ +parts.minute,day=parts.weekday
 const unknown={status:'Unverified',source:XYZ_HOLIDAYS}
 if(date<'2026-11-30'||date>'2026-12-31')return unknown
 const weekday=!['Sat','Sun'].includes(day)
 const inSlots=slots=>slots.some(([a,b])=>minute>=a&&minute<b)
 let open=false
 switch(type){
  case 'US_EXT':
   if(date==='2026-12-25')open=false
   else if(date==='2026-12-24')open=inSlots([[0,780]])
   else if(day==='Sun')open=minute>=1205
   else if(day==='Fri')open=minute<1200
   else if(day==='Sat')open=false
   else open=minute<1200||minute>=1205
   break
  case 'FUT':case 'FUT_BRENT':
   if(date==='2026-12-25')open=false
   else if(date==='2026-12-24')open=minute<(entry.coin==='xyz:COPPER'||['xyz:CL','xyz:NATGAS','xyz:BRENTOIL','xyz:HO'].includes(entry.coin)?825:795)
   else if(date==='2026-12-31')open=minute<1020
   else if(day==='Sun')open=minute>=1080
   else if(day==='Fri')open=minute<(type==='FUT_BRENT'?1080:1020)
   else if(day==='Sat')open=false
   else open=minute<1020||minute>=1080
   break
  case 'FX':
   if(date==='2026-12-25'||date==='2026-12-24'||date==='2026-12-31')return unknown
   open=day==='Sun'?minute>=1020:day==='Fri'?minute<1020:day!=='Sat';break
  case 'KRX_EXT':open=weekday&&!['2026-12-25','2026-12-31'].includes(date)&&inSlots([[541,920],[965,1200]]);break
  case 'JPX_EXT':open=weekday&&date!=='2026-12-31'&&inSlots([[500,990],[1020,1439]]);break
  case 'HK':open=weekday&&date!=='2026-12-25'&&inSlots(['2026-12-24','2026-12-31'].includes(date)?[[570,720]]:[[570,720],[780,960]]);break
  case 'CN':open=weekday&&inSlots([[570,690],[780,897]]);break
  case 'IN':open=weekday&&date!=='2026-12-25'&&inSlots([[555,915]]);break
  default:return unknown
 }
 return {status:open?'External pricing window':'Outside external pricing window',source:XYZ_HOLIDAYS}
}
const externalTransitionCache=new Map()
export function externalTransition(entry,now=Date.now()){
 const key=entry.coin+':'+entry.category
 const current=externalSession(entry,now)
 if(!current||current.status==='Unverified')return null
 const cached=externalTransitionCache.get(key)
 if(cached&&cached.from<=now&&now<cached.until&&cached.status===current.status)return cached.result
 let result=null
 const minute=60000,step=5*minute
 const start=Math.floor(now/minute)*minute+minute
 for(let t=start;t<=now+7*86400000;t+=step){
  const next=externalSession(entry,t)
  if(!next||next.status==='Unverified')break
  if(next.status!==current.status){
   for(let m=Math.max(start,t-step+minute);m<=t;m+=minute){
    const x=externalSession(entry,m)
    if(!x||x.status==='Unverified')break
    if(x.status!==current.status){result={time:m,status:x.status};break}
   }
   break
  }
 }
 if(externalTransitionCache.size>=128)externalTransitionCache.clear()
 externalTransitionCache.set(key,{from:now,until:result?.time??now+minute,status:current.status,result})
 return result
}

// Quote-currency target notional. Uses only observed book levels, never
// extrapolates a fill beyond the available depth.
export function bookQuoteExecution(book,side,amount){
 if(!book||!['buy','sell'].includes(side)||!positive(amount))return null
 const levels=side==='buy'?book.asks:book.bids
 if(!Array.isArray(levels)||!levels.length)return null
 let remaining=amount,filled=0,notional=0
 for(const level of levels){const quote=Math.min(remaining,level.size*level.price);filled+=quote/level.price;notional+=quote;remaining-=quote;if(remaining<=Math.max(1e-8,amount*1e-12))break}
 if(remaining>Math.max(1e-8,amount*1e-12))return {insufficient:true,available:notional}
 const vwap=notional/filled,top=levels[0].price
 return {insufficient:false,vwap,notional,filled,slippage:Math.abs(vwap/top-1)*100}
}
export function marketRiskMetrics(series,now=Date.now()){
 const daily=series.filter(x=>x.interval===86400000).map(x=>x.rows.filter(r=>r.closeTime<now)).filter(x=>x.length).sort((a,b)=>b.at(-1).timestamp-a.at(-1).timestamp||b.length-a.length)[0]
 if(!daily||now-(daily.at(-1).closeTime+1)>86400000)return {}
 let first=daily.length-1;while(first>0&&daily[first].timestamp-daily[first-1].timestamp===86400000)first--
 const rows=daily.slice(first),last=rows.at(-1),out={}
 const y=Date.UTC(new Date(now).getUTCFullYear(),0,1),start=rows.find(r=>r.timestamp===y)
 if(start&&positive(start.open)&&positive(last.close))out.ytd=(last.close/start.open-1)*100
 if(rows.length>=364){const r=rows.slice(-364);if(r.every(x=>positive(x.low)&&positive(x.high))){out.low52=Math.min(...r.map(x=>x.low));out.high52=Math.max(...r.map(x=>x.high));out.drawdown52=positive(last.close)?(last.close/out.high52-1)*100:null}}
 if(rows.length>=31){const r=rows.slice(-31);if(r.every(x=>positive(x.close))){const returns=r.slice(1).map((x,i)=>Math.log(x.close/r[i].close)),mean=returns.reduce((a,b)=>a+b,0)/returns.length;out.volatility=Math.sqrt(returns.reduce((a,b)=>a+(b-mean)**2,0)/(returns.length-1))*Math.sqrt(365)*100}}
 if(rows.length>=15){const r=rows.slice(-15);if(r.every(x=>positive(x.high)&&positive(x.low)&&positive(x.close)&&x.high>=x.low)){out.atr=r.slice(1).reduce((sum,x,i)=>sum+Math.max(x.high-x.low,Math.abs(x.high-r[i].close),Math.abs(x.low-r[i].close)),0)/14}}
 return out
}
