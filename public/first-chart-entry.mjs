import {initialChartSpec,firstChartRead} from './first-chart-read.mjs'
import {marketFetch,DIRECT_INFO,sourceObservedAt,CHART_HISTORY_TIMEOUT_MS} from './market-transport.mjs'
import {normalizeHistory,intervals} from './market.mjs'
import {mountMobilePreviewChart} from './mobile-preview-chart.mjs'
import {chartPalette} from './chart-palette.mjs'
function preview(spec,raw){
 const render=()=>{
  const root=document.getElementById('charts');if(!root||root.children.length||document.hidden)return
  const {rows}=normalizeHistory(raw,spec),last=rows.at(-1);if(!last||Date.now()-raw.sourceObservedAt>15000)return
  const el=document.createElement('section');el.id='first-chart-preview';el.className='first-chart-preview';el.dataset.coin=spec.coin;el.dataset.period=spec.period
  const head=document.createElement('div'),name=document.createElement('b'),price=document.createElement('strong'),note=document.createElement('small'),canvas=document.createElement('canvas'),readout=document.createElement('span');
  const zh=(localStorage.getItem('charts.locale.v1')??navigator.language).startsWith('zh');name.textContent=spec.coin+' / USD · '+spec.period;price.textContent=new Intl.NumberFormat(undefined,{maximumFractionDigits:10}).format(last.close);price.dataset.price=String(last.close);price.dataset.coin=spec.coin;note.textContent=(zh?'行情快照 · 图表加载中':'Market snapshot · Chart loading')+' · '+new Date(raw.sourceObservedAt).toISOString().slice(11,19)+' UTC';head.append(name,price,note);readout.hidden=true;el.append(head,canvas,readout);root.append(el);
  const saved=JSON.parse(localStorage.getItem('charts-v1')||'null'),colors=chartPalette(saved?.theme,localStorage.getItem('charts.direction.v1')),controller=mountMobilePreviewChart(canvas,readout);controller.update({rows,count:1,colors,interval:intervals[spec.period],entries:[],key:spec.coin+'|'+spec.period});
  const observer=new MutationObserver(()=>{if(!el.isConnected){observer.disconnect();controller.dispose()}});observer.observe(root,{childList:true});setTimeout(()=>{if(el.isConnected)el.remove()},15000);
 };if(document.getElementById('charts'))render();else document.addEventListener('DOMContentLoaded',render,{once:true})
}
try{
 const spec=initialChartSpec({search:location.search,hash:location.hash,hidden:document.hidden,storage:localStorage,session:sessionStorage})
 firstChartRead().start(spec,async body=>{
  const controller=new AbortController(),cancel=()=>{if(document.hidden)controller.abort()}
  document.addEventListener('visibilitychange',cancel);cancel()
  let response;try{response=await marketFetch(DIRECT_INFO,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.any([controller.signal,AbortSignal.timeout(CHART_HISTORY_TIMEOUT_MS)]),priority:'high'},fetch,{priority:'chart',chartHistory:true,waitForRefund:true,waitForBudget:true,module:'chart-history'})}finally{document.removeEventListener('visibilitychange',cancel)}
  if(!response.ok){const e=new Error('HTTP '+response.status);e.status=response.status;e.retryAfter=response.headers.get('Retry-After');e.rateLimitSource=response.headers.get('X-Charts-Rate-Limit');throw e}
  const raw=await response.json()
  if(raw&&typeof raw==='object')Object.defineProperty(raw,'sourceObservedAt',{value:sourceObservedAt(response),enumerable:false})
  try{preview(spec,raw)}catch{}
  return raw
 })
}catch{}
