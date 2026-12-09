import {installPullRefresh} from '../pull-refresh.mjs'
import {loginURL} from '../login-entry.mjs'
import {parsePositionPriceAlertDraft} from '../position-price-alert.mjs';
import {isFinancial} from '../financial-symbols.mjs';
import {askModal} from '../modal-policy.mjs'
import {readMigrationAlert,alertCoins} from '../migrate/alerts.mjs'
import {mountStandaloneIdle,pageSleeping} from '../idle-session.mjs'
import {readPageSession} from '../page-session.mjs'
import {explicitRuleDraft} from './ai-draft.mjs';
import {recordSiteLanguage} from '../usage-transport.mjs';
import {eventPresentation,eventText} from './event-view.mjs';
import {saveNotificationLocale,notificationLocaleError,LOCALE_NAMES,locale as selectedLocale,baseLocale,translateEnglish,translate as uiTranslate,initLocaleUI} from '../i18n/runtime.mjs';
import {isPineAlert,preparePineAlertExpression} from './pine-alert-expression.mjs';
import {repairUsage} from '../pine/import-compat.mjs';
import {textBox,paintAnnotation} from '../text-annotation.mjs';
import {previewWatchlist} from './migration.mjs';
import {decodeStability,stabilityFields,stabilityInputs} from './stability.mjs';
import {startLiveScan} from './live-scan.mjs';
import {createDataSession,createWeightedFetcher} from './data-session.mjs';
import {mountMarketPicker,typeLabel} from '../market-picker.mjs';
import {isSpotMarket} from '../market.mjs';
import {describeMarket} from '../market-catalog.mjs';
import {scanCatalogScope} from './scan-catalog-scope.mjs';
import {iconLabel} from '../asset-icon.mjs';
const scanRate=createWeightedFetcher();
const dataSession=createDataSession({includeSpot:true,includeHIP3:true,sharedRate:scanRate});
let scanSession=null,scanScopeKey=null;
function scopedSession(cfg){const scope=scanCatalogScope(cfg),key=JSON.stringify(scope);if(key!==scanScopeKey){scanSession=createDataSession({...scope,sharedRate:scanRate});scanScopeKey=key}return scanSession}
import {mountNativeSnapshot} from './native-snapshot.mjs';
import {createPaperReplay} from './paper-replay.mjs';
import {freezeChartView,snapshotOverlays,overlayValues} from './frozen-view.mjs';
import {scan} from './scanner.mjs';
import {mountRuleEditor} from './rule-editor.mjs';
import {periods,drawingOperand,drawingValue,validateExpression,requiresPerpetual} from './rules.mjs';
import {indicatorDefinitions,indicatorFields} from '../indicators.mjs';
import {observedHeatmap,paintHeatmap} from './heatmap.mjs';
import {replayObservedRule,eventStudy,simulateSignals,replayFrame,compareObservedWindows,researchReport} from './research.mjs';
const $=id=>document.getElementById(id);
const confirmUI=(message,language=document.documentElement.lang)=>askModal(message,{title:uiTranslate('确认',language),confirm:uiTranslate('确认',language),cancel:uiTranslate('取消',language),close:uiTranslate('关闭弹窗',language)});
const displayText=value=>value==='session_unavailable'?uiTranslate('会话暂不可用',$('language').value):translateEnglish(value,$('language').value);
const scanPicker=mountMarketPicker($('coins'),{multiple:true});
const scanType=document.createElement('select');scanType.id='scanMarketType';$('allMarkets').closest('label').after(scanType);for(const v of ['native','spot','perp','all'])scanType.add(new Option(v,v));scanType.value='native';
const copy={
 'zh-Hans':['智能扫描','浏览器直接读取 Hyperliquid。本页扫描预览关闭后停止；已启用的后台规则会继续监控。资金费率为当前观测值，不是历史结算费率。','规则','Hyperliquid 市场（逗号分隔，最多16个）','4小时 RSI(14) 阈值','1小时成交量 / SMA20 最低倍数','要求 Funding < 0','RSI 上穿（关闭则判断高于阈值）','扫描','取消','扫描结果','逐项证据','符合','不符合','未知','查看证据','已处理'],
 'zh-Hant':['智慧掃描','瀏覽器直接讀取 Hyperliquid。本頁掃描預覽關閉後停止；已啟用的背景規則會繼續監控。資金費率為目前觀測值，不是歷史結算費率。','規則','Hyperliquid 市場（逗號分隔，最多16個）','4小時 RSI(14) 閾值','1小時成交量 / SMA20 最低倍數','要求 Funding < 0','RSI 上穿（關閉則判斷高於閾值）','掃描','取消','掃描結果','逐項證據','符合','不符合','未知','查看證據','已處理'],
 en:['Smart Scan','Direct browser access to Hyperliquid. This page’s scan preview stops when closed; enabled saved rules continue monitoring. Funding is an observed current rate, not historical settlement.','Rule','Hyperliquid markets (comma separated, max 16)','4h RSI(14) threshold','1h volume / SMA20 minimum ratio','Require Funding < 0','RSI cross above (otherwise above threshold)','Scan','Cancel','Scan results','Condition evidence','Matched','Not matched','Unknown','View evidence','Processed']
};
let stabilitySnapshots=[],chartView=null;
let lang=baseLocale(selectedLocale),controller,previous={},previousRule='',lastRows=[];
for(const [value,name] of Object.entries(LOCALE_NAMES))if(!Array.from($('language').options).some(o=>o.value===value))$('language').add(new Option(name,value));$('language').value=selectedLocale;
const applyStaticLocale=initLocaleUI({showMenu:false});
const ids=['title','notice','ruleTitle','marketLabel','rsiLabel','ratioLabel','fundingLabel','crossLabel','run','stop','resultsTitle','evidenceTitle'];
function translate(){lang=baseLocale($('language').value);applyStaticLocale?.($('language').value);$('regimeNotice').textContent=lang==='en'?translateEnglish('Default market filter: BTC daily close > EMA(200), shared across markets.', $('language').value):lang==='zh-Hant'?'預設市場條件：BTC 日線收盤價 > EMA(200)，所有標的共用。':'默认市场条件：BTC 日线收盘价 > EMA(200)，所有标的共用。';document.documentElement.lang=$('language').value;document.documentElement.dir=$('language').value==='ar'?'rtl':'ltr';try{localStorage.setItem('charts.locale.v1',$('language').value)}catch{};ids.forEach((id,i)=>$(id).textContent=translateEnglish(copy[lang][i],$('language').value));render();document.dispatchEvent(new CustomEvent('charts:locale-changed',{detail:$('language').value}))}
$('language').onchange=async()=>{const select=$('language'),value=select.value,old=document.documentElement.lang,legacy=['en','zh-Hans','zh-Hant'],reload=!(legacy.includes(value)&&legacy.includes(old));if(reload&&!await confirmUI(uiTranslate('切换语言将重新加载页面，已保存工作区保留；本页未导出的研究和回放快照将清除。继续？',old))){select.value=old;return}select.disabled=true;try{await localeWrite.catch(()=>{});await saveNotificationLocale(value,binding||undefined);syncedTelegramLocale=value}catch{select.value=old;select.disabled=false;await askModal(notificationLocaleError(old),{title:uiTranslate('提示',old),confirm:uiTranslate('确认',old),close:uiTranslate('关闭弹窗',old),notice:true});return}try{localStorage.setItem('charts.locale.v1',value)}catch{select.value=old;select.disabled=false;return}if(reload){location.reload();return}recordSiteLanguage(value);translate();select.disabled=false};
const constant=value=>({kind:'constant',value});
function spec(forMonitor=false){
 if($('customEnabled').checked){const expression=JSON.parse($('customRule').value);if(isPineAlert(expression)){if(!forMonitor||!monitorData?.pineAlertsAvailable)throw Error('Private Pine conditions are available only in enabled background monitoring');preparePineAlertExpression(expression)}else validateExpression(expression);return {id:'preview',revision:1,evaluationMode:'confirmed',expression}}
 const rsi=Number($('rsi').value),ratio=Number($('ratio').value);
 if(!$('rsi').value||!$('ratio').value||!Number.isFinite(rsi)||rsi<0||rsi>100||!Number.isFinite(ratio)||ratio<=0)throw Error('Invalid thresholds');
 const children=[{op:'gt',left:{kind:'close',period:'1d',market:'BTC'},right:{kind:'indicator',period:'1d',market:'BTC',name:'EMA',params:[200],field:'p0'}},{op:$('cross').checked?'crossUp':'gt',left:{kind:'indicator',period:'4h',name:'RSI',params:[14],field:'p0'},right:constant(rsi)},{op:'gte',left:{kind:'volume',period:'1h'},right:{kind:'indicator',period:'1h',name:'VOL',params:[20],field:'p0',scale:ratio}}];
 if($('negative').checked)children.push({op:'lt',left:{kind:'funding',maxAge:300000},right:constant(0)});
 return {id:'preview',revision:1,evaluationMode:'confirmed',expression:{op:'and',children}};
}
function render(){
 $('results').replaceChildren();
 for(const row of lastRows){
 if($('matchedOnly').checked&&row.hit!==true)continue;
 const a=document.createElement('article'),s=document.createElement('strong'),v=document.createElement('span'),b=document.createElement('button');
 s.append(iconLabel(describeMarket(row.market.coin),(row.market.label??row.market.coin)+' · '+typeLabel(row.market.coin),18));v.textContent=translateEnglish(copy[lang][row.hit===true?12:row.hit===false?13:14],$('language').value)+' · '+row.state+(row.evaluationMode==='provisional'?' · '+(lang==='en'?translateEnglish('Provisional', $('language').value):lang==='zh-Hant'?'未確認':'未确认'):'');b.textContent=translateEnglish(copy[lang][15],$('language').value);
 b.onclick=()=>{const p=document.createElement('pre');const items=document.createElement('div');for(const error of row.errors??[]){const msg=document.createElement('p');msg.textContent=displayText(error.error??String(error));items.append(msg)}function detail(n){if(!n)return;if(n.children){n.children.forEach(detail);return}const x=document.createElement('p');x.textContent=(n.left.market?n.left.market+' · ':'')+(n.hit===true?'✓':n.hit===false?'✗':'?')+' '+String(n.left.value??'—')+' '+n.op+' '+String(n.right.value??'—')+(n.op==='between'?' — '+String(n.upper.value??'—'):'')+' · '+(n.left.time?new Date(n.left.time).toLocaleString():'');items.append(x)}detail(row.evidence);
 p.textContent=JSON.stringify({market:row.market,time:row.time,ruleId:row.ruleId,revision:row.revision,engineVersion:row.engineVersion,evaluationMode:row.evaluationMode,evidence:row.evidence,coverage:row.coverage,errors:row.errors},null,2);$('evidence').replaceChildren(iconLabel(describeMarket(row.market.coin),row.market.label??row.market.coin,24),items,p);$('evidence').scrollIntoView({block:'nearest'})};
 const chart=document.createElement('a');chart.textContent=lang==='en'?translateEnglish('Open live chart', $('language').value):lang==='zh-Hant'?'開啟即時圖表':'打开实时图表';
 const q=new URLSearchParams({v3Market:row.market.coin});chart.href='/#'+q.toString();chart.target='_blank';chart.rel='noopener';
 a.append(s,v,b,chart);$('results').append(a);
 }
}
let tracking=null,trackTimer=null,liveScan=null,scanRunning=false,renderQueued=false,scanJob=null,lastConfig=null;
function stopScan(){
 tracking=null;clearTimeout(trackTimer);trackTimer=null;controller?.abort();liveScan?.close();liveScan=null;
 $('stop').disabled=true;if(!scanRunning)$('run').disabled=false;$('trackStatus').textContent=lang==='en'?translateEnglish('Tracking stopped', $('language').value):'持续跟踪已停止';
}
function queueRender(){if(renderQueued)return;renderQueued=true;requestAnimationFrame(()=>{renderQueued=false;render()})}
function runScan(config=null,signal){
 if(scanJob)return scanJob;
 scanJob=readScan(config,signal).finally(()=>{scanJob=null});
 return scanJob;
}
async function readScan(config,signal){
 if(pageSleeping())return false;
 clearTimeout(trackTimer);scanRunning=true;$('run').disabled=true;$('stop').disabled=false;
 const active=new AbortController();controller=active;
 const requestSignal=signal?AbortSignal.any([active.signal,signal]):active.signal,retain=!!config&&!!lastRows.length;
 if(!retain){lastConfig=null;lastRows=[];render();$('evidence').replaceChildren()}
 try{
  const cfg=config??{rule:{...spec(),evaluationMode:$('provisionalMode').checked?'provisional':'confirmed'},full:$('allMarkets').checked,coins:[...new Set($('coins').value.split(',').map(x=>x.trim()).filter(Boolean))],track:$('trackScan').checked,marketType:scanType.value};
  const {rule,full,coins}=cfg,key=JSON.stringify([rule,full,coins,cfg.marketType]);if(key!==previousRule){previous={};previousRule=key}
  if(!full&&(!coins.length||coins.length>16))throw Error('Select 1–16 contracts');
  if(cfg.track&&!config){tracking=cfg;$('trackStatus').textContent=lang==='en'?translateEnglish('Tracking uses this frozen rule and scope while this page remains open.', $('language').value):'仅当前页面持续跟踪，使用本次冻结的规则和范围。'}
  const dataSession=scopedSession(cfg);
  const all=await dataSession.markets(true,requestSignal),entries=full?all.filter(e=>cfg.marketType==='spot'?isSpotMarket(e.market.coin):cfg.marketType==='perp'?!isSpotMarket(e.market.coin):cfg.marketType==='all'?true:!isSpotMarket(e.market.coin)&&!e.market.coin.includes(':')):coins.map(coin=>all.find(e=>e.market.coin===coin)??{market:{coin,id:'unavailable:'+coin},unavailable:true});
  if(full&&all.failedSources?.some(s=>cfg.marketType==='all'||cfg.marketType==='spot'&&s==='spot'||cfg.marketType==='perp'&&s!=='spot'))throw Error('Selected market directory unavailable: '+all.failedSources.join(', '));
  // A pull can repeat a small finished scan or join the user's active scan.
  if(signal&&entries.length>16)return false;
  const result=await scan(entries,rule,{loader:async(entry,r)=>{if(isSpotMarket(entry.market.coin)&&requiresPerpetual(r.expression))throw Error('Derivatives conditions are not applicable to spot');if(entry.unavailable)throw Error('market_unavailable');return {...await dataSession.load(entry,r,{signal:requestSignal}),asset:entry.market.coin,stability:stabilityInputs(stabilitySnapshots,entry.market.coin)}},previous,concurrency:full?4:1,signal:requestSignal,onRow:row=>{if(retain)return;lastRows.push(row);queueRender();$('status').textContent=translateEnglish(copy[lang][16],$('language').value)+' '+lastRows.length+'/'+entries.length}});
  if(requestSignal.aborted)return false;
  if(retain&&result.rows.some(row=>row.errors?.length))return false;
  lastRows=result.rows;lastConfig=cfg;
  for(const row of result.rows)previous[row.market.id]={hit:row.hit};render();
  $('status').textContent=translateEnglish(copy[lang][16],$('language').value)+' '+result.processed+'/'+result.declared+' · '+translateEnglish(copy[lang][12],$('language').value)+' '+result.matched+' · '+translateEnglish(copy[lang][14],$('language').value)+' '+result.unknown+' · cache hits '+dataSession.stats.cacheHits;
  if(tracking===cfg&&!liveScan){
   try{liveScan=startLiveScan(dataSession,entries.filter(e=>!e.unavailable),rule,{onState:state=>{$('trackStatus').textContent=displayText('Browser tracking')+' · '+state+' · '+displayText('elapsed WS')+' '+dataSession.stats.streamElapsed}})}
   catch(e){$('trackStatus').textContent=displayText(e.message)+' · HTTP fallback'}
  }
  return true
 }catch(e){if(!requestSignal.aborted)$('status').textContent=displayText(e.message);return false}
 finally{
  scanRunning=false;if(tracking&&!active.signal.aborted){const cfg=tracking;trackTimer=setTimeout(()=>{if(tracking===cfg)void runScan(cfg)},30000)}
  else{$('run').disabled=false;$('stop').disabled=true}
 }
}
$('run').onclick=()=>void runScan();
$('stop').onclick=stopScan;
addEventListener('pagehide',stopScan);
translate();

