import {DatabaseSync} from 'node:sqlite';
import {createHash} from 'node:crypto';
import {loadStudy} from '../../public/ai/study.mjs';
import {decode} from '../../public/chain/engine.mjs';
import {loadArchive} from '../../public/archive/engine.mjs';
import {normalizeCondition} from '../../public/conditions.mjs';
import {jointScreen} from '../../public/chain/joint.mjs';
const hash=s=>createHash('sha256').update(s).digest('hex');
export function createJointAlertStore({database=':memory:',now=Date.now}={}){
 const db=new DatabaseSync(database);
 db.exec('CREATE TABLE IF NOT EXISTS joint_rules(id TEXT PRIMARY KEY,config TEXT NOT NULL,created INTEGER NOT NULL) STRICT; CREATE TABLE IF NOT EXISTS joint_events(rule_id TEXT PRIMARY KEY,triggered INTEGER NOT NULL,evidence TEXT NOT NULL,digest TEXT NOT NULL) STRICT;');
 function add(config){
  if(!config||!Array.isArray(config.assets)||config.assets.length<1||config.assets.length>8||new Set(config.assets).size!==config.assets.length||config.assets.some(x=>typeof x!=='string'||! /^[A-Za-z0-9._:-]{1,120}$/.test(x))||!['all','any'].includes(config.assetMode)||!Number.isSafeInteger(config.maxAgeMs)||config.maxAgeMs<1||config.maxAgeMs>604800000)throw Error('Invalid assets or freshness');
  const clean={assets:config.assets,assetMode:config.assetMode,maxAgeMs:config.maxAgeMs,technical:normalizeCondition(config.technical),chain:config.chain,derivative:config.derivative,mode:config.mode};
  // Validate all the threshold settings before persisting the rule.
  jointScreen({snapshots:[{metadata:{capturedAt:1}}],chains:[],archives:[]},{...clean,asOfMs:0});
  const raw=JSON.stringify(clean),id=hash(raw);
  if(db.prepare('SELECT COUNT(*) n FROM joint_rules').get().n>=100&&!db.prepare('SELECT id FROM joint_rules WHERE id=?').get(id))throw Error('Rule capacity');
  db.prepare('INSERT OR IGNORE INTO joint_rules VALUES(?,?,?)').run(id,raw,now());
  return id;
 }
 async function poll(raw){
  if(typeof raw!=='string'||Buffer.byteLength(raw)>32e6)throw Error('Local bundle exceeds 32 MB');
  const t=now(),bundle=JSON.parse(raw);
  if(typeof bundle.prices!=='string'||!Array.isArray(bundle.chains)||bundle.chains.length>24||!Array.isArray(bundle.archives)||bundle.archives.length>24)throw Error('Invalid local bundle');
  const study=await loadStudy(bundle.prices,t),chains=await Promise.all(bundle.chains.map(x=>decode(JSON.parse(x)))),archives=await Promise.all(bundle.archives.map(x=>loadArchive(JSON.parse(x))));
  const active=db.prepare('SELECT * FROM joint_rules WHERE created<=? AND id NOT IN (SELECT rule_id FROM joint_events)').all(t),events=[];
  for(const rule of active){
   const c=JSON.parse(rule.config),result=jointScreen({snapshots:study.snapshots,chains,archives},{...c,asOfMs:t});
   const matches=c.assets.map(coin=>result.results.some(r=>r.coin===coin&&r.matched));
   if(!(c.assetMode==='all'?matches.every(Boolean):matches.some(Boolean)))continue;
   const evidence=JSON.stringify({schema:'charts.joint_alert.v1',ruleId:rule.id,created:rule.created,triggered:t,config:c,result,inputSha256:hash(raw),rawInput:raw,delivery:'local_persisted_only'});
   const digest=hash(evidence);
   if(db.prepare('INSERT OR IGNORE INTO joint_events VALUES(?,?,?,?)').run(rule.id,t,evidence,digest).changes)events.push({ruleId:rule.id,triggered:t,digest});
  }
  return events;
 }
 function events(){return db.prepare('SELECT rule_id AS ruleId,triggered,digest,evidence FROM joint_events ORDER BY triggered').all().map(r=>{if(hash(r.evidence)!==r.digest)throw Error('Evidence digest mismatch');return {...r,evidence:JSON.parse(r.evidence)}})}
 return {add,poll,events,close:()=>db.close()};
}
