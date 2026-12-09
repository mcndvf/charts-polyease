import {readFileSync,readdirSync} from 'node:fs';
// Private aggregate only; returns no identifiers. Browser-day outcomes are observations, not order totals.
const pct=(n,d)=>d?Math.round(n/d*10000)/100:null;
// Ops runs separately from the public site. Only these coarse types may appear in reports.
const shareTypes=['chart','leader','wallet','portfolio','fill'];
export function userShareAttribution({cohort,first,eligible,attrs,inWindow}){
 const rows=new Map(shareTypes.map(type=>[type,{type,firstVisitors:0,registrations:0,converted:new Set()}]));
 for(const visitor of cohort){
  const row=rows.get(first.get(visitor)?.share_type);
  if(row)row.firstVisitors++;
 }
 for(const account of eligible.values()){
  if(!inWindow(account.created_at))continue;
  const touch=attrs.get(account.id),row=rows.get(touch?.share_type);
  if(!row)continue;
  row.registrations++;
  const observed=first.get(touch.visitor);
  if(cohort.has(touch.visitor)&&observed?.first_at===touch.first_at&&observed.share_type===row.type)row.converted.add(touch.visitor);
 }
 const byType=[...rows.values()].map(({converted,...row})=>({...row,registrationVisitors:converted.size,registrationPct:pct(converted.size,row.firstVisitors)}));
 const total={firstVisitors:0,registrations:0,registrationVisitors:0};
 for(const row of byType)for(const key of Object.keys(total))total[key]+=row[key];
 return {total:{...total,registrationPct:pct(total.registrationVisitors,total.firstVisitors)},byType};
}
export function contentAttribution({cohort,first,eligible,attrs,inWindow}){
 const contentRows=new Map();
 const contentRow=r=>{
  if(r?.share_type||!r?.campaign||!r?.content||!['x','telegram'].includes(r.source))return null;
  const key=JSON.stringify([r.source,r.campaign,r.content]);
  if(!contentRows.has(key))contentRows.set(key,{source:r.source,campaign:r.campaign,content:r.content,firstVisitors:0,registrations:0,registrationVisitors:new Set()});
  return contentRows.get(key);
 };
 for(const v of cohort){const r=contentRow(first.get(v));if(r)r.firstVisitors++;}
 for(const a of eligible.values())if(inWindow(a.created_at)){const touch=attrs.get(a.id),r=contentRow(touch);if(r){r.registrations++;if(cohort.has(touch.visitor))r.registrationVisitors.add(touch.visitor);}}
 return [...contentRows.values()].map(({registrationVisitors,...r})=>({...r,registrationPct:pct(registrationVisitors.size,r.firstVisitors)})).sort((a,b)=>b.firstVisitors-a.firstVisitors||b.registrations-a.registrations||a.content.localeCompare(b.content));
}
export function growthExtras({visitors,cohort,first,eligible,attrs,growth,inWindow,testBrowsers,excluded}){
 // Explicit, allowlisted entry codes; source-less and untagged visits stay unknown.
 const entryKey=r=>/^Q(?:0[1-9]|1[0-6])$/.test(r?.entry??'')?r.entry:'unknown';
 const entries=new Map();
 const entryRow=k=>{if(!entries.has(k))entries.set(k,{key:k,visitors:0,firstVisitors:0,registrations:0,registrationVisitors:new Set()});return entries.get(k)};
 for(const v of visitors)entryRow(entryKey(first.get(v))).visitors++;
 for(const v of cohort)entryRow(entryKey(first.get(v))).firstVisitors++;
 for(const a of eligible.values())if(inWindow(a.created_at)){
  const r=entryRow(entryKey(attrs.get(a.id)));r.registrations++;
  const v=attrs.get(a.id)?.visitor;if(v&&cohort.has(v))r.registrationVisitors.add(v)
 }
 const questionEntries=[...entries.values()].map(({registrationVisitors,...r})=>({...r,registrationPct:pct(registrationVisitors.size,r.firstVisitors)})).sort((a,b)=>a.key.localeCompare(b.key));
 // Existing telemetry is deduplicated per browser/day, not per order. Both flags may occur on one day.
 const selected=growth.filter(r=>inWindow(r.first_at)&&!testBrowsers.has(r.visitor)&&!excluded.has(r.account_id));
 const pairs=e=>new Set(selected.filter(r=>r.event===e).map(r=>r.visitor+'|'+new Date(r.first_at).toISOString().slice(0,10)));
 const attached=pairs('builder_fill_attached'),missing=pairs('builder_fill_missing'),observed=new Set([...attached,...missing]);
 const builderLeakage={observedFillBrowserDays:observed.size,attachedBrowserDays:attached.size,missingBrowserDays:missing.size,missingSharePct:pct(missing.size,observed.size),approvedBrowserDays:pairs('builder_approved').size,skippedBrowserDays:pairs('builder_skipped').size,rejectedBrowserDays:pairs('builder_rejected').size,deniedBrowserDays:pairs('builder_approval_denied').size,unavailableBrowserDays:pairs('builder_unavailable').size,definition:'Browser-day observations of immediate filled order responses only; not exact orders or revenue; resting orders and future fills excluded.'};
 // Follow-trade funnel: distinct browser-days per stage (not orders). Fills are verified separately.
 const stage=e=>pairs(e).size;
 const opened=stage('follow_open'),submitted=stage('follow_submit');
 const followFunnel={openBrowserDays:opened,lateWatchChoice:stage('follow_choice_watch'),lateMarketChoice:stage('follow_choice_market'),lateLeaderChoice:stage('follow_choice_leader'),leverageFix:stage('follow_leverage_fix'),previewBrowserDays:stage('follow_preview'),submitBrowserDays:submitted,watchBrowserDays:new Set([...pairs('follow_watch'),...pairs('follow_watch_strip')]).size,openToSubmitPct:pct(submitted,opened),definition:'Browser-day observations per stage; submit means the user confirmed the order review, not an exchange fill.'};
 return {questionEntries,contentEntries:contentAttribution({cohort,first,eligible,attrs,inWindow}),builderLeakage,followFunnel};
}

