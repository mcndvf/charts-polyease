import {secIdentity,upcomingMacroEvents,upcomingEarnings} from './asset-events.mjs'
import {cmcIdentity} from './asset-research.mjs'
import {XYZ_REFERENCES} from './xyz-reference.mjs'
// Fixed official source registry. No arbitrary URLs or user search terms reach the gateway.
export const NEWS_SOURCES=Object.freeze({
 nebius:{name:'Nebius',url:'https://nebius.com/newsroom',host:'nebius.com',path:'/newsroom/',kind:'nebius'},
 nvidia:{name:'NVIDIA',url:'https://nvidianews.nvidia.com/releases.xml',host:'nvidianews.nvidia.com',path:'/news/',kind:'rss'},
 bitcoin:{name:'Bitcoin Core',url:'https://bitcoincore.org/en/rss.xml',host:'bitcoincore.org',path:'/en/',kind:'rss'},
 ethereum:{name:'Ethereum Foundation',url:'https://blog.ethereum.org/en/feed.xml',host:'blog.ethereum.org',path:'/',kind:'rss'},
 gold:{name:'World Gold Council',url:'https://www.gold.org/news-and-events/press-releases',host:'www.gold.org',path:'/news-and-events/press-releases/',kind:'gold'},
 ecb:{name:'ECB',url:'https://www.ecb.europa.eu/rss/press.html',host:'www.ecb.europa.eu',path:'/press/',kind:'rss'},
 solana:{name:'Agave / Anza',url:'https://github.com/anza-xyz/agave/releases.atom',host:'github.com',path:'/anza-xyz/agave/releases/tag/',kind:'atom'},
 hype:{name:'Hyperliquid Announcements',url:'https://t.me/s/hyperliquid_announcements',host:'t.me',path:'/hyperliquid_announcements/',kind:'telegram'}
})
const ai=new Set(['xyz:NBIS','xyz:CRWV','xyz:IREN','xyz:SHAZ','xyz:NVDA','xyz:AMD','xyz:MU','xyz:AVGO','xyz:INTC','xyz:TSM','xyz:ASML','xyz:SMH','xyz:SOXL','xyz:SOXS','xyz:NCLD','xyz:DRAM'])
const oil=new Set(['xyz:CL','xyz:BRENTOIL','xyz:HO'])
const metal=new Set(['xyz:GOLD','xyz:SILVER','xyz:PLATINUM','xyz:PALLADIUM'])
const core=new Set(['Employment situation','FOMC decision','CPI'])
const allCore=new Set([...core,'FOMC press conference'])
export function newsProfile(entry){
 const {coin,category}=entry??{},ref=Object.hasOwn(XYZ_REFERENCES,coin)?XYZ_REFERENCES[coin]:null,xyz=!!ref&&ref[2]===category
 const identity=entry?cmcIdentity(entry):null,native=category==='crypto'&&!entry?.dex&&coin===entry?.ticker&&(!entry?.source||entry.source==='')?coin:null
 const direct=[],related=[],peers=[]
 if(xyz&&coin==='xyz:NBIS')direct.push('nebius')
 if(xyz&&coin==='xyz:NVDA')direct.push('nvidia')
 if(category==='crypto'&&(identity===1||native==='BTC'))direct.push('bitcoin')
 if(category==='crypto'&&(identity===1027||native==='ETH'))direct.push('ethereum')
 if(category==='crypto'&&(identity===5426||native==='SOL'))direct.push('solana')
 if(category==='crypto'&&(identity===32196||native==='HYPE'))direct.push('hype')
 if(xyz&&coin==='xyz:GOLD')direct.push('gold')
 if(xyz&&coin==='xyz:EUR')direct.push('ecb')
 if(xyz&&ai.has(coin)){
  if(!direct.includes('nvidia'))related.push('nvidia')
  if(!direct.includes('nebius')&&['xyz:NVDA','xyz:CRWV','xyz:IREN','xyz:NCLD'].includes(coin))related.push('nebius')
  for(const id of ['xyz:NVDA','xyz:CRWV','xyz:IREN'])if(id!==coin&&secIdentity(id))peers.push(id)
 }
 if(xyz&&metal.has(coin)&&!direct.includes('gold'))related.push('gold')
 let macro=[]
 if(category==='crypto')macro=['FOMC decision','CPI','Employment situation']
 else if(category==='forex'||category==='index'||(xyz&&metal.has(coin)))macro=[...allCore]
 else if(category==='stock'||category==='etf')macro=['FOMC decision','CPI','Employment situation']
 else if(xyz&&oil.has(coin))macro=['FOMC decision','CPI']
 else if(category==='commodity')macro=['FOMC decision']
 return {direct,related,peers:peers.slice(0,2),macro,issuer:category==='stock'?secIdentity(coin):null,xyz}
}
const eia='https://www.eia.gov/petroleum/supply/weekly/schedule.php'
const fixed=[
 ['xyz:COST','November sales results','2026-12-02T21:15:00Z','Costco','https://investor.costco.com/events-and-presentations/events/event-details/2026/November-Sales-Results-2026-7MySpKfqxK/default.aspx'],
 ['xyz:NBIS','BofA credit conference','2026-12-01T13:50:00Z','Nebius','https://nebius.com/investor-hub'],
 ['xyz:NBIS','UBS technology and AI conference','2026-12-02T17:15:00Z','Nebius','https://nebius.com/investor-hub'],
 ['xyz:EUR','ECB monetary policy meeting','2026-12-17','ECB','https://www.ecb.europa.eu/press/calendars/mgcgc/html/index.en.html'],
 ['xyz:GBP','BoE rate decision','2026-12-17','Bank of England','https://www.bankofengland.co.uk/monetary-policy/upcoming-mpc-dates'],
 ['xyz:JPY','BoJ monetary policy meeting','2026-12-17','Bank of Japan','https://www.boj.or.jp/en/mopo/mpmsche_minu/index.htm'],
 ...['2026-12-02','2026-12-09','2026-12-16','2026-12-23','2026-12-30'].map(d=>['oil','EIA petroleum inventories',d+'T15:30:00Z','EIA',eia])
]
export function specificEvents(entry,now=Date.now()){
 const profile=newsProfile(entry);if(!profile.xyz)return []
 const rows=fixed.filter(x=>x[0]===entry.coin||x[0]==='oil'&&oil.has(entry.coin)).map(([,title,date,source,url])=>({title,date:date.length===10?date:null,time:date.length===10?null:Date.parse(date),source,url,priority:'high'}))
 const earningsCoins=[entry.coin,...(['xyz:SOXL','xyz:SOXS','xyz:SMH','xyz:DRAM'].includes(entry.coin)?['xyz:AVGO','xyz:MU']:[])]
 for(const c of earningsCoins){const earning=upcomingEarnings(c,now);if(earning)rows.push({title:'Confirmed earnings date',date:earning.date,time:null,source:secIdentity(c)?.name??c,url:earning.url,priority:'high'})}
 return rows.filter(x=>x.time!==null?x.time>now&&x.time<=now+31*86400000:x.date>=new Date(now).toISOString().slice(0,10)&&Date.parse(x.date)<=now+31*86400000).sort((a,b)=>(a.time??Date.parse(a.date))-(b.time??Date.parse(b.date)))
}
export function relevantMacroEvents(entry,now=Date.now(),snapshot=null){
 const wanted=new Set(newsProfile(entry).macro)
 return upcomingMacroEvents(now,snapshot).filter(x=>wanted.has(x.title))
}
export function safeNewsUrl(value,source){
 const spec=Object.hasOwn(NEWS_SOURCES,source)?NEWS_SOURCES[source]:null
 if(!spec||typeof value!=='string'||value.length>2048)return null
 try{const u=new URL(value,spec.url);if(u.protocol!=='https:'||u.hostname!==spec.host||u.username||u.password||u.port||!u.pathname.replace(/^\/+/, '/').startsWith(spec.path))return null;u.hash='';return u.href}catch{return null}
}
export function validateNews(data,source,now=Date.now()){
 if(!Object.hasOwn(NEWS_SOURCES,source)||data?.source!==source||!Number.isFinite(data.retrievedAt)||data.retrievedAt>now+60000||now-data.retrievedAt>86400000||!Array.isArray(data.rows)||data.rows.length>12)throw Error('Invalid news snapshot')
 const seen=new Set()
 const rows=data.rows.flatMap(r=>{
  const url=safeNewsUrl(r?.url,source),title=typeof r?.title==='string'?r.title.trim():''
  const time=r?.time??null,date=r?.date??null
  if(!url||!title||title.length>240||seen.has(url)||!(time===null&&typeof date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(date)&&Number.isFinite(Date.parse(date))&&date<=new Date(now).toISOString().slice(0,10)||Number.isFinite(time)&&time>0&&time<=now+60000))return []
  const stamp=time??Date.parse(date)
  if(now-stamp>30*86400000)return []
  seen.add(url);return [{title,url,time,date,source}]
 })
 return {source,retrievedAt:data.retrievedAt,rows:rows.sort((a,b)=>(b.time??Date.parse(b.date))-(a.time??Date.parse(a.date)))}
}
export function plannedNetworkEvents(entry,now=Date.now()){
 if(!newsProfile(entry).direct.includes('solana')||now>=Date.parse('2027-01-01T00:00Z'))return []
 return [{title:'Solana 2.0 (planned)',window:'2026-12',url:'https://solana.com/upgrades',source:'Solana'}]
}
export function filingTitle(form,items=[]){
 const base=form.replace(/\/A$/,'')
 if(base==='8-K'){
  if(items.includes('2.02'))return 'Financial results announcement'
  if(items.includes('1.01'))return 'Material agreement announcement'
  if(items.includes('2.01'))return 'Acquisition or disposal announcement'
  if(items.includes('5.02'))return 'Management change announcement'
  return 'Material company announcement'
 }
 if(['10-K','20-F','40-F'].includes(base))return 'Annual financial report'
 if(base==='10-Q')return 'Quarterly financial report'
 if(base==='6-K')return 'Foreign issuer report'
 if(['S-1','F-1'].includes(base))return 'Securities registration'
 return 'Official company filings'
}
export const BLS_RESULT_SERIES=Object.freeze({CPI:['CUSR0000SA0','mom_pct'],'Employment situation':['CES0000000001','change_thousands'],PPI:['WPSFD4','mom_pct'],JOLTS:['JTS000000000000000JOL','level_thousands']})
export function validateMacroResults(data,now=Date.now()){
 if(data?.source!=='BLS'||!Number.isFinite(data.retrievedAt)||data.retrievedAt>now+60000||now-data.retrievedAt>86400000||!Array.isArray(data.rows)||data.rows.length>4)throw Error('Invalid macro results')
 const seen=new Set()
 for(const r of data.rows){
  const spec=Object.hasOwn(BLS_RESULT_SERIES,r?.title)?BLS_RESULT_SERIES[r.title]:null
  if(!spec||seen.has(r.title)||r.seriesId!==spec[0]||r.unit!==spec[1]||!/^\d{4}-(0[1-9]|1[0-2])$/.test(r.period)||!/^\d{4}-(0[1-9]|1[0-2])$/.test(r.previousPeriod)||r.period>=new Date(now).toISOString().slice(0,7)||r.previousPeriod>=r.period||!Number.isFinite(r.actual)||!Number.isFinite(r.previous))throw Error('Invalid macro result')
  seen.add(r.title)
 }
 return data
}
