import {searchIdentity as normalize,searchQuery,searchRank} from '../search-match.mjs'
import {tickerAliases} from '../market-catalog.mjs'
import {localizedAliases,currencyAliases} from '../search-aliases.mjs'
// Search handoff only: never treat an unauthenticated symbol as listed or tradable.
export const PROVIDERS=Object.freeze(['oanda','alpaca'])
export function cleanSearch(value){
 return typeof value==='string'?value.normalize('NFKC').replace(/[\u0000-\u001f\u007f]/g,'').trim().slice(0,80):''
}
export function setupHref(provider,query=''){
 if(!PROVIDERS.includes(provider))throw Error('invalid_provider')
 const params=new URLSearchParams({provider}),q=cleanSearch(query)
 if(q)params.set('symbol',q)
 return '/traditional/?'+params.toString()
}
const aliases=Object.freeze({
 oanda:Object.freeze({'GOLD':'XAUUSD','黄金':'XAUUSD','黃金':'XAUUSD','金':'XAUUSD','SILVER':'XAGUSD','白银':'XAGUSD','白銀':'XAGUSD','銀':'XAGUSD','EURO':'EURUSD','欧元':'EURUSD','歐元':'EURUSD'}),
 alpaca:Object.freeze({'NVIDIA':'NVDA','英伟达':'NVDA','英偉達':'NVDA','APPLE':'AAPL','苹果':'AAPL','蘋果':'AAPL','TESLA':'TSLA','特斯拉':'TSLA','MICROSOFT':'MSFT','微软':'MSFT','微軟':'MSFT','SPDR S&P 500 ETF':'SPY','INVESCO QQQ':'QQQ'})
})
export function providerQuery(provider,query){
 let q=cleanSearch(query)
 if(provider==='oanda')q=q.replace(/^(?:OANDA:|xyz:)/i,'')
 if(provider==='alpaca')q=q.replace(/^(?:NASDAQ|NYSE|AMEX|ARCA|NYSEARCA|BATS|IEX|SIP|ALPACA):/i,'')
 return aliases[provider]?.[q.toUpperCase()]??q
}
export function searchIdentity(value){return normalize(cleanSearch(value))}
const providerOf=e=>e.id?.startsWith('OANDA:')||e.symbol?.includes('_')?'oanda':'alpaca'
function providerFields(e,provider){
 const symbol=e.symbol,fx=provider==='oanda',base=fx?symbol.split('_')[0]:symbol,quote=fx?symbol.split('_')[1]:'',metal=['XAU','XAG'].includes(base),category=fx?(e.category??(metal?'commodity':'forex')):'equity'
 const exactAliases=Object.entries(aliases[provider]??{}).filter(([,v])=>searchIdentity(v)===searchIdentity(symbol)).map(([k])=>k)
 const fxBase=base==='XAU'?'GOLD':base==='XAG'?'SILVER':base
 // Use issuer aliases only for the explicitly known equities, never commodity
 // ticker aliases for a similarly named listed stock (e.g. CL is Colgate).
 const equities=['NVDA','AAPL','TSLA','MSFT','AMZN','GOOGL','META','AMD','INTC','MU','TSM','ASML','ARM','QCOM','PLTR','COIN','HOOD','MSTR','CRCL','ORCL','NFLX','BABA','COST','LLY','IBM','DELL']
 const names=fx?[...exactAliases,...localizedAliases(fxBase),e.name]:[...exactAliases,...(equities.includes(symbol)?tickerAliases(symbol):[]),...((symbol==='SPY'&&/S&P\s*500/i.test(e.name??''))?localizedAliases('SP500'):[]),e.name]
 return {id:e.id??symbol,ticker:symbol,names:[symbol,...names],tags:[provider,e.exchange,base,quote,...(fx?currencyAliases(quote):[]),...(fx?category==='commodity'?['commodity','metal','metals','商品','贵金属','貴金屬','CFD','差价合约','差價合約',...localizedAliases('commodity'),...localizedAliases('cfd')]:['forex','fx','外汇','外匯','currency',...localizedAliases('forex')]:['stock','stocks','equity','equities','股票','美股',...localizedAliases('stock')]),...(fx?[]:/\bETF\b|exchange.traded fund/i.test(e.name??'')?['ETF','基金',...localizedAliases('etf')]:[])]}

}
export function matchingMarkets(entries,query,provider){
 const q=searchQuery(cleanSearch(query));if(!q.compact)return entries
 return entries.map((e,i)=>({e,i,rank:searchRank(q,providerFields(e,provider??providerOf(e)))})).filter(x=>x.rank!==99).sort((a,b)=>a.rank-b.rank||a.i-b.i).map(x=>x.e)
}
export function requestedMarket(entries,query){
 const q=searchIdentity(query)
 if(!q)return null
 return entries.find(e=>searchIdentity(e.symbol)===q)??entries.find(e=>searchIdentity(e.name)===q)??null
}
