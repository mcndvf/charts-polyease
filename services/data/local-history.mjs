import {DatabaseSync} from 'node:sqlite';
import {createHash} from 'node:crypto';
import {parseMarketFile} from '../../public/markets/engine.mjs';
import {aggregateMinutes} from '../../public/markets/aggregation.mjs';
const digest=raw=>createHash('sha256').update(raw).digest('hex');
const identity=p=>JSON.stringify([p.market.symbol,p.market.venue,p.market.source,p.market.currency,p.market.type,p.market.priceType,p.market.session,p.market.adjustment,p.period]);
export function createLocalHistory({database=':memory:',maxBytes=128*1024*1024,now=Date.now}={}){
 const db=new DatabaseSync(database);
 db.exec('PRAGMA foreign_keys=ON; CREATE TABLE IF NOT EXISTS history_blobs(digest TEXT PRIMARY KEY,raw TEXT NOT NULL,bytes INTEGER NOT NULL) STRICT; CREATE TABLE IF NOT EXISTS history_captures(id INTEGER PRIMARY KEY,series TEXT NOT NULL,captured INTEGER NOT NULL,retrieved INTEGER NOT NULL,digest TEXT NOT NULL REFERENCES history_blobs(digest),UNIQUE(series,digest)) STRICT; CREATE INDEX IF NOT EXISTS history_asof ON history_captures(series,captured,id);');
 const size=()=>db.prepare('SELECT COALESCE(SUM(bytes),0) AS n FROM history_blobs').get().n;
 async function add(raw){
  const captured=now(),p=await parseMarketFile(raw,captured),series=identity(p),hash=digest(raw);
  if(hash!==p.id)throw Error('Digest mismatch');
  db.exec('BEGIN IMMEDIATE');try{
   if(!db.prepare('SELECT digest FROM history_blobs WHERE digest=?').get(hash)){
    const bytes=Buffer.byteLength(raw);if(size()+bytes>maxBytes)throw Error('Local history storage limit');
    db.prepare('INSERT INTO history_blobs VALUES(?,?,?)').run(hash,raw,bytes);
   }
   db.prepare('INSERT OR IGNORE INTO history_captures(series,captured,retrieved,digest) VALUES(?,?,?,?)').run(series,captured,p.retrievedAt,hash);
   const r=db.prepare('SELECT series,captured,retrieved,digest FROM history_captures WHERE series=? AND digest=?').get(series,hash);
   db.exec('COMMIT');return r;
  }catch(e){db.exec('ROLLBACK');throw e}
 }
 function asOf(series,t){
  if(typeof series!=='string'||!Number.isSafeInteger(t))throw Error('Invalid query');
  const r=db.prepare('SELECT c.series,c.captured,c.retrieved,c.digest,b.raw FROM history_captures c JOIN history_blobs b ON c.digest=b.digest WHERE c.series=? AND c.captured<=? ORDER BY c.captured DESC,c.id DESC LIMIT 1').get(series,t);
  if(r&&digest(r.raw)!==r.digest)throw Error('Stored history integrity mismatch');
  return r??null;
 }
 async function aggregate(series,t,target){
  const r=asOf(series,t);if(!r)throw Error('No history available at cutoff');
  const p=await parseMarketFile(r.raw,t),result=aggregateMinutes(p,target);
  return {...result,derivation:{...result.derivation,inputAvailableFromMs:r.captured,queryAsOfMs:t}};
 }
 function list(){return {bytes:size(),maxBytes,series:db.prepare('SELECT series,COUNT(*) AS versions,MIN(captured) AS firstCapture,MAX(captured) AS lastCapture FROM history_captures GROUP BY series').all()}}
 return {add,asOf,aggregate,list,close:()=>db.close()};
}
