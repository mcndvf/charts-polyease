import {sidebarPresets,evidenceLines} from './sidebar-presets.mjs';
import {mountMarketPicker,typeLabel} from '../market-picker.mjs';
import {isSpotMarket} from '../market.mjs';
import {describeMarket} from '../market-catalog.mjs';
import {iconLabel} from '../asset-icon.mjs';
import {locale,baseLocale,translateEnglish,confirmUI} from '../i18n/runtime.mjs';
import {mountRuleEditor} from './rule-editor.mjs';
import {periods,requiresPerpetual} from './rules.mjs';
import {scan} from './scanner.mjs';
import {createDataSession} from './data-session.mjs';
const en=baseLocale(locale)==='en',tw=locale==='zh-Hant';
const l=(a,b,c)=>en?translateEnglish(a,locale):tw?b:c;
export function mountV3WorkspacePanel({host,openMarket,activeMarket,activePeriod=()=> '1h',getWatch=()=>[],addWatch}){
 const session=createDataSession({includeSpot:true,includeHIP3:true});let controller=null,lists=[],listStates=new Map(),loading=false,editing=null,editor=null,saving=false;
 const $=id=>host.querySelector('#'+id);
 const mk=(tag,text,fn)=>{const e=document.createElement(tag);e.textContent=text;if(fn)e.onclick=fn;return e};
 const picker=mountMarketPicker($('v3-panel-coins'),{multiple:true});
 const scopePick=document.createElement('select');scopePick.setAttribute('aria-label',l('Market scope','市場範圍','市场范围'));for(const [v,label] of [['native-all',l('Native perpetuals','原生永續','原生永续')],['spot-all',l('Spot','現貨','现货')],['perp-all',l('All perpetuals','全部永續','全部永续')],['market-all',l('All markets','全部市場','全部市场')]])scopePick.add(new Option(label,v));$('v3-panel-all').closest('label').after(scopePick);
 const status=$('v3-panel-status'),output=$('v3-panel-results'),select=$('v3-panel-list');
 const presets=()=>sidebarPresets(activePeriod())
 function populate(selected=select.value){select.replaceChildren();for(const p of presets()){const o=new Option(p.label+' · '+(Object.hasOwn(periods,activePeriod())?activePeriod():'1h'),p.id);select.append(o)}for(const item of lists)select.append(new Option(item.name+' · v'+item.revision,item.id));if([...select.options].some(x=>x.value===selected))select.value=selected}
 populate();$('v3-panel-run').disabled=false;

 async function api(route,body){
  const base='/account/api/',auth=await fetch(base+'session',{cache:'no-store'});if(!auth.ok)throw Error(l('Sign in to load saved lists','登入後載入清單','登录后加载列表'));
  const {binding}=await auth.json();if(!binding)throw Error('Session unavailable');
  const headers={'x-charts-session':binding},options={headers,cache:'no-store'};
  if(body!==undefined){options.method='POST';headers['Content-Type']='application/json';options.body=JSON.stringify(body)}
  const response=await fetch(base+route,options),data=await response.json();if(!response.ok)throw Error(data.error??String(response.status));return data
 }
 function edit(item=null){
  editing=item?{id:item.id,revision:item.revision}:null;
  $('v3-panel-name').value=item?.name??'';
  $('v3-panel-all').checked=!!item&&item.universe.mode!=='explicit';scopePick.value=item?.universe.mode==='explicit'?'native-all':item?.universe.mode??'native-all';$('v3-panel-coins').value=item?.universe.coins?.join(',')??(item?'':activeMarket());
  $('v3-panel-coins').disabled=$('v3-panel-all').checked;
  const p=activePeriod(),period=Object.hasOwn(periods,p)?p:'1h';
  const expression=item?.expression??{op:'gt',left:{kind:'close',period},right:{kind:'constant',value:0}};
  editor=mountRuleEditor($('v3-panel-rule-tree'),expression,()=>locale);
  $('v3-panel-inline').hidden=false;host.closest('.watch')?.classList.add('v3-editing');
  $('v3-panel-inline-status').textContent=item?'v'+item.revision:l('New draft; set your threshold','新草稿；請設定閾值','新草稿；请设置阈值')
 }
 function closeEditor(){$('v3-panel-inline').hidden=true;host.closest('.watch')?.classList.remove('v3-editing');editing=null;editor=null}
 async function saveInline(draft=false){
  if(!editor||saving)return;
  saving=true;const msg=$('v3-panel-inline-status');
  try{
   const expression=editor.read(),coins=[...new Set($('v3-panel-coins').value.split(',').map(x=>x.trim()).filter(Boolean))],all=$('v3-panel-all').checked;
   if(draft){
    if(all||!coins.length||coins.length>4)throw Error(l('Reminder draft requires 1–4 explicit markets','提醒草稿須明確指定1–4個標的','提醒草稿须明确指定1–4个标的'));
    await api('v3-rules',{rule:{id:'workspace-draft',revision:1,evaluationMode:'confirmed',expression},coins});
    msg.textContent=l('Confirmed-mode draft saved; not enabled','已儲存收盤確認草稿；尚未啟用','已保存收盘确认草稿；尚未启用');await refresh();return
   }
   const body={...(editing??{revision:0}),name:$('v3-panel-name').value.trim(),expression,universe:all?{mode:scopePick.value}:{mode:'explicit',coins}};
   const saved=await api('v3-lists',body);editing={id:saved.id,revision:saved.revision};await refresh();select.value=saved.id;msg.textContent='v'+saved.revision+' · '+l('Saved','已儲存','已保存')
  }catch(e){msg.textContent=e.message}finally{saving=false}
 }

 async function refresh(){
  if(controller)return;
  try{
   const [a,b]=await Promise.all([api('v3-lists'),api('v3-rules')]);lists=a.lists;
   populate();
   const monitor=$('v3-panel-rules');monitor.replaceChildren();
   $('v3-panel-monitor-status').textContent=b.monitoringAvailable?l('Server monitoring available','伺服器監控可用','服务器监控可用'):l('Server monitoring unavailable; drafts only','伺服器監控未啟用；僅草稿','服务器监控未启用；仅草稿');
   for(const r of b.rules){const row=mk('article',''),summary=mk('span',r.coins.map(c=>c+' · '+typeLabel(c)).join(', ')+' · v'+r.revision+' · '+(r.enabled?l('Active','啟用','启用'):l('Paused','暫停','暂停'))),toggle=mk('button',r.enabled?l('Pause','暫停','暂停'):l('Enable','啟用','启用'),async()=>{if(!r.enabled&&!await confirmUI(l('Enable this saved confirmed rule?','啟用此已儲存的收盤規則？','启用此已保存的收盘规则？')))return;try{await api('v3-enable',{id:r.id,enabled:!r.enabled});await refresh()}catch(e){$('v3-panel-monitor-status').textContent=e.message}});
    toggle.disabled=!r.enabled&&!b.monitoringAvailable;row.append(summary,toggle);monitor.append(row)
   }
   const inbox=$('v3-panel-events');inbox.replaceChildren();
   for(const e of b.events.slice(0,20)){const a=mk('a',e.coin+' · '+new Date(e.created).toLocaleString()+(e.recovery_kind?' · '+l('Late','遲到','迟到'):''));a.href='/v3/?event='+encodeURIComponent(e.id);inbox.append(a)}
   if(!b.events.length)inbox.textContent=l('No trigger events','尚無觸發事件','暂无触发事件');
   status.textContent=lists.length?l('Saved lists loaded','已載入清單','已加载列表'):l('No saved lists','尚無儲存清單','暂无保存列表');
  }catch(e){lists=[];populate();$('v3-panel-events').replaceChildren();$('v3-panel-rules').replaceChildren();$('v3-panel-monitor-status').textContent=e.message;status.textContent=e.message}
  $('v3-panel-run').disabled=!select.options.length||!!controller;
 }
 async function run(){
  if(controller)return;
  const preset=presets().find(x=>x.id===select.value),list=preset?{...preset,universe:{mode:'explicit',coins:[...new Set([activeMarket(),...getWatch()])].filter(Boolean).slice(0,16)}}:lists.find(x=>x.id===select.value);if(!list)return;
  controller=new AbortController();const signal=controller.signal;output.replaceChildren();$('v3-panel-run').disabled=true;$('v3-panel-refresh').disabled=true;select.disabled=true;$('v3-panel-stop').disabled=false;
  const key=list.id+':'+list.revision,previous=listStates.get(key)??{},next={...previous};
  try{
   const all=await session.markets(true,signal),scope=list.universe,entries=scope.mode!=='explicit'?all.filter(e=>scope.mode==='spot-all'?isSpotMarket(e.market.coin):scope.mode==='perp-all'?!isSpotMarket(e.market.coin):scope.mode==='market-all'?true:!isSpotMarket(e.market.coin)&&!e.market.coin.includes(':')):scope.coins.map(coin=>all.find(e=>e.market.coin===coin)??{market:{coin,id:'unavailable:'+coin},unavailable:true});
   if(all.failedSources?.some(s=>scope.mode==='market-all'||scope.mode==='spot-all'&&s==='spot'||scope.mode==='perp-all'&&s!=='spot'))throw Error('Selected market directory unavailable: '+all.failedSources.join(', '));
   const rule={id:list.id,revision:list.revision,evaluationMode:'confirmed',expression:list.expression};
   let processed=0,matched=0,unknown=0;
   await scan(entries,rule,{loader:(e,r)=>{if(isSpotMarket(e.market.coin)&&requiresPerpetual(r.expression))throw Error('Derivatives conditions are not applicable to spot');if(e.unavailable)throw Error('market_unavailable');return session.load(e,r,{signal})},signal,previous,concurrency:4,onRow:row=>{
    processed++;if(row.hit===true)matched++;if(row.hit===null)unknown++;
    next[row.market.id]={hit:row.hit};
    const item=mk('article',''),title=mk('button',(row.market.label??row.market.coin)+' · '+typeLabel(row.market.coin),()=>openMarket(row.market.coin)),state=mk('span',row.hit===true?l('Matched','符合','符合'):row.hit===false?l('Not matched','不符合','不符合'):l('Unknown','未知','未知'));
    title.disabled=row.market.id.startsWith('unavailable:');
    const detail=mk('details',''),summary=mk('summary',l('Evidence','證據','证据')),pre=mk('pre',JSON.stringify({state:row.state,time:row.time,evidence:row.evidence,coverage:row.coverage,errors:row.errors},null,2));detail.append(summary,pre);const explanation=mk('small',evidenceLines(rule.expression,row.evidence,n=>Number(n.toPrecision(6)).toLocaleString(locale,{maximumFractionDigits:8})).join(' · '));explanation.className='scan-evidence-summary';
    const watch=mk('button','＋',()=>addWatch(row.market.coin));watch.title=l('Add to watchlist','加入自選','加入自选')+' '+row.market.coin;watch.setAttribute('aria-label',watch.title);watch.disabled=title.disabled;
    title.prepend(iconLabel(describeMarket(row.market.coin),'',16));item.dataset.hit=String(row.hit);item.append(title,state,watch,explanation,detail);item.hidden=$('v3-panel-matched').checked&&row.hit!==true;output.append(item);
    status.textContent=processed+'/'+entries.length+' · '+l('Matched','符合','符合')+' '+matched+' · '+l('Unknown','未知','未知')+' '+unknown;
   }});
   if(!signal.aborted){listStates.set(key,next);while(listStates.size>30)listStates.delete(listStates.keys().next().value)}
  }catch(e){status.textContent=e.message}finally{controller=null;$('v3-panel-run').disabled=!select.options.length;$('v3-panel-refresh').disabled=false;select.disabled=false;$('v3-panel-stop').disabled=true}
 }
 const inlineLabels={'v3-panel-edit-inline':l('Edit here','就地編輯','就地编辑'),'v3-panel-name-label':l('List name','清單名稱','列表名称'),'v3-panel-all-label':l('All in selected scope','所選範圍全部市場','所选范围全部市场'),'v3-panel-coins-label':l('Contracts','標的','标的'),'v3-panel-save-inline':l('Save list','儲存清單','保存列表'),'v3-panel-draft-inline':l('Save reminder draft','儲存提醒草稿','保存提醒草稿'),'v3-panel-new-inline':l('New','新增','新建'),'v3-panel-close-inline':l('Close','關閉','关闭'),'v3-panel-monitor-title':l('Background monitoring','背景監控','后台监控')};
 for(const [id,label] of Object.entries(inlineLabels))$(id).textContent=label;
 $('v3-panel-edit-inline').onclick=()=>{try{edit(lists.find(x=>x.id===select.value)??null)}catch(e){status.textContent=e.message}};
 $('v3-panel-new-inline').onclick=()=>edit(null);$('v3-panel-close-inline').onclick=closeEditor;$('v3-panel-all').onchange=()=>{$('v3-panel-coins').disabled=$('v3-panel-all').checked};
 $('v3-panel-save-inline').onclick=()=>void saveInline();$('v3-panel-draft-inline').onclick=()=>void saveInline(true);
 const labels={'v3-panel-title':l('My opportunities','我的機會','我的机会'),'v3-panel-refresh':l('Refresh lists','重新整理清單','刷新列表'),'v3-panel-run':l('Scan','掃描','扫描'),'v3-panel-stop':l('Stop','停止','停止'),'v3-panel-editor':l('Rule editor / research','規則編輯／研究','规则编辑／研究'),'v3-panel-matched-label':l('Matched only','僅符合','仅符合'),'v3-panel-inbox-title':l('Trigger inbox','觸發記錄','触发记录')};
 for(const [id,label] of Object.entries(labels))$(id).textContent=label;
 $('v3-panel-refresh').onclick=refresh;$('v3-panel-run').onclick=run;$('v3-panel-stop').onclick=()=>controller?.abort();
 $('v3-panel-matched').onchange=()=>{for(const item of output.children)item.hidden=$('v3-panel-matched').checked&&item.dataset.hit!=='true'};
 $('v3-panel-editor').onclick=e=>{const item=lists.find(x=>x.id===select.value);e.currentTarget.href=item?'/v3/#list='+encodeURIComponent(item.id):'/v3/#market='+encodeURIComponent(activeMarket())};
 host.addEventListener('toggle',e=>{if(e.target!==host)return;if(!host.open)closeEditor();if(host.open&&!loading){loading=true;void refresh().finally(()=>loading=false)}});
 return {refresh,pause(){controller?.abort()}};
}
