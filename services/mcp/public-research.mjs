// Isolated public MCP: static product facts, fixed public links, bounded
// computation on caller-provided OHLCV. No accounts, credentials, wallet,
// exchange API, private files, arbitrary URLs, persistent sessions or storage.
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {Server,createMcpHandler} from '@modelcontextprotocol/server';
import {pathToFileURL} from 'node:url';
import {createSnapshot} from '../../public/research.mjs';
import {calculateIndicator,indicatorParams,indicatorFields,INDICATOR_VERSION} from '../../public/indicators.mjs';
import {market,isSpotMarket} from '../../public/market.mjs';
import {describeMarket,searchMarkets,marketDex} from '../../public/market-catalog.mjs';
import {parts,isBinance} from '../../public/binance-market.mjs';
import {DIRECT_INFO} from '../../public/market-transport.mjs';
import {historyRange} from '../../public/history-archive.mjs';
import {observations,parseCSV,CURRENCIES} from '../../public/macro/data.mjs';
import {buildDeepLink,DEEPLINK_PERIODS,coinFromIdentity} from '../../public/deeplink.mjs';
const ORIGIN='https://chats.polyease.app', VERSION='2025-11-25',MAX=192000;
const charts=['BTC','ETH','SOL','HYPE','xyz:GOLD'],periods=['1m','5m','15m','1h','4h','1d','1w'];
const guides={features:'/features/',comparison:'/compare/tradingview/',pine:'/pine-script/',migration:'/tradingview-migration/',hyperliquid:'/hyperliquid-charts/'};
const obj=(properties,required=Object.keys(properties))=>({type:'object',properties,required,additionalProperties:false});
const enumeration=(values)=>({type:'string',enum:values});
const number={type:'number'};
const bar=obj({timestamp:{type:'integer'},open:number,high:number,low:number,close:number,volume:number});
const identity={type:'string',maxLength:120,description:'Exchange routing ID or canonical CHATS market ID. Availability is not verified by MCP.'};
const supportedIndicators=['SMA','EMA','RSI','MACD','ADX','ATR','BOLL','STOCH','CCI','VOL','OBV','VWAP','DONCHIAN'];
const indicatorInput=obj({coin:identity,period:enumeration(periods),indicator:enumeration(supportedIndicators),length:{type:'integer',minimum:2,maximum:200},params:{type:'array',maxItems:3,items:{type:'integer',minimum:1,maximum:200}},bars:{type:'array',minItems:2,maxItems:500,items:bar}},['coin','period','indicator','bars']);
const dataAccessInput=obj({coin:identity,operation:enumeration(['catalog','quote','candles']),period:enumeration(periods),limit:{type:'integer',minimum:2,maximum:500}},['coin','operation']);
const batchItem=obj({indicator:enumeration(supportedIndicators),length:{type:'integer',minimum:2,maximum:200},params:{type:'array',maxItems:3,items:{type:'integer',minimum:1,maximum:200}}},['indicator']);
const batchInput=obj({coin:identity,period:enumeration(periods),bars:indicatorInput.properties.bars,indicators:{type:'array',minItems:1,maxItems:8,items:batchItem}});
const catalogItem=obj({coin:identity,ticker:{type:'string',maxLength:40},pair:{type:'string',maxLength:80}},['coin']);
const searchInput=obj({query:{type:'string',maxLength:120},catalog:{type:'array',maxItems:500,items:catalogItem},limit:{type:'integer',minimum:1,maximum:50}},['query']);
const outputSchema={type:'object',additionalProperties:true};
const str={type:'string'}, arr={type:'array',items:{type:'object'}}, map={type:'object'};
const outputSchemas={product_guide:obj({summary:str,url:str}),search_markets:obj({scope:str,markets:arr}),get_market_info:obj({market:map,availability:str,url:str}),open_chart:obj({market:map,availability:str,url:str}),get_indicators:{...outputSchema,properties:{source:str,asOf:{type:'integer'},asOfUtc:str,market:map,period:str,indicator:str,params:{type:'array',items:{type:'number'}},length:{type:['integer','null']},value:{type:['number','null']},values:map,barCount:{type:'integer'},engineVersion:str,url:str},required:['source','asOf','asOfUtc','market','period','indicator','params','length','value','values','barCount','engineVersion','url']},get_market_data_access:obj({market:map,operation:str,mode:str,request:map,normalization:str,quota:str,url:str}),get_indicators_batch:obj({market:map,period:str,source:str,asOf:{type:'integer'},asOfUtc:str,barCount:{type:'integer'},engineVersion:str,indicators:arr,url:str}),get_reference_rates:obj({source:str,currency:str,base:str,retrievedAt:str,asOf:str,sha256:str,sourceUrl:str,observations:arr,disclaimer:str})};
const tools=[
 ['product_guide','Look up published CHATS charting capabilities and limitations, not investment advice.',obj({topic:enumeration(Object.keys(guides))})],
 ['search_markets','Find public chart shortcuts with shared multilingual matching. Optional catalog of caller-supplied exchange routing IDs, not a verified live listing.',searchInput],
 ['get_market_info','Describe a chart routing identity and its provider; not a verified listing or live quote.',obj({coin:identity})],
 ['open_chart','Return a public chart link for a routing identity; browser verifies actual availability. Never places orders.',obj({coin:identity,period:enumeration(DEEPLINK_PERIODS)})],
 ['get_indicators','Compute descriptive indicators from completed caller-supplied OHLCV. Timestamp is Unix milliseconds; length or params is optional (engine defaults). No live exchange data.',indicatorInput],
 ['get_market_data_access','Return the same fixed public provider API request used by the CHATS website. The caller executes it directly under its own provider quota; this tool does not fetch or return exchange prices.',dataAccessInput],
 ['get_indicators_batch','Calculate up to eight indicators on the same completed caller-supplied OHLCV in one request, reusing one validated snapshot.',batchInput],
 ['get_reference_rates','Read authorized ECB daily euro reference observations with source and full metadata; not executable prices or OHLCV.',obj({currency:enumeration(CURRENCIES),limit:{type:'integer',minimum:1,maximum:30}},['currency'])]
].map(([name,description,inputSchema])=>({name,description,inputSchema,outputSchema:outputSchemas[name],annotations:{readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false}}));
const instructions='Read-only chart guides, market identity routing, descriptive indicators on caller-supplied public OHLCV, and attributed ECB daily reference rates. Direct provider request descriptions are available; the caller, not this service, executes them under its own quota. No server-relayed exchange prices, transactions, account or wallet data. Exchange availability and redistribution rights are not inferred.';
const serverInfo={name:'polyease-public-research',version:'1.2.0'};
const allowedCoin=(value)=>{
 if(typeof value!=='string'||value.length>120)return null;
 const coin=coinFromIdentity(value);
 return coin&&(isSpotMarket(coin)||/^[A-Za-z0-9._-]{1,40}$/.test(coin)||/^[A-Za-z0-9_-]{1,32}:[A-Za-z0-9._-]{1,40}$/.test(coin)||/^BINANCE:(SPOT|USDM):[A-Za-z0-9]{2,30}$/.test(coin))?coin:null;
};
const chartLink=(coin,period)=>{const u=new URL(buildDeepLink({coin,period,view:'live'}),ORIGIN);u.searchParams.set('utm_source','charts-mcp');return u.href};
const permitted=(a,required,optional=[])=>a&&typeof a==='object'&&!Array.isArray(a)&&required.every(k=>Object.hasOwn(a,k))&&Object.keys(a).every(k=>required.includes(k)||optional.includes(k));
const failure=(code,message)=>({isError:true,content:[{type:'text',text:JSON.stringify({code,message})}]});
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
async function callTool(name,a,now=Date.now()){
 if(!tools.some(t=>t.name===name))return failure('unknown_tool','Unknown public tool');
 try{
  let result;
  if(name==='product_guide'){
   if(!exact(a,['topic'])||!Object.hasOwn(guides,a.topic))return failure('invalid_topic','Choose a documented guide topic.');
   result={summary:facts[a.topic],url:ORIGIN+guides[a.topic]};
  }
  if(name==='search_markets'){
   if(!permitted(a,['query'],['catalog','limit'])||typeof a.query!=='string'||a.query.length>120||a.limit!==undefined&&(!Number.isInteger(a.limit)||a.limit<1||a.limit>50)||a.catalog!==undefined&&(!Array.isArray(a.catalog)||a.catalog.length>500))return failure('invalid_search','Supply query and optionally a bounded caller catalog.');
   const entries=new Map(charts.map(c=>[c,{...describeMarket(c),catalogSource:'fixed shortcut'}]));
   for(const e of a.catalog??[]){
    if(!permitted(e,['coin'],['ticker','pair'])||!allowedCoin(e.coin)||['ticker','pair'].some(k=>e[k]!==undefined&&(typeof e[k]!=='string'||!(/^[A-Za-z0-9._@:/-]{1,80}$/).test(e[k]))))return failure('invalid_catalog','Supply valid exchange routing IDs and optional ticker or pair.');
    const coin=allowedCoin(e.coin);
    entries.set(coin,{...describeMarket(coin),...(e.ticker?{ticker:e.ticker}:{}),...(e.pair?{pair:e.pair}:{}),catalogSource:'caller supplied; unverified'});
   }
   result={scope:'fixed shortcuts plus optional caller catalog; not live listing',markets:searchMarkets([...entries.values()],{query:a.query}).slice(0,a.limit??20).map(e=>({coin:e.coin,marketId:market(e.coin).id,ticker:e.ticker,category:e.category,source:e.catalogSource,availability:'checked by website',url:chartLink(e.coin,'1h')}))};
  }
  if(name==='get_market_info'||name==='open_chart'){
   const keys=name==='open_chart'?['coin','period']:['coin'];
   if(!exact(a,keys)||!allowedCoin(a.coin)||name==='open_chart'&&!DEEPLINK_PERIODS.includes(a.period))return failure('invalid_market','Supply a valid exchange routing identity and supported period.');
   const coin=allowedCoin(a.coin);
   result={market:market(coin),availability:'checked by website; not exchange-verified',url:chartLink(coin,a.period??'1h')};
  }
  if(name==='get_indicators'){
   if(!permitted(a,['coin','period','indicator','bars'],['length','params'])||!allowedCoin(a.coin)||!periods.includes(a.period)||!supportedIndicators.includes(a.indicator)||a.length!==undefined&&(!Number.isInteger(a.length)||a.length<2||a.length>200)||a.params!==undefined&&(!Array.isArray(a.params)||a.params.length>3||a.params.some(x=>!Number.isInteger(x)||x<1||x>200))||a.length!==undefined&&a.params!==undefined||!Array.isArray(a.bars)||a.bars.length<2||a.bars.length>500||a.bars.some(b=>!exact(b,['timestamp','open','high','low','close','volume'])||!Object.values(b).every(Number.isFinite)||b.low<1e-12||b.high>1e12||b.volume>1e15))return failure('invalid_input','Supply valid bounded completed OHLCV; choose either length or params.');
   let params;try{params=indicatorParams(a.indicator,a.params??(a.length===undefined?undefined:[a.length]))}catch{return failure('invalid_indicator_params','Parameters are not valid for the selected indicator.')}
   let snap;try{snap=await createSnapshot({coin:allowedCoin(a.coin),period:a.period},a.bars,{capturedAt:now,source:'file'})}catch{return failure('invalid_candles','OHLCV is invalid, overlapping, or future-dated.')}
   if(snap.metadata.gaps.length||snap.rows.length!==a.bars.length)return failure('incomplete_candles','Only contiguous completed candles are accepted.');
   const latest=calculateIndicator(snap.rows,a.indicator,params,snap.metadata.interval).at(-1)??{};
   const fields=indicatorFields(a.indicator,params);
   const values=Object.fromEntries(fields.map(k=>[k,Number.isFinite(latest[k])?latest[k]:null]));
   if(Object.values(values).every(v=>v===null))return failure('insufficient_history','More completed candles are needed for this indicator and parameters.');
   result={source:'caller-supplied completed candles, not exchange-verified',asOf:snap.metadata.lastClose,asOfUtc:new Date(snap.metadata.lastClose).toISOString(),market:snap.metadata.market,period:a.period,indicator:a.indicator,params,length:a.length??null,value:values.p0??null,values,barCount:snap.rows.length,engineVersion:INDICATOR_VERSION,url:chartLink(allowedCoin(a.coin),a.period)};
  }
  if(name==='get_market_data_access'){
   if(!permitted(a,['coin','operation'],['period','limit'])||!allowedCoin(a.coin)||!['catalog','quote','candles'].includes(a.operation)||a.operation==='candles'&&(!periods.includes(a.period)||a.limit!==undefined&&(!Number.isInteger(a.limit)||a.limit<2||a.limit>500))||a.operation!=='candles'&&(a.period!==undefined||a.limit!==undefined))return failure('invalid_data_access','Choose a routing identity and operation; candles requires period, optional limit 2–500.');
   const coin=allowedCoin(a.coin),period=a.period??'1h',count=a.limit??100,op=a.operation;
   let request,normalization;
   if(isBinance(coin)){
    const {symbol,rest}=parts(coin);
    const url=new URL(rest+(op==='catalog'?'/exchangeInfo':op==='quote'?'/ticker/24hr':'/klines'));
    if(op!=='catalog')url.searchParams.set('symbol',symbol);
    if(op==='candles'){const {end,ms}=historyRange({coin,period},now,500);for(const [k,v] of Object.entries({interval:period,limit:count,startTime:end+1-count*ms,endTime:end}))url.searchParams.set(k,String(v));}
    request={method:'GET',url:url.href};
    normalization=op==='catalog'?'Filter active symbols from symbols; retain exact BINANCE:SPOT or BINANCE:USDM routing identity. For USD-M select PERPETUAL contracts.':op==='quote'?'Confirm returned symbol; lastPrice is last trade, not a mark price. Preserve exchange timestamps.':'Rows: [openTime,open,high,low,close,volume,closeTime,...]. Convert numeric strings; include only elapsed closeTime, send timestamp=openTime in milliseconds.';
   }else{
    const dex=marketDex(coin),spot=isSpotMarket(coin);let body;
    if(op==='candles'){const {end,ms}=historyRange({coin,period},now,500);body={type:'candleSnapshot',req:{coin,interval:period,startTime:end+1-count*ms,endTime:end}};normalization='Confirm s=coin and i=period. Map t/o/h/l/c/v to timestamp/open/high/low/close/volume; convert numeric strings and accept only elapsed T.';}
    else{body=spot?{type:'spotMetaAndAssetCtxs'}:{type:'metaAndAssetCtxs',...(dex?{dex}:{})};normalization=spot?'Use universe tokens and matching context coin; retain exact spot routing ID, not a guessed ticker.':op==='catalog'?'Use active universe entries from the requested venue. For additional HIP-3 venues, use the provider documented perpDexs request.':'Match universe index to asset context; markPx is mark price, not last trade. Record retrieval time.';}
    request={method:'POST',url:DIRECT_INFO,headers:{'Content-Type':'application/json'},body};
   }
   result={market:market(coin),operation:op,mode:'caller_direct; no server relay or exchange data returned',request,normalization,quota:'Use the caller network and applicable provider rights. Cache and deduplicate requests; respect provider weights, Retry-After and cooldown. Do not retry through other IPs to evade limits.',url:chartLink(coin,period)};
  }
  if(name==='get_indicators_batch'){
   if(!exact(a,['coin','period','bars','indicators'])||!allowedCoin(a.coin)||!periods.includes(a.period)||!Array.isArray(a.bars)||a.bars.length<2||a.bars.length>500||a.bars.some(b=>!exact(b,['timestamp','open','high','low','close','volume'])||!Object.values(b).every(Number.isFinite)||b.low<1e-12||b.high>1e12||b.volume>1e15)||!Array.isArray(a.indicators)||a.indicators.length<1||a.indicators.length>8)return failure('invalid_batch','Supply 2–500 completed OHLCV and 1–8 indicator specifications.');
   const specs=[];
   for(const spec of a.indicators){
    if(!permitted(spec,['indicator'],['length','params'])||!supportedIndicators.includes(spec.indicator)||spec.length!==undefined&&(!Number.isInteger(spec.length)||spec.length<2||spec.length>200)||spec.params!==undefined&&(!Array.isArray(spec.params)||spec.params.length>3||spec.params.some(x=>!Number.isInteger(x)||x<1||x>200))||spec.length!==undefined&&spec.params!==undefined)return failure('invalid_indicator_params','Invalid batch indicator specification.');
    try{specs.push({indicator:spec.indicator,params:indicatorParams(spec.indicator,spec.params??(spec.length===undefined?undefined:[spec.length]))})}catch{return failure('invalid_indicator_params','Parameters are not valid for the selected indicator.')}
   }
   let snap;try{snap=await createSnapshot({coin:allowedCoin(a.coin),period:a.period},a.bars,{capturedAt:now,source:'file'})}catch{return failure('invalid_candles','OHLCV is invalid, overlapping, or future-dated.')}
   if(snap.metadata.gaps.length||snap.rows.length!==a.bars.length)return failure('incomplete_candles','Only contiguous completed candles are accepted.');
   const indicators=specs.map(({indicator,params})=>{const latest=calculateIndicator(snap.rows,indicator,params,snap.metadata.interval).at(-1)??{};const values=Object.fromEntries(indicatorFields(indicator,params).map(k=>[k,Number.isFinite(latest[k])?latest[k]:null]));return {indicator,params,values,status:Object.values(values).every(v=>v===null)?'insufficient_history':'ok'}});
   result={market:snap.metadata.market,period:a.period,source:'caller-supplied completed candles, not exchange-verified',asOf:snap.metadata.lastClose,asOfUtc:new Date(snap.metadata.lastClose).toISOString(),barCount:snap.rows.length,engineVersion:INDICATOR_VERSION,indicators,url:chartLink(allowedCoin(a.coin),a.period)};
  }
  if(name==='get_reference_rates'){
   if(!permitted(a,['currency'],['limit'])||!CURRENCIES.includes(a.currency)||a.limit!==undefined&&(!Number.isInteger(a.limit)||a.limit<1||a.limit>30))return failure('invalid_reference_request','Choose a documented ECB currency and 1–30 observations.');
   try{result=await referenceRates(a.currency,a.limit??1,now)}catch{return failure('reference_unavailable','Verified reference snapshot unavailable or stale. Try the source page later.')}
  }
  return success(result);
 }catch{return failure('invalid_input','Invalid or unsupported input. Supply only documented public data.')}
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
export function createPublicServer(){
 const handler=createMcpHandler(()=>{
  const server=new Server(serverInfo,{capabilities:{tools:{listChanged:false}},instructions});
  server.setRequestHandler('tools/list',()=>({tools}));
  server.setRequestHandler('tools/call',async request=>{
   const t=tools.find(t=>t.name===request.params.name);
   const r=await callTool(request.params.name,request.params.arguments);
   return server.projectCallToolResult(r,t?.outputSchema);
  });
  return server;
 },{responseMode:'auto',maxRequestBodySize:MAX,maxSubscriptions:1});
 const server=createServer({requestTimeout:10000,headersTimeout:5000,maxHeaderSize:8192},async(req,res)=>{
  res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');
  const end=(status,body)=>{res.statusCode=status;if(body!==undefined){res.setHeader('Content-Type','application/json');res.end(JSON.stringify(body))}else res.end()};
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
   if(parsed?.method==='subscriptions/listen')return end(400,{jsonrpc:'2.0',id:typeof parsed.id==='number'||typeof parsed.id==='string'?parsed.id:null,error:{code:-32601,message:'Subscriptions are not supported'}});
   const response=await handler.fetch(new Request(ORIGIN+'/mcp',{method:'POST',headers,body}));
   // The SDK can return a short legacy SSE response. Stream it without retaining a session.
   res.statusCode=response.status;for(const [key,value] of response.headers)if(!['connection','transfer-encoding','content-length'].includes(key))res.setHeader(key,value);
   if(!response.body)return res.end();
   const reader=response.body.getReader();res.on('close',()=>reader.cancel().catch(()=>{}));
   try{for(;;){const {done,value}=await reader.read();if(done)break;if(res.destroyed)break;res.write(value)}}finally{reader.releaseLock();res.end()}
  }catch{if(!res.headersSent)end(400,{error:'Invalid request'});else res.end()}
 });
 server.on('close',()=>void handler.close());return server;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const port=Number(process.env.CHARTS_PUBLIC_MCP_PORT||8804);
 if(!Number.isInteger(port)||port<1024||port>65535)throw Error('Invalid port');
 const server=createPublicServer();server.maxConnections=32;
 // systemd owns the listening socket outside the service's isolated network namespace.
 const activated=process.env.LISTEN_PID===String(process.pid)&&process.env.LISTEN_FDS==='1';
 if(activated)server.listen({fd:3},()=>console.log('Public read-only MCP using systemd socket'));
 else server.listen(port,'127.0.0.1',()=>console.log('Public read-only MCP listening on loopback'));
}