const monitorCopy={
 'zh-Hans':['后台监控','保存规则','刷新','触发记录','冻结触发图表','请先登录 Charts 账户','后台行情监控尚未启用，可保存草稿。','后台监控已启用','启用','暂停','查看触发图','暂无记录','规则已保存','原始快照，不是当前行情'],
 'zh-Hant':['背景監控','儲存規則','重新整理','觸發記錄','凍結觸發圖表','請先登入 Charts 帳戶','背景行情監控尚未啟用，可儲存草稿。','背景監控已啟用','啟用','暫停','查看觸發圖','暫無記錄','規則已儲存','原始快照，不是目前行情'],
 en:['Background monitoring','Save rule','Refresh','Trigger inbox','Frozen trigger chart','Sign in to your Charts account first','Background market monitoring is unavailable; drafts can be saved.','Background monitoring enabled','Enable','Pause','View trigger','No records','Rule saved','Original snapshot, not current market']
};
if(!['en','zh-Hans','zh-Hant'].includes(selectedLocale))monitorCopy.en=monitorCopy.en.map(x=>translateEnglish(x,selectedLocale));
let binding=null,bindingRequest=null,monitorData=null,frozen=null,openedEvent=null,noteRevision=0;
const readSessionSnapshot=readPageSession;
async function saveVerifiedRule(route,body){
 const raw=body.rule?.expression??body.expression
 if(!isPineAlert(raw))return api(route,body)
 const initial=preparePineAlertExpression(raw),usage={source:initial.source,mode:initial.engine==='resin'?'resin-history':'indicator'}
 const repair=initial.source!==raw.source||initial.period!==raw.period||raw.engine==='auto'||raw.engine===undefined
 if(repair)repairUsage(usage,'attempt')
 try{
  const saved=await api(route,body),expression=saved.spec?.expression
  if(repair)repairUsage(usage,'success')
  if(expression)$('customRule').value=JSON.stringify(expression,null,2)
  return saved
 }catch(e){if(repair)repairUsage(usage,'failure',e);throw e}
}
async function api(route,body){
 if(!binding){
 if(!bindingRequest)bindingRequest=(async()=>{
 try{binding=(await readSessionSnapshot()).binding}catch(e){if(e?.status===401)throw Object.assign(Error(monitorCopy[lang][5]),{status:401});throw e}
 })().finally(()=>{bindingRequest=null});
 await bindingRequest;
 }
 const r=await fetch('/account/api/'+route,{method:body===undefined?'GET':'POST',headers:{'x-charts-session':binding,...(body===undefined?{}:{'Content-Type':'application/json'})},body:body===undefined?undefined:JSON.stringify(body),cache:'no-store',...(body===undefined?{signal:AbortSignal.timeout(10000)}:{})});
 const d=await r.json();if(!r.ok){if(r.status===401||r.status===403)binding=null;if(r.status===401)throw Object.assign(Error(monitorCopy[lang][5]),{status:r.status});throw Object.assign(Error(d.error??String(r.status)),{status:r.status})}return d;
}
function showChartView(){
 $('viewNotice').hidden=$('clearView').hidden=!chartView;
 if(!chartView)return;
 const label=lang==='en'?translateEnglish('Frozen chart context (saved with rule)', $('language').value):lang==='zh-Hant'?'凍結圖表資料（隨規則儲存）':'冻结图表资料（随规则保存）';
 $('viewNotice').textContent=label+' · '+chartView.coin+' · '+chartView.period+' · '+chartView.drawings.length;
 $('clearView').textContent=lang==='en'?translateEnglish('Remove attached drawings', $('language').value):lang==='zh-Hant'?'移除附帶繪圖':'移除附带绘图';
}
$('clearView').onclick=()=>{chartView=null;showChartView()};
function monitorPolicy(){
 const mode=$('triggerMode').value;
 return {mode,period:mode==='once-per-bar'?$('triggerPeriod').value:null,intervalMs:mode==='repeat'?Number($('repeatMinutes').value)*60000:0,cooldownMs:Number($('cooldownMinutes').value)*60000,expiresAt:$('ruleExpires').value?Date.parse($('ruleExpires').value+'Z'):null};
}
function policyVisibility(){$('triggerPeriodRow').hidden=$('triggerMode').value!=='once-per-bar';$('repeatRow').hidden=$('triggerMode').value!=='repeat'}
function loadPolicy(p){$('triggerMode').value=p?.mode??'edge';$('triggerPeriod').value=p?.period??'1h';$('repeatMinutes').value=(p?.intervalMs||3600000)/60000;$('cooldownMinutes').value=(p?.cooldownMs??0)/60000;$('ruleExpires').value=p?.expiresAt?new Date(p.expiresAt).toISOString().slice(0,16):'';policyVisibility()}
$('triggerMode').onchange=policyVisibility;
function monitorText(){
 if($('ux-my-alerts')){const l=$('language').value;const zh=l==='zh-Hans'||l==='zh-CN',tw=l==='zh-Hant'||l==='zh-TW';$('ux-my-alerts').textContent=zh?'我的提醒':tw?'我的提醒':uiTranslate('提醒',l);$('ux-create-alert').textContent=zh?'新建提醒':tw?'新增提醒':uiTranslate('创建提醒',l);$('ux-alert-settings-label').textContent=zh?'提醒设置':tw?'提醒設定':uiTranslate('后台监控',l)}
 const c=monitorCopy[lang];['monitorTitle','saveRule','refreshRules','inboxTitle','snapshotTitle'].forEach((id,i)=>{if(id!=='snapshotTitle'||!document.body.classList.contains('event-page'))$(id).textContent=c[i]});
 const en=lang==='en',tw=lang==='zh-Hant';
 const labels=en?[translateEnglish('Trigger mode', $('language').value),translateEnglish('Trigger period', $('language').value),translateEnglish('Repeat interval (min)', $('language').value),translateEnglish('Cooldown (min)', $('language').value),translateEnglish('Expires (UTC, optional)', $('language').value),translateEnglish('Edge: new entry after a known false; once: first match per market and revision; once per bar: first match for each selected confirmed bar; repeat: while matched.', $('language').value)]:tw?['觸發方式','觸發週期','重複間隔（分鐘）','冷卻（分鐘）','到期時間（UTC，選填）','進入：已知不符合後首次符合；一次：每標的每版本首次符合；每根K線：指定已確認K線首次符合；重複：持續符合時按間隔。']:['触发方式','触发周期','重复间隔（分钟）','冷却（分钟）','到期时间（UTC，可选）','进入：已知不符合后首次符合；一次：每标的每版本首次符合；每根K线：指定已确认K线首次符合；重复：持续符合时按间隔。'];
 ['triggerModeLabel','triggerPeriodLabel','repeatLabel','cooldownLabel','expiresLabel','triggerNotice'].forEach((id,i)=>$(id).textContent=labels[i]);
 const modes=en?[translateEnglish('New entry', $('language').value),translateEnglish('Once', $('language').value),translateEnglish('Once per bar', $('language').value),translateEnglish('Repeat', $('language').value)]:tw?['新進入','一次','每根K線','重複']:['新进入','一次','每根K线','重复'];[...$('triggerMode').options].forEach((o,i)=>o.textContent=modes[i]);policyVisibility();
 showChartView();if(monitorData)renderMonitor();
}
function renderMonitor(){
 const c=monitorCopy[lang],d=monitorData;
 $('monitorStatus').textContent=d.monitoringAvailable?c[7]:c[6];
 $('pineAlertTemplate').hidden=!d.pineAlertsAvailable;
 $('telegramSetup').textContent=d.telegram?.linked?(lang==='en'?translateEnglish('Telegram settings', $('language').value):lang==='zh-Hant'?'Telegram 設定':'Telegram 设置'):(lang==='en'?translateEnglish('Connect Telegram', $('language').value):lang==='zh-Hant'?'綁定 Telegram':'绑定 Telegram');
 $('telegramOnSave').disabled=!d.telegram?.linked||!d.externalAvailable;if($('telegramOnSave').disabled)$('telegramOnSave').checked=false;
 $('telegramOnSaveLabel').textContent=lang==='en'?translateEnglish('Send this rule to Telegram', $('language').value):lang==='zh-Hant'?'透過 Telegram 接收此規則提醒':'通过 Telegram 接收此规则提醒';
 const tgHint=$('telegramDeliveryHint');
 if(tgHint)tgHint.textContent=uiTranslate(!d.telegram?.linked?'先绑定 Telegram，再为此规则选择投递。':!d.externalAvailable?'Telegram 投递暂不可用；规则仍可保存。':'Telegram 已绑定。勾选上方选项授权此规则投递；保存后仍须启用后台监控。');

 $('savedRules').replaceChildren();$('inbox').replaceChildren();
 for(const r of d.rules){
 const a=document.createElement('article'),s=document.createElement('span'),b=document.createElement('button');
 s.textContent=(isPineAlert(r.spec.expression)?'Pine · '+r.spec.expression.title+' · ':'')+r.coins.map(c=>c+' · '+typeLabel(c)).join(', ')+' · v'+r.revision+' · '+(r.enabled?c[7]:c[9])+' · '+(r.policy?.mode??'edge')+(r.spec.evaluationMode==='provisional'?' · '+(lang==='en'?translateEnglish('Forming candle', $('language').value):lang==='zh-Hant'?'未收盤':'未收盘'):'');
 if(r.policy?.expiresAt)s.textContent+=' · UTC '+new Date(r.policy.expiresAt).toISOString();
 if(r.health?.length)s.textContent+=' · '+r.health.map(h=>h.coin+': '+h.state+' ('+h.reason+') '+new Date(h.checked).toISOString()).join(' / ');
 b.textContent=r.enabled?c[9]:c[8];b.disabled=!r.enabled&&(!d.monitoringAvailable||isPineAlert(r.spec.expression)&&!d.pineAlertsAvailable);
 b.onclick=async()=>{try{await api('v3-enable',{id:r.id,enabled:!r.enabled});await refreshMonitor()}catch(e){$('monitorStatus').textContent=displayText(e.message)}};
 const load=document.createElement('button'),revise=document.createElement('button');
 load.textContent=lang==='en'?translateEnglish('Load rule', $('language').value):lang==='zh-Hant'?'載入規則':'载入规则';
 revise.textContent=lang==='en'?translateEnglish('Save as new revision', $('language').value):lang==='zh-Hant'?'儲存新版本':'保存新版本';
 load.onclick=()=>{if($('ux-alert-settings'))$('ux-alert-settings').open=true;chartView=r.spec.view??null;showChartView();loadPolicy(r.policy);$('provisionalMode').checked=r.spec.evaluationMode==='provisional';$('provisionalMode').onchange();$('coins').value=r.coins.join(',');$('allMarkets').checked=false;$('allMarkets').onchange();$('customRule').value=JSON.stringify(r.spec.expression,null,2);$('customEnabled').checked=true;$('customTitle').parentElement.open=true};
 revise.onclick=async()=>{if(!await confirmUI(lang==='en'?translateEnglish('Save current expression as new paused revision?', $('language').value):'将当前条件保存为新版本并暂停监控？'))return;try{await saveVerifiedRule('v3-revise',{id:r.id,revision:r.revision,expression:spec(true).expression,policy:monitorPolicy(),view:freezeChartView(chartView,r.coins)});await refreshMonitor()}catch(e){$('monitorStatus').textContent=displayText(e.message)}};
 const external=document.createElement('button');
 external.textContent=r.external_enabled?(lang==='en'?translateEnglish('Disable Telegram', $('language').value):lang==='zh-Hant'?'關閉 Telegram 提醒':'关闭 Telegram 提醒'):(lang==='en'?translateEnglish('Enable Telegram', $('language').value):lang==='zh-Hant'?'啟用 Telegram 提醒':'启用 Telegram 提醒');
 external.disabled=!r.external_enabled&&!d.externalAvailable;
 if(!r.external_enabled&&!d.telegram?.linked)external.textContent=lang==='en'?translateEnglish('Connect Telegram', $('language').value):lang==='zh-Hant'?'綁定 Telegram':'绑定 Telegram';
 external.onclick=async()=>{if(!r.external_enabled&&!d.telegram?.linked){location.href='/account/#notifications';return}if(!r.external_enabled&&!await confirmUI(lang==='en'?translateEnglish('Send this rule’s alerts to your connected Telegram?', $('language').value):lang==='zh-Hant'?'將此規則提醒發送至已綁定的 Telegram？':'将此规则提醒发送至已绑定的 Telegram？'))return;try{if(!r.external_enabled)await syncTelegramLocale();await api('v3-external',{id:r.id,enabled:!r.external_enabled});await refreshMonitor()}catch(e){$('monitorStatus').textContent=displayText(e.message)}};
 s.append(' · '+(r.external_enabled?(lang==='en'?'Telegram authorized':lang==='zh-Hant'?'Telegram 已授權':'Telegram 已授权'):(lang==='en'?'Telegram not authorized':lang==='zh-Hant'?'Telegram 未授權':'Telegram 未授权')));s.prepend(iconLabel(describeMarket(r.coins[0]),'',16));a.append(s,b,load,revise,external);$('savedRules').append(a);
 }
 for(const e of d.events){
 const a=document.createElement('article'),s=document.createElement('span'),b=document.createElement('button');
 s.textContent=e.coin+' · '+new Date(e.created).toLocaleString()+(e.recovery_kind?' · '+(lang==='en'?translateEnglish('Late reconstruction', $('language').value):lang==='zh-Hant'?'遲到補算':'迟到补算'):'')+(e.external_status?' · '+e.external_status:'');b.textContent=c[10];s.prepend(iconLabel(describeMarket(e.coin),'',16));
 b.onclick=()=>{location.href='/v3/?event='+encodeURIComponent(e.id)};a.append(s,b);$('inbox').append(a);
 }
 if(!d.events.length)$('inbox').textContent=c[11];
}
let syncedTelegramLocale=null,localeWrite=Promise.resolve();
function showLocaleSyncError(){$('monitorStatus').textContent=lang==='en'?translateEnglish('Could not sync notification language. Refresh to retry.', $('language').value):lang==='zh-Hant'?'無法同步通知語言，請重新整理。':'无法同步通知语言，请刷新重试。'}
function syncTelegramLocale(){
 const wanted=$('language').value,session=binding;
 const operation=localeWrite.catch(()=>{}).then(async()=>{
  if(!session||session!==binding)return;
  if(syncedTelegramLocale===wanted)return;
  await saveNotificationLocale(wanted,session);
  if(session===binding)syncedTelegramLocale=wanted;
 });
 localeWrite=operation;return operation;
}
function monitorError(e){const box=$('monitorStatus');box.textContent=displayText(e.message);if(e.message===monitorCopy[lang][5]){const a=document.createElement('a');a.href=loginURL(location.pathname+location.search+location.hash);a.textContent=lang==='en'?translateEnglish('Sign in to save alerts', $('language').value):lang==='zh-Hant'?'登入以儲存提醒':'登录以保存提醒';box.append(' · ',a)}}
let monitorRead=null;
function refreshMonitor(){
 if(!monitorRead)monitorRead=readMonitor().finally(()=>{monitorRead=null});
 return monitorRead;
}
async function readMonitor(){
 try{monitorData=await api('v3-rules');renderMonitor();if(syncedTelegramLocale!==$('language').value){try{if(monitorData.telegram?.locale===$('language').value)syncedTelegramLocale=$('language').value;else await syncTelegramLocale()}catch{showLocaleSyncError()}}return true}catch(e){if(e.status===401||e.status===403){monitorData=null;$('pineAlertTemplate').hidden=true;$('savedRules').replaceChildren();$('inbox').replaceChildren()}monitorError(e);return false}
}
$('saveRule').onclick=async()=>{
 try{
 const coins=[...new Set($('coins').value.split(',').map(x=>x.trim()).filter(Boolean))];
 if(coins.some(isSpotMarket)&&requiresPerpetual(spec(true).expression))throw Error('Derivatives conditions are not applicable to spot');
 if($('provisionalMode').checked&&!monitorData?.realtimeAvailable)throw Error(lang==='en'?translateEnglish('Realtime background rules are unavailable; turn off forming-candle preview to save a confirmed rule.', $('language').value):lang==='zh-Hant'?'即時背景規則尚未啟用；請關閉未收盤預覽以儲存收盤規則。':'实时后台规则尚未启用；请关闭未收盘预览以保存收盘规则。');
 const view=freezeChartView(chartView,coins);const saved=await saveVerifiedRule('v3-rules',{rule:{...spec(true),evaluationMode:$('provisionalMode').checked?'provisional':'confirmed',...(view?{view}:{})},coins,policy:monitorPolicy()});if($('telegramOnSave').checked){try{await syncTelegramLocale();await api('v3-external',{id:saved.id,enabled:true})}catch(e){await refreshMonitor();$('monitorStatus').textContent=uiTranslate('规则已保存（暂停），但 Telegram 授权未确认。请在已保存规则中重试授权，避免重复创建规则。')+' · '+displayText(e.message);return}}await refreshMonitor();$('monitorStatus').textContent=lang==='en'?translateEnglish('Rule saved paused. Click Enable in the saved rules list to start background monitoring.', $('language').value):lang==='zh-Hant'?'規則已暫停儲存。點擊已儲存規則中的「啟用」以開始背景監控。':'规则已暂停保存。点击已保存规则中的“启用”开始后台监控。';
 }catch(e){monitorError(e)}
};
$('refreshRules').onclick=refreshMonitor;
const pineTemplate=document.createElement('button');pineTemplate.id='pineAlertTemplate';pineTemplate.type='button';pineTemplate.hidden=true;
function pineTemplateLabel(){pineTemplate.textContent=lang==='en'?translateEnglish('Private Pine alert template', $('language').value):lang==='zh-Hant'?'私有 Pine 提醒範本':'私有 Pine 提醒模板';}
pineTemplateLabel();$('saveRule').after(pineTemplate);document.addEventListener('charts:locale-changed',pineTemplateLabel);
pineTemplate.onclick=()=>{
 const example={op:'pineAlert',engine:'auto',period:'1m',lookback:100,title:'Up candle',source:'//@version=6\nindicator("Alert")\nalertcondition(close>open,"Up candle","Up candle")'};
 $('customEnabled').checked=true;$('customRule').value=JSON.stringify(example,null,2);$('customTitle').parentElement.open=true;
 $('provisionalMode').checked=false;$('provisionalMode').onchange();loadPolicy({mode:'once-per-bar',period:example.period});
 $('monitorStatus').textContent=lang==='en'?translateEnglish('Private closed bars only; recomputes on the fixed rolling lookback. Choose the exact alertcondition title and matching trigger period. No historical backfill.', $('language').value):lang==='zh-Hant'?'僅限私有已收盤K線；固定滾動視窗重算。請設定完全相符的 alertcondition 標題及觸發週期，不補發歷史。':'仅限私有已收盘K线；固定滚动窗口重算。请设置完全匹配的 alertcondition 标题及触发周期，不补发历史。';
};

