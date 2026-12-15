import {t as uiText,tr as uiFormat} from "./i18n/runtime.mjs"
import {indicatorDefinitions,indicatorFields} from './indicators.mjs';
import {guideFor} from './indicator-guide.mjs';
export function extraConditionForm(container,button,{cross=false}={}){
 const items=[];
 button.onclick=()=>{
  if(items.length>=4)return;
  const row=document.createElement('div'),indicator=document.createElement('select'),params=document.createElement('input'),field=document.createElement('select'),op=document.createElement('select'),threshold=document.createElement('input'),remove=document.createElement('button');
  indicator.add(new Option(uiText('收盘价'),'close'));for(const [k,d] of Object.entries(indicatorDefinitions))if(k!=='MA')indicator.add(new Option((guideFor(k)?.label??d.title)+' · '+k,k));
  for(const [k,v] of [['gte','≥'],['lte','≤'],...(cross?[['crossUp',uiText('向上穿越')],['crossDown',uiText('向下穿越')]]:[])])op.add(new Option(v,k));
  threshold.type='number';threshold.step='any';threshold.required=true;threshold.value='0';params.size=12;remove.type='button';remove.textContent=uiText('删除条件');
  const read=()=>params.value.trim()?params.value.split(',').map(Number):[];
  const update=reset=>{if(reset)params.value=(indicatorDefinitions[indicator.value]?.params??[]).join(',');params.disabled=indicator.value==='close'||indicatorDefinitions[indicator.value]?.max===0;try{field.replaceChildren(...indicatorFields(indicator.value,read()).map(x=>new Option(x==='close'?uiText('收盘价'):x,x)));params.setCustomValidity('')}catch(e){field.replaceChildren();params.setCustomValidity(e.message)}};
  indicator.onchange=()=>update(true);params.oninput=()=>update(false);update(true);
  const item={read:()=>({indicator:indicator.value,params:read(),field:field.value,op:op.value,threshold:threshold.valueAsNumber})};
  remove.onclick=()=>{items.splice(items.indexOf(item),1);row.remove();button.disabled=false};items.push(item);
  for(const [name,node] of [[uiText('指标'),indicator],[uiText('参数'),params],[uiText('字段'),field],[uiText('条件'),op],[uiText('阈值'),threshold]]){const label=document.createElement('label');label.append(name+' ',node);row.append(label)}
  row.append(remove);container.append(row);button.disabled=items.length>=4;
 };
 return ()=>items.map(x=>x.read());
}
