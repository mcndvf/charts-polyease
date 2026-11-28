// Account-private report; not a source-code upload or operational telemetry.
const exact=(v,keys)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k))
const str=(v,max)=>typeof v==='string'&&v.length<=max
const nat=(v,max)=>Number.isSafeInteger(v)&&v>=0&&v<=max
const kinds=['market','pine','indicator','alert','chart','workspace']
export const validMigrationIssues=items=>Array.isArray(items)&&items.length<=2048&&items.every(x=>exact(x,['kind','label','error'])&&kinds.includes(x.kind)&&str(x.label,160)&&str(x.error,320))
export function validMigrationPlan(p){
 return exact(p,['name','unsupported','duplicates','scripts','omissions'])&&str(p.name,64)&&nat(p.unsupported,1000)&&nat(p.duplicates,1000)&&validMigrationIssues(p.omissions)&&!p.omissions.some(x=>x.kind==='workspace')&&Array.isArray(p.scripts)&&p.scripts.length<=128&&p.scripts.every(s=>exact(s,['name','pane','status','category','error','limited','actual','requested'])&&str(s.name,64)&&nat(s.pane,15)&&['verified','pending'].includes(s.status)&&(s.category===null||str(s.category,64))&&(s.error===null||str(s.error,320))&&typeof s.limited==='boolean'&&(s.actual===null||nat(s.actual,20000))&&(s.requested===null||nat(s.requested,20000)))
}
export function migrationReport(result,plan,restoration,created){
 const w=result.workspace,rules=result.rules??[],panes=w.panes??[]
 const issues=restoration??[],restoreStatus=restoration===null?(plan?'pending':'unknown'):issues.some(x=>x.kind==='workspace')?'failed':issues.length?'partial':'full'
 const checkOutcome=plan?(plan.omissions.length?'partial':'full'):'unknown'
 const outcome=restoreStatus==='failed'?'failed':checkOutcome==='unknown'?'unknown':restoreStatus==='pending'?'pending':checkOutcome==='partial'||restoreStatus==='partial'?'partial':'full'
 return {id:result.id,revision:result.revision,created,name:plan?.name??'TradingView Migration',watch:w.watch.length,layout:w.layout,indicators:panes.reduce((n,p)=>n+(p.indicators?.length??0),0),savedPine:panes.reduce((n,p)=>n+(p.pine?.length??0),0),alerts:rules.length,alertRules:rules,scanners:result.lists?.length??0,scannerLists:result.lists??[],unsupported:plan?.unsupported??null,duplicates:plan?.duplicates??null,scripts:plan?.scripts??panes.flatMap((p,i)=>(p.pine??[]).map(s=>({name:s.name,pane:i,status:'saved'}))),omissions:plan?.omissions??[],restoreIssues:issues,checkOutcome,restoreStatus,outcome}
}
