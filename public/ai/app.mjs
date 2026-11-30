import {explicitStudyOperation} from './task-router.mjs';
import {t as uiText,tr as uiFormat,initLocaleUI} from '../i18n/runtime.mjs';
initLocaleUI();
import {comprehensiveReport} from './report.mjs';
import {CURRENCIES,observations} from '../macro/data.mjs';
import {mountMarketPicker,entryLabel} from '../market-picker.mjs';
import {cryptoResearch} from './crypto.mjs';
import {calculate,OPERATIONS} from './engine.mjs';
import {loadStudy,runStudy,STUDY_OPERATIONS} from './study.mjs';
import {indicatorDefinitions,indicatorFields} from '../indicators.mjs';
const $=id=>document.getElementById(id);
let study=null,studyResult=null,revision=0;
const cryptoPicker=mountMarketPicker($('coin'));
function studyTable(headers,rows){
 const table=document.createElement('table'),thead=document.createElement('thead'),tbody=document.createElement('tbody');
 const makeRow=(tag,values)=>{const row=document.createElement('tr');for(const v of values){const cell=document.createElement(tag);cell.textContent=v??'—';row.append(cell)}return row};
 thead.append(makeRow('th',headers));for(const row of rows)tbody.append(makeRow('td',row));table.append(thead,tbody);$('study-table').replaceChildren(table)
}

for(const [key,d] of Object.entries(indicatorDefinitions))if(key!=='MA'&&indicatorFields(key,d.params).length)$('study-indicator').add(new Option(d.title,key));
$('study-indicator').value='RSI';
function fields(reset=false){
 const key=$('study-indicator').value;
 if(reset)$('study-params').value=(indicatorDefinitions[key]?.params??[]).join(',');
 $('study-params').disabled=key==='close'||indicatorDefinitions[key]?.max===0;
 const prev=$('study-field').value;
 try{const names=indicatorFields(key,params());$('study-field').replaceChildren(...names.map(x=>new Option(x,x)));if(names.includes(prev))$('study-field').value=prev;$('study-params').setCustomValidity('')}
 catch(e){$('study-field').replaceChildren();$('study-params').setCustomValidity(e.message)}
}
function params(){return $('study-params').value.trim()?$('study-params').value.split(',').map(Number):[]}
$('study-indicator').onchange=()=>fields(true);$('study-params').oninput=()=>fields();fields();
$('study-file').onchange=async e=>{const id=++revision;study=studyResult=null;$('study-table').replaceChildren();$('study-export').disabled=true;$('result').textContent='';$('meta').textContent='';try{const f=e.target.files[0];if(!f||f.size>8e6)throw Error(uiText('请选择8 MB以内文件'));const x=await loadStudy(await f.text());if(id!==revision)return;study=x;$('study-status').textContent=x.snapshots.length+uiText(' 个资产 · ')+new Date(x.availableFromMs).toISOString()+' · SHA-256 '+x.hash}catch(e){if(id===revision)$('study-status').textContent=e.message}};
$('study-export').onclick=()=>{if(!studyResult||!study)return;const url=URL.createObjectURL(new Blob([JSON.stringify({raw_input:study.raw,report:studyResult},null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='charts-ai-study.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};

for(const c of CURRENCIES)$('currency').add(new Option(c,c));
$('source').onchange=()=>{const crypto=$('source').value==='crypto',local=$('source').value==='local';$('ecb-currency').hidden=crypto||local;$('crypto-coin').hidden=$('crypto-period').hidden=!crypto;$('local-study').hidden=!local;studyResult=null;$('study-table').replaceChildren();$('study-export').disabled=true;$('result').textContent='';$('meta').textContent='';$('status').textContent='';};
$('plan').onclick=async()=>{$('plan').disabled=true;$('op').value='';$('plan-status').textContent=uiText('AI 规划中…');try{const question=$('question').value,explicit=question.length<=200&&new TextEncoder().encode(question).length<=600?explicitStudyOperation(question):null;let p;if(explicit)p={op:explicit,planner:'explicit-task-router'};else{const r=await fetch('/gateway/ai/plan',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question}),signal:AbortSignal.timeout(15000)});if(!r.ok)throw Error(uiText('AI 暂不可用 HTTP ')+r.status);p=await r.json();}if([...OPERATIONS,...STUDY_OPERATIONS].includes(p.op))$('op').value=p.op;$('plan-status').textContent=(p.planner==='explicit-task-router'?uiText('明确任务词路由'):p.model)+' · '+(p.op==='unknown'?uiText('无法识别；可手动选择'):uiText('请核对查询类型，再确认执行'))}catch(e){$('plan-status').textContent=e.message}finally{$('plan').disabled=false}};
$('execute').onclick=async()=>{const op=$('op').value,c=$('currency').value,n=$('window').valueAsNumber;$('execute').disabled=true;$('study-table').replaceChildren();$('result').textContent='';$('meta').textContent='';$('status').textContent=uiText('查询中…');try{
 if($('source').value==='local'){
  studyResult=null;$('study-export').disabled=true;
  const settings=op==='screen'?{indicator:$('study-indicator').value,params:params(),field:$('study-field').value,op:$('study-op').value,threshold:$('study-op').value==='all'?null:$('study-threshold').valueAsNumber,direction:$('study-dir').value}:{strategyFamily:$('study-family').value,capital:$('study-capital').valueAsNumber,trainBars:$('study-train').valueAsNumber,testBars:$('study-test').valueAsNumber,feeBps:$('study-fee').valueAsNumber,slippageBps:$('study-slip').valueAsNumber,stopPct:0,targetPct:0,ambiguity:'reject'};
  studyResult=runStudy(study,op,settings);
  const {result}=studyResult;
  if(op==='screen')studyTable([uiText('市场'),uiText('周期'),uiText('筛选值')],result.matches.map(x=>[x.market,x.period,x.value===null?uiText('缺失'):x.value]));
  else studyTable([uiText('样本外窗口'),uiText('策略收益'),uiText('买入持有收益')],result.folds.map(f=>[f.fold,(f.strategy.totalReturn*100).toFixed(2)+'%',(f.benchmark.totalReturn*100).toFixed(2)+'%']));

  $('result').textContent=JSON.stringify(op==='screen'?result:{oos:result.oos,folds:result.folds.map(f=>({fold:f.fold,test:f.test,strategyReturn:f.strategy.totalReturn,benchmarkReturn:f.benchmark.totalReturn})),selections:result.selections},null,2);
  $('meta').textContent=studyResult.limitations+' · SHA-256 '+study.hash;
  $('status').textContent=uiText('确定性计算完成；完整底层记录可导出');$('study-export').disabled=false;return;
 }
 if($('source').value==='crypto'){
  const selected=cryptoPicker.entries().find(e=>e.coin===$('coin').value);if(!selected)throw Error('Market unavailable');
  const x=await cryptoResearch({coin:selected.coin,knownMarkets:new Set(cryptoPicker.entries().map(e=>e.coin)),period:$('period').value,n,op});
  $('result').textContent=JSON.stringify(x.result,null,2);$('meta').textContent=entryLabel(selected)+' · '+x.source+' · '+x.period+' · '+x.retrievedAt+' · SHA-256 '+x.sha256+uiText(' · 排除进行中 ')+x.excludedOpen+' · '+x.semantics;
  $('status').textContent=uiText('确定性计算完成')+(x.result.count<n?uiText('（实际观察数不足）'):'');return;
 }
 const r=await fetch('/gateway/ecb/'+c,{signal:AbortSignal.timeout(20000)});if(!r.ok||r.headers.get('X-Source')!=='ECB statistics')throw Error(uiText('官方数据不可用'));
 const raw=await r.text();const hash=[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(raw)))].map(x=>x.toString(16).padStart(2,'0')).join('');if(hash!==r.headers.get('X-Data-SHA256'))throw Error(uiText('原始数据摘要不匹配'));
 const v=calculate(observations(raw,c),op,n);$('result').textContent=JSON.stringify(v,null,2);$('meta').textContent=uiText('ECB statistics · 每 EUR 对应 ')+c+uiText(' · 获取 ')+r.headers.get('X-Retrieved-At')+' · SHA-256 '+hash;$('status').textContent=uiText('确定性计算完成')+(v.count<n?uiText('（实际观察数不足所选窗口）'):'');
 }catch(e){$('status').textContent=e.message}finally{$('execute').disabled=false}};


