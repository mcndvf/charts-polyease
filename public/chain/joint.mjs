import {screenByIndicator} from '../research.mjs';
import {asOf} from './engine.mjs';
import {INDICATOR_VERSION} from '../indicators.mjs';
const DERIVATIVES=['mark','oracle','funding','openInterest','basis'];
// All input observations remain separate; no blended score or strategy.
export function jointScreen({snapshots,chains,archives},{asOfMs,maxAgeMs,technical,chain,derivative,mode='all'}){
 if(!Number.isSafeInteger(asOfMs)||!Number.isSafeInteger(maxAgeMs)||maxAgeMs<1||maxAgeMs>7*86400000||!['all','any'].includes(mode)||!Array.isArray(snapshots)||snapshots.length<1||snapshots.length>8)throw Error('Invalid research cutoff or inputs');
 const check=c=>{if(!c||!['gte','lte'].includes(c.op)||!Number.isFinite(c.threshold))throw Error('Invalid threshold');return c};
 check(technical);check(chain);check(derivative);
 if(typeof chain.component!=='string'||typeof chain.field!=='string'||!DERIVATIVES.includes(derivative.field))throw Error('Invalid source field');
 const hit=(v,c)=>v===null?null:c.op==='gte'?v>=c.threshold:v<=c.threshold;
 const fresh=t=>Number.isSafeInteger(t)&&t<=asOfMs&&asOfMs-t<=maxAgeMs;
 const results=[];
 for(const s of snapshots){
  const m=s.metadata;if(m.capturedAt>asOfMs)continue;
  const coin=m.market.coin;
  const value=screenByIndicator([s],{...technical,op:'all'}).matches[0].value;
  const c=asOf(chains,coin,asOfMs),r=c?.payload.rows.find(x=>x.component===chain.component&&x.field===chain.field);
  const a=archives.filter(x=>x.payload.coin===coin&&x.payload.source===m.market.id&&x.payload.end_ms<=asOfMs).sort((a,b)=>b.payload.end_ms-a.payload.end_ms||a.hash.localeCompare(b.hash))[0];
  const ctx=a?.payload.records.findLast(r=>r.kind==='context');
  const fields=[
   {source:'technical',value:fresh(m.lastClose)?value:null,sourceTime:m.lastClose,captureTime:m.capturedAt,inputSha256:s.id},
   {source:'chain',value:r?.status==='observed'&&fresh(r.source_as_of_ms)&&Number.isFinite(r.value)?r.value:null,sourceTime:r?.source_as_of_ms??null,captureTime:c?.payload.captured_at_ms??null,inputSha256:c?.hash??null,provider:r?.provider??null},
   {source:'derivative',value:fresh(ctx?.received)&&Number.isFinite(ctx?.data[derivative.field])?ctx.data[derivative.field]:null,sourceTime:ctx?.received??null,captureTime:a?.payload.end_ms??null,inputSha256:a?.hash??null}
  ].map((f,i)=>({...f,hit:hit(f.value,[technical,chain,derivative][i])}));
  results.push({coin,market:m.market.id,period:m.period,fields,matched:mode==='all'?fields.every(f=>f.hit===true):fields.some(f=>f.hit===true)});
 }
 return {schema:'charts.joint_screen.v1',asOfMs,maxAgeMs,mode,indicatorVersion:INDICATOR_VERSION,conditions:{technical,chain,derivative},results,matched:results.filter(r=>r.matched).length,limitations:'Current as-of descriptive screening only; stale and unavailable inputs unknown; provider timestamps and receipt times are not exchange completeness or decision-time historical proof. No score mixing.'};
}