const eventL=(...args)=>eventText($('language').value,...args);
let activeEvent=null,eventError=null;
function eventMode(){document.body.classList.add('event-page');try{document.body.classList.toggle('light',JSON.parse(localStorage.getItem('charts-v1')??'null')?.theme==='light')}catch{};$('eventBack').hidden=false;eventLabels()}
function eventLabels(){
 const labels={eventBack:eventL('Back to scanner','返回掃描工作台','返回扫描工作台'),snapshotTitle:eventL('Alert details','提醒詳情','提醒详情'),eventKicker:eventL('Market alerts / History','行情提醒 / 歷史記錄','行情提醒 / 历史记录'),eventDescription:eventL('See why this alert was generated using the market data recorded at that time, not live prices.','查看當時的行情與提醒原因，而非目前即時價格。','查看当时的行情与提醒原因，而非当前实时价格。'),eventWhy:eventL('Why did I receive this alert?','為什麼收到這條提醒？','为什么收到这条提醒？'),eventChartTitle:eventL('Market chart at the time','觸發時的行情圖','触发时的行情图'),eventChartDescription:eventL('Historical candles from the saved record. Times on the chart are UTC.','使用已保存的歷史 K 線，圖表時間為 UTC。','使用已保存的历史 K 线，图表时间为 UTC。'),eventPeriodLabel:eventL('Timeframe','週期','周期'),eventNoteTitle:eventL('My review notes','我的復盤筆記','我的复盘笔记'),eventNoteHelp:eventL('Record what you noticed or decided. This does not change the alert rule.','記錄你的觀察或判斷，不會修改提醒規則。','记录你的观察或判断，不会修改提醒规则。'),eventRawTitle:eventL('Original record (advanced)','原始記錄（進階）','原始记录（进阶）'),eventRawHelp:eventL('Technical data saved when the alert was generated, for verification.','提醒產生時保存的技術資料，供核對。','提醒产生时保存的技术数据，供核对。'),eventSignIn:eventL('Sign in to Charts','登入 Charts','登录 Charts'),eventRetry:eventL('Try again','重試','重试')};
 for(const [id,label] of Object.entries(labels))$(id).textContent=label;document.title=labels.snapshotTitle+' | PolyEase Charts';
 if(!frozen)renderEventStatus(eventError);
}
function renderEventStatus(error){$('eventLoadingTitle').textContent=error?eventL('Unable to open this alert','無法開啟這條提醒','无法打开这条提醒'):eventL('Loading alert…','正在載入提醒…','正在加载提醒…');$('eventLoadingMessage').textContent=error?error===monitorCopy[lang][5]?error:eventL('The alert could not be loaded or verified. Check that you are signed in to the original account, then retry.','無法載入或驗證提醒，請確認登入原帳戶後重試。','无法加载或验证提醒，请确认登录原账户后重试。'):eventL('Retrieving the original alert record.','正在取得原始提醒記錄。','正在获取原始提醒记录。');$('eventSignIn').hidden=$('eventRetry').hidden=!error}
function renderEvent(){
 eventLabels();const view=eventPresentation(frozen,$('language').value),date=v=>Number.isFinite(v)?new Date(v).toLocaleString(lang):'—';
 $('snapshotTitle').prepend(iconLabel(describeMarket(frozen.coin),'',28));
 $('snapshotMeta').replaceChildren();
 const metrics=[[eventL('Market','交易標的','交易标的'),frozen.coin+' · '+(isSpotMarket(frozen.coin)?eventL('Spot','現貨','现货'):eventL('Perpetual','永續合約','永续合约'))],[eventL('Condition status','條件結果','条件结果'),view.state],[eventL('Alert recorded at (local time)','提醒記錄時間（本地）','提醒记录时间（本地）'),date(frozen.detectedAt)],[eventL('Market evaluated at (local time)','行情判斷時間（本地）','行情判断时间（本地）'),date(frozen.evaluation?.time)],[eventL('Data type','行情類型','行情类型'),view.provisional?eventL('Candle still forming','K 線尚未收盤','K 线尚未收盘'):view.confirmed?eventL('Closed candles','已收盤 K 線','已收盘 K 线'):'—']];
 for(const [label,value] of metrics){const box=document.createElement('div'),name=document.createElement('span'),v=document.createElement('strong');box.className='event-metric';name.textContent=label;v.textContent=value;box.append(name,v);$('snapshotMeta').append(box)}
 $('eventTriggerMode').textContent=view.mode+(view.late?' · '+eventL('Recovered after the market event; this was not a real-time alert.','事後補算，並非即時提醒。','事后补算，并非即时提醒。'):'')+(view.provisional?' · '+eventL('The condition may change before the candle closes.','收盤前條件可能改變。','收盘前条件可能改变。'):'');
 function condition(n){const el=document.createElement('div'),row=document.createElement('div'),title=document.createElement('strong'),status=document.createElement('span');el.className='event-condition';row.className='event-condition-row';status.className='event-state';status.dataset.hit=n.hit===true?'true':n.hit===false?'false':'unknown';title.textContent=n.title;status.textContent=n.state;row.append(title,status);el.append(row);if(n.detail){const p=document.createElement('p');p.textContent=n.detail;el.append(p)}if(n.children.length){const group=document.createElement('div');group.className='event-condition-children';group.append(...n.children.map(condition));el.append(group)}return el}
 $('eventConditions').replaceChildren(condition(view.condition));
}
async function openEvent(id){
 activeEvent=id;eventError=null;eventMode();$('eventLoading').hidden=false;$('snapshotSection').hidden=true;renderEventStatus(null);
 try{
 const data=await api('v3-event',{id});
 const raw=JSON.stringify(data.evidence),hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(raw)))).map(x=>x.toString(16).padStart(2,'0')).join('');
 if(hash!==data.digest)throw Error('Snapshot digest mismatch');
 openedEvent=id;noteRevision=data.note?.revision??0;$('eventNote').value=data.note?.note??'';$('noteStatus').textContent='';frozen=data.evidence;$('snapshotSection').hidden=false;$('eventLoading').hidden=true;
 $('snapshotPeriod').replaceChildren();
 for(const p of Object.keys(frozen.inputs.bars??{})){const o=document.createElement('option');o.value=p;o.textContent=p;$('snapshotPeriod').append(o)}
 for(const p of Object.keys(frozen.inputs.references?.BTC?.bars??{})){const o=document.createElement('option');o.value='BTC:'+p;o.textContent='BTC · '+p;$('snapshotPeriod').append(o)}
 $('snapshotEvidence').textContent=JSON.stringify({rule:frozen.rule,evaluation:frozen.evaluation,coverage:frozen.inputs.coverage,trigger:frozen.trigger,recovery:frozen.recovery},null,2);
 renderEvent();drawSnapshot();
 }catch(e){eventError=e.message;$('eventLoading').hidden=false;$('snapshotSection').hidden=true;renderEventStatus(eventError)}
}
$('eventRetry').onclick=()=>{if(activeEvent)openEvent(activeEvent)};
document.addEventListener('charts:locale-changed',()=>{if(activeEvent){if(frozen){renderEvent();drawSnapshot()}else eventLabels()}});
let nativeSnapshot=null;
function drawSnapshot(){
 nativeSnapshot?.dispose();nativeSnapshot=null;const nativeHost=$('snapshotNativeChart');nativeHost.hidden=true;$('snapshotChart').hidden=false;
 const canvas=$('snapshotChart'),w=Math.max(1,canvas.clientWidth),h=260,dpr=devicePixelRatio||1;
 canvas.width=w*dpr;canvas.height=h*dpr;const ctx=canvas.getContext('2d');ctx.scale(dpr,dpr);
 const key=$('snapshotPeriod').value,ref=key.startsWith('BTC:'),period=ref?key.slice(4):key;
 const allRows=((ref?frozen?.inputs.references?.BTC?.bars:frozen?.inputs.bars)?.[period]??[]).filter(r=>r.confirmed&&r.availableAt<=frozen.detectedAt&&r.timestamp+periods[period]<=frozen.evaluation.time);
 const live=(ref?frozen?.inputs.references?.BTC:frozen?.inputs)?.provisionalBars?.[period];
 if(frozen.rule.evaluationMode==='provisional'&&live?.confirmed===false&&live.availableAt<=frozen.evaluation.time&&live.timestamp===Math.floor(frozen.evaluation.time/periods[period])*periods[period])allRows.push(live);
 const rows=allRows.slice(-80);
 if(allRows.length){
  try{
   nativeHost.hidden=false;
   const renderRule=ref?{expression:{op:'gt',left:{kind:'constant',value:1},right:{kind:'constant',value:0}}}:frozen.rule;
   const mounted=mountNativeSnapshot(nativeHost,{rule:renderRule,coin:ref?'BTC':frozen.coin,period,rows:allRows,theme:document.body.classList.contains('light')?'light':'dark'});nativeSnapshot=mounted;$('snapshotChart').hidden=true;
   const update=()=>{if(nativeSnapshot!==mounted)return;const rendered=mounted.rendered();nativeHost.dataset.rendered=rendered.join(',');const failed=mounted.records.filter(r=>!rendered.includes(r.id)).map(r=>r.name);$('snapshotOverlayInfo').textContent=(lang==='en'?translateEnglish('Frozen drawings: ', $('language').value):lang==='zh-Hant'?'凍結繪圖：':'冻结绘图：')+mounted.captured+' · '+rendered.length+(mounted.unavailable.length||failed.length?' · '+(lang==='en'?translateEnglish('Unavailable: ', $('language').value):'未能復原：')+[...mounted.unavailable,...failed].join(', '):'')};
   requestAnimationFrame(()=>requestAnimationFrame(update));return;
  }catch(e){nativeSnapshot?.dispose();nativeSnapshot=null;nativeHost.hidden=true;$('snapshotChart').hidden=false}
 }
 if(!rows.length){$('snapshotOverlayInfo').textContent='';ctx.fillStyle='#888';ctx.fillText(eventL('No candle data in this record','此記錄沒有 K 線資料','此记录没有 K 线数据'),12,24);return}
 const overlays=ref?{lines:[],annotations:[],unsupported:[],captured:0}:snapshotOverlays(frozen.rule,frozen.coin,period),lines=overlays.lines;
 $('snapshotOverlayInfo').textContent=overlays.captured?(lang==='en'?translateEnglish('Frozen drawings: ', $('language').value):lang==='zh-Hant'?'凍結繪圖：':'冻结绘图：')+overlays.captured+(overlays.unsupported.length?' · '+(lang==='en'?translateEnglish('Not rendered; original records retained: ', $('language').value):lang==='zh-Hant'?'未繪製，保留原始記錄：':'未绘制，保留原始记录：')+overlays.unsupported.join(', '):''):'';
 const lineValues=overlayValues(overlays,rows,period);
 const lo=Math.min(...rows.map(r=>r.low),...lineValues),hi=Math.max(...rows.map(r=>r.high),...lineValues),span=hi-lo||1,step=(w-24)/rows.length,y=v=>12+(hi-v)/span*(h-42);
 rows.forEach((r,i)=>{const x=12+(i+.5)*step;ctx.strokeStyle=ctx.fillStyle=r.close>=r.open?'#169c83':'#d74c5c';ctx.beginPath();ctx.moveTo(x,y(r.high));ctx.lineTo(x,y(r.low));ctx.stroke();ctx.fillRect(x-step*.3,Math.min(y(r.open),y(r.close)),Math.max(1,step*.6),Math.max(1,Math.abs(y(r.open)-y(r.close))))});
 for(const line of lines){ctx.strokeStyle=line.color??'#b88c35';ctx.lineWidth=line.width??1.5;ctx.setLineDash(line.lineType==='dashed'?[5,4]:[]);ctx.beginPath();let pen=false;rows.forEach((r,i)=>{const v=drawingValue(line,r.timestamp);if(v===null){pen=false;return}const x=12+(i+.5)*step;if(pen)ctx.lineTo(x,y(v));else ctx.moveTo(x,y(v));pen=true});ctx.stroke()}
 ctx.setLineDash([]);ctx.font='12px system-ui';ctx.textAlign='left';
 for(const a of overlays.annotations){const i=rows.findIndex(r=>a.point.timestamp>=r.timestamp&&a.point.timestamp<r.timestamp+periods[period]);if(i<0)continue;if(a.fontSize!==undefined){paintAnnotation(ctx,textBox({x:12+(i+.5)*step,y:y(a.point.value)},a),a.color??'#b88c35');continue}ctx.fillStyle=a.color??'#b88c35';ctx.fillText(a.label,Math.min(w-8,12+(i+.5)*step+4),Math.max(12,y(a.point.value)-5),Math.max(1,w-24-(i+.5)*step))}
 ctx.fillStyle='#888';ctx.font='11px system-ui';ctx.fillText(new Date(rows[0].timestamp).toLocaleDateString(),12,h-8);ctx.textAlign='right';ctx.fillText(new Date(rows.at(-1).timestamp).toLocaleDateString(),w-12,h-8);
}
$('snapshotPeriod').onchange=drawSnapshot;
window.addEventListener('resize',()=>{if(frozen&&!nativeSnapshot)drawSnapshot()});
// The shared research shell owns the theme, including changes from other tabs.
let snapshotLight=document.body.classList.contains('light');
new MutationObserver(()=>{const light=document.body.classList.contains('light');if(light!==snapshotLight){snapshotLight=light;if(frozen&&activeEvent)drawSnapshot()}}).observe(document.body,{attributes:true,attributeFilter:['class']});

