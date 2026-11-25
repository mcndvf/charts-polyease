import {t as uiText,tr as uiFormat,initLocaleUI} from '../i18n/runtime.mjs';
initLocaleUI();
import {loadStudy} from '../ai/study.mjs';
import {decode} from './engine.mjs';
import {loadArchive} from '../archive/engine.mjs';
import {indicatorDefinitions,indicatorFields} from '../indicators.mjs';
import {jointScreen} from './joint.mjs';
const $=id=>document.getElementById(id),data={snapshots:[],chains:[],archives:[]},raw={},rev={};let report;
function clear(){$('rows').replaceChildren();$('summary').textContent='';$('export').disabled=true;report=null}
const localTime=t=>{const d=new Date(t);return new Date(t-d.getTimezoneOffset()*60000).toISOString().slice(0,23)};
$('asof').value=localTime(Date.now());
for(const [k,d] of Object.entries(indicatorDefinitions))if(k!=='MA')$('indicator').add(new Option(d.title,k));
const params=()=>$('params').value.trim()?$('params').value.split(',').map(Number):[];
function fields(reset=false){if(reset)$('params').value=(indicatorDefinitions[$('indicator').value]?.params??[]).join(',');try{$('field').replaceChildren(...indicatorFields($('indicator').value,params()).map(x=>new Option(x,x)))}catch(e){$('field').replaceChildren()}}
$('indicator').onchange=()=>fields(true);$('params').oninput=()=>fields();fields(true);
for(const [id,key,limit,bytes,parse] of [['prices','snapshots',1,8e6,async text=>(await loadStudy(text)).snapshots],['chain','chains',24,4e6,async text=>decode(JSON.parse(text))],['archive','archives',24,96e6,async text=>loadArchive(JSON.parse(text))]]){
 $(id).onchange=async e=>{const n=rev[key]=(rev[key]??0)+1;clear();data[key]=[];delete raw[key];try{const fs=[...e.target.files];if(!fs.length||fs.length>limit||fs.reduce((n,f)=>n+f.size,0)>bytes)throw Error(uiText('文件数量或大小超限'));const texts=await Promise.all(fs.map(f=>f.text())),values=await Promise.all(texts.map(parse));if(rev[key]!==n)return;data[key]=key==='snapshots'?values[0]:values;raw[key]=texts;
 if(key==='chains'){$('chain-field').replaceChildren(...[...new Set(data.chains.flatMap(x=>x.payload.rows.map(r=>r.component+'|'+r.field)))].sort().map(v=>new Option(v,v)))}
 $('asof').value=localTime(Date.now());$('status').textContent=uiText('行情 ')+data.snapshots.length+uiText(' / 链上 ')+data.chains.length+uiText(' / 归档 ')+data.archives.length;
 }catch(err){if(rev[key]===n)$('status').textContent=err.message}};
}
$('run').onclick=()=>{clear();try{if(!data.snapshots.length||!data.chains.length||!data.archives.length)throw Error(uiText('请导入三类文件'));const [component,field]=$('chain-field').value.split('|');
 const r=jointScreen(data,{asOfMs:new Date($('asof').value).getTime(),maxAgeMs:$('age').valueAsNumber*60000,technical:{indicator:$('indicator').value,params:params(),field:$('field').value,op:$('tech-op').value,threshold:$('tech-value').valueAsNumber},chain:{component,field,op:$('chain-op').value,threshold:$('chain-value').valueAsNumber},derivative:{field:$('deriv-field').value,op:$('deriv-op').value,threshold:$('deriv-value').valueAsNumber},mode:$('mode').value});
 report=r;$('summary').textContent=uiText('匹配 ')+r.matched+' / '+r.results.length+uiText('；缺失及超龄均不计满足');
 for(const x of r.results){const tr=document.createElement('tr');for(const v of [x.market,...x.fields.map(f=>(f.value??uiText('缺失'))+' ('+(f.hit===null?uiText('未知'):f.hit?uiText('满足'):uiText('不满足'))+')'),x.matched?uiText('是'):uiText('否')]){const td=document.createElement('td');td.textContent=v;tr.append(td)}$('rows').append(tr)}$('export').disabled=false
 }catch(e){$('summary').textContent=e.message}};
$('export').onclick=()=>{if(!report)return;const u=URL.createObjectURL(new Blob([JSON.stringify({report,raw_inputs:raw},null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=u;a.download='joint-research.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)};
