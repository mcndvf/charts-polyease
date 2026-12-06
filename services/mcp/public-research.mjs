import {isFinancial,isScalarFinancial,financialSymbol,financialPeriod} from '../../public/financial-symbols.mjs';
// Isolated public MCP: static product facts, fixed public links, bounded
// computation on caller-provided OHLCV. No accounts, credentials, wallet,
// exchange API, private files, arbitrary URLs, persistent sessions or storage.
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {Server,createMcpHandler,legacyStatelessFallback,PROTOCOL_VERSION_META_KEY} from '@modelcontextprotocol/server';
import {pathToFileURL} from 'node:url';
import {createSnapshot} from '../../public/research.mjs';
import {calculateIndicator,INDICATOR_VERSION} from '../../public/indicators.mjs';
import {market,isSpotMarket} from '../../public/market.mjs';
import {describeMarket,searchMarkets,marketDex} from '../../public/market-catalog.mjs';
import {parts,isBinance} from '../../public/binance-market.mjs';
import {DIRECT_INFO} from '../../public/market-transport.mjs';
import {routingSnapshot,indicatorNames,indicatorGroups,prepareParams,indicatorPage,indicatorInfo,reading,marketPage} from './shared-catalog.mjs';
import {normalizeCondition,conditionSeries,conditionResults,conditionsHit} from '../../public/conditions.mjs';
import {historyRange} from '../../public/history-archive.mjs';
import {observations,parseCSV,CURRENCIES} from '../../public/macro/data.mjs';
import {buildDeepLink,DEEPLINK_PERIODS,coinFromIdentity} from '../../public/deeplink.mjs';
import {assetTools,assetCall} from './asset-tools.mjs';
const ORIGIN='https://chats.polyease.app', VERSION='2025-11-25',MAX=192000;
const charts=['BTC','ETH','SOL','HYPE','xyz:GOLD'],periods=['1m','5m','15m','1h','4h','1d','1w'];
const guides={features:'/features/',comparison:'/compare/tradingview/',pine:'/pine-script/',migration:'/tradingview-migration/',hyperliquid:'/hyperliquid-charts/'};
const obj=(properties,required=Object.keys(properties))=>({type:'object',properties,required,additionalProperties:false});
const enumeration=(values)=>({type:'string',enum:values});
const number={type:'number'};
const bar=obj({timestamp:{type:'integer'},open:number,high:number,low:number,close:number,volume:number,turnover:number},['timestamp','open','high','low','close','volume']);
const identity={type:'string',maxLength:120,description:'Exchange routing ID or canonical CHATS market ID. Availability is not verified by MCP.'};
const supportedIndicators=indicatorNames;
const indicatorName={type:'string',maxLength:64,description:'Shared indicator code; discover using list_indicators and get_indicator_info.'};
const paramsSchema={type:'array',maxItems:8,items:{type:'number',minimum:-500,maximum:500}};
const indicatorInput=obj({coin:identity,period:enumeration(periods),indicator:indicatorName,length:{type:'integer',minimum:2,maximum:200},params:paramsSchema,bars:{type:'array',minItems:2,maxItems:500,items:bar}},['coin','period','indicator','bars']);
const dataAccessInput=obj({coin:identity,operation:enumeration(['catalog','quote','candles','observations']),period:enumeration(periods),limit:{type:'integer',minimum:2,maximum:500}},['coin','operation']);
const batchItem=obj({indicator:indicatorName,length:{type:'integer',minimum:2,maximum:200},params:paramsSchema},['indicator']);
const batchInput=obj({coin:identity,period:enumeration(periods),bars:indicatorInput.properties.bars,indicators:{type:'array',minItems:1,maxItems:8,items:batchItem}});
const catalogItem=obj({coin:identity,ticker:{type:'string',maxLength:40},pair:{type:'string',maxLength:80},category:enumeration(['crypto','stock','index','etf','commodity','forex','economic','other']),names:{type:'array',maxItems:8,items:{type:'string',maxLength:80}}},['coin']);
const pageFields={offset:{type:'integer',minimum:0,maximum:100000},limit:{type:'integer',minimum:1,maximum:50}};
const marketFilters={...pageFields,catalogMode:enumeration(['merge','caller_only']),query:{type:'string',maxLength:120},catalog:{type:'array',maxItems:500,items:catalogItem},category:enumeration(['all','crypto','stock','index','etf','commodity','forex','economic','other']),type:enumeration(['all','spot','perp','reference']),provider:enumeration(['all','hyperliquid','binance-spot','binance-usdm','financial'])};
const searchInput=obj(marketFilters,['query']);
const condition=obj({indicator:indicatorName,params:paramsSchema,field:{type:'string',maxLength:64},op:enumeration(['gte','lte','crossUp','crossDown']),threshold:number},['indicator','field','op','threshold']);
const scanInput=obj({markets:{type:'array',minItems:1,maxItems:8,items:obj({coin:identity,period:enumeration(periods),bars:indicatorInput.properties.bars})},conditions:{type:'array',minItems:1,maxItems:4,items:condition},mode:enumeration(['all','any'])},['markets','conditions']);
const goodPage=a=>(a.offset===undefined||Number.isInteger(a.offset)&&a.offset>=0&&a.offset<=100000)&&(a.limit===undefined||Number.isInteger(a.limit)&&a.limit>=1&&a.limit<=50);
const goodParams=a=>a.params===undefined||Array.isArray(a.params)&&a.params.length<=8&&a.params.every(x=>Number.isFinite(x)&&Math.abs(x)<=500);
const goodBar=b=>permitted(b,['timestamp','open','high','low','close','volume'],['turnover'])&&Object.values(b).every(Number.isFinite)&&b.low>=1e-12&&b.high<=1e12&&b.volume<=1e15&&(b.turnover===undefined||b.turnover<=1e18);
const goodBars=bars=>Array.isArray(bars)&&bars.length>=2&&bars.length<=500&&bars.every(goodBar);
const pagingOut={total:{type:'integer'},offset:{type:'integer'},nextOffset:{type:['integer','null']}};