document.addEventListener('charts:locale-changed',monitorText);
monitorText();
const requestedEvent=new URL(location.href).searchParams.get('event');if(requestedEvent&&/^[a-f0-9-]{36}$/.test(requestedEvent))openEvent(requestedEvent);else refreshMonitor();

let visualEditor=null,visualSource=null;
function loadVisual(expression){
 validateExpression(expression);
 visualEditor=mountRuleEditor($('visualRules'),expression,()=>$('language').value);visualSource=JSON.stringify(expression);
 $('visualStatus').textContent='';
}
const defaultVisual={op:'and',children:[{op:'gt',left:{kind:'close',period:'1h'},right:constant(0)}]};
loadVisual(defaultVisual);
const templateText={
 en:['Alert type','Choose a template','Price','RSI','Volume','Funding','Combined scan','Custom','Use template','Choose a template to inspect its condition. Applying it does not save or activate a monitor.'],
 'zh-Hant':['提醒類型','選擇範本','價格','RSI','成交量','資金費率','組合掃描','自訂','使用範本','選擇範本查看條件；使用範本不會自動儲存或啟用監控。'],
 'zh-Hans':['提醒类型','选择模板','价格','RSI','成交量','资金费率','组合扫描','自定义','使用模板','选择模板后查看条件；使用模板不会自动保存或启动监控。']};
