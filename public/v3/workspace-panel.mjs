import {locale} from '../i18n/runtime.mjs';
import {scan} from './scanner.mjs';
import {createDataSession} from './data-session.mjs';
const en=locale==='en',tw=locale==='zh-Hant';
const l=(a,b,c)=>en?a:tw?b:c;
export function mountV3WorkspacePanel({host,openMarket,activeMarket,addWatch}){
 const session=createDataSession();let controller=null,lists=[],listStates=new Map(),loading=false;
 const $=id=>host.querySelector('#'+id);
 const mk=(tag,text,fn)=>{const e=document.createElement(tag);e.textContent=text;if(fn)e.onclick=fn;return e};
 const status=$('v3-panel-status'),output=$('v3-panel-results'),select=$('v3-panel-list');
 function api(route){return fetch('/account/api/'+route,{cache:'no-store'}).then(async r=>{if(!r.ok)throw Error(r.status===401?l('Sign in to load saved lists','登入後載入清單','登录后加载列表'):String(r.status));return r.json()})}
 async function refresh(){
  if(controller)return;
  try{
   const r=await api('session'),headers={'x-charts-session':r.binding};
   const get=async route=>{const x=await fetch('/account/api/'+route,{headers,cache:'no-store'});if(!x.ok)throw Error(String(x.status));return x.json()};
   const [a,b]=await Promise.all([get('v3-lists'),get('v3-rules')]);lists=a.lists;
   const selected=select.value;select.replaceChildren();
   for(const item of lists){const o=mk('option',item.name+' · v'+item.revision);o.value=item.id;select.append(o)}
   if(lists.some(x=>x.id===selected))select.value=selected;
   const inbox=$('v3-panel-events');inbox.replaceChildren();
   for(const e of b.events.slice(0,20)){const a=mk('a',e.coin+' · '+new Date(e.created).toLocaleString()+(e.recovery_kind?' · '+l('Late','遲到','迟到'):''));a.href='/v3/?event='+encodeURIComponent(e.id);inbox.append(a)}
   if(!b.events.length)inbox.textContent=l('No trigger events','尚無觸發事件','暂无触发事件');
   status.textContent=lists.length?l('Saved lists loaded','已載入清單','已加载列表'):l('No saved lists','尚無儲存清單','暂无保存列表');
  }catch(e){lists=[];select.replaceChildren();$('v3-panel-events').replaceChildren();status.textContent=e.message}
  $('v3-panel-run').disabled=!lists.length||!!controller;
 }
 async function run(){
  if(controller)return;
  const list=lists.find(x=>x.id===select.value);if(!list)return;
  controller=new AbortController();const signal=controller.signal;output.replaceChildren();$('v3-panel-run').disabled=true;$('v3-panel-refresh').disabled=true;select.disabled=true;$('v3-panel-stop').disabled=false;
  const key=list.id+':'+list.revision,previous=listStates.get(key)??{},next={...previous};
  try{
   const all=await session.markets(true,signal),scope=list.universe,entries=scope.mode==='native-all'?all:scope.coins.map(coin=>all.find(e=>e.market.coin===coin)??{market:{coin,id:'unavailable:'+coin},unavailable:true});
   const rule={id:list.id,revision:list.revision,evaluationMode:'confirmed',expression:list.expression};
   let processed=0,matched=0,unknown=0;
   await scan(entries,rule,{loader:(e,r)=>{if(e.unavailable)throw Error('market_unavailable');return session.load(e,r,{signal})},signal,previous,concurrency:4,onRow:row=>{
    processed++;if(row.hit===true)matched++;if(row.hit===null)unknown++;
    next[row.market.id]={hit:row.hit};
    const item=mk('article',''),title=mk('button',row.market.coin,()=>openMarket(row.market.coin)),state=mk('span',row.hit===true?l('Matched','符合','符合'):row.hit===false?l('Not matched','不符合','不符合'):l('Unknown','未知','未知'));
    title.disabled=row.market.id.startsWith('unavailable:');
    const detail=mk('details',''),summary=mk('summary',l('Evidence','證據','证据')),pre=mk('pre',JSON.stringify({state:row.state,time:row.time,evidence:row.evidence,coverage:row.coverage,errors:row.errors},null,2));detail.append(summary,pre);
    const watch=mk('button','＋',()=>addWatch(row.market.coin));watch.setAttribute('aria-label',l('Add to watchlist','加入自選','加入自选'));watch.disabled=title.disabled;
    item.dataset.hit=String(row.hit);item.append(title,state,watch,detail);item.hidden=$('v3-panel-matched').checked&&row.hit!==true;output.append(item);
    status.textContent=processed+'/'+entries.length+' · '+l('Matched','符合','符合')+' '+matched+' · '+l('Unknown','未知','未知')+' '+unknown;
   }});
   if(!signal.aborted){listStates.set(key,next);while(listStates.size>30)listStates.delete(listStates.keys().next().value)}
  }catch(e){status.textContent=e.message}finally{controller=null;$('v3-panel-run').disabled=!lists.length;$('v3-panel-refresh').disabled=false;select.disabled=false;$('v3-panel-stop').disabled=true}
 }
 const labels={'v3-panel-title':l('My opportunities','我的機會','我的机会'),'v3-panel-refresh':l('Refresh lists','重新整理清單','刷新列表'),'v3-panel-run':l('Scan','掃描','扫描'),'v3-panel-stop':l('Stop','停止','停止'),'v3-panel-editor':l('Rule editor / research','規則編輯／研究','规则编辑／研究'),'v3-panel-matched-label':l('Matched only','僅符合','仅符合'),'v3-panel-inbox-title':l('Trigger inbox','觸發記錄','触发记录')};
 for(const [id,label] of Object.entries(labels))$(id).textContent=label;
 $('v3-panel-refresh').onclick=refresh;$('v3-panel-run').onclick=run;$('v3-panel-stop').onclick=()=>controller?.abort();
 $('v3-panel-matched').onchange=()=>{for(const item of output.children)item.hidden=$('v3-panel-matched').checked&&item.dataset.hit!=='true'};
 $('v3-panel-editor').onclick=e=>{const item=lists.find(x=>x.id===select.value);e.currentTarget.href=item?'/v3/#list='+encodeURIComponent(item.id):'/v3/#market='+encodeURIComponent(activeMarket())};
 host.addEventListener('toggle',()=>{if(host.open&&!loading){loading=true;void refresh().finally(()=>loading=false)}});
 return {refresh};
}
