import {readFileSync,statSync} from 'node:fs';
import {createInterface} from 'node:readline';
import {pathToFileURL} from 'node:url';
import {loadStudy,runStudy} from '../../public/ai/study.mjs';
import {correlations,comprehensiveReport} from '../../public/ai/report.mjs';
import {buildDeepLink,DEEPLINK_PERIODS} from '../../public/deeplink.mjs';
import {seedCoins} from '../../public/market.mjs';
import {normalizeCondition} from '../../public/conditions.mjs';
const protocol='2025-11-25';
const obj=(properties,required=Object.keys(properties))=>({type:'object',properties,required,additionalProperties:false});
const num={type:'number'},str={type:'string'};
const screen=obj({indicator:str,params:{type:'array',items:num,maxItems:4},field:str,op:{enum:['all','gte','lte']},threshold:{type:['number','null']},direction:{enum:['asc','desc']}});
const backtest=obj({strategyFamily:{enum:['SMA','EMA','RSI','DONCHIAN','ALL']},capital:num,trainBars:{type:'integer',minimum:2},testBars:{type:'integer',minimum:2},feeBps:num,slippageBps:num,stopPct:num,targetPct:num,ambiguity:{enum:['reject','stop-first','target-first']},continuous:{type:'boolean'},fundingMode:{enum:['off','hourly']}},['strategyFamily','capital','trainBars','testBars','feeBps','slippageBps','stopPct','targetPct','ambiguity']);
const tools=[
 ['snapshot_summary','List the explicitly loaded frozen study identity and source coverage',obj({})],
 ['indicator_screen','Read-only descriptive indicator filter',screen],
 ['walk_forward','Existing portfolio simulation, no trading',backtest],
 ['correlation','Aligned completed-bar Pearson log-return correlation',obj({})],
 ['research_report','Combined screen, portfolio and correlation report with frozen evidence',obj({screen,backtest})],
 ['search_markets','Search only the explicitly imported study; not a live exchange catalog',obj({query:{type:'string',maxLength:64}})],
 ['get_market_snapshot','Read the last completed bar in an explicitly loaded frozen study; not a live quote',obj({marketId:{type:'string',maxLength:180}})],
 ['open_chart','Return a public CHATS chart URL for BTC, ETH, SOL or HYPE; opens nothing and performs no trading',obj({coin:{enum:seedCoins},period:{enum:DEEPLINK_PERIODS}})]
].map(([name,description,inputSchema])=>({name,description,inputSchema,annotations:{readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false}}));
function validateScreen(a){
 if(!['all','gte','lte'].includes(a?.op)||!['asc','desc'].includes(a?.direction))throw Error('Invalid screen settings');
 const c=normalizeCondition(a,{allowAll:true,maxPeriod:500});return {...c,direction:a.direction};
}
function validateBacktest(a){
 if(!a||!['SMA','EMA','RSI','DONCHIAN','ALL'].includes(a.strategyFamily)||!Number.isSafeInteger(a.trainBars)||!Number.isSafeInteger(a.testBars)||a.trainBars>5000||a.testBars>5000)throw Error('Invalid backtest settings');
 return Object.fromEntries(Object.keys(backtest.properties).filter(k=>Object.hasOwn(a,k)).map(k=>[k,a[k]]));
}
export function researchHandler(study){
 let initialized=false;
 const success=(id,result)=>({jsonrpc:'2.0',id,result}),error=(id,code,message)=>({jsonrpc:'2.0',id,error:{code,message}});
 return async r=>{
  const id=r?.id??null;
  if(!r||r.jsonrpc!=='2.0'||typeof r.method!=='string')return error(id,-32600,'Invalid request');
  if(r.method==='notifications/initialized'&&!Object.hasOwn(r,'id')){initialized=true;return null}
  if(!Object.hasOwn(r,'id'))return null;
  if(r.method==='initialize')return success(id,{protocolVersion:protocol,capabilities:{tools:{listChanged:false}},serverInfo:{name:'polyease-local-research',version:'1.0.0'},instructions:'Read-only explicitly loaded local bundle. Results are not advice or real trades. No arbitrary file or network access.'});
  if(r.method==='ping')return success(id,{});
  if(!initialized)return error(id,-32000,'Initialize first');
  if(r.method==='tools/list')return success(id,{tools});
  if(r.method!=='tools/call')return error(id,-32601,'Method not found');
  const name=r.params?.name,a=r.params?.arguments??{};
  if(!tools.some(t=>t.name===name))return error(id,-32602,'Unknown tool');
  try{
   let result;
   if(name==='snapshot_summary')result={availableFromMs:study.availableFromMs,rawSha256:study.hash,assets:study.snapshots.map(s=>({id:s.id,metadata:s.metadata}))};
   if(name==='indicator_screen')result=runStudy(study,'screen',validateScreen(a));
   if(name==='walk_forward')result=runStudy(study,'backtest',validateBacktest(a));
   if(name==='correlation')result={rawSha256:study.hash,availableFromMs:study.availableFromMs,...correlations(study)};
   if(name==='research_report')result=comprehensiveReport(study,{screen:validateScreen(a.screen),backtest:validateBacktest(a.backtest)});
   if(name==='search_markets'){
    if(!a||Object.keys(a).join(',')!=='query'||typeof a.query!=='string'||a.query.length>64)throw Error('Invalid query');
    const q=a.query.toLowerCase().trim();
    result={source:'explicitly-loaded-frozen-study',assets:study.snapshots.filter(s=>s.metadata.market.id.toLowerCase().includes(q)).map(s=>({market:s.metadata.market,period:s.metadata.period,lastClose:s.metadata.lastClose}))};
   }
   if(name==='get_market_snapshot'){
    if(!a||Object.keys(a).join(',')!=='marketId'||typeof a.marketId!=='string'||a.marketId.length>180)throw Error('Invalid market ID');
    const s=study.snapshots.find(s=>s.metadata.market.id===a.marketId);if(!s)throw Error('Market not in loaded study');
    result={source:'explicitly-loaded-frozen-study',live:false,market:s.metadata.market,period:s.metadata.period,asOf:s.metadata.lastClose,lastCompletedBar:s.rows.at(-1),rawSha256:study.hash};
   }
   if(name==='open_chart'){
    if(!a||Object.keys(a).sort().join(',')!=='coin,period'||!seedCoins.includes(a.coin)||!DEEPLINK_PERIODS.includes(a.period))throw Error('Unsupported chart shortcut');
    const url=new URL(buildDeepLink({coin:a.coin,period:a.period,view:'live'}),'https://chats.polyease.app');url.searchParams.set('utm_source','charts-mcp');
    result={url:url.href,market:a.coin,period:a.period,availability:'Market availability checked by the website. No trade or account access.'};
   }
   const text=JSON.stringify(result);
   if(Buffer.byteLength(text)>8e6)throw Error('Report exceeds output limit');
   return success(id,{content:[{type:'text',text}]});
  }catch(e){return success(id,{isError:true,content:[{type:'text',text:String(e.message).slice(0,500)}]})}
 };
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const file=process.argv[2];
 if(!file||statSync(file).size>8e6)throw Error('Provide one explicitly selected local bundle (8 MB maximum)');
 const handler=researchHandler(await loadStudy(readFileSync(file,'utf8')));
 const rl=createInterface({input:process.stdin,crlfDelay:Infinity,terminal:false});
 for await(const line of rl){
  let result;
  try{if(Buffer.byteLength(line)>65536)throw Error('Request too large');result=await handler(JSON.parse(line))}
  catch{result={jsonrpc:'2.0',id:null,error:{code:-32700,message:'Invalid JSON or request too large'}}}
  if(result)process.stdout.write(JSON.stringify(result)+'\n');
 }
}
