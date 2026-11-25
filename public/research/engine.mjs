export const FIELDS=["weighted_score","stability_confidence","directional_edge_score","crowding_score","execution_suitability"];
export const ASSETS=["BTC","ETH","SOL"];
export function canonical(value){if(value===null||typeof value!=="object")return JSON.stringify(value);if(Array.isArray(value))return "["+value.map(canonical).join(",")+"]";return "{"+Object.keys(value).sort().map(k=>JSON.stringify(k)+":"+canonical(value[k])).join(",")+"}"}
export function validateSnapshot(bundle){
 const p=bundle?.payload;if(!p||p.schema!=="charts.stability.v1"||!ASSETS.includes(p.asset)||!Array.isArray(p.rows)||p.rows.length>500||typeof p.retrieved_at!=="string"||!/^([a-f0-9]{64})$/.test(bundle.sha256))throw Error("无效快照格式");
 let last=0;for(const r of p.rows){if(r.asset!==p.asset||!Number.isSafeInteger(r.time_ms)||r.time_ms<=last||typeof r.created_at!=="string"||Math.abs(Date.parse(r.created_at)-r.time_ms)>1000||!Number.isFinite(Date.parse(r.created_at)))throw Error("无效快照时间或标的");last=r.time_ms;for(const f of FIELDS){if(r[f]!==null&&!Number.isFinite(r[f]))throw Error("无效指标")}}
 return p;
}
export function query(p,plan){if(!plan||!ASSETS.includes(plan.asset)||plan.asset!==p.asset||!FIELDS.includes(plan.field)||!Number.isFinite(plan.value))throw Error("无效筛选条件");const ops={">=":(a,b)=>a>=b,">":(a,b)=>a>b,"<=":(a,b)=>a<=b,"<":(a,b)=>a<b,"==":(a,b)=>a===b};if(!Object.hasOwn(ops,plan.operator))throw Error("不支持的运算符");const fn=ops[plan.operator];return p.rows.filter(r=>Number.isFinite(r[plan.field])&&fn(r[plan.field],plan.value));}

