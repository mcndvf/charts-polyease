export const stabilityFields=Object.freeze({
 funding_rate:'fraction',funding_zscore:'zscore',oi_change_24h_pct:'percentage-points',ls_ratio:'ratio',ls_velocity:'source-native',taker_buy_pct:'percentage-points',spot_futures_basis:'percentage-points',volume_zscore_30d:'zscore',fear_greed:'index',btc_dominance_pct:'percentage-points'
});
export async function decodeStability(bundle){
 const raw=bundle?.payload_json;
 if(typeof raw!=='string'||raw.length>100000||!(/^[a-f0-9]{64}$/).test(bundle.sha256))throw Error('Invalid Stability snapshot');
 const hash=[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(raw)))].map(b=>b.toString(16).padStart(2,'0')).join('');
 if(hash!==bundle.sha256)throw Error('Stability snapshot integrity mismatch');
 const p=JSON.parse(raw);
 if(p.schema!=='charts.stability_context.v1'||!['BTC','ETH','SOL'].includes(p.asset)||!Number.isSafeInteger(p.source_generated_ms)||!Number.isSafeInteger(p.captured_at_ms)||p.source_generated_ms>p.captured_at_ms||p.available_from_ms!==p.captured_at_ms||p.timestamp_precision!=='snapshot-only'||!Array.isArray(p.rows)||p.rows.length!==Object.keys(stabilityFields).length)throw Error('Invalid Stability metadata');
 const seen=new Set();
 for(const r of p.rows){
  if(!Object.hasOwn(stabilityFields,r.field)||seen.has(r.field)||r.unit!==stabilityFields[r.field]||typeof r.source!=='string'||!['observed','unavailable'].includes(r.status)||(r.status==='observed'?!Number.isFinite(r.value):r.value!==null))throw Error('Invalid Stability field');
  seen.add(r.field);
 }
 return {hash,payload:p};
}
export function stabilityInputs(items,asset){
 return items.filter(x=>x.payload.asset===asset).map(({hash,payload:p})=>({time:p.source_generated_ms,availableAt:p.available_from_ms,hash,asset:p.asset,rows:p.rows}));
}
export function stabilityValue(ref,inputs,t){
 if(!Object.hasOwn(stabilityFields,ref.field)||!Number.isFinite(ref.maxAge)||ref.maxAge<=0||ref.maxAge>86400000)throw Error('Invalid Stability field or age');
 const snap=(inputs.stability??[]).filter(x=>x.asset===inputs.asset&&Number.isFinite(x.time)&&Number.isFinite(x.availableAt)&&x.time<=x.availableAt&&x.availableAt<=t).sort((a,b)=>a.time-b.time||a.availableAt-b.availableAt).at(-1);
 const row=snap?.rows.find(x=>x.field===ref.field);
 return {value:snap&&t-snap.time<=ref.maxAge&&row?.status==='observed'&&Number.isFinite(row.value)?row.value:null,time:snap?.time??null,availableAt:snap?.availableAt??null,source:row?.source??null,unit:stabilityFields[ref.field],snapshotHash:snap?.hash??null,timestampPrecision:'snapshot-only'};
}
