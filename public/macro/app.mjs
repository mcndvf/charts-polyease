import {installPullRefresh} from '../pull-refresh.mjs'
import {t as uiText,tr as uiFormat,initLocaleUI,locale} from '../i18n/runtime.mjs';
initLocaleUI();
import {CURRENCIES,endpoint,observations} from "./data.mjs";
const $=id=>document.getElementById(id);let request=0;const cache=new Map();
for(const c of CURRENCIES)$("currency").add(new Option(c,c));
const formatDate=t=>new Date(t).toISOString();
function draw(rows){
 const W=900,H=300,p=45,values=rows.map(x=>x.value),min=Math.min(...values),max=Math.max(...values),range=max-min||1;
 const ns="http://www.w3.org/2000/svg",svg=document.createElementNS(ns,"svg");svg.setAttribute("viewBox","0 0 "+W+" "+H);
 function node(tag,attrs,txt){const e=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(txt)e.textContent=txt;svg.append(e);return e}
 for(let i=0;i<=4;i++){const y=p+i*(H-2*p)/4;node("line",{x1:p,x2:W-p,y1:y,y2:y,stroke:"#425064","stroke-width":".7"});node("text",{x:4,y:y+4,fill:"#9aa9ba","font-size":11},(max-i*(max-min)/4).toPrecision(5))}
 const first=Date.parse(rows[0].date),last=Date.parse(rows.at(-1).date),span=last-first||1;
 const x=r=>p+(W-2*p)*(Date.parse(r.date)-first)/span;
 node("polyline",{points:rows.map(r=>x(r)+","+(H-p-(H-2*p)*(r.value-min)/range)).join(" "),fill:"none",stroke:"#58b6eb","stroke-width":2});
 node("text",{x:p,y:H-14,fill:"#9aa9ba","font-size":11},rows[0].date);node("text",{x:W-p,y:H-14,fill:"#9aa9ba","font-size":11,"text-anchor":"end"},rows.at(-1).date);
 $("chart").replaceChildren(svg)
}
let pending;
function load(signal){
 const currency=$('currency').value;
 if(pending?.id===request&&pending.currency===currency)return pending.promise;
 const id=++request;
 const promise=loadCurrency(currency,id,signal).finally(()=>{if(pending?.id===id)pending=null});
 pending={id,currency,promise};
 return promise;
}
async function loadCurrency(c,id,signal){$("status").textContent=uiText("请求中…");$("load").disabled=true;
 try{let data=cache.get(c);const cached=data&&Date.now()-data.retrievedAt<3600000;if(!cached){const url=endpoint(c);let r;try{r=await fetch("/gateway/ecb/"+c,{signal:signal?AbortSignal.any([signal,AbortSignal.timeout(20000)]):AbortSignal.timeout(20000)});if(!r.ok||r.headers.get("X-Source")!=="ECB statistics")throw Error("Gateway unavailable")}catch{signal?.throwIfAborted();r=await fetch(url,{signal:signal?AbortSignal.any([signal,AbortSignal.timeout(15000)]):AbortSignal.timeout(15000)})}if(!r.ok)throw Error("HTTP "+r.status);const raw=await r.text();const hash=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(raw)))).map(b=>b.toString(16).padStart(2,"0")).join("");const shared=r.headers.get("X-Source")==="ECB statistics";if(shared&&r.headers.get("X-Data-SHA256")!==hash)throw Error(uiText("共享数据校验失败"));data={rows:observations(raw,c),hash,retrievedAt:shared?Date.parse(r.headers.get("X-Retrieved-At")):Date.now(),url,shared};formatDate(data.retrievedAt);if(id===request&&!signal?.aborted)cache.set(c,data)}
 if(id!==request||signal?.aborted)return false;const rows=data.rows,latest=rows.at(-1);$("latest").textContent="1 EUR = "+latest.rawValue+" "+c;draw(rows);
 $("meta").textContent="Source: ECB statistics | "+rows[0].date+" – "+latest.date+" | "+rows.length+uiText(" 条 | 获取时刻 ")+formatDate(data.retrievedAt)+" | SHA-256 "+data.hash+uiText(" | 首次发布时间/修订历史未提供，不用于 point-in-time 回测。");
 const table=$("rows");table.replaceChildren();for(const r of rows.slice(-30).reverse()){const tr=document.createElement("tr");for(const value of [r.date,r.rawValue,r.status]){const td=document.createElement("td");td.textContent=value;tr.append(td)}table.append(tr)}
 $("status").textContent=cached?uiText("已载入缓存（1小时内）"):data.shared?uiText("官方数据已加载（共享网关）"):uiText("官方数据已加载（直连）");
 }catch(e){if(id===request)$("status").textContent=uiText("加载失败：")+e.message;return false}finally{if(id===request)$("load").disabled=false}
}
$("load").onclick=()=>load();$("currency").onchange=()=>{request++;$("load").disabled=false;$("latest").textContent="—";$("chart").replaceChildren();$("rows").replaceChildren();$("meta").textContent="";$("status").textContent=uiText("点击加载官方数据")};

installPullRefresh(document, {locale:()=>locale, timeoutMs:35000, resolve(target){
 const surface=target.closest('#latest,#meta,.macro details,.macro');
 if(!surface||target.closest('#chart'))return null;
 return {surface,key:$('currency').value,refresh:load};
}});
