import {t as uiText,tr as uiFormat,initLocaleUI} from '../i18n/runtime.mjs';
initLocaleUI();
import {decode,asOf} from './engine.mjs';const $=id=>document.getElementById(id),items=new Map();
const d=new Date(Date.now()+1000);$('asof').value=new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,19);
$('files').onchange=async e=>{let bad=0;for(const f of e.target.files){try{if(f.size>150000)throw Error();const a=await decode(JSON.parse(await f.text()));items.set(a.hash,a)}catch{bad++}}$('status').textContent=uiText('有效快照 ')+items.size+uiText('；拒绝 ')+bad;run()};
function run(){const a=asOf([...items.values()],$('asset').value,new Date($('asof').value).getTime());$('rows').replaceChildren();if(!a){$('meta').textContent=uiText('该时间尚无可用快照');return}const p=a.payload;$('meta').textContent=uiText('实际冻结时间 ')+new Date(p.captured_at_ms).toISOString()+' · SHA-256 '+a.hash;for(const r of p.rows){const tr=document.createElement('tr');for(const v of [r.component,r.field,r.value??'—',r.status+' / '+r.source_status,r.provider+' / '+(r.window??'—'),Number.isSafeInteger(r.source_as_of_ms)?new Date(r.source_as_of_ms).toISOString():'—']){const td=document.createElement('td');td.textContent=v;tr.append(td)}$('rows').append(tr)}}
$('run').onclick=run;$('asset').onchange=run;