function templateCopy(){const labels=(templateText[lang]??templateText.en).map(x=>translateEnglish(x,$('language').value));$('ruleTemplateLabel').textContent=labels[0];[...$('ruleTemplate').options].forEach((o,i)=>o.textContent=labels[i+1]);$('applyRuleTemplate').textContent=labels[8];if(!$('ruleTemplate').value)$('ruleTemplateSummary').textContent=labels[9]}
const mobileContext=new URLSearchParams(location.hash.slice(1)),contextPeriod=Object.hasOwn(periods,mobileContext.get('period'))?mobileContext.get('period'):null,contextPrice=Number(mobileContext.get('price')),contextMarket=mobileContext.get('market'),contextWatch=mobileContext.get('watch')?.split(',').filter(x=>/^[A-Za-z0-9._:@-]{1,30}$/.test(x)).slice(0,16)??[];
const trMobile=(zh,en,tw=zh)=>lang==='en'?translateEnglish(en,$('language').value):lang==='zh-Hant'?tw:zh;
const marketChoice=(id,values,label)=>{const b=$(id);b.hidden=!values.length;b.textContent=label;b.onclick=()=>{$('allMarkets').checked=false;$('coins').value=values.join(',');$('coins').dispatchEvent(new Event('change'))}};
marketChoice('useChartMarket',contextMarket&&/^[A-Za-z0-9._:@-]{1,30}$/.test(contextMarket)?[contextMarket]:[],trMobile('当前图表','Current chart','目前圖表'));
marketChoice('useChartWatch',contextWatch,trMobile('自选列表','Watchlist','自選列表'));
let mobileThreshold=null,mobileTemplatePeriod=null;
const simpleTemplates={
 price:{op:'gte',left:{kind:'close',period:'1h'},right:constant(100)},
 rsi:{op:'lte',left:{kind:'indicator',period:'4h',name:'RSI',params:[14],field:'p0'},right:constant(30)},
 volume:{op:'gte',left:{kind:'volume',period:'1h'},right:{kind:'indicator',period:'1h',name:'VOL',params:[20],field:'p0',scale:2}},
 funding:{op:'lte',left:{kind:'funding',maxAge:300000},right:constant(0)}
};
function mobileTemplateExpression(key){
 const expression=structuredClone(simpleTemplates[key]);if(contextPeriod&&['price','rsi','volume'].includes(key)){expression.left.period=contextPeriod;if(key==='volume')expression.right.period=contextPeriod}
 if(key==='price'&&Number.isFinite(contextPrice)&&contextPrice>0)expression.right.value=contextPrice;
 if(mobileTemplatePeriod&&['price','rsi','volume'].includes(key)){expression.left.period=mobileTemplatePeriod;if(key==='volume')expression.right.period=mobileTemplatePeriod}
 if(mobileThreshold!==null){if(key==='volume')expression.right.scale=mobileThreshold;else expression.right.value=mobileThreshold}
 return expression
}
function renderMobileThreshold(key){
 mobileThreshold=null;mobileTemplatePeriod=null;const host=$('mobileRuleThreshold');host.replaceChildren()
 if(simpleTemplates[key]){
  const expression=mobileTemplateExpression(key),row=document.createElement('div');row.className='template-simple-inputs'
  if(['price','rsi','volume'].includes(key)){const label=document.createElement('label'),select=document.createElement('select');label.append(document.createTextNode(uiTranslate('周期',$('language').value)+' '),select);for(const p of Object.keys(periods))select.add(new Option(p,p));select.value=expression.left.period;select.onchange=()=>{mobileTemplatePeriod=select.value;$('ruleTemplateSummary').textContent=templateSummary(key)};row.append(label)}
  const label=document.createElement('label'),input=document.createElement('input');input.type='number';input.step='any';input.id='template-threshold-value';input.required=true;input.value=String(key==='volume'?expression.right.scale:key==='funding'?expression.right.value*100:expression.right.value)
  if(key==='price'||key==='volume')input.min='0.00000001';if(key==='rsi'){input.min='0';input.max='100'}
  label.append(document.createTextNode(uiTranslate('数值',$('language').value)+(key==='funding'?' (%)':key==='volume'?' (×)':'')+' '),input);row.append(label);host.append(row)
  input.oninput=()=>{if(input.validity.valid&&input.value!==''){mobileThreshold=Number(input.value)/(key==='funding'?100:1);$('ruleTemplateSummary').textContent=templateSummary(key)}}
 }

 let values=key==='price'&&contextPrice>0&&Number.isFinite(contextPrice)?[.99,1,1.01,1.03,1.05].map(x=>Number((contextPrice*x).toPrecision(7))):key==='rsi'?[20,25,30,35,40]:key==='volume'?[1.5,2,3,5]:key==='funding'?[-.0001,0,.0001]:[];
 for(const v of values){const b=document.createElement('button');b.type='button';b.textContent=key==='volume'?v+'×':key==='funding'?(v*100).toFixed(2)+'%':String(v);b.onclick=()=>{mobileThreshold=v;const input=$('template-threshold-value');if(input)input.value=String(key==='funding'?v*100:v);for(const x of host.querySelectorAll('button'))x.setAttribute('aria-pressed',String(x===b));$('ruleTemplateSummary').textContent=templateSummary(key)};host.append(b)}
}
const templateSummary=key=>{
 if(simpleTemplates[key]){const x=mobileTemplateExpression(key),p=x.left.period??'';return key==='price'?p+' '+trMobile('收盘价','Close','收盤價')+' ≥ '+x.right.value:key==='rsi'?p+' RSI(14) ≤ '+x.right.value:key==='volume'?p+' '+trMobile('成交量','Volume')+' ≥ '+x.right.scale+' × VOL(20)':trMobile('当前资金费率','Current funding','目前資金費率')+' ≤ '+(x.right.value*100).toFixed(4)+'%'}
 return key==='scan'?trMobile('组合扫描：使用下方已显示的条件','Combined scan: use the displayed conditions','組合掃描：使用下方已顯示的條件'):trMobile('使用可视化条件编辑器','Use the visual rule editor','使用視覺化條件編輯器')
};
$('ruleTemplate').onchange=()=>{const key=$('ruleTemplate').value;renderMobileThreshold(key);$('ruleTemplateSummary').textContent=key?templateSummary(key):templateText[lang]?.[9]||templateText.en[9]};
$('applyRuleTemplate').onclick=()=>{const key=$('ruleTemplate').value;if(!key)return;if(key==='custom'){$('customTitle').closest('details').open=true;$('visualRules').scrollIntoView({block:'nearest'});return}if(key==='scan'){$('customEnabled').checked=false;$('customTitle').closest('details').open=false;$('ruleTemplateSummary').textContent=templateSummary(key);return}const input=$('template-threshold-value');if(input&&!input.reportValidity())return;const expression=mobileTemplateExpression(key);validateExpression(expression);loadVisual(expression);$('customRule').value=JSON.stringify(expression,null,2);$('customEnabled').checked=true;$('customTitle').closest('details').open=false;$('ruleTemplateSummary').textContent=templateSummary(key)};
if(contextPeriod&&contextMarket&&mobileContext.get('template')==='scan')$('ruleTemplate').value='scan';
if(contextPeriod&&contextMarket&&mobileContext.get('template')==='price'&&(/^[A-Za-z0-9._:-]{1,30}$/.test(contextMarket)||isSpotMarket(contextMarket))&&!contextMarket.startsWith('BINANCE:')){
 $('allMarkets').checked=false;$('coins').disabled=false;$('coins').value=contextMarket;$('ruleTemplate').value='price';$('ruleTemplate').onchange();if(Number.isFinite(contextPrice)&&contextPrice>0)$('applyRuleTemplate').click();
}

// A chart price alert is a focused confirmed-close draft, not an implicit scan.
// Keep the existing validated save, notification authorization and enable paths.
if(contextPeriod&&contextMarket&&mobileContext.get('template')==='price'&&!mobileContext.has('drawing')&&(/^[A-Za-z0-9._:-]{1,30}$/.test(contextMarket)||isSpotMarket(contextMarket))&&!contextMarket.startsWith('BINANCE:')&&!isFinancial(contextMarket)){
 const card=document.createElement('section');card.id='simple-price-alert';
 const title=document.createElement('h2'),identity=document.createElement('p'),hint=document.createElement('p'),draft=document.createElement('p'),fields=document.createElement('div');
 fields.className='simple-price-fields';draft.setAttribute('role','status')
 const field=(label,input)=>{const node=document.createElement('label');node.append(label,input);fields.append(node)}
 const period=document.createElement('select');for(const p of Object.keys(periods))period.add(new Option(p,p));period.value=contextPeriod;
 const direction=document.createElement('select');direction.add(new Option('≥','gte'));direction.add(new Option('≤','lte'));direction.value=mobileContext.get('direction')==='lte'?'lte':'gte'
 const price=document.createElement('input');price.type='number';price.min='0.00000001';price.step='any';price.required=true;price.value=Number.isFinite(contextPrice)&&contextPrice>0?String(contextPrice):''
 field(trMobile('收盘周期','Close timeframe','收盤週期'),period);field(trMobile('方向','Direction'),direction);field(trMobile('阈值价格','Threshold price','閾值價格')+(!isSpotMarket(contextMarket)?' (USD)':contextMarket==='PURR/USDC'?' (USDC)':''),price)
 const venue='Hyperliquid'+(!isSpotMarket(contextMarket)&&contextMarket.includes(':')?' · '+contextMarket.split(':')[0].toUpperCase():'')
 const status=$('monitorStatus'),save=$('saveRule'),saveOriginal=save.onclick,telegram=$('telegramOnSave').closest('label'),telegramHint=$('telegramDeliveryHint'),telegramSetup=$('telegramSetup').parentElement
 const preview=document.createElement('button');preview.type='button';preview.textContent=trMobile('试算一次（不启用）','Preview once (not enabled)','試算一次（不啟用）')
 const advanced=document.createElement('a');advanced.href=location.pathname+'#market='+encodeURIComponent(contextMarket)+'&period='+encodeURIComponent(contextPeriod)+'&template=scan';advanced.textContent=trMobile('高级智能扫描','Advanced smart scan','進階智能掃描')
 advanced.onclick=e=>{e.preventDefault();location.href=advanced.href;location.reload()}
 const main=document.querySelector('main'),intro=main.querySelector('.research-intro');intro.after(card)
 const previewStatus=document.createElement('p');previewStatus.setAttribute('role','status');previewStatus.hidden=true;const scanStatus=$('status');new MutationObserver(()=>{if(!previewStatus.hidden)previewStatus.textContent=scanStatus.textContent}).observe(scanStatus,{childList:true,characterData:true,subtree:true});card.append(title,identity,fields,hint,telegramSetup,telegram,telegramHint,save,status,draft,preview,previewStatus,advanced)
 document.body.classList.add('simple-price-mode')
 const syncDraft=()=>{
  const params=new URLSearchParams(location.hash.slice(1));params.set('period',period.value);params.set('direction',direction.value);params.set('price',price.value);history.replaceState(null,'',location.pathname+location.search+'#'+params);const login=status.querySelector('a');if(login)login.href=loginURL(location.pathname+location.search+location.hash)
  const valid=price.value!==''&&price.validity.valid&&Number.isFinite(Number(price.value));if(!valid)return false
  const expression={op:direction.value,left:{kind:'close',period:period.value},right:constant(Number(price.value))};validateExpression(expression)
  $('allMarkets').checked=false;$('coins').disabled=false;$('coins').value=contextMarket;$('customEnabled').checked=true;$('customRule').value=JSON.stringify(expression,null,2);loadVisual(expression)
  $('provisionalMode').checked=false;loadPolicy({mode:'edge'});return true
 }
 let savingSimple=false;
 const copySimple=()=>{title.textContent=trMobile('创建价格提醒','Create price alert','建立價格提醒');identity.textContent=contextMarket+' · '+venue+' · '+typeLabel(contextMarket)
  hint.textContent=trMobile('仅按所选周期已收盘的K线判断。盘中越过阈值不会立即提醒；保存后仍须启用规则。','Checks completed candles only. Intrabar crossings do not notify immediately; enable the rule after saving.','僅按所選週期已收盤K線判斷；儲存後仍須啟用規則。')
  if(!monitorData&& !status.querySelector('a')){save.disabled=true;save.textContent=trMobile('等待账户状态','Checking account status','等待帳戶狀態');return}save.disabled=savingSimple;save.textContent=status.querySelector('a')?trMobile('登录并继续设置','Sign in and continue','登入並繼續設定'):trMobile('保存提醒（未启用）','Save alert (paused)','儲存提醒（未啟用）')}
 const refreshCopy=new MutationObserver(copySimple);refreshCopy.observe(status,{childList:true,subtree:true,characterData:true});document.addEventListener('charts:locale-changed',copySimple);copySimple()
 for(const el of [period,direction,price])el.addEventListener('change',()=>{syncDraft();draft.textContent=trMobile('草稿 · 尚未启用','Draft · not enabled','草稿 · 尚未啟用')})
 price.addEventListener('input',()=>{syncDraft();draft.textContent=trMobile('草稿 · 尚未启用','Draft · not enabled','草稿 · 尚未啟用')})
 save.onclick=async()=>{if(!price.reportValidity()||!syncDraft())return;savingSimple=true;save.disabled=true;try{if(status.querySelector('a')){location.href=loginURL(location.pathname+location.search+location.hash);return}draft.textContent='';await saveOriginal();}finally{savingSimple=false;copySimple()}}
 preview.onclick=()=>{if(!price.reportValidity()||!syncDraft())return;document.body.classList.add('simple-price-preview');previewStatus.hidden=false;draft.textContent=trMobile('试算结果不代表提醒已启用。','Preview results do not enable the alert.','試算結果不代表提醒已啟用。');$('trackScan').checked=false;void runScan({rule:spec(),full:false,coins:[contextMarket],track:false,marketType:'all'});$('resultsTitle').scrollIntoView({block:'start'})}
 $('ux-create-alert').href='#simple-price-alert';$('ux-create-alert').onclick=e=>{e.preventDefault();card.scrollIntoView({block:'start'});price.focus({preventScroll:true})}
 syncDraft();draft.textContent=trMobile('草稿 · 尚未启用','Draft · not enabled','草稿 · 尚未啟用')
}

