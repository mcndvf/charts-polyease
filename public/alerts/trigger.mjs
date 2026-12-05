import {mountIANavigation} from '../ia-navigation.mjs'
import {t as uiText,tr as uiFormat,initLocaleUI} from '../i18n/runtime.mjs';
initLocaleUI();
import {verifyEvidence} from './evidence.mjs';
import {buildDeepLink} from '../deeplink.mjs';
import {registerSharedIndicators,chartIndicator} from '../indicators.mjs';
const $=id=>document.getElementById(id);let chart,event;
try{
 const id=new URLSearchParams(location.search).get('id');
 if(!id)throw Error(uiText('缺少触发记录 ID'));
 const r=await fetch('/api/alerts/event?id='+encodeURIComponent(id),{signal:AbortSignal.timeout(10000)});
 if(!r.ok)throw Error(uiText('仅在保存该记录的自托管提醒服务中可查看'));
 event=await r.json();
 const x=await verifyEvidence(event),{e,rows,last,interval}=x;
 $('meta').textContent=e.sourceIdentity+' · '+e.rule.period+uiText(' · 触发 K 线 ')+new Date(e.barTimestamp).toISOString()+uiText(' · 检测 ')+new Date(e.observedAt).toISOString()+' · SHA-256 '+e.inputSha256;
 $('value').textContent=e.rule.indicator+' / '+e.rule.field+' = '+e.value+' · '+e.rule.op+' '+e.rule.threshold+' · Engine '+e.engineVersion+(e.rule.extraConditions?' · '+e.rule.combine+' · '+[e.rule,...e.rule.extraConditions].map((c,i)=>c.indicator+'/'+c.field+' '+c.op+' '+c.threshold+' = '+(e.conditionResults?.[i]?.value??uiText('缺失'))+' ('+e.conditionResults?.[i]?.hit+')').join('；'):'');
 registerSharedIndicators(klinecharts);chart=klinecharts.init($('trigger-chart'),{styles:'dark',timezone:'UTC'});
 if(x.verified&&e.rule.indicator!=='close'){
  const spec=chartIndicator({name:e.rule.indicator,calcParams:e.rule.params,interval},true);
  if(['MA','SMA','EMA','WMA','BOLL','DONCHIAN','VWAP','BBI','SAR','AVP','HMA','SUPERTREND','ICHIMOKU','KELTNER'].includes(e.rule.indicator))chart.createIndicator(spec,true,{id:'candle_pane'});
  else chart.createIndicator(spec,false);
 }
 chart.applyNewData(rows,false);
 const marker=chart.createOverlay({name:'verticalStraightLine',id:'alert-trigger',lock:true,points:[{timestamp:last.timestamp,value:last.close}]},'candle_pane');
 if(!marker)throw Error(uiText('触发位置标记失败'));
 chart.scrollToRealTime();
 $('status').textContent=x.verified?uiText('冻结证据及触发条件校验通过'):x.reason+uiText('；仅显示冻结行情与原始记录');
 $('download').disabled=false;
 for(const [view,label] of [['trigger','在主图中打开触发时刻'],['live','在主图中查看当前行情']]){const a=document.createElement('a');a.href=buildDeepLink({coin:e.sourceIdentity,period:e.rule.period,t:e.barTimestamp,ref:'alert',id:event.id,view});a.textContent=uiText(label);a.className='deeplink';$('status').after(a)}
}catch(e){$('status').textContent=e.message;if(chart)klinecharts.dispose($('trigger-chart'));chart=null}
$('download').onclick=()=>{if(!event)return;const url=URL.createObjectURL(new Blob([JSON.stringify(event,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='alert-trigger-evidence.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
addEventListener('resize',()=>chart?.resize());

mountIANavigation()
