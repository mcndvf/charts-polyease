export async function decodeSnapshot(b){
 if(typeof b?.payload_json!=="string"||!(/^[a-f0-9]{64}$/).test(b.sha256))throw Error("快照格式错误");
 const hash=[...new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(b.payload_json)))].map(x=>x.toString(16).padStart(2,"0")).join("");
 if(hash!==b.sha256)throw Error("快照摘要不匹配");
 const p=JSON.parse(b.payload_json);
 if(p.schema!=="charts.wallet_pool.v1"||!Number.isSafeInteger(p.source_run_ms)||!Number.isSafeInteger(p.captured_at_ms)||p.available_from_ms!==p.captured_at_ms||p.source_run_ms>p.captured_at_ms||p.historical_availability_verified!==false||p.source_rows_mutable!==true||!Array.isArray(p.members)||!Number.isSafeInteger(p.total)||p.total<0||!p.counts||Object.values(p.counts).some(x=>!Number.isSafeInteger(x)||x<0)||Object.values(p.counts).reduce((a,b)=>a+b,0)!==p.total)throw Error("快照语义错误");
 const seen=new Set();const states=["待影子验证","正式候选"];
 for(const m of p.members){if(!(/^[a-f0-9]{64}$/).test(m.wallet_id)||seen.has(m.wallet_id)||!states.includes(m.state)||(m.score!==null&&!Number.isFinite(m.score)))throw Error("成员记录无效");seen.add(m.wallet_id)}
 for(const s of states)if(p.members.filter(m=>m.state===s).length!==(p.counts[s]||0))throw Error("成员数量不符");
 return {hash,payload:p}
}
export function selectAsOf(snapshots,t){
 if(!Number.isSafeInteger(t))throw Error("时间无效");
 const candidates=snapshots.filter(x=>x.payload.available_from_ms<=t).sort((a,b)=>b.payload.available_from_ms-a.payload.available_from_ms);
 return candidates[0]??null
}
export function compare(a,b){
 if(a.payload.available_from_ms>=b.payload.available_from_ms)throw Error("快照必须按实际读取时间先后比较");
 const prev=new Set(a.payload.members.map(m=>m.wallet_id)),next=new Set(b.payload.members.map(m=>m.wallet_id));
 return {entered:[...next].filter(x=>!prev.has(x)),exited:[...prev].filter(x=>!next.has(x)),retained:[...next].filter(x=>prev.has(x))}
}