const positionPriceDraft=parsePositionPriceAlertDraft(location.hash.slice(1))
if(positionPriceDraft){
 const {coin,expression}=positionPriceDraft
 validateExpression(expression);$('allMarkets').checked=false;$('coins').disabled=false;$('coins').value=coin
 $('customEnabled').checked=true;$('customRule').value=JSON.stringify(expression,null,2);loadVisual(expression)
 $('customTitle').value=uiTranslate('持仓预警')+' · '+coin
 $('customTitle').closest('details').open=true;$('ruleTemplate').value='custom';$('ruleTemplate').onchange()
 $('provisionalMode').checked=false;$('provisionalNotice').hidden=true;loadPolicy({mode:'edge'})
 $('monitorStatus').textContent=uiTranslate('预警草稿，请核对触发价后保存并启用。')
}

if(isFinancial(contextMarket)&&mobileContext.get('template')==='financial'){
 const expression={op:'gte',left:{kind:'financial',series:contextMarket},right:constant(Number.isFinite(contextPrice)&&contextPrice>0?contextPrice:0)};
 $('allMarkets').checked=false;$('coins').disabled=false;$('coins').value=contextMarket;
 $('customEnabled').checked=true;$('customRule').value=JSON.stringify(expression,null,2);loadVisual(expression);
 $('customTitle').closest('details').open=true;$('ruleTemplate').value='custom';$('ruleTemplate').onchange();
 $('provisionalMode').checked=false;$('provisionalNotice').hidden=true;loadPolicy({mode:'edge'});
 $('monitorStatus').textContent=trMobile('金融观察值提醒草稿，修改阈值后保存并启用。','Financial observation alert draft. Set your threshold, then save and enable.','金融觀察值提醒草稿，修改閾值後儲存並啟用。');
}
templateCopy();
if(matchMedia('(max-width:760px)').matches){
 for(const id of ['researchTitle','heatTitle']){
  const heading=$(id),section=heading?.closest('section');if(!section)continue;
  const details=document.createElement('details'),summary=document.createElement('summary');section.before(details);details.append(summary,section);summary.append(heading)
 }
}


$('loadVisualRule').onclick=()=>{try{loadVisual(JSON.parse($('customRule').value));$('visualStatus').textContent=lang==='en'?translateEnglish('Loaded without discarding conditions', $('language').value):'已载入完整表达式'}catch(e){$('visualStatus').textContent=displayText(e.message)}};
$('addCondition').onclick=()=>{try{const old=visualSource;loadVisual(visualEditor.add());visualSource=old}catch(e){$('visualStatus').textContent=displayText(e.message)}};
$('buildRule').onclick=()=>{try{
 const expr=visualEditor.read(),raw=$('customRule').value.trim();
 if(raw&&JSON.stringify(JSON.parse(raw))!==visualSource&&JSON.stringify(JSON.parse(raw))!==JSON.stringify(expr))throw Error(lang==='en'?translateEnglish('JSON differs; load it into the editor first.', $('language').value):'JSON 已变化，请先载入编辑器，避免覆盖规则。');
 $('customRule').value=JSON.stringify(expr,null,2);visualSource=JSON.stringify(expr);$('customEnabled').checked=true;$('visualStatus').textContent='';
}catch(e){$('visualStatus').textContent=displayText(e.message)}};
try{
 const fragment=new URLSearchParams(location.hash.slice(1)),draft=fragment.get('drawing');
 const market=fragment.get('market');if(market&&(/^[A-Za-z0-9._:-]{1,30}$/.test(market)||isSpotMarket(market)))$('coins').value=market;
 if(location.hash==='#tradingview-migration-alert'){
 const migrated=readMigrationAlert(localStorage)
 if(migrated){$('allMarkets').checked=false;$('coins').disabled=false;$('coins').value=alertCoins(migrated).join(',');$('customEnabled').checked=true;$('customRule').value=JSON.stringify(migrated.expression,null,2);$('customTitle').closest('details').open=true;$('provisionalMode').checked=false;$('provisionalMode').onchange();$('telegramOnSave').checked=false;loadPolicy(migrated.policy);if(!isPineAlert(migrated.expression))loadVisual(migrated.expression);$('monitorStatus').textContent=uiTranslate('已载入迁移提醒草稿，尚未保存或启用。')}
 }
 if(draft){
 const x=JSON.parse(draft),right=drawingOperand(x.drawing,x.period);
 chartView=freezeChartView(x.view,[x.coin]);showChartView();
 $('coins').value=x.coin;$('customEnabled').checked=true;
 $('customRule').value=JSON.stringify({op:'crossUp',left:{kind:'close',period:x.period},right},null,2);
 }
}catch(e){$('status').textContent=displayText(e.message)}
let lastResearchReport=null,lastSimulationReport=null;
function downloadReport(report,name){
 if(!report)return;const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
}
$('exportResearch').onclick=()=>downloadReport(lastResearchReport,'polyease-signal-research.json');
$('exportSimulation').onclick=()=>downloadReport(lastSimulationReport,'polyease-strategy-research.json');
$('runResearch').onclick=async()=>{
 lastResearchReport=null;$('exportResearch').disabled=true;
 try{
 const file=$('researchFile').files[0];if(!file||file.size>16000000)throw Error('Select JSON ≤16 MB');
 const raw=await file.text(),input=JSON.parse(raw),r=spec();
 if(paper?.state().actions.length&&!await confirmUI(lang==='en'?translateEnglish('Discard the current practice session? Export it first to retain it.', $('language').value):'替换当前模拟训练记录？如需保留，请先导出。'))return;
 initReplay(input,r,raw);
 const cutoff=$('studyCutoff').value?Date.parse($('studyCutoff').value+'Z'):null;
 const report=await researchReport(raw,r,{cutoff});
 lastResearchReport=report;$('exportResearch').disabled=false;$('researchResult').textContent=JSON.stringify(report,null,2);
 }catch(e){$('researchResult').textContent=displayText(e.message)}
};
function extraText(){
 const en=lang==='en',tw=lang==='zh-Hant';
 const labels=en?[translateEnglish('Custom rule', $('language').value),translateEnglish('Use custom rule', $('language').value),translateEnglish('Add condition', $('language').value),translateEnglish('Combination', $('language').value),translateEnglish('Generate JSON', $('language').value),translateEnglish('Historical signal study', $('language').value),translateEnglish('Import frozen data with actual availability timestamps; downloaded history is not assumed to have been available at the time.', $('language').value),translateEnglish('Study', $('language').value)]:tw?['自訂規則','使用自訂規則','新增條件','組合','產生 JSON','歷史訊號驗證','匯入含實際採集時間的凍結資料；不把目前下載的歷史行情當作當時已知資料。','驗證']:['自定义规则','使用自定义规则','添加条件','组合','生成 JSON','历史信号验证','导入含实际采集时间的冻结数据；不把当前下载的历史行情当作当时已知数据。','验证'];
 ['customTitle','customLabel','addCondition','loadVisualRule','buildRule','researchTitle','researchNotice','runResearch'].forEach((id,i)=>$(id).textContent=i===3?(en?translateEnglish('Load JSON into editor', $('language').value):tw?'將 JSON 載入編輯器':'将 JSON 载入编辑器'):labels[i]);
 $('studyCutoffLabel').textContent=en?translateEnglish('Chronological split (UTC, optional)', $('language').value):tw?'時間切分（UTC，選填）':'时间切分（UTC，可选）';
 $('aiTitle').textContent=en?translateEnglish('AI rule draft', $('language').value):tw?'AI 規則草稿':'AI 规则草稿';
 $('aiNotice').textContent=en?translateEnglish('Specify periods, indicator lengths, thresholds and units. Review all generated conditions; nothing is activated automatically. Do not include private information.', $('language').value):tw?'明確指定週期、指標長度、閾值與單位；生成後請核對，不會自動啟用。請勿輸入私人資訊。':'明确指定周期、指标长度、阈值与单位；生成后请核对，不会自动启用。请勿输入私人信息。';
 $('aiDraft').textContent=en?translateEnglish('Generate draft', $('language').value):tw?'產生草稿':'生成草稿';
 $('trackLabel').textContent=en?translateEnglish('Keep tracking while this page is open', $('language').value):tw?'此頁面保持開啟時持續追蹤':'当前页面保持打开时持续跟踪';
 $('provisionalLabel').textContent=en?translateEnglish('Preview forming candles (provisional)', $('language').value):tw?'預覽形成中K線（未確認）':'预览形成中K线（未确认）';
 $('provisionalNotice').textContent=en?translateEnglish('Values may change until close. Background realtime rules require an enabled realtime source; historical research uses confirmed candles.', $('language').value):tw?'數值在收盤前可能變動。即時背景規則需啟用即時來源；歷史研究仍採用收盤確認。':'数值在收盘前可能变化。实时后台规则需启用实时来源；历史研究仍使用收盘确认。';
 $('allMarketsLabel').textContent=en?translateEnglish('Scan all in selected scope (may take several minutes)', $('language').value):tw?'掃描所選範圍全部市場（可能需數分鐘）':'扫描所选范围全部市场（可能需数分钟）';
 const labelsScope=en?[translateEnglish('Native perpetuals', $('language').value),translateEnglish('Spot', $('language').value),translateEnglish('All perpetuals', $('language').value),translateEnglish('All markets', $('language').value)]:tw?['原生永續','現貨','全部永續','全部市場']:['原生永续','现货','全部永续','全部市场'];[...scanType.options].forEach((o,i)=>o.textContent=labelsScope[i]);scanType.setAttribute('aria-label',en?translateEnglish('Market scope', $('language').value):tw?'市場範圍':'市场范围');
 $('matchedOnlyLabel').textContent=en?translateEnglish('Matched only', $('language').value):tw?'只顯示符合':'只显示符合';
}
document.addEventListener('charts:locale-changed',extraText);extraText();

