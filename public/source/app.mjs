import {t as uiText,tr as uiFormat,initLocaleUI,configureChartLocale} from "../i18n/runtime.mjs"
initLocaleUI()
const el=document.getElementById('release-download');
try{
 const r=await fetch('/downloads/current.json',{cache:'no-store',signal:AbortSignal.timeout(10000)});
 if(!r.ok)throw Error('HTTP '+r.status);
 const m=await r.json();
 if(!/^[a-f0-9]{40}$/.test(m.revision)||m.filename!=='charts-polyease-source-'+m.revision+'.zip'||m.checksum!==m.filename+'.sha256'||!(/^[a-f0-9]{64}$/).test(m.sha256))throw Error('Invalid release manifest');
 const zip=document.createElement('a'),sha=document.createElement('a');
 zip.href='/downloads/'+m.filename;zip.textContent=uiText('下载当前部署源代码 ZIP');
 sha.href='/downloads/'+m.checksum;sha.textContent='SHA-256';
 el.replaceChildren(zip,' · ',sha,uiText(' · 版本 ')+m.revision.slice(0,12));
}catch(e){el.textContent=uiText('当前发布清单不可用：')+e.message;}
