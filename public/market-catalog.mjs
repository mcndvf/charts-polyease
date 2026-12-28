import {isFinancial,isScalarFinancial,describeFinancial,financialSymbol} from './financial-symbols.mjs'
// Exchange metadata is the authority for availability; aliases describe only
// known instruments. Never manufacture a tradable symbol from a search term.
import {isSpotMarket} from './market.mjs'
import {XYZ_REFERENCES} from './xyz-reference.mjs'
import {searchQuery,searchRank} from './search-match.mjs'
import {localizedAliases,currencyAliases} from './search-aliases.mjs'
import {isBinance,describeBinanceMarket} from './binance-market.mjs'
export const marketSource=coin=>isFinancial(coin)?"financial":isBinance(coin)?coin.split(':')[1]==='SPOT'?'binance-spot':'binance-usdm':isSpotMarket(coin)?'spot':marketDex(coin)
export const marketDex=coin=>!isFinancial(coin)&&!isBinance(coin)&&typeof coin==='string'&&coin.includes(':')?coin.split(':',1)[0]:''
export const marketTicker=coin=>String(coin).split(':').at(-1)
// Discovery is exchange-authoritative. Keep a bounded, validated namespace list.
export function readPerpDexes(raw){
 if(!Array.isArray(raw)||raw[0]!==null||raw.length>128||raw.slice(1).some(x=>x!==null&&(!/^[A-Za-z0-9_-]{1,32}$/.test(x?.name??'')||x.name==='spot')))throw Error('invalid perp DEX catalog')
 return [...new Set(raw.slice(1).filter(Boolean).map(x=>x.name))]
}
export async function discoverPerpDexes(load){
 try{return {dexes:readPerpDexes(await load()),failed:false}}catch(e){return {dexes:['xyz'],failed:true,...(e?.status===429?{rateLimit:e}:{})}}
}
const aliases={
 BTC:['Bitcoin','比特币','比特幣'],ETH:['Ethereum','以太坊'],SOL:['Solana','索拉纳','索拉納'],HYPE:['Hyperliquid'],DOGE:['Dogecoin','狗狗币','狗狗幣'],BNB:['BNB','币安币','幣安幣'],XRP:['XRP','瑞波币','瑞波幣'],
 NVDA:['NVIDIA','英伟达','英偉達','輝達'],TSLA:['Tesla','特斯拉'],AAPL:['Apple','苹果','蘋果'],MSFT:['Microsoft','微软','微軟'],AMZN:['Amazon','亚马逊','亞馬遜'],GOOGL:['Alphabet Google','谷歌','Google'],META:['Meta Platforms','脸书','臉書'],AMD:['Advanced Micro Devices','超威','AMD'],INTC:['Intel','英特尔','英特爾'],MU:['Micron Technology','美光'],TSM:['Taiwan Semiconductor','台积电','台積電','TSMC'],SMSN:['Samsung Electronics','三星电子','三星電子'],SKHX:['SK Hynix','SK 海力士','海力士'],SNDK:['SanDisk','闪迪','閃迪'],AVGO:['Broadcom','博通'],ASML:['ASML','阿斯麦','艾司摩爾'],ARM:['Arm Holdings','安谋','安謀'],QCOM:['Qualcomm','高通'],PLTR:['Palantir','帕兰提尔'],COIN:['Coinbase'],HOOD:['Robinhood'],MSTR:['Strategy MicroStrategy','微策略'],CRCL:['Circle'],ORCL:['Oracle','甲骨文'],NFLX:['Netflix','奈飞','網飛'],BABA:['Alibaba','阿里巴巴'],COST:['Costco','开市客','好市多'],LLY:['Eli Lilly','礼来','禮來'],IBM:['IBM'],DELL:['Dell','戴尔','戴爾'],NOW:['ServiceNow'],CRWV:['CoreWeave'],RKLB:['Rocket Lab'],SPCX:['SpaceX'],SOFTBANK:['SoftBank','软银','軟銀'],HYUNDAI:['Hyundai','现代汽车','現代汽車'],KIOXIA:['Kioxia','铠侠','鎧俠'],MINIMAX:['MiniMax','稀宇科技'],ZHIPU:['Zhipu AI','智谱','智譜'],CAMBRICON:['Cambricon','寒武纪','寒武紀'],GOLD:['Gold','黄金','黃金','XAU'],SILVER:['Silver','白银','白銀','XAG'],CL:['Crude Oil','WTI','原油'],BRENTOIL:['Brent Oil','布伦特原油','布倫特原油'],NATGAS:['Natural Gas','天然气','天然氣'],COPPER:['Copper','铜','銅'],PLATINUM:['Platinum','铂金','鉑金'],PALLADIUM:['Palladium','钯金','鈀金'],EUR:['Euro','欧元','歐元'],JPY:['Japanese Yen','日元','日圓'],GBP:['British Pound','英镑','英鎊'],XYZ100:['XYZ 100','US 100','纳指','納指','纳斯达克','納斯達克','NASDAQ'],SP500:['S&P 500','SPX','标普500','標普500'],JP225:['Nikkei 225','日经225','日經225'],KR200:['KOSPI 200','韩国指数','韓國指數'],NIFTY:['Nifty 50','印度指数','印度指數'],SOXL:['Semiconductor Bull 3X ETF','半导体三倍做多','半導體三倍做多'],SOXS:['Semiconductor Bear 3X ETF'],SNXX:['Tradr 2X Long SNDK Daily ETF'],SKHY:['SK hynix ADS'],DRAM:['Roundhill Memory ETF'],KSTR:['KraneShares STAR 50 ETF'],LYTE:['Roundhill Photonics & Optics ETF'],NCLD:['Roundhill Neocloud ETF'],SMH:['Semiconductor ETF'],TQQQ:['Nasdaq 100 Bull 3X ETF'],EWY:['South Korea ETF'],EWJ:['Japan ETF'],EWZ:['Brazil ETF'],EWT:['Taiwan ETF'],XLE:['Energy Select Sector ETF'],XBI:['Biotech ETF'],TLT:['20+ Year Treasury Bond ETF'],MAGS:['Magnificent Seven ETF'],KORU:['South Korea Bull 3X ETF'],URNM:['Uranium Miners ETF']
}
Object.assign(aliases,{
 GOLD:[...aliases.GOLD,'XAUUSD','XAU/USD'],SILVER:[...aliases.SILVER,'XAGUSD','XAG/USD'],
 XYZ100:[...aliases.XYZ100,'NAS100','NDX','US100','Nasdaq 100'],SP500:[...aliases.SP500,'SPX500','US500'],
 EUR:[...aliases.EUR,'EURUSD','EUR/USD'],GBP:[...aliases.GBP,'GBPUSD','GBP/USD'],
 CL:[...aliases.CL,'USOIL'],BRENTOIL:[...aliases.BRENTOIL,'UKOIL'],NIFTY:[...aliases.NIFTY,'NIFTY50'],
 BTCD:['BTC Dominance','BTC.D','比特币市占率'],TOTAL2:['Crypto total market cap excluding BTC','加密总市值（不含BTC）'],
 OTHERS:['Crypto other market cap'],BVIV:['Bitcoin implied volatility'],
 '10Y':['US 10-year yield','US10Y'], '2Y':['US 2-year yield','US02Y'], '30Y':['US 30-year yield','US30Y'],
 OAI:['OpenAI','Open AI'],ANTH:['Anthropic'],ANT:['Anthropic'],GDX:['Gold Miners ETF'],IGV:['Software ETF'],DRV:['Real Estate Bear 3X ETF'],XIAOMI:['Xiaomi','小米'],TCNT:['Tencent','腾讯','騰訊'],
 COHR:['Coherent'],CRDO:['Credo'],STX:['Seagate'],VST:['Vistra'],TER:['Teradyne'],CIEN:['Ciena'],MELI:['MercadoLibre'],SMCI:['Super Micro Computer'],SOFI:['SoFi'],CIFR:['Cipher Mining'],IONQ:['IonQ'],GPRO:['GoPro'],NBIS:['Nebius']
})
// Shared aliases are applied only to a provider-returned identity, never to an invented listing.
export const tickerAliases=ticker=>{const key=String(ticker??'').toUpperCase();return [...new Set([...(Object.hasOwn(aliases,key)?aliases[key]:[]),...localizedAliases(key)])]}
const groups={
 index:'XYZ100 SP500 JP225 KR200 NIFTY',
 commodity:'GOLD SILVER CL BRENTOIL NATGAS COPPER PLATINUM PALLADIUM HO',
 forex:'EUR JPY GBP',
 etf:'SNXX DRAM KSTR LYTE NCLD SOXL SOXS SMH TQQQ EWY EWJ EWZ EWT XLE XBI TLT MAGS KORU URNM',
 stock:'NVDA TSLA AAPL MSFT AMZN GOOGL META AMD INTC MU TSM SMSN SKHX SKHY SNDK AVGO ASML ARM QCOM PLTR COIN HOOD MSTR CRCL ORCL NFLX BABA COST LLY IBM DELL NOW CRWV RKLB SPCX SOFTBANK HYUNDAI KIOXIA MINIMAX ZHIPU CAMBRICON RIVN USAR GME HIMS DKNG LITE BX MRVL ZM EBAY BB WDC NOK BE AMAT GEV IREN NET CRWD RDDT AAOI MRNA BMNR CVX LRCX UMC TWST GLW RELIANCE TTWO PANW ICE NBIS STRC CXMT UNITREE SHEIN OURA JIO ANT'
}
const categoryByTicker=new Map(Object.entries(groups).flatMap(([group,list])=>list.split(' ').map(t=>[t,group])))
// Venue-specific classifications prevent aliases for unrelated native tokens or
// same-ticker products on unverified venues. Unknown assets remain Other.
const venueGroups={
 para:{crypto:'TOTAL2 OTHERS BTCD',stock:'AVGO COHR GLW CRDO LRCX NET STX IREN VST TER AAOI CIEN RDDT UNITREE CRWD MELI SMCI SOFI TTWO CIFR',etf:'IGV DRV GDX SMH'},
 io:{stock:'SNDK IONQ NBIS GPRO TCNT XIAOMI NVDA SKHX AAPL CRCL GOOGL MU META INTC OAI ANTH ANDURIL',etf:'EWY DRAM SOXL'}
}
const venueCategory=(dex,ticker)=>dex==='xyz'?categoryByTicker.get(ticker):Object.entries(Object.hasOwn(venueGroups,dex)?venueGroups[dex]:{}).find(([,list])=>list.split(' ').includes(ticker))?.[0]
const extraKnown={para:new Set(['10Y','2Y','30Y','ANTH']),mkts:new Set(['BVIV']),io:new Set(['OAI','ANTH'])}
export const marketCategories=['all','crypto','stock','index','etf','commodity','forex','economic','other']
// Hyperliquid prices allow at most five significant figures and at most
// maxDecimals-szDecimals decimals (6 for perps, 8 for spot); integer prices are
// always valid. The tick at the current price level is therefore exact, and is
// capped at 1 so the grid stays reciprocal-integer.
export function hyperliquidTickSize(price,szDecimals,maxDecimals=6){
 if(!Number.isFinite(price)||price<=0||!Number.isSafeInteger(szDecimals)||szDecimals<0||szDecimals>maxDecimals)return undefined
 const decimals=Math.min(maxDecimals-szDecimals,Math.max(0,4-Math.floor(Math.log10(price))))
 return Number('1e-'+decimals)
}
export function describeMarket(coin,context){
 if(isFinancial(coin))return describeFinancial(coin)
 if(isBinance(coin))return describeBinanceMarket(coin)
 if(isSpotMarket(coin))return {coin,dex:'',source:'spot',ticker:coin,pair:coin,category:'other',names:[],volume:null}
 const dex=marketDex(coin),ticker=marketTicker(coin),official=Object.hasOwn(XYZ_REFERENCES,coin)?XYZ_REFERENCES[coin]:null,category=dex?(official?.[2]??venueCategory(dex,ticker)??'other'):'crypto'
 // Never borrow a stock alias for a same-named native token.
 const names=(!dex&&category==='crypto'&&['BTC','ETH','SOL','HYPE','DOGE','BNB','XRP'].includes(ticker)||dex&&(category!=='other'||(Object.hasOwn(extraKnown,dex)&&extraKnown[dex].has(ticker))))?tickerAliases(ticker):[]
 const volume=Number(context?.dayNtlVlm)
 const number=key=>context?.[key]!=null&&Number.isFinite(Number(context[key]))?Number(context[key]):null
 const mark=number('markPx'),previous=number('prevDayPx')
 // Hyperliquid lists 1000x-unit perps as kPEPE, kBONK, kSHIB…; traders search the base asset name.
 const unit=!dex&&/^k[A-Z0-9]{2,}$/.test(ticker)?[ticker.slice(1)]:[]
 return {coin,dex,ticker,category,names:[...new Set([...(official?[official[0]]:[]),...names,...unit])],volume:context?.dayNtlVlm!=null&&Number.isFinite(volume)&&volume>=0?volume:null,
  change24h:mark!==null&&previous>0?(mark-previous)/previous*100:null,changeAmount24h:mark!==null&&previous>0?mark-previous:null,
  mark, referencePrice:number('oraclePx'), funding:number('funding'),openInterest:number('openInterest')}
}
export function readCatalog(raw,dex=''){
 const m=Array.isArray(raw)?raw[0]:raw,ctx=Array.isArray(raw)?raw[1]:null
 if(!Array.isArray(m?.universe)||ctx&&(!Array.isArray(ctx)||ctx.length!==m.universe.length))throw Error('invalid market catalog')
 return m.universe.flatMap((x,i)=>{
  if(x.isDelisted||typeof x.name!=='string'||marketDex(x.name)!==dex)return []
  const entry=describeMarket(x.name,ctx?.[i]),tickSize=hyperliquidTickSize(entry.mark,x.szDecimals)
  return [{...entry,...(tickSize===undefined?{}:{tickSize}),maxLeverage:Number.isFinite(x.maxLeverage)&&x.maxLeverage>0?x.maxLeverage:null,marginMode:x.onlyIsolated===true||['strictIsolated','noCross'].includes(x.marginMode)?'Isolated':x.onlyIsolated===false||x.marginMode==='cross'?'Cross margin available':null}]
 })
}
// A valid HIP-3 response may contain no active markets. Reject malformed or
// foreign-namespace entries rather than masking actual catalog failures.
export function isEmptyHip3Catalog(raw,dex){
 return typeof dex==='string'&&dex!==''&&dex!=='spot'&&Array.isArray(raw)&&Array.isArray(raw[0]?.universe)&&Array.isArray(raw[1])&&raw[0].universe.length===raw[1].length&&raw[0].universe.every(x=>x?.isDelisted===true&&typeof x.name==='string'&&marketDex(x.name)===dex)
}
// Spot universe names are exchange routing IDs, not display tickers.
export function readSpotCatalog(raw){
 const [meta,ctx]=Array.isArray(raw)?raw:[]
 if(!Array.isArray(meta?.universe)||!Array.isArray(meta.tokens)||!Array.isArray(ctx))throw Error('invalid spot catalog')
 const tokens=new Map(meta.tokens.map(t=>[t.index,t])),contexts=new Map(ctx.map(c=>[c.coin,c]))
 return meta.universe.flatMap(x=>{
  if(x.isDelisted||!isSpotMarket(x.name)||!Array.isArray(x.tokens)||x.tokens.length!==2)return []
  const [base,quote]=x.tokens.map(i=>tokens.get(i))
  if(typeof base?.name!=='string'||typeof quote?.name!=='string')return []
  const pair=base.name+'/'+quote.name,full=typeof base.fullName==='string'?base.fullName:'',volume=Number(contexts.get(x.name)?.dayNtlVlm)
  const stock=/xstock/i.test(full),category=/sp500|s&p\s*500|etf/i.test(full)?'etf':stock?'stock':'crypto'
  const names=[full,pair,...(/sp500|s&p\s*500/i.test(full)?tickerAliases('SP500'):[]),...(['BTC','ETH','SOL','HYPE','DOGE','BNB','XRP'].includes(base.name)&&category==='crypto'?tickerAliases(base.name):[])].filter(Boolean)
  const context=contexts.get(x.name),last=Number(context?.midPx),previous=Number(context?.prevDayPx)
  const tickSize=hyperliquidTickSize(last,base.szDecimals,8)
  return [{coin:x.name,dex:'',source:'spot',...(tickSize===undefined?{}:{tickSize}),ticker:base.name,tokenId:typeof base.tokenId==='string'?base.tokenId:null,pair,category,names,midPx:context?.midPx??null,circulatingSupply:context?.circulatingSupply??null,totalSupply:context?.totalSupply??null,volume:context?.dayNtlVlm!=null&&Number.isFinite(volume)&&volume>=0?volume:null,change24h:context?.midPx!=null&&context?.prevDayPx!=null&&Number.isFinite(last)&&previous>0?(last-previous)/previous*100:null,changeAmount24h:context?.midPx!=null&&context?.prevDayPx!=null&&Number.isFinite(last)&&previous>0?last-previous:null}]
 })
}
const categoryTerms={crypto:['crypto','cryptocurrency','加密货币','加密貨幣','加密'],stock:['stock','stocks','equity','equities','股票','美股'],index:['index','indices','指数','指數'],etf:['etf','基金'],commodity:['commodity','commodities','商品','大宗商品'],forex:['forex','fx','外汇','外匯'],other:['other','其他']}
const majorCrypto=new Set(['BTC','ETH','SOL','HYPE','DOGE','BNB','XRP'])
// Exact known Binance underlying identities, not suffix guessing. The caller
// still has to supply the actual active exchangeInfo entry and category.
const binanceEquityAliases={NVDA:'NVDA',AAPL:'AAPL',TSLA:'TSLA',MSFT:'MSFT',SPY:'SP500',QQQ:'XYZ100',NVDAB:'NVDA',AAPLB:'AAPL',TSLAB:'TSLA',MSFTB:'MSFT',SPYB:'SP500',QQQB:'XYZ100'}
function additionalBinanceAliases(entry,category){
 const ticker=entry.ticker
 if(category==='crypto'&&majorCrypto.has(ticker))return tickerAliases(ticker)
 if(category==='commodity'){const key={XAU:'GOLD',XAUT:'GOLD',PAXG:'GOLD',CL:'CL',NATGAS:'NATGAS',XAG:'SILVER'}[ticker];return key?localizedAliases(key):[]}
 if(category==='forex')return localizedAliases(ticker)
 if((category==='stock'||category==='etf')&&Object.hasOwn(binanceEquityAliases,ticker))return localizedAliases(binanceEquityAliases[ticker])
 return []
}
export function marketSearchFields(entry){
 if(isFinancial(entry.coin))return {id:entry.coin,ticker:entry.ticker,names:entry.names,tags:isScalarFinancial(entry.coin)?[financialSymbol(entry.coin).source,entry.category,'economic','macro','经济数据','經濟資料','reference']:['CBOE','index','indices','指数','指數','reference','volatility','恐慌指数','恐慌指數']}
 const coin=entry.coin,source=marketSource(coin),dex=marketDex(coin),spot=isSpotMarket(coin)||source==='binance-spot',binance=isBinance(coin),base=entry.ticker!=null&&entry.names!=null&&entry.category!=null?entry:describeMarket(coin),category=entry.category??base.category,pair=entry.pair??base.pair,quote=pair?.split('/')[1]
 return {id:coin,ticker:entry.ticker??base.ticker,names:[...(entry.names??base.names??[]),pair,...(binance?additionalBinanceAliases(base,category):[])],tags:[binance?'binance':'hyperliquid',binance?'币安':'Hyperliquid',binance?'幣安':'HL',dex,...(dex?['HIP-3','HIP3']:[]),...(spot?['spot','现货','現貨']:['perp','perps','perpetual','perpetuals','futures','永续','永續','合约','合約']),...(source==='binance-usdm'?['USDM','USD-M']:[]),...(categoryTerms[category]??[]),...localizedAliases(category),...localizedAliases(spot?'spot':'perp'),...currencyAliases(quote??(!spot&&!binance?'USD':''))]}
}