$('matchedOnly').onchange=render;
$('provisionalMode').onchange=()=>{if(tracking||scanRunning)stopScan();$('provisionalNotice').hidden=!$('provisionalMode').checked;previous={};previousRule='';lastRows=[];render();$('evidence').replaceChildren()};
$('allMarkets').onchange=()=>{$('coins').disabled=$('allMarkets').checked;for(const el of scanPicker.wrap.querySelectorAll('input,select,button'))el.disabled=$('allMarkets').checked;$('saveRule').disabled=$('allMarkets').checked};

$('aiDraft').onclick=async()=>{
 $('aiDraft').disabled=true;
 try{
 const question=$('aiQuestion').value;let d=question.length<=200&&new TextEncoder().encode(question).length<=600?explicitRuleDraft(question):null;
 if(!d){const r=await fetch('/gateway/ai/v3-rule',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question}),signal:AbortSignal.timeout(15000)});
 d=await r.json();if(!r.ok)throw Error(d.error??String(r.status));}
 if(d.status!=='draft')throw Error(lang==='en'?translateEnglish('Unsupported or ambiguous rule', $('language').value):lang==='zh-Hant'?'條件未支援或有歧義':'条件不支持或有歧义');
 $('customRule').value=JSON.stringify(d.rule.expression,null,2);$('customTitle').parentElement.open=true;
 $('customEnabled').checked=false;
 $('aiStatus').textContent=(d.planner==='explicit-rule-parser'?(lang==='en'?translateEnglish('Explicit rule parser', $('language').value):lang==='zh-Hant'?'明確規則解析':'明确规则解析'):d.model)+' · '+(lang==='en'?translateEnglish('Review JSON and explicitly select Use custom rule', $('language').value):lang==='zh-Hant'?'核對 JSON 後自行勾選使用自訂規則':'核对 JSON 后自行勾选使用自定义规则');
 }catch(e){$('aiStatus').textContent=displayText(e.message)}finally{$('aiDraft').disabled=false}
};

let heatModel;
$('heatLoad').onclick=async()=>{
 try{const f=$('heatFile').files[0];if(!f||f.size>42000000)throw Error('Select an archive ≤42 MB');heatModel=await observedHeatmap(JSON.parse(await f.text()));paintHeatmap($('heatCanvas'),heatModel);$('heatStatus').textContent=heatModel.coin+' · '+heatModel.frames.length+' snapshots · '+new Date(heatModel.start).toISOString()+' — '+new Date(heatModel.end).toISOString()+' · SHA-256 '+heatModel.hash}catch(e){$('heatStatus').textContent=displayText(e.message)}
};
window.addEventListener('resize',()=>{if(heatModel)paintHeatmap($('heatCanvas'),heatModel)});
$('customExit').onchange=()=>{$('exitSettings').hidden=!$('customExit').checked};
$('simulate').onclick=async()=>{
 lastSimulationReport=null;$('exportSimulation').disabled=true;
 try{const f=$('researchFile').files[0];if(!f||f.size>16000000)throw Error('Select JSON ≤16 MB');const raw=await f.text();
 const simulation={holdBars:Number($('holdBars').value),notional:Number($('notional').value),feeBps:Number($('feeBps').value),slippageBps:Number($('slipBps').value),side:$('simSide').value};if($('customExit').checked){const exitExpression=JSON.parse($('exitRule').value);validateExpression(exitExpression);Object.assign(simulation,{exitExpression,initialEquity:Number($('initialEquity').value),sizeMode:$('sizeMode').value,equityPct:Number($('equityPct').value)})}const validation=$('customExit').checked&&$('validateMode').checked?{windowCount:Number($('validationWindows').value),holdVariants:$('holdVariants').value.trim()?$('holdVariants').value.split(',').map(x=>Number(x.trim())):[]}:null;const report=await researchReport(raw,spec(),{simulation,validation});lastSimulationReport=report;$('exportSimulation').disabled=false;$('simulationResult').textContent=JSON.stringify(report,null,2)
 }catch(e){$('simulationResult').textContent=displayText(e.message)}
};
function researchText(){
 const labels=lang==='en'?[translateEnglish('Fixed-hold simulation', $('language').value),translateEnglish('Holding bars', $('language').value),translateEnglish('Trade notional', $('language').value),translateEnglish('Fee per side (bps)', $('language').value),translateEnglish('Slippage per side (bps)', $('language').value),translateEnglish('Side', $('language').value),translateEnglish('Simulate', $('language').value),translateEnglish('Historical order-book heatmap', $('language').value),translateEnglish('Observed snapshots only; unseen levels are not zero.', $('language').value),translateEnglish('Load archive', $('language').value)]:lang==='zh-Hant'?['固定持有期策略模擬','持有K線數','單次名義金額','單邊手續費 bps','單邊滑點 bps','方向','模擬','歷史盤口熱力圖','僅顯示實際採集的訂單簿快照，未觀察檔位不代表零。','載入歸檔']:['固定持有期策略模拟','持有K线数','单次名义金额','单边手续费 bps','单边滑点 bps','方向','模拟','历史盘口热力图','仅展示实际采集的订单簿快照，未观察档位不代表零。','加载归档'];
 ['simulationTitle','holdLabel','notionalLabel','feeLabel','slipLabel','sideLabel','simulate','heatTitle','heatNotice','heatLoad'].forEach((id,i)=>$(id).textContent=labels[i]);
 const en=lang==='en',tw=lang==='zh-Hant',extra=en?[translateEnglish('Use independent exit rule', $('language').value),translateEnglish('Exit expression JSON', $('language').value),translateEnglish('Initial equity', $('language').value),translateEnglish('Position sizing', $('language').value),translateEnglish('Equity percentage', $('language').value),translateEnglish('Holding bars becomes the maximum-hold decision threshold; next observed open fills, no funding or forced end liquidation.', $('language').value)]:tw?['使用獨立離場條件','離場條件 JSON','初始權益','倉位方式','權益百分比','持有K線數為最長持有決策閾值；下一根開盤模擬成交，未扣資金費率，不強制期末平倉。']:['使用独立离场条件','离场条件 JSON','初始权益','仓位方式','权益百分比','持有K线数为最长持有决策阈值；下一根开盘模拟成交，未扣资金费率，不强制期末平仓。'];
 ['exitModeLabel','exitRuleLabel','equityLabel','sizeModeLabel','equityPctLabel','exitNotice'].forEach((id,i)=>$(id).textContent=extra[i]);$('sizeMode').options[0].textContent=en?translateEnglish('Fixed notional', $('language').value):tw?'固定名義金額':'固定名义金额';$('sizeMode').options[1].textContent=en?translateEnglish('Equity %', $('language').value):tw?'權益比例':'权益比例';
 const validationLabels=en?[translateEnglish('Rolling retrospective validation', $('language').value),translateEnglish('Number of windows', $('language').value),translateEnglish('Other maximum holding periods (comma separated)', $('language').value),translateEnglish('Export report', $('language').value)]:tw?['滾動回顧性驗證','分段數','其他最長持有期（逗號分隔）','匯出報告']:['滚动回顾性验证','分段数','其他最长持有期（逗号分隔）','导出报告'];['validateModeLabel','windowsLabel','variantsLabel','exportSimulation','exportResearch'].forEach((id,i)=>$(id).textContent=validationLabels[Math.min(i,3)])
}
document.addEventListener('charts:locale-changed',researchText);researchText();

