import {mkdir,readdir,readFile,writeFile,stat,link,unlink} from 'node:fs/promises';
import {join} from 'node:path';
import {createHash,randomUUID} from 'node:crypto';
import {DatabaseSync} from 'node:sqlite';
import {decodeStability,stabilityInputs} from '../../public/v3/stability.mjs';
import {periods} from '../../public/v3/rules.mjs';
import {parseMarketFile} from '../../public/markets/engine.mjs';
const sha=s=>createHash('sha256').update(s).digest('hex');
const pattern=/^(BTC|ETH|SOL)-\d+-[a-f0-9]{64}\.json$/;
export async function archiveStability(dir,raw,{maxBytes=64*1024*1024,now=Date.now()}={}){
 const s=await decodeStability(JSON.parse(raw)),p=s.payload;
 if(p.captured_at_ms>now)throw Error('Future Stability capture');
 await mkdir(dir,{recursive:true,mode:0o700});
 // Same source revision, same content: retain first locally captured copy.
 const hash=sha(JSON.stringify(p.rows)),name=p.asset+'-'+p.source_generated_ms+'-'+hash+'.json',path=join(dir,name);
 const names=(await readdir(dir)).filter(x=>pattern.test(x));
 if(names.includes(name))return {asset:p.asset,reused:true,observed:p.rows.filter(r=>r.status==='observed').length};
 let size=0;for(const n of names)size+=(await stat(join(dir,n))).size;
 if(size+Buffer.byteLength(raw)>maxBytes)throw Error('Stability archive capacity reached');
 const temp=join(dir,'.'+randomUUID()+'.tmp');
 try{
  await writeFile(temp,raw,{flag:'wx',mode:0o600});
  try{await link(temp,path)}catch(e){if(e.code==='EEXIST')return {asset:p.asset,reused:true};throw e}
 }finally{await unlink(temp).catch(e=>{if(e.code!=='ENOENT')throw e})}
 return {asset:p.asset,reused:false,observed:p.rows.filter(r=>r.status==='observed').length,sourceTime:p.source_generated_ms};
}
export async function exportPrivateHistory({database,stabilityDir,coin,period='1h',asOf=Date.now(),includeStability=true,includeTimeline=true}){
 if(!['BTC','ETH','SOL','HYPE'].includes(coin)||!['1h','1m'].includes(period)||!Number.isSafeInteger(asOf)||asOf>Date.now())throw Error('Invalid history selection');
 const db=new DatabaseSync(database,{readOnly:true});
 let captures;
 try{captures=db.prepare('SELECT c.captured,c.digest,b.raw FROM history_captures c JOIN history_blobs b ON b.digest=c.digest WHERE c.series=? AND c.captured<=? ORDER BY c.captured,c.id').all(JSON.stringify([coin,'Hyperliquid','Hyperliquid Info candleSnapshot (local)','USD','CRYPTO_PERP','TRADE','24x7 UTC','none',period]),asOf)}finally{db.close()}
 const map=new Map(),conflicts=new Set(),times=new Set();
 for(const c of captures){
  if(sha(c.raw)!==c.digest)throw Error('History integrity mismatch');
  const p=await parseMarketFile(c.raw,asOf);if(includeTimeline)times.add(c.captured);
  for(const b of p.rows){
   const old=map.get(b.timestamp);
   if(old){if(JSON.stringify(old.bar)!==JSON.stringify(b))conflicts.add(b.timestamp);continue}
   map.set(b.timestamp,{bar:b,availableAt:c.captured,sourceDigest:c.digest});
  }
 }
 const items=[];
 for(const name of (includeStability?await readdir(stabilityDir):[]).filter(x=>pattern.test(x)&&x.startsWith(coin+'-'))){
  const s=await decodeStability(JSON.parse(await readFile(join(stabilityDir,name),'utf8')));
  if(s.payload.available_from_ms<=asOf){items.push(s);if(includeTimeline)times.add(s.payload.available_from_ms)}
 }
 const bars=[...map.values()].map(x=>({...x.bar,confirmed:true,availableAt:x.availableAt,source:'Hyperliquid locally captured elapsed candle (exchange confirmation unverified)',sourceDigest:x.sourceDigest})).sort((a,b)=>a.timestamp-b.timestamp);
 const coverage={count:bars.length,first:bars[0]?.timestamp??null,last:bars.at(-1)?.timestamp??null,missing:bars.length?(bars.at(-1).timestamp-bars[0].timestamp)/periods[period]+1-bars.length:0,revisionConflicts:conflicts.size,conflictTimestamps:[...conflicts].sort((a,b)=>a-b),policy:'first observed revision; conflicts reported; no backdated availability'};
 const evaluationTimes=[...times].sort((a,b)=>a-b);
 if(evaluationTimes.length>5000)throw Error('Export timeline exceeds current replay bound');
 return {asset:coin,asOf,outcomePeriod:period,evaluationTimes,inputs:{asset:coin,bars:{[period]:bars},stability:stabilityInputs(items,coin)},coverage,stabilitySnapshots:items.length};
}

