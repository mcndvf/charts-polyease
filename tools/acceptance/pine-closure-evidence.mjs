// Evidence grouping is triage, not a compatibility verdict. Do not edit
// the fixed contract or convert stale reference outputs into requirements.
export function classifyOracle(caseResult){
 if(caseResult.status==='matched_scalar')return 'matched_observed_channels'
 if(caseResult.status==='unscored')return 'fixture_not_comparable'
 if(caseResult.status==='error')return 'audit_execution_error'
 const name=caseResult.name,reason=caseResult.reason??''
 if(caseResult.status==='rejected'){
  if(/^(request_|ticker_|syminfo_)/.test(name)||/context|symbol grid|passthrough/.test(reason))return 'market_context_or_missing_feed'
  if(/\[signature\]|\[type\]/.test(reason))return 'language_signature_or_type_reference'
  if(/approximated|hypothesis|stub/.test(reason))return 'known_semantic_limitation'
  return 'unclassified_rejection'
 }
 if(/^(barstate_|timeframe_|time_|timestamp_|.*vwap)/.test(name))return 'clock_or_fixture_assumption'
 if(/^(cond_|udf_|udt_|tuple_|string_)/.test(name))return 'reference_state_or_scope_semantics'
 if(/^(ta_|e2e_|array_)/.test(name))return 'numeric_reference_semantics'
 return 'unclassified_difference'
}
export function summarizeOracle(cases){
 const groups={}
 for(const c of cases){const group=classifyOracle(c);(groups[group]??=[]).push({name:c.name,status:c.status,reason:c.reason??null,firstDifference:c.firstDifferences?.[0]??null})}
 return Object.fromEntries(Object.entries(groups).sort(([a],[b])=>a.localeCompare(b)).map(([k,cases])=>[k,{count:cases.length,cases}]))
}
export function compareInventory(before,after,expectedCount){
 const index=cases=>{
  if(!Array.isArray(cases)||cases.length!==expectedCount||new Set(cases.map(c=>c.name)).size!==expectedCount)throw Error('Invalid fixed case inventory')
  return new Map(cases.map(c=>[c.name,c]))
 }
 const old=index(before),fresh=index(after)
 for(const name of old.keys())if(!fresh.has(name))throw Error('Changed fixed case identity: '+name)
 const changed=[],regressed=[]
 for(const [name,c] of fresh){
  const prev=old.get(name)
  if(c.status!==prev.status||c.matched!==prev.matched||c.compared!==prev.compared)changed.push({name,before:prev.status,after:c.status,beforeMatched:prev.matched,afterMatched:c.matched,compared:c.compared})
  // Never hide a reduction in comparable or matched points behind a
  // stable aggregate. A new failure among previously matched cases blocks.
  if(prev.status==='matched_scalar'&&c.status!=='matched_scalar'||c.matched<prev.matched||c.compared<prev.compared)regressed.push(name)
 }
 return {changed,regressed}
}
export function evaluateClosure(contract,criteria,localRegressionPassed){
 const ids=contract.scope.map(x=>x.id)
 if(new Set(ids).size!==ids.length||Object.keys(criteria).some(k=>!ids.includes(k)))throw Error('Unexpected closure criterion')
 const waived=new Set(contract.scope.filter(c=>c.id==='external-parity'&&c.blocking===false&&typeof c.authorization==='string'&&c.authorization.trim()).map(c=>c.id))
 if(contract.scope.some(c=>c.blocking===false&&!waived.has(c.id)))throw Error('Unapproved nonblocking criterion')
 const items=ids.map(id=>{
  const c=criteria[id],blocking=!waived.has(id)
  if(!c||!['PASS','PARTIAL','BLOCKED','NOT_VERIFIED'].includes(c.status)||!Array.isArray(c.evidence)||!c.evidence.length||c.status==='PASS'&&(!c.evidence.every(x=>typeof x==='string'&&x.trim())||c.remaining?.length))return {id,blocking,status:'NOT_VERIFIED',evidence:['No complete criterion evidence']}
  return {id,...c,blocking}
 })
 return {items,closure:localRegressionPassed&&items.every(x=>!x.blocking||x.status==='PASS')?'PASS':'PARTIAL_OR_BLOCKED'}
}

// Historical production evidence is accepted only for the explicitly authorized
// one-shot closure, not as proof that the local verifier sent a message.
export function productionNotificationCriterion(r){
 const valid=r?.contract===2&&r.authorization?.includes('real production server rule trigger followed by SENT')&&r.status==='SENT'&&r.eventCount===1&&r.queueCount===1&&r.ruleEnabled===0&&typeof r.eventId==='string'&&/^[0-9a-f-]{36}$/.test(r.eventId)&&r.eventId===r.queueId&&/^[0-9a-f-]{36}$/.test(r.ruleId??'')&&/^[0-9a-f]{64}$/.test(r.evidenceSha256??'')&&Number.isSafeInteger(r.eventAt)&&Number.isSafeInteger(r.sentAt)&&r.sentAt>=r.eventAt&&Number.isSafeInteger(r.barTimestamp)&&r.eventAt>=r.barTimestamp+60000&&r.confirmedClose>1&&r.trigger==='first-match'&&r.marketSource==='Hyperliquid candleSnapshot'
 return valid?{status:'PASS',evidence:[`Historical production event ${r.eventId}, matching queue SENT, one event and one send, disabled rule; evidence digest ${r.evidenceSha256}`],remaining:[]}:{status:'PARTIAL',evidence:['No valid recorded production one-shot closure evidence'],remaining:['Production rule delivery evidence']}
}
