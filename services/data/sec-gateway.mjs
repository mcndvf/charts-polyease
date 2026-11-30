import {DatabaseSync} from 'node:sqlite';
import {createHash} from 'node:crypto';
import {checkEntitlement} from '../../public/data/registry.mjs';
import {SEC_ASSET_IDENTITIES} from '../../public/asset-sec-identities.mjs';
import {normalizeSecFilings} from './sec-filings.mjs';
const TTL=86400000, MAX=12*1024*1024, CAP=8;
const FILINGS_TTL=900000,FILINGS_CAP=64,filingCiks=new Set(Object.values(SEC_ASSET_IDENTITIES).map(x=>x.cik));
const validCik=cik=>typeof cik==='string'&&/^\d{10}$/.test(cik)&&Number(cik)>0;
export function createSecGateway({database=':memory:',fetcher=fetch,now=Date.now,enabled=false,userAgent='',pause=ms=>new Promise(r=>setTimeout(r,ms))}={}){
 if(enabled&&(!userAgent||!userAgent.includes('@')))throw Error('SEC Fair Access contact is required');
 const db=new DatabaseSync(database);db.exec('CREATE TABLE IF NOT EXISTS sec_company_cache(cik TEXT PRIMARY KEY, raw TEXT NOT NULL, digest TEXT NOT NULL, retrieved INTEGER NOT NULL) STRICT');
 const get=db.prepare('SELECT raw,digest,retrieved FROM sec_company_cache WHERE cik=?');
 const put=db.prepare('INSERT INTO sec_company_cache VALUES(?,?,?,?) ON CONFLICT(cik) DO UPDATE SET raw=excluded.raw,digest=excluded.digest,retrieved=excluded.retrieved');
 db.exec('CREATE TABLE IF NOT EXISTS sec_filings_cache(cik TEXT PRIMARY KEY, raw TEXT NOT NULL, retrieved INTEGER NOT NULL) STRICT');
 const getFilings=db.prepare('SELECT raw,retrieved FROM sec_filings_cache WHERE cik=?'),putFilings=db.prepare('INSERT INTO sec_filings_cache VALUES(?,?,?) ON CONFLICT(cik) DO UPDATE SET raw=excluded.raw,retrieved=excluded.retrieved');
 const pending=new Map();let chain=Promise.resolve(),lastStarted=-Infinity,upstream=0,requests=0,hits=0;
 async function retrieve(url,max=MAX){
  const delay=1000-(now()-lastStarted);if(delay>0)await pause(delay);lastStarted=now();upstream++;
  const response=await fetcher(url,{headers:{'User-Agent':userAgent,'Accept':'application/json'},redirect:'error',signal:AbortSignal.timeout(15000)});
  if(!response.ok||!response.body)throw Error('SEC HTTP '+response.status);
  const reader=response.body.getReader();let chunks=[],bytes=0;
  try{for(;;){const x=await reader.read();if(x.done)break;bytes+=x.value.byteLength;if(bytes>max){await reader.cancel();throw Error('SEC response exceeds bound')}chunks.push(Buffer.from(x.value))}}finally{reader.releaseLock()}
  return new TextDecoder('utf-8',{fatal:true}).decode(Buffer.concat(chunks));
 }
 async function load(cik){
  const cached=get.get(cik);if(cached&&now()-cached.retrieved<TTL){hits++;return cached}
  const raw=await retrieve('https://data.sec.gov/api/xbrl/companyfacts/CIK'+cik+'.json'),doc=JSON.parse(raw);
  if(String(doc.cik).padStart(10,'0')!==cik||typeof doc.entityName!=='string'||!doc.facts||typeof doc.facts!=='object'||Array.isArray(doc.facts))throw Error('Invalid SEC company identity');
  const digest=createHash('sha256').update(raw).digest('hex'),retrieved=now();put.run(cik,raw,digest,retrieved);
  db.prepare('DELETE FROM sec_company_cache WHERE cik NOT IN (SELECT cik FROM sec_company_cache ORDER BY retrieved DESC,cik LIMIT ?)').run(CAP);
  return {raw,digest,retrieved};
 }
 async function loadFilings(cik){
  const cached=getFilings.get(cik);if(cached&&now()-cached.retrieved<FILINGS_TTL){hits++;return JSON.parse(cached.raw)}
  const data=normalizeSecFilings(JSON.parse(await retrieve('https://data.sec.gov/submissions/CIK'+cik+'.json',4*1024*1024)),cik,now());
  putFilings.run(cik,JSON.stringify(data),data.retrievedAt);
  db.prepare('DELETE FROM sec_filings_cache WHERE cik NOT IN (SELECT cik FROM sec_filings_cache ORDER BY retrieved DESC,cik LIMIT ?)').run(FILINGS_CAP);
  return data
 }
 async function queue(key,fn){
  requests++;if(pending.has(key))return pending.get(key);if(pending.size>=4)throw Error('SEC queue full');
  const job=chain.then(fn);chain=job.catch(()=>{});pending.set(key,job);
  try{return await job}finally{pending.delete(key)}
 }
 async function filings(cik){
  if(!enabled||!validCik(cik)||!filingCiks.has(cik)||!checkEntitlement('sec-edgar','serverPublic',{operation:'submissions',params:{cik}}).allowed)throw Error('SEC gateway denied');
  return queue('filings:'+cik,()=>loadFilings(cik))
 }
 async function facts(cik){
  if(!enabled||!validCik(cik)||!checkEntitlement('sec-edgar','serverPublic',{operation:'companyFacts',params:{cik}}).allowed)throw Error('SEC gateway denied');
  return queue('facts:'+cik,()=>load(cik));
 }
 return {facts,filings,stats:()=>({enabled,requests,upstream,cacheHits:hits,pending:pending.size,ttlMs:TTL,cacheLimit:CAP}),close:()=>db.close()};
}

