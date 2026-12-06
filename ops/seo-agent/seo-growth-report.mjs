// Private aggregate snapshots only. No external credentials in the operations server.
import {readFileSync,statSync} from "node:fs";
const DAY=86400000;
const FILTER="https://polyease.app/";
const validDate=v=>typeof v==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v;
const num=v=>Number.isSafeInteger(v)&&v>=0;
const countKeys=["requests","5xx","feature_bot_200","llms_200","public_api_200","agent_user_claimed_200","search_bot_claimed_200","training_bot_claimed_200","other_bot_claimed_200","website_hint_200","internal_test_claimed_200","unknown_api_200","unclassified_200"];
function read(path){if(statSync(path).size>131072)throw Error("snapshot_too_large");return JSON.parse(readFileSync(path,"utf8"));}
function freshness(value,now,age) {
 const t=Date.parse(value);
 if(!Number.isFinite(t)||t>now+300000)throw Error("invalid_retrieved_at");
 return now-t>age?"STALE_SNAPSHOT":"SNAPSHOT";
}
export function summarizeGoogle(data,days,now){
 if(data.schema!=="polyease.gsc.snapshot.v1"||data.property!=="sc-domain:polyease.app"||data.filter!==FILTER||!validDate(data.end)||!Array.isArray(data.date)||!validDate(data.start)||![29,59].includes((Date.parse(data.end)-Date.parse(data.start))/DAY))throw Error("invalid_google_snapshot");
 const status=freshness(data.retrievedAt,now,4*DAY);
 const seen=new Set();
 for(const r of data.date){
   if(!validDate(r.date)||r.date<data.start||r.date>data.end||seen.has(r.date)||!num(r.clicks)||!num(r.impressions)||!Number.isFinite(r.position)||r.position<0)throw Error("invalid_google_row");
   seen.add(r.date);
 }
 const start=new Date(Date.parse(data.end)-(days-1)*DAY).toISOString().slice(0,10);
 const metrics=rows=>{
   const clicks=rows.reduce((a,r)=>a+r.clicks,0),impressions=rows.reduce((a,r)=>a+r.impressions,0);
   return {clicks,impressions,ctr:impressions?clicks/impressions:null,position:impressions?rows.reduce((a,r)=>a+r.position*r.impressions,0)/impressions:null};
 };
 const rows=data.date.filter(r=>r.date>=start);
 const prevStart=new Date(Date.parse(start)-days*DAY).toISOString().slice(0,10);
 const previous=prevStart>=data.start?metrics(data.date.filter(r=>r.date>=prevStart&&r.date<start)):null;
 return {status,retrievedAt:data.retrievedAt,start,end:data.end,daily:data.date.slice().sort((a,b)=>a.date.localeCompare(b.date)).slice(-4),...metrics(rows),previous,mayBeIncomplete:true,definition:"GSC_host_filtered_page_aggregation_Pacific_calendar_days"};
}
function safeCounters(v){
 if(!v||typeof v!=="object"||Array.isArray(v))throw Error("invalid_counters");
 return Object.fromEntries(countKeys.map(k=>{const n=v[k]??0;if(!num(n))throw Error("invalid_count");return [k,n];}));
}
function originSection(section,days,now,topStatus){
 if(section?.status!=="OBSERVED")return {status:"UNAVAILABLE"};
 const w=section.windows?.[String(days)], from=Date.parse(w?.from), to=Date.parse(w?.to);
 if(!w||!Number.isFinite(from)||!Number.isFinite(to)||to-from!==days*DAY||to>now+300000||!num(w.featureUrls))throw Error("invalid_origin_window");
 return {status:topStatus,from:w.from,to:w.to,firstAt:section.firstAt,lastAt:section.lastAt,observedSpanCoversStart:w.observedSpanCoversStart===true,previousSpanCoversStart:w.previousSpanCoversStart===true,current:safeCounters(w.current),previous:safeCounters(w.previous),featureUrls:w.featureUrls};
}
export function readSeoGrowth(days,{dir="/var/lib/polyease-operations",now=Date.now()}={}){
 if(![1,7,30].includes(days))throw Error("invalid_window");
 const report={google:{status:"UNAVAILABLE"},origin:{status:"UNAVAILABLE"},api:{status:"UNAVAILABLE"},cloudflare:{status:"UNAVAILABLE"},ga4:{status:"UNAVAILABLE"},aiRecommendations:{status:"UNAVAILABLE"}};
 try{report.google=summarizeGoogle(read(dir+"/polyease-gsc-snapshot.json"),days,now);}catch{}
 try{
  const s=read(dir+"/polyease-seo-origin.json");
  if(s.schema!=="polyease.seo.origin.v1"||s.site!==FILTER)throw Error("wrong_site");
  const status=freshness(s.retrievedAt,now,2*3600000);
  report.origin=originSection(s.origin,days,now,status);report.api=originSection(s.api,days,now,status);
  for(const [key,section] of [["origin",s.origin],["api",s.api]])report[key].daily=(section.daily??[]).filter(r=>validDate(r.date)).slice(-2).map(r=>({date:r.date,covered:r.coveredStart===true&&r.observedThroughDay===true,counts:safeCounters(r.counts)}));
 }catch{}
 try{const s=read(dir+"/charts-mcp-daily.json");if(s.schema!=="charts.mcp.daily.v1")throw Error("invalid_mcp");report.chartsMcp={status:freshness(s.retrievedAt,now,2*3600000),retrievedAt:s.retrievedAt,days:s.days};}catch{report.chartsMcp={status:"UNAVAILABLE",days:[]};}
 return report;
}
