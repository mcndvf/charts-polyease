const periods=Object.freeze({'1m':['M1','1Min',60000],'5m':['M5','5Min',300000],'15m':['M15','15Min',900000],'1h':['H1','1Hour',3600000],'4h':['H4','4Hour',14400000],'1d':['D','1Day',86400000],'1w':['W','1Week',604800000]})
const num=x=>typeof x==='number'||typeof x==='string'&&x.trim()?Number(x):NaN
const stamp=x=>typeof x==='string'?Date.parse(x):NaN
const validSymbol=(p,s)=>p==='oanda'?/^[A-Z]{2,8}_[A-Z]{2,8}$/.test(s):/^[A-Z][A-Z0-9.-]{0,14}$/.test(s)
const makeURL=(base,path,params={})=>{const u=new URL(path,base);for(const [k,v] of Object.entries(params))u.searchParams.set(k,String(v));return u}
function normalize(rows){
 const by=new Map()
 for(const row of rows){
  const {timestamp:t,open:o,high:h,low:l,close:c,volume:v}=row
  if(!Number.isSafeInteger(t)||t<0||![o,h,l,c,v].every(Number.isFinite)||l<=0||l>Math.min(o,c)||h<Math.max(o,c)||v<0)throw Error('invalid_data')
  if(by.has(t)&&JSON.stringify(by.get(t))!==JSON.stringify(row))throw Error('invalid_data')
  by.set(t,row)
 }
 return [...by.values()].sort((a,b)=>a.timestamp-b.timestamp)
}
const bar=(t,o,h,l,c,v,complete=null)=>({timestamp:stamp(t),open:num(o),high:num(h),low:num(l),close:num(c),volume:num(v),complete})
function pricing(t,b,a){const time=stamp(t),bid=num(b),ask=num(a);if(!Number.isSafeInteger(time)||!Number.isFinite(bid)||!Number.isFinite(ask)||bid<=0||ask<bid)throw Error('invalid_data');return {time,bid,ask,mid:(bid+ask)/2}}
export function createDirectMarket({provider,environment,token,key,secret,feed='iex',fetcher=fetch,now=Date.now}){
 if(!['oanda','alpaca'].includes(provider)||!['practice','live'].includes(environment)||!['iex','sip'].includes(feed))throw Error('invalid_config')
 const fx=provider==='oanda',credential=x=>typeof x==='string'&&x.trim().length>0
 if(fx?!credential(token):!credential(key)||!credential(secret))throw Error('missing_credentials')
 const base=fx?(environment==='live'?'https://api-fxtrade.oanda.com':'https://api-fxpractice.oanda.com'):'https://data.alpaca.markets'
 const assets=environment==='live'?'https://api.alpaca.markets':'https://paper-api.alpaca.markets'
 const headers=fx?{Authorization:'Bearer '+token.trim()}:{'APCA-API-KEY-ID':key.trim(),'APCA-API-SECRET-KEY':secret.trim()}
 const aborter=new AbortController()
 let calls=[],cooldown=0,account=null,closed=false
 async function get(u){
  if(closed)throw Error('disconnected')
  const t=now();calls=calls.filter(x=>t-x<60000)
  if(t<cooldown||calls.length>=120)throw Error('rate_limited')
  calls.push(t)
  let r;try{r=await fetcher(u,{method:'GET',headers,credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal:AbortSignal.any([aborter.signal,AbortSignal.timeout(15000)])})}catch{throw Error(closed?'disconnected':'network_or_cors')}
  if(r.status===429){cooldown=now()+60000;throw Error('rate_limited')}
  if(!r.ok)throw Error('provider_'+r.status)
  try{return await r.json()}catch{throw Error('invalid_data')}
 }
 const ident=s=>fx?'OANDA:'+s+':MID':'ALPACA:'+feed.toUpperCase()+':'+s+':TRADE:RAW'
 function check(s){if(!validSymbol(provider,s))throw Error('invalid_symbol')}
 return {
  close(){closed=true;aborter.abort();for(const k of Object.keys(headers))delete headers[k];account=null},
  async catalog(){
   if(fx){
    const a=await get(makeURL(base,'/v3/accounts'))
    if(!Array.isArray(a.accounts)||!a.accounts.length||!/^\d[\d-]{2,39}$/.test(a.accounts[0]?.id??''))throw Error('no_account')
    account=a.accounts[0].id
    const data=await get(makeURL(base,'/v3/accounts/'+account+'/instruments'))
    if(!Array.isArray(data.instruments))throw Error('invalid_data')
    return data.instruments.filter(x=>validSymbol(provider,x.name)&&['CURRENCY','METAL'].includes(x.type)).map(x=>({symbol:x.name,name:String(x.displayName??x.name),category:x.type==='METAL'?'commodity':'forex',id:ident(x.name)}))
   }
   const data=await get(makeURL(assets,'/v2/assets',{status:'active',asset_class:'us_equity'}))
   if(!Array.isArray(data))throw Error('invalid_data')
   return data.filter(x=>validSymbol(provider,x.symbol)&&x.status==='active'&&x.class==='us_equity'&&x.exchange!=='OTC').map(x=>({symbol:x.symbol,name:String(x.name??x.symbol),category:'equity',exchange:x.exchange,id:ident(x.symbol)}))
  },
  async candles(symbol,period,count=500){
   check(symbol);if(!Object.hasOwn(periods,period)||!Number.isInteger(count)||count<1||count>1000)throw Error('invalid_range')
   const [fxFrame,stockFrame,ms]=periods[period]
   if(fx){
    const data=await get(makeURL(base,'/v3/instruments/'+symbol+'/candles',{granularity:fxFrame,price:'M',count,smooth:false,dailyAlignment:17,alignmentTimezone:'America/New_York',weeklyAlignment:'Friday'}))
    if(data.instrument!==symbol||data.granularity!==fxFrame||!Array.isArray(data.candles)||data.candles.length>count)throw Error('invalid_data')
    return normalize(data.candles.map(x=>bar(x.time,x.mid?.o,x.mid?.h,x.mid?.l,x.mid?.c,x.volume,x.complete===true)))
   }
   // Request recent actual trade bars, not synthetic continuous sessions.
   const end=now(),start=Math.max(0,end-count*ms*(period==='1d'||period==='1w'?2:5))
   const data=await get(makeURL(base,'/v2/stocks/'+encodeURIComponent(symbol)+'/bars',{timeframe:stockFrame,start:new Date(start).toISOString(),end:new Date(end).toISOString(),feed,adjustment:'raw',sort:'desc',limit:count}))
   if(data.symbol!==symbol||!(data.bars===null||Array.isArray(data.bars))||(data.bars?.length??0)>count)throw Error('invalid_data')
   return normalize((data.bars??[]).map(x=>bar(x.t,x.o,x.h,x.l,x.c,x.v)))
  },
  async quote(symbol){
   check(symbol)
   if(fx){
    if(!account)throw Error('no_account')
    const data=await get(makeURL(base,'/v3/accounts/'+account+'/pricing',{instruments:symbol}))
    if(!Array.isArray(data.prices))throw Error('invalid_data')
    const x=data.prices.find(p=>p.instrument===symbol);if(!x)return null
    return {...pricing(x.time,x.bids?.[0]?.price,x.asks?.[0]?.price),tradeable:x.status==='tradeable'}
   }
   const data=await get(makeURL(base,'/v2/stocks/quotes/latest',{symbols:symbol,feed}))
   const x=data.quotes?.[symbol];return x?pricing(x.t,x.bp,x.ap):null
  }
 }
}
