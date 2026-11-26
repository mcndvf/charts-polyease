import {periods} from '../../public/v3/rules.mjs';
import {requiredPeriods} from '../../public/v3/market-data.mjs';
export const defaultPolicy=Object.freeze({mode:'edge',period:null,intervalMs:0,cooldownMs:0,expiresAt:null});
export function normalizePolicy(raw,rule){
 if(rule.expression?.op==='pineAlert'&&(raw?.mode!=='once-per-bar'||raw.period!==rule.expression.period))throw Error('pine_requires_once_per_closed_bar');
 if(raw===undefined)return {...defaultPolicy};
 if(!raw||typeof raw!=='object'||Array.isArray(raw)||Object.keys(raw).some(k=>!Object.hasOwn(defaultPolicy,k)))throw Error('invalid_trigger_policy');
 const p={...defaultPolicy,...raw};
 if(!['edge','once','once-per-bar','repeat'].includes(p.mode)||!Number.isSafeInteger(p.cooldownMs)||p.cooldownMs<0||p.cooldownMs>86400000||!Number.isSafeInteger(p.intervalMs)||p.intervalMs<0||p.intervalMs>86400000||p.expiresAt!==null&&(!Number.isSafeInteger(p.expiresAt)||p.expiresAt<=0))throw Error('invalid_trigger_policy');
 if(p.mode==='once-per-bar'){
  if(rule.evaluationMode==='provisional')throw Error('once_per_bar_requires_confirmed_mode');
  if(!Object.hasOwn(periods,p.period)||!requiredPeriods(rule.expression).includes(p.period))throw Error('trigger_period_not_in_rule');
 }else if(p.period!==null)throw Error('invalid_trigger_period');
 if(p.mode==='repeat'?p.intervalMs<60000:p.intervalMs!==0)throw Error('invalid_trigger_interval');
 return p;
}
export function triggerDecision(policy,{evaluation,state,inputs,last,t}){
 if(policy.expiresAt!==null&&t>=policy.expiresAt)return {fire:false,reason:'expired'};
 if(evaluation.hit!==true)return {fire:false,reason:evaluation.hit===null?'unknown':'not-matched'};
 if(last?.last_event!=null&&t-last.last_event<policy.cooldownMs)return {fire:false,reason:'cooldown'};
 if(policy.mode==='edge')return {fire:state==='entered',reason:state};
 if(policy.mode==='once')return {fire:!last?.fired,reason:last?.fired?'already-fired':'first-match'};
 if(policy.mode==='repeat')return {fire:last?.last_event==null||t-last.last_event>=policy.intervalMs,reason:'repeat-interval'};
 const step=periods[policy.period],barTime=Math.floor(t/step)*step;
 const observed=(inputs.bars?.[policy.period]??[]).some(r=>r.timestamp===barTime-step&&r.confirmed===true&&Number.isFinite(r.availableAt)&&r.availableAt<=t);
 return {fire:observed&&last?.last_bar!==barTime,barTime,reason:observed?'confirmed-bar':'bar-unavailable'};
}