// Editorial publication receipts are recorded only after X confirms the original post.
export function readPublications(days,now=Date.now(),dir='/var/lib/charts-wallet-publications'){
 try{
  const rows=[];
  for(const file of readdirSync(dir).filter(f=>/^\d{8}_[a-f0-9]{12}\.json$/.test(f))){
   const r=JSON.parse(readFileSync(dir+'/'+file,'utf8')),at=Date.parse(r.published_at);
   if(r.status!=='PUBLISHED'||r.account!=='polyease'||r.content+'.json'!==file||!/^https:\/\/x\.com\/polyease\/status\/\d+$/.test(r.post_url)||!Number.isFinite(at))throw Error('invalid_publication_receipt');
   if(at>=now-days*86400000&&at<now)rows.push({content:r.content,campaign:r.campaign,source:'x',publishedAt:r.published_at,postUrl:r.post_url,imageAttached:r.image_attached===true});
  }
  const unique=[...new Map(rows.map(r=>[r.postUrl,r])).values()].sort((a,b)=>b.publishedAt.localeCompare(a.publishedAt));
  return {status:'AVAILABLE',count:unique.length,rows:unique};
 }catch{return {status:'UNAVAILABLE',count:null,rows:[]};}
}

export function readTelegramSubscribers(now=Date.now(),file='/var/lib/charts-wallet-public-tg/subscribers.json'){
 try{
  const r=JSON.parse(readFileSync(file,'utf8')),at=Date.parse(r.observedAt);
  if(r.schema!=='charts.public-telegram-subscribers.v1'||r.channel!=='@chats_wallet_research'||r.status!=='AVAILABLE'||!Number.isSafeInteger(r.count)||r.count<0||!Number.isFinite(at)||at>now)throw Error('invalid');
  return {status:now-at>48*3600000?'STALE':'AVAILABLE',count:r.count,observedAt:r.observedAt,channel:r.channel};
 }catch{return {status:'UNAVAILABLE',count:null,observedAt:null,channel:'@chats_wallet_research'};}
}
