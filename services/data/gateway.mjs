import {createFinancialSeries, FINANCIAL_SYMBOLS} from './financial-series.mjs';
import {createProtocolGateway} from './protocol-gateway.mjs';
import {createBlsResults} from './bls-results.mjs';
import {createOfficialNewsGateway} from './asset-news-gateway.mjs';
import {createCmcGateway} from './cmc-gateway.mjs';
import {createBlsCalendar} from './bls-calendar.mjs';
import {createReferenceArchive,startArchivePoll} from './reference-archive.mjs';
import {createPlanner} from './ai-plan.mjs';
import {createSecGateway} from './sec-gateway.mjs';
import {createServer} from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {createScheduler, ECB_INTERNAL_CONFIG} from './scheduler.mjs';
import {CURRENCIES, endpoint, observations, parseCSV} from '../../public/macro/data.mjs';
const SOURCE='ecb-reference-fx', TTL=3600000, MAX=2*1024*1024;
export function verifyPublicCsv(raw,currency){
 const rows=parseCSV(raw);
 if(!rows.length||rows.length>250||rows.some(r=>r.OBS_CONF!=='F'||r.SOURCE_AGENCY!=='4F0'||r.EXR_TYPE!=='SP00'||r.EXR_SUFFIX!=='A'||!r.TITLE?.includes('ECB reference exchange rate')))throw Error('Unverified public ECB series');
 observations(raw,currency);
 return createHash('sha256').update(raw).digest('hex');
}
export function createGateway({database=':memory:',fetcher=fetch,now=Date.now,enabled=false}={}){
 const db=new DatabaseSync(database);db.exec('CREATE TABLE IF NOT EXISTS reference_cache (currency TEXT PRIMARY KEY, raw TEXT NOT NULL, digest TEXT NOT NULL, retrieved INTEGER NOT NULL) STRICT');
 const get=db.prepare('SELECT raw,digest,retrieved FROM reference_cache WHERE currency=?');
 const put=db.prepare('INSERT INTO reference_cache VALUES(?,?,?,?) ON CONFLICT(currency) DO UPDATE SET raw=excluded.raw,digest=excluded.digest,retrieved=excluded.retrieved');
 let upstream=0,requests=0,hits=0,errors=0,active=0;
 const scheduler=createScheduler({providers:{[SOURCE]:{...ECB_INTERNAL_CONFIG,ttlMs:TTL,cacheLimit:7,operations:{referenceRatesCsv:1},adapter:async({params:{currency}})=>{
  const cached=get.get(currency);
  if(cached&&now()-cached.retrieved<TTL&&verifyPublicCsv(cached.raw,currency)===cached.digest){hits++;return{sourceId:SOURCE,visibility:'public',data:cached}}
  upstream++;
  const response=await fetcher(endpoint(currency),{redirect:'error',signal:AbortSignal.timeout(15000)});
  if(!response.ok)throw Error('ECB HTTP '+response.status);
  if(!response.body)throw Error('Empty response');
  const reader=response.body.getReader();let chunks=[],bytes=0;
  try{for(;;){const x=await reader.read();if(x.done)break;bytes+=x.value.byteLength;if(bytes>MAX){await reader.cancel();throw Error('Response too large')}chunks.push(Buffer.from(x.value))}}finally{reader.releaseLock()}
  const raw=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(Buffer.concat(chunks));const digest=verifyPublicCsv(raw,currency),retrieved=now();
  put.run(currency,raw,digest,retrieved);
  return{sourceId:SOURCE,visibility:'public',data:{raw,digest,retrieved}}
 }}}});
 let timer;function drain(){clearTimeout(timer);const {nextWakeAt,started}=scheduler.drain();for(const p of started)p.finally(drain);if(nextWakeAt!==null)timer=setTimeout(drain,Math.max(1,nextWakeAt-performance.now()))}
 async function rates(currency){
  if(!enabled)throw Error('Gateway disabled');
  if(!CURRENCIES.includes(currency))throw Error('Unknown currency');
  requests++;if(active>=256)throw Error('Gateway busy');active++;
  try{const p=scheduler.request({sourceId:SOURCE,purpose:'serverPublic',operation:'referenceRatesCsv',params:{currency}});drain();return(await p).data}catch(e){errors++;throw e}finally{active--}
 }
 const stats=()=>({enabled,source:'ECB statistics',requests,upstream,cacheHitsPersistent:hits,errors,active,ttlMs:TTL,series:CURRENCIES.length});
 return {rates,stats,close:()=>{clearTimeout(timer);db.close()}};
}
export function createGatewayServer(options){
 const financial=options?.financialEnabled?createFinancialSeries({database:options.financialDatabase??options.database, jobs:options.financialJobs,economicVintages:options.economicVintages??!options.financialJobs}):null;
 if(financial)void financial.start().catch(e=>console.warn('Financial series start:',e.message));
 const protocol=createProtocolGateway({fetcher:options?.protocolFetcher}),results=createBlsResults({fetcher:options?.resultsFetcher}),news=createOfficialNewsGateway({fetcher:options?.newsFetcher}),cmc=createCmcGateway({key:options?.cmcKey,fetcher:options?.cmcFetcher}),bls=createBlsCalendar({fetcher:options?.blsFetcher}),planner=createPlanner({enabled:options?.aiEnabled}),gateway=createGateway(options),sec=createSecGateway({database:options?.database,enabled:options?.secEnabled,fetcher:options?.secFetcher,userAgent:options?.secUserAgent}),archive=options?.archiveEnabled?createReferenceArchive({database:options.database}):null,poll=archive?startArchivePoll(archive,gateway.rates):null,server=createServer(async(req,res)=>{
  res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Cache-Control','no-store');
  const send=(status,body)=>{res.writeHead(status,{'Content-Type':'application/json'});res.end(JSON.stringify(body))};
  if(req.url==='/gateway/ai/plan'||req.url==='/gateway/ai/v3-rule'){
    if(req.method!=='POST')return send(405,{error:'POST only'});
    if(req.headers.origin!==options?.publicOrigin||req.headers['content-type']!=='application/json')return send(403,{error:'Invalid origin or content type'});
    let body='';for await(const chunk of req){body+=chunk;if(Buffer.byteLength(body)>1024)return send(413,{error:'Too large'})}
    try{const q=JSON.parse(body);if(!q||Object.keys(q).length!==1)throw Error('invalid_question');return send(200,await planner(q.question,{ruleDraft:req.url==='/gateway/ai/v3-rule'}))}catch(e){return send(e.message==='ai_busy'?429:400,{error:['ai_busy','invalid_question','ai_disabled'].includes(e.message)?e.message:'ai_unavailable'})}
  }
  if(req.method!=='GET')return send(405,{error:'GET only'});
  // Tracking tags on shared links are not financial query parameters.
  const financialUrl=new URL(req.url,'http://localhost');
  const financialPath=financialUrl.pathname;
  const financialQuery=financialUrl.searchParams;
  if(['/gateway/financial/catalog','/gateway/financial/history','/gateway/financial/timeline'].includes(financialPath)){
   for(const k of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term'])financialQuery.delete(k);
  }
  if(financialPath==='/gateway/financial/catalog'){
   if([...financialQuery.keys()].length)return send(404,{error:'Unsupported financial catalog parameters'});
   if(!financial)return send(503,{error:'Financial series disabled'});
   const symbols=financial.publicCatalog().map(x=>{
    const h=financial.publicHistory(x.id,{limit:2}),last=h?.rows.at(-1),prev=h?.rows.at(-2);
    return {...x,available:!!last,capturedAt:h?.capturedAt??null,latest: last??null,previous:prev??null};
   });
   res.setHeader('Cache-Control','public, max-age=300');return send(200,{symbols});
  }
  if(financialPath==='/gateway/financial/history'){
   if(!financial)return send(503,{error:'Financial series disabled'});
   const q=financialQuery;
   if(!financial.publicCatalog().some(s=>s.id===financial.resolveSeries(q.get('id'))?.id)||q.getAll('id').length!==1||q.getAll('limit').length>1||[...q.keys()].some(k=>!['id','limit'].includes(k)))return send(404,{error:'Unsupported or unauthorized series'});
   const limit=Number(q.get('limit')??10000);
   if(!Number.isSafeInteger(limit)||limit<1||limit>10000)return send(400,{error:'Invalid limit'});
   const h=financial.publicHistory(q.get('id'),{limit});
   if(!h)return send(503,{error:'Series not yet available'});
   res.setHeader('Cache-Control','public, max-age=300');return send(200,h);
  }

  if(financialPath==='/gateway/financial/timeline'){
   if(!financial)return send(503,{error:'Financial series disabled'});
   const q=financialQuery;
   if(q.getAll('id').length!==1||q.getAll('transform').length>1||[...q.keys()].some(k=>!['id','transform'].includes(k))||q.has('transform')&&(q.get('transform')!=='monthly_change_persons'||financial.resolveSeries(q.get('id'))?.id!=='BLS:CES0000000001')||!financial.publicCatalog().some(s=>s.kind==='scalar'&&s.id===financial.resolveSeries(q.get('id'))?.id))return send(404,{error:'Unsupported or unauthorized scalar series'});
   res.setHeader('Cache-Control','public, max-age=300');return send(200,financial.publicTimeline(q.get('id'),{transform:q.get('transform')??undefined}));
  }

  if(req.url==='/gateway/status')return send(200,{...gateway.stats(),sec:sec.stats(),archive:archive?.stats()??null});
  if(req.url==='/gateway/archive/status')return send(200,archive?.stats()??{disabled:true});
  const archiveMatch=/^\/gateway\/archive\/(USD|CAD|GBP|JPY|CHF|AUD|CNY)\?asof=(\d{1,16})$/.exec(req.url??'');
  if(archiveMatch){try{const x=archive?.asOf(archiveMatch[1],Number(archiveMatch[2]));if(!x)return send(404,{error:'No snapshot available at that time'});res.writeHead(200,{'Content-Type':'text/csv; charset=utf-8','X-Source':'ECB statistics','X-Data-SHA256':x.digest,'X-Retrieved-At':new Date(x.retrieved).toISOString(),'X-Captured-At':new Date(x.captured).toISOString()});res.end(x.raw)}catch{return send(400,{error:'Invalid archive request'})}return}

  const protocolMatch=/^\/gateway\/protocol\/(hyperliquid|aave)$/.exec(req.url??'');
  if(protocolMatch){try{const x=await protocol.load(protocolMatch[1]);res.setHeader('Cache-Control','public, max-age=300');return send(200,x)}catch{return send(503,{error:'Protocol metrics unavailable'})}}
  const newsMatch=/^\/gateway\/official-news\/([a-z]{1,20})$/.exec(req.url??'');
  if(newsMatch){try{const x=await news.load(newsMatch[1]);res.setHeader('Cache-Control','public, max-age=300');return send(200,x)}catch{return send(503,{error:'Official news unavailable'})}}
  const cmcMatch=/^\/gateway\/cmc\/(\d{1,8})$/.exec(req.url??'');
  if(cmcMatch){try{const x=await cmc.load(Number(cmcMatch[1]));res.setHeader('X-Source','CoinMarketCap');res.setHeader('Cache-Control','public, max-age=300');return send(200,x)}catch{return send(503,{error:'CoinMarketCap unavailable'})}}
  if(req.url==='/gateway/macro-results'){try{const x=await results.load();res.setHeader('Cache-Control','public, max-age=300');return send(200,x)}catch{return send(503,{error:'BLS observations unavailable'})}}
  if(req.url==='/gateway/macro-events'){try{const x=await bls.load();res.setHeader('Cache-Control','public, max-age=300');return send(200,x)}catch{return send(503,{error:'BLS calendar unavailable'})}}
  const filingsMatch=/^\/gateway\/sec-filings\/(\d{10})$/.exec(req.url??'');
  if(filingsMatch){if(!sec.stats().enabled)return send(503,{error:'SEC filings unavailable',code:'sec_disabled'});try{const x=await sec.filings(filingsMatch[1]);res.setHeader('X-Source','SEC EDGAR');res.setHeader('Cache-Control','public, max-age=300');return send(200,x)}catch{return send(503,{error:'SEC filings unavailable',code:'sec_unavailable'})}}
  const secMatch=/^\/gateway\/sec\/(\d{10})$/.exec(req.url??'');
  if(secMatch){if(!sec.stats().enabled)return send(503,{error:'SEC Company Facts unavailable',code:'sec_disabled'});try{const x=await sec.facts(secMatch[1]);res.writeHead(200,{'Content-Type':'application/json; charset=utf-8','X-Source':'SEC EDGAR','X-Data-SHA256':x.digest,'X-Retrieved-At':new Date(x.retrieved).toISOString(),'Cache-Control':'public, max-age=300'});res.end(x.raw)}catch{send(503,{error:'SEC Company Facts unavailable',code:'sec_unavailable'})}return}

  const match=/^\/gateway\/ecb\/(USD|CAD|GBP|JPY|CHF|AUD|CNY)$/.exec(req.url??'');
  if(!match)return send(404,{error:'Unsupported or unauthorized source'});
  try{const x=await gateway.rates(match[1]);res.writeHead(200,{'Content-Type':'text/csv; charset=utf-8','X-Source':'ECB statistics','X-Data-SHA256':x.digest,'X-Retrieved-At':new Date(x.retrieved).toISOString(),'Cache-Control':'public, max-age=60'});res.end(x.raw)}catch(e){send(503,{error:'ECB reference data unavailable'})}
 });
 server.requestTimeout=20000;server.headersTimeout=10000;server.on('close',()=>{poll?.close();archive?.close();gateway.close();sec.close();void financial?.close()});return server
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const server=createGatewayServer({financialEnabled:process.env.CHARTS_FINANCIAL_ENABLED==='1',financialDatabase:process.env.CHARTS_FINANCIAL_DB, database:process.env.CHARTS_GATEWAY_DB||'charts-gateway.sqlite',enabled:process.env.CHARTS_ECB_ENABLED==='1',cmcKey:process.env.COINMARKETCAP_API_KEY,secEnabled:process.env.CHARTS_SEC_ENABLED==='1',secUserAgent:process.env.CHARTS_SEC_USER_AGENT,archiveEnabled:process.env.CHARTS_ECB_ARCHIVE_ENABLED==='1',aiEnabled:process.env.CHARTS_AI_ENABLED==='1',publicOrigin:process.env.CHARTS_GATEWAY_PUBLIC_ORIGIN});
 server.listen(Number(process.env.CHARTS_GATEWAY_PORT||8797),'127.0.0.1',()=>console.log('ECB gateway listening'));
}