const outputSchema={type:'object',additionalProperties:true};
const str={type:'string'}, arr={type:'array',items:{type:'object'}}, map={type:'object'};
const outputSchemas={product_guide:obj({summary:str,url:str}),search_markets:obj({scope:str,markets:arr,...pagingOut}),list_markets:obj({scope:str,markets:arr,...pagingOut}),list_indicators:obj({engineVersion:str,indicators:arr,...pagingOut}),get_indicator_info:map,list_market_sources:map,scan_markets:map,get_market_info:obj({market:map,availability:str,url:str,catalog:{type:['object','null']}}),open_chart:obj({market:map,availability:str,url:str}),get_indicators:{...outputSchema,properties:{source:str,asOf:{type:'integer'},asOfUtc:str,market:map,period:str,indicator:str,params:{type:'array',items:{type:'number'}},length:{type:['integer','null']},value:{type:['number','null']},values:map,barCount:{type:'integer'},engineVersion:str,url:str},required:['source','asOf','asOfUtc','market','period','indicator','params','length','value','values','barCount','engineVersion','url']},get_market_data_access:obj({market:map,operation:str,mode:str,request:map,normalization:str,quota:str,url:str}),get_indicators_batch:obj({market:map,period:str,source:str,asOf:{type:'integer'},asOfUtc:str,barCount:{type:'integer'},engineVersion:str,indicators:arr,url:str}),get_reference_rates:obj({source:str,currency:str,base:str,retrievedAt:str,asOf:str,sha256:str,sourceUrl:str,observations:arr,disclaimer:str})};
const tools=[
 ['product_guide','Look up published CHATS charting capabilities and limitations, not investment advice.',obj({topic:enumeration(Object.keys(guides))})],
 ['search_markets','Search website routing snapshot plus optional caller catalog, or only caller entries with catalogMode=caller_only. Caller entries are unverified by MCP.',searchInput],
 ['list_markets','Page through website routing identities or only supplied catalog entries. Neither is a live listing verified by MCP.',obj(marketFilters,[])],
 ['list_market_sources','Describe the fixed provider discovery requests used by the website, including dynamic HIP-3 venues, and authorized shared-data boundaries.',obj({},[])],
 ['list_indicators','Discover all 503 distinct shared algorithms by category/name, paginated. MA is an alias of SMA.',obj({query:{type:'string',maxLength:100},group:enumeration(['all',...indicatorGroups]),...pageFields},[])],
 ['get_indicator_info','Get actual shared-engine parameter defaults, accepted ranges, output fields, input requirements and usage.',obj({indicator:indicatorName})],
 ['scan_markets','Screen up to eight caller-supplied completed market snapshots with up to four shared-engine threshold or crossing conditions; no upstream market requests. Maximum 1,200 candles total.',scanInput],
 ['get_market_info','Describe a chart routing identity and its provider; not a verified listing or live quote.',obj({coin:identity})],
 ['open_chart','Return a public chart link for a routing identity; browser verifies actual availability. Never places orders.',obj({coin:identity,period:enumeration(DEEPLINK_PERIODS)})],
 ['get_indicators','Compute descriptive indicators from completed caller-supplied OHLCV. Timestamp is Unix milliseconds; length or params is optional (engine defaults). No live exchange data.',indicatorInput],
 ['get_market_data_access','Return the same fixed public provider API request used by the CHATS website. The caller executes it directly under its own provider quota; this tool does not fetch or return exchange prices.',dataAccessInput],
 ['get_market_data_access_batch','Plan up to 16 direct provider requests for multiple markets; execute each distinct request once and reuse its response for all mapped items. No server relay.',obj({items:{type:'array',minItems:1,maxItems:16,items:dataAccessInput}})],
 ['get_indicators_batch','Calculate up to eight indicators on the same completed caller-supplied OHLCV in one request, reusing one validated snapshot.',batchInput],
 ['get_reference_rates','Read authorized ECB daily euro reference observations with source and full metadata; not executable prices or OHLCV.',obj({currency:enumeration(CURRENCIES),limit:{type:'integer',minimum:1,maximum:30}},['currency'])]
].map(([name,description,inputSchema])=>({name,description,inputSchema,outputSchema:outputSchemas[name],annotations:{readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false}})).concat(assetTools);
const instructions='PolyEase Charts (CHATS) is an independent multi-market charting and trading analysis platform for supported crypto, stock-linked assets, forex, metals and financial indices. Hyperliquid is one supported venue. Read-only chart guides, website market routing snapshot, published asset identity and event facts, caller-supplied bounded analysis, and attributed ECB daily reference rates. Direct provider request descriptions are available; the caller executes them under its own quota. No server-relayed exchange prices, transactions, account or wallet data. Exchange availability and redistribution rights are not inferred.';
const serverInfo={name:'polyease-public-research',version:'1.4.1'};
const allowedCoin=(value)=>{
 if(typeof value!=='string'||value.length>120)return null;
 const alias={'ECONOMICS:USCPI':'BLS:CUUR0000SA0','FRED:UNRATE':'BLS:LNS14000000','ECONOMICS:USUR':'BLS:LNS14000000','FRED:CPIAUCSL':'BLS:CUSR0000SA0','FRED:PAYEMS':'BLS:CES0000000001'};
 const coin=coinFromIdentity(Object.hasOwn(alias,value)?alias[value]:value);
 return coin&&(isSpotMarket(coin)||/^[A-Za-z0-9._-]{1,40}$/.test(coin)||/^[A-Za-z0-9_-]{1,32}:[A-Za-z0-9._-]{1,40}$/.test(coin)||isBinance(coin))?coin:null;
};
const chartLink=(coin,period)=>{const u=new URL(buildDeepLink({coin,period:isFinancial(coin)&&!financialPeriod(coin,period)?financialSymbol(coin).nativePeriod:period,view:'live'}),ORIGIN);u.searchParams.set('utm_source','charts-mcp');return u.href};
const permitted=(a,required,optional=[])=>a&&typeof a==='object'&&!Array.isArray(a)&&required.every(k=>Object.hasOwn(a,k))&&Object.keys(a).every(k=>required.includes(k)||optional.includes(k));
const failureCodes=new WeakMap();
const failure=(code,message)=>{const result={isError:true,content:[{type:'text',text:JSON.stringify({code,message})}]};failureCodes.set(result,code);return result};
const success=result=>({content:[{type:'text',text:JSON.stringify(result)}],structuredContent:result});
const refDir='/opt/charts-public-mcp/reference';
async function referenceRates(currency,limit,now){
 const record=JSON.parse(await readFile(refDir+'/'+currency+'.json','utf8'));
 if(record.source!=='ECB statistics'||!Number.isSafeInteger(record.retrievedAt)||record.retrievedAt>now+60000||now-record.retrievedAt>3*3600000||typeof record.raw!=='string'||record.raw.length>2*1024*1024||createHash('sha256').update(record.raw).digest('hex')!==record.sha256)throw Error('reference_unavailable');
 const rows=parseCSV(record.raw);
 if(!rows.length||rows.length>250||rows.some(r=>r.OBS_CONF!=='F'||r.SOURCE_AGENCY!=='4F0'||r.EXR_TYPE!=='SP00'||r.EXR_SUFFIX!=='A'||!r.TITLE?.includes('ECB reference exchange rate')))throw Error('reference_unavailable');
 const obs=observations(record.raw,currency);
 return {source:'ECB statistics',currency,base:'EUR',retrievedAt:new Date(record.retrievedAt).toISOString(),asOf:obs.at(-1).date,sha256:record.sha256,sourceUrl:ORIGIN+'/gateway/ecb/'+currency,observations:obs.slice(-limit),disclaimer:'Daily reference rates; not live or executable prices. Source: ECB statistics.'};
}
const facts={
 features:'Guest chart access is free; up to 16 panes, supported indicators, drawing tools and replay. Exchange fees and provider charges are separate.',
 comparison:'CHATS is focused on supported Hyperliquid and crypto markets. It does not claim complete TradingView market, feed or Pine parity.',
 pine:'Supported scripts and libraries can be imported and tested. Compatibility depends on syntax, data, libraries and execution settings.',
 migration:'Assisted import of supported watchlists, indicators and workspace packages. Ambiguous entries require review; no unattended TradingView account access.',
 hyperliquid:'Charting for supported spot, perpetual and HIP-3 markets; exact availability is checked in the browser.'
};
const exact=(a,keys)=>a&&typeof a==='object'&&!Array.isArray(a)&&Object.keys(a).length===keys.length&&keys.every(k=>Object.hasOwn(a,k));
async function callTool(name,a={},now=Date.now()){
 if(!tools.some(t=>t.name===name))return failure('unknown_tool','Unknown public tool');
 try{
  if(assetTools.some(t=>t.name===name)){
   if([a.coin,...(Array.isArray(a.coins)?a.coins:[])].some(c=>isFinancial(allowedCoin(c))))return failure('financial_reference','Use get_market_info and get_market_data_access for registered financial references.');
   const r=await assetCall(name,a,now,{allowedCoin,chartLink});
   return r.error?failure(r.error.code,r.error.message):success(r);
  }
  let result;
  if(name==='product_guide'){
   if(!exact(a,['topic'])||!Object.hasOwn(guides,a.topic))return failure('invalid_topic','Choose a documented guide topic.');
   result={summary:facts[a.topic],url:ORIGIN+guides[a.topic]};
  }
  if(name==='list_indicators'){
   if(!permitted(a,[],['query','group','offset','limit'])||!goodPage(a)||a.query!==undefined&&(typeof a.query!=='string'||a.query.length>100)||a.group!==undefined&&!['all',...indicatorGroups].includes(a.group))return failure('invalid_page','Invalid indicator query, group or pagination.');
   result=indicatorPage(a);
  }
  if(name==='get_indicator_info'){
   if(!exact(a,['indicator'])||!supportedIndicators.includes(a.indicator))return failure('unknown_indicator','Discover a valid shared indicator code first.');
   result=indicatorInfo(a.indicator);
  }
  if(name==='list_market_sources'){
   if(!exact(a,[]))return failure('invalid_input','No arguments expected.');
   const hl=body=>({method:'POST',url:DIRECT_INFO,headers:{'Content-Type':'application/json'},body});
   result={mode:'caller_direct',sources:[{provider:'Hyperliquid',discovery:hl({type:'perpDexs'}),requests:[hl({type:'metaAndAssetCtxs'}),hl({type:'spotMetaAndAssetCtxs'})],hip3:'For each returned non-null dex name, request metaAndAssetCtxs with that dex. Use active universe and exact routing identities.'},{provider:'Binance Spot',request:{method:'GET',url:parts('BINANCE:SPOT:BTCUSDT').rest+'/exchangeInfo?showPermissionSets=false'}},{provider:'Binance USD-M',request:{method:'GET',url:parts('BINANCE:USDM:BTCUSDT').rest+'/exchangeInfo'}},{provider:'CBOE',mode:'shared public financial gateway',url:ORIGIN+'/gateway/financial/catalog'},{provider:'ECB',mode:'shared public gateway',tool:'get_reference_rates'},{provider:'OANDA / Alpaca',mode:'user-authorized browser only',url:ORIGIN+'/data/'}],note:'Cache and deduplicate direct calls under your own provider quota. For current provider listings, supply normalized entries with catalogMode=caller_only in batches of up to 500; page within each batch or merge results client-side. Never infer active listings from the static snapshot. Respect applicable rights; MCP does not relay exchange data or credentials.'};
  }
  if(name==='search_markets'||name==='list_markets'){
   if(!permitted(a,name==='search_markets'?['query']:[],['query','catalog','catalogMode','limit','offset','category','type','provider'])||!goodPage(a)||a.catalogMode!==undefined&&!['merge','caller_only'].includes(a.catalogMode)||a.catalogMode==='caller_only'&&!Array.isArray(a.catalog)||a.query!==undefined&&(typeof a.query!=='string'||a.query.length>120)||a.catalog!==undefined&&(!Array.isArray(a.catalog)||a.catalog.length>500)||a.category!==undefined&&!marketFilters.category.enum.includes(a.category)||a.type!==undefined&&!marketFilters.type.enum.includes(a.type)||a.provider!==undefined&&!marketFilters.provider.enum.includes(a.provider))return failure('invalid_search','Supply bounded filters and optional caller catalog.');
   const entries=a.catalogMode==='caller_only'?new Map():new Map([...routingSnapshot].filter(([coin])=>allowedCoin(coin)));
   for(const c of a.catalogMode==='caller_only'?[]:charts)if(!entries.has(c))entries.set(c,{...describeMarket(c),catalogSource:'fixed shortcut'});
   for(const e of a.catalog??[]){
    if(!permitted(e,['coin'],['ticker','pair','category','names'])||!allowedCoin(e.coin)||['ticker','pair'].some(k=>e[k]!==undefined&&(typeof e[k]!=='string'||!(/^[\p{L}\p{N}._@:/-]{1,80}$/u).test(e[k]))))return failure('invalid_catalog','Supply valid routing IDs and optional ticker or pair.');
    if(e.category!==undefined&&!marketFilters.category.enum.slice(1).includes(e.category)||e.names!==undefined&&(!Array.isArray(e.names)||e.names.length>8||e.names.some(n=>typeof n!=='string'||n.length>80)))return failure('invalid_catalog','Invalid caller category or aliases.');
    const coin=allowedCoin(e.coin);
    entries.set(coin,{...describeMarket(coin),...(e.ticker?{ticker:e.ticker}:{}),...(e.pair?{pair:e.pair}:{}),...(e.category?{category:e.category}:{}),...(e.names?{names:[...describeMarket(coin).names,...e.names]}:{}),catalogSource:'caller supplied; unverified'});
   }
   const {entries:page,...paging}=marketPage(entries,{...a,limit:a.limit??20});
   result={scope:a.catalogMode==='caller_only'?'caller catalog only; not exchange-verified by MCP':'website routing snapshot plus optional caller catalog; not live listing',...paging,markets:page.map(e=>({coin:e.coin,marketId:market(e.coin).id,ticker:e.ticker,pair:e.pair??null,category:e.category,source:e.catalogSource,catalogDate:e.catalogDate??null,availability:isScalarFinancial(e.coin)?'registered read-only economic observation; verify snapshot at gateway':isFinancial(e.coin)?'registered read-only daily index; verify snapshot at gateway':'not exchange-verified; check provider',url:chartLink(e.coin,'1h')}))};
  }
  if(name==='get_market_info'||name==='open_chart'){
   const keys=name==='open_chart'?['coin','period']:['coin'];
   if(!exact(a,keys)||!allowedCoin(a.coin)||name==='open_chart'&&!DEEPLINK_PERIODS.includes(a.period))return failure('invalid_market','Supply a valid exchange routing identity and supported period.');
   const coin=allowedCoin(a.coin);
   if(isFinancial(coin)&&name==='open_chart'&&!financialPeriod(coin,a.period))return failure('unsupported_financial_period','Supported reference periods: '+financialSymbol(coin).periods.join(', ')+'.');
   const e=routingSnapshot.get(coin);
   result={market:market(coin),availability:isScalarFinancial(coin)?'registered read-only economic observation; not a tradable contract or live quote':isFinancial(coin)?'registered read-only daily index; not a tradable contract or live quote':'checked by website; not exchange-verified',url:chartLink(coin,a.period??'1h'),...(name==='get_market_info'?{catalog:e?{ticker:e.ticker,pair:e.pair??null,category:e.category,names:e.names,catalogDate:e.catalogDate,source:e.catalogSource}:null}:{})};
  }
  if(['get_indicators','get_indicators_batch','scan_markets'].includes(name)&&[a.coin,...(Array.isArray(a.markets)?a.markets.map(m=>m?.coin):[])].some(c=>isFinancial(allowedCoin(c))))return failure('financial_reference','Financial reference observations have no trade volume; use the financial history endpoint rather than OHLCV analysis tools.');
  if(name==='get_indicators'){
   if(!permitted(a,['coin','period','indicator','bars'],['length','params'])||!allowedCoin(a.coin)||!periods.includes(a.period)||!supportedIndicators.includes(a.indicator)||a.length!==undefined&&(!Number.isInteger(a.length)||a.length<2||a.length>200)||!goodParams(a)||a.length!==undefined&&a.params!==undefined||!goodBars(a.bars))return failure('invalid_input','Supply valid bounded completed OHLCV; choose either length or params.');
   let params;try{params=prepareParams(a.indicator,a.params??(a.length===undefined?undefined:[a.length]))}catch{return failure('invalid_indicator_params','Parameters are not valid for the selected indicator.')}
   let snap;try{snap=await createSnapshot({coin:allowedCoin(a.coin),period:a.period},a.bars,{capturedAt:now,source:'file'})}catch{return failure('invalid_candles','OHLCV is invalid, overlapping, or future-dated.')}
   if(snap.metadata.gaps.length||snap.rows.length!==a.bars.length)return failure('incomplete_candles','Only contiguous completed candles are accepted.');
   const r=reading(snap,a.indicator,params),values=r.values;
   if(r.status==='missing_required_data')return failure('missing_required_data','AVP requires actual quote turnover on every candle.');
   if(r.status!=='ok'&&a.indicator==='RSI')return failure('insufficient_history','No finite RSI output on the last completed candle.');
   if(r.status!=='ok')return failure('no_finite_output','No finite output on the last completed candle; may be warm-up or no confirmed event.');
   result={source:'caller-supplied completed candles, not exchange-verified',asOf:snap.metadata.lastClose,asOfUtc:new Date(snap.metadata.lastClose).toISOString(),market:snap.metadata.market,period:a.period,indicator:a.indicator,params,length:a.length??null,value:values.p0??null,values,barCount:snap.rows.length,engineVersion:INDICATOR_VERSION,url:chartLink(allowedCoin(a.coin),a.period)};
  }
  if(name==='get_market_data_access'){
   if(!permitted(a,['coin','operation'],['period','limit'])||!allowedCoin(a.coin)||!['catalog','quote','candles','observations'].includes(a.operation)||a.operation==='observations'&&(!isScalarFinancial(allowedCoin(a.coin))||a.period!==undefined||a.limit!==undefined&&(!Number.isInteger(a.limit)||a.limit<2||a.limit>500))||a.operation==='candles'&&(!periods.includes(a.period)||a.limit!==undefined&&(!Number.isInteger(a.limit)||a.limit<2||a.limit>500))||!['candles','observations'].includes(a.operation)&&(a.period!==undefined||a.limit!==undefined))return failure('invalid_data_access','Choose a routing identity and operation; candles requires period, optional limit 2–500.');
   const coin=allowedCoin(a.coin),period=a.period??'1h',count=a.limit??100,op=a.operation;
   let request,normalization;
   if(isScalarFinancial(coin)){
    if(op==='candles')return failure('unsupported_financial_period','Scalar economic data has no OHLCV. Use observations.');
    request={method:'GET',url:ORIGIN+(op==='observations'?'/gateway/financial/history?id='+encodeURIComponent(coin)+'&limit='+count:'/gateway/financial/catalog')};
    normalization=financialSymbol(coin).source+' original official observations; value and period are not OHLCV. Keep missing and preliminary status, units, and capturedAt. Historical observation periods do not establish release availability.';
   }else if(isFinancial(coin)){
    if(op==='candles'&&period!=='1d')return failure('unsupported_financial_period','The gateway returns native daily observations only.');
    request={method:'GET',url:ORIGIN+(op==='candles'?'/gateway/financial/history?id='+encodeURIComponent(coin)+'&limit='+count:'/gateway/financial/catalog')};
    normalization='Read official CBOE historical observations, not executable prices. The catalogue returns latest and previous daily observations and capturedAt. No volume is supplied; invalid_ohlc rows must not be treated as valid candles.';
   }else if(isBinance(coin)){
    const {symbol,rest}=parts(coin);
    const url=new URL(rest+(op==='catalog'?'/exchangeInfo':op==='quote'?'/ticker/24hr':'/klines'));
    if(op!=='catalog')url.searchParams.set('symbol',symbol);else if(coin.startsWith('BINANCE:SPOT:'))url.searchParams.set('showPermissionSets','false');
    if(op==='candles'){const {end,ms}=historyRange({coin,period},now,500);for(const [k,v] of Object.entries({interval:period,limit:count,startTime:end+1-count*ms,endTime:end}))url.searchParams.set(k,String(v));}
    request={method:'GET',url:url.href};
    normalization=op==='catalog'?'Filter active symbols from symbols; retain exact BINANCE:SPOT or BINANCE:USDM routing identity. For USD-M select PERPETUAL contracts.':op==='quote'?'Confirm returned symbol; lastPrice is last trade, not a mark price. Preserve exchange timestamps.':'Rows: [openTime,open,high,low,close,volume,closeTime,...]. Convert numeric strings; include only elapsed closeTime, send timestamp=openTime in milliseconds and optional actual quote turnover from index 7.';
   }else{
    const dex=marketDex(coin),spot=isSpotMarket(coin);let body;
    if(op==='candles'){const {end,ms}=historyRange({coin,period},now,500);body={type:'candleSnapshot',req:{coin,interval:period,startTime:end+1-count*ms,endTime:end}};normalization='Confirm s=coin and i=period. Map t/o/h/l/c/v to timestamp/open/high/low/close/volume; convert numeric strings and accept only elapsed T.';}
    else{body=spot?{type:'spotMetaAndAssetCtxs'}:{type:'metaAndAssetCtxs',...(dex?{dex}:{})};normalization=spot?'Use universe tokens and matching context coin; retain exact spot routing ID, not a guessed ticker.':op==='catalog'?'Use active universe entries from the requested venue. For additional HIP-3 venues, use the provider documented perpDexs request.':'Match universe index to asset context; markPx is mark price, not last trade. Record retrieval time.';}
    request={method:'POST',url:DIRECT_INFO,headers:{'Content-Type':'application/json'},body};
   }
   result={market:market(coin),operation:op,mode:isFinancial(coin)?'shared financial snapshot; caller reads CHATS gateway':'caller_direct; no server relay or exchange data returned',request,normalization,quota:'Use the caller network and applicable provider rights. Cache and deduplicate requests; respect provider weights, Retry-After and cooldown. Do not retry through other IPs to evade limits.',url:chartLink(coin,period)};
  }
  if(name==='get_market_data_access_batch'){
   if(!exact(a,['items'])||!Array.isArray(a.items)||a.items.length<1||a.items.length>16)return failure('invalid_batch','Supply 1–16 market data requests.');
   const requests=[],items=[],seen=new Map();
   for(const item of a.items){
    const r=await callTool('get_market_data_access',item,now);
    if(r.isError)return failure('invalid_batch_item','Invalid market data request at index '+items.length+'.');
    const {request,quota,...details}=r.structuredContent,key=JSON.stringify(request);
    if(!seen.has(key)){seen.set(key,requests.length);requests.push(request)}
    items.push({...details,requestIndex:seen.get(key)});
   }
   result={mode:'caller_direct; no server relay or exchange data returned',requests,items,requestedCount:items.length,uniqueRequestCount:requests.length,savedRequests:items.length-requests.length,quota:'Execute each indexed request once, reuse its response for mapped items, cache completed candles and venue metadata, respect provider weights and Retry-After/cooldown. Do not retry through other IPs to evade limits.'};
  }
  if(name==='get_indicators_batch'){
   if(!exact(a,['coin','period','bars','indicators'])||!allowedCoin(a.coin)||!periods.includes(a.period)||!goodBars(a.bars)||!Array.isArray(a.indicators)||a.indicators.length<1||a.indicators.length>8)return failure('invalid_batch','Supply 2–500 completed OHLCV and 1–8 indicator specifications.');
   const specs=[];
   for(const spec of a.indicators){
    if(!permitted(spec,['indicator'],['length','params'])||!supportedIndicators.includes(spec.indicator)||spec.length!==undefined&&(!Number.isInteger(spec.length)||spec.length<2||spec.length>200)||!goodParams(spec)||spec.length!==undefined&&spec.params!==undefined)return failure('invalid_indicator_params','Invalid batch indicator specification.');
    try{specs.push({indicator:spec.indicator,params:prepareParams(spec.indicator,spec.params??(spec.length===undefined?undefined:[spec.length]))})}catch{return failure('invalid_indicator_params','Parameters are not valid for the selected indicator.')}
   }
   let snap;try{snap=await createSnapshot({coin:allowedCoin(a.coin),period:a.period},a.bars,{capturedAt:now,source:'file'})}catch{return failure('invalid_candles','OHLCV is invalid, overlapping, or future-dated.')}
   if(snap.metadata.gaps.length||snap.rows.length!==a.bars.length)return failure('incomplete_candles','Only contiguous completed candles are accepted.');
   const memo=new Map(),indicators=specs.map(({indicator,params})=>{const k=JSON.stringify([indicator,params]);if(!memo.has(k))memo.set(k,reading(snap,indicator,params));return memo.get(k)});
   result={market:snap.metadata.market,period:a.period,source:'caller-supplied completed candles, not exchange-verified',asOf:snap.metadata.lastClose,asOfUtc:new Date(snap.metadata.lastClose).toISOString(),barCount:snap.rows.length,engineVersion:INDICATOR_VERSION,indicators,url:chartLink(allowedCoin(a.coin),a.period)};
  }
  if(name==='scan_markets'){
   if(!permitted(a,['markets','conditions'],['mode'])||!Array.isArray(a.markets)||a.markets.length<1||a.markets.length>8||!Array.isArray(a.conditions)||a.conditions.length<1||a.conditions.length>4||a.mode!==undefined&&!['all','any'].includes(a.mode)||a.markets.some(m=>!exact(m,['coin','period','bars'])||!allowedCoin(m.coin)||!periods.includes(m.period)||!goodBars(m.bars))||a.markets.reduce((n,m)=>n+m.bars.length,0)>1200)return failure('invalid_scan','Supply up to 8 market snapshots, 1200 total completed candles and 4 conditions.');
   const conditions=[];
   for(const c of a.conditions){
    if(!permitted(c,['indicator','field','op','threshold'],['params'])||!goodParams(c)||typeof c.field!=='string'||!Number.isFinite(c.threshold))return failure('invalid_condition','Invalid condition fields.');
    try{const params=c.indicator==='close'?[]:prepareParams(c.indicator,c.params);conditions.push(normalizeCondition({...c,params},{maxPeriod:500}));}catch{return failure('invalid_condition','Unknown indicator, parameter or output field.')}
   }
   const rows=[],seen=new Set();
   for(const m of a.markets){
    const coin=allowedCoin(m.coin),key=coin+'|'+m.period;if(seen.has(key))return failure('duplicate_market','Duplicate market and period.');seen.add(key);
    let snap;try{snap=await createSnapshot({coin,period:m.period},m.bars,{capturedAt:now,source:'file'})}catch{return failure('invalid_candles','Invalid completed market candles.')}
    if(snap.metadata.gaps.length||snap.rows.length!==m.bars.length)return failure('incomplete_candles','Only contiguous completed candles are accepted.');
    const memo=new Map(),series=conditionSeries(snap.rows,conditions,snap.metadata.interval,(r,n,p,i)=>{const k=JSON.stringify([n,p]);if(!memo.has(k))memo.set(k,n==='AVP'&&r.some(b=>b.turnover===undefined)?r.map(()=>({})):calculateIndicator(r,n,p,i));return memo.get(k);});
    const evidence=conditionResults(snap.rows,conditions,series,snap.rows.length-1,snap.metadata.interval);
    rows.push({market:snap.metadata.market,period:m.period,asOf:snap.metadata.lastClose,conditions:evidence,matched:conditionsHit(evidence,a.mode??'all'),url:chartLink(coin,m.period)});
   }
   result={source:'caller-supplied completed candles, not exchange-verified',engineVersion:INDICATOR_VERSION,mode:a.mode??'all',conditions,total:rows.length,matches:rows.filter(r=>r.matched),results:rows,missing:rows.filter(r=>r.conditions.some(c=>c.hit===null)).length};
  }
  if(name==='get_reference_rates'){
   if(!permitted(a,['currency'],['limit'])||!CURRENCIES.includes(a.currency)||a.limit!==undefined&&(!Number.isInteger(a.limit)||a.limit<1||a.limit>30))return failure('invalid_reference_request','Choose a documented ECB currency and 1–30 observations.');
   try{result=await referenceRates(a.currency,a.limit??1,now)}catch{return failure('reference_unavailable','Verified reference snapshot unavailable or stale. Try the source page later.')}
  }
  return success(result);
 }catch{return failure('internal_error','The request could not be completed. Retry later or use the published guide.')}
}
// Direct invocation retained for deterministic business-logic tests; wire traffic uses the SDK.
export async function publicHandler(r,now=Date.now()){
 const id=r?.id??null,ok=result=>({jsonrpc:'2.0',id,result}),error=(code,message)=>({jsonrpc:'2.0',id,error:{code,message}});
 if(!r||Array.isArray(r)||r.jsonrpc!=='2.0'||typeof r.method!=='string'||Object.hasOwn(r,'id')&&!['number','string'].includes(typeof r.id))return error(-32600,'Invalid request');
 if(!Object.hasOwn(r,'id'))return null;
 if(r.method==='initialize')return ok({protocolVersion:['2025-03-26','2025-06-18','2025-11-25'].includes(r.params?.protocolVersion)?r.params.protocolVersion:VERSION,capabilities:{tools:{listChanged:false}},serverInfo,instructions});
 if(r.method==='ping')return ok({});
 if(r.method==='tools/list')return ok({tools});
 if(r.method!=='tools/call')return error(-32601,'Method not found');
 if(!tools.some(t=>t.name===r.params?.name))return error(-32602,'Unknown tool');
 return ok(await callTool(r.params.name,r.params.arguments,now));
}
// Only fixed classifications are emitted; never log caller arguments, IDs,
 // headers, response bodies or raw error messages. Client family is self-declared
 // on initialize and is not a verified identity or a unique visitor count.
