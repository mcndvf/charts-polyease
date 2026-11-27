// Bounded draft format, intentionally not arbitrary executable code.
import {validateExpression} from './rules.mjs';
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
 validateExpression(rule.expression,{localContext:false});return {status:'draft',rule,requiresConfirmation:true};
}

// Precisely stated threshold clauses do not need model inference.
// Match the entire input: never silently discard unknown words or clauses.
export function explicitRuleDraft(question){
 if(typeof question!=='string'||question.length>200)return null;
 const q=question.trim().replace(/（/g,'(').replace(/）/g,')').replace(/≥/g,'>=').replace(/≤/g,'<=').replace(/％/g,'%')
  .replace(/(1|5|15)\s*分钟/g,'$1m').replace(/(1|4)\s*小时/g,'$1h').replace(/(?:1\s*日|日线)/g,'1d')
  .replace(/上穿/g,' crosses above ').replace(/下穿/g,' crosses below ').replace(/大于/g,' > ').replace(/小于/g,' < ');
 const tokens=q.split(/(\s+and\s+|\s+or\s+|并且|且|或者|或)/iu);
 const modes=tokens.filter((_,i)=>i%2).map(x=>/^(?:or|或|或者)$/i.test(x.trim())?'or':'and');
 if(new Set(modes).size>1)return null;
 const clauses=tokens.filter((_,i)=>!(i%2));
 if(!clauses.length||clauses.length>6)return null;
 const conditions=[],ops={above:'gt',below:'lt','crosses above':'crossUp','crosses below':'crossDown','>':'gt','<':'lt','>=':'gte','<=':'lte'};
 const number='(-?\\d+(?:\\.\\d+)?)',op='(crosses above|crosses below|above|below|>=|<=|>|<)';
 for(const clause of clauses){
  const c=clause.trim();
  let m=new RegExp('^(1m|5m|15m|1h|4h|1d)\\s+(RSI|EMA|SMA|ATR)\\s*(?:\\(\\s*(\\d{1,3})\\s*\\)|(?:length\\s+)?(\\d{1,3}))\\s*'+op+'\\s*'+number+'$','i').exec(c);
  if(m){conditions.push({period:m[1].toLowerCase(),field:m[2].toUpperCase(),length:Number(m[3]??m[4]),op:ops[m[5].toLowerCase()],threshold:Number(m[6])});continue}
  m=new RegExp('^(1m|5m|15m|1h|4h|1d)\\s+(close|volume)\\s*'+op+'\\s*'+number+'$','i').exec(c);
  if(m){conditions.push({period:m[1].toLowerCase(),field:m[2].toLowerCase(),length:0,op:ops[m[3].toLowerCase()],threshold:Number(m[4])});continue}
  m=new RegExp('^(funding|basis|openInterest|资金费率|基差|持仓量)\\s*'+op+'\\s*'+number+'\\s*(%|fraction|base units)?$','i').exec(c);
  if(m){
   const field=({funding:'funding',basis:'basis',openinterest:'openInterest','资金费率':'funding','基差':'basis','持仓量':'openInterest'})[m[1].toLowerCase()];
   const unit=m[4]?.toLowerCase(),v=Number(m[3]);
   if(field==='openInterest'?(unit!==undefined&&unit!=='base units'||v!==0&&unit!=='base units'):(unit!==undefined&&!['%','fraction'].includes(unit)||v!==0&&!unit))return null;
   conditions.push({period:'context',field,length:0,op:ops[m[2].toLowerCase()],threshold:unit==='%'?v/100:v});continue
  }
  return null
 }
 try{return {...compileDraft({status:'draft',mode:modes[0]??'and',conditions}),planner:'explicit-rule-parser'}}catch{return null}
}
