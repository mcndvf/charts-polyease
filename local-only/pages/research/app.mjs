import {t as uiText,tr as uiFormat,initLocaleUI} from '../i18n/runtime.mjs';
initLocaleUI();
import {FIELDS,validateSnapshot,query,queryAsOf,canonical} from "./engine.mjs";
const $=id=>document.getElementById(id);let bundle=null,p=null,last=null,revision=0;
const extras=[];
function localTime(ms){const d=new Date(ms);return new Date(ms-d.getTimezoneOffset()*60000).toISOString().slice(0,23)}
function clearExtra(){extras.length=0;$("extra-conditions").replaceChildren();$("add-condition").disabled=!p}
$("asof").value=localTime(Date.now());
$("add-condition").onclick=()=>{if(!p||extras.length>=4)return;const row=document.createElement("div"),field=document.createElement("select"),op=document.createElement("select"),value=document.createElement("input"),remove=document.createElement("button");for(const f of FIELDS)field.add(new Option(f,f));for(const v of [">=",">","<=","<","=="])op.add(new Option(v,v));value.type="number";value.step="any";value.value="50";remove.textContent=uiText("删除条件");const item={field,op,value};extras.push(item);remove.onclick=()=>{extras.splice(extras.indexOf(item),1);row.remove();$("add-condition").disabled=false};row.append(field,op,value,remove);$("extra-conditions").append(row);$("add-condition").disabled=extras.length>=4};
for(const f of FIELDS)$("field").add(new Option(f,f));
async function read(file){if(!file||file.size>2e6)throw Error(uiText("请选择小于 2 MB 的 JSON"));return JSON.parse(await file.text())}
async function sha(s){return [...new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s)))].map(x=>x.toString(16).padStart(2,"0")).join("")}
$("snapshot").onchange=async e=>{const id=++revision;try{const next=await read(e.target.files[0]);if(typeof next.payload_json!=="string"||await sha(next.payload_json)!==next.sha256)throw Error(uiText("快照摘要不匹配"));if(id!==revision)return;bundle={payload:JSON.parse(next.payload_json),sha256:next.sha256};p=validateSnapshot(bundle);if(!Number.isFinite(Date.parse(p.retrieved_at))||p.historical_availability_verified!==false)throw Error(uiText("快照缺少可获知时间证据"));clearExtra();$("asof").value=localTime(Math.max(Date.now(),Date.parse(p.retrieved_at)));last=null;$("coverage").textContent="";$("meta").textContent=p.source+" | "+p.asset+" | "+p.rows.length+uiText(" 条 | 导出时间 ")+p.retrieved_at+uiText(" | 来源摘要 ")+bundle.sha256+uiText(" | 历史可获知性未核实");$("status").textContent=uiText("已导入冻结文件（SHA-256 完整性通过，不代表来源签名）");$("run").disabled=false;$("export").disabled=true;$("rows").replaceChildren();$("result").textContent=""}catch(err){if(id!==revision)return;p=null;bundle=null;last=null;clearExtra();$("coverage").textContent="";$("rows").replaceChildren();$("result").textContent="";$("run").disabled=true;$("export").disabled=true;$("status").textContent=err.message}};
function run(plan){
 if(!p)throw Error(uiText("先导入快照"));
 const result=queryAsOf(p,plan),rows=result.rows;
 last={source_sha256:bundle.sha256,engine_version:"charts.stability.query.v2",query:plan,...result};
 $("result").textContent=uiText("匹配 ")+result.matched+" / "+result.total+uiText(" 条记录（非交易回测）");
 $("coverage").textContent=result.coverage.map(c=>c.field+uiText("：有效 ")+c.observed+uiText("，缺失 ")+c.missing).join("；");
 const tbody=$("rows");tbody.replaceChildren();
 for(const r of rows.slice().reverse()){const tr=document.createElement("tr");for(const val of [r.created_at,r.weighted_score,r.bias,r.phase,r.data_quality]){const td=document.createElement("td");td.textContent=val??"—";tr.append(td)}tbody.append(tr)}
 $("export").disabled=false;
}
function fail(e){last=null;$("export").disabled=true;$("rows").replaceChildren();$("coverage").textContent="";$("result").textContent=e.message}
$("run").onclick=()=>{try{
 const conditions=[{field:$("field").value,operator:$("op").value,value:$("value").valueAsNumber},...extras.map(x=>({field:x.field.value,operator:x.op.value,value:x.value.valueAsNumber}))];
 run({asset:p.asset,asOfMs:new Date($("asof").value).getTime(),conditions})
}catch(e){fail(e)}};
$("plan").onchange=async e=>{try{const plan=await read(e.target.files[0]);if(!p||Object.keys(plan).sort().join(",")!=="asset,field,operator,value")throw Error(uiText("无效 AI 查询计划"));query(p,plan);clearExtra();$("field").value=plan.field;$("op").value=plan.operator;$("value").value=plan.value;last=null;$("rows").replaceChildren();$("coverage").textContent="";$("export").disabled=true;$("result").textContent=uiText("AI 计划已载入，请确认条件和截止时间后运行")}catch(err){fail(err)}};
$("export").onclick=async()=>{if(!last)return;const payload={...last,output_sha256:await sha(canonical(last))};const u=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:"application/json"}));const a=document.createElement("a");a.href=u;a.download="stability-research.json";a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)};