const methodFamily=m=>['initialize','ping','tools/list','tools/call','notifications/initialized','subscriptions/listen'].includes(m)?m:'other';
const protocolFamily=v=>['2025-03-26','2025-06-18','2025-11-25','2026-07-28'].includes(v)?v:'other';
const clientFamily=name=>typeof name!=='string'?'unknown':/^(claude|anthropic)([ _-]|$)/i.test(name)?'claude':/^(chatgpt|openai)([ _-]|$)/i.test(name)?'openai':/^codex([ _-]|$)/i.test(name)?'codex':/^(audit|production-audit|production-smoke|CHATS-production-audit)([ _-]|$)/i.test(name)?'acceptance_test':'other';
// Record only an allowlisted class from a bounded error response. Never persist the
// JSON-RPC message, data, request ID, or any caller-controlled text.
function rpcErrorFamily(body){
 try{
  const e=JSON.parse(body)?.error;
  if(!e)return 'other';
  if(e.code===-32020)return 'header_body_mismatch';
  if(e.code===-32602)return 'invalid_params';
  if(e.code===-32600)return 'invalid_request';
  if(e.code===-32601)return 'method_not_found';
  if(e.code===-32700)return 'parse_error';
  if(typeof e.message==='string'&&/^(Bad Request: )?Unsupported protocol version:/.test(e.message))return 'unsupported_protocol';
  if(e.code===-32000){
   if(e.message==='Bad Request: Server not initialized')return 'not_initialized';
   if(e.message==='Bad Request: Mcp-Session-Id header is required')return 'missing_session';
  }
 }catch{/* unclassified, no payload logging */}
 return 'other';
}
export function createPublicServer({audit=()=>{}}={}){
 const emit=record=>{try{audit(record)}catch{/* diagnostics must not change response */}};
 const factory=()=>{
  const server=new Server(serverInfo,{capabilities:{tools:{listChanged:false}},instructions});
  server.setRequestHandler('tools/list',()=>({tools}));
  server.setRequestHandler('tools/call',async request=>{
   const t=tools.find(t=>t.name===request.params.name),started=performance.now();
   let outcome='internal_error';
   try{
    const r=await callTool(request.params.name,request.params.arguments);
    const projected=server.projectCallToolResult(r,t?.outputSchema);
    outcome=r.isError?(failureCodes.get(r)??'tool_error'):'ok';
    return projected;
   }finally{emit({event:'mcp_tool',tool:t?.name??'unknown',outcome,durationMs:Math.round(performance.now()-started)})}
  });
  return server;
 };
 const handler=createMcpHandler(factory,{responseMode:'auto',maxRequestBodySize:MAX,maxSubscriptions:1});
 const legacyHandler=legacyStatelessFallback(factory,undefined,{maxRequestBodySize:MAX});
 const server=createServer({requestTimeout:10000,headersTimeout:5000,maxHeaderSize:8192},async(req,res)=>{
  const started=performance.now();
  let rpcMethod='unparsed',protocol='other',family='unknown',errorClass='other',legacyEnvelope=false;
  res.once('finish',()=>emit({event:'mcp_request',httpMethod:req.method==='POST'?'POST':req.method==='GET'?'GET':'other',method:rpcMethod,protocol,clientFamily:family,status:res.statusCode,...(res.statusCode===400?{errorClass}:{}),...(legacyEnvelope?{legacyEnvelope:true}:{}),durationMs:Math.round(performance.now()-started)}));
  res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');
  const end=(status,body)=>{if(status===400&&body)errorClass=rpcErrorFamily(JSON.stringify(body));res.statusCode=status;if(body!==undefined){res.setHeader('Content-Type','application/json');res.end(JSON.stringify(body))}else res.end()};
  if(req.url!=='/mcp')return end(404,{error:'Not found'});
  if(req.headers.origin&&!['https://chatgpt.com','https://claude.ai',ORIGIN].includes(req.headers.origin))return end(403,{error:'Invalid origin'});
  if(req.method!=='POST'){res.setHeader('Allow','POST');return end(405)}
  if(req.headers['content-type']?.split(';')[0].trim().toLowerCase()!=='application/json')return end(415,{error:'Expected JSON'});
  if(Number(req.headers['content-length'])>MAX)return end(413,{error:'Request too large'});
  try{
   let size=0;const chunks=[];for await(const chunk of req){size+=chunk.length;if(size>MAX)return end(413,{error:'Request too large'});chunks.push(chunk)}
   const headers=new Headers();for(const [key,val] of Object.entries(req.headers))if(typeof val==='string'&&!['cookie','authorization','connection'].includes(key))headers.set(key,val);
   const body=Buffer.concat(chunks);
   let parsed;try{parsed=JSON.parse(body.toString('utf8'))}catch{return end(400,{jsonrpc:'2.0',id:null,error:{code:-32700,message:'Parse error'}})}
   rpcMethod=methodFamily(parsed?.method);
   protocol=protocolFamily(req.headers['mcp-protocol-version']??parsed?.params?.protocolVersion);
   if(rpcMethod==='initialize')family=clientFamily(parsed?.params?.clientInfo?.name);
   if(parsed?.method==='subscriptions/listen')return end(400,{jsonrpc:'2.0',id:typeof parsed.id==='number'||typeof parsed.id==='string'?parsed.id:null,error:{code:-32601,message:'Subscriptions are not supported'}});
   // A legacy client may carry a redundant protocol claim in _meta. The SDK's
   // dual-era dispatcher treats such a claim as a modern route even when the
   // explicit header and claim agree on a supported legacy revision. Route only
   // matching legacy claims through the SDK's own stateless legacy transport.
   const claimed=parsed?.params?._meta?.[PROTOCOL_VERSION_META_KEY],wireVersion=headers.get('mcp-protocol-version');
   const methodHeader=headers.get('mcp-method'),nameHeader=headers.get('mcp-name');
   legacyEnvelope=['2025-03-26','2025-06-18','2025-11-25'].includes(wireVersion)&&claimed===wireVersion&&
    ['ping','tools/list','tools/call','notifications/initialized'].includes(parsed?.method)&&
    (methodHeader===null||methodHeader===parsed.method)&&(nameHeader===null||(parsed.method==='tools/call'&&nameHeader===parsed.params?.name));
   const request=new Request(ORIGIN+'/mcp',{method:'POST',headers,body});
   const response=legacyEnvelope?await legacyHandler(request):await handler.fetch(request);
   // The SDK can return a short legacy SSE response. Stream it without retaining a session.
   res.statusCode=response.status;for(const [key,value] of response.headers)if(!['connection','transfer-encoding','content-length'].includes(key))res.setHeader(key,value);
   if(!response.body)return res.end();
   const reader=response.body.getReader();res.on('close',()=>reader.cancel().catch(()=>{}));
   // Inspect only bounded JSON error bodies; successful responses remain unbuffered.
   let diagnostic=response.status===400&&response.headers.get('content-type')?.startsWith('application/json')?[]:null,diagnosticSize=0;
   try{for(;;){const {done,value}=await reader.read();if(done)break;if(res.destroyed)break;
    if(diagnostic){diagnosticSize+=value.byteLength;if(diagnosticSize<=4096)diagnostic.push(Buffer.from(value));else diagnostic=null}
    res.write(value)
   }}finally{if(diagnostic)errorClass=rpcErrorFamily(Buffer.concat(diagnostic).toString('utf8'));reader.releaseLock();res.end()}
  }catch{if(!res.headersSent)end(400,{error:'Invalid request'});else res.end()}
 });
 server.on('close',()=>void handler.close());return server;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const port=Number(process.env.CHARTS_PUBLIC_MCP_PORT||8804);
 if(!Number.isInteger(port)||port<1024||port>65535)throw Error('Invalid port');
 const server=createPublicServer({audit:record=>console.log(JSON.stringify(record))});server.maxConnections=32;
 // systemd owns the listening socket outside the service's isolated network namespace.
 const activated=process.env.LISTEN_PID===String(process.pid)&&process.env.LISTEN_FDS==='1';
 if(activated)server.listen({fd:3},()=>console.log('Public read-only MCP using systemd socket'));
 else server.listen(port,'127.0.0.1',()=>console.log('Public read-only MCP listening on loopback'));
}
