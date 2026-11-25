import {t as uiText,tr as uiFormat,initLocaleUI} from '../i18n/runtime.mjs';
initLocaleUI();
import{decode,asOf,compare}from'./engine.mjs';const $=id=>document.getElementById(id),items=new Map();
const d=new Date(Date.now()+1000);$('time').value=new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,19);
$('files').onchange=async e=>{let bad=0;for(const f of e.target.files){try{if(f.size>10e6)throw Error();const a=await decode(JSON.parse(await f.text()));items.set(a.hash,a)}catch{bad++}}$('status').textContent=uiText('有效快照 ')+items.size+uiText('；拒绝 ')+bad;run()};
function row(v){const tr=document.createElement('tr');for(const x of v){const td=document.createElement('td');td.textContent=x;tr.append(td)}$('rows').append(tr)}
function run(){$('rows').replaceChildren();$('delta').textContent='';try{const a=asOf([...items.values()],new Date($('time').value).getTime());if(!a){$('meta').textContent=uiText('该时点无可用冻结快照');return}const p=a.payload;$('meta').textContent=p.members.length+uiText(' 个候选 · 捕获 ')+new Date(p.captured_at_ms).toISOString()+' · SHA-256 '+a.hash;for(const m of p.members){const prefix=[m.wallet_id.slice(0,16)+'…',m.scan_ms===null?'—':new Date(m.scan_ms).toISOString(),m.status];if(!m.positions.length)row([...prefix,'—','—']);else for(const x of m.positions)row([...prefix,x.coin,x.signed_size])}const prev=asOf([...items.values()],p.available_from_ms-1);$('delta').textContent=prev?compare(prev,a).map(x=>x.wallet_id.slice(0,12)+' '+x.coin+' '+x.before+' → '+x.after+' (Δ '+x.delta+')').join(' | ')||uiText('没有可比较的不同扫描记录'):uiText('缺少上一份快照')}catch(e){$('meta').textContent=e.message}}
$('run').onclick=run;

