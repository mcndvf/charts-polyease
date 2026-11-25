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
export async function exportPrivateHistory({database,stabilityDir,coin,period='1h',asOf=Date.now()}){
 if(!['BTC','ETH','SOL','HYPE'].includes(coin)||!['1h','1m'].includes(period)||!Number.isSafeInteger(asOf)||asOf>Date.now())throw Error('Invalid history selection');
 const db=new DatabaseSync(database,{readOnly:true});
 let captures;
 try{captures=db.prepare('SELECT c.captured,c.digest,b.raw FROM history_captures c JOIN history_blobs b ON b.digest=c.digest WHERE c.series=? AND c.captured<=? ORDER BY c.captured,c.id').all(JSON.stringify([coin,'Hyperliquid','Hyperliquid Info candleSnapshot (local)','USD','CRYPTO_PERP','TRADE','24x7 UTC','none',period]),asOf)}finally{db.close()}
 const map=new Map(),conflicts=new Set(),times=new Set();
 for(const c of captures){
  if(sha(c.raw)!==c.digest)throw Error('History integrity mismatch');
  const p=await parseMarketFile(c.raw,asOf);times.add(c.captured);
  for(const b of p.rows){
   const old=map.get(b.timestamp);
   if(old){if(JSON.stringify(old.bar)!==JSON.stringify(b))conflicts.add(b.timestamp);continue}
   map.set(b.timestamp,{bar:b,availableAt:c.captured,sourceDigest:c.digest});
  }
 }
 const items=[];
 for(const name of (await readdir(stabilityDir)).filter(x=>pattern.test(x)&&x.startsWith(coin+'-'))){
  const s=await decodeStability(JSON.parse(await readFile(join(stabilityDir,name),'utf8')));
  if(s.payload.available_from_ms<=asOf){items.push(s);times.add(s.payload.available_from_ms)}
 }
 const bars=[...map.values()].map(x=>({...x.bar,confirmed:true,availableAt:x.availableAt,source:'Hyperliquid locally captured elapsed candle (exchange confirmation unverified)',sourceDigest:x.sourceDigest})).sort((a,b)=>a.timestamp-b.timestamp);
 const coverage={count:bars.length,first:bars[0]?.timestamp??null,last:bars.at(-1)?.timestamp??null,missing:bars.length?(bars.at(-1).timestamp-bars[0].timestamp)/periods[period]+1-bars.length:0,revisionConflicts:conflicts.size,policy:'first observed revision; conflicts reported; no backdated availability'};
 const evaluationTimes=[...times].sort((a,b)=>a-b);
 if(evaluationTimes.length>5000)throw Error('Export timeline exceeds current replay bound');
 return {asset:coin,asOf,outcomePeriod:period,evaluationTimes,inputs:{asset:coin,bars:{[period]:bars},stability:stabilityInputs(items,coin)},coverage,stabilitySnapshots:items.length};
}
