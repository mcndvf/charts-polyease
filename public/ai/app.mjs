import {CURRENCIES,observations} from '../macro/data.mjs';
import {cryptoResearch} from './crypto.mjs';
import {calculate} from './engine.mjs';
const $=id=>document.getElementById(id);
for(const c of CURRENCIES)$('currency').add(new Option(c,c));
$('source').onchange=()=>{const crypto=$('source').value==='crypto';$('ecb-currency').hidden=crypto;$('crypto-coin').hidden=$('crypto-period').hidden=!crypto;$('result').textContent='';$('meta').textContent='';$('status').textContent='';};
$('plan').onclick=async()=>{$('plan').disabled=true;$('op').value='';$('plan-status').textContent='AI 规划中…';try{const r=await fetch('/gateway/ai/plan',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question:$('question').value}),signal:AbortSignal.timeout(15000)});if(!r.ok)throw Error('AI 暂不可用 HTTP '+r.status);const p=await r.json();if(['latest','change','range'].includes(p.op))$('op').value=p.op;$('plan-status').textContent=p.model+' · '+(p.op==='unknown'?'无法识别；可手动选择':'请核对查询类型，再确认执行')}catch(e){$('plan-status').textContent=e.message}finally{$('plan').disabled=false}};
$('execute').onclick=async()=>{const op=$('op').value,c=$('currency').value,n=$('window').valueAsNumber;$('execute').disabled=true;$('result').textContent='';$('meta').textContent='';$('status').textContent='查询中…';try{
 if($('source').value==='crypto'){
  const x=await cryptoResearch({coin:$('coin').value,period:$('period').value,n,op});
  $('result').textContent=JSON.stringify(x.result,null,2);$('meta').textContent=x.source+' · '+x.period+' · '+x.retrievedAt+' · SHA-256 '+x.sha256+' · 排除进行中 '+x.excludedOpen+' · '+x.semantics;
  $('status').textContent='确定性计算完成'+(x.result.count<n?'（实际观察数不足）':'');return;
 }
 const r=await fetch('/gateway/ecb/'+c,{signal:AbortSignal.timeout(20000)});if(!r.ok||r.headers.get('X-Source')!=='ECB statistics')throw Error('官方数据不可用');
 const raw=await r.text();const hash=[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(raw)))].map(x=>x.toString(16).padStart(2,'0')).join('');if(hash!==r.headers.get('X-Data-SHA256'))throw Error('原始数据摘要不匹配');
 const v=calculate(observations(raw,c),op,n);$('result').textContent=JSON.stringify(v,null,2);$('meta').textContent='ECB statistics · 每 EUR 对应 '+c+' · 获取 '+r.headers.get('X-Retrieved-At')+' · SHA-256 '+hash;$('status').textContent='确定性计算完成'+(v.count<n?'（实际观察数不足所选窗口）':'');
 }catch(e){$('status').textContent=e.message}finally{$('execute').disabled=false}};