$('study-report').onclick=()=>{studyResult=null;$('study-export').disabled=true;$('study-table').replaceChildren();$('result').textContent='';$('meta').textContent='';try{
 if(!study)throw Error(uiText('请先导入冻结文件'));
 const screen={indicator:$('study-indicator').value,params:params(),field:$('study-field').value,op:$('study-op').value,threshold:$('study-op').value==='all'?null:$('study-threshold').valueAsNumber,direction:$('study-dir').value};
 const backtest={strategyFamily:$('study-family').value,capital:$('study-capital').valueAsNumber,trainBars:$('study-train').valueAsNumber,testBars:$('study-test').valueAsNumber,feeBps:$('study-fee').valueAsNumber,slippageBps:$('study-slip').valueAsNumber,stopPct:0,targetPct:0,ambiguity:'reject',continuous:true};
 const r=comprehensiveReport(study,{screen,backtest});studyResult=r;
 studyTable([uiText('相关性'),...r.correlation.assets],r.correlation.assets.map((a,i)=>[a,...r.correlation.matrix[i].map(x=>x===null?uiText('缺失'):x.toFixed(4))]));
 $('result').textContent=JSON.stringify({screen:r.screen,oos:r.backtest.oos,continuous:{strategyReturn:r.backtest.continuous.strategy.totalReturn,benchmarkReturn:r.backtest.continuous.benchmark.totalReturn,maxDrawdown:r.backtest.continuous.strategy.maxDrawdown},correlation:r.correlation,limitations:r.limitations},null,2);
 $('meta').textContent=uiText('冻结输入 SHA-256 ')+r.rawSha256;$('status').textContent=uiText('综合研究报告完成（不上传）');$('study-export').disabled=false;
 }catch(e){$('status').textContent=e.message}};
