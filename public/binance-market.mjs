import {intervals} from './market.mjs'

const routes={SPOT:{rest:'https://data-api.binance.vision/api/v3',ws:'wss://data-stream.binance.vision/ws'},USDM:{rest:'https://fapi.binance.com/fapi/v1',ws:'wss://fstream.binance.com/market/ws'}}
export const isBinance=coin=>typeof coin==='string'&&/^BINANCE:(SPOT|USDM):[\p{L}\p{N}]{2,30}$/u.test(coin)
export const parts=coin=>{if(!isBinance(coin))throw Error('invalid_binance_market');const [,kind,symbol]=coin.split(':');return {kind,symbol,...routes[kind]}}
// Exact listed-market identity snapshot, from Binance's public asset directory
// (tags bStocks/tCommodities, isLegalMoney, assetName/chineseName) and exchangeInfo.
// 2026-11-27. Do not infer traditional assets from ticker suffixes.
// Live futures underlyingType/underlyingSubType take precedence over the snapshot.
// No new runtime metadata requests; exchangeInfo remains availability authority.
const traditionalMarkets=Object.freeze({
 "BINANCE:SPOT:AAOIBUSDT":["AAOIB","USDT","stock",["Applied Optoelectronics (bStocks)"]],
 "BINANCE:SPOT:AAPLBUSDT":["AAPLB","USDT","stock",["Apple (bStocks)"]],
 "BINANCE:SPOT:ADBEBUSDT":["ADBEB","USDT","stock",["Adobe (bStocks)"]],
 "BINANCE:SPOT:AGPUBUSDT":["AGPUB","USDT","stock",["Axe Compute (bStocks)"]],
 "BINANCE:SPOT:ALABBUSDT":["ALABB","USDT","stock",["Astera Labs (bStocks)"]],
 "BINANCE:SPOT:AMATBUSDT":["AMATB","USDT","stock",["Applied Materials (bStocks)"]],
 "BINANCE:SPOT:AMCBUSDT":["AMCB","USDT","stock",["AMC Entertainment Holdings (bStocks)"]],
 "BINANCE:SPOT:AMDBUSDT":["AMDB","USDT","stock",["Advanced Micro Devices (bStocks)"]],
 "BINANCE:SPOT:AMZNBUSDT":["AMZNB","USDT","stock",["Amazon (bStocks)"]],
 "BINANCE:SPOT:ANTBUSDT":["ANTB","USDT","stock",["Anthropic (bStocks)"]],
 "BINANCE:SPOT:APPBUSDT":["APPB","USDT","stock",["Applovin Corp (bStocks)"]],
 "BINANCE:SPOT:ARMBUSDT":["ARMB","USDT","stock",["ARM (bStocks)"]],
 "BINANCE:SPOT:ARTYBUSDT":["ARTYB","USDT","etf",["iShares Future AI & Tech ETF（bStocks）"]],
 "BINANCE:SPOT:ASMLBUSDT":["ASMLB","USDT","stock",["ASML (bStocks)"]],
 "BINANCE:SPOT:ASTSBUSDT":["ASTSB","USDT","stock",["AST SpaceMobile (bStocks)"]],
 "BINANCE:SPOT:AVGOBUSDT":["AVGOB","USDT","stock",["Broadcom (bStocks)"]],
 "BINANCE:SPOT:AXTIBUSDT":["AXTIB","USDT","stock",["AXT (bStocks)"]],
 "BINANCE:SPOT:BABABUSDT":["BABAB","USDT","stock",["Alibaba (bStocks)"]],
 "BINANCE:SPOT:BBBUSDT":["BBB","USDT","stock",["Blackberry（bStocks）"]],
 "BINANCE:SPOT:BEBUSDT":["BEB","USDT","stock",["Bloom Energy (bStocks)"]],
 "BINANCE:SPOT:BMNRBUSDT":["BMNRB","USDT","stock",["BitMine Immersion Technologies (bStocks)"]],
 "BINANCE:SPOT:BNCBUSDT":["BNCB","USDT","stock",["BNB Standard Corporation (bStocks)"]],
 "BINANCE:SPOT:BOTBUSDT":["BOTB","USDT","stock",["RoboStrategy Inc (bStocks)"]],
 "BINANCE:SPOT:BRKBBUSDT":["BRKBB","USDT","stock",["Berkshire Hathaway (bStocks)"]],
 "BINANCE:SPOT:BSPBUSDT":["BSPB","USDT","stock",["Bending Spoons (bStocks）"]],
 "BINANCE:SPOT:CBRSBUSDT":["CBRSB","USDT","stock",["Cerebras (bStocks)"]],
 "BINANCE:SPOT:COHRBUSDT":["COHRB","USDT","stock",["Coherent (bStocks)"]],
 "BINANCE:SPOT:COINBUSDT":["COINB","USDT","stock",["Coinbase (bStocks)"]],
 "BINANCE:SPOT:CRCLBUSDT":["CRCLB","USDT","stock",["Circle Internet Group (bStocks)"]],
 "BINANCE:SPOT:CRDOBUSDT":["CRDOB","USDT","stock",["Credo Technology (bStocks)"]],
 "BINANCE:SPOT:CRMBUSDT":["CRMB","USDT","stock",["Salesforce (bStocks)"]],
 "BINANCE:SPOT:CRWDBUSDT":["CRWDB","USDT","stock",["CrowdStrike (bStocks)"]],
 "BINANCE:SPOT:CRWVBUSDT":["CRWVB","USDT","stock",["CoreWeave (bStocks)"]],
 "BINANCE:SPOT:CYPHBUSDT":["CYPHB","USDT","stock",["Cypherpunk Technologies (bStocks)"]],
 "BINANCE:SPOT:DELLBUSDT":["DELLB","USDT","stock",["Dell (bStocks)"]],
 "BINANCE:SPOT:DJTBUSDT":["DJTB","USDT","stock",["Trump Media & Technology Group (bStocks)"]],
 "BINANCE:SPOT:DRAMBUSDT":["DRAMB","USDT","etf",["Roundhill Memory ETF (bStocks)"]],
 "BINANCE:SPOT:EUREURI":["EUR","EURI","forex",["Euro","欧元","歐元"]],
 "BINANCE:SPOT:EURUSDC":["EUR","USDC","forex",["Euro","欧元","歐元"]],
 "BINANCE:SPOT:EURUSDT":["EUR","USDT","forex",["Euro","欧元","歐元"]],
 "BINANCE:SPOT:EWJBUSDT":["EWJB","USDT","etf",["iShares MSCI Japan ETF (bStocks)"]],
 "BINANCE:SPOT:EWTBUSDT":["EWTB","USDT","etf",["iShares MSCI Taiwan ETF (bStocks)"]],
 "BINANCE:SPOT:EWYBUSDT":["EWYB","USDT","etf",["iShares MSCI South Korea ETF (bStocks)"]],
 "BINANCE:SPOT:EWZBUSDT":["EWZB","USDT","etf",["iShares MSCI Brazil ETF (bStocks)"]],
 "BINANCE:SPOT:EWZSBUSDT":["EWZSB","USDT","etf",["iShares MSCI Brazil Small-Cap ETF (bStocks)"]],
 "BINANCE:SPOT:FLNCBUSDT":["FLNCB","USDT","stock",["Fluence Energy (bStocks)"]],
 "BINANCE:SPOT:FRHCBUSDT":["FRHCB","USDT","stock",["Freedom Holding Corp（bStocks）"]],
 "BINANCE:SPOT:FWDIBUSDT":["FWDIB","USDT","stock",["Forward Industries (bStocks)"]],
 "BINANCE:SPOT:GEVBUSDT":["GEVB","USDT","stock",["GE Vernova Inc (bStocks）"]],
 "BINANCE:SPOT:GLWBUSDT":["GLWB","USDT","stock",["Corning (bStocks)","康宁 (bStocks)"]],
 "BINANCE:SPOT:GMEBUSDT":["GMEB","USDT","stock",["GameStop (bStocks)"]],
 "BINANCE:SPOT:GOOGLBUSDT":["GOOGLB","USDT","stock",["Alphabet (bStocks)","谷歌 (bStocks)"]],
 "BINANCE:SPOT:GPROBUSDT":["GPROB","USDT","stock",["GoPro (bStocks)"]],
 "BINANCE:SPOT:GSBUSDT":["GSB","USDT","stock",["Goldman Sachs (bStocks)"]],
 "BINANCE:SPOT:HIMSBUSDT":["HIMSB","USDT","stock",["Hims & Hers (bStocks)"]],
 "BINANCE:SPOT:HOODBUSDT":["HOODB","USDT","stock",["Robinhood (bStocks)"]],
 "BINANCE:SPOT:HPEBUSDT":["HPEB","USDT","stock",["Hewlett Packard (bStocks)"]],
 "BINANCE:SPOT:IBITBUSDT":["IBITB","USDT","etf",["iShares Bitcoin Trust （bStocks）"]],
 "BINANCE:SPOT:IBMBUSDT":["IBMB","USDT","stock",["IBM (bStocks)"]],
 "BINANCE:SPOT:IGVBUSDT":["IGVB","USDT","etf",["iShares Expanded Tech-Software Sector ETF（bStocks）"]],
 "BINANCE:SPOT:INTCBUSDT":["INTCB","USDT","stock",["Intel (bStocks)","英特尔 (bStocks)"]],
 "BINANCE:SPOT:INTWBUSDT":["INTWB","USDT","etf",["GraniteShares 2X Long INTC ETF (bStocks)"]],
 "BINANCE:SPOT:IRENBUSDT":["IRENB","USDT","stock",["IREN Limited (bStocks)"]],
 "BINANCE:SPOT:IWMBUSDT":["IWMB","USDT","etf",["iShares Russell 2000 Index Fund (bStocks)"]],
 "BINANCE:SPOT:JPMBUSDT":["JPMB","USDT","stock",["JPMorgan Chase (bStocks)"]],
 "BINANCE:SPOT:KORUBUSDT":["KORUB","USDT","etf",["South Korea Bull 3X ETF (bStocks)"]],
 "BINANCE:SPOT:KSTRBUSDT":["KSTRB","USDT","etf",["KraneShares STAR Market 50 ETF (bStocks）"]],
 "BINANCE:SPOT:LITEBUSDT":["LITEB","USDT","stock",["Lumentum (bStocks)"]],
 "BINANCE:SPOT:LLYBUSDT":["LLYB","USDT","stock",["Eli Lilly (bStocks)"]],
 "BINANCE:SPOT:MDBBUSDT":["MDBB","USDT","stock",["Mongodb (bStocks)"]],
 "BINANCE:SPOT:MELIBUSDT":["MELIB","USDT","stock",["MercadoLibre (bStocks)"]],
 "BINANCE:SPOT:METABUSDT":["METAB","USDT","stock",["Meta (bStocks)"]],
 "BINANCE:SPOT:MRNABUSDT":["MRNAB","USDT","stock",["Moderna (bStocks)"]],
 "BINANCE:SPOT:MRVLBUSDT":["MRVLB","USDT","stock",["Marvell Technology (bStocks)"]],
 "BINANCE:SPOT:MSFTBUSDT":["MSFTB","USDT","stock",["Microsoft (bStocks)","微软 (bStocks)"]],
 "BINANCE:SPOT:MSTRBUSDT":["MSTRB","USDT","stock",["Strategy (bStocks)","微策略 (bStocks)"]],
 "BINANCE:SPOT:MUBUSDT":["MUB","USDT","stock",["Micron Technology (bStocks)","美光科技 (bStocks)"]],
 "BINANCE:SPOT:MUUBUSDT":["MUUB","USDT","etf",["Direxion MU Bull 2X ETF (bStocks)"]],
 "BINANCE:SPOT:MVLLBUSDT":["MVLLB","USDT","etf",["GraniteShares 2X Long MRVL ETF (bStocks)"]],
 "BINANCE:SPOT:NBISBUSDT":["NBISB","USDT","stock",["Nebius (bStocks)"]],
 "BINANCE:SPOT:NFLXBUSDT":["NFLXB","USDT","stock",["Netflix (bStocks)"]],
 "BINANCE:SPOT:NOKBUSDT":["NOKB","USDT","stock",["Nokia (bStocks)"]],
 "BINANCE:SPOT:NUBUSDT":["NUB","USDT","stock",["Nu Holdings (bStocks)"]],
 "BINANCE:SPOT:NVDABUSDT":["NVDAB","USDT","stock",["NVIDIA (bStocks)","英伟达 (bStocks)"]],
 "BINANCE:SPOT:ORCLBUSDT":["ORCLB","USDT","stock",["Oracle (bStocks)"]],
 "BINANCE:SPOT:PAXGBTC":["PAXG","BTC","commodity",["PAX Gold","Gold","黄金","黃金"]],
 "BINANCE:SPOT:PAXGTRY":["PAXG","TRY","commodity",["PAX Gold","Gold","黄金","黃金"]],
 "BINANCE:SPOT:PAXGU":["PAXG","U","commodity",["PAX Gold","Gold","黄金","黃金"]],
 "BINANCE:SPOT:PAXGUSD1":["PAXG","USD1","commodity",["PAX Gold","Gold","黄金","黃金"]],
 "BINANCE:SPOT:PAXGUSDC":["PAXG","USDC","commodity",["PAX Gold","Gold","黄金","黃金"]],
 "BINANCE:SPOT:PAXGUSDT":["PAXG","USDT","commodity",["PAX Gold","Gold","黄金","黃金"]],
 "BINANCE:SPOT:PDDBUSDT":["PDDB","USDT","stock",["PDD Holdings (bStocks)"]],
 "BINANCE:SPOT:PENGBUSDT":["PENGB","USDT","stock",["Penguin Solutions (bStocks）"]],
 "BINANCE:SPOT:PLTRBUSDT":["PLTRB","USDT","stock",["Palantir (bStocks)","帕兰泰尔 (bStocks)"]],
 "BINANCE:SPOT:PYPLBUSDT":["PYPLB","USDT","stock",["Paypal (bStocks)"]],
 "BINANCE:SPOT:QCOMBUSDT":["QCOMB","USDT","stock",["Qualcomm (bStocks)","高通 (bStocks)"]],
 "BINANCE:SPOT:QNTBUSDT":["QNTB","USDT","stock",["Quantinuum (bStocks)"]],
 "BINANCE:SPOT:QQQBUSDT":["QQQB","USDT","etf",["Invesco QQQ Trust (bStocks)","景顺 QQQ 信托 (bStocks)"]],
 "BINANCE:SPOT:RDDTBUSDT":["RDDTB","USDT","stock",["Reddit (bStocks)"]],
 "BINANCE:SPOT:RKLBBUSDT":["RKLBB","USDT","stock",["Rocket Lab (bStocks)"]],
 "BINANCE:SPOT:SECZBUSDT":["SECZB","USDT","stock",["Securitize (bStocks)"]],
 "BINANCE:SPOT:SHAZBUSDT":["SHAZB","USDT","stock",["SharonAI (bStocks)"]],
 "BINANCE:SPOT:SKDDBUSDT":["SKDDB","USDT","etf",["GraniteShares 2x Short SK Hynix Daily ETF (bStocks)"]],
 "BINANCE:SPOT:SKHYBUSDT":["SKHYB","USDT","stock",["SK Hynix (bStocks)","SK 海力士 (bStocks)"]],
 "BINANCE:SPOT:SKUUBUSDT":["SKUUB","USDT","etf",["GraniteShares 2x Long SK Hynix Daily ETF (bStocks)"]],
 "BINANCE:SPOT:SMCIBUSDT":["SMCIB","USDT","stock",["Super Micro Computer (bStocks)"]],
 "BINANCE:SPOT:SMHBUSDT":["SMHB","USDT","etf",["VanEck Semiconductor ETF (bStocks)"]],
 "BINANCE:SPOT:SNDKBUSDT":["SNDKB","USDT","stock",["SanDisk (bStocks)","闪迪 (bStocks)"]],
 "BINANCE:SPOT:SNXXBUSDT":["SNXXB","USDT","etf",["Tradr 2X Long SNDK ETF (bStocks)"]],
 "BINANCE:SPOT:SOXLBUSDT":["SOXLB","USDT","etf",["Semicon Bull 3X ETF (bStocks)"]],
 "BINANCE:SPOT:SOXSBUSDT":["SOXSB","USDT","etf",["Direxion Semiconductor Bear 3X ETF (bStocks)"]],
 "BINANCE:SPOT:SOXXBUSDT":["SOXXB","USDT","etf",["iShares Semiconductor ETF（bStocks）"]],
 "BINANCE:SPOT:SPCXBUSDT":["SPCXB","USDT","stock",["SpaceX (bStocks)","太空探索技术公司 (bStocks)"]],
 "BINANCE:SPOT:SPYBUSDT":["SPYB","USDT","etf",["SPY (bStocks)","标普500ETF (bStocks)"]],
 "BINANCE:SPOT:SQQQBUSDT":["SQQQB","USDT","etf",["ProShares UltraPro Short QQQ (bStocks)"]],
 "BINANCE:SPOT:STXBUSDT":["STXB","USDT","stock",["Seagate (bStocks)"]],
 "BINANCE:SPOT:TMFBUSDT":["TMFB","USDT","etf",["Direxion Daily 20 Year Treasury Bull 3X ETF (bStocks)"]],
 "BINANCE:SPOT:TQQQBUSDT":["TQQQB","USDT","etf",["ProShares UltraPro QQQ (bStocks)"]],
 "BINANCE:SPOT:TSLABUSDT":["TSLAB","USDT","stock",["Tesla (bStocks)","特斯拉 (bStocks)"]],
 "BINANCE:SPOT:TSMBUSDT":["TSMB","USDT","stock",["TSMC (bStocks)"]],
 "BINANCE:SPOT:USARBUSDT":["USARB","USDT","stock",["USA Rare Earth (bStocks)"]],
 "BINANCE:SPOT:USDEBUSDT":["USDEB","USDT","stock",["StablecoinX (bStocks)"]],
 "BINANCE:SPOT:UVXYBUSDT":["UVXYB","USDT","etf",["ProShares Ultra VIX Short-Term Futures ETF (bStocks)"]],
 "BINANCE:SPOT:VSTBUSDT":["VSTB","USDT","stock",["Vistra Corp (bStocks)"]],
 "BINANCE:SPOT:WDCBUSDT":["WDCB","USDT","stock",["Western Digital (bStocks)","西部数据 (bStocks)"]],
 "BINANCE:SPOT:WENBUSDT":["WENB","USDT","stock",["Wendy's (bStocks)"]],
 "BINANCE:SPOT:XAUTTRY":["XAUT","TRY","commodity",["Tether Gold","Gold","黄金","黃金"]],
 "BINANCE:SPOT:XAUTU":["XAUT","U","commodity",["Tether Gold","Gold","黄金","黃金"]],
 "BINANCE:SPOT:XAUTUSD1":["XAUT","USD1","commodity",["Tether Gold","Gold","黄金","黃金"]],
 "BINANCE:SPOT:XAUTUSDC":["XAUT","USDC","commodity",["Tether Gold","Gold","黄金","黃金"]],
 "BINANCE:SPOT:XAUTUSDT":["XAUT","USDT","commodity",["Tether Gold","Gold","黄金","黃金"]],
 "BINANCE:SPOT:ZMBUSDT":["ZMB","USDT","stock",["Zoom (bStocks)"]],
 "BINANCE:USDM:ALLUSDT":["ALL","USDT","index",["ALL Index","ALL 指数","ALL 指數"]],
 "BINANCE:USDM:BTCDOMUSDT":["BTCDOM","USDT","index",["Bitcoin Dominance Index","比特币主导率指数","比特幣主導率指數","BTC Dominance"]],
 "BINANCE:USDM:PAXGUSDT":["PAXG","USDT","commodity",["PAX Gold","Gold","黄金","黃金"]],
 "BINANCE:USDM:PREDICTUSDT":["PREDICT","USDT","other",["Predict"]],
 "BINANCE:USDM:XAUTUSDT":["XAUT","USDT","commodity",["Tether Gold","Gold","黄金","黃金"]]
})
export function describeBinanceMarket(coin,metadata){
 const {kind,symbol}=parts(coin),known=Object.hasOwn(traditionalMarkets,coin)?traditionalMarkets[coin]:null
 const base=metadata?.baseAsset??known?.[0]??symbol,quote=metadata?.quoteAsset??known?.[1]
 const exact=known&&base===known[0]&&quote===known[1]?known:null
 const type=String(metadata?.underlyingType??'').toUpperCase(),sub=new Set((metadata?.underlyingSubType??[]).map(x=>String(x).toLowerCase()))
 const category=kind==='USDM'&&(type==='INDEX'||sub.has('index'))?'index':kind==='USDM'&&(type==='PREMARKET'||sub.has('pre-market'))?'other':kind==='USDM'&&(type==='EQUITY'||type==='STOCK'||sub.has('stock'))?'stock':kind==='USDM'&&(type==='ETF'||sub.has('etf'))?'etf':kind==='USDM'&&(type==='COMMODITY'||sub.has('commodity'))?'commodity':kind==='USDM'&&(type==='FOREX'||sub.has('forex'))?'forex':exact?.[2]??'crypto'
 const tick=Number(metadata?.filters?.find(f=>f.filterType==='PRICE_FILTER')?.tickSize)
 return {coin,...(Number.isFinite(tick)&&tick>0?{tickSize:tick}:{}),source:kind==='SPOT'?'binance-spot':'binance-usdm',dex:'',ticker:base,pair:quote?base+'/'+quote:symbol,category,names:[...new Set([symbol,...(exact?.[3]??[])])],volume:null}
}
export function readBinanceCatalog(raw,kind){
 if(!routes[kind]||!Array.isArray(raw?.symbols))throw Error('invalid_binance_catalog')
 return raw.symbols.flatMap(x=>{
  if(x.status!=='TRADING'||kind==='SPOT'&&x.isSpotTradingAllowed===false||kind==='USDM'&&x.contractType!=='PERPETUAL'||!/^[\p{L}\p{N}]{2,30}$/u.test(x.symbol??'')||!x.baseAsset||!x.quoteAsset)return []
  return [describeBinanceMarket(`BINANCE:${kind}:${x.symbol}`,x)]
 })
}
export function binanceCandle(k,coin,period){
 // REST klines include actual quote asset volume at index 7. Websocket
 // klines expose the same exchange field as q; omit it when absent.
 const row=Array.isArray(k)?{t:k[0],o:k[1],h:k[2],l:k[3],c:k[4],v:k[5],T:k[6],q:k[7]}:{t:k.t,o:k.o,h:k.h,l:k.l,c:k.c,v:k.v,T:k.T,...(k.q===undefined?{}:{q:k.q})}
 return {...row,s:coin,i:period,confirmed:Array.isArray(k)?undefined:k.x===true}
}
export function binanceTrade(raw,coin,{aggregate=false}={}){
 parts(coin);const tid=Number(aggregate?raw?.a:raw?.id??raw?.t),time=Number(raw?.time??raw?.T),px=raw?.price??raw?.p,sz=raw?.qty??raw?.q,maker=raw?.m??raw?.isBuyerMaker
 if(!Number.isSafeInteger(tid)||tid<0||!Number.isSafeInteger(time)||time<=0||!Number.isFinite(Number(px))||Number(px)<=0||!Number.isFinite(Number(sz))||Number(sz)<=0||typeof maker!=='boolean')return null
 return {coin,time,tid,px:String(px),sz:String(sz),side:maker?'A':'B'}
}
export function createBinanceClient({fetcher=fetch,Socket=WebSocket,now=Date.now}={}){
 const catalogs=new Map(),pending=new Map(),last=new Map(),sockets=new Map(),queues=new Map(),blocked=new Map(),controllers=new Set(),publicReads=new Map()
 let generation=0,active=true,nextId=0
 const delay=ms=>new Promise(r=>setTimeout(r,ms))
 const inactive=()=>new DOMException('Binance market paused','AbortError')
 function queued(kind,url){
  const epoch=generation
  const job=(queues.get(kind)??Promise.resolve()).catch(()=>{}).then(async()=>{
   if(!active||epoch!==generation)throw inactive()
   const wait=Math.max(0,250-(now()-(last.get(kind)??0)),(blocked.get(kind)??0)-now())
   if(wait)await delay(wait)
   if(!active||epoch!==generation)throw inactive()
   const controller=new AbortController();controllers.add(controller);last.set(kind,now())
   try{
    const response=await fetcher(url,{signal:AbortSignal.any([controller.signal,AbortSignal.timeout(15000)]),credentials:'omit'})
    if(!response.ok){
     const error=Error('Binance HTTP '+response.status);error.status=response.status;error.retryAfter=response.headers.get('Retry-After')
     if(response.status===429||response.status===418){const seconds=Number(error.retryAfter);blocked.set(kind,now()+Math.max(response.status===418?60000:5000,Number.isFinite(seconds)?seconds*1000:0))}
     throw error
    }
    return await response.json()
   }finally{controllers.delete(controller)}
  })
  queues.set(kind,job);return job
 }
 // Exact concurrent public reads only: no additional TTL and no cross-epoch
 // reuse. A failed shared attempt leaves each joining caller its original
 // queued request opportunity, under the same rate limit and cooldown.
 function sharedRead(kind,url){
  const epoch=generation,key=JSON.stringify([epoch,kind,url]),prior=publicReads.get(key)
  if(prior)return prior.then(raw=>structuredClone(raw),error=>{if(!active||epoch!==generation)throw error;return queued(kind,url)})
  const task=queued(kind,url).finally(()=>{if(publicReads.get(key)===task)publicReads.delete(key)})
  publicReads.set(key,task);return task
 }
 async function request(coin,period,startTime,endTime){
  const {kind,symbol,rest}=parts(coin);if(!Object.hasOwn(intervals,period))throw Error('unsupported_binance_period')
  const key=JSON.stringify([coin,period,startTime,endTime]);if(pending.has(key))return pending.get(key)
  const epoch=generation
  const task=(async()=>{
   const result=[];let cursor=Math.max(0,Math.floor(startTime)),end=Math.floor(endTime)
   // Spot supports 1000 at weight 2; USD-M supports 1000 at the same
   // weight 5 as 500. Use the smallest limit covering the remaining
   // interval, without changing the existing maximum of 5000 rows.
   // All supported intervals are fixed-length, including Monday weeks.
   const ms=intervals[period],anchor=period==='1w'?345600000:0
   for(let page=0;page<10&&cursor<=end&&result.length<5000;page++){
    if(!active||epoch!==generation)throw inactive()
    const count=Math.floor((end-anchor)/ms)-Math.ceil((cursor-anchor)/ms)+1
    const limit=Math.max(1,Math.min(1000,5000-result.length,count))
    const params=new URLSearchParams({symbol,interval:period,limit:String(limit),startTime:String(cursor),endTime:String(end)})
    const raw=await queued(kind,`${rest}/klines?${params}`)
    if(!Array.isArray(raw)||raw.length>limit)throw Error('invalid_binance_klines')
    result.push(...raw.map(k=>binanceCandle(k,coin,period)));if(raw.length<limit)break
    const next=Number(raw.at(-1)[0])+ms;if(!Number.isSafeInteger(next)||next<=cursor)break
    cursor=next
   }
   return result
  })().finally(()=>{if(pending.get(key)===task)pending.delete(key)});pending.set(key,task);return task
 }
 async function catalog(kind){
  if(!routes[kind])throw Error('invalid_binance_kind');const old=catalogs.get(kind);if(old&&now()-old.at<300000)return old.rows
  const key='catalog:'+kind;if(pending.has(key))return pending.get(key)
  const url=`${routes[kind].rest}/exchangeInfo`,epoch=generation
  const task=(async()=>{
   let raw
   if(kind==='SPOT'){
    // CHATS lists only TRADING symbols and never consumes permissionSets.
    // Keep the original default permission scope and the local validator.
    try{raw=await queued(kind,url+'?showPermissionSets=false&symbolStatus=TRADING')}
    catch(e){
     // Older endpoints may reject the optional documented parameters.
     // Do not retry a rate limit, timeout or cancellation as a full read.
     if(!active||epoch!==generation||![400,422].includes(e?.status))throw e
     raw=await queued(kind,url)
    }
   }else raw=await queued(kind,url)
   const rows=readBinanceCatalog(raw,kind)
   if(!active||epoch!==generation)throw inactive()
   catalogs.set(kind,{at:now(),rows});return rows
  })().finally(()=>{if(pending.get(key)===task)pending.delete(key)})
  pending.set(key,task);return task
 }
 // Only distinct watched/visible symbols are requested, using the existing throttled queue.
 const statsCache=new Map()
 async function stats(coin,readTicker){
  const {kind,symbol,rest}=parts(coin),old=statsCache.get(coin)
  if(old&&now()-old.statsAt<300000)return old
  const key='stats:'+coin;if(pending.has(key))return pending.get(key)
  const number=v=>v!==null&&v!==undefined&&v!==''&&Number.isFinite(Number(v))?Number(v):null
  const task=(async()=>{
   const ticker=await (readTicker?readTicker():queued(kind,rest+'/ticker/24hr?symbol='+encodeURIComponent(symbol)))
   if(ticker?.symbol!==symbol)throw Error('invalid_binance_ticker')
   const result={change24h:number(ticker.priceChangePercent),changeAmount24h:number(ticker.priceChange),volume:number(ticker.quoteVolume),volumeUnit:'',statsAt:now(),high24h:number(ticker.highPrice),low24h:number(ticker.lowPrice)}
   if(kind==='USDM'){
    const [premium,oi]=await Promise.allSettled([queued(kind,rest+'/premiumIndex?symbol='+encodeURIComponent(symbol)),queued(kind,rest+'/openInterest?symbol='+encodeURIComponent(symbol))])
    if(premium.status==='fulfilled'&&premium.value?.symbol===symbol){result.mark=number(premium.value.markPrice);result.referencePrice=number(premium.value.indexPrice);result.funding=number(premium.value.lastFundingRate);result.nextFundingTime=number(premium.value.nextFundingTime)}
    if(oi.status==='fulfilled'&&oi.value?.symbol===symbol)result.openInterest=number(oi.value.openInterest)
   }
   statsCache.set(coin,result);return result
  })().finally(()=>{if(pending.get(key)===task)pending.delete(key)})
  pending.set(key,task);return task
 }
 // Spot's documented symbols parameter accepts 1–20 symbols at the same
 // weight as one single-symbol ticker. Retain individual validation/cache,
 // the same queue, and the original single-symbol fallback on partial results.
 function statsMany(coins){
  const epoch=generation,reads=new Map(),eligible=[...new Set(coins)].filter(coin=>{
   const {kind}=parts(coin),old=statsCache.get(coin)
   return kind==='SPOT'&&!(old&&now()-old.statsAt<300000)&&!pending.has('stats:'+coin)
  })
  for(let i=0;i<eligible.length;i+=20){
   const group=eligible.slice(i,i+20);if(group.length<2)continue
   const symbols=group.map(coin=>parts(coin).symbol),rest=routes.SPOT.rest
   const batch=queued('SPOT',rest+'/ticker/24hr?'+new URLSearchParams({symbols:JSON.stringify(symbols)}))
   group.forEach((coin,j)=>{
    const symbol=symbols[j],single=()=>{if(!active||epoch!==generation)throw inactive();return queued('SPOT',rest+'/ticker/24hr?symbol='+encodeURIComponent(symbol))}
    reads.set(coin,()=>batch.then(raw=>{
     const matches=Array.isArray(raw)?raw.filter(x=>x?.symbol===symbol):[]
     return matches.length===1?matches[0]:single()
    },error=>{
     // The rate-limit response belongs to the first queued call. Other
     // symbols retain their independent attempt after the existing cooldown.
     if(error?.name==='AbortError'||j===0&&[418,429].includes(error?.status))throw error
     return single()
    }))
   })
  }
  return coins.map(coin=>stats(coin,reads.get(coin)))
 }
 async function book(coin,depth=false){const {kind,symbol,rest}=parts(coin);if(depth){const raw=await sharedRead(kind,rest+'/depth?symbol='+encodeURIComponent(symbol)+'&limit=20');if(!Array.isArray(raw?.bids)||!Array.isArray(raw?.asks))throw Error('invalid_binance_book');return {...raw,time:raw.E??raw.T??now()}}const raw=await sharedRead(kind,rest+'/ticker/bookTicker?symbol='+encodeURIComponent(symbol));if(raw?.symbol!==symbol)throw Error('invalid_binance_book');return raw}
 async function derivativesHistory(coin,startTime,endTime){const {kind,symbol,rest}=parts(coin);if(kind!=='USDM')throw Error('invalid derivatives market');const q=new URLSearchParams({symbol,startTime:String(startTime),endTime:String(endTime),limit:'200'});return Promise.allSettled([sharedRead(kind,rest+'/fundingRate?'+q),sharedRead(kind,'https://fapi.binance.com/futures/data/openInterestHist?'+q+'&period=1h')])}
 function drop(kind){
  const item=sockets.get(kind);if(!item)return
  sockets.delete(kind);clearTimeout(item.timer);clearTimeout(item.flushTimer);clearInterval(item.idleTimer);item.socket?.close()
 }
 function flush(item){
  if(item.socket?.readyState!==1||item.flushTimer)return
  const remove=[...item.sent].filter(x=>!item.wanted.has(x)),add=[...item.wanted.keys()].filter(x=>!item.sent.has(x))
  if(!remove.length&&!add.length)return
  const params=(remove.length?remove:add).slice(0,200),method=remove.length?'UNSUBSCRIBE':'SUBSCRIBE'
  try{item.socket.send(JSON.stringify({method,params,id:++nextId}));for(const p of params)remove.length?item.sent.delete(p):item.sent.add(p)}
  catch{item.socket.close();return}
  item.flushTimer=setTimeout(()=>{item.flushTimer=null;flush(item)},300)
 }
 function open(kind,item){
  if(!active||sockets.get(kind)!==item||!item.wanted.size)return
  const socket=new Socket(kind==='USDM-RAW'?'wss://fstream.binance.com/public/ws':routes[kind].ws);item.socket=socket;item.sent=new Set()
  socket.onopen=()=>{if(sockets.get(kind)===item&&item.socket===socket){item.lastData=now();item.onReady?.(kind);clearInterval(item.idleTimer);item.idleTimer=setInterval(()=>{if(item.socket===socket&&now()-item.lastData>90000)socket.close()},30000);flush(item)}}
  socket.onmessage=e=>{if(sockets.get(kind)!==item||item.socket!==socket)return;try{
   const msg=JSON.parse(e.data),payload=msg.data??msg,k=payload.k
   if(msg.code!==undefined){socket.close();return}
   const stream=k?.s?.toLowerCase()+'@kline_'+k?.i,spec=item.wanted.get(stream)
   if(spec&&k.s===spec.symbol&&k.i===spec.period){item.attempt=0;item.lastData=now();item.onCandle(binanceCandle(k,spec.coin,spec.period))}
   const tradeSpec=item.wanted.get(payload.s?.toLowerCase()+'@trade')
   if(tradeSpec&&payload.s===tradeSpec.symbol&&payload.e==='trade'){const trade=binanceTrade(payload,tradeSpec.coin);if(trade){item.attempt=0;item.lastData=now();item.onTrade?.(trade)}}
  }catch{}}
  socket.onclose=()=>{if(sockets.get(kind)!==item||item.socket!==socket)return
   clearTimeout(item.flushTimer);clearInterval(item.idleTimer);item.idleTimer=null;item.flushTimer=null;item.socket=null;item.onDisconnect?.(kind)
   if(active&&item.wanted.size)item.timer=setTimeout(()=>{item.timer=null;open(kind,item)},Math.min(30000,1000*2**Math.min(item.attempt++,5))+Math.random()*500)
  }
  socket.onerror=()=>socket.close()
 }
 function sync(specs,onCandle,tradeCoins=[],onTrade=null,onDisconnect=null,onReady=null){
  if(!active)return
  const groups=new Map()
  for(const spec of specs){if(!isBinance(spec.coin)||!Object.hasOwn(intervals,spec.period))continue
   const {kind,symbol}=parts(spec.coin),group=groups.get(kind)??new Map();groups.set(kind,group)
   if(group.size<1024)group.set(symbol.toLowerCase()+'@kline_'+spec.period,{...spec,symbol})
  }
  for(const coin of tradeCoins){if(!isBinance(coin))continue;const {kind,symbol}=parts(coin),route=kind==='USDM'?'USDM-RAW':kind,group=groups.get(route)??new Map();groups.set(route,group);if(group.size<1024)group.set(symbol.toLowerCase()+'@trade',{coin,symbol})}
  for(const kind of sockets.keys())if(!groups.has(kind))drop(kind)
  for(const [kind,wanted] of groups){
   let item=sockets.get(kind)
   if(!item){item={wanted,onCandle,onTrade,onDisconnect,onReady,attempt:0,timer:null,flushTimer:null,socket:null,sent:new Set()};sockets.set(kind,item);open(kind,item)}
   else {item.wanted=wanted;item.onCandle=onCandle;item.onTrade=onTrade;item.onDisconnect=onDisconnect;item.onReady=onReady;flush(item)}
  }
 }
 async function recentTrades(coin){const {kind,symbol,rest}=parts(coin),path='trades';const params=new URLSearchParams({symbol,limit:'1000'});const raw=await sharedRead(kind,`${rest}/${path}?${params}`);if(!Array.isArray(raw))throw Error('invalid_binance_trades');return raw.map(row=>binanceTrade(row,coin)).filter(Boolean)}
 async function historicalAggregateTrades(coin,startTime,endTime){
  const {kind,symbol,rest}=parts(coin)
  if(!Number.isSafeInteger(startTime)||!Number.isSafeInteger(endTime)||startTime<0||endTime<=startTime||endTime-startTime>3600000)throw Error('Choose a UTC interval of at most one hour')
  if(kind==='USDM'&&startTime<now()-48*3600000)throw Error('Binance USD-M API aggregate history is limited to the latest 48 hours')
  const result=[];let fromId=null
  for(let page=0;page<25;page++){
   const params=new URLSearchParams({symbol,limit:'1000'})
   if(fromId===null){params.set('startTime',String(startTime));params.set('endTime',String(endTime))}
   else params.set('fromId',String(fromId))
   const raw=await sharedRead(kind,`${rest}/aggTrades?${params}`)
   if(!Array.isArray(raw))throw Error('invalid_binance_aggregate_trades')
   const rows=raw.map(x=>binanceTrade(x,coin,{aggregate:true}))
   // Spot and USD-M aggregate responses share a, T, p, q and m fields.
   if(rows.some(x=>!x)||raw.some(x=>!Number.isSafeInteger(Number(x.a))))throw Error('invalid_binance_aggregate_trades')
   for(const row of rows)if(row.time>=startTime&&row.time<=endTime)result.push({...row,coin})
   if(raw.length<1000||Number(raw.at(-1).T)>endTime)break
   fromId=Number(raw.at(-1).a)+1
   if(!Number.isSafeInteger(fromId))throw Error('invalid_binance_aggregate_id')
   if(page===24)throw Error('Aggregate interval exceeds the 25,000 event limit; choose a shorter interval')
  }
  return {trades:result,source:kind==='SPOT'?'Binance Spot public aggTrades (aggregated; separate from raw trade IDs)':'Binance USD-M public aggTrades (aggregated; separate from raw trade IDs)',startTime,endTime}
 }
 function pause(){if(!active)return;active=false;generation++;for(const kind of sockets.keys())drop(kind);for(const controller of controllers)controller.abort();pending.clear();publicReads.clear()}
 function resume(){active=true}
 function close(){pause()}
 return {request,catalog,stats,statsMany,book,derivativesHistory,recentTrades,historicalAggregateTrades,sync,close,pause,resume}
}
