import {compileDraft,draftSchema,draftSystem,explicitRuleDraft} from '../v3/ai.mjs';
import {OPERATIONS} from '../../public/ai/engine.mjs';
import {STUDY_OPERATIONS} from '../../public/ai/study.mjs';
const allowed=new Set([...OPERATIONS,...STUDY_OPERATIONS,'unknown']);
// Explicit unambiguous task words have a deterministic route; do not ask the
// small model to disambiguate a command whose meaning is already explicit.
export function explicitStudyOperation(question){
 const back=/回测|walk[ -]?forward|back[ -]?test|out.of.sample/i.test(question);
 const screen=/筛选|排名|\bscreen(?:ing)?\b|\brank(?:ing)?\b/i.test(question);
 if(back&&screen)return 'unknown';
 return back?'backtest':screen?'screen':null;
}
const system='Map the question to a financial data operation. Output JSON with op only. Operations: latest = latest value or current value; change = change between first and last observations; range = highest and lowest values; drawdown = maximum peak to trough decline; volatility = standard deviation of returns; trend = linear trend slope; screen = rank or filter assets by indicator; backtest = historical walk-forward strategy test; unknown = unsupported question. Never answer with a number. Examples: current rate -> latest; 现在的汇率是多少 -> latest; 涨了多少 -> change; 过去最高最低 -> range; 最大回撤 -> drawdown; 波动率 -> volatility; 趋势斜率 -> trend; 按 RSI 筛选资产 -> screen; 样本外回测 -> backtest.';
const schema={type:'object',properties:{op:{type:'string',enum:[...allowed]}},required:['op'],additionalProperties:false};
export const MODEL='Qwen2.5-0.5B-Instruct-Q4_K_M';
export function createPlanner({enabled=false,fetcher=fetch,now=Date.now}={}){
 let active=false,count=0,windowStart=0;
 return async (question,{ruleDraft=false}={})=>{
  if(!enabled)throw Error('ai_disabled');
  if(typeof question!=='string'||!question.trim()||question.length>200||new TextEncoder().encode(question).length>600)throw Error('invalid_question');
  const t=now();if(t-windowStart>=60000){windowStart=t;count=0}
  if(active||count>=20)throw Error('ai_busy');
  const explicit=ruleDraft?null:explicitStudyOperation(question);
  count++;
  if(ruleDraft){const precise=explicitRuleDraft(question);if(precise)return {...precise,model:MODEL}}
  if(explicit)return {model:MODEL,planner:'explicit-task-router',op:explicit,requiresConfirmation:true,scope:'Local multi-asset research; user confirms operation and settings'};
  active=true;
  try{
   const r=await fetcher('http://127.0.0.1:8794/v1/chat/completions',{method:'POST',headers:{'Content-Type':'application/json'},redirect:'error',signal:AbortSignal.timeout(12000),body:JSON.stringify({messages:[{role:'system',content:ruleDraft?draftSystem:system},{role:'user',content:question}],temperature:0,max_tokens:ruleDraft?600:32,response_format:{type:'json_schema',json_schema:{name:'plan',schema:ruleDraft?draftSchema:schema}}})});
   if(!r.ok)throw Error('ai_unavailable');const raw=await r.json();
   const plan=JSON.parse(raw.choices?.[0]?.message?.content??'null');
   if(ruleDraft){try{return {...compileDraft(plan),model:MODEL}}catch{return {status:"unsupported",requiresConfirmation:true,model:MODEL,reason:"invalid_model_output"}}}
   if(!plan||Object.keys(plan).length!==1||!allowed.has(plan.op))throw Error('invalid_plan');
   return {model:MODEL,op:plan.op,requiresConfirmation:true,scope:'ECB reference observations or browser-direct completed Crypto candle closes; or local multi-asset screening and walk-forward backtest; market and window selected by user'};
  }finally{active=false}
 }
}

