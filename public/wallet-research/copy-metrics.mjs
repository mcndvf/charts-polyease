// Explicit, non-interchangeable evidence models. All ranking, filter and display
// consumers use these accessors; no day/period or replay/replication substitution.
export const copyMetrics=['delay30','delay5','rep30','rep5']
export const isCopyMetric=m=>copyMetrics.includes(m)
export const copyModel=m=>m==='rep30'||m==='rep5'?'replication':'window'
export const copyKey=m=>m==='delay5'||m==='rep5'?'5m':'30s'
export const windowDays=p=>({day:1,week:7,month:30}[p]??null)
export const modelMetrics=model=>model==='replication'?['rep30','rep5']:['delay30','delay5']
const finite=Number.isFinite
export function copyEvidence(address,period,metric,evidence={}){
 const model=copyModel(metric),key=copyKey(metric)
 if(model==='replication'){
  const r=evidence.replication?.[address],pending=evidence.replicationPending?.has?.(address)??false
  const v=r?.delays?.[key]?.sum_pct,valid=r?.evaluated>=5&&finite(v)
  return {model,value:valid?v:null,status:valid?'available':pending?'pending':!evidence.replicationLoaded&&!r?'loading':r?.retry_needed?'unavailable':'insufficient',count:r?.evaluated??0,required:5,pending,generated:r?.generated_ms,resolution:r?.one_minute_share,sampled:r?.sampled}
 }
 const n=windowDays(period)
 if(n===null)return {model,value:null,status:'unsupported',count:0,required:null}
 const w=evidence.windows?.[address]?.[String(n)],v=w?.[key]
 let status=w?.status==='available'&&finite(v)?'available':w?.status==='no_new_positions'?'no_new_positions':w?.continuity_gap?'discontinuous':w?.latest_status==='unavailable'&&!(w.valid_days>0)?'unavailable':!w?(evidence.windowsLoaded?'pending':'loading'):'insufficient'
 return {model,value:status==='available'?v:null,status,count:w?.valid_days??0,required:n,failed:w?.failed_days??0,pendingDays:w?.pending_days??0,start:w?.actual_start_ms,end:w?.actual_end_ms}
}
export function passesCopyFilter(address,period,model,filter,evidence){
 if(!filter)return true
 const [a,b]=modelMetrics(model),x=copyEvidence(address,period,a,evidence).value,y=copyEvidence(address,period,b,evidence).value
 return finite(x)&&x>0&&(filter!=='both'||finite(y)&&y>0)
}

export function resolutionCounts(r){
 if(!r)return null
 const counts=r.resolution_counts??(Array.isArray(r.cycles_detail)?r.cycles_detail.reduce((out,c)=>{const k=c.resolution||'unknown';out[k]=(out[k]??0)+1;return out},{}):null)
 if(!counts||!Object.values(counts).every(n=>Number.isSafeInteger(n)&&n>=0)||Object.values(counts).reduce((a,b)=>a+b,0)!==r.evaluated)return null
 return {one:counts['1m']??0,five:counts['5m']??0,fifteen:counts['15m']??0,mixed:Object.entries(counts).filter(([k])=>k.includes('/')).reduce((a,[,v])=>a+v,0),unknown:Object.entries(counts).filter(([k])=>!['1m','5m','15m'].includes(k)&&!k.includes('/')).reduce((a,[,v])=>a+v,0)}
}
