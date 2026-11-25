export async function decode(b){
 if(typeof b?.payload_json!=='string'||b.payload_json.length>8e6||!(/^[a-f0-9]{64}$/).test(b.sha256))throw Error('Invalid bundle');
 const hash=[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(b.payload_json)))].map(x=>x.toString(16).padStart(2,'0')).join('');
 if(hash!==b.sha256)throw Error('Integrity mismatch');
 const p=JSON.parse(b.payload_json);
 if(p.schema!=='charts.wallet_positions.v1'||!Number.isSafeInteger(p.captured_at_ms)||!Number.isSafeInteger(p.source_run_ms)||p.source_run_ms>p.captured_at_ms||p.available_from_ms!==p.captured_at_ms||p.historical_availability_verified!==false||!Array.isArray(p.members)||p.members.length>10000)throw Error('Invalid metadata');
 const ids=new Set();
 for(const m of p.members){if(!/^[a-f0-9]{64}$/.test(m.wallet_id)||ids.has(m.wallet_id)||!['待影子验证','正式候选'].includes(m.state)||!['observed_nonempty','empty_unverified','unknown'].includes(m.status)||!Array.isArray(m.positions)||m.positions.length>1000||(m.status==='observed_nonempty'?!m.positions.length:m.positions.length!==0)||(m.scan_ms!==null&&(!Number.isSafeInteger(m.scan_ms)||m.scan_ms>p.captured_at_ms))||(m.status==='observed_nonempty'&&m.scan_ms===null))throw Error('Invalid member');ids.add(m.wallet_id);const coins=new Set();for(const r of m.positions){if(typeof r.coin!=='string'||!r.coin||coins.has(r.coin)||!Number.isFinite(r.signed_size)||!r.signed_size)throw Error('Invalid position');coins.add(r.coin)}}
 return {hash,payload:p};
}
export function asOf(items,t){if(!Number.isSafeInteger(t))throw Error('Invalid time');return items.filter(x=>x.payload.available_from_ms<=t).sort((a,b)=>b.payload.available_from_ms-a.payload.available_from_ms)[0]??null}
export function compare(a,b){if(a.payload.available_from_ms>=b.payload.available_from_ms)throw Error('Invalid ordering');const old=new Map(a.payload.members.map(x=>[x.wallet_id,x])),out=[];for(const m of b.payload.members){const prev=old.get(m.wallet_id);if(prev?.status!=='observed_nonempty'||m.status!=='observed_nonempty'||m.scan_ms<=prev.scan_ms)continue;const before=new Map(prev.positions.map(x=>[x.coin,x.signed_size]));for(const r of m.positions)if(before.has(r.coin))out.push({wallet_id:m.wallet_id,coin:r.coin,before:before.get(r.coin),after:r.signed_size,delta:r.signed_size-before.get(r.coin)})}return out}

