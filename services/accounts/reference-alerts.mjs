import {randomUUID,createHash} from 'node:crypto'
import {CURRENCIES,observations} from '../../public/macro/data.mjs'
export function attachReferenceAlerts(db){
 db.exec(`CREATE TABLE IF NOT EXISTS reference_rules(id TEXT PRIMARY KEY,account_id INTEGER NOT NULL REFERENCES accounts(id),currency TEXT NOT NULL,op TEXT NOT NULL,threshold REAL NOT NULL,created_ms INTEGER NOT NULL,after_date TEXT NOT NULL,enabled INTEGER NOT NULL DEFAULT 1) STRICT;
 CREATE TABLE IF NOT EXISTS reference_events(rule_id TEXT PRIMARY KEY REFERENCES reference_rules(id),account_id INTEGER NOT NULL,observed_date TEXT NOT NULL,evidence TEXT NOT NULL,created_ms INTEGER NOT NULL) STRICT;
 CREATE INDEX IF NOT EXISTS reference_rule_owner ON reference_rules(account_id);
 CREATE INDEX IF NOT EXISTS reference_event_owner ON reference_events(account_id);`)
 const rules=db.prepare('SELECT id,currency,op,threshold,created_ms,after_date,enabled FROM reference_rules WHERE account_id=? ORDER BY created_ms DESC LIMIT 100')
 const events=db.prepare('SELECT rule_id,observed_date,evidence,created_ms FROM reference_events WHERE account_id=? ORDER BY created_ms DESC LIMIT 100')
 return {
  list:account=>({rules:rules.all(account),events:events.all(account).map(x=>({...x,evidence:JSON.parse(x.evidence)}))}),
  add(account,input,now){
   const {currency,op,threshold}=input??{}
   if(Object.keys(input??{}).length!==3||!CURRENCIES.includes(currency)||!['gte','lte'].includes(op)||!Number.isFinite(threshold)||threshold<=0||threshold>1e6)throw Error('invalid_reference_rule')
   if(db.prepare('SELECT count(*) AS n FROM reference_rules WHERE account_id=?').get(account).n>=100)throw Error('reference_rule_limit')
   const id=randomUUID(),after=new Date(now).toISOString().slice(0,10)
   db.prepare('INSERT INTO reference_rules VALUES (?,?,?,?,?,?,?,1)').run(id,account,currency,op,threshold,now,after)
   return {id,currency,op,threshold,after_date:after}
  },
  cancel(account,id){return db.prepare('UPDATE reference_rules SET enabled=0 WHERE account_id=? AND id=? AND enabled=1').run(account,id).changes===1},
  currencies:()=>db.prepare('SELECT DISTINCT currency FROM reference_rules WHERE enabled=1').all().map(x=>x.currency),
  process(currency,{raw,digest,retrieved},now){
   if(!CURRENCIES.includes(currency)||!Number.isSafeInteger(retrieved)||retrieved>now||typeof raw!=='string'||createHash('sha256').update(raw).digest('hex')!==digest)throw Error('reference_evidence_invalid')
   const rows=observations(raw,currency)
   const active=db.prepare('SELECT * FROM reference_rules WHERE currency=? AND enabled=1').all(currency)
   let n=0
   db.exec('BEGIN IMMEDIATE')
   try{
    for(const r of active){
     // Date-only publication data: never use the rule creation day or earlier.
     const row=rows.find(x=>x.date>r.after_date&&x.date<=new Date(retrieved).toISOString().slice(0,10)&&(r.op==='gte'?x.value>=r.threshold:x.value<=r.threshold))
     if(!row)continue
     const e={source:'ECB statistics',identity:'ECB:EXR:D.'+currency+'.EUR.SP00.A:REFERENCE',currency,op:r.op,threshold:r.threshold,value:row.value,rawValue:row.rawValue,observationDate:row.date,retrievedAt:retrieved,detectedAt:now,sourceSha256:digest,observationMetadata:row.metadata,publicationPrecision:'date-only; first release unverified',delivery:'account_inbox'}
     const result=db.prepare('INSERT OR IGNORE INTO reference_events VALUES(?,?,?,?,?)').run(r.id,r.account_id,row.date,JSON.stringify(e),now)
     db.prepare('UPDATE reference_rules SET enabled=0 WHERE id=?').run(r.id);n+=Number(result.changes)
    }
    db.exec('COMMIT');return n
   }catch(e){db.exec('ROLLBACK');throw e}
  }
 }
}
export function startReferencePoll(store,{fetcher=fetch,now=Date.now,interval=15*60000}={}){
 let running=false,closed=false
 async function poll(){
  if(running||closed)return;running=true
  try{for(const c of store.currencies()){
   if(closed)break
   try{const response=await fetcher('http://127.0.0.1:8797/gateway/ecb/'+c,{signal:AbortSignal.timeout(25000)})
    if(!response.ok||response.headers.get('x-source')!=='ECB statistics')continue
    const raw=await response.text();if(closed)break
    store.process(c,{raw,digest:response.headers.get('x-data-sha256'),retrieved:Date.parse(response.headers.get('x-retrieved-at'))},now())
   }catch(e){console.warn('Reference alert poll failed for '+c+': '+e.message)}
  }}finally{running=false}
 }
 const timer=setInterval(poll,interval);timer.unref();void poll()
 return {poll,close:()=>{closed=true;clearInterval(timer)}}
}

