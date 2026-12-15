import {FINANCIAL_SYMBOLS} from '../financial-symbols.mjs';
import {baseLocale,translateEnglish,translate} from '../i18n/runtime.mjs'
import {periods,validateExpression} from './rules.mjs';
import {indicatorDefinitions,indicatorFields} from '../indicators.mjs';
import {stabilityFields} from './stability.mjs';
const leaf=()=>({op:'gt',left:{kind:'close',period:'1h'},right:{kind:'constant',value:0}});
export function mountRuleEditor(host,initial,locale=()=> 'zh-Hans'){
 validateExpression(initial);
 const tr=(en,tw,cn)=>baseLocale(locale())==='en'?translateEnglish(en,locale()):locale()==='zh-Hant'?tw:cn;
 const el=(tag,text)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e};
 const button=(text,action)=>{const e=el('button',text);e.type='button';e.onclick=action;return e};
 const choices={gt:'大于',gte:'大于等于',lt:'小于',lte:'小于等于',crossUp:'上穿',crossDown:'下穿',between:'区间内',and:'且',or:'或',not:'非',consecutive:'连续',timeWindow:'时间窗口',close:'收盘价',volume:'成交量',indicator:'指标',funding:'资金费率',openInterest:'未平仓量',basis:'基差',stability:'稳定性',financial:'金融数据',constant:'常数',drawing:'绘图','Current market':'当前市场'};const choice=(values,value,label)=>{const e=el('select');for(const v of values)e.add(new Option(choices[v]?translate(choices[v],locale()):v,v));e.value=value;e.setAttribute('aria-label',label);return e};
 const input=(value,label,type='text')=>{const e=el('input');e.type=type;e.value=String(value);e.setAttribute('aria-label',label);if(type==='number')e.step='any';return e};
 const label=(name,control)=>{const e=el('label');e.append(el('span',name),control);return e};
 const num=e=>{if(!e.value||!Number.isFinite(Number(e.value)))throw Error('Invalid number');return Number(e.value)};
 function operand(original,depth=0){
  const root=el('div');root.className='operand-editor';let readCurrent=()=>structuredClone(original);
  const kind=choice(['close','volume','indicator','funding','openInterest','basis','stability','financial','constant','drawing'].filter(k=>k!=='drawing'||original.kind==='drawing'),original.kind,tr('Operand','運算元','运算元'));
  if(kind.querySelector('option[value=financial]'))kind.querySelector('option[value=financial]').textContent=tr('Financial data','金融資料','金融数据');
  const fields=el('div');
  function render(x){
   fields.replaceChildren();
   if(x.kind==='drawing'){fields.append(el('code',JSON.stringify(x.geometry)));readCurrent=()=>structuredClone(x);return}
   if(x.kind==='financial'){
    const select=choice(FINANCIAL_SYMBOLS.map(s=>s.id),x.series??'CBOE:VIX',tr('Financial series','金融序列','金融序列'));
    for(const option of select.options){const spec=FINANCIAL_SYMBOLS.find(s=>s.id===option.value);option.textContent=spec.ticker+' · '+spec.unit}
    fields.append(select,el('small',tr('Latest published observation, not a live quote.','最新已發佈觀察值，非即時行情。','最新已发布观察值，非实时行情。')));
    readCurrent=()=>({kind:'financial',series:select.value});return;
   }
   if(x.kind==='constant'){const v=input(x.value??0,translate('数值',locale()),'number'),unit=input(x.unit??'',translate('单位',locale()));fields.append(v,unit);readCurrent=()=>({kind:'constant',value:num(v),...(x.unit!==undefined||unit.value?{unit:x.unit===null&&!unit.value?null:unit.value}:{})});return}
   if(['funding','openInterest','basis','stability'].includes(x.kind)){
    const age=input(x.maxAge??300000,'Max age (ms)','number'),f=choice(Object.keys(stabilityFields),x.field??Object.keys(stabilityFields)[0],'Stability field');
    if(x.kind==='stability')fields.append(f);fields.append(label('maxAge (ms)',age));readCurrent=()=>({kind:x.kind,maxAge:num(age),...(x.kind==='stability'?{field:f.value}:{})});return
   }
   const p=choice(Object.keys(periods),x.period??'1h',translate('周期',locale())),m=choice(['Current market','BTC'],x.market??'Current market',translate('市场',locale())),scale=input(x.scale??1,translate('缩放系数',locale()),'number');
   fields.append(p,m,label('×',scale));let extra=()=>({});
   if(x.kind==='indicator'){
    const name=choice(Object.keys(indicatorDefinitions),x.name??'RSI',translate('指标',locale())),params=input((x.params??indicatorDefinitions[name.value].params).join(','),translate('参数',locale())),field=choice(indicatorFields(name.value,x.params??indicatorDefinitions[name.value].params),x.field??'p0','Output');
    const readParams=()=>params.value.trim()?params.value.split(',').map(s=>Number(s.trim())):[];
    const outputs=()=>{const prev=field.value;try{const f=indicatorFields(name.value,readParams());field.replaceChildren(...f.map(v=>new Option(v,v)));field.value=f.includes(prev)?prev:f[0]}catch{field.replaceChildren()}};
    name.onchange=()=>{params.value=indicatorDefinitions[name.value].params.join(',');outputs()};params.onchange=outputs;fields.append(name,params,field);
    let nested=x.input?operand(x.input,depth+1):null;const slot=el('div');slot.className='nested-source';
    const toggle=button('',()=>{nested=nested?null:operand({kind:'close',period:p.value,...(m.value==='BTC'?{market:'BTC'}:{})},depth+1);showSource()});
    function showSource(){toggle.textContent=nested?tr('Remove source','移除來源','移除来源'):tr('Use indicator / series source','引用指標／序列','引用指标／序列');slot.replaceChildren();if(nested)slot.append(nested.root)}
    if(depth<4||nested){fields.append(toggle,slot);showSource()}
    extra=()=>({name:name.value,params:readParams(),field:field.value,...(nested?{input:nested.read()}:{})})
   }
   readCurrent=()=>({kind:x.kind,period:p.value,...(m.value==='BTC'?{market:'BTC'}:{}),...(x.scale!==undefined||num(scale)!==1?{scale:num(scale)}:{}),...extra()})
  }
  kind.onchange=()=>render({kind:kind.value});root.append(kind,fields);render(original);return {root,read:()=>readCurrent()}
 }
 const groupOps=['and','or','not','consecutive','timeWindow'];
 function node(initial,depth=0){
  const root=el('div');root.className='v3-expression-node';const op=choice(['gt','gte','lt','lte','crossUp','crossDown','between',...groupOps],initial.op,translate('运算符',locale())),content=el('div');let readCurrent;
  function render(n){
   content.replaceChildren();
   if(groupOps.includes(n.op)){
    const models=(n.children??[leaf()]).map(c=>node(c,depth+1)),list=el('div');let options=()=>({});
    if(n.op==='consecutive'){const count=input(n.count??3,'Consecutive count','number'),p=choice(Object.keys(periods),n.period??'1h','Consecutive period');content.append(label(tr('Bars','根數','根数'),count),p);options=()=>({count:num(count),period:p.value})}
    if(n.op==='timeWindow'){const a=input(n.start??'08:00','UTC start','time'),b=input(n.end??'16:00','UTC end','time');content.append(label('UTC start',a),label('UTC end',b));options=()=>({start:a.value,end:b.value})}
    const many=['and','or'].includes(n.op);
    function show(){list.replaceChildren();for(const child of models){const row=el('div');row.append(child.root);if(many)row.append(button('×',()=>{if(models.length>1){models.splice(models.indexOf(child),1);show()}}));list.append(row)}}
    content.append(list);if(many&&depth<4)content.append(button(tr('Add condition / group','新增條件／組合','添加条件／组合'),()=>{if(models.length<12){models.push(node(leaf(),depth+1));show()}}));show();
    readCurrent=()=>({op:n.op,...options(),children:models.map(m=>m.read())})
   }else{
    const a=operand(n.left??leaf().left),b=operand(n.right??leaf().right),c=n.op==='between'?operand(n.upper??{kind:'constant',value:100}):null;
    content.append(a.root,b.root);if(c)content.append(label(tr('Upper bound','上限','上限'),c.root));readCurrent=()=>({op:n.op,left:a.read(),right:b.read(),...(c?{upper:c.read()}:{})})
   }
  }
  op.onchange=()=>{const old=readCurrent();if(groupOps.includes(op.value)){render({op:op.value,children:old.children?['and','or'].includes(op.value)?old.children:[old]:[old]})}else render({op:op.value,left:old.left,right:old.right,upper:old.upper})};
  root.append(op,content);render(initial);return {root,read:()=>readCurrent()}
 }
 const model=node(initial);host.replaceChildren(model.root);
 return {read(){const expression=model.read();validateExpression(expression);return expression},add(){const expression=model.read();return {op:'and',children:[expression,leaf()]}}}
}
