import {normalizeCondition,conditionSeries,conditionResults,conditionsHit} from '../conditions.mjs';
import {intervals,market,validBar} from '../market.mjs';
import {calculateIndicator,INDICATOR_VERSION,indicatorFields} from '../indicators.mjs';
export async function verifyEvidence(event){
 const e=event?.evidence,c=e?.rule,rows=e?.inputRows,interval=intervals[c?.period];
 if(!e||!c||!interval||typeof c.coin!=='string'||e.sourceIdentity!==market(c.coin).id||!Array.isArray(rows)||!rows.length||rows.length>600||!(Number.isFinite(e.value)||(c.extraConditions&&e.value===null))||!Number.isSafeInteger(e.observedAt)||!Number.isSafeInteger(e.closedAt))throw Error('无效触发证据');
 for(const [i,r] of rows.entries())if(!validBar(r)||r.closeTime!==r.timestamp+interval-1||r.closeTime>=e.observedAt||(i&&r.timestamp<=rows[i-1].timestamp))throw Error('无效或未结束的证据 K 线');
 const last=rows.at(-1);
 if(last.timestamp!==e.barTimestamp||last.closeTime!==e.closedAt)throw Error('触发时间与证据不一致');
 const digest=[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(rows))))].map(x=>x.toString(16).padStart(2,'0')).join('');
 if(digest!==e.inputSha256)throw Error('证据摘要不匹配');
 if(e.engineVersion!==INDICATOR_VERSION)return{e,rows,interval,last,verified:false,reason:'历史指标引擎版本不同，不使用新版计算替代历史结果'};
 const conditions=[normalizeCondition(c),...(c.extraConditions??[]).map(x=>normalizeCondition(x))];
 if(c.extraConditions&&(!Array.isArray(c.extraConditions)||c.extraConditions.length<1||c.extraConditions.length>4||!['all','any'].includes(c.combine)))throw Error('无效复合规则');
 const details=conditionResults(rows,conditions,conditionSeries(rows,conditions,interval),rows.length-1,interval);
 if(details[0].value!==e.value||details[0].previousValue!==e.previousValue||(c.extraConditions&&JSON.stringify(details)!==JSON.stringify(e.conditionResults)))throw Error('触发数值与冻结输入不一致');
 if(!conditionsHit(details,c.combine??'all'))throw Error('冻结数据未满足触发条件');
 return {e,rows,interval,last,verified:true};
}
