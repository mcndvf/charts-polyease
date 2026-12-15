import {installPullRefresh} from '../pull-refresh.mjs'
import {mountStandaloneIdle,pageSleeping} from '../idle-session.mjs'
import {t as uiText,tr as uiFormat,initLocaleUI} from '../i18n/runtime.mjs';
initLocaleUI();
import {mountMarketPicker,typeLabel} from '../market-picker.mjs';
import {extraConditionForm} from '../condition-form.mjs';
import {indicatorDefinitions,indicatorFields} from "../indicators.mjs";
import {guideFor} from "../indicator-guide.mjs";
const $=id=>document.getElementById(id);
const extras=extraConditionForm($("extra-conditions"),$("add-condition"),{cross:true});
const q=new URLSearchParams(location.search);if(q.get("coin"))$("coin").value=q.get("coin");if([...$("period").options].some(o=>o.value===q.get("period")))$("period").value=q.get("period");
mountMarketPicker($('coin'));
async function api(path,body){const r=await fetch("/api/alerts/"+path,body?{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)}:{signal:AbortSignal.timeout(8000)});if(!r.ok){let error="HTTP "+r.status;try{error=(await r.json()).error||error}catch{}throw Error(error)}return r.json()}
function render(id,items,make){const e=$(id);e.replaceChildren();for(const x of items){const a=document.createElement("article");const lines=make(x);const b=document.createElement("b");b.textContent=lines[0];const s=document.createElement("small");s.textContent=lines[1];a.append(b,s);if(lines[2])a.append(lines[2]);e.append(a)}if(!items.length)e.textContent=uiText("暂无记录")}
function stopButton(id){const b=document.createElement("button");b.textContent=uiText("停止规则");b.onclick=async()=>{b.disabled=true;try{const r=await api("stop",{id});$("message").textContent=r.stopped?uiText("规则已停止；历史证据保留"):uiText("规则已停止或不存在");await refresh()}catch(e){$("message").textContent=e.message;b.disabled=false}};return b}
function eventLink(id){const a=document.createElement("a");a.href="/alerts/trigger.html?id="+encodeURIComponent(id);a.textContent=uiText("查看触发图表与冻结证据");return a}
const localAlerts=['127.0.0.1','localhost','[::1]'].includes(location.hostname);
let refreshing
function refresh(){
 if(!refreshing)refreshing=readAlerts().finally(()=>{refreshing=null})
 return refreshing
}
async function readAlerts(){if(pageSleeping())return false;if(!localAlerts){$('status').textContent=uiText("公共版后台提醒未启用；需要自托管提醒服务。");$('create').disabled=true;return}try{const [s,rules,events]=await Promise.all([api("status"),api("rules"),api("events")]);$("status").textContent=uiText("自托管服务在线 · ")+(s.enabled?uiText("数据采集已启用"):uiText("数据采集未启用"))+" · "+s.delivery+(s.lastError?" · "+s.lastError:"");$("create").disabled=!s.enabled;render("rules",rules,r=>[r.config.coin+" · "+typeLabel(r.config.coin)+" "+r.config.period+" · "+r.config.indicator+" "+r.config.op+" "+r.config.threshold+(r.config.extraConditions?" · "+r.config.combine+" "+(1+r.config.extraConditions.length)+uiText(" 项"):""),uiText("规则 ID ")+r.id,stopButton(r.id)]);render("events",events,r=>[r.evidence.rule.coin+" · "+typeLabel(r.evidence.rule.coin)+" · "+r.evidence.value+" · "+new Date(r.evidence.closedAt).toISOString(),r.status+" · "+r.evidence.engineVersion+" · "+r.evidence.inputSha256+(r.evidence.late?uiText(" · 延迟补发"):""),eventLink(r.id)]);return true}catch(e){$("status").textContent=uiText("公共版后台提醒未启用；需要自托管提醒服务。");$("create").disabled=true;return false}}
for(const [name,config] of Object.entries(indicatorDefinitions)){
 if(name!=="MA"&&indicatorFields(name,config.params).length)$("indicator").add(new Option((guideFor(name)?.label??config.title)+" · "+(name==="SMA"?"SMA":name),name))
}
function updateFields(reset=false){
 const name=$("indicator").value,config=indicatorDefinitions[name];
 if(reset)$("params").value=(config?.params??[]).join(",");
 $("params").disabled=name==="close"||config?.max===0;
 const prev=$("field").value;
 try{
  const params=$("params").value.trim()?$("params").value.split(",").map(Number):[];
  const fields=indicatorFields(name,params);
  $("field").replaceChildren(...fields.map(v=>new Option(v,v)));
  if(fields.includes(prev))$("field").value=prev;
  $("params").setCustomValidity("");
 }catch(e){$("field").replaceChildren();$("params").setCustomValidity(e.message)}
}
$("indicator").onchange=()=>updateFields(true);
$("params").oninput=()=>updateFields();
updateFields(true);
$("form").onsubmit=async e=>{e.preventDefault();try{const indicator=$("indicator").value,extraConditions=extras();await api("rules",{coin:$("coin").value.trim(),period:$("period").value,indicator,params:indicator==="close"||!$("params").value.trim()?[]:$("params").value.split(",").map(Number),field:$("field").value,op:$("op").value,threshold:$("threshold").valueAsNumber,...(extraConditions.length?{extraConditions,combine:$("combine").value}:{})});$("message").textContent=uiText("提醒已创建");await refresh()}catch(e){$("message").textContent=e.message}};
$("refresh").onclick=refresh;refresh();let idlePoll=localAlerts?setInterval(refresh,30000):null;mountStandaloneIdle({t:uiText,onPause(){clearInterval(idlePoll);idlePoll=null},onResume(){if(localAlerts){void refresh();idlePoll=setInterval(refresh,30000)}}});


if(localAlerts)installPullRefresh(document,{locale:()=>document.documentElement.lang,resolve(target){
 const surface=target.closest('#rules,#events');
 return surface&&!pageSleeping()?{surface,key:'alerts',refresh}:null;
}});
