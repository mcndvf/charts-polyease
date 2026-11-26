import {market,isSpotMarket} from '../../public/market.mjs';
import {normalizeCondition,conditionSeries,conditionResults,conditionsHit} from '../../public/conditions.mjs';
import {DatabaseSync} from "node:sqlite";
import {indicatorDefinitions,indicatorParams,indicatorFields} from "../../public/indicators.mjs";
import {createHash,randomUUID} from "node:crypto";
export function openStore(path){
 const db=new DatabaseSync(path);db.exec(`PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON;
 CREATE TABLE IF NOT EXISTS rules(id TEXT PRIMARY KEY, config TEXT NOT NULL, created INTEGER NOT NULL, last_examined INTEGER NOT NULL, enabled INTEGER NOT NULL DEFAULT 1);
 CREATE TABLE IF NOT EXISTS events(id TEXT PRIMARY KEY, rule_id TEXT NOT NULL REFERENCES rules(id), bar_timestamp INTEGER NOT NULL, evidence TEXT NOT NULL, created INTEGER NOT NULL, UNIQUE(rule_id,bar_timestamp));
 CREATE TABLE IF NOT EXISTS outbox(event_id TEXT PRIMARY KEY REFERENCES events(id), status TEXT NOT NULL DEFAULT 'pending', attempts INTEGER NOT NULL DEFAULT 0, last_error TEXT);`);
 return db;
}
export function validateRule(c){
 const periods=["1m","5m","15m","1h","4h","1d","1w"];
 if(!c||!(isSpotMarket(c.coin)||(/^[A-Za-z0-9][A-Za-z0-9:_-]{0,40}$/).test(c.coin))||!periods.includes(c.period)||!(c.indicator==="close"||Object.hasOwn(indicatorDefinitions,c.indicator))||!["gte","lte","crossUp","crossDown"].includes(c.op)||!Number.isFinite(c.threshold))throw Error("Invalid rule");
 if(c.indicator!=="close"&&(!Array.isArray(c.params)||c.params.length>8||!c.params.every(x=>Number.isFinite(x)&&x>=0&&x<=500)))throw Error("Invalid indicator parameters");
 const field=c.indicator==="close"?"close":c.field;
 if(c.indicator!=="close")indicatorParams(c.indicator,c.params);
 if(!indicatorFields(c.indicator,c.params).includes(field))throw Error("Invalid field for selected indicator");
 const result={coin:c.coin,period:c.period,indicator:c.indicator,params:c.indicator==="close"?[]:c.params,field,op:c.op,threshold:c.threshold,source:"Hyperliquid",market:market(c.coin).type,priceType:"TRADE",trigger:"closed_bar"};
 if(c.extraConditions!==undefined){
  if(!Array.isArray(c.extraConditions)||c.extraConditions.length<1||c.extraConditions.length>4||!['all','any'].includes(c.combine))throw Error('Invalid compound rule');
  result.extraConditions=c.extraConditions.map(x=>normalizeCondition(x));result.combine=c.combine;
 }
 return result;
}
export function addRule(db,input,now=Date.now()){const c=validateRule(input),id=randomUUID();db.prepare("INSERT INTO rules(id,config,created,last_examined) VALUES(?,?,?,?)").run(id,JSON.stringify(c),now,now);return {id,...c,created:now}}
export function listRules(db){return db.prepare("SELECT * FROM rules WHERE enabled=1").all().map(r=>({...r,config:JSON.parse(r.config)}))}
export function processSeries(db,{coin,period,rows,interval,now,engineVersion,calculate}){
 if(!Number.isInteger(interval)||interval<=0||!Array.isArray(rows))throw Error("Invalid series");
 for(let i=0;i<rows.length;i++){const r=rows[i];if(!Number.isSafeInteger(r.timestamp)||!Number.isSafeInteger(r.closeTime)||r.closeTime-r.timestamp!==interval-1||(i&&r.timestamp<=rows[i-1].timestamp)||![r.open,r.high,r.low,r.close,r.volume].every(Number.isFinite))throw Error("Invalid candle series")}
 const closed=rows.filter(r=>r.closeTime<now),rules=listRules(db).filter(r=>r.config.coin===coin&&r.config.period===period);
 const results=[];db.exec("BEGIN IMMEDIATE");
 try{
  for(const rule of rules){const c=rule.config,conditions=[c,...(c.extraConditions??[])],series=conditionSeries(closed,conditions,interval,calculate);
   let last=rule.last_examined;
   for(let i=0;i<closed.length;i++){const bar=closed[i];if(bar.closeTime<=last)continue;last=bar.closeTime;
    const details=conditionResults(closed,conditions,series,i,interval),{value,previousValue}=details[0];
    if(!conditionsHit(details,c.combine??'all'))continue;
    const inputs=closed.slice(0,i+1),raw=JSON.stringify(inputs),digest=createHash("sha256").update(raw).digest("hex"),id=rule.id+":"+bar.timestamp;
    const evidence={rule:c,sourceIdentity:market(coin).id,barTimestamp:bar.timestamp,closedAt:bar.closeTime,observedAt:now,late:now-bar.closeTime>interval,value,previousValue,...(c.extraConditions?{conditionResults:details}:{}),engineVersion,inputSha256:digest,inputRows:inputs,historyCompleteness:"observed_only"};
    const insert=db.prepare("INSERT OR IGNORE INTO events(id,rule_id,bar_timestamp,evidence,created) VALUES(?,?,?,?,?)").run(id,rule.id,bar.timestamp,JSON.stringify(evidence),now);
    if(insert.changes){db.prepare("INSERT INTO outbox(event_id) VALUES(?)").run(id);results.push({id,evidence})}
   }
   db.prepare("UPDATE rules SET last_examined=? WHERE id=?").run(last,rule.id)
  }
  db.exec("COMMIT");return results;
 }catch(e){db.exec("ROLLBACK");throw e}
}
export function getEvents(db){return db.prepare("SELECT e.id,e.created,e.evidence,o.status,o.attempts,o.last_error FROM events e JOIN outbox o ON o.event_id=e.id ORDER BY e.created DESC LIMIT 100").all().map(r=>({...r,evidence:JSON.parse(r.evidence)}))}
export async function deliverPending(db,notify){if(typeof notify!=="function")return 0;let count=0;
 for(const r of db.prepare("SELECT e.id,e.evidence,o.attempts FROM events e JOIN outbox o ON o.event_id=e.id WHERE o.status='pending' AND o.attempts<5 ORDER BY e.created LIMIT 20").all()){
  try{await notify({id:r.id,evidence:JSON.parse(r.evidence)});db.prepare("UPDATE outbox SET status='sent',attempts=attempts+1,last_error=NULL WHERE event_id=?").run(r.id);count++}
  catch(e){db.prepare("UPDATE outbox SET attempts=attempts+1,last_error=? WHERE event_id=?").run(String(e.message).slice(0,200),r.id)}
 }return count}


export function stopRule(db,id){
 if(typeof id!=="string"||!(/^[a-f0-9-]{36}$/).test(id))throw Error("Invalid rule ID");
 const result=db.prepare("UPDATE rules SET enabled=0 WHERE id=? AND enabled=1").run(id);
 return result.changes===1;
}
export function getEvent(db,id){
 if(typeof id!=="string"||!(/^[a-f0-9-]{36}:\d{1,16}$/).test(id))throw Error("Invalid event ID");
 const row=db.prepare("SELECT e.id,e.created,e.evidence,o.status,o.attempts,o.last_error FROM events e JOIN outbox o ON o.event_id=e.id WHERE e.id=?").get(id);
 return row?{...row,evidence:JSON.parse(row.evidence)}:null;
}
