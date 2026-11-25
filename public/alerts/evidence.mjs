import {intervals,market,validBar} from '../market.mjs';
import {calculateIndicator,INDICATOR_VERSION,indicatorFields} from '../indicators.mjs';
export async function verifyEvidence(event){
 const e=event?.evidence,c=e?.rule,rows=e?.inputRows,interval=intervals[c?.period];
 if(!e||!c||!interval||typeof c.coin!=='string'||e.sourceIdentity!==market(c.coin).id||!Array.isArray(rows)||!rows.length||rows.length>600||!Number.isFinite(e.value)||!Number.isSafeInteger(e.observedAt)||!Number.isSafeInteger(e.closedAt))throw Error('无效触发证据');
 for(const [i,r] of rows.entries())if(!validBar(r)||r.closeTime!==r.timestamp+interval-1||r.closeTime>=e.observedAt||(i&&r.timestamp<=rows[i-1].timestamp))throw Error('无效或未结束的证据 K 线');
 const last=rows.at(-1);
 if(last.timestamp!==e.barTimestamp||last.closeTime!==e.closedAt)throw Error('触发时间与证据不一致');
 const digest=[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(rows))))].map(x=>x.toString(16).padStart(2,'0')).join('');
 if(digest!==e.inputSha256)throw Error('证据摘要不匹配');
 if(e.engineVersion!==INDICATOR_VERSION)return{e,rows,interval,last,verified:false,reason:'历史指标引擎版本不同，不使用新版计算替代历史结果'};
 if(!indicatorFields(c.indicator,c.params).includes(c.field))throw Error('无效指标字段');
 const values=c.indicator==='close'?rows.map(r=>({close:r.close})):calculateIndicator(rows,c.indicator,c.params,interval);
 const value=values.at(-1)?.[c.field],previous=rows.length>1&&last.timestamp-rows.at(-2).timestamp===interval?values.at(-2)?.[c.field]:undefined;
 if(value!==e.value||(Number.isFinite(previous)?previous:null)!==e.previousValue)throw Error('触发数值与冻结输入不一致');
 const hit=c.op==='gte'?value>=c.threshold:c.op==='lte'?value<=c.threshold:c.op==='crossUp'?Number.isFinite(previous)&&previous<c.threshold&&value>=c.threshold:c.op==='crossDown'?Number.isFinite(previous)&&previous>c.threshold&&value<=c.threshold:false;
 if(!hit)throw Error('冻结数据未满足触发条件');
 return {e,rows,interval,last,verified:true};
}
