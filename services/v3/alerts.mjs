import {randomUUID,createHash} from 'node:crypto';
import {stabilityFields} from '../../public/v3/stability.mjs';
import {evaluateRule,transition,periods,drawingOperand} from '../../public/v3/rules.mjs';
import {indicatorParams,indicatorFields} from '../../public/indicators.mjs';
import {requiredPeriods} from '../../public/v3/market-data.mjs';
import {createDataSession} from '../../public/v3/data-session.mjs';
export function validateRule(rule,{localContext=false}={}){
 if(rule?.evaluationMode!=='confirmed')throw Error('confirmed_only');
 let nodes=0;
 function operand(x){
  if(!x||typeof x!=='object')throw Error('invalid_operand');
  if(x.market!==undefined&&(x.market!=='BTC'||!['close','volume','indicator'].includes(x.kind)))throw Error('invalid_reference_market');
  if(x.kind==='stability'){if(!localContext||!Object.hasOwn(stabilityFields,x.field)||!Number.isFinite(x.maxAge)||x.maxAge<1000||x.maxAge>86400000)throw Error('private_context_not_supported');return}
  if(x.kind==='constant'){if(!Number.isFinite(x.value))throw Error('invalid_constant');return}
  if(['funding','openInterest','basis'].includes(x.kind)){if(!Number.isFinite(x.maxAge)||x.maxAge<1000||x.maxAge>3600000)throw Error('invalid_funding_age');return}
  if(!Object.hasOwn(periods,x.period))throw Error('invalid_period');
  if(x.scale!==undefined&&(!Number.isFinite(x.scale)||x.scale<=0||x.scale>10000))throw Error('invalid_scale');
  if(x.kind==='indicator'){const p=indicatorParams(x.name,x.params);if(p.some(v=>v>500)||!indicatorFields(x.name,p).includes(x.field))throw Error('invalid_indicator')}
  else if(x.kind==='drawing')drawingOperand(x.geometry,x.period);
  else if(!['close','volume'].includes(x.kind))throw Error('invalid_operand');
 }
 function visit(n,depth){
  if(++nodes>30||depth>5||!n)throw Error('invalid_expression');
  if(['and','or','not'].includes(n.op)){
   if(!Array.isArray(n.children)||!n.children.length||(n.op==='not'&&n.children.length!==1))throw Error('invalid_children');
   n.children.forEach(x=>visit(x,depth+1));return;
  }
  if(!['gt','gte','lt','lte','crossUp','crossDown'].includes(n.op))throw Error('invalid_operator');
  operand(n.left);operand(n.right);
  if(n.op.startsWith('cross')&&(!n.left.period||!(n.right.kind==='constant'||(n.left.period===n.right.period&&n.left.market===n.right.market))))throw Error('invalid_cross');
 }
 visit(rule.expression,0);return rule;
}
export function attachV3Alerts(db){
 db.exec(`
 CREATE TABLE IF NOT EXISTS v3_rules(id TEXT PRIMARY KEY,owner INTEGER NOT NULL REFERENCES accounts(id),revision INTEGER NOT NULL,spec TEXT NOT NULL,coins TEXT NOT NULL,enabled INTEGER NOT NULL,created INTEGER NOT NULL) STRICT;
 CREATE TABLE IF NOT EXISTS v3_states(rule_id TEXT NOT NULL,coin TEXT NOT NULL,hit INTEGER,checked INTEGER NOT NULL,PRIMARY KEY(rule_id,coin)) STRICT;
 CREATE TABLE IF NOT EXISTS v3_events(id TEXT PRIMARY KEY,rule_id TEXT NOT NULL,owner INTEGER NOT NULL,coin TEXT NOT NULL,created INTEGER NOT NULL,evidence TEXT NOT NULL,digest TEXT NOT NULL) STRICT;
 CREATE TABLE IF NOT EXISTS v3_notes(owner INTEGER NOT NULL,event_id TEXT NOT NULL,revision INTEGER NOT NULL,note TEXT NOT NULL,updated INTEGER NOT NULL,PRIMARY KEY(owner,event_id)) STRICT;
 CREATE TABLE IF NOT EXISTS v3_rule_versions(rule_id TEXT NOT NULL,revision INTEGER NOT NULL,spec TEXT NOT NULL,coins TEXT NOT NULL,PRIMARY KEY(rule_id,revision)) STRICT;
 CREATE TABLE IF NOT EXISTS v3_lists(id TEXT PRIMARY KEY,owner INTEGER NOT NULL REFERENCES accounts(id),name TEXT NOT NULL,revision INTEGER NOT NULL,spec TEXT NOT NULL,universe TEXT NOT NULL,updated INTEGER NOT NULL) STRICT;
 CREATE TABLE IF NOT EXISTS v3_external_rules(rule_id TEXT PRIMARY KEY,owner INTEGER NOT NULL,wallet TEXT NOT NULL) STRICT;
 CREATE TABLE IF NOT EXISTS v3_external_queue(event_id TEXT PRIMARY KEY,owner INTEGER NOT NULL,rule_id TEXT NOT NULL,wallet TEXT NOT NULL,coin TEXT NOT NULL,created INTEGER NOT NULL,status TEXT NOT NULL,receipt TEXT,updated INTEGER NOT NULL) STRICT;
 CREATE INDEX IF NOT EXISTS v3_events_owner ON v3_events(owner,created);
 `);
 const parse=r=>({...r,spec:JSON.parse(r.spec),coins:JSON.parse(r.coins)});
 return {
 saveList(owner,body,now=Date.now()){
  const {id,revision,name,expression,universe}=body??{};
  if(typeof name!=='string'||!name.trim()||Buffer.byteLength(name)>240||!Number.isSafeInteger(revision)||revision<0||!universe||!['native-all','explicit'].includes(universe.mode))throw Error('invalid_list');
  if(universe.mode==='explicit'&&(!Array.isArray(universe.coins)||!universe.coins.length||universe.coins.length>16||new Set(universe.coins).size!==universe.coins.length||universe.coins.some(c=>typeof c!=='string'||!/^[A-Za-z0-9._:-]{1,30}$/.test(c))))throw Error('invalid_coins');
  validateRule({evaluationMode:'confirmed',expression},{localContext:true});
  const scope=universe.mode==='native-all'?{mode:'native-all'}:{mode:'explicit',coins:universe.coins};
  if(revision===0){
   if(id!==undefined)throw Error('invalid_list');
   if(db.prepare('SELECT count(*) n FROM v3_lists WHERE owner=?').get(owner).n>=30)throw Error('list_limit');
   const next=randomUUID();
   db.prepare('INSERT INTO v3_lists VALUES(?,?,?,1,?,?,?)').run(next,owner,name.trim(),JSON.stringify(expression),JSON.stringify(scope),now);
   return {id:next,revision:1};
  }
  if(typeof id!=='string')throw Error('invalid_list');
  const result=db.prepare('UPDATE v3_lists SET name=?,revision=revision+1,spec=?,universe=?,updated=? WHERE owner=? AND id=? AND revision=?').run(name.trim(),JSON.stringify(expression),JSON.stringify(scope),now,owner,id,revision);
  return result.changes?{id,revision:revision+1}:null;
 },
 deleteList(owner,id,revision){return db.prepare('DELETE FROM v3_lists WHERE owner=? AND id=? AND revision=?').run(owner,id,revision).changes===1},
 lists(owner){return db.prepare('SELECT id,name,revision,spec,universe,updated FROM v3_lists WHERE owner=? ORDER BY updated DESC').all(owner).map(r=>({...r,expression:JSON.parse(r.spec),universe:JSON.parse(r.universe),spec:undefined}))},
 add(owner,body,now=Date.now()){
  validateRule(body?.rule);
  const coins=body.coins;
  if(!Array.isArray(coins)||!coins.length||coins.length>4||new Set(coins).size!==coins.length||coins.some(c=>typeof c!=='string'||!/^[A-Za-z0-9._:-]{1,30}$/.test(c)))throw Error('invalid_coins');
  if(db.prepare('SELECT count(*) n FROM v3_rules WHERE owner=?').get(owner).n>=20)throw Error('rule_limit');
  const id=randomUUID(),spec={id,revision:1,evaluationMode:'confirmed',expression:body.rule.expression};
  db.prepare('INSERT INTO v3_rules VALUES(?,?,1,?,?,0,?)').run(id,owner,JSON.stringify(spec),JSON.stringify(coins),now);
  db.prepare('INSERT INTO v3_rule_versions VALUES(?,?,?,?)').run(id,1,JSON.stringify(spec),JSON.stringify(coins));
  return {id,spec,coins,enabled:0};
 },
 externalConsent(owner,id,enabled,wallet){
  if(typeof enabled!=='boolean')throw Error('invalid_consent');
  if(!db.prepare('SELECT 1 FROM v3_rules WHERE owner=? AND id=?').get(owner,id))return false;
  if(enabled){
   if(typeof wallet!=='string'||!/^0x[a-fA-F0-9]{40}$/.test(wallet)||!db.prepare('SELECT 1 FROM wallet_identities WHERE account_id=? AND lower(address)=?').get(owner,wallet.toLowerCase()))throw Error('verified_wallet_required');
   db.prepare('INSERT INTO v3_external_rules VALUES(?,?,?) ON CONFLICT(rule_id) DO UPDATE SET wallet=excluded.wallet').run(id,owner,wallet.toLowerCase());
  }else{
   db.prepare('DELETE FROM v3_external_rules WHERE owner=? AND rule_id=?').run(owner,id);
   db.prepare("UPDATE v3_external_queue SET status='CANCELED' WHERE owner=? AND rule_id=? AND status='PENDING'").run(owner,id);
  }
  return true;
 },
 pendingExternal(limit=25){return db.prepare("SELECT event_id AS id,wallet,coin,created FROM v3_external_queue WHERE status='PENDING' ORDER BY created LIMIT ?").all(Math.max(1,Math.min(25,limit)))},
 ackExternal(id,status,receipt,now=Date.now()){
  if(!['ACCEPTED','UNLINKED','DECLINED','EXPIRED'].includes(status)||typeof id!=='string'||(status==='ACCEPTED'?!/^[0-9a-f-]{36}$/.test(receipt??''):receipt!==null))throw Error('invalid_receipt');
  return db.prepare("UPDATE v3_external_queue SET status=?,receipt=?,updated=? WHERE event_id=? AND status='PENDING'").run(status,receipt,now,id).changes===1;
 },
 revise(owner,id,revision,expression){
  validateRule({evaluationMode:'confirmed',expression});
  if(!Number.isSafeInteger(revision)||revision<1)throw Error('invalid_revision');
  db.exec('BEGIN IMMEDIATE');
  try{
   const current=db.prepare('SELECT * FROM v3_rules WHERE owner=? AND id=?').get(owner,id);
   if(!current||current.revision!==revision){db.exec('COMMIT');return null}
   const next={id,revision:revision+1,evaluationMode:'confirmed',expression};
   db.prepare('INSERT OR IGNORE INTO v3_rule_versions VALUES(?,?,?,?)').run(id,revision,current.spec,current.coins);
   db.prepare('INSERT INTO v3_rule_versions VALUES(?,?,?,?)').run(id,next.revision,JSON.stringify(next),current.coins);
   db.prepare('UPDATE v3_rules SET revision=?,spec=?,enabled=0 WHERE id=?').run(next.revision,JSON.stringify(next),id);
   db.prepare('DELETE FROM v3_states WHERE rule_id=?').run(id);
   db.prepare('DELETE FROM v3_external_rules WHERE rule_id=?').run(id);
   db.prepare("UPDATE v3_external_queue SET status='CANCELED' WHERE rule_id=? AND status='PENDING'").run(id);
   db.exec('COMMIT');return next;
  }catch(e){db.exec('ROLLBACK');throw e}
 },
 note(owner,id,revision,note,now=Date.now()){
  if(!Number.isSafeInteger(revision)||revision<0||typeof note!=='string'||Buffer.byteLength(note)>8000)throw Error('invalid_note');
  if(!db.prepare('SELECT 1 FROM v3_events WHERE owner=? AND id=?').get(owner,id))return null;
  const result=revision===0?db.prepare('INSERT INTO v3_notes VALUES(?,?,1,?,?) ON CONFLICT DO NOTHING').run(owner,id,note,now):db.prepare('UPDATE v3_notes SET revision=revision+1,note=?,updated=? WHERE owner=? AND event_id=? AND revision=?').run(note,now,owner,id,revision);
  return result.changes?{revision:revision+1,note,updated:now}:null;
 },
 setEnabled(owner,id,enabled){if(typeof enabled!=='boolean')throw Error('invalid_enabled');if(enabled&&db.prepare('SELECT count(*) n FROM v3_rules WHERE enabled=1 AND id<>?').get(id).n>=100)throw Error('active_rule_capacity');const result=db.prepare('UPDATE v3_rules SET enabled=? WHERE owner=? AND id=? AND enabled<>?').run(Number(enabled),owner,id,Number(enabled)).changes===1;
  if(result){db.prepare('DELETE FROM v3_states WHERE rule_id=?').run(id);if(!enabled)db.prepare("UPDATE v3_external_queue SET status='CANCELED' WHERE rule_id=? AND status='PENDING'").run(id)}return result},
 list(owner){return {rules:db.prepare('SELECT r.*, EXISTS(SELECT 1 FROM v3_external_rules x WHERE x.rule_id=r.id AND x.owner=r.owner) AS external_enabled FROM v3_rules r WHERE r.owner=? ORDER BY r.created DESC').all(owner).map(parse),events:db.prepare('SELECT e.id,e.rule_id,e.coin,e.created,e.digest,q.status AS external_status FROM v3_events e LEFT JOIN v3_external_queue q ON q.event_id=e.id WHERE e.owner=? ORDER BY e.created DESC LIMIT 100').all(owner)}},
 event(owner,id){const r=db.prepare('SELECT * FROM v3_events WHERE owner=? AND id=?').get(owner,id);return r?{...r,evidence:JSON.parse(r.evidence),note:db.prepare('SELECT revision,note,updated FROM v3_notes WHERE owner=? AND event_id=?').get(owner,id)??{revision:0,note:''}}:null},
 active(){return db.prepare('SELECT * FROM v3_rules WHERE enabled=1 ORDER BY created LIMIT 100').all().map(parse)},
 record(rule,coin,inputs,t){
  const evaluation=evaluateRule(rule.spec,inputs,t);
  db.exec('BEGIN IMMEDIATE');
  try{
   const live=db.prepare('SELECT enabled,revision FROM v3_rules WHERE id=?').get(rule.id);
   if(!live?.enabled||live.revision!==rule.revision){db.exec('COMMIT');return null}
   const old=db.prepare('SELECT hit,checked FROM v3_states WHERE rule_id=? AND coin=?').get(rule.id,coin);
   if(old&&old.checked>=t){db.exec('COMMIT');return null}
   const state=transition(old?.hit==null?null:Boolean(old.hit),evaluation.hit);
   db.prepare('INSERT INTO v3_states VALUES(?,?,?,?) ON CONFLICT(rule_id,coin) DO UPDATE SET hit=excluded.hit,checked=excluded.checked').run(rule.id,coin,evaluation.hit===null?null:Number(evaluation.hit),t);
   let event=null;
   if(state==='entered'){
    const id=randomUUID(),evidence=JSON.stringify({rule:rule.spec,coin,inputs,evaluation,state,delivery:'account_inbox',detectedAt:t});
    if(Buffer.byteLength(evidence)>2000000)throw Error('evidence_limit');
    const digest=createHash('sha256').update(evidence).digest('hex');
    db.prepare('INSERT INTO v3_events VALUES(?,?,?,?,?,?,?)').run(id,rule.id,rule.owner,coin,t,evidence,digest);event={id,digest};
    const consent=db.prepare('SELECT wallet FROM v3_external_rules WHERE rule_id=? AND owner=?').get(rule.id,rule.owner);
    if(consent)db.prepare("INSERT INTO v3_external_queue VALUES(?,?,?,?,?,?,'PENDING',NULL,?)").run(id,rule.owner,rule.id,consent.wallet,coin,t,t);
   }
   db.exec('COMMIT');return event;
  }catch(e){db.exec('ROLLBACK');throw e}
 }
 };
}
export function startV3Poll(store,{interval=60000,loadUniverse,loader,now=Date.now}={}){
 const session=createDataSession();loadUniverse??=()=>session.markets(true);loader??=(entry,rule)=>session.load(entry,rule);
 let running=false,closed=false;
 async function poll(){
  if(running||closed)return;running=true;
  try{
   const rules=store.active();if(!rules.length)return;
   const entries=await loadUniverse(),cache=new Map();
   for(const rule of rules)for(const coin of rule.coins){
    if(closed)return;
    const entry=entries.find(e=>e.market.coin===coin);if(!entry)continue;
    const key=JSON.stringify([coin,requiredPeriods(rule.spec.expression).sort(),requiredPeriods(rule.spec.expression,'BTC').sort()]);
    try{
     if(!cache.has(key))cache.set(key,loader(entry,rule.spec));
     const inputs=await cache.get(key);if(!closed)store.record(rule,coin,inputs,now());
    }catch(e){console.warn('V3 alert evaluation failed:',e.message)}
   }
  }catch(e){console.warn('V3 alert poll failed:',e.message)}finally{running=false}
 }
 const timer=setInterval(poll,interval);timer.unref();void poll();
 return {poll,close(){closed=true;clearInterval(timer)}};
}