$('saveNote').onclick=async()=>{if(!openedEvent)return;try{const n=await api('v3-note',{id:openedEvent,revision:noteRevision,note:$('eventNote').value});noteRevision=n.revision;$('noteStatus').textContent=eventL('Note saved','筆記已儲存','笔记已保存')}catch(e){$('noteStatus').textContent=eventL('Could not save the note. Please retry.','未能儲存筆記，請重試。','未能保存笔记，请重试。')}};
let replayData,replayRule,replayTimer,replayRaw,paper=null,paperStartIndex=0;
function initReplay(data,rule,raw){
 clearInterval(replayTimer);replayTimer=null;replayData=data;replayRule=rule;replayRaw=raw;paper=null;paperStartIndex=0;
 $('replayPanel').hidden=!data.evaluationTimes.length;$('replayPosition').max=Math.max(0,data.evaluationTimes.length-1);$('replayPosition').value=0;renderReplay();
}
function renderReplay(){
 if(!replayData?.evaluationTimes.length)return;
 const slider=$('replayPosition'),t=replayData.evaluationTimes[Number(slider.value)];
 if(paper&&paper.state().actions.length&&t<paper.state().time){slider.value=String(replayData.evaluationTimes.indexOf(paper.state().time));$('paperStatus').textContent=lang==='en'?translateEnglish('Reset simulation before rewinding.', $('language').value):'请先重置模拟，再向前回放。'}
 else if(paper){if(t<paper.state().time)paper=null;else for(const at of replayData.evaluationTimes.slice(replayData.evaluationTimes.indexOf(paper.state().time)+1,Number(slider.value)+1))paper.advance(at)}
 const frame=replayFrame(replayRule,replayData.inputs,replayData.evaluationTimes[Number($('replayPosition').value)]);
 if(!paper)try{paper=createPaperReplay({asset:replayData.asset??replayData.inputs.asset??null,period:replayData.outcomePeriod,rows:replayData.inputs.bars?.[replayData.outcomePeriod]??[],initialTime:frame.time});paperStartIndex=Number(slider.value)}catch(e){$('paperStatus').textContent=displayText(e.message)}
 renderPaper();
 $('replayTime').textContent=new Date(frame.time).toISOString();$('replayEvidence').textContent=JSON.stringify(frame.evaluation,null,2);$('replayCharts').replaceChildren();
 for(const [period,rows] of Object.entries(frame.bars)){
  const title=document.createElement('h4');title.textContent=period+' · '+rows.length+' bars';
  const canvas=document.createElement('canvas');canvas.style.width='100%';canvas.style.height='160px';$('replayCharts').append(title,canvas);
  const w=canvas.clientWidth||300,h=160,dpr=devicePixelRatio||1;canvas.width=w*dpr;canvas.height=h*dpr;const ctx=canvas.getContext('2d');ctx.scale(dpr,dpr);
  const window=rows.slice(-80);if(!window.length)continue;
  const lo=Math.min(...window.map(b=>b.low)),hi=Math.max(...window.map(b=>b.high)),step=w/window.length,y=v=>8+(hi-v)/(hi-lo||1)*(h-16);
  window.forEach((r,i)=>{const x=(i+.5)*step;ctx.strokeStyle=ctx.fillStyle=r.close>=r.open?'#169c83':'#d74c5c';ctx.beginPath();ctx.moveTo(x,y(r.high));ctx.lineTo(x,y(r.low));ctx.stroke();ctx.fillRect(x-step*.3,Math.min(y(r.open),y(r.close)),Math.max(1,step*.6),Math.max(1,Math.abs(y(r.open)-y(r.close))))});
 }
}
function stepReplay(delta){const s=$('replayPosition');s.value=Math.max(0,Math.min(Number(s.max),Number(s.value)+delta));renderReplay()}
$('replayPosition').oninput=renderReplay;$('replayPrev').onclick=()=>stepReplay(-1);$('replayNext').onclick=()=>stepReplay(1);
$('replayPlay').onclick=()=>{if(replayTimer){clearInterval(replayTimer);replayTimer=null;return}replayTimer=setInterval(()=>{if($('replayPosition').value===$('replayPosition').max){clearInterval(replayTimer);replayTimer=null;return}stepReplay(1)},1000/Number($('replaySpeed').value))};
$('replaySpeed').onchange=()=>{if(replayTimer){clearInterval(replayTimer);replayTimer=null;$('replayPlay').click()}};
function renderPaper(){
 const p=paper?.state();$('paperResult').textContent=p?JSON.stringify(p,null,2):'—';
 $('paperLong').disabled=$('paperShort').disabled=!p||!!p.pending||!!p.position;
 $('paperExit').disabled=!p||!!p.pending||!p.position;
 $('paperCancel').disabled=!p?.pending;$('paperExport').disabled=!p?.actions.length;
 $('replayPrev').disabled=!!p?.actions.length;
}
function paperAction(side){try{if(!paper)throw Error('No valid replay dataset');paper.submit(side,{notional:Number($('notional').value),feeBps:Number($('feeBps').value),slippageBps:Number($('slipBps').value)});$('paperStatus').textContent='';renderPaper()}catch(e){$('paperStatus').textContent=displayText(e.message)}}
$('paperLong').onclick=()=>paperAction('long');$('paperShort').onclick=()=>paperAction('short');$('paperExit').onclick=()=>paperAction('exit');
$('paperCancel').onclick=()=>{paper?.cancel();renderPaper()};
$('paperReset').onclick=async()=>{if(paper?.state().actions.length&&!await confirmUI(lang==='en'?translateEnglish('Discard this simulation and restart?', $('language').value):'清除本次模拟记录并重新开始？'))return;paper=null;$('paperStatus').textContent='';renderReplay()};
$('paperExport').onclick=async()=>{if(!paper)return;const report={schema:'charts.v3.paper-replay.v1',rule:replayRule,startIndex:paperStartIndex,...paper.state()},source=replayRaw??'';report.inputSha256=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(source)))).map(x=>x.toString(16).padStart(2,'0')).join('');const raw=JSON.stringify(report,null,2),url=URL.createObjectURL(new Blob([raw],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='polyease-paper-replay.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
function paperText(){
 const en=lang==='en',tw=lang==='zh-Hant',labels=en?[translateEnglish('Paper trading practice', $('language').value),translateEnglish('Local simulation only. Uses the notional and costs above. Orders are evaluated at the next strictly later bar open, reported only after that candle closes and becomes available. Funding excluded; no real orders.', $('language').value),translateEnglish('Paper long', $('language').value),translateEnglish('Paper short', $('language').value),translateEnglish('Paper exit', $('language').value),translateEnglish('Cancel pending', $('language').value),translateEnglish('Reset simulation', $('language').value),translateEnglish('Export journal', $('language').value)]:tw?['模擬交易訓練','僅本機模擬，使用上方金額及成本；下一根嚴格晚於指令的K線開盤價，收盤且可用後才記錄成交。未扣資金費率，不送真單。','模擬做多','模擬做空','模擬平倉','取消待成交','重設模擬','匯出記錄']:['模拟交易训练','仅本机模拟，使用上方金额及成本；下一根严格晚于指令的K线开盘价，收盘且可用后才记录成交。未扣资金费率，不送真单。','模拟做多','模拟做空','模拟平仓','取消待成交','重置模拟','导出记录'];
 ['paperTitle','paperNotice','paperLong','paperShort','paperExit','paperCancel','paperReset','paperExport'].forEach((id,i)=>$(id).textContent=labels[i])
}
document.addEventListener('charts:locale-changed',paperText);paperText();
function journalText(){const en=lang==='en',tw=lang==='zh-Hant';$('noteLabel').textContent=en?translateEnglish('Review note', $('language').value):tw?'復盤筆記':'复盘笔记';$('saveNote').textContent=en?translateEnglish('Save note', $('language').value):tw?'儲存筆記':'保存笔记';$('replayTitle').textContent=en?translateEnglish('Synchronized multi-timeframe replay', $('language').value):tw?'多週期同步回放':'多周期同步回放';$('replayPlay').textContent=en?translateEnglish('Play / Pause', $('language').value):tw?'播放 / 暫停':'播放 / 暂停'}
document.addEventListener('charts:locale-changed',journalText);journalText();

$('stabilityFile').onchange=async()=>{
 try{
  const files=[...$('stabilityFile').files];if(files.length>100)throw Error('Too many snapshots');
  const items=[];for(const f of files){if(f.size>120000)throw Error('Snapshot too large');items.push(await decodeStability(JSON.parse(await f.text())))}
  stabilitySnapshots=items;$('stabilityStatus').textContent=items.map(x=>x.payload.asset+' · '+new Date(x.payload.source_generated_ms).toISOString()).join(' | ');
 }catch(e){stabilitySnapshots=[];$('stabilityStatus').textContent=displayText(e.message)}
};
function stabilityText(){
 const en=lang==='en',tw=lang==='zh-Hant';
 $('stabilityTitle').textContent=en?translateEnglish('Stability Engine context (local only)', $('language').value):tw?'Stability Engine 資料（僅本機）':'Stability Engine 数据（仅本机）';
 $('stabilityNotice').textContent=en?translateEnglish('Import verified BTC/ETH/SOL snapshots. Binance and market-wide fields are distinct from Hyperliquid. No data upload; local scan only. Snapshot age limit: 1 hour.', $('language').value):tw?'匯入 BTC/ETH/SOL 驗證快照，Binance 與全市場欄位不替代 Hyperliquid；僅本機掃描，不上傳。快照時效上限 1 小時。':'导入 BTC/ETH/SOL 验证快照，Binance 与全市场字段不替代 Hyperliquid；仅本机扫描，不上传。快照时效上限 1 小时。';
}
document.addEventListener('charts:locale-changed',stabilityText);stabilityText();

let currentList=null,requestedList=new URLSearchParams(location.hash.slice(1)).get('list');
function listLabels(){return lang==='en'?[translateEnglish('Dynamic scan lists', $('language').value),translateEnglish('List name', $('language').value),translateEnglish('Save list', $('language').value),translateEnglish('New', $('language').value),translateEnglish('Refresh', $('language').value),translateEnglish('Load', $('language').value),translateEnglish('Delete', $('language').value),translateEnglish('Saved', $('language').value),translateEnglish('All native perpetuals', $('language').value)]:lang==='zh-Hant'?['動態掃描清單','清單名稱','儲存清單','新增','重新整理','載入','刪除','已儲存','全部原生永續合約']:['动态扫描列表','列表名称','保存列表','新建','刷新','载入','删除','已保存','全部原生永续合约']}
function listText(){['listsTitle','listNameLabel','saveList','newList','refreshLists'].forEach((id,i)=>$(id).textContent=listLabels()[i]);
 const en=lang==='en',tw=lang==='zh-Hant';const labels=en?[translateEnglish('Import watchlist', $('language').value),translateEnglish('Local one-column CSV or comma/newline-separated tickers; only verified Hyperliquid market identifiers. Unsupported entries are reported; no existing list is overwritten.', $('language').value),translateEnglish('Preview mapping', $('language').value),translateEnglish('Apply to new draft', $('language').value)]:tw?['匯入自選','本機單欄 CSV 或逗號／換行標的清單；僅映射已驗證 Hyperliquid 市場識別碼。列出不支援項，不覆寫現有清單。','預覽映射','套用至新草稿']:['导入自选','本机单列 CSV 或逗号／换行标的列表；仅映射已验证 Hyperliquid 市场标识。列出不支持项，不覆盖现有列表。','预览映射','应用到新草稿'];['migrationTitle','migrationNotice','previewWatchlist','applyWatchlist'].forEach((id,i)=>$(id).textContent=labels[i])}
let migrationPreview=null;
$('watchlistFile').onchange=()=>{migrationPreview=null;$('applyWatchlist').disabled=true;$('migrationResult').textContent=''};
$('previewWatchlist').onclick=async()=>{migrationPreview=null;$('applyWatchlist').disabled=true;$('previewWatchlist').disabled=true;try{const f=$('watchlistFile').files[0];if(!f||f.size>65536)throw Error('Select CSV/TXT ≤64 KB');const raw=await f.text(),markets=await dataSession.markets(true);if($('watchlistFile').files[0]!==f)return;migrationPreview=previewWatchlist(raw,markets.map(x=>x.market.coin),markets.map(x=>x.market));$('migrationResult').textContent=JSON.stringify(migrationPreview,null,2);$('applyWatchlist').disabled=!migrationPreview.canApply}catch(e){$('migrationResult').textContent=displayText(e.message)}finally{$('previewWatchlist').disabled=false}};
$('applyWatchlist').onclick=async()=>{if(!migrationPreview?.canApply)return;if(!await confirmUI(lang==='en'?translateEnglish('Apply verified markets to a new unsaved draft? Existing saved lists are unchanged.', $('language').value):'将已验证标的应用到新建未保存草稿？现有已保存列表不变。'))return;currentList=null;$('listName').value='';$('allMarkets').checked=false;$('coins').value=migrationPreview.mapped.map(x=>x.coin).join(',');$('allMarkets').onchange();chartView=null;showChartView();$('listStatus').textContent=lang==='en'?translateEnglish('New draft, not saved', $('language').value):'新草稿，尚未保存'};

let listRead=null;
function refreshLists(){
 if(!listRead)listRead=readLists().finally(()=>{listRead=null});
 return listRead;
}
async function readLists(){
 try{
  const {lists}=await api('v3-lists');$('lists').replaceChildren();
  const labels=listLabels();
  for(const list of lists){
   const row=document.createElement('article'),name=document.createElement('span'),load=document.createElement('button'),remove=document.createElement('button');
   name.textContent=list.name+' · v'+list.revision+' · '+(list.universe.mode==='explicit'?list.universe.coins.join(', '):list.universe.mode==='native-all'?labels[8]:scanType.options[({'spot-all':1,'perp-all':2,'market-all':3})[list.universe.mode]]?.textContent??list.universe.mode);
   load.textContent=labels[5];remove.textContent=labels[6];
   load.onclick=()=>{chartView=null;showChartView();currentList={id:list.id,revision:list.revision};$('listName').value=list.name;$('allMarkets').checked=list.universe.mode!=='explicit';scanType.value=({'native-all':'native','spot-all':'spot','perp-all':'perp','market-all':'all'})[list.universe.mode]??'native';$('coins').value=list.universe.coins?.join(',')??'';$('allMarkets').onchange();$('customRule').value=JSON.stringify(list.expression,null,2);$('customEnabled').checked=true;$('customTitle').parentElement.open=true;};
   remove.onclick=async()=>{if(!await confirmUI(labels[6]+' '+list.name+'?'))return;try{await api('v3-list-delete',{id:list.id,revision:list.revision});if(currentList?.id===list.id){currentList=null;$('listName').value=''}await refreshLists()}catch(e){$('listStatus').textContent=displayText(e.message)}};
   row.append(name,load,remove);$('lists').append(row);if(requestedList===list.id){requestedList=null;load.onclick()}
  }
  return true
 }catch(e){if(e.status===401||e.status===403)$('lists').replaceChildren();$('listStatus').textContent=displayText(e.message);return false}
}
$('saveList').onclick=async()=>{try{
 const universe=$('allMarkets').checked?{mode:({native:'native-all',spot:'spot-all',perp:'perp-all',all:'market-all'})[scanType.value]}:{mode:'explicit',coins:[...new Set($('coins').value.split(',').map(x=>x.trim()).filter(Boolean))]};
 currentList=await api('v3-lists',{...(currentList??{revision:0}),name:$('listName').value,expression:spec().expression,universe});
 $('listStatus').textContent=listLabels()[7]+' · v'+currentList.revision;await refreshLists()
}catch(e){$('listStatus').textContent=displayText(e.message)}};
$('newList').onclick=()=>{currentList=null;$('listName').value='';$('listStatus').textContent=''};
$('refreshLists').onclick=refreshLists;
document.addEventListener('charts:locale-changed',()=>{listText();refreshLists()});listText();refreshLists();

let idleTracking=null
mountStandaloneIdle({t:uiTranslate,sessionReader:readSessionSnapshot,onPause(){idleTracking=tracking;stopScan();if(replayTimer){clearInterval(replayTimer);replayTimer=null}},onResume(){if(idleTracking){const cfg=idleTracking;idleTracking=null;tracking=cfg;void runScan(cfg)}}})

// The bell opens the read-first overview. Explicit chart/template links retain authoring controls.
if(location.hash==='#monitorTitle')document.getElementById('ux-alert-settings')?.removeAttribute('open');
document.getElementById('ux-create-alert')?.addEventListener('click',()=>{const settings=document.getElementById('ux-alert-settings');if(settings)settings.open=true});


installPullRefresh(document,{locale:()=>$('language').value,resolve(target){
 if(pageSleeping()||requestedEvent)return null;
 const monitor=target.closest('.ux-alert-overview');
 if(monitor)return {surface:monitor,key:'v3-rules',refresh:refreshMonitor};
 const list=target.closest('#lists');
 if(list)return {surface:list,key:'v3-lists',refresh:refreshLists};
 const surface=target.closest('section');
 if(surface!==$('results').parentElement||!scanJob&&(!lastConfig||lastRows.length>16))return null;
 return {surface,key:'v3-results',refresh:signal=>runScan(lastConfig,signal)};
}});
