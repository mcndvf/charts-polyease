import {mountIANavigation} from '../ia-navigation.mjs'
import {t as uiText,tr as uiFormat,initLocaleUI} from '../i18n/runtime.mjs';
initLocaleUI();
import {CURRENCIES,observations} from '../macro/data.mjs';const $=id=>document.getElementById(id);
for(const c of CURRENCIES)$('currency').add(new Option(c,c));
const d=new Date();$('time').value=new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,19);
async function loadCoverage(){try{const r=await fetch('/gateway/archive/status',{signal:AbortSignal.timeout(8000)});const x=await r.json();$('coverage').textContent=x.disabled?uiText('归档未启用'):(x.series??[]).map(s=>s.currency+' '+s.captures+uiText('份，起始 ')+new Date(s.firstCapture).toISOString()).join(' | ')}catch{$('coverage').textContent=uiText('归档状态不可用')}}
void loadCoverage();
$('load').onclick=async()=>{$('load').disabled=true;$('rows').replaceChildren();$('meta').textContent='';try{const c=$('currency').value,t=new Date($('time').value).getTime();if(!Number.isSafeInteger(t))throw Error(uiText('时间无效'));const r=await fetch('/gateway/archive/'+c+'?asof='+t,{signal:AbortSignal.timeout(10000)});if(!r.ok)throw Error(uiText('该时点没有已捕获快照'));const raw=await r.text(),hash=[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(raw)))].map(x=>x.toString(16).padStart(2,'0')).join('');if(hash!==r.headers.get('X-Data-SHA256')||Date.parse(r.headers.get('X-Captured-At'))>t)throw Error(uiText('摘要或时间校验失败'));$('meta').textContent=uiText('ECB statistics · 捕获 ')+r.headers.get('X-Captured-At')+uiText(' · 获取 ')+r.headers.get('X-Retrieved-At')+' · SHA-256 '+hash;for(const x of observations(raw,c).slice().reverse()){const tr=document.createElement('tr');for(const v of [x.date,x.rawValue,x.status]){const td=document.createElement('td');td.textContent=v;tr.append(td)}$('rows').append(tr)}$('status').textContent=uiText('冻结快照校验通过')}catch(e){$('status').textContent=e.message}finally{$('load').disabled=false}};

mountIANavigation()
