import {infoFetch} from '../../public/market-transport.mjs';
import {intervals,normalizeHistory,summarizeBars} from '../../public/market.mjs';
import {createLocalHistory} from '../data/local-history.mjs';
import {createJointAlertStore} from './joint-local.mjs';
import {buildJointBundle} from './joint-history.mjs';
import {loadArchive} from '../../public/archive/engine.mjs';
import {decode} from '../../public/chain/engine.mjs';
import {collectMinuteHistory,minuteAssets} from '../v3/minute-history.mjs';
import {createWeightedFetcher} from '../../public/v3/data-session.mjs';
import {archiveStability} from '../v3/private-history.mjs';
import {readFile,stat,mkdir,mkdtemp,writeFile,rename,unlink,rm,open} from 'node:fs/promises';
import {join,resolve,dirname} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {randomUUID} from 'node:crypto';
const exec=promisify(execFile),source='Hyperliquid Info candleSnapshot (local)';
const assetSet=['BTC','ETH','SOL'];
export const seriesKey=coin=>JSON.stringify([coin,'Hyperliquid',source,'USD','CRYPTO_PERP','TRADE','24x7 UTC','none','1h']);
export async function collectHistory(store,coin,{fetcher=fetch,now=Date.now}={}){
 if(!assetSet.includes(coin))throw Error('Unsupported asset');
 const t=now(),interval=intervals['1h'],lastEnd=Math.floor(t/interval)*interval-1;
 const old=store.asOf(seriesKey(coin),t);
 if(old&&JSON.parse(old.raw).rows.at(-1)?.closeTime===lastEnd)return {coin,reused:true,rows:JSON.parse(old.raw).rows.length};
 const response=await infoFetch('https://api.hyperliquid.xyz/info',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({type:'candleSnapshot',req:{coin,interval:'1h',startTime:lastEnd+1-120*interval,endTime:t}}),signal:AbortSignal.timeout(12000)},fetcher);
 if(!response.ok)throw Error('History HTTP '+response.status);
 const raw=await response.text();if(Buffer.byteLength(raw)>2e6)throw Error('History response exceeds limit');
 const n=normalizeHistory(JSON.parse(raw),{coin,period:'1h'}),captured=now();
 if(n.rejected||n.duplicates)throw Error('Invalid or duplicate candle');
 const rows=n.rows.filter(r=>r.closeTime<captured&&r.closeTime<=lastEnd).slice(-120);
 if(rows.length<30||rows.at(-1).closeTime!==lastEnd||summarizeBars(rows,interval).length||rows.some(r=>r.timestamp%interval))throw Error('Incomplete hourly history');
 await store.add(JSON.stringify({schema:'charts.market_history.v1',market:{symbol:coin,venue:'Hyperliquid',source,currency:'USD',type:'CRYPTO_PERP',priceType:'TRADE',session:'24x7 UTC',adjustment:'none'},period:'1h',retrievedAt:captured,rows,provenance:'elapsed, exchange confirmation not verified'}));
 return {coin,reused:false,rows:rows.length};
}
export async function latestArchive(dir,now=Date.now()){
 const journal=join(dir,'segments.jsonl');if((await stat(journal)).size>4e6)throw Error('Archive journal exceeds limit');
 // Ignore only an incomplete trailing line from the live writer.
 const text=await readFile(journal,'utf8'),lines=text.slice(0,text.lastIndexOf('\n')+1).trim().split('\n');
 for(const line of lines.slice(-10).reverse()){
  const e=JSON.parse(line);if(e.error||!e.hash||e.endReason!=='duration')continue;
  if(!/^BTC-\d+-[a-f0-9-]+\.json$/.test(e.file))throw Error('Unexpected archive filename');
  const f=join(dir,e.file);if((await stat(f)).size>8e6)throw Error('Archive segment exceeds limit');
  const raw=await readFile(f,'utf8'),a=await loadArchive(JSON.parse(raw));
  if(a.hash!==e.hash||a.payload.coin!=='BTC')throw Error('Archive journal digest mismatch');
  if(a.payload.end_ms>now)throw Error('Future archive');
  return raw;
 }
 throw Error('No completed verified BTC segment');
}
async function captureChain(coin,dir,python){
 const tmp=await mkdtemp(join(dir,'chain-'));
 try{
  const out=join(tmp,'snapshot.json'),stability=join(tmp,'stability.json'),script=resolve(dirname(fileURLToPath(import.meta.url)),'../../tools/chain_snapshot.py');
  await exec(python,[script,'--asset',coin,'--out',out,'--stability-out',stability],{timeout:15000,maxBuffer:65536});
  if((await stat(out)).size>200000)throw Error('Chain snapshot exceeds limit');
  const raw=await readFile(out,'utf8');await decode(JSON.parse(raw));let observed;try{observed=await archiveStability(join(dir,'stability-v3'),await readFile(stability,'utf8'))}catch(e){observed={asset:coin,error:e.message}}return {raw,observed};
 }finally{await rm(tmp,{recursive:true,force:true})}
}
async function atomic(file,raw){
 const tmp=file+'.'+randomUUID()+'.tmp';
 try{await writeFile(tmp,raw,{flag:'wx',mode:0o600});await rename(tmp,file)}
 finally{await unlink(tmp).catch(e=>{if(e.code!=='ENOENT')throw e})}
}
export async function produceOnce({dir,archiveDir,python='/opt/homebrew/bin/python3',fetcher=fetch,collectMinutes=false,chainCapture=c=>captureChain(c,dir,python)}){
 await mkdir(dir,{recursive:true,mode:0o700});
 const lock=await open(join(dir,'.producer.lock'),'wx',0o600);
 const status={started:Date.now(),history:[],chain:[],archive:null,errors:[],events:0};
 let history,alerts;
 try{
  history=createLocalHistory({database:join(dir,'history.sqlite')});
  alerts=createJointAlertStore({database:join(dir,'joint.sqlite')});
  for(const coin of assetSet)try{status.history.push(await collectHistory(history,coin,{fetcher}))}catch(e){status.errors.push('history '+coin+': '+e.message)}
  status.stability=[];const chains=[];for(const coin of assetSet)try{const capture=await chainCapture(coin),raw=typeof capture==='string'?capture:capture.raw;if(capture.observed)status.stability.push(capture.observed);const c=await decode(JSON.parse(raw));if(c.payload.asset!==coin||c.payload.captured_at_ms>Date.now())throw Error('Invalid chain identity/time');chains.push(raw);status.chain.push({coin,observed:c.payload.rows.filter(r=>r.status==='observed').length,total:c.payload.rows.length})}catch(e){status.errors.push('chain '+coin+': '+e.message)}
  const archives=[];try{const raw=await latestArchive(archiveDir),a=await loadArchive(JSON.parse(raw));archives.push(raw);status.archive={coin:a.payload.coin,endMs:a.payload.end_ms,hash:a.hash}}catch(e){status.errors.push('archive BTC: '+e.message)}
  status.bundleReady=false;
  if(status.history.length===assetSet.length)try{
   const raw=await buildJointBundle(history,assetSet.map(seriesKey),chains,archives);
   await atomic(join(dir,'latest-bundle.json'),raw);
   status.events=(await alerts.poll(raw)).length;
   status.bundleReady=true;
  }catch(e){status.errors.push('bundle/poll: '+e.message)}
  if(collectMinutes){
   // Separate quota/database so deep research cannot exhaust the existing joint-history store.
   let minutes;status.v3Minutes=[];
   try{minutes=createLocalHistory({database:join(dir,'v3-minute.sqlite')});const rate=createWeightedFetcher({fetcher,budget:600});
   for(const coin of minuteAssets)try{status.v3Minutes.push(await collectMinuteHistory(minutes,coin,{fetcher:(url,opts)=>rate.fetcher(url,{...opts,signal:undefined})}))}catch(e){status.v3Minutes.push({coin,error:e.message})}status.v3MinuteBytes=minutes.list().bytes;}
   catch(e){status.v3Minutes.push({error:e.message})}finally{minutes?.close()}
  }
  status.historyBytes=history.list().bytes;
  status.finished=Date.now();status.delivery='local_only_no_outbound';
  await atomic(join(dir,'status.json'),JSON.stringify(status,null,2));
  return status;
 }finally{history?.close();alerts?.close();await lock.close();await unlink(join(dir,'.producer.lock'))}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 process.umask(0o077);
 const [dir,archiveDir,permission]=process.argv.slice(2);
 if(!dir||!archiveDir||permission!=='--permitted-local-use')throw Error('Usage: node services/alerts/joint-producer.mjs PRIVATE_DIR BTC_ARCHIVE_DIR --permitted-local-use');
 const r=await produceOnce({dir,archiveDir,collectMinutes:process.env.CHARTS_SEPARATE_MINUTE_COLLECTOR!=='1'});console.log(JSON.stringify(r));if(!r.bundleReady||r.errors.length)process.exitCode=1;
}
