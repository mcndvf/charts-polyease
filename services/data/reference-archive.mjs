import {DatabaseSync} from 'node:sqlite';
import {createHash} from 'node:crypto';
import {CURRENCIES,observations} from '../../public/macro/data.mjs';
export function createReferenceArchive({database=':memory:',maxBytes=256*1024*1024,now=Date.now}={}){
 const db=new DatabaseSync(database);db.exec(`CREATE TABLE IF NOT EXISTS ref_blobs(digest TEXT PRIMARY KEY,raw TEXT NOT NULL,bytes INTEGER NOT NULL) STRICT;
 CREATE TABLE IF NOT EXISTS ref_captures(currency TEXT NOT NULL,captured INTEGER NOT NULL,retrieved INTEGER NOT NULL,digest TEXT NOT NULL REFERENCES ref_blobs(digest),PRIMARY KEY(currency,captured),UNIQUE(currency,retrieved,digest)) STRICT;`);
 const bytes=()=>db.prepare('SELECT COALESCE(SUM(bytes),0) n FROM ref_blobs').get().n;
 const get=db.prepare('SELECT raw FROM ref_blobs WHERE digest=?');
 function add(currency,data){
  const captured=now(),{raw,digest,retrieved}=data;
  if(!CURRENCIES.includes(currency)||typeof raw!=='string'||!Number.isSafeInteger(retrieved)||retrieved>captured||createHash('sha256').update(raw).digest('hex')!==digest)throw Error('Invalid archive source');
  observations(raw,currency);const size=Buffer.byteLength(raw);
  db.exec('BEGIN IMMEDIATE');try{
   if(!get.get(digest)){if(bytes()+size>maxBytes)throw Error('Archive storage cap reached');db.prepare('INSERT INTO ref_blobs VALUES(?,?,?)').run(digest,raw,size)}
   const r=db.prepare('INSERT OR IGNORE INTO ref_captures VALUES(?,?,?,?)').run(currency,captured,retrieved,digest);db.exec('COMMIT');return r.changes===1;
  }catch(e){db.exec('ROLLBACK');throw e}
 }
 function asOf(currency,t){
  if(!CURRENCIES.includes(currency)||!Number.isSafeInteger(t))throw Error('Invalid query');
  return db.prepare('SELECT c.currency,c.captured,c.retrieved,c.digest,b.raw FROM ref_captures c JOIN ref_blobs b ON c.digest=b.digest WHERE c.currency=? AND c.captured<=? ORDER BY c.captured DESC LIMIT 1').get(currency,t)??null
 }
 function stats(){return{bytes:bytes(),maxBytes,series:db.prepare('SELECT currency,COUNT(*) captures,MIN(captured) firstCapture,MAX(captured) lastCapture FROM ref_captures GROUP BY currency').all()}}
 return {add,asOf,stats,close:()=>db.close()}
}
export function startArchivePoll(archive,rates,{interval=3600000,log=console.warn}={}){
 let running=false,stopped=false;
 async function poll(){if(running||stopped)return;running=true;try{for(const c of CURRENCIES){if(stopped)break;try{const data=await rates(c);if(!stopped)archive.add(c,data)}catch(e){log('ECB archive '+c+': '+e.message)}}}finally{running=false}}
 const timer=setInterval(poll,interval);timer.unref();void poll();
 return{close(){stopped=true;clearInterval(timer)},poll};
}

