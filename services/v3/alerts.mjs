import {isFinancial} from '../../public/financial-symbols.mjs';
import {financialOperands,createFinancialReferenceReader} from '../../public/v3/financial-reference.mjs';
import {isSpotMarket} from '../../public/market.mjs';
import {attachChartsTelegram} from './telegram.mjs'
import {telegramRuleMessage} from './telegram-message.mjs'
import {randomUUID,createHash} from 'node:crypto';
import {stabilityFields} from '../../public/v3/stability.mjs';
import {requiresPerpetual,candleOnly,evaluateRule,transition,periods,drawingOperand,validateExpression} from '../../public/v3/rules.mjs';
import {indicatorParams,indicatorFields} from '../../public/indicators.mjs';
import {requiredPeriods} from '../../public/v3/market-data.mjs';
import {defaultPolicy,normalizePolicy,triggerDecision} from './trigger-policy.mjs';
import {freezeChartView} from '../../public/v3/frozen-view.mjs';
import {recoverClosedWindows,freezeRecoveryInputs,fullyKnown} from './recovery.mjs';
import {createDataSession} from '../../public/v3/data-session.mjs';
import {isPineAlert,validatePineAlert} from '../../public/v3/pine-alert-expression.mjs';
import {evaluatePrivatePineAlert} from './pine-alert.mjs';
export function validateRule(rule,{localContext=false,allowProvisional=false,allowPine=false}={}){
 if(rule?.evaluationMode!=='confirmed'&&!(allowProvisional&&rule?.evaluationMode==='provisional'))throw Error('confirmed_only');
 if(isPineAlert(rule.expression)){if(!allowPine||rule.evaluationMode!=='confirmed')throw Error('private_pine_alert_unavailable');validatePineAlert(rule.expression);return rule;}
 validateExpression(rule.expression,{localContext});
 if(rule.evaluationMode==='provisional'){
  const allowed=n=>n.op!=='consecutive'&&(!n.children||n.children.every(allowed))
  if(!candleOnly(rule)||!allowed(rule.expression))throw Error('provisional_requires_candle_rule')
 }
 function check(n){if(n.children)n.children.forEach(check);else for(const x of [n.left,n.right,...(n.op==='between'?[n.upper]:[])]){
  if(x.kind==='stability'&&!Object.hasOwn(stabilityFields,x.field))throw Error('private_context_not_supported');
  if(['funding','openInterest','basis'].includes(x.kind)&&x.maxAge<1000)throw Error('invalid_context_age');
 }}
 check(rule.expression);return rule;
}
function validateFinancialSubject(coins,rule){
 if(!coins.some(isFinancial))return;
 const leaf=n=>n?.children?['and','or','not','timeWindow'].includes(n.op)&&n.children.every(leaf):['gt','gte','lt','lte','between'].includes(n?.op)&&[n.left,n.right,...(n.op==='between'?[n.upper]:[])].every(x=>x?.kind==='constant'||x?.kind==='financial'&&x.series===coins[0]);
 if(coins.length!==1||!isFinancial(coins[0])||rule.evaluationMode!=='confirmed'||!leaf(rule.expression)||!financialOperands(rule.expression).includes(coins[0]))throw Error('financial_subject_requires_own_observation_rule');
}
export function attachV3Alerts(db,{allowProvisional=false,allowPine=false}={}){
 db.exec(`
 CREATE TABLE IF NOT EXISTS v3_rules(id TEXT PRIMARY KEY,owner INTEGER NOT NULL REFERENCES accounts(id),revision INTEGER NOT NULL,spec TEXT NOT NULL,coins TEXT NOT NULL,enabled INTEGER NOT NULL,created INTEGER NOT NULL) STRICT;
 CREATE TABLE IF NOT EXISTS v3_states(rule_id TEXT NOT NULL,coin TEXT NOT NULL,hit INTEGER,checked INTEGER NOT NULL,PRIMARY KEY(rule_id,coin)) STRICT;
 CREATE TABLE IF NOT EXISTS v3_events(id TEXT PRIMARY KEY,rule_id TEXT NOT NULL,owner INTEGER NOT NULL,coin TEXT NOT NULL,created INTEGER NOT NULL,evidence TEXT NOT NULL,digest TEXT NOT NULL) STRICT;
 CREATE TABLE IF NOT EXISTS v3_notes(owner INTEGER NOT NULL,event_id TEXT NOT NULL,revision INTEGER NOT NULL,note TEXT NOT NULL,updated INTEGER NOT NULL,PRIMARY KEY(owner,event_id)) STRICT;
 CREATE TABLE IF NOT EXISTS v3_rule_versions(rule_id TEXT NOT NULL,revision INTEGER NOT NULL,spec TEXT NOT NULL,coins TEXT NOT NULL,PRIMARY KEY(rule_id,revision)) STRICT;
 CREATE TABLE IF NOT EXISTS v3_lists(id TEXT PRIMARY KEY,owner INTEGER NOT NULL REFERENCES accounts(id),name TEXT NOT NULL,revision INTEGER NOT NULL,spec TEXT NOT NULL,universe TEXT NOT NULL,updated INTEGER NOT NULL) STRICT;
 CREATE TABLE IF NOT EXISTS v3_external_rules(rule_id TEXT PRIMARY KEY,owner INTEGER NOT NULL,wallet TEXT NOT NULL) STRICT;
 CREATE TABLE IF NOT EXISTS v3_external_queue(event_id TEXT PRIMARY KEY,owner INTEGER NOT NULL,rule_id TEXT NOT NULL,wallet TEXT NOT NULL,coin TEXT NOT NULL,created INTEGER NOT NULL,status TEXT NOT NULL,receipt TEXT,updated INTEGER NOT NULL) STRICT;
 CREATE TABLE IF NOT EXISTS v3_monitor_control(rule_id TEXT PRIMARY KEY,generation INTEGER NOT NULL,policy TEXT NOT NULL) STRICT;
 CREATE TABLE IF NOT EXISTS v3_monitor_delivery(rule_id TEXT NOT NULL,coin TEXT NOT NULL,fired INTEGER NOT NULL,last_event INTEGER NOT NULL,last_bar INTEGER,PRIMARY KEY(rule_id,coin)) STRICT;
 CREATE TABLE IF NOT EXISTS v3_monitor_health(rule_id TEXT NOT NULL,coin TEXT NOT NULL,checked INTEGER NOT NULL,state TEXT NOT NULL,reason TEXT NOT NULL,PRIMARY KEY(rule_id,coin)) STRICT;
 CREATE TABLE IF NOT EXISTS v3_monitor_checkpoint(rule_id TEXT NOT NULL,coin TEXT NOT NULL,hit INTEGER NOT NULL,checked INTEGER NOT NULL,PRIMARY KEY(rule_id,coin)) STRICT;
 CREATE INDEX IF NOT EXISTS v3_rules_owner_created ON v3_rules(owner,created DESC);
 CREATE INDEX IF NOT EXISTS v3_events_owner ON v3_events(owner,created);
 `);
 const telegram=attachChartsTelegram(db);
 const control=id=>{const row=db.prepare('SELECT generation,policy FROM v3_monitor_control WHERE rule_id=?').get(id);return row?{generation:row.generation,policy:JSON.parse(row.policy)}:{generation:0,policy:{...defaultPolicy}}};
 const parse=r=>({...r,spec:JSON.parse(r.spec),coins:JSON.parse(r.coins),...control(r.id)});
 const bump=(id,p)=>db.prepare('INSERT INTO v3_monitor_control VALUES(?,1,?) ON CONFLICT(rule_id) DO UPDATE SET generation=generation+1,policy=excluded.policy').run(id,JSON.stringify(p));
 const health=(id,coin,t,state,reason)=>db.prepare('INSERT INTO v3_monitor_health VALUES(?,?,?,?,?) ON CONFLICT(rule_id,coin) DO UPDATE SET checked=excluded.checked,state=excluded.state,reason=excluded.reason').run(id,coin,t,state,reason);

 return {
 telegram,
 saveList(owner,body,now=Date.now()){
  const {id,revision,name,expression,universe}=body??{};
  if(typeof name!=='string'||!name.trim()||Buffer.byteLength(name)>240||!Number.isSafeInteger(revision)||revision<0||!universe||!['native-all','spot-all','perp-all','market-all','explicit'].includes(universe.mode))throw Error('invalid_list');
  if(universe.mode==='explicit'&&(!Array.isArray(universe.coins)||!universe.coins.length||universe.coins.length>16||new Set(universe.coins).size!==universe.coins.length||universe.coins.some(c=>typeof c!=='string'||!(isSpotMarket(c)||/^[A-Za-z0-9._:-]{1,30}$/.test(c)))))throw Error('invalid_coins');
  validateRule({evaluationMode:'confirmed',expression},{localContext:true});
  const scope=universe.mode==='explicit'?{mode:'explicit',coins:universe.coins}:{mode:universe.mode};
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
  validateRule(body?.rule,{allowProvisional,allowPine});const policy=normalizePolicy(body.policy,body.rule);
  const coins=body.coins;
  if(!Array.isArray(coins)||!coins.length||coins.length>4||new Set(coins).size!==coins.length||coins.some(c=>typeof c!=='string'||!(isSpotMarket(c)||/^[A-Za-z0-9._:-]{1,30}$/.test(c))))throw Error('invalid_coins');
  validateFinancialSubject(coins,body.rule);
  if(coins.some(isSpotMarket)&&requiresPerpetual(body.rule.expression))throw Error('derivatives_not_applicable_to_spot');
  if(db.prepare('SELECT count(*) n FROM v3_rules WHERE owner=?').get(owner).n>=20)throw Error('rule_limit');
  const view=freezeChartView(body.rule.view,coins);
  const id=randomUUID(),spec={id,revision:1,evaluationMode:body.rule.evaluationMode,expression:body.rule.expression,...(view?{view}:{})};
  db.prepare('INSERT INTO v3_rules VALUES(?,?,1,?,?,0,?)').run(id,owner,JSON.stringify(spec),JSON.stringify(coins),now);
  db.prepare('INSERT INTO v3_rule_versions VALUES(?,?,?,?)').run(id,1,JSON.stringify(spec),JSON.stringify(coins));
  bump(id,policy);return {id,spec,coins,enabled:0,policy};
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
 pendingExternal(limit=25){return db.prepare("SELECT q.event_id AS id,q.wallet,q.coin,q.created,q.owner,e.evidence FROM v3_external_queue q LEFT JOIN v3_events e ON e.id=q.event_id AND e.owner=q.owner WHERE q.status='PENDING' ORDER BY q.created LIMIT ?").all(Math.max(1,Math.min(25,limit))).map(({owner,evidence,...event})=>{const locale=telegram.locale(owner);return {...event,locale,...(evidence?{message:telegramRuleMessage(JSON.parse(evidence),locale,event.id,event.coin)}:{})}})},
 ackExternal(id,status,receipt,now=Date.now()){
  if(!['ACCEPTED','UNLINKED','DECLINED','EXPIRED'].includes(status)||typeof id!=='string'||(status==='ACCEPTED'?!/^[0-9a-f-]{36}$/.test(receipt??''):receipt!==null))throw Error('invalid_receipt');
  return db.prepare("UPDATE v3_external_queue SET status=?,receipt=?,updated=? WHERE event_id=? AND status='PENDING'").run(status,receipt,now,id).changes===1;
 },
 revise(owner,id,revision,expression,policyInput,viewInput){
  if(!Number.isSafeInteger(revision)||revision<1)throw Error('invalid_revision');
  db.exec('BEGIN IMMEDIATE');
  try{
   const current=db.prepare('SELECT * FROM v3_rules WHERE owner=? AND id=?').get(owner,id);
   if(!current||current.revision!==revision){db.exec('COMMIT');return null}
   const mode=JSON.parse(current.spec).evaluationMode;
   if(JSON.parse(current.coins).some(isSpotMarket)&&requiresPerpetual(expression))throw Error('derivatives_not_applicable_to_spot');
   validateRule({evaluationMode:mode,expression},{allowProvisional,allowPine});
   validateFinancialSubject(JSON.parse(current.coins),{evaluationMode:mode,expression});
   const view=freezeChartView(viewInput===undefined?JSON.parse(current.spec).view:viewInput,JSON.parse(current.coins));
   const next={id,revision:revision+1,evaluationMode:mode,expression,...(view?{view}:{})};
   const policy=normalizePolicy(policyInput??control(id).policy,next);
   db.prepare('INSERT OR IGNORE INTO v3_rule_versions VALUES(?,?,?,?)').run(id,revision,current.spec,current.coins);
   db.prepare('INSERT INTO v3_rule_versions VALUES(?,?,?,?)').run(id,next.revision,JSON.stringify(next),current.coins);
   db.prepare('UPDATE v3_rules SET revision=?,spec=?,enabled=0 WHERE id=?').run(next.revision,JSON.stringify(next),id);
   db.prepare('DELETE FROM v3_states WHERE rule_id=?').run(id);db.prepare('DELETE FROM v3_monitor_checkpoint WHERE rule_id=?').run(id);
   db.prepare('DELETE FROM v3_monitor_delivery WHERE rule_id=?').run(id);
   db.prepare('DELETE FROM v3_monitor_health WHERE rule_id=?').run(id);bump(id,policy);
   db.prepare('DELETE FROM v3_external_rules WHERE rule_id=?').run(id);telegram.cancelRule(id,true);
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
 setEnabled(owner,id,enabled,now=Date.now()){if(typeof enabled!=='boolean')throw Error('invalid_enabled');if(enabled&&db.prepare('SELECT count(*) n FROM v3_rules WHERE enabled=1 AND id<>?').get(id).n>=100)throw Error('active_rule_capacity');const current=db.prepare('SELECT id FROM v3_rules WHERE owner=? AND id=?').get(owner,id);
  if(!current)return false;
  const spec=JSON.parse(db.prepare('SELECT spec FROM v3_rules WHERE id=?').get(id).spec);
  if(enabled&&!allowProvisional&&spec.evaluationMode==='provisional')throw Error('confirmed_only');
  if(enabled&&!allowPine&&isPineAlert(spec.expression))throw Error('private_pine_alert_unavailable');
  const policy=control(id).policy;
  if(enabled&&policy.expiresAt!==null&&now>=policy.expiresAt)throw Error('rule_expired');
  const result=db.prepare('UPDATE v3_rules SET enabled=? WHERE owner=? AND id=? AND enabled<>?').run(Number(enabled),owner,id,Number(enabled)).changes===1;
  if(result){bump(id,policy);db.prepare('DELETE FROM v3_monitor_health WHERE rule_id=?').run(id);db.prepare('DELETE FROM v3_states WHERE rule_id=?').run(id);db.prepare('DELETE FROM v3_monitor_checkpoint WHERE rule_id=?').run(id);if(!enabled)telegram.cancelRule(id);if(!enabled)db.prepare("UPDATE v3_external_queue SET status='CANCELED' WHERE rule_id=? AND status='PENDING'").run(id)}return result},
 list(owner){
  const rows=db.prepare('SELECT r.*, c.generation AS monitor_generation,c.policy AS monitor_policy, (EXISTS(SELECT 1 FROM v3_external_rules x WHERE x.rule_id=r.id AND x.owner=r.owner) OR EXISTS(SELECT 1 FROM charts_tg_rules x WHERE x.rule_id=r.id AND x.owner=r.owner)) AS external_enabled FROM v3_rules r LEFT JOIN v3_monitor_control c ON c.rule_id=r.id WHERE r.owner=? ORDER BY r.created DESC').all(owner);
  const healthByRule=new Map();
  for(const {rule_id,...item} of db.prepare('SELECT h.rule_id,h.coin,h.checked,h.state,h.reason FROM v3_monitor_health h JOIN v3_rules r ON r.id=h.rule_id WHERE r.owner=? ORDER BY h.rule_id,h.coin').all(owner)){if(!healthByRule.has(rule_id))healthByRule.set(rule_id,[]);healthByRule.get(rule_id).push(item)}
  const rules=rows.map(({monitor_generation,monitor_policy,...r})=>({...r,spec:JSON.parse(r.spec),coins:JSON.parse(r.coins),generation:monitor_generation??0,policy:monitor_policy==null?{...defaultPolicy}:JSON.parse(monitor_policy),health:healthByRule.get(r.id)??[]}));
  return {rules,events:db.prepare("SELECT e.id,e.rule_id,e.coin,e.created,e.digest,coalesce(tg.status,q.status) AS external_status,json_extract(e.evidence,'$.recovery.kind') AS recovery_kind,json_extract(e.evidence,'$.evaluation.time') AS market_time FROM v3_events e LEFT JOIN v3_external_queue q ON q.event_id=e.id LEFT JOIN charts_tg_queue tg ON tg.id=e.id WHERE e.owner=? ORDER BY e.created DESC LIMIT 100").all(owner)};
 },
 event(owner,id){const r=db.prepare('SELECT * FROM v3_events WHERE owner=? AND id=?').get(owner,id);return r?{...r,evidence:JSON.parse(r.evidence),note:db.prepare('SELECT revision,note,updated FROM v3_notes WHERE owner=? AND event_id=?').get(owner,id)??{revision:0,note:''}}:null},
 active(now=Date.now()){
  const rows=db.prepare('SELECT * FROM v3_rules WHERE enabled=1 ORDER BY created LIMIT 100').all().map(parse);
  for(const r of rows)if(r.policy.expiresAt!==null&&now>=r.policy.expiresAt){
   db.prepare('UPDATE v3_rules SET enabled=0 WHERE id=?').run(r.id);bump(r.id,r.policy);
   db.prepare("UPDATE v3_external_queue SET status='EXPIRED' WHERE rule_id=? AND status='PENDING'").run(r.id);telegram.cancelRule(r.id);
   for(const coin of r.coins)health(r.id,coin,now,'expired','expired');
  }
  return rows.filter(r=>(allowPine||!isPineAlert(r.spec.expression))&&(allowProvisional||r.spec.evaluationMode==='confirmed')&&(r.policy.expiresAt===null||now<r.policy.expiresAt));
 },
 record(rule,coin,inputs,t,{unavailable=null,pineEvaluation=null}={}){
  if(!Number.isSafeInteger(t))throw Error('invalid_evaluation_time');
  db.exec('BEGIN IMMEDIATE');
  try{
   const live=db.prepare('SELECT * FROM v3_rules WHERE id=?').get(rule.id),current=control(rule.id);
   if(!live?.enabled||live.revision!==rule.revision||current.generation!==(rule.generation??0)||live.owner!==rule.owner||!JSON.parse(live.coins).includes(coin)||current.policy.expiresAt!==null&&t>=current.policy.expiresAt){db.exec('COMMIT');return null}
   const spec=JSON.parse(live.spec);
   const pine=isPineAlert(spec.expression);
   if(pine&&(!allowPine||!pineEvaluation||pineEvaluation.ruleId!==spec.id||pineEvaluation.revision!==spec.revision||(spec.expression.engine==='resin'&&pineEvaluation.engineVersion!=='private-resin-pine-alert.v1')||pineEvaluation.evidence?.sourceSha256!==createHash('sha256').update(spec.expression.source).digest('hex')||pineEvaluation.evidence?.barEnd!==Math.floor(t/periods[spec.expression.period])*periods[spec.expression.period]))unavailable??='pine_evaluation_unavailable';
   const evaluation=unavailable?{ruleId:spec.id,revision:spec.revision,time:t,hit:null,evidence:{error:unavailable}}:pine?{...pineEvaluation,time:t}:evaluateRule(spec,inputs,t);
   const old=db.prepare('SELECT hit,checked FROM v3_states WHERE rule_id=? AND coin=?').get(rule.id,coin);
   if(old&&old.checked>=t){db.exec('COMMIT');return null}
   const checkpoint=db.prepare('SELECT hit,checked FROM v3_monitor_checkpoint WHERE rule_id=? AND coin=?').get(rule.id,coin);
   const recovery=!pine&&spec.evaluationMode==='confirmed'&&!unavailable&&evaluation.hit!==null&&['edge','once-per-bar'].includes(current.policy.mode)?recoverClosedWindows(spec,inputs,checkpoint,t):{reason:'not_attempted',windows:[]};
   let last=db.prepare('SELECT * FROM v3_monitor_delivery WHERE rule_id=? AND coin=?').get(rule.id,coin),event=null;
   function persist(e,state,decision,evidenceInputs,late=false){
    const id=randomUUID(),evidence=JSON.stringify({rule:spec,coin,inputs:evidenceInputs,evaluation:e,state,trigger:{policy:current.policy,reason:decision.reason,barTime:decision.barTime??null},delivery:'account_inbox',detectedAt:t,...(late?{recovery:{kind:'late-reconstructed',marketTime:e.time,detectedAt:t,notice:'Reconstructed using candles acquired by detection time, not an originally observed signal; inbox only'}}:{})});
    if(Buffer.byteLength(evidence)>2000000)throw Error('evidence_limit');
    const digest=createHash('sha256').update(evidence).digest('hex');
    db.prepare('INSERT INTO v3_events VALUES(?,?,?,?,?,?,?)').run(id,rule.id,rule.owner,coin,t,evidence,digest);event={id,digest};
    db.prepare('INSERT INTO v3_monitor_delivery VALUES(?,?,1,?,?) ON CONFLICT(rule_id,coin) DO UPDATE SET fired=fired+1,last_event=excluded.last_event,last_bar=excluded.last_bar').run(rule.id,coin,t,decision.barTime??null);
    last=db.prepare('SELECT * FROM v3_monitor_delivery WHERE rule_id=? AND coin=?').get(rule.id,coin);
    const consent=db.prepare('SELECT wallet FROM v3_external_rules WHERE rule_id=? AND owner=?').get(rule.id,rule.owner);
    if(!late)telegram.enqueueRule(id,rule.owner,rule.id,coin,t);
    if(consent&&!late)db.prepare("INSERT INTO v3_external_queue VALUES(?,?,?,?,?,?,'PENDING',NULL,?)").run(id,rule.owner,rule.id,consent.wallet,coin,t,t);
   }
   let recovered=0;
   for(const w of recovery.windows){
    const e=w.evaluation,p=current.policy;
    if(p.cooldownMs&&last?.last_event!=null&&t-last.last_event<p.cooldownMs)continue;
    const barTime=p.mode==='once-per-bar'?Math.floor(e.time/periods[p.period])*periods[p.period]:undefined;
    const fire=e.hit===true&&(p.mode==='edge'?w.state==='entered':(last?.last_bar==null||barTime>last.last_bar));
    if(fire){persist(e,w.state,{reason:'late-'+p.mode,barTime},freezeRecoveryInputs(inputs,e.time,t),true);recovered++}
   }
   const state=transition(recovery.windows.length?recovery.previous:recovery.missed>0||old?.hit==null?null:Boolean(old.hit),evaluation.hit);
   db.prepare('INSERT INTO v3_states VALUES(?,?,?,?) ON CONFLICT(rule_id,coin) DO UPDATE SET hit=excluded.hit,checked=excluded.checked').run(rule.id,coin,evaluation.hit===null?null:Number(evaluation.hit),t);
   if(!pine&&evaluation.hit!==null&&fullyKnown(evaluation.evidence))db.prepare('INSERT INTO v3_monitor_checkpoint VALUES(?,?,?,?) ON CONFLICT(rule_id,coin) DO UPDATE SET hit=excluded.hit,checked=excluded.checked').run(rule.id,coin,Number(evaluation.hit),t);
   else if(evaluation.hit!==null)db.prepare('DELETE FROM v3_monitor_checkpoint WHERE rule_id=? AND coin=?').run(rule.id,coin);
   const decision=triggerDecision(current.policy,{evaluation,state,inputs,last,t});
   health(rule.id,coin,t,evaluation.hit===null?'degraded':state,unavailable??(recovery.windows.length?'late_reconstructed:'+recovered:recovery.missed>0?'recovery_skipped:'+recovery.reason:decision.reason));
   if(decision.fire)persist(evaluation,state,decision,inputs);
   db.exec('COMMIT');return event;
  }catch(e){db.exec('ROLLBACK');throw e}
 }
 };
}
export function startV3Poll(store,{interval=60000,loadUniverse,loader,now=Date.now,marketFetcher=null,allowPine=false,financialReader=createFinancialReferenceReader({url:'http://127.0.0.1:8797/gateway/financial/catalog',now})}={}){
 if(allowPine&&(!loadUniverse||!loader||marketFetcher))throw Error('Private Pine alerts require an explicit local source');
 if((loadUniverse&&!loader)||(!loadUniverse&&loader))throw Error('Provide both local data-source functions; no implicit network fallback');
 if(!loadUniverse){const session=createDataSession(marketFetcher?{fetcher:marketFetcher,sharedGateway:true,financialReader}:{includeSpot:true,includeHIP3:true,financialReader});loadUniverse=()=>session.markets(true);loader=(entry,rule)=>session.load(entry,rule)}
 let running=false,closed=false;
 async function poll(){
  if(running||closed)return;running=true;
  try{
   const rules=store.active(now());if(!rules.length)return;
   let entries=[],universeUnavailable=false;
   if(rules.some(r=>r.coins.some(c=>!isFinancial(c))))try{entries=await loadUniverse()}catch{universeUnavailable=true}

   const cache=new Map(),byCoin=new Map();for(const entry of entries)if(!byCoin.has(entry.market.coin))byCoin.set(entry.market.coin,entry);
   for(const rule of rules)for(const coin of rule.coins){
    if(closed)return;
    const direct=isFinancial(coin),entry=byCoin.get(coin);if(!direct&&!entry){store.record(rule,coin,{},now(),{unavailable:universeUnavailable?'universe_unavailable':'market_unavailable'});continue;}
    const pine=isPineAlert(rule.spec.expression);
    const key=JSON.stringify([coin,requiredPeriods(rule.spec.expression).sort(),requiredPeriods(rule.spec.expression,'BTC').sort(),rule.spec.evaluationMode,financialOperands(rule.spec.expression),pine?['pine',rule.spec.expression.lookback]:candleOnly(rule.spec)]);
    try{
     if(!cache.has(key))cache.set(key,(async()=>{
      if(direct)return {financial:await financialReader(rule.spec.expression),bars:{},coverage:{},errors:[]};
      const loaded=await loader(entry,rule.spec);
      const ids=financialOperands(rule.spec.expression);
      if(ids.length&&!loaded.financial)return {...loaded,financial:await financialReader(rule.spec.expression)};
      return loaded;
     })());
     const inputs=await cache.get(key);
     if(pine&&!allowPine)throw Error('private_pine_alert_unavailable');
     const pineEvaluation=pine?await evaluatePrivatePineAlert(rule.spec,inputs,now()):null;
     if(!closed)store.record(rule,coin,inputs,now(),{pineEvaluation});
    }catch(e){if(!closed)store.record(rule,coin,{},now(),{unavailable:'evaluation_unavailable'});console.warn('V3 alert evaluation failed:',e.message)}
   }
  }catch(e){console.warn('V3 alert poll failed:',e.message)}finally{running=false}
 }
 const timer=setInterval(poll,interval);timer.unref();void poll();
 return {poll,close(){closed=true;clearInterval(timer)}};
}
