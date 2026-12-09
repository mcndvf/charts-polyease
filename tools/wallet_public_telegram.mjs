// Public editorial channel only. Reuse the configured PolyEase delivery adapter;
// never read private notification queues, wallet preferences or token values.
import {readFileSync,writeFileSync,openSync,closeSync,fsyncSync,renameSync,mkdirSync,existsSync} from 'node:fs';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
const channel='@chats_wallet_research', bot='polyease_bot';
const campaigns=new Set(['wallet_activity','wallet_study','wallet_loss','wallet_consensus']);
const id=/^\d{8}_[a-f0-9]{12}$/;
const addr=/^0x[0-9a-f]{40}$/;
const day=ms=>new Date(ms).toISOString().slice(0,10);
function publicUrl(address,campaign,content){
 const u=new URL('https://chats.polyease.app/wallet-research/'+(address?address+'/':''));
 for(const [k,v] of Object.entries({utm_source:'telegram',utm_medium:'social',utm_campaign:campaign,utm_content:content}))u.searchParams.set(k,v);
 return u.href;
}
// Same rule as wallet_daily_content.exact_fill_url: one exact historical fill, only
// with an exchange trade ID and a fill price verified against cached OHLC.
function exactFillUrl(r){
 const chart=r.evidence?.chart,fill=r.evidence?.fill;
 if(r.campaign!=='wallet_activity'||!addr.test(r.address??'')||chart?.kind!=='candles'||!fill)return null;
 if(!['1m','5m','15m','1h'].includes(chart.interval)||chart.coin!==fill.coin||chart.marker?.time!==fill.time||chart.marker?.price!==fill.price)return null;
 if(typeof fill.tid!=='string'||!/^\d{1,24}$/.test(fill.tid)||typeof fill.coin!=='string'||!/^[A-Za-z0-9_:.\-]{1,40}$/.test(fill.coin)||!Number.isSafeInteger(fill.time)||fill.time<1e11||fill.time>4e12)return null;
 const u=new URL('https://chats.polyease.app/');
 for(const [k,v] of Object.entries({research_wallet:r.address,coin:fill.coin,period:chart.interval,fill_time:String(fill.time),fill_tid:fill.tid,utm_source:'telegram',utm_medium:'social',utm_campaign:'wallet_activity',utm_content:r.content}))u.searchParams.set(k,v);
 return u.href;
}
export function buildMessages(batch,now=Date.now()){
 if(batch?.schema!=='charts.wallet-daily-content.v1'||!Number.isSafeInteger(batch.generated_ms)||batch.generated_ms>now||day(batch.generated_ms)!==day(now)||now-batch.generated_ms>86400000)throw Error('STALE_OR_INVALID_BATCH');
 if(!Number.isSafeInteger(batch.universe)||batch.universe<0||!Number.isSafeInteger(batch.available_weekly_samples)||batch.available_weekly_samples<0||batch.available_weekly_samples>batch.universe||!Array.isArray(batch.items)||batch.items.length>4)throw Error('INVALID_BATCH');
 if(batch.status==='NO_ELIGIBLE_CONTENT'&&batch.items.length===0)return [];
 if(batch.status!=='DRAFT_ONLY'||!batch.items.length)throw Error('INVALID_BATCH_STATUS');
 const seen=new Set(),rows=[];
 for(const r of batch.items){
  if(!campaigns.has(r.campaign)||!id.test(r.content)||!r.content.startsWith(day(now).replaceAll('-','')+'_')||seen.has(r.content)||!(r.address===null||addr.test(r.address))||typeof r.text!=='string'||!r.text.length||r.text.length>1000||/https?:\/\//i.test(r.text)||![publicUrl(r.address,r.campaign,r.content),exactFillUrl(r)].includes(r.telegram_url))throw Error('INVALID_PUBLIC_ITEM');
  seen.add(r.content);
  rows.push({id:r.content,title:'CHATS · Wallet research',body:r.text+'\n'+r.telegram_url,url:r.telegram_url});
 }
 const date=day(batch.generated_ms),content=date.replaceAll('-','')+'_'+createHash('sha256').update('telegram-public-summary:'+date).digest('hex').slice(0,12),url=publicUrl(null,'wallet_weekly',content);
 rows.push({id:content,title:'CHATS · Daily research summary | '+date+' UTC',body:`Published research universe: ${batch.universe} wallets. ${batch.available_weekly_samples} have usable observation-window PnL samples; ${batch.universe-batch.available_weekly_samples} do not. ${rows.length} selected observations above. Samples may have different endpoints; activity is delayed and incomplete, not a trading signal.\n${url}`,url});
 return rows;
}
function record(dir,r){
 const file=join(dir,r.id+'.json'),tmp=file+'.tmp';
 writeFileSync(tmp,JSON.stringify(r)+'\n',{mode:0o600});
 const fd=openSync(tmp,'r');try{fsyncSync(fd)}finally{closeSync(fd)}
 renameSync(tmp,file);const parent=openSync(dir,'r');try{fsyncSync(parent)}finally{closeSync(parent)}
}
export async function publish(rows,sender,dir,now=Date.now){
 if(sender?.botUsername?.toLowerCase()!==bot)throw Error('EXPECTED_BOT_NOT_CONFIGURED');
 mkdirSync(dir,{recursive:true,mode:0o700});
 const results=[];
 for(const r of rows){
  const f=join(dir,r.id+'.json');
  if(existsSync(f)){
   const previous=JSON.parse(readFileSync(f,'utf8'));
   if(previous.status!=='SENT')throw Error('PREVIOUS_DELIVERY_UNCERTAIN');
   results.push({id:r.id,status:'ALREADY_SENT'});continue;
  }
  const attempt={id:r.id,channel,attemptedAt:new Date(now()).toISOString(),status:'ATTEMPTING'};
  // Exclusive reservation before external send; never retry ambiguous delivery.
  const fd=openSync(f,'wx',0o600);
  try{writeFileSync(fd,JSON.stringify(attempt)+'\n');fsyncSync(fd)}finally{closeSync(fd)}
  const parent=openSync(dir,'r');try{fsyncSync(parent)}finally{closeSync(parent)}
  let result;try{result=await sender.send(channel,r)}catch{result={ok:false,code:'DELIVERY_UNCERTAIN'}}
  const status=result?.ok===true?'SENT':'DELIVERY_UNCONFIRMED';
  record(dir,{...attempt,status,finishedAt:new Date(now()).toISOString()});
  results.push({id:r.id,status});
  if(status!=='SENT')throw Error('DELIVERY_UNCONFIRMED');
 }
 return results;
}
export async function refreshSubscribers(state,fetcher=fetch,env=process.env){
 const at=new Date().toISOString(),file=join(state,'subscribers.json'),tmp=file+'.tmp';
 let snapshot={schema:'charts.public-telegram-subscribers.v1',channel,status:'UNAVAILABLE',count:null,observedAt:at};
 try{
  if(env.POLYEASE_TELEGRAM_BOT_USERNAME?.toLowerCase()!==bot||!env.POLYEASE_TELEGRAM_BOT_TOKEN)throw Error('NOT_CONFIGURED');
  const res=await fetcher('https://api.telegram.org/bot'+env.POLYEASE_TELEGRAM_BOT_TOKEN+'/getChatMemberCount',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({chat_id:channel}),signal:AbortSignal.timeout(10000)});
  const data=await res.json();
  if(!res.ok||data.ok!==true||!Number.isSafeInteger(data.result)||data.result<0)throw Error('INVALID_COUNT');
  snapshot={...snapshot,status:'AVAILABLE',count:data.result};
 }catch{}
 writeFileSync(tmp,JSON.stringify(snapshot)+'\n',{mode:0o600});renameSync(tmp,file);
 console.log('PUBLIC_TELEGRAM_SUBSCRIBERS',snapshot.status,snapshot.count??'unknown');
 return snapshot;
}
async function main(){
 const dir=process.env.CREDENTIALS_DIRECTORY, state=process.env.STATE_DIRECTORY;
 if(!dir||!state)throw Error('SERVICE_CONFIGURATION_REQUIRED');
 if(process.argv.includes('--subscribers-only')){await refreshSubscribers(state);return}
 const batch=JSON.parse(readFileSync(join(dir,'public-daily'),'utf8'));
 const rows=buildMessages(batch);
 if(!rows.length){console.log('NO_ELIGIBLE_CONTENT');await refreshSubscribers(state);return}
 if(process.argv.includes('--dry-run')){console.log('DRY_RUN',rows.length);return}
 if(!process.argv.includes('--send'))throw Error('EXPLICIT_SEND_REQUIRED');
 const {productionChannels}=await import(pathToFileURL('/Users/Shared/PolyEase/current/src/server/notifications/channels.ts').href);
 const results=await publish(rows,productionChannels().telegram,state);
 for(const r of results)console.log(r.id,r.status);
 await refreshSubscribers(state);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)main().catch(e=>{console.error('PUBLIC_TELEGRAM_FAILED',/^[A-Z_]+$/.test(e?.message??'')?e.message:'RUNTIME_ERROR');process.exitCode=1});