// A ticker hit (BONK/TRY) and an alias hit (kBONK for BONK) are the same intent:
// rank them together, then prefer Hyperliquid perps with traded volume.
const searchTier=rank=>rank===1||rank===2?1:rank
const isSpotLike=coin=>isSpotMarket(coin)||marketSource(coin)==='binance-spot'
export function searchMarkets(entries,{query='',category='all',type='all',favorites=[],recent=[],exclude=[],ranker}={}){
 const q=searchQuery(query),fav=new Set(favorites),rec=new Map(recent.map((c,i)=>[c,i])),omit=new Set(exclude)
 return entries.flatMap(e=>{
  if(!e||typeof e.coin!=='string'||omit.has(e.coin)||type!=='all'&&type!==(isFinancial(e.coin)?'reference':isSpotMarket(e.coin)||marketSource(e.coin)==='binance-spot'?'spot':'perp')||category!=='all'&&e.category!==category)return []
  const rank=ranker?ranker(q,e):q.compact?searchRank(q,marketSearchFields(e)):0
  if(rank===99)return []
  return [{...e,rank}]
 }).sort((a,b)=>searchTier(a.rank)-searchTier(b.rank)||Number(isBinance(a.coin))-Number(isBinance(b.coin))||Number(fav.has(b.coin))-Number(fav.has(a.coin))||(rec.get(a.coin)??9999)-(rec.get(b.coin)??9999)||Number(isSpotLike(a.coin))-Number(isSpotLike(b.coin))||Number(a.volume===0)-Number(b.volume===0)||a.rank-b.rank||(b.volume??-1)-(a.volume??-1)||a.coin.localeCompare(b.coin))
}
