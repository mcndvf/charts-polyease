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
export function searchIdentity(value){return cleanSearch(value).toUpperCase().replace(/[\s_/.-]/g,'')}
export function matchingMarkets(entries,query){
 const q=searchIdentity(query)
 if(!q)return entries
 return entries.filter(e=>searchIdentity(e.symbol).includes(q)||searchIdentity(e.name).includes(q))
}
export function requestedMarket(entries,query){
 const q=searchIdentity(query)
 if(!q)return null
 return entries.find(e=>searchIdentity(e.symbol)===q)??entries.find(e=>searchIdentity(e.name)===q)??null
}
