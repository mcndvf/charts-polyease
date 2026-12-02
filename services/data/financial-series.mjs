import {financialRefreshInterval,BLS_REFRESH_BUDGET} from './financial-refresh.mjs';
import {readEconomicVintage,economicVintagePoints,VINTAGE_CLOCK} from './economic-vintages.mjs';
import {DatabaseSync} from 'node:sqlite';
import {createHash} from 'node:crypto';
import {createScheduler, ECB_INTERNAL_CONFIG} from './scheduler.mjs';
import {CBOE_DAILY_IDS} from '../../public/financial-symbols.mjs';
import {checkEntitlement} from '../../public/data/registry.mjs';
import {endpoint, observations, parseCSV} from '../../public/macro/data.mjs';

const HOUR=3600000, DAY=24*HOUR, MAX=4*1024*1024;
const TREASURY_COLUMNS=Object.freeze({'UST:US02Y':'2 Yr','UST:US10Y':'10 Yr','UST:US30Y':'30 Yr'});
const TREASURY_BASE='https://home.treasury.gov/resource-center/data-chart-center/interest-rates/daily-treasury-rate-archives/';
const specs=[
 ...Object.keys(TREASURY_COLUMNS).map(id=>[id,'us-treasury-yields','D','scalar','percent',[]]),
 ['ECB:EURUSD','ecb-reference-fx','D','scalar','USD/EUR',['ECB:EXR.D.USD.EUR.SP00.A']],
 ['BLS:CUUR0000SA0','bls-public-series','M','scalar','index 1982-84=100',['ECONOMICS:USCPI']],
 ['BLS:CUSR0000SA0','bls-public-series','M','scalar','index 1982-84=100',['FRED:CPIAUCSL']],
 ['BLS:LNS14000000','bls-public-series','M','scalar','percent',['FRED:UNRATE']],
 ['BLS:CES0000000001','bls-public-series','M','scalar','thousands of persons',['FRED:PAYEMS']],
 ...CBOE_DAILY_IDS.map(id=>[id,'cboe-volatility','D',id==='CBOE:VVIX'?'scalar':'ohlc','index',[]]),
];
export const SERIES=Object.freeze(specs.map(([id,sourceId,frequency,kind,unit,aliases])=>Object.freeze({id,sourceId,frequency,kind,unit,aliases:Object.freeze(aliases)})));
export const FINANCIAL_SYMBOLS=Object.freeze(SERIES.map(s=>Object.freeze({...s,ticker:s.id.split(':').at(-1),assetType:s.id.startsWith('CBOE:')?'index':s.id==='ECB:EURUSD'?'forex':'economic',category:s.id.startsWith('CBOE:')?'volatility':s.id==='ECB:EURUSD'?'reference-rate':'macro',tradable:false,realtime:false,nativeTimeframe:s.frequency})));
const scopeFor=(sourceId,ids=[])=>({operation:'financialSeries',params:ids.length===1?{id:ids[0]}:sourceId==='cboe-volatility'&&ids.length===CBOE_DAILY_IDS.length&&CBOE_DAILY_IDS.every(id=>ids.includes(id))?{group:'daily-volatility'}:{}});
const entitled=(sourceId,purpose,ids)=>checkEntitlement(sourceId,purpose,scopeFor(sourceId,ids)).allowed;
const lookup=new Map(SERIES.flatMap(s=>[s.id,...s.aliases].map(id=>[id,s])));
export function resolveSeries(id){return typeof id==='string'?lookup.get(id.toUpperCase())??null:null}
const finite=x=>typeof x==='number'&&Number.isFinite(x);
const stamp=x=>Number.isSafeInteger(x)&&x>=0;
const validPeriod=(p,f)=>typeof p==='string'&&(f==='M'?/^\d{4}-(0[1-9]|1[0-2])$/.test(p):/^\d{4}-\d{2}-\d{2}$/.test(p)&&!Number.isNaN(Date.parse(p))&&new Date(p).toISOString().slice(0,10)===p);
function normalize(spec,rows){
 if(!Array.isArray(rows)||!rows.length||rows.length>50000)throw Error('invalid series rows');
 const seen=new Set();
 return rows.map(r=>{
  if(!validPeriod(r.period,spec.frequency)||seen.has(r.period))throw Error('invalid or duplicate period');
  seen.add(r.period);
  if(spec.kind==='scalar'){
   if(r.value===null&&r.status==='missing')return {period:r.period,value:null,status:'missing'};
   if(!finite(r.value)||r.status!==undefined&&r.status!=='preliminary')throw Error('invalid value');
   return {period:r.period,value:r.value,...(r.status==='preliminary'?{status:'preliminary'}:{})};
  }
  const {open,high,low,close}=r;
  if(![open,high,low,close].every(finite)||low<=0||high<=0||open<=0||close<=0)throw Error('invalid OHLC');
  const invalid=high<low||low>Math.min(open,close)||high<Math.max(open,close);
  if(invalid&&r.status!=='invalid_ohlc'||!invalid&&r.status!==undefined)throw Error('invalid OHLC');
  return {period:r.period,open,high,low,close,...(invalid?{status:'invalid_ohlc'}:{})};
 }).sort((a,b)=>a.period.localeCompare(b.period));
}
export function parseCboeVix(raw,id='CBOE:VIX'){
 if(!CBOE_DAILY_IDS.includes(id))throw Error('unregistered CBOE index');
 const rows=parseCSV(raw).map(r=>{
  const m=/^(\d{2})\/(\d{2})\/(\d{4})$/.exec(r.DATE??'');
  if(!m)throw Error('invalid Cboe date');
  const number=k=>typeof r[k]==='string'&&r[k].trim()!==''?Number(r[k]):NaN;
  if(id==='CBOE:VVIX')return {period:m[3]+'-'+m[1]+'-'+m[2],value:number('VVIX')};
  const open=number('OPEN'),high=number('HIGH'),low=number('LOW'),close=number('CLOSE');
  return {period:m[3]+'-'+m[1]+'-'+m[2],open,high,low,close,...(low>Math.min(open,close)||high<Math.max(open,close)?{status:'invalid_ohlc'}:{})};
 });
 return normalize(resolveSeries(id),rows);
}
export function parseTreasuryYields(raw,year){
 const data=Object.fromEntries(Object.keys(TREASURY_COLUMNS).map(id=>[id,[]]));
 for(const row of parseCSV(raw)){
  const m=/^(\d{2})\/(\d{2})\/(\d{4})$/.exec(row.Date??'');
  if(!m||Number(m[3])!==year)throw Error('invalid Treasury date');
  const period=m[3]+'-'+m[1]+'-'+m[2];
  for(const [id,column] of Object.entries(TREASURY_COLUMNS)){
   const v=row[column];
   if(typeof v!=='string')throw Error('missing Treasury column');
   if(v===''||v==='N/A')data[id].push({period,value:null,status:'missing'});
   else if(!/^\d+(?:\.\d+)?$/.test(v)||Number(v)>100)throw Error('invalid Treasury rate');
   else data[id].push({period,value:Number(v)});
  }
 }
 return Object.fromEntries(Object.entries(data).map(([id,rows])=>[id,normalize(resolveSeries(id),rows)]));
}
const BLS=['CUSR0000SA0','LNS14000000','CES0000000001','CUUR0000SA0'];
export function parseBlsSeries(raw){
 if(raw?.status!=='REQUEST_SUCCEEDED'||!Array.isArray(raw.Results?.series)||raw.Results.series.length!==BLS.length)throw Error('invalid BLS response');
 const data={};
 for(const s of raw.Results.series){
  const id='BLS:'+s.seriesID,spec=resolveSeries(id);
  if(!BLS.includes(s.seriesID)||Object.hasOwn(data,id)||!Array.isArray(s.data))throw Error('invalid BLS identity');
  data[id]=normalize(spec,s.data.filter(x=>x.period!=='M13').map(x=>{
   if(!/^\d{4}$/.test(x.year)||!/^M(0[1-9]|1[0-2])$/.test(x.period))throw Error('invalid BLS period');
   const period=x.year+'-'+x.period.slice(1);
   if(x.value==='-'&&Array.isArray(x.footnotes)&&x.footnotes.some(f=>typeof f.text==='string'&&f.text.length))return {period,value:null,status:'missing'};
   const value=typeof x.value==='string'&&/^-?\d+(?:\.\d+)?$/.test(x.value)?Number(x.value):NaN;
   return {period,value,...(x.footnotes?.some(f=>f.code==='P')?{status:'preliminary'}:{})};
  }));
 }
 return data;
}
async function read(fetcher,url,options={}){
 const r=await fetcher(url,{...options,redirect:'error',signal:AbortSignal.timeout(15000)});
 if(!r.ok||!r.body)throw Error('upstream HTTP '+r.status);
 const reader=r.body.getReader(),parts=[];let size=0;
 try{for(;;){const x=await reader.read();if(x.done)break;size+=x.value.byteLength;if(size>MAX){await reader.cancel();throw Error('response exceeds limit')}parts.push(Buffer.from(x.value))}}finally{reader.releaseLock()}
 return new TextDecoder('utf-8',{fatal:true}).decode(Buffer.concat(parts));
}
export function standardAdapters({fetcher=fetch,now=Date.now}={}){
 const profile=(adapter)=>({...ECB_INTERNAL_CONFIG,ttlMs:0,cacheLimit:0,operations:{financialSeries:1},adapter});
 return [
  {sourceId:'ecb-reference-fx',intervalMs:6*HOUR,seriesIds:['ECB:EURUSD'],profile:profile(async()=>{
   const raw=await read(fetcher,endpoint('USD',365));
   const data={'ECB:EURUSD':observations(raw,'USD').map(x=>({period:x.date,value:x.value}))};
   return {sourceId:'ecb-reference-fx',visibility:'public',data};
  })},
  {sourceId:'bls-public-series',intervalMs:DAY,seriesIds:BLS.map(x=>'BLS:'+x),profile:profile(async()=>{
   const year=new Date(now()).getUTCFullYear();
   const raw=await read(fetcher,'https://api.bls.gov/publicAPI/v1/timeseries/data/',{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json','User-Agent':'CHATS financial series reader'},body:JSON.stringify({seriesid:BLS,startyear:String(year-9),endyear:String(year)})});
   return {sourceId:'bls-public-series',visibility:'public',data:parseBlsSeries(JSON.parse(raw))};
  })},
  // The project's confirmed scope is the six registered historical volatility series.
  {sourceId:'cboe-volatility',intervalMs:6*HOUR,seriesIds:[...CBOE_DAILY_IDS],profile:profile(async()=>{
   const data={};
   // Bounded batches limit concurrent upstream requests; all files still commit atomically.
   for(let i=0;i<CBOE_DAILY_IDS.length;i+=2)await Promise.all(CBOE_DAILY_IDS.slice(i,i+2).map(async id=>{
    const raw=await read(fetcher,'https://cdn-api.cboe.com/api/global/us_indices/daily_prices/'+id.split(':')[1]+'_History.csv');
    data[id]=parseCboeVix(raw,id);
   }));
   return {sourceId:'cboe-volatility',visibility:'public',data};
  })},
  {sourceId:'us-treasury-yields',intervalMs:6*HOUR,seriesIds:Object.keys(TREASURY_COLUMNS),profile:profile(async()=>{
   const year=new Date(now()).getUTCFullYear();
   const data=Object.fromEntries(Object.keys(TREASURY_COLUMNS).map(id=>[id,[]]));
   for(const y of [year-1,year]){
    const raw=await read(fetcher,TREASURY_BASE+'par-yield-curve-rates-'+y+'.csv');
    const batch=parseTreasuryYields(raw,y);
    for(const id of Object.keys(data))data[id].push(...batch[id]);
   }
   return {sourceId:'us-treasury-yields',visibility:'public',data};
  })}
 ];
}

export function createFinancialSeries({database=':memory:',now=Date.now,jobs=standardAdapters({now}),maxBytes=128*1024*1024,economicVintages=false,lowLatency=false,releaseCalendar=null}={}){
 const db=new DatabaseSync(database);
 db.exec(`CREATE TABLE IF NOT EXISTS financial_series_blobs(digest TEXT PRIMARY KEY, body TEXT NOT NULL, bytes INTEGER NOT NULL) STRICT;
 CREATE TABLE IF NOT EXISTS financial_series_captures(id TEXT NOT NULL, captured INTEGER NOT NULL, digest TEXT NOT NULL REFERENCES financial_series_blobs(digest), PRIMARY KEY(id,captured)) STRICT;
 CREATE TABLE IF NOT EXISTS financial_series_updates(source TEXT PRIMARY KEY, attempted INTEGER NOT NULL, success INTEGER, error TEXT) STRICT;
 CREATE TABLE IF NOT EXISTS financial_series_attempts(source TEXT NOT NULL, attempted INTEGER NOT NULL, PRIMARY KEY(source,attempted)) STRICT;`);
 const sourceIds=new Set(),seriesIds=new Set();
 for(const j of jobs){
  if(sourceIds.has(j.sourceId)||!Number.isSafeInteger(j.intervalMs)||j.intervalMs<1000||!Array.isArray(j.seriesIds)||!j.seriesIds.length)throw Error('invalid adapter job');
  sourceIds.add(j.sourceId);
  for(const id of j.seriesIds){const s=resolveSeries(id);if(!s||s.id!==id||s.sourceId!==j.sourceId||seriesIds.has(id))throw Error('invalid adapter series');seriesIds.add(id)}
 }
 const calendar=lowLatency&&releaseCalendar?releaseCalendar:null;
 let releases=null,calendarAttempt=-Infinity,calendarPending=null;
 function refreshCalendar(t){if(!calendar||calendarPending||t-calendarAttempt<3600000)return;calendarAttempt=t;calendarPending=calendar.load().then(x=>{releases=x.rows.filter(r=>['CPI','Employment situation'].includes(r.title)).map(r=>r.time)}).catch(()=>{releases=null}).finally(()=>calendarPending=null)}
 const scheduler=createScheduler({providers:Object.fromEntries(jobs.map(j=>[j.sourceId,j.profile]))});
 const countAttempts=db.prepare('SELECT count(*) AS n FROM financial_series_attempts WHERE source=? AND attempted>?');
 const insertAttempt=db.prepare('INSERT OR IGNORE INTO financial_series_attempts VALUES(?,?)');
 const pruneAttempts=db.prepare('DELETE FROM financial_series_attempts WHERE attempted<=?');
 const readUpdate=db.prepare('SELECT attempted,success,error FROM financial_series_updates WHERE source=?');
 const putUpdate=db.prepare('INSERT INTO financial_series_updates VALUES(?,?,?,?) ON CONFLICT(source) DO UPDATE SET attempted=excluded.attempted,success=excluded.success,error=excluded.error');
 const getBlob=db.prepare('SELECT digest FROM financial_series_blobs WHERE digest=?');
 const putBlob=db.prepare('INSERT INTO financial_series_blobs VALUES(?,?,?)');
 const putCapture=db.prepare('INSERT INTO financial_series_captures VALUES(?,?,?) ON CONFLICT(id,captured) DO UPDATE SET digest=excluded.digest');
 const readCapture=db.prepare('SELECT c.captured,c.digest,b.body FROM financial_series_captures c JOIN financial_series_blobs b ON c.digest=b.digest WHERE c.id=? AND c.captured<=? ORDER BY c.captured DESC LIMIT 1');
 const readCaptures=db.prepare('WITH c AS (SELECT captured,digest,LAG(digest) OVER(ORDER BY captured) AS previous FROM financial_series_captures WHERE id=? AND captured<=?) SELECT c.captured,b.body FROM c JOIN financial_series_blobs b ON c.digest=b.digest WHERE c.previous IS NULL OR c.previous<>c.digest ORDER BY c.captured DESC LIMIT 5000');
 const total=db.prepare('SELECT COALESCE(SUM(bytes),0) AS n FROM financial_series_blobs');
 let polling=null,timer=null,drainTimer=null,stopped=false,catalogSnapshot=null;
 const periodsByJob=new Map();
 function drain(){
  clearTimeout(drainTimer);const {nextWakeAt,started}=scheduler.drain();
  for(const p of started)p.finally(drain);
  if(nextWakeAt!==null)drainTimer=setTimeout(drain,Math.max(1,nextWakeAt-performance.now()));
 }
 function capture(job,data,captured){
  if(!stamp(captured)||!data||Object.keys(data).length!==job.seriesIds.length||!job.seriesIds.every(id=>Object.hasOwn(data,id)))throw Error('invalid adapter result');
  const items=job.seriesIds.map(id=>{
   const rows=normalize(resolveSeries(id),data[id]);
   if(rows.some(x=>x.period>new Date(captured).toISOString().slice(0,x.period.length)))throw Error('future observation');
   const body=JSON.stringify(rows);
   return {id,body,bytes:Buffer.byteLength(body),digest:createHash('sha256').update(body).digest('hex')};
  });
  db.exec('BEGIN IMMEDIATE');
  try{
   for(const x of items){
    if(!getBlob.get(x.digest)){if(total.get().n+x.bytes>maxBytes)throw Error('archive storage cap reached');putBlob.run(x.digest,x.body,x.bytes)}
    putCapture.run(x.id,captured,x.digest);
   }
   db.exec('COMMIT');catalogSnapshot=null;periodsByJob.set(job.sourceId,items.map(x=>JSON.parse(x.body).at(-1)?.period));
  }catch(e){db.exec('ROLLBACK');throw e}
 }
 function poll(){
  if(stopped)return Promise.reject(Error('series service stopped'));
  if(polling)return polling;
  polling=(async()=>{
   const result=[];
   refreshCalendar(now());
   for(const j of jobs){
    if(!entitled(j.sourceId,'serverInternal',j.seriesIds)){result.push({sourceId:j.sourceId,status:'entitlement_pending'});continue}
    const t=now(),previous=readUpdate.get(j.sourceId);
    if(lowLatency&&!periodsByJob.has(j.sourceId))periodsByJob.set(j.sourceId,j.seriesIds.map(id=>{const r=readCapture.get(id,t);return r?JSON.parse(r.body).at(-1)?.period:null}));
    const latestPeriods=periodsByJob.get(j.sourceId)??[];
    const newSeries=previous?.success!=null&&!previous.error&&(lowLatency?latestPeriods.some(p=>!p):j.seriesIds.some(id=>!readCapture.get(id,t)));
    const interval=lowLatency?financialRefreshInterval(j.sourceId,t,latestPeriods,previous?.error,releases):j.intervalMs;
    // At a faster publication window use the current interval, not the old slow deadline.
    if(previous&&t-previous.attempted<interval&&!newSeries){result.push({sourceId:j.sourceId,status:'not_due'});continue}
    if(lowLatency&&j.sourceId==='bls-public-series'){
     if(countAttempts.get(j.sourceId,t-DAY).n>=BLS_REFRESH_BUDGET){result.push({sourceId:j.sourceId,status:'budget_wait'});continue}
     pruneAttempts.run(t-DAY);insertAttempt.run(j.sourceId,t);
    }
    putUpdate.run(j.sourceId,t,previous?.success??null,null);
    try{
     const request=scheduler.request({sourceId:j.sourceId,purpose:'serverInternal',...scopeFor(j.sourceId,j.seriesIds)});drain();
     const x=await request,captured=now();
     capture(j,x.data,captured);putUpdate.run(j.sourceId,t,captured,null);
     result.push({sourceId:j.sourceId,status:'updated'});
    }catch(e){putUpdate.run(j.sourceId,t,previous?.success??null,String(e.message).slice(0,300));result.push({sourceId:j.sourceId,status:'failed'})}
   }
   return result;
  })().finally(()=>{polling=null});
  return polling;
 }
 function history(id,{asOf=now(),from,to,limit=10000}={}){
  const spec=resolveSeries(id);
  if(!spec)throw Error('unknown series');
  if(!entitled(spec.sourceId,'serverInternal',[spec.id]))throw Error('series entitlement pending');
  if(!stamp(asOf)||asOf>now()||!Number.isSafeInteger(limit)||limit<1||limit>50000)throw Error('invalid history query');
  const row=readCapture.get(spec.id,asOf);
  if(!row)return null;
  const rows=JSON.parse(row.body).filter(x=>(from==null||x.period>=from)&&(to==null||x.period<=to)).slice(-limit);
  return {series:spec,capturedAt:row.captured,digest:row.digest,availability:'capture_only',...(spec.sourceId==='ecb-reference-fx'?{source:'ECB statistics',originalDataUrl:'https://data-api.ecb.europa.eu/service/data/EXR/D.USD.EUR.SP00.A?format=csvdata&lastNObservations=365',normalization:'Original daily reference values, selected fields; not executable prices'}:spec.sourceId==='us-treasury-yields'?{source:'U.S. Treasury',originalDataUrl:'https://home.treasury.gov/resource-center/data-chart-center/interest-rates/TextView?type=daily_treasury_yield_curve'}:{}),rows};
 }
 function publicHistory(id,options){
  const spec=resolveSeries(id);
  if(!spec||!entitled(spec.sourceId,'serverPublic',[spec.id]))throw Error('series public entitlement pending');
  return history(spec.id,options);
 }
 function publicTimeline(id,{asOf=now(),transform}={}){
  const spec=resolveSeries(id);
  if(!spec||spec.kind!=='scalar'||!entitled(spec.sourceId,'serverPublic',[spec.id]))throw Error('series public entitlement pending');
  if(!stamp(asOf)||asOf>now())throw Error('invalid history query');
  if(transform!==undefined&&(transform!=='monthly_change_persons'||spec.id!=='BLS:CES0000000001'))throw Error('unsupported timeline transform');
  // Each point represents the most recent observation actually captured at
  // that instant, not the date of a retrospective release or revision.
  const captures=readCaptures.all(spec.id,asOf).reverse();
  const archive=economicVintages?readEconomicVintage(spec.id):null;
  const points=economicVintagePoints(archive,{before:captures[0]?.captured??Infinity,asOf,transform});
  for(const c of captures){
   const rows=JSON.parse(c.body),row=rows.at(-1);
   if(!row)continue;
   if(transform==='monthly_change_persons'){
    const previous=rows.at(-2),date=new Date(row.period+'-01T00:00:00Z');
    date.setUTCMonth(date.getUTCMonth()-1);
    if(previous?.period!==date.toISOString().slice(0,7)||!finite(previous.value)||!finite(row.value)){
     row.value=null;row.status='missing';
    }else{
     row.value=Math.round((row.value-previous.value)*1000);
     if(previous.status==='preliminary')row.status='preliminary';
    }
   }
   const previous=points.at(-1);
   if(!previous||previous.origin==='ALFRED'||previous.period!==row.period||previous.value!==row.value||previous.status!==(row.status??null))
    points.push({availableAt:c.captured,period:row.period,value:row.value,status:row.status??null});
  }
  return {series:spec,source:spec.sourceId==='cboe-volatility'?'CBOE':spec.sourceId==='ecb-reference-fx'?'ECB statistics':spec.sourceId==='us-treasury-yields'?'U.S. Treasury':'BLS',availability:archive?'vintage_date_and_capture':'capture_only',...(archive?{vintageArchive:{source:archive.meta.source,url:archive.meta.url,downloadedDate:archive.meta.downloadedDate,clock:VINTAGE_CLOCK,firstVintage:archive.rows[0]?.start,sha256:archive.meta.sha256}}:{}),...(transform?{transform,unit:'persons'}:{}),points};
 }
 function publicCatalog(){
  return FINANCIAL_SYMBOLS.filter(s=>entitled(s.sourceId,'serverPublic',[s.id]));
 }
 function publicCatalogSnapshot(){
  if(!catalogSnapshot)catalogSnapshot=publicCatalog().map(x=>{
   const h=publicHistory(x.id,{limit:2});
   return {...x,available:!!h?.rows.at(-1),capturedAt:h?.capturedAt??null,digest:h?.digest??null,latest:h?.rows.at(-1)??null,previous:h?.rows.at(-2)??null};
  });
  return catalogSnapshot;
 }
 return {poll,history,publicHistory,publicTimeline,publicCatalog,publicCatalogSnapshot,resolveSeries,latest(id,options){const h=history(id,{...options,limit:1});return h?{...h,rows:h.rows[0]??null}:null},
  status:()=>jobs.map(j=>({sourceId:j.sourceId,intervalMs:j.intervalMs,lowLatency,enabled:entitled(j.sourceId,'serverInternal',j.seriesIds),...readUpdate.get(j.sourceId)})),
  start({checkMs=60000}={}){if(stopped||timer||!Number.isSafeInteger(checkMs)||checkMs<1000)throw Error('invalid poll start');timer=setInterval(()=>void poll().catch(()=>{}),checkMs);timer.unref();return poll()},
  async close(){stopped=true;clearInterval(timer);await polling;await calendarPending;clearTimeout(drainTimer);db.close()}
 };
}
