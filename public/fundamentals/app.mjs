import {t as uiText,tr as uiFormat,initLocaleUI} from '../i18n/runtime.mjs';
initLocaleUI();
import{importCompanyFacts}from'../data/sec-edgar.mjs';const $=id=>document.getElementById(id);let dataset=null;
$('asof').value=new Date().toISOString().slice(0,10);
let generation=0;
function display(p){dataset=p;const names=[...new Set(p.observations.map(r=>r.taxonomy+':'+r.concept))].sort();$('concept').replaceChildren(...names.map(n=>new Option(n,n)));$('status').textContent=p.entityName+' · CIK '+p.cik+' · '+p.observations.length+uiText(' 条申报事实');render()}
function clear(e){dataset=null;$('status').textContent=e.message;$('concept').replaceChildren();$('rows').replaceChildren();$('meta').textContent='';$('provenance').textContent=''}
$('file').onchange=async e=>{const id=++generation;try{const f=e.target.files[0];if(!f||f.size>30e6)throw Error(uiText('文件过大'));const p=importCompanyFacts(await f.text());if(id!==generation)return;display(p);$('provenance').textContent=uiText('本地文件 · 来源未经独立验证')}catch(e){if(id===generation)clear(e)}};
$('official').onclick=async()=>{const id=++generation;$('official').disabled=true;$('status').textContent=uiText('查询 SEC…');try{
 const input=$('cik').value.trim();if(!/^\d{1,10}$/.test(input)||Number(input)===0)throw Error(uiText('CIK 无效'));const cik=input.padStart(10,'0');
 const r=await fetch('/gateway/sec/'+cik,{signal:AbortSignal.timeout(30000)});if(!r.ok||r.headers.get('X-Source')!=='SEC EDGAR'){
  let code;try{code=(await r.json()).code}catch{}
  if(code==='sec_disabled')throw Error(uiText('SEC 官方查询尚未启用（等待管理员确认联系邮箱）。可导入本地 SEC Company Facts JSON 继续查看。'));
  throw Error(uiText('官方网关暂不可用 HTTP ')+r.status+uiText('。可导入本地 SEC Company Facts JSON 继续查看。'));
 }
 const raw=await r.text();const hash=[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(raw)))].map(v=>v.toString(16).padStart(2,'0')).join('');
 if(hash!==r.headers.get('X-Data-SHA256'))throw Error(uiText('数据摘要不匹配'));
 const p=importCompanyFacts(raw);if(p.cik!==cik)throw Error(uiText('公司身份不一致'));if(id!==generation)return;display(p);$('provenance').textContent='SEC EDGAR · '+r.headers.get('X-Retrieved-At')+' · SHA-256 '+hash;
 }catch(e){if(id===generation)clear(e)}finally{$('official').disabled=false}};

function render(){if(!dataset)return;const n=$('concept').value,date=$('asof').value;const rows=dataset.observations.filter(r=>r.taxonomy+':'+r.concept===n&&r.publicationDate<=date).sort((a,b)=>b.publicationDate.localeCompare(a.publicationDate)||b.periodEnd.localeCompare(a.periodEnd));$('meta').textContent=uiText('符合条件 ')+rows.length+uiText(' 条 · 最多展示最近 500 条 · 日级申报时间，非盘中回测证据');const body=$('rows');body.replaceChildren();for(const r of rows.slice(0,500)){const tr=document.createElement('tr');for(const v of [r.publicationDate,r.periodStart??'—',r.periodEnd,r.value,r.unit,r.form,r.accession]){const td=document.createElement('td');td.textContent=v;tr.append(td)}body.append(tr)}};
$('filter').onclick=render;$('concept').onchange=render;$('asof').onchange=render;