// Derive only complete, aligned UTC buckets; inherit latest input availability.
// No synthetic candles and no mixing of native hourly and derived minute bars.
export function aggregateObservedMinutes(rows,period){
 const interval=periods[period],minute=60000;
 if(!['5m','15m','1h','4h','1d'].includes(period)||!Array.isArray(rows))throw Error('Invalid aggregation period');
 const buckets=new Map(),n=interval/minute;
 let prior=-1;
 for(const r of rows){
  if(!Number.isSafeInteger(r.timestamp)||r.timestamp%minute||r.timestamp<=prior||r.confirmed!==true||!Number.isFinite(r.availableAt)||r.availableAt<r.timestamp+minute||![r.open,r.high,r.low,r.close,r.volume].every(Number.isFinite))throw Error('Invalid observed minute');
  prior=r.timestamp;const t=Math.floor(r.timestamp/interval)*interval;
  if(!buckets.has(t))buckets.set(t,[]);buckets.get(t).push(r);
 }
 const bars=[];let incomplete=0;
 for(const [timestamp,group] of buckets){
  if(group.length!==n||group.some((r,i)=>r.timestamp!==timestamp+i*minute)){incomplete++;continue}
  const sourceDigests=[...new Set(group.map(r=>r.sourceDigest).filter(Boolean))].sort();
  bars.push({timestamp,closeTime:timestamp+interval-1,open:group[0].open,high:Math.max(...group.map(r=>r.high)),low:Math.min(...group.map(r=>r.low)),close:group.at(-1).close,volume:group.reduce((s,r)=>s+r.volume,0),availableAt:Math.max(...group.map(r=>r.availableAt)),confirmed:true,source:'Hyperliquid local elapsed minute aggregation (exchange confirmation unverified)',sourceDigests});
 }
 return {bars,coverage:{count:bars.length,first:bars[0]?.timestamp??null,last:bars.at(-1)?.timestamp??null,incomplete,missing:bars.length?(bars.at(-1).timestamp-bars[0].timestamp)/interval+1-bars.length:0}};
}
export async function exportMultiPeriodHistory({database,stabilityDir,coin,asOf=Date.now()}){
 const data=await exportPrivateHistory({database,stabilityDir,coin,period:'1m',asOf});
 const reference=coin==='BTC'?data:await exportPrivateHistory({database,stabilityDir,coin:'BTC',period:'1m',asOf});
 function expand(d){
  const coverage={'1m':d.coverage},bars={'1m':d.inputs.bars['1m']};
  for(const period of ['5m','15m','1h','4h','1d']){
   const a=aggregateObservedMinutes(bars['1m'],period);bars[period]=a.bars;coverage[period]=a.coverage;
  }
  return {bars,coverage};
 }
 const own=expand(data),btc=coin==='BTC'?own:expand(reference);
 const evaluationTimes=[...new Set([...data.evaluationTimes,...reference.evaluationTimes])].sort((a,b)=>a-b);
 if(evaluationTimes.length>5000)throw Error('Export timeline exceeds current replay bound');
 return {...data,evaluationTimes,coverage:own.coverage,inputs:{...data.inputs,bars:own.bars,references:{BTC:{asset:'BTC',bars:btc.bars,coverage:btc.coverage}}},referenceCoverage:btc.coverage};
}
