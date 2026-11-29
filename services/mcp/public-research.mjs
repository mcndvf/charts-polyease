// Isolated public MCP: static product facts, fixed public links, bounded
// computation on caller-provided OHLCV. No accounts, credentials, wallet,
// exchange API, private files, arbitrary URLs, persistent sessions or storage.
import {createServer} from 'node:http';
import {pathToFileURL} from 'node:url';
import {createSnapshot,screenByIndicator} from '../../public/research.mjs';
import {buildDeepLink} from '../../public/deeplink.mjs';
const ORIGIN='https://chats.polyease.app', VERSION='2025-11-25',MAX=192000;
const charts=['BTC','ETH','SOL','HYPE','xyz:GOLD'],periods=['1m','5m','15m','1h','4h','1d','1w'];
const guides={features:'/features/',comparison:'/compare/tradingview/',pine:'/pine-script/',migration:'/tradingview-migration/',hyperliquid:'/hyperliquid-charts/'};
const obj=(properties,required=Object.keys(properties))=>({type:'object',properties,required,additionalProperties:false});
const enumeration=(values)=>({type:'string',enum:values});
const number={type:'number'};
const bar=obj({timestamp:{type:'integer'},open:number,high:number,low:number,close:number,volume:number});
const tools=[
 ['product_guide','Look up published CHATS charting capabilities and limitations, not investment advice.',obj({topic:enumeration(Object.keys(guides))})],
 ['search_markets','Find a fixed public chart shortcut, not a live market listing or quote.',obj({query:{type:'string',maxLength:40}})],
 ['open_chart','Return a public chart link without opening or placing orders.',obj({coin:enumeration(charts),period:enumeration(periods)})],
 ['get_indicators','Compute a descriptive SMA or RSI from caller-supplied OHLCV, not live exchange data or trading advice.',obj({coin:enumeration(charts),period:enumeration(periods),indicator:enumeration(['SMA','RSI']),length:{type:'integer',minimum:2,maximum:200},bars:{type:'array',minItems:2,maxItems:500,items:bar}})]
].map(([name,description,inputSchema])=>({name,description,inputSchema,annotations:{readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false}}));
const facts={
 features:'Guest chart access is free; up to 16 panes, supported indicators, drawing tools and replay. Exchange fees and provider charges are separate.',
 comparison:'CHATS is focused on supported Hyperliquid and crypto markets. It does not claim complete TradingView market, feed or Pine parity.',
 pine:'Supported scripts and libraries can be imported and tested. Compatibility depends on syntax, data, libraries and execution settings.',
 migration:'Assisted import of supported watchlists, indicators and workspace packages. Ambiguous entries require review; no unattended TradingView account access.',
 hyperliquid:'Charting for supported spot, perpetual and HIP-3 markets; exact availability is checked in the browser.'
};
const exact=(a,keys)=>a&&typeof a==='object'&&!Array.isArray(a)&&Object.keys(a).length===keys.length&&keys.every(k=>Object.hasOwn(a,k));
export async function publicHandler(r,now=Date.now()){
 const id=r?.id??null,ok=result=>({jsonrpc:'2.0',id,result}),error=(code,message)=>({jsonrpc:'2.0',id,error:{code,message}});
 if(!r||Array.isArray(r)||r.jsonrpc!=='2.0'||typeof r.method!=='string')return error(-32600,'Invalid request');
 if(!Object.hasOwn(r,'id'))return null;
 if(r.method==='initialize')return ok({protocolVersion:VERSION,capabilities:{tools:{listChanged:false}},serverInfo:{name:'polyease-public-research',version:'1.0.0'},instructions:'Read-only chart guides and descriptive computation on supplied non-personal OHLCV. No live prices, transactions, account or wallet data.'});
 if(r.method==='ping')return ok({});
 if(r.method==='tools/list')return ok({tools});
 if(r.method!=='tools/call')return error(-32601,'Method not found');
 const name=r.params?.name,a=r.params?.arguments;
 if(!tools.some(t=>t.name===name))return error(-32602,'Unknown tool');
 try{
  let result;
  if(name==='product_guide'){
   if(!exact(a,['topic'])||!Object.hasOwn(guides,a.topic))throw Error();
   result={summary:facts[a.topic],url:ORIGIN+guides[a.topic]};
  }
  if(name==='search_markets'){
   if(!exact(a,['query'])||typeof a.query!=='string'||a.query.length>40)throw Error();
   const q=a.query.trim().toLowerCase();
   const aliases={BTC:'bitcoin',ETH:'ethereum',SOL:'solana',HYPE:'hyperliquid','xyz:GOLD':'gold xau 黄金'};
   result={scope:'fixed shortcuts; not live listing',markets:charts.filter(x=>(x+' '+aliases[x]).toLowerCase().includes(q)).map(coin=>({coin,availability:'checked by website'}))};
  }
  if(name==='open_chart'){
   if(!exact(a,['coin','period'])||!charts.includes(a.coin)||!periods.includes(a.period))throw Error();
   const u=new URL(buildDeepLink({coin:a.coin,period:a.period,view:'live'}),ORIGIN);u.searchParams.set('utm_source','charts-mcp');
   result={url:u.href,availability:'checked by website; chart viewing only'};
  }
  if(name==='get_indicators'){
   if(!exact(a,['coin','period','indicator','length','bars'])||!charts.includes(a.coin)||!periods.includes(a.period)||!['SMA','RSI'].includes(a.indicator)||!Number.isInteger(a.length)||a.length<2||a.length>200||!Array.isArray(a.bars)||a.bars.length<a.length+1||a.bars.length>500||a.bars.some(b=>!exact(b,['timestamp','open','high','low','close','volume'])||!Object.values(b).every(Number.isFinite)||b.low<1e-12||b.high>1e12||b.volume>1e15))throw Error();
   const snap=await createSnapshot({coin:a.coin,period:a.period},a.bars,{capturedAt:now,source:'file'});
   if(snap.metadata.gaps.length||snap.rows.length!==a.bars.length)throw Error();
   const r=screenByIndicator([snap],{indicator:a.indicator,params:[a.length],field:'p0',op:'all',threshold:null,direction:'desc'});
   result={source:'caller-supplied completed candles, not exchange-verified',asOf:snap.metadata.lastClose,indicator:a.indicator,length:a.length,value:r.matches[0]?.value??null,barCount:snap.rows.length};
  }
  return ok({content:[{type:'text',text:JSON.stringify(result)}]});
 }catch{return ok({isError:true,content:[{type:'text',text:'Invalid or unsupported input. Supply only the documented fields and completed public OHLCV.'}]})}
}
export function createPublicServer(){
 return createServer({requestTimeout:10000,headersTimeout:5000,maxHeaderSize:8192},async(req,res)=>{
  res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');
  const end=(status,body)=>{res.statusCode=status;if(body!==undefined){res.setHeader('Content-Type','application/json');res.end(JSON.stringify(body))}else res.end()};
  if(req.url!=='/mcp')return end(404,{error:'Not found'});
  // Streamable HTTP stateless transport; do not establish an SSE stream.
  if(req.headers.origin&&!['https://chatgpt.com','https://claude.ai','https://chats.polyease.app'].includes(req.headers.origin))return end(403,{error:'Invalid origin'});
  if(req.method!=='POST'){res.setHeader('Allow','POST');return end(405)}
  if(req.headers['content-type']?.split(';')[0].trim()!=='application/json')return end(415,{error:'Expected JSON'});
  if(Number(req.headers['content-length'])>MAX)return end(413,{error:'Request too large'});
  try{
   let size=0;const chunks=[];
   for await(const chunk of req){size+=chunk.length;if(size>MAX){end(413,{error:'Request too large'});return}chunks.push(chunk)}
   const r=await publicHandler(JSON.parse(Buffer.concat(chunks).toString('utf8')));
   return r?end(200,r):end(202);
  }catch{return end(400,{error:'Invalid JSON'})}
 });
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
