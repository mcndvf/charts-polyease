import {growthExtras,readPublications,readTelegramSubscribers,userShareAttribution} from './charts-growth-extras.mjs';
// Private aggregates only; the browser never receives visitor IDs, account IDs, or wallet addresses.
import {DatabaseSync} from 'node:sqlite';
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
import {readFileSync} from 'node:fs';
const DAY=86400000,pct=(a,b)=>b?Math.round(a/b*10000)/100:null;
const has=(db,n)=>!!db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name=?").get(n);
const sources=['google','bing','other_search','x','telegram','reddit','polyease','referral','direct','unknown','chatgpt','gemini','claude','perplexity','grok','copilot','deepseek','other_ai'];
const validWindow=d=>[1,7,30].includes(d);
const coreIndexPaths=['/','/en/','/zh-Hans/','/wallet-research/','/hyperliquid-charts/','/pine-script/','/tradingview-alternative/','/compare/tradingview/','/tradingview-migration/','/features/','/ai/'];
export function readIndexInspection(data,now=Date.now()){
 const d=data?.indexInspection,expected=new Set(coreIndexPaths.map(p=>'https://chats.polyease.app'+p));
 if(d?.schema!=='charts.gsc.index.v1'||d.property!=='sc-domain:polyease.app'||!Array.isArray(d.results)||d.results.length!==expected.size||!Number.isFinite(Date.parse(d.retrievedAt))||Date.parse(d.retrievedAt)>now+300000)return null;
 const rows=[];
 for(const r of d.results){if(!expected.delete(r.url)||typeof r.coverageState!=='string'||r.coverageState.length>200||typeof r.verdict!=='string'||r.verdict.length>40)return null;rows.push({url:r.url,verdict:r.verdict,coverageState:r.coverageState,lastCrawlTime:Number.isFinite(Date.parse(r.lastCrawlTime))?r.lastCrawlTime:null,robotsTxtState:r.robotsTxtState??null,indexingState:r.indexingState??null,pageFetchState:r.pageFetchState??null});}
 return {status:now-Date.parse(d.retrievedAt)>3*DAY?'STALE_SNAPSHOT':'SNAPSHOT',retrievedAt:d.retrievedAt,rows};
}
export function readSearchSnapshot(days,path=process.env.CHARTS_GSC_SNAPSHOT_PATH||'/var/lib/polyease-operations/charts-gsc-snapshot.json',now=Date.now()){
 try{
  const data=JSON.parse(readFileSync(path,'utf8'));
  if(data.schema!=='charts.gsc.snapshot.v1'||data.property!=='sc-domain:polyease.app'||data.filter!=='https://chats.polyease.app/')throw Error('invalid_snapshot');
  const w=data.windows[String(days)];if(!w||!Array.isArray(w.date)||!Array.isArray(w.page)||!Array.isArray(w.query))throw Error('invalid_window');
  const valid=r=>Array.isArray(r.keys)&&r.keys.length===1&&typeof r.keys[0]==='string'&&r.keys[0].length<=2048&&Number.isSafeInteger(r.clicks)&&r.clicks>=0&&Number.isSafeInteger(r.impressions)&&r.impressions>=0&&Number.isFinite(r.position)&&r.position>=0;
  if(![...w.date,...w.page,...w.query].every(valid)||!w.page.every(r=>r.keys[0].startsWith(data.filter)))throw Error('invalid_row');
  const impressions=w.date.reduce((a,r)=>a+r.impressions,0),clicks=w.date.reduce((a,r)=>a+r.clicks,0),position=impressions?w.date.reduce((a,r)=>a+r.position*r.impressions,0)/impressions:null;
  const age=Math.max(0,Math.floor((now-Date.parse(data.retrievedAt))/DAY));
  return {status:age>3?'STALE_SNAPSHOT':'SNAPSHOT',retrievedAt:data.retrievedAt,start:w.start,end:w.end,clicks,impressions,ctrPct:pct(clicks,impressions),position:position==null?null:Math.round(position*100)/100,mayBeIncomplete:true,indexInspection:readIndexInspection(data,now),daily:(data.windows['7']?.date??[]).filter(valid).slice().sort((a,b)=>a.keys[0].localeCompare(b.keys[0])).slice(-4).map(r=>({date:r.keys[0],clicks:r.clicks,impressions:r.impressions})),days:w.date.map(r=>({date:r.keys[0],clicks:r.clicks,impressions:r.impressions})),pages:w.page.map(r=>({key:r.keys[0],clicks:r.clicks,impressions:r.impressions,position:r.position})),queries:w.query.map(r=>({key:r.keys[0],clicks:r.clicks,impressions:r.impressions,position:r.position})),queryHasMore:!!w.queryHasMore,pageHasMore:!!w.pageHasMore};
 }catch{return {status:'UNAVAILABLE',clicks:null,impressions:null,ctrPct:null,position:null,days:[],pages:[],queries:[]}}
}
export function aggregateAcquisition(db,evidence,{days,now=Date.now(),official=null,fillStatus='UNAVAILABLE'}){
 if(!validWindow(days))throw Error('INVALID_WINDOW');
 const from=now-days*DAY,inWindow=t=>Number.isFinite(t)&&t>=from&&t<now;
 const ready=['growth_acquisition_first','growth_acquisition_visits','growth_acquisition_accounts'].every(n=>has(db,n));
 const raw=ready?db.prepare('SELECT * FROM growth_acquisition_first').all():[];
 const visits=ready?db.prepare('SELECT visitor,first_at FROM growth_acquisition_visits WHERE first_at>=? AND first_at<?').all(from,now):[];
 const attr=ready?db.prepare('SELECT * FROM growth_acquisition_accounts').all():[];
 const growth=has(db,'growth_wallet_events')?db.prepare('SELECT visitor,event,account_id,first_at FROM growth_wallet_events WHERE first_at>=? AND first_at<?').all(now-90*DAY,now):[];
 const excluded=evidence.excluded,eligible=new Map(evidence.eligible.map(a=>[a.id,a]));
 const testBrowsers=new Set([...attr,...growth].filter(r=>excluded.has(r.account_id)).map(r=>r.visitor));
 const first=new Map(raw.filter(r=>!testBrowsers.has(r.visitor)).map(r=>[r.visitor,r]));
 const attrs=new Map(attr.filter(r=>eligible.has(r.account_id)&&!testBrowsers.has(r.visitor)&&r.first_at<=eligible.get(r.account_id).created_at).map(r=>[r.account_id,r]));
 const visitors=new Set(visits.filter(r=>first.has(r.visitor)).map(r=>r.visitor));
 const cohort=new Set([...first.values()].filter(r=>inWindow(r.first_at)).map(r=>r.visitor));
 const conn=new Set(growth.filter(r=>r.event==='connected'&&inWindow(r.first_at)&&!testBrowsers.has(r.visitor)).map(r=>r.visitor));
 const accountGroup=(id,dimension)=>attrs.get(id)?.[dimension]??(dimension==='source'?'unknown':'/unknown/');
 const browserGroup=(v,dimension)=>first.get(v)?.[dimension]??(dimension==='source'?'unknown':'/unknown/');
 const officialMap=new Map((official??[]).map(r=>[JSON.stringify([r.dimension,r.key]),r]));
 function dimension(dimension){
  const rows=new Map();
  const row=k=>{if(!rows.has(k))rows.set(k,{key:k,visitors:new Set(),firstVisitors:new Set(),connected:new Set(),registrationVisitors:new Set(),registrations:new Set(),walletAccounts:new Set(),handoff:new Set(),linked:new Set()});return rows.get(k)};
  if(dimension==='source')for(const key of sources)row(key);
  for(const v of visitors){const r=row(browserGroup(v,dimension));r.visitors.add(v);if(conn.has(v))r.connected.add(v)}
  for(const v of cohort)row(browserGroup(v,dimension)).firstVisitors.add(v);
  for(const a of eligible.values()){
   if(!inWindow(a.created_at))continue;
   const r=row(accountGroup(a.id,dimension));r.registrations.add(a.id);
   const touch=attrs.get(a.id);
   if(touch&&cohort.has(touch.visitor))r.registrationVisitors.add(touch.visitor);
   if(a.address)r.walletAccounts.add(a.id);
  }
  for(const [id,at] of evidence.first)if(eligible.has(id)&&inWindow(at))row(accountGroup(id,dimension)).handoff.add(id);
  for(const l of evidence.allLinks)if(eligible.has(l.accountId)&&inWindow(l.at))row(accountGroup(l.accountId,dimension)).linked.add(l.accountId);
  for(const x of official??[])if(x.dimension===dimension)row(x.key);
  return [...rows.values()].map(r=>{
   const o=officialMap.get(JSON.stringify([dimension,r.key]));
   const verified=fillStatus!=='UNAVAILABLE';
   return {key:r.key,visitors:ready?r.visitors.size:null,firstVisitors:ready?r.firstVisitors.size:null,connected:ready?r.connected.size:null,registrationVisitors:ready?r.registrationVisitors.size:null,registrations:r.registrations.size,walletAccounts:r.walletAccounts.size,registrationPct:ready?pct(r.registrationVisitors.size,r.firstVisitors.size):null,handoffAccounts:r.handoff.size,linkedAccounts:r.linked.size,confirmedTradingAccounts:verified?(o?.uniqueUsers??0):null,confirmedFills:verified?(o?.fills??0):null,notionalUsd:verified?(o?.sideNotionalUsd??0):null,builderFeeUsd:verified?(o?o.reportedBuilderFeeUsd??null:0):null};
  }).sort((a,b)=>(b.visitors??0)-(a.visitors??0)||b.registrations-a.registrations||a.key.localeCompare(b.key));
 }
 const {questionEntries,contentEntries,builderLeakage,followFunnel}=growthExtras({visitors,cohort,first,eligible,attrs,growth,inWindow,testBrowsers,excluded});
 const shareInstalled=ready&&['growth_acquisition_first','growth_acquisition_accounts'].every(table=>db.prepare('PRAGMA table_info('+table+')').all().some(column=>column.name==='share_type'));
 const userShares=shareInstalled?userShareAttribution({cohort,first,eligible,attrs,inWindow}):null;
 const verifiedFollowRetention=has(db,'charts_follow_orders')&&has(db,'charts_follow_fills')?(()=>{
  const accounts=new Map();for(const r of db.prepare("SELECT o.owner,o.cloid,min(f.filled_at) AS first_fill FROM charts_follow_orders o JOIN charts_follow_fills f ON f.cloid=o.cloid WHERE o.kind IN ('open','close') GROUP BY o.owner,o.cloid").all()){
   const a=eligible.get(r.owner);if(!a||!inWindow(a.created_at)||r.first_fill<a.created_at||r.first_fill>=a.created_at+14*DAY||r.first_fill>=now)continue
   accounts.set(r.owner,(accounts.get(r.owner)??0)+1)
  }
  return {newAccountsWithTwoVerifiedFollows:[...accounts.values()].filter(n=>n>=2).length,cohortNewAccounts:[...eligible.values()].filter(a=>inWindow(a.created_at)).length,definition:'Distinct exchange-verified explicit follow orders filled within 14 days of account creation; registration cohort in reporting window; not backfilled before tagging.'}
 })():null;
 followFunnel.verifiedRetention=verifiedFollowRetention;
 const firstAt=raw.length?raw.reduce((a,r)=>Math.min(a,r.first_at),Infinity):null;
 // Independent completed UTC calendar days, preserving first-touch and test exclusions.
 const dayEnd=Math.floor(now/DAY)*DAY;
 const dailyTraffic=[dayEnd-2*DAY,dayEnd-DAY].map(start=>{
  const end=start+DAY,covered=ready&&firstAt!=null&&firstAt<=start;
  const counts=Object.fromEntries(sources.map(source=>[source,{visitors:0,firstVisitors:0,registrations:0}]));
  const dailyVisits=ready?db.prepare('SELECT DISTINCT visitor FROM growth_acquisition_visits WHERE first_at>=? AND first_at<?').all(start,end):[];
  for(const {visitor} of dailyVisits)if(first.has(visitor)){const k=browserGroup(visitor,'source');(counts[k]??= {visitors:0,firstVisitors:0,registrations:0}).visitors++;}
  for(const r of first.values())if(r.first_at>=start&&r.first_at<end)(counts[r.source]??={visitors:0,firstVisitors:0,registrations:0}).firstVisitors++;
  for(const a of eligible.values())if(a.created_at>=start&&a.created_at<end)(counts[accountGroup(a.id,'source')]??={visitors:0,firstVisitors:0,registrations:0}).registrations++;
  return {date:new Date(start).toISOString().slice(0,10),covered,sources:covered?counts:null};
 });
 const unknown=[...eligible.values()].filter(a=>inWindow(a.created_at)&&!attrs.has(a.id));
 const unknownBeforeFirstObserved=firstAt==null?null:unknown.filter(a=>a.created_at<firstAt).length;
 const unknownSinceFirstObserved=firstAt==null?null:unknown.filter(a=>a.created_at>=firstAt).length;

 return {dailyTraffic,userShares,telemetry:ready?'AVAILABLE':'NOT_INSTALLED',firstObservedAt:firstAt==null?null:new Date(firstAt).toISOString(),excludedKnownTestBrowsers:testBrowsers.size,activeVisitors:ready?visitors.size:null,newFirstVisitors:ready?cohort.size:null,attributedRegistrations:[...eligible.values()].filter(a=>inWindow(a.created_at)&&attrs.has(a.id)).length,unknownRegistrations:unknown.length,unknownBeforeFirstObserved,unknownSinceFirstObserved,fillStatus,sources:dimension('source'),landings:dimension('landing'),questionEntries,contentEntries,builderLeakage,followFunnel};
}
export async function collectAcquisition(db,pg,classification,days,now=new Date(),fetchTrades){
 if(!validWindow(days))throw Error('INVALID_WINDOW');
 const {collectChartsGrowth}=await import('./charts-growth.mjs');
 const {readVisibility,readRecommendations}=await import('./charts-ai-visibility.mjs');
 fetchTrades??=(await import('./builder-analytics.mjs')).builderTradeWindow;
 let evidence=null,official=null;
 let attrs=new Map();
 const report=await collectChartsGrowth(db,pg,classification,days,now,async(from,to,orders,tests)=>{
  const enriched=new Map([...orders].map(([hash,actor])=>{const a=attrs.get(Number(actor.userId));return [hash,{...actor,acquisition:{source:a?.source??'unknown',landing:a?.landing??'/unknown/'}}]}));
  const r=await fetchTrades(from,to,enriched,tests);
  if(r.complete&&!Array.isArray(r.productionByAcquisition))throw Error('ACQUISITION_GROUPS_UNAVAILABLE');
  if(r.complete)official=r.productionByAcquisition;
  return r;
 },value=>{
  evidence=value;
  const eligible=new Map(value.eligible.map(a=>[a.id,a]));
  const raw=has(db,'growth_acquisition_accounts')?db.prepare('SELECT * FROM growth_acquisition_accounts').all():[];
  const growth=has(db,'growth_wallet_events')?db.prepare('SELECT visitor,account_id FROM growth_wallet_events WHERE first_at>=? AND first_at<?').all(+now-90*DAY,+now):[];
  const tests=new Set([...raw,...growth].filter(r=>value.excluded.has(r.account_id)).map(r=>r.visitor));
  attrs=new Map(raw.filter(r=>eligible.has(r.account_id)&&!tests.has(r.visitor)&&r.first_at<=eligible.get(r.account_id).created_at).map(r=>[r.account_id,r]));
 });
 if(!evidence)throw Error('EVIDENCE_UNAVAILABLE');
 return {schema:'polyease.charts-acquisition.v1',days,from:report.from,to:report.to,...aggregateAcquisition(db,evidence,{days,now:+now,official,fillStatus:report.window.fillStatus}),publications:readPublications(days,+now),telegramSubscribers:readTelegramSubscribers(+now),google:readSearchSnapshot(days,undefined,+now),aiVisibility:readVisibility(days,{now:+now}),aiRecommendations:readRecommendations({now:+now})};
}
// Match the account writer's bounded SQLite busy timeout without changing journal mode.
export function openAcquisitionDb(path){return new DatabaseSync(path,{readOnly:true,timeout:5000})}
async function main(){
 const days=Number(process.argv[2]);if(!validWindow(days))throw Error('INVALID_WINDOW');
 const {loadTestWallets,resolveReportingTests}=await import('./test-wallet-manager.mjs');
 const {Client}=createRequire(import.meta.url)('pg');
 const pg=new Client({connectionString:process.env.DATABASE_URL,connectionTimeoutMillis:3000});
 const db=openAcquisitionDb('/var/lib/private/charts-accounts/accounts.sqlite');
 try{await pg.connect();await pg.query('BEGIN READ ONLY');await pg.query("SET LOCAL statement_timeout='5000ms'");const classification=await resolveReportingTests(pg,loadTestWallets());const report=await collectAcquisition(db,pg,classification,days);await pg.query('COMMIT');console.log(JSON.stringify(report));}finally{db.close();await pg.end().catch(()=>{})}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)main().catch(e=>{console.error('CHARTS_ACQUISITION_UNAVAILABLE',e.name,e.code??'',Number.isInteger(e.errcode)?e.errcode:'');process.exitCode=1});
