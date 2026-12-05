// Private operational aggregate; event browser IDs, account IDs and wallet addresses never leave this report.
import {DatabaseSync} from 'node:sqlite';
import {pathToFileURL} from 'node:url';
import {loadTestWallets} from './test-wallet-manager.mjs';
import {fetchReferral} from './charts-hl-referrals.mjs';
const DAY=86400000,day=t=>new Date(t).toISOString().slice(0,10),distinct=xs=>new Set(xs).size,pct=(a,b)=>b?Math.round(a/b*10000)/100:null;
const STAGES=['visit','exposure','click','connected','wallet_login','google_wallet_link','activated','referral_checked','referral_candidate','referral_claim','wallet_visit'];
const hasTable=(db,name)=>!!db.prepare('SELECT 1 FROM sqlite_master WHERE type=\'table\' AND name=?').get(name);
export function collectWalletGrowth(db,{days=7,now=Date.now(),testAddresses=[],referral=null}={}){
 if(![1,7,30].includes(days))throw Error('INVALID_WINDOW');
 const from=now-days*DAY,window=t=>t>=from&&t<now;
 const accounts=db.prepare('SELECT a.id,a.created_at,w.address,g.account_id AS google FROM accounts a LEFT JOIN wallet_identities w ON w.account_id=a.id LEFT JOIN google_identities g ON g.account_id=a.id').all();
 const tests=new Set(testAddresses.filter(Boolean).map(a=>a.toLowerCase())),excluded=new Set(accounts.filter(a=>tests.has(a.address?.toLowerCase())).map(a=>a.id));
 const eligible=accounts.filter(a=>!excluded.has(a.id)),ids=new Set(eligible.map(a=>a.id)),walletAccounts=eligible.filter(a=>a.address),addressById=new Map(walletAccounts.map(a=>[a.id,a.address.toLowerCase()]));
 const active=hasTable(db,'growth_wallet_events'),linksAvailable=hasTable(db,'growth_wallet_links');
 const links=linksAvailable?db.prepare('SELECT account_id,linked_at FROM growth_wallet_links').all().filter(l=>ids.has(l.account_id)):[];
 const linkById=new Map(links.map(l=>[l.account_id,l.linked_at]));
 const registrations=eligible.filter(a=>a.created_at!=null&&window(a.created_at));
 const newWalletRegistrations=registrations.filter(a=>a.address&&!linkById.has(a.id));
 const newGoogleRegistrations=registrations.filter(a=>a.google!=null);
 const newWalletIdentities=distinct([...newWalletRegistrations.map(a=>a.id),...links.filter(l=>window(l.linked_at)).map(l=>l.account_id)]);
 const walletAtRegistrationShare=pct(newWalletRegistrations.length,registrations.length);
 const walletCoverage=pct(walletAccounts.length,eligible.length);
 const total={accounts:eligible.length,wallets:walletAccounts.length,google:eligible.filter(a=>a.google!=null).length,googleLinked:walletAccounts.filter(a=>a.google!=null).length,walletCoverage,excludedKnownTests:excluded.size};
 const registration={registrations:registrations.length,newWalletRegistrations:newWalletRegistrations.length,newGoogleRegistrations:newGoogleRegistrations.length,newWalletIdentities,googleWalletLinks:linksAvailable?links.filter(l=>window(l.linked_at)).length:null,walletAtRegistrationShare};
 // First-party event data starts only when the feature is deployed. Never backfill historical behavior.
 const raw=active?db.prepare('SELECT day,visitor,device,event,account_id,first_at FROM growth_wallet_events WHERE first_at>=? AND first_at<? ORDER BY first_at').all(now-90*DAY,now):[];
 const testBrowsers=new Set(raw.filter(r=>excluded.has(r.account_id)).map(r=>r.visitor));
 const all=raw.filter(r=>!testBrowsers.has(r.visitor)&&!excluded.has(r.account_id));
 const selected=all.filter(r=>window(r.first_at));
 const measure=(rows)=>{
  const byEvent=Object.fromEntries(STAGES.map(e=>[e,rows.filter(r=>r.event===e)]));
  const browsers=e=>distinct(byEvent[e].map(r=>r.visitor));
  const verified=new Set([...byEvent.wallet_login,...byEvent.google_wallet_link].map(r=>r.visitor));
  const connected=new Set(byEvent.connected.map(r=>r.visitor));
  const signedConnected=distinct([...verified].filter(v=>connected.has(v)));
  const accountsFor=e=>distinct(byEvent[e].filter(r=>ids.has(r.account_id)).map(r=>r.account_id));
  const candidates=new Set(byEvent.referral_candidate.filter(r=>addressById.has(r.account_id)).map(r=>r.account_id));
  const listed=referral?.rows&&Array.isArray(referral.rows)?new Set(referral.rows.map(r=>r.wallet?.toLowerCase())):null;
  const confirmed=referral?.complete&&listed?distinct([...candidates].filter(id=>listed.has(addressById.get(id)))):null;
  return {visitors:browsers('visit'),exposed:browsers('exposure'),clicked:browsers('click'),connected:connected.size,signed:verified.size,signedConnected,signatureSuccessPct:pct(signedConnected,connected.size),activated:accountsFor('activated'),referralChecked:accountsFor('referral_checked'),referralCandidates:candidates.size,referralClaims:accountsFor('referral_claim'),confirmedCandidateBindings:confirmed,confirmedCandidateBindingPct:referral?.complete&&confirmed!==null?pct(confirmed,candidates.size):null,walletVisitors:accountsFor('wallet_visit')};
 };
 const funnel=active?{all:measure(selected),mobile:measure(selected.filter(r=>r.device==='mobile')),desktop:measure(selected.filter(r=>r.device==='desktop'))}:null;
 // Matured cohort: first recorded wallet visit, then any return on the next seven UTC days.
 const first=new Map(),returnDays=new Map();for(const r of all){if(!addressById.has(r.account_id)||!['wallet_login','google_wallet_link','wallet_visit'].includes(r.event))continue;const prev=first.get(r.account_id);if(prev===undefined||r.first_at<prev)first.set(r.account_id,r.first_at);if(r.event==='wallet_visit'){const set=returnDays.get(r.account_id)??new Set();set.add(r.day);returnDays.set(r.account_id,set)}}
 const matureEnd=Date.parse(day(now))-7*DAY;
 const cohort=[...first].filter(([,t])=>t>=matureEnd-days*DAY&&t<matureEnd);
 const retained=cohort.filter(([id,t])=>[...returnDays.get(id)??[]].some(d=>{const dt=Date.parse(d)-Date.parse(day(t));return dt>=DAY&&dt<=7*DAY})).length;
 const retention=active?{cohort:cohort.length,returned:retained,pct:pct(retained,cohort.length),definition:'first observed wallet activity; return on UTC D+1 through D+7; only fully matured cohorts'}:null;
 const diagStages=['provider','sdk','pairing','accounts','challenge','signature','verify'],diagReasons=['rejected','timeout','unavailable','rate_limited','network','invalid','error'];
 const diagnosticFor=device=>{const rows=selected.filter(r=>r.device===device&&r.event.startsWith('wallet_diag_'));return rows.length?{firstObservedAt:new Date(rows[0].first_at).toISOString(),stages:diagStages.map(stage=>{const count=result=>distinct(rows.filter(r=>r.event==='wallet_diag_'+stage+'_'+result).map(r=>r.visitor));return {stage,started:count('start'),succeeded:count('ok'),failures:Object.fromEntries(diagReasons.map(reason=>[reason,count(reason)]))}})}:null}
 const diagnosticsByDevice={mobile:diagnosticFor('mobile'),desktop:diagnosticFor('desktop')},diagnostics=diagnosticsByDevice.mobile;
 const referralStates=['eligible','bound','existing','inactive','uncertain','ineligible','unknown'];
 const stateRows=selected.filter(r=>ids.has(r.account_id)&&referralStates.some(k=>r.event==='referral_state_'+k));
 const referralStatus=stateRows.length?{accounts:distinct(stateRows.map(r=>r.account_id)),states:Object.fromEntries(referralStates.map(k=>[k,distinct(stateRows.filter(r=>r.event==='referral_state_'+k).map(r=>r.account_id))]))}:null;
 const owned=new Set(addressById.values());const official=referral?{complete:referral.complete,count:referral.count,active:referral.complete?referral.active:null,registeredWallets:referral.complete?distinct(referral.rows.filter(r=>owned.has(r.wallet)).map(r=>r.wallet)):null,windowNewBindings:referral.complete&&referral.rows.every(r=>r.joinedAt!=null)?distinct(referral.rows.filter(r=>window(Date.parse(r.joinedAt))).map(r=>r.wallet)):null,formalCount:referral.complete?referral.rows.filter(r=>!r.test&&!tests.has(r.wallet.toLowerCase())).length:null,formalWindowNewBindings:referral.complete&&referral.rows.every(r=>r.joinedAt!=null)?referral.rows.filter(r=>!r.test&&!tests.has(r.wallet.toLowerCase())&&window(Date.parse(r.joinedAt))).length:null,testCount:referral.complete?referral.rows.filter(r=>r.test||tests.has(r.wallet.toLowerCase())).length:null}:null;
 return {schema:'polyease.charts-wallet-growth.v1',from:new Date(from).toISOString(),to:new Date(now).toISOString(),days,total,registration,telemetry:active?'AVAILABLE':'NOT_INSTALLED',firstObservedAt:all.length?new Date(all[0].first_at).toISOString():null,excludedKnownTestBrowsers:testBrowsers.size,funnel,retention,official,diagnostics,diagnosticsByDevice,referralStatus};
}
async function main(){const days=Number(process.argv[2]);if(![1,7,30].includes(days))throw Error('INVALID_WINDOW');const db=new DatabaseSync('/var/lib/private/charts-accounts/accounts.sqlite',{readOnly:true});try{const tests=loadTestWallets().flatMap(w=>[w.address,w.owner]);let referral=null;try{referral=await fetchReferral()}catch{}console.log(JSON.stringify(collectWalletGrowth(db,{days,testAddresses:tests,referral})))}finally{db.close()}}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)main().catch(e=>{console.error('CHARTS_WALLET_GROWTH_UNAVAILABLE',e.name,e.code??'');process.exitCode=1});
