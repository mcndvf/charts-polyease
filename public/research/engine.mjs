export const FIELDS=["weighted_score","stability_confidence","directional_edge_score","crowding_score","execution_suitability"];
export const ASSETS=["BTC","ETH","SOL"];
export function canonical(value){if(value===null||typeof value!=="object")return JSON.stringify(value);if(Array.isArray(value))return "["+value.map(canonical).join(",")+"]";return "{"+Object.keys(value).sort().map(k=>JSON.stringify(k)+":"+canonical(value[k])).join(",")+"}"}
export function validateSnapshot(bundle){
 const p=bundle?.payload;if(!p||p.schema!=="charts.stability.v1"||!ASSETS.includes(p.asset)||!Array.isArray(p.rows)||p.rows.length>500||typeof p.retrieved_at!=="string"||!/^([a-f0-9]{64})$/.test(bundle.sha256))throw Error("无效快照格式");
 let last=0;for(const r of p.rows){if(r.asset!==p.asset||!Number.isSafeInteger(r.time_ms)||r.time_ms<=last||typeof r.created_at!=="string"||Math.abs(Date.parse(r.created_at)-r.time_ms)>1000||!Number.isFinite(Date.parse(r.created_at)))throw Error("无效快照时间或标的");last=r.time_ms;for(const f of FIELDS){if(r[f]!==null&&!Number.isFinite(r[f]))throw Error("无效指标")}}
 return p;
}
export function query(p,plan){if(!plan||!ASSETS.includes(plan.asset)||plan.asset!==p.asset||!FIELDS.includes(plan.field)||!Number.isFinite(plan.value))throw Error("无效筛选条件");const ops={">=":(a,b)=>a>=b,">":(a,b)=>a>b,"<=":(a,b)=>a<=b,"<":(a,b)=>a<b,"==":(a,b)=>a===b};if(!Object.hasOwn(ops,plan.operator))throw Error("不支持的运算符");const fn=ops[plan.operator];return p.rows.filter(r=>Number.isFinite(r[plan.field])&&fn(r[plan.field],plan.value));}


// Source row time is not historical availability. A bundle is available only
// at its actual retrieval time; never replay it before that capture.
export function queryAsOf(p,plan){
 const captured=Date.parse(p.retrieved_at)
 if(!Number.isFinite(captured)||!Number.isSafeInteger(plan?.asOfMs)||plan.asOfMs<captured)throw Error("截止时间早于冻结快照实际可获知时间")
 if(p.historical_availability_verified!==false)throw Error("缺少明确的历史可获知性限制")
 if(plan.asset!==p.asset||!Array.isArray(plan.conditions)||plan.conditions.length<1||plan.conditions.length>5)throw Error("无效多条件计划")
 const conditions=plan.conditions.map(c=>{
  if(!c||Object.keys(c).sort().join(",")!=="field,operator,value")throw Error("无效条件格式")
  return {asset:p.asset,...c}
 })
 const subsets=conditions.map(c=>new Set(query(p,c).map(r=>r.time_ms)))
 const rows=p.rows.filter(r=>subsets.every(s=>s.has(r.time_ms)))
 const coverage=conditions.map(c=>({field:c.field,observed:p.rows.filter(r=>Number.isFinite(r[c.field])).length,missing:p.rows.filter(r=>!Number.isFinite(r[c.field])).length}))
 return {rows,matched:rows.length,total:p.rows.length,coverage,availableFromMs:captured,asOfMs:plan.asOfMs}
}
