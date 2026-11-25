import {convertExchangeHistory} from './adapters.mjs';
import{parseMarketFile,researchValues}from'./engine.mjs';
import{aggregateMinutes,heikinAshi}from'./aggregation.mjs';
import{registerSharedIndicators,chartIndicator}from'../indicators.mjs';
import{intervals}from'../market.mjs';
const $=id=>document.getElementById(id);let chart=null,original=null,derived=null,revision=0;registerSharedIndicators(klinecharts);
function dispose(){if(chart){klinecharts.dispose($('chart'));chart=null}}
function render(){
 dispose();derived=null;$('export-aggregate').disabled=true;$('aggregation').textContent='';
 if(!original)return;
 try{
 const target=$('aggregate').value;
 if(target){
  derived=aggregateMinutes(original,target);
  $('aggregation').textContent='完整区间 '+derived.rows.length+' · 不完整区间 '+derived.derivation.excluded.length+' · 整段缺失 '+(derived.derivation.missingWholeBuckets??'未推断')+' · 原始摘要 '+original.id;
  if(!derived.rows.length)throw Error('无完整聚合区间');
  $('export-aggregate').disabled=false;
 }
 const p=derived?{...derived,interval:intervals[target],id:original.id}:original,ha=$('display').value==='heikin';
 chart=klinecharts.init($('chart'),{styles:'dark',timezone:'UTC'});chart.setStyles({candle:{type:ha?'candle_solid':$('display').value}});
 if(!ha){chart.createIndicator(chartIndicator({name:'MA',calcParams:[20],interval:p.interval}),true,{id:'candle_pane'});chart.createIndicator(chartIndicator({name:'RSI',calcParams:[14],interval:p.interval}),false);}
 chart.applyNewData(ha?heikinAshi(p.rows,p.interval):p.rows,false);
 const v=researchValues(p);$('status').textContent='已显示 '+p.rows.length+' 根'+(ha?' Heikin Ashi 合成K线（非成交价格）':derived?'完整聚合K线':'原始历史数据');$('meta').textContent=Object.values(p.market).join(' · ')+' | '+p.period+' | UTC | 原始 SHA-256 '+original.id+' | 来源和交易日历未独立验证'+(original.calendar?' | 声明日历 '+original.calendar.source+' · 休市间隔 '+original.calendarQuality.closedGaps+' · 开市缺口 '+original.calendarQuality.missing.length+' · 异常柱 '+original.calendarQuality.outside.length:'');
 $('indicators').textContent='真实行情 SMA20: '+(v.sma??'预热不足或不连续')+' · RSI14: '+(v.rsi??'预热不足或不连续')
 }catch(e){$('status').textContent=e.message;$('meta').textContent='';$('indicators').textContent='';dispose()}
}
$('file').onchange=async e=>{const n=++revision;original=derived=null;dispose();$('aggregate').value='';$('aggregate').disabled=true;$('export-aggregate').disabled=true;$('aggregation').textContent='';$('meta').textContent='';$('indicators').textContent='';try{const file=e.target.files[0];if(!file||file.size>12e6)throw Error('文件过大');const p=await parseMarketFile(await file.text());if(n!==revision)return;original=p;$('aggregate').disabled=!(p.period==='1m'&&(p.calendar||['CRYPTO_SPOT','CRYPTO_PERP'].includes(p.market.type)&&p.market.session==='24x7 UTC'&&p.market.priceType==='TRADE'));render()}catch(e){if(n===revision)$('status').textContent=e.message}};
$('display').onchange=$('aggregate').onchange=render;
$('export-aggregate').onclick=()=>{if(!derived?.rows.length)return;const url=URL.createObjectURL(new Blob([JSON.stringify(derived,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='aggregated-market-'+derived.period+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
$('example').onclick=()=>{const day=86400000,t=Date.UTC(2024,0,1);const p={schema:'charts.market_history.v1',market:{symbol:'SYNTHETIC',venue:'EXAMPLE',source:'synthetic fixture only',currency:'USD',type:'EQUITY',priceType:'TRADE',session:'synthetic UTC 24h',adjustment:'none'},period:'1d',retrievedAt:t+40*day,rows:Array.from({length:30},(_,i)=>({timestamp:t+i*day,closeTime:t+(i+1)*day-1,open:100+i,high:102+i,low:99+i,close:101+i,volume:1000}))};const u=URL.createObjectURL(new Blob([JSON.stringify(p,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=u;a.download='synthetic-market-format.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)};
addEventListener('resize',()=>chart?.resize());


let converted=null;
$('adapter-run').onclick=async()=>{const n=++revision;converted=null;$('adapter-export').disabled=true;try{const f=$('adapter-file').files[0];if(!f||f.size>8e6)throw Error('请选择8MB以内原始文件');const retrievedAt=Date.now(),x=await convertExchangeHistory(await f.text(),{adapter:$('adapter').value,symbol:$('adapter-symbol').value,currency:$('adapter-currency').value,period:$('adapter-period').value,timeUnit:$('adapter-unit').value,retrievedAt,permittedLocalUse:$('adapter-rights').checked});const p=await parseMarketFile(JSON.stringify(x));if(n!==revision)return;converted=x;original=p;$('aggregate').value='';$('aggregate').disabled=p.period!=='1m';$('adapter-status').textContent='转换 '+x.rows.length+' 根 · 缺失 '+x.derivation.missingBars+' · 原始 SHA-256 '+x.derivation.inputSha256;$('adapter-export').disabled=false;render()}catch(e){if(n===revision)$('adapter-status').textContent=e.message}};
$('adapter-export').onclick=()=>{if(!converted)return;const u=URL.createObjectURL(new Blob([JSON.stringify(converted,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=u;a.download='market-converted.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)};
