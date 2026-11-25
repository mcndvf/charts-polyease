const assets=['BTC','ETH','SOL'];
export async function decode(b){
 if(typeof b?.payload_json!=='string'||b.payload_json.length>100000||!(/^[a-f0-9]{64}$/).test(b.sha256))throw Error('无效快照');
 const hash=[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(b.payload_json)))].map(x=>x.toString(16).padStart(2,'0')).join('');
 if(hash!==b.sha256)throw Error('摘要不匹配');
 const p=JSON.parse(b.payload_json);
 if(p.schema!=='charts.chain_observation.v1'||!assets.includes(p.asset)||!Number.isSafeInteger(p.captured_at_ms)||!Number.isSafeInteger(p.source_generated_ms)||p.source_generated_ms>p.captured_at_ms||p.available_from_ms!==p.captured_at_ms||p.historical_availability_verified!==false||!Array.isArray(p.rows)||p.rows.length>100)throw Error('无效元数据');
 const seen=new Set();
 for(const r of p.rows){const key=r.component+'|'+r.field;if(!['component','field','provider','source_status'].every(k=>typeof r[k]==='string')||seen.has(key)||!['observed','unavailable'].includes(r.status)||(r.status==='observed'?(!Number.isFinite(r.value)||!Number.isSafeInteger(r.source_as_of_ms)||r.source_as_of_ms>p.captured_at_ms):r.value!==null))throw Error('无效观测');seen.add(key)}
 return {hash,payload:p};
}
export function asOf(items,asset,t){return items.filter(x=>x.payload.asset===asset&&x.payload.available_from_ms<=t).sort((a,b)=>b.payload.available_from_ms-a.payload.available_from_ms)[0]??null}

