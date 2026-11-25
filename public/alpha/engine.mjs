const hex=/^[a-f0-9]{64}$/;
export async function importAlpha(raw){
 if(typeof raw!=='string'||new TextEncoder().encode(raw).length>8e6)throw Error('文件过大');
 const wrapper=JSON.parse(raw);
 if(typeof wrapper?.payload_json!=='string'||!hex.test(wrapper.sha256))throw Error('无效冻结文件');
 const digest=[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(wrapper.payload_json)))].map(b=>b.toString(16).padStart(2,'0')).join('');
 if(digest!==wrapper.sha256)throw Error('摘要不一致');
 const p=JSON.parse(wrapper.payload_json),capture=Date.parse(p.captured_at);
 if(p.schema!=='charts.alpha.observations.v1'||p.score_field!=='true_alpha_score'||p.historical_availability_verified!==false||p.model_version!==null||!Number.isFinite(capture)||!hex.test(p.source_sha256)||!Array.isArray(p.rows)||p.rows.length>5000)throw Error('无效 Alpha 快照');
 for(const k of ['invalid_records','missing_score_records','trailing_bytes_excluded'])if(!Number.isSafeInteger(p[k])||p[k]<0)throw Error('无效覆盖记录');
 const ids=new Set();
 for(const r of p.rows){
  if(Object.keys(r).sort().join(',')!=='chain,exit_trap_flag,id,observed_at,trap_flag,true_alpha_score'||!hex.test(r.id)||ids.has(r.id)||!Number.isFinite(Date.parse(r.observed_at))||Date.parse(r.observed_at)>capture||!(/^[A-Za-z0-9_-]{1,32}$/).test(r.chain)||!Number.isFinite(r.true_alpha_score)||r.true_alpha_score<0||r.true_alpha_score>100||[r.trap_flag,r.exit_trap_flag].some(v=>v!==null&&typeof v!=='boolean'))throw Error('无效 Alpha 观察记录');
  ids.add(r.id);
 }
 return {p,sha256:digest};
}
export function alphaResearch(bundle,{asOfMs,minScore=0,chain='all'}){
 const p=bundle?.p;
 if(!p||!Number.isSafeInteger(asOfMs)||asOfMs<Date.parse(p.captured_at))throw Error('研究截止时间早于实际冻结时间');
 if(!Number.isFinite(minScore)||minScore<0||minScore>100||(chain!=='all'&&!p.rows.some(r=>r.chain===chain)))throw Error('无效筛选条件');
 const matches=p.rows.filter(r=>(chain==='all'||r.chain===chain)&&r.true_alpha_score>=minScore).sort((a,b)=>b.true_alpha_score-a.true_alpha_score||Date.parse(b.observed_at)-Date.parse(a.observed_at)||a.id.localeCompare(b.id));
 return {matches,total:p.rows.length,matched:matches.length,mean:matches.length?matches.reduce((a,r)=>a+r.true_alpha_score,0)/matches.length:null,trap:matches.filter(r=>r.trap_flag===true).length,missingTrap:matches.filter(r=>r.trap_flag===null).length,exitTrap:matches.filter(r=>r.exit_trap_flag===true).length,missingExitTrap:matches.filter(r=>r.exit_trap_flag===null).length,invalid:p.invalid_records,missingScore:p.missing_score_records,availableFromMs:Date.parse(p.captured_at),sourceSha256:bundle.sha256,returnInference:'insufficient_data',externalModelVersion:'unknown'};
}
