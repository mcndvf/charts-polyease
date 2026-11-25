import {importHistory,alignHistory} from '../portfolio/history.mjs';
import {runWalkForward} from '../portfolio/backtest.mjs';
import {screenByIndicator} from '../research.mjs';
export const STUDY_OPERATIONS=Object.freeze(['screen','backtest']);
export async function loadStudy(raw,now=Date.now()){
 if(typeof raw!=='string'||new TextEncoder().encode(raw).length>8e6)throw Error('本地文件超过8 MB');
 const input=JSON.parse(raw);
 // Import time is the earliest availability established by this workflow.
 const snapshots=await importHistory({assets:input.assets,capturedAt:now},now);
 const hash=[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(raw)))].map(x=>x.toString(16).padStart(2,'0')).join('');
 return {snapshots,hash,availableFromMs:now,raw};
}
export function runStudy(study,op,settings){
 if(!study||!STUDY_OPERATIONS.includes(op))throw Error('请选择已导入的研究及操作');
 const result=op==='screen'?screenByIndicator(study.snapshots,settings):runWalkForward(alignHistory(study.snapshots),settings);
 return {schema:'charts.ai.study.v1',operation:op,availableFromMs:study.availableFromMs,rawSha256:study.hash,
  inputs:study.snapshots.map(s=>({id:s.id,metadata:s.metadata})),settings,result,
  limitations:op==='screen'?'描述性当前快照筛选，不以全样本排名选择历史回测资产':'训练窗口选择参数，独立样本外窗口；固定导入资产，不以全样本筛选结果选择历史资产；非实际收益'};
}
