import {mountIANavigation,mountSectionLinks} from '../ia-navigation.mjs'
import {baseLocale,translateEnglish,translate,locale} from '../i18n/runtime.mjs'
// Presentation only. Existing research engines and request contracts stay unchanged.
const page=document.body.dataset.research;
const words={
 back:['返回图表','返回圖表','Back to charts'],
 light:['切换至浅色模式','切換至淺色模式','Switch to light mode'],
 dark:['切换至深色模式','切換至深色模式','Switch to dark mode'],
 advanced:['高级设置与计算说明','進階設定與計算說明','Advanced settings and methodology'],
 raw:['原始数据与计算证据','原始資料與計算證據','Raw data and calculation evidence'],
 result:['研究结果','研究結果','Research results'],
 pro:['专业订单流','專業訂單流','Order flow'],
 macro:['外汇参考','外匯參考','Reference exchange rates'],
 portfolio:['组合回测','組合回測','Portfolio backtesting'],
 data:['数据来源','資料來源','Data sources'],
 markets:['导入多市场历史行情','匯入多市場歷史行情','Import historical market data'],
 fundamentals:['公司财务基本面','公司財務基本面','Company fundamentals'],
 ai:['AI 市场研究','AI 市場研究','AI market research'],
 alerts:['后台提醒','背景提醒','Background alerts'],
 v3:['智能扫描','智慧掃描','Smart scanner'],
 guide:['使用指南','使用指南','User guide'],
 proHelp:['选择市场并连接行情，观察当前买卖力量、成交分布和订单簿。仅统计本次连接收到的数据，不回填历史。','選擇市場並連線行情，觀察目前買賣力量、成交分布和委託簿。僅統計本次連線收到的資料，不回填歷史。','Choose a market and connect to examine buying and selling activity, trade distribution and the order book. Only trades observed in this session are included.'],
 macroHelp:['选择一种货币，查看每 1 欧元对应的最新官方参考汇率与历史走势。参考汇率不是实时可成交报价。','選擇一種貨幣，查看每 1 歐元對應的最新官方參考匯率與歷史走勢。參考匯率不是即時可成交報價。','Choose a currency to see the latest official reference rate per euro and its history. These are not live executable quotes.'],
 portfolioHelp:['导入历史行情或使用合成样例，比较策略和直接买入持有在独立测试区间的表现；也可以记录模拟成交，不会下真实订单。','匯入歷史行情或使用合成範例，比較策略和直接買入持有在獨立測試區間的表現；也可以記錄模擬成交，不會下真實訂單。','Import historical prices or use the synthetic example to compare a strategy with buy-and-hold in independent test windows, or record simulated fills. No live orders.'],
 dataHelp:['查找支持的数据来源，了解可用市场、实时或历史数据及访问费用。候选来源不等于已经接入的行情服务。','查找支援的資料來源，了解可用市場、即時或歷史資料及存取費用。候選來源不等於已經接入的行情服務。','Find data sources, supported markets, live or historical coverage and access costs. A candidate source is not necessarily integrated.'],
 marketsHelp:['将股票、指数、外汇、商品或加密资产的历史行情文件导入浏览器，直接在图表中查看走势与技术指标。此处不提供其他市场的实时行情。','將股票、指數、外匯、商品或加密資產的歷史行情檔案匯入瀏覽器，直接在圖表中查看走勢與技術指標。此處不提供其他市場的即時行情。','Import historical prices for equities, indices, FX, commodities or crypto to view charts and indicators. This page does not provide live feeds for other markets.'],
 fundamentalsHelp:['查询美国上市公司的官方申报财务数据，按科目、报告期间和申报日期筛选。CIK 是 SEC 的公司识别编号；Company Facts 是公开申报财务事实集合。','查詢美國上市公司的官方申報財務資料，按科目、報告期間和申報日期篩選。CIK 是 SEC 的公司識別編號；Company Facts 是公開申報財務事實集合。','Explore US public-company filings by financial item, reporting period and filing date. CIK is the SEC company identifier; Company Facts is the collection of reported financial facts.'],
 aiHelp:['用自然语言提出问题，先生成研究方案，再确认数据来源、市场和观察范围后执行。AI 不会自动交易，也不会预测未来价格。','用自然語言提出問題，先產生研究方案，再確認資料來源、市場和觀察範圍後執行。AI 不會自動交易，也不會預測未來價格。','Ask a question, generate a research plan, then confirm the data source, market and observation window before running it. No automated trading or price forecasts.'],
 v3Help:['选择市场 → 设置条件 → 扫描并查看匹配原因。保存并启用后台监控规则后可在关闭浏览器时继续监控，并通过已绑定的 Telegram 接收通知。','選擇市場 → 設定條件 → 掃描並查看符合原因。儲存並啟用背景監控規則後可在關閉瀏覽器時繼續監控，並透過已綁定的 Telegram 接收通知。','Choose markets, define conditions, scan and inspect matching evidence. Save and enable a background monitoring rule to continue monitoring after closing the browser and receive alerts via linked Telegram.'],
 alertsHelp:['公网用户请使用智能扫描的后台监控，保存规则并绑定 Telegram。原自托管提醒是独立的本地服务，不是公网提醒。','公開站使用者請使用智慧掃描的背景監控，儲存規則並綁定 Telegram。原自架提醒是獨立的本機服務，不是公開站提醒。','Public-site users can save monitoring rules in Smart Scanner and link Telegram. Legacy self-hosted alerts are a separate local service.'],
 monitor:['打开公网后台监控','開啟公開站背景監控','Open public background monitoring'],
 telegram:['设置 Telegram 通知','設定 Telegram 通知','Set up Telegram notifications'],
 localHelp:['以下是独立的本地自托管提醒管理，仅在本机服务启用时使用。','以下是獨立的本機自架提醒管理，僅在本機服務啟用時使用。','The following legacy self-hosted alert manager is only usable when the local service is enabled.'],
 localOnly:['本地自托管提醒（此站不可用）','本機自架提醒（此站不可用）','Legacy self-hosted alerts (unavailable on this site)'],
 live:['行情快照与合约指标：标记价格用于合约参考，持仓量是尚未平仓的合约数量，资金费率反映多空之间的费用方向。','行情快照與合約指標：標記價格用於合約參考，未平倉量是尚未平倉的合約數量，資金費率反映多空之間的費用方向。','Market snapshot and contract context: mark price is a contract reference; open interest is outstanding contracts; funding shows the direction of payments between longs and shorts.'],
 cvd:['Footprint 显示各价格区间主动买卖成交量；CVD 是当前观察窗口累计主动买卖量差，不代表持仓变化。','Footprint 顯示各價格區間主動買賣成交量；CVD 是目前觀察視窗累計主動買賣量差，不代表持倉變化。','Footprint shows aggressor buy and sell volume by price band; CVD is cumulative known-side volume delta in the observed window, not position changes.'],
 tpo:['成交量分布显示哪些价位成交集中；TPO 统计每个价位区间有成交的分钟次数。','成交量分布顯示哪些價位成交集中；TPO 統計每個價位區間有成交的分鐘次數。','Volume profile shows where trades are concentrated; TPO counts minutes with a trade in each price band.'],
 book:['订单簿是当前挂单的快照；价差是最优买价与卖价的差额，不保证能够按该价格成交。','委託簿是目前掛單的快照；價差是最佳買價與賣價的差額，不保證能按該價格成交。','The order book is a snapshot of resting orders; spread is the difference between the best bid and ask, not a guaranteed execution price.'],
 rights:['访问限制、数据使用权与来源说明','存取限制、資料使用權與來源說明','Access limits, rights and source details'],
 history:['查看历史参考值与实际发布时间记录','查看歷史參考值與實際發布時間記錄','View archived reference observations and known-at records'],
 format:['历史行情文件包含开盘、最高、最低、收盘及成交量（OHLCV）。请先下载格式样例；导入文件留在本机。','歷史行情檔案包含開盤、最高、最低、收盤及成交量（OHLCV）。請先下載格式範例；匯入檔案留在本機。','Historical price files contain open, high, low, close and volume (OHLCV). Download the format example first; imported files stay on this device.'],
 company:['数值必须结合科目、单位和报告期间理解；同一期间可能存在修订，不会自动混合不同单位。','數值必須結合科目、單位和報告期間理解；同一期間可能存在修訂，不會自動混合不同單位。','Interpret each value together with its financial item, unit and reporting period. Revisions may exist; different units are never combined automatically.'],
 train:['训练区间用于选择策略参数；测试区间只检验之前选出的参数（样本外/OOS）。bps 是基点，100 bps = 1%。','訓練區間用於選擇策略參數；測試區間只檢驗之前選出的參數（樣本外/OOS）。bps 是基點，100 bps = 1%。','Training windows select strategy parameters; test windows evaluate previously selected parameters (out of sample/OOS). bps means basis points: 100 bps = 1%.'],
 folds:['各独立测试区间收益对比（非累计净值）','各獨立測試區間收益比較（非累計淨值）','Returns by independent test window (not cumulative equity)'],
 strategy:['策略','策略','Strategy'], hold:['买入持有','買入持有','Buy and hold'],
 ask:['第一步：输入研究问题','第一步：輸入研究問題','Step 1: Ask a question'],
 confirm:['第二步：确认研究方案和数据','第二步：確認研究方案和資料','Step 2: Confirm plan and data'],
 q1:['过去最高最低是多少？','過去最高最低是多少？','What were the highest and lowest observations?'],
 q2:['最近的价格变化是多少？','最近的價格變化是多少？','How much did the price change?'],
 q3:['观察期间最大回撤是多少？','觀察期間最大回撤是多少？','What was the maximum drawdown?'],
 q4:['最近观察值的波动率是多少？','最近觀察值的波動率是多少？','What was the volatility of recent observations?'],
 count:['实际观察数','實際觀察數','Observations'],requested:['请求观察数','請求觀察數','Requested observations'],
 firstDate:['起始日期','起始日期','First date'],lastDate:['结束日期','結束日期','Last date'],date:['统计日期','統計日期','Date'],
 value:['最新观察值','最新觀察值','Latest observation'],first:['起始值','起始值','First value'],last:['结束值','結束值','Last value'],
 absolute:['绝对变化','絕對變化','Absolute change'],percent:['变化百分比','變化百分比','Percent change'],
 min:['最低观察值','最低觀察值','Minimum observation'],max:['最高观察值','最高觀察值','Maximum observation'],
 minDate:['最低值日期','最低值日期','Minimum date'],maxDate:['最高值日期','最高值日期','Maximum date'],
 maxDrawdownPct:['最大回撤','最大回撤','Maximum drawdown'],peakDate:['峰值日期','峰值日期','Peak date'],troughDate:['低点日期','低點日期','Trough date'],
 logReturnSampleVolatilityPct:['单次观察波动率（非年化）','單次觀察波動率（非年化）','Volatility per observation (not annualized)'],
 meanLogReturnPct:['平均对数收益率','平均對數收益率','Mean log return'],
 slopePerObservation:['每次观察的趋势斜率','每次觀察的趨勢斜率','Slope per observation'],slopePctOfMean:['斜率占均值百分比','斜率占均值百分比','Slope as percent of mean'],rSquared:['拟合度 R²','擬合度 R²','R²'],
 mean:['平均值','平均值','Mean'],returnCount:['收益率样本数','收益率樣本數','Return observations'],
 observed:['结果基于所选已结束观察值，不是盘中极值或未来预测。','結果基於所選已結束觀察值，不是盤中極值或未來預測。','Results use selected completed observations, not intrabar extrema or forecasts.']
};
const $=id=>document.getElementById(id);
let activeLocale=locale;
function lang(){return baseLocale(activeLocale)==='en'?2:activeLocale==='zh-Hant'?1:0}
const t=key=>lang()===2?translateEnglish(words[key]?.[2]??key,activeLocale):words[key]?.[lang()]??key;
function node(tag,cls,key){const e=document.createElement(tag);if(cls)e.className=cls;if(key){e.dataset.researchText=key;e.textContent=t(key)}return e}
function localized(e,key){e.dataset.researchText=key;e.textContent=t(key);return e}
function refreshText(){document.querySelectorAll('[data-research-text]').forEach(e=>e.textContent=t(e.dataset.researchText));updateThemeButton()}
function currentTheme(){try{return JSON.parse(localStorage.getItem('charts-v1')||'null')?.theme==='light'?'light':'dark'}catch{return 'dark'}}
function applyTheme(){const light=currentTheme()==='light';document.body.classList.toggle('light',light);document.documentElement.dataset.researchTheme=light?'light':'dark';updateThemeButton()}
function updateThemeButton(){const b=$('research-theme');if(!b)return;const light=document.body.classList.contains('light');b.textContent=light?'☾':'☀';b.title=t(light?'dark':'light');b.setAttribute('aria-label',b.title)}
function themeButton(){const b=node('button');b.id='research-theme';b.type='button';b.onclick=()=>{try{const s=JSON.parse(localStorage.getItem('charts-v1')||'null')??{};s.theme=currentTheme()==='light'?'dark':'light';localStorage.setItem('charts-v1',JSON.stringify(s));applyTheme()}catch{}};return b}
function link(href,key,cls=''){const a=node('a',cls,key);a.href=href;return a}
function detail(key,...items){const d=node('details');d.append(node('summary','',key),...items);return d}
function wrapDetail(el,key){if(!el)return null;const d=detail(key);el.before(d);d.append(el);return d}
function helpAfter(el,key){if(el)el.after(node('p','research-help',key))}
function header(){
 const h=document.querySelector('body>header');if(!h)return;
 const staticShell=!!h.querySelector('.research-brand');
 // Retain original interactive navigation and language control; remove only redundant home links.
 if(!staticShell)for(const a of h.querySelectorAll('a[href="/"]'))a.remove();
 if(!staticShell){const brand=node('a','research-brand');brand.href='/';const img=document.createElement('img');img.src='/icon.svg';img.alt='';brand.append(img,document.createTextNode('PolyEase Charts'));
 h.prepend(brand,link('/','back','research-back'));h.append(themeButton())}
 const theme=$('research-theme');if(theme)theme.onclick=()=>{try{const state=JSON.parse(localStorage.getItem('charts-v1')||'null')??{};state.theme=currentTheme()==='light'?'dark':'light';localStorage.setItem('charts-v1',JSON.stringify(state));applyTheme()}catch{}};
 if(page==='guide'){for(const a of h.querySelectorAll('a[hreflang]'))a.addEventListener('click',()=>{try{localStorage.setItem('charts.locale.v1',a.hreflang)}catch{}})}
 if(page==='v3')document.addEventListener('charts:locale-changed',e=>{activeLocale=e.detail;refreshText()});
}
function intro(){
 if(page==='guide')return;
 const main=document.querySelector('body>main,body>section');if(!main)return;
 const h=main.querySelector('h1');
 // Keep existing semantic heading and selectors; add task description before controls.
 if(h){localized(h,page);if(!h.nextElementSibling?.matches('[data-research-text="'+page+'Help"]'))h.after(node('p','research-help',page+'Help'))}
 else if(!main.querySelector('.research-intro')){const div=node('div','research-intro');div.append(node('h2','',page),node('p','',page+'Help'));main.prepend(div)}
}
function metric(label,value){const m=node('div','research-metric');m.append(node('span','',label));const strong=node('strong');strong.textContent=value;m.append(strong);return m}
function setupAI(){
 const question=$('question'),plan=$('plan'),source=$('source');if(!question||!plan||!source)return;
 const qrow=question.closest('p'),controls=source.closest('.controls'),status=$('plan-status');
 if(qrow&&controls){controls.before(node('h2','research-step','ask'),qrow);const examples=node('div','research-actions');for(const k of ['q1','q2','q3','q4']){const b=node('button','',k);b.type='button';b.onclick=()=>{question.value=t(k);question.focus()};examples.append(b)}qrow.after(examples);examples.after(status,node('h2','research-step','confirm'));if(question.value==='过去最高最低是多少？')question.value=t('q1')}
 const result=$('result');if(!result)return;
 const box=node('section','research-card');box.hidden=true;box.append(node('h2','','result'));const metrics=node('div','research-metrics');box.append(metrics,node('p','research-help','observed'));result.before(box);
 const raw=wrapDetail(result,'raw');raw.hidden=true;
 const percent=new Set(['percent','maxDrawdownPct','logReturnSampleVolatilityPct','meanLogReturnPct','slopePctOfMean']);
 const keys=['value','percent','absolute','first','last','min','max','minDate','maxDate','maxDrawdownPct','peakDate','troughDate','logReturnSampleVolatilityPct','meanLogReturnPct','slopePerObservation','slopePctOfMean','rSquared','mean','returnCount','count','requested','date','firstDate','lastDate'];
 const render=()=>{metrics.replaceChildren();raw.hidden=!result.textContent.trim();raw.open=false;box.hidden=true;try{const x=JSON.parse(result.textContent);for(const k of keys){if(!Object.hasOwn(x,k))continue;let v=x[k];if(v===null)v='—';else if(typeof v==='number')v=new Intl.NumberFormat(document.documentElement.lang,{maximumFractionDigits:8}).format(v)+(percent.has(k)?'%':'');else if(typeof v!=='string')continue;metrics.append(metric(k,v))}box.hidden=!metrics.children.length}catch{}};
 new MutationObserver(render).observe(result,{childList:true,characterData:true,subtree:true});render();
}
function setupPortfolio(){
 const fields=document.querySelector('#research-form .fields');if(fields){const keep=new Set(['strategyFamily','capital','trainBars','testBars']);const extra=node('div','fields');for(const label of [...fields.children])if(!keep.has(label.querySelector('[name]')?.name))extra.append(label);const d=detail('advanced',extra);fields.after(d);extra.addEventListener('invalid',()=>d.open=true,true);helpAfter(fields,'train')}
 const rows=$('test-results');if(!rows)return;
 const box=node('section','research-card');box.hidden=true;box.append(node('h3','','folds'));const chart=node('div','research-folds');box.append(chart);rows.closest('.table-scroll').before(box);
 const render=()=>{chart.replaceChildren();const data=[...rows.rows].map(r=>({label:r.cells[0]?.textContent,a:Number(r.cells[3-1]?.textContent.replace(/[%,\s]/g,'').replace('−','-')),b:Number(r.cells[3]?.textContent.replace(/[%,\s]/g,'').replace('−','-')),av:r.cells[2]?.textContent,bv:r.cells[3]?.textContent})).filter(r=>Number.isFinite(r.a)&&Number.isFinite(r.b));box.hidden=!data.length;
 // Use actual formatted fold values; CSS classes quantize bar lengths without inline styles (strict CSP).
 const max=Math.max(1,...data.flatMap(r=>[Math.abs(r.a),Math.abs(r.b)]));for(const r of data){const line=node('div','research-fold');const name=node('strong');name.textContent=r.label;line.append(name);for(const [key,val,display] of [['strategy',r.a,r.av],['hold',r.b,r.bv]]){const item=node('div','research-fold-row');item.append(node('span','',key));const bar=node('span','research-bar '+key+(val<0?' negative':'')+' size-'+Math.round(20*Math.abs(val)/max));const text=node('span');text.textContent=display;item.append(bar,text);line.append(item)}chart.append(line)}};
 new MutationObserver(render).observe(rows,{childList:true,subtree:true});render();
}
function setupAlerts(){
 const s=document.querySelector('body>section');if(!s)return;const publicSite=!['127.0.0.1','localhost','[::1]'].includes(location.hostname);
 const p=node('div','research-card');const actions=node('div','research-actions');actions.append(link('/v3/#monitorTitle','monitor','research-primary'),link('/account/#notifications','telegram','research-primary'));p.append(actions);
 const h=s.querySelector('h1');h?.after(p);
 if(publicSite){const old=[...s.children].filter(e=>e!==h&&e!==p&&e.dataset.researchText!=='alertsHelp');const d=detail('localOnly');const description=node('p','research-help','localHelp');d.append(description);s.append(d);for(const e of old)d.append(e); // Do not expose an unusable local rule form on public site.
  for(const e of old)e.hidden=true;d.hidden=true;
 }
}
function setupData(){
 const cards=[...document.querySelectorAll('.source-card')]
 if(cards.length&&!$('source-filter')){const box=document.createElement('input');box.type='search';box.placeholder=translate('搜索',locale)+' · '+translate('数据来源',locale);box.setAttribute('aria-label',box.placeholder);box.className='ia-source-search';cards[0].parentElement.before(box);box.addEventListener('input',()=>{const q=box.value.trim().toLocaleLowerCase();for(const card of cards)card.hidden=!!q&&!card.textContent.toLocaleLowerCase().includes(q)})}
 for(const card of document.querySelectorAll('.source-card')){const dl=card.querySelector('.source-rights');if(!dl)continue;const rest=[dl,...Array.from(card.children).slice([...card.children].indexOf(dl)+1)];const d=detail('rights');card.append(d);d.append(...rest)}
}
function setupV3(){
 const e=$('evidence');if(e){const fold=()=>{for(const p of e.querySelectorAll(':scope>pre'))wrapDetail(p,'raw')};new MutationObserver(fold).observe(e,{childList:true});fold()}
 const title=$('ruleTitle');if(title){
  const section=title.closest('section');section?.classList.add('research-card')
  const template=$('mobileRuleStart'),market=$('coins')?.closest('label');if(template&&market)market.after(template)
  for(const id of ['regimeNotice','rsi','ratio','negative','cross']){const el=$(id);if(el)(id==='regimeNotice'?el:el.closest('label'))?.classList.add('default-scan-field')}
  const raw=$('customRule')?.closest('label');if(raw){const details=detail('raw');raw.before(details);details.append(raw,$('loadVisualRule'))}
 }
}
function wrapTables(){for(const table of document.querySelectorAll('table')){if(table.closest('.table-scroll,.table-wrap,.research-table'))continue;const w=node('div','research-table');table.before(w);w.append(table)}}
function init(){
 if(!page)return;applyTheme();header();intro();
 if(page==='pro'){helpAfter($('context-title')?.parentElement,'live');helpAfter($('footprint-title')?.parentElement,'cvd');helpAfter($('flow-title')?.parentElement,'tpo');helpAfter($('book-title')?.parentElement,'book')}
 if(page==='macro'){const meta=$('meta');if(meta)wrapDetail(meta,'raw');const a=document.querySelector('a[href="/reference-history/"]');if(a)localized(a,'history')}
 if(page==='markets'){helpAfter(document.querySelector('body>section h1'),'format')}
 if(page==='fundamentals'){helpAfter($('meta'),'company')}
 if(page==='portfolio')setupPortfolio();
 if(page==='ai')setupAI();
 if(page==='alerts')setupAlerts();
 if(page==='data')setupData();
 if(page==='v3')setupV3();
 mountIANavigation()
 if(page!=='guide'){
  const main=document.querySelector('body>main,body>section')
  const jump=(host,entries)=>mountSectionLinks(host,entries.map(([key,id])=>[translate(key,locale),document.getElementById(id)]))
  if(page==='v3')jump(main,[['规则','ruleTitle'],['扫描','run'],['Results','resultsTitle'],['后台监控','monitorTitle'],['触发记录','inboxTitle'],['历史信号验证','researchTitle']])
  if(page==='pro')jump(main,[['Market context','context-title'],['Observed volume footprint & CVD','footprint-title'],['Volume profile & TPO','flow-title'],['Order book','book-title']])
  if(page==='portfolio')jump(main,[['Walk-forward research','research'],['运行回测','run'],['Paper ledger','paper']])
  if(page==='pine'){
   jump(main,[['脚本代码（可编辑）','run'],['运行脚本','submit'],['Results','results']])
   const intro=document.querySelector('.pine-intro');if(intro){const h=intro.querySelector('h1');const children=[...intro.children].filter(e=>e!==h&&!e.contains(h));if(h&&children.length){const d=document.createElement('details'),summary=document.createElement('summary');summary.textContent=translate('使用指南',locale);d.append(summary,...children);intro.append(d);d.open=matchMedia('(min-width:761px)').matches}}
  }
  if(page==='v3'){const run=$('run'),stop=$('stop');if(run&&stop){const actions=node('div','ia-run-actions');run.before(actions);actions.append(run,stop)}}
  if(page==='portfolio'){const run=$('run');if(run)run.classList.add('ia-primary-run')}
 }
 wrapTables();refreshText();window.addEventListener('storage',e=>{if(e.key==='charts-v1')applyTheme()});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
