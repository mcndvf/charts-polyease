// Bounded draft format, intentionally not arbitrary executable code.
import {validateRule} from './alerts.mjs';
export const draftSchema={type:'object',additionalProperties:false,required:['status','mode','conditions'],properties:{
 status:{enum:['draft','unsupported']},mode:{enum:['and','or']},conditions:{type:'array',maxItems:6,items:{type:'object',additionalProperties:false,required:['field','period','length','op','threshold'],properties:{
 field:{enum:['close','volume','RSI','EMA','SMA','ATR','funding','openInterest','basis']},
 period:{enum:['1m','5m','15m','1h','4h','1d','context']},length:{type:'integer',minimum:0,maximum:500},
 op:{enum:['gt','gte','lt','lte','crossUp','crossDown']},threshold:{type:'number'}
 }}}}};
export const draftSystem='Return JSON only. Convert explicitly specified threshold conditions to a draft. If any condition, period, threshold, indicator length, units, AND/OR or crossing direction is ambiguous, or a condition needs comparing two series, return status unsupported, mode and, conditions []. Never guess or omit a condition. Use context period and length 0 for funding/openInterest/basis, funding/basis in decimal fractions (0.01% = 0.0001); openInterest in base units. For close/volume use length 0. For RSI EMA SMA ATR require explicit length. No trading or advice. Use gt/gte/lt/lte/crossUp/crossDown. The user must review and confirm.';
export function compileDraft(raw){
 if(!raw||!['draft','unsupported'].includes(raw.status)||!['and','or'].includes(raw.mode)||!Array.isArray(raw.conditions)||raw.conditions.length>6||Object.keys(raw).length!==3)throw Error('invalid_plan');
 if(raw.status==='unsupported'){if(raw.conditions.length)throw Error('invalid_plan');return {status:'unsupported',requiresConfirmation:true}}
 if(!raw.conditions.length)throw Error('invalid_plan');
 const children=raw.conditions.map(c=>{
  if(!c||Object.keys(c).length!==5||!Number.isInteger(c.length)||c.length<0||c.length>500||!Number.isFinite(c.threshold))throw Error('invalid_plan');
  let left;
  if(['funding','openInterest','basis'].includes(c.field)){if(c.period!=='context'||c.length!==0||c.op.startsWith('cross'))throw Error('invalid_plan');left={kind:c.field,maxAge:300000}}
  else if(['close','volume'].includes(c.field)){if(c.length!==0)throw Error('invalid_plan');left={kind:c.field,period:c.period}}
  else if(['RSI','EMA','SMA','ATR'].includes(c.field)&&c.length>0){left={kind:'indicator',period:c.period,name:c.field,params:[c.length],field:'p0'}}
  else throw Error('invalid_plan');
  return {op:c.op,left,right:{kind:'constant',value:c.threshold}};
 });
 const rule={id:'ai-draft',revision:1,evaluationMode:'confirmed',expression:{op:raw.mode,children}};
 validateRule(rule);return {status:'draft',rule,requiresConfirmation:true};
}

// Precisely stated threshold clauses do not need model inference.
// Match the entire input: never silently discard unknown words or clauses.
export function explicitRuleDraft(question){
 const q=question.trim();
 const clauses=q.split(/\s+(?:and|AND|且|并且)\s+|(?:并且|且)/u);
 if(!clauses.length||clauses.length>6)return null;
 const conditions=[];
 for(const clause of clauses){
  const m=/^(1m|5m|15m|1h|4h|1d)\s+(RSI|EMA|SMA|ATR)\s+(?:length\s+)?(\d{1,3})\s+(above|below|crosses above|crosses below|>=|<=|>|<)\s+(-?\d+(?:\.\d+)?)$/i.exec(clause.trim());
  if(!m)return null;
  const ops={above:'gt',below:'lt','crosses above':'crossUp','crosses below':'crossDown','>':'gt','<':'lt','>=':'gte','<=':'lte'};
  conditions.push({period:m[1].toLowerCase(),field:m[2].toUpperCase(),length:Number(m[3]),op:ops[m[4].toLowerCase()],threshold:Number(m[5])});
 }
 try{return {...compileDraft({status:'draft',mode:'and',conditions}),planner:'explicit-rule-parser'}}catch{return null}
}
