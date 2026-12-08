import {baseLocale,translateEnglish} from '../i18n/runtime.mjs'
import {locale} from '../i18n/runtime.mjs'
import {pineVersionOf,strictSubset} from './mit-syntax.mjs'
import {normalizeRequestArguments} from './finite-selector.mjs'
export const pineText=(zh,tw,en,lang=locale)=>baseLocale(lang)==='en'?translateEnglish(en,lang):lang==='zh-Hant'?tw:zh
const t=pineText
export const pineModeLabel=mode=>({
 indicator:t('普通指标','一般指標','Standard indicator'),
 strategy:t('策略回测（基础）','策略回測（基礎）','Strategy backtest (basic)'),
 'alert-replay':t('历史提醒回放','歷史提醒回放','Historical alert replay'),
 'advanced-strategy':t('策略回测（高级订单）','策略回測（進階訂單）','Strategy backtest (advanced orders)'),
 'resin-history':t('复杂脚本与绘图（Resin）','複雜腳本與繪圖（Resin）','Complex scripts & drawings (Resin)'),
 'resin-observed':t('已记录行情逐次回放（Resin）','已記錄行情逐次回放（Resin）','Recorded market updates (Resin)'),
 'resin-live':t('实时K线观测（Resin）','即時 K 線觀測（Resin）','Live candle observations (Resin)'),
 'resin-tick':t('实时逐笔成交观测（Resin）','即時逐筆成交觀測（Resin）','Live trade observations (Resin)')
})[mode]??mode
export const pineModeHelp=mode=>({
 indicator:t('计算均线、RSI 等指标；适合入门。','計算均線、RSI 等指標；適合入門。','Calculate indicators such as moving averages or RSI. Start here.'),
 strategy:t('用历史价格模拟买卖，查看模拟成交和盈亏；不下真实订单。','用歷史價格模擬買賣，查看模擬成交及盈虧；不下真實訂單。','Simulate buys and sells on historical prices. No real orders.'),
 'alert-replay':t('检查过去哪些 K 线符合提醒条件；不会发送通知。','檢查過去哪些 K 線符合提醒條件；不會發送通知。','See which historical candles matched alert conditions. No notifications are sent.'),
 'advanced-strategy':t('用于含限价、止损或更复杂订单的策略；成交与 TradingView 并非已证实完全一致。','用於含限價、止損或較複雜訂單的策略；成交與 TradingView 並非已證實完全一致。','For more complex order simulations; TradingView fill equivalence is not established.'),
 'resin-history':t('适合带绘图、对象或复杂语法的脚本，用已提供的历史行情计算；不保证任意脚本兼容。','適合含繪圖、物件或複雜語法的腳本，以已提供的歷史行情計算；不保證所有腳本相容。','For drawings, objects and more complex scripts using supplied historical data. Not all scripts are compatible.'),
 'resin-observed':t('需要含真实记录的 updates 数据文件；普通 K 线示例不够。','需要含實際記錄 updates 的資料檔案；一般 K 線範例不足。','Requires a dataset containing recorded updates; the basic candle sample is not enough.'),
 'resin-live':t('连接图表行情后观察实际收到的 K 线变化；关闭页面不继续运行，也不发通知。','連接圖表行情後觀察實際收到的 K 線變化；關閉頁面不繼續運行，也不發通知。','Observe actual candle revisions while connected. Stops when the page closes; no notifications.'),
 'resin-tick':t('连接图表行情后观察实际逐笔成交；不推测缺失成交，也不发通知。','連接圖表行情後觀察實際逐筆成交；不推測缺失成交，也不發通知。','Observe actual trades while connected; missing trades are not inferred and no notifications are sent.')
})[mode]??''
export function pineExamples(workspace=false,lang=locale){
 const t=(zh,tw,en)=>pineText(zh,tw,en,lang)
 const n=workspace?20:3,r=workspace?14:3
 return [
 {id:'sma',name:'SMA '+n,label:t('均线 SMA','均線 SMA','Moving average SMA'),description:t('平滑价格，看趋势方向。','平滑價格，觀察趨勢方向。','Smooth prices to see the trend.'),mode:'indicator',placement:'main',source:'//@version=6\nindicator("SMA '+n+'")\nplot(ta.sma(close, '+n+'), "SMA")'},
 {id:'rsi',name:'RSI '+r,label:t('强弱指标 RSI','強弱指標 RSI','Relative strength RSI'),description:t('观察价格涨跌强弱，数值 0–100。','觀察價格漲跌強弱，數值 0–100。','Measure price momentum on a 0–100 scale.'),mode:'indicator',placement:'separate',source:'//@version=6\nindicator("RSI '+r+'")\nplot(ta.rsi(close, '+r+'), "RSI")'},
 ...(workspace?[{id:'vix-risk',name:'VIX Market Risk',label:t('VIX 市场风险','VIX 市場風險','VIX market risk'),description:t('官方日线 VIX 与20个交易日均线；历史分析，非实时行情。','官方日線 VIX 與20個交易日均線；歷史分析，非即時行情。','Official daily VIX and 20-trading-day average; historical analysis, not a live quote.'),mode:'indicator',placement:'separate',source:'//@version=6\nindicator("VIX Market Risk")\nvix = request.security("CBOE:VIX", "D", close)\nma = request.security("CBOE:VIX", "D", ta.sma(close, 20))\nplot(vix, "VIX")\nplot(ma, "VIX SMA 20")\nhline(20, "Risk reference")'}]:[]),
 ...(workspace?[
 {id:'vix-term-ratio',name:'VIX / VIX3M',label:t('VIX期限结构比率','VIX期限結構比率','VIX term structure ratio'),description:t('短期与三个月隐含波动率之比；大于1表示短端更高。','短期與三個月隱含波動率之比；大於1表示短端更高。','Ratio of short-term to three-month implied volatility; above one means short-term volatility is higher.'),mode:'indicator',placement:'separate',source:'//@version=6\nindicator("VIX / VIX3M")\nv = request.security("CBOE:VIX", "D", close)\nm = request.security("CBOE:VIX3M", "D", close)\nplot(v / m)\nhline(1)'},
 {id:'vvix-ratio',name:'VVIX / VIX',label:t('VVIX/VIX比率','VVIX/VIX比率','VVIX/VIX ratio'),description:t('波动率的波动率与VIX之比。','波動率的波動率與VIX之比。','Ratio of volatility of VIX to VIX.'),mode:'indicator',placement:'separate',source:'//@version=6\nindicator("VVIX / VIX")\nv = request.security("CBOE:VIX", "D", close)\nvv = request.security("CBOE:VVIX", "D", close)\nplot(vv / v)'},
 {id:'yield-curve-spread',name:'US10Y - US02Y',label:t('美国国债10年减2年利差','美國國債10年減2年利差','US 10Y–2Y Treasury spread'),description:t('财政部官方CMT收益率利差，单位百分点。','財政部官方CMT收益率利差，單位百分點。','Official Treasury CMT yield spread in percentage points.'),mode:'indicator',placement:'separate',source:'//@version=6\nindicator("US10Y - US02Y")\ny10 = request.security("UST:US10Y", "D", close)\ny2 = request.security("UST:US02Y", "D", close)\nplot(y10 - y2)\nhline(0)'},
 {id:'vix-zscore',name:'VIX Z-Score',label:t('VIX 标准分','VIX 標準分','VIX Z-score'),description:t('相对于过去60个交易日的异常波动水平。','相對於過去60個交易日的異常波動水平。','Volatility relative to the previous 60 trading days.'),mode:'indicator',placement:'separate',source:'//@version=6\nindicator("VIX Z-Score")\nz = request.security("CBOE:VIX", "D", (close - ta.sma(close, 60)) / ta.stdev(close, 60))\nplot(z)\nhline(2)\nhline(0)'},
 {id:'vix-momentum',name:'VIX Momentum',label:t('VIX 波动率动量','VIX 波動率動量','VIX momentum'),description:t('VIX 在五个交易日内的变化百分比。','VIX 在五個交易日內的變化百分比。','Five-trading-day percentage change in VIX.'),mode:'indicator',placement:'separate',source:'//@version=6\nindicator("VIX Momentum")\nplot(request.security("CBOE:VIX", "D", ta.roc(close, 5)))\nhline(0)'},
 {id:'williams-vix-fix',name:'Williams Vix Fix',label:t('Williams Vix Fix 波动率代理','Williams Vix Fix 波動率代理','Williams Vix Fix volatility proxy'),description:t('使用当前标的价格计算的波动率代理，不是真实 VIX。','使用目前標的價格計算的波動率代理，不是真實 VIX。','Price-based volatility proxy; not the actual VIX.'),mode:'indicator',placement:'separate',source:'//@version=6\nindicator("Williams Vix Fix")\nhc = ta.highest(close, 22)\nplot(100 * (hc - low) / hc)'},
 {id:'us-cpi',name:'US CPI',label:t('美国未季调CPI','美國未季調CPI','US CPI (unadjusted)'),description:t('官方未季调消费者价格指数。','官方未季調消費者價格指數。','Official not seasonally adjusted consumer price index.'),mode:'indicator',placement:'separate',source:'//@version=6\nindicator("US CPI")\nplot(request.economic("US", "CPI"))'},
 {id:'us-nfp',name:'US Nonfarm Payroll Change',label:t('美国非农新增就业','美國非農新增就業','US nonfarm payroll change'),description:t('按官方历史版本及实际采集时间对齐的非农新增就业人数。','按官方歷史版本及實際擷取時間對齊的非農新增就業人數。','Nonfarm employment change in persons, aligned to official historical vintage dates and actual capture times.'),mode:'indicator',placement:'separate',source:'//@version=6\nindicator("US Nonfarm Payroll Change")\nplot(request.economic("US", "NFP"))'},
 ]:[]),
 {id:'strategy',name:'Strategy example',label:t('模拟买卖','模擬買賣','Simulated trades'),description:t('演示一次买入和卖出，并非盈利策略。','示範一次買入和賣出，並非盈利策略。','Demonstrates one buy and sell, not a profitable strategy.'),mode:'strategy',placement:'separate',source:'//@version=6\nstrategy("Example trades")\nif bar_index == 1\n    strategy.entry("L", strategy.long)\nif bar_index == 4\n    strategy.close("L")'},
 {id:'alert',name:'Alert example',label:t('上涨提醒','上漲提醒','Up-candle alert'),description:t('找出收盘价高于开盘价的 K 线；仅回放。','找出收盤價高於開盤價的 K 線；僅回放。','Find candles closing above their open; replay only.'),mode:'alert-replay',placement:'separate',source:'//@version=6\nindicator("Up candle")\nalertcondition(close > open, "Up", "Up candle")\nplot(close)'}
 ]
}
export const MIT_PINE_MODES=['indicator','strategy','advanced-strategy','alert-replay']
// First top-level declaration. Declarations are never indented and comment
// lines start with "//", so a line-anchored match is sufficient.
export function pineDeclaration(source){return /^(indicator|strategy|library)[ \t]*\(/m.exec(String(source??'').replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n'))?.[1]??null}
// Default run mode from the script itself: the declaration decides between
// indicator and strategy. Compatibility probing may then recommend Resin.
export function suggestPineMode(source){return pineDeclaration(source)==='strategy'?'strategy':'indicator'}
// Certify only a direct, unconditional request that the existing observed
// engine will refuse. Unknown syntax/conditional or unused helpers keep the
// engine's own validation. This never rewrites lookahead or changes mode.
function directObservedLookahead(source){
 try{
  const body=normalizeRequestArguments(strictSubset(String(source??'')))
  const member=n=>n?.type==='MemberExpression'&&!n.computed?n.object?.name+'.'+n.property?.name:null
  const visit=n=>{
   if(!n||typeof n!=='object'||['FunctionDeclaration','IfStatement','ForStatement','WhileStatement','ConditionalExpression','SwitchExpression'].includes(n.type))return false
   if(n.type==='CallExpression'&&member(n.callee)==='request.security'&&n.arguments.slice(3).some(a=>a.type==='AssignmentExpression'&&a.left?.name==='lookahead'&&member(a.right)==='barmerge.lookahead_on'))return true
   return Object.values(n).some(v=>Array.isArray(v)?v.some(visit):visit(v))
  }
  return body.some(visit)
 }catch{return false}
}
const observedLookaheadHelp=()=>t('实时观测暂不支持此类跨周期 lookahead_on 请求。可手动选择“复杂脚本与绘图（Resin）”运行历史数据；可能重绘，不能作为实时交易信号。系统不会自动改变 lookahead 或执行模式。','即時觀測暫不支援此類跨週期 lookahead_on 請求。可手動選擇「複雜腳本與繪圖（Resin）」執行歷史資料；可能重繪，不能作為即時交易訊號。系統不會自動改變 lookahead 或執行模式。','Live observations do not support this cross-timeframe lookahead_on request. Manually choose Complex scripts & drawings (Resin) for historical calculations; these may repaint and are not live trading signals. Lookahead and execution mode are never changed automatically.')
// Problems that make a run certain to fail, found before any execution.
export function pineSourceProblem(source,mode){
 const declaration=pineDeclaration(source),version=pineVersionOf(source)
 // Copying a collapsed script on TradingView's page yields part of the code
 // followed by the "Expand (N lines)" button text.
 const folded=/^[ \t]*Expand \(\d+ lines?\)[ \t]*$/m.exec(String(source??''))?.[0].trim()
 if(folded)return {kind:'syntax',reason:'folded_copy',message:t('代码只复制了一部分：里面有 TradingView 页面上的“'+folded+'”按钮文字，说明复制时代码是折叠状态。请在 TradingView 先点“Expand”展开全部代码，或用代码框右上角的复制按钮，然后重新粘贴。','程式碼只複製了一部分：裡面有 TradingView 頁面上的「'+folded+'」按鈕文字，代表複製時程式碼是摺疊狀態。請在 TradingView 先點「Expand」展開全部程式碼，或用程式碼框右上角的複製按鈕，然後重新貼上。','Only part of the code was copied: it contains TradingView’s “'+folded+'” button text, so the code was collapsed. Click Expand on TradingView, or use the copy button on the code box, then paste again.')}
 if(!declaration&&/^[ \t]*study[ \t]*\(/m.test(String(source??'')))return {kind:'version',reason:'legacy_study',message:t('这是旧版 Pine 脚本（study），本站只运行 v5/v6。自动转换没有成功，请在 TradingView 编辑器中转换为 v5 后再粘贴。','這是舊版 Pine 腳本（study），本站只運行 v5/v6。自動轉換沒有成功，請在 TradingView 編輯器中轉換為 v5 後再貼上。','This is a legacy Pine script (study). Only v5/v6 run here and the automatic conversion did not succeed; convert it to v5 in the TradingView editor first.')}
 if(!declaration)return {kind:'syntax',reason:'no_declaration',message:t('没有找到 indicator(...) 或 strategy(...) 声明。脚本可能没有复制完整，请从 TradingView 复制全部代码。','沒有找到 indicator(...) 或 strategy(...) 宣告。腳本可能沒有複製完整，請從 TradingView 複製全部程式碼。','No indicator(...) or strategy(...) declaration was found. The script may be incomplete; copy the whole script from TradingView.')}
 if(declaration==='library')return {kind:'mode',reason:'library',message:t('这是 Pine 库（library），不能单独运行。请运行引用它的指标或策略，并把库源码放入高级设置中的“Pine 库源码包”。','這是 Pine 函式庫（library），不能單獨運行。請運行引用它的指標或策略，並把函式庫源碼放入進階設定中的「Pine 函式庫源碼包」。','This is a Pine library, which cannot run on its own. Run the indicator or strategy that imports it and add the library source in advanced settings.')}
 if(/^[1-4]$/.test(version))return {kind:'version',reason:'legacy_version',message:t('当前脚本是 Pine v'+version+'，本站只支持 v5/v6。请先在 TradingView 编辑器中转换为 v5 或 v6。','目前腳本是 Pine v'+version+'，本站只支援 v5/v6。請先在 TradingView 編輯器中轉換為 v5 或 v6。','This script is Pine v'+version+'. Only v5 and v6 are supported; convert it in the TradingView editor first.')}
 if(version==='unknown'&&MIT_PINE_MODES.includes(mode))return {kind:'version',reason:'missing_version',message:t('脚本缺少版本声明。请在第一行加入 //@version=6（v5 脚本则加入 //@version=5）；这通常是复制时漏掉了第一行。','腳本缺少版本宣告。請在第一行加入 //@version=6（v5 腳本則加入 //@version=5）；這通常是複製時漏掉了第一行。','The version declaration is missing. Add //@version=6 (or //@version=5 for v5 scripts) as the first line; it is often lost when copying.')}
 if(declaration==='strategy'&&['indicator','alert-replay'].includes(mode))return {kind:'mode',reason:'strategy_mode',message:t('这是策略脚本（strategy）。请把“你想做什么”改为“策略回测”。','這是策略腳本（strategy）。請把「你想做什麼」改為「策略回測」。','This is a strategy script. Change “What do you want to do?” to a strategy backtest.')}
 if(declaration==='indicator'&&['strategy','advanced-strategy'].includes(mode))return {kind:'mode',reason:'indicator_mode',message:t('这是指标脚本（indicator），不是策略。请把“你想做什么”改为“普通指标”或“复杂脚本与绘图（Resin）”。','這是指標腳本（indicator），不是策略。請把「你想做什麼」改為「一般指標」或「複雜腳本與繪圖（Resin）」。','This is an indicator script, not a strategy. Choose a standard indicator or the complex script (Resin) mode.')}
 if(['resin-live','resin-tick','resin-observed'].includes(mode)&&directObservedLookahead(source))return {kind:'unsupported',reason:'live_lookahead',message:observedLookaheadHelp()}
 return null
}
// Aggregate failure category. Only this category leaves the browser; the raw
// message never does. Order matters: specific causes before the broad ones.
export function pineErrorKind(error,execution,stage){
 const raw=String(error?.message??error??'')
 if(/^PineScript runtime error:/i.test(raw)&&!['timed out','unavailable'].includes(execution))return 'runtime'
 if(/^tuple destructure arity mismatch: \d+ targets, function returns \d+/i.test(raw))return 'syntax'
 stage=error?.pineStage??stage
 if(stage==='data'&&['dataset_timeframe_unsupported','dataset_setting_invalid'].includes(error?.pineReason))return 'data'
 if(stage==='data'&&/^(?:(?:Financial data|Financial catalog|Economic timeline) )?HTTP [45][0-9]{2}$|^rate_limited$|^market_endpoint_unavailable$|^invalid_info_response$|^Failed to fetch$|^Load failed$|^NetworkError when attempting to fetch resource\.?$|^Network request failed$|^Pine history session changed$|^Invalid Pine workspace parameters$|^Unsupported Pine workspace timeframe$/i.test(raw))return 'data'
 if(execution==='timed out'||/timeout|deadline|timed out|time limit/i.test(raw))return stage==='load'?'timeout_load':'timeout'
 if(execution==='unavailable'||/worker.*(?:unavailable|failed|terminated)|transport lost|could not complete/i.test(raw))return 'worker'
 if(/explicit tickSize required|reciprocal-integer tick grid/i.test(raw))return 'data'
 // An imported library whose source the user has not supplied yet.
 if(/library '[^']+'.*has no source/i.test(raw))return 'data'
 if(/Pine v5(?: or |\/)v6 required|single \/\/@version|@version/i.test(raw))return 'version'
 if(/Unsupported Pine execution mode|Only native bounded strategies|library.*cannot run/i.test(raw))return 'mode'
 if(/No supported plots/i.test(raw))return 'no_output'
 // Capability limits of the standard engines (source size, plot kinds, sizing
 // and order shapes) are unsupported syntax, not runtime errors.
 if(/^Only |Unsupported strategy declaration|Literal (?:argument )?required|Numeric literal required|^Invalid program$|Strategy (?:block |condition |plot |variable )?parse mismatch|Invalid input size|Invalid plot option|Invalid numeric accumulator|Context input requires|requires advanced|Length must be an integer|Unsupported or duplicate strategy configuration|Unsupported order statement|Pyramiding requires/.test(raw))return 'unsupported'
 if(/^Unsupported Pine dataset timeframe$/.test(raw))return 'data'
 if(/unsupported|not supported|not implemented|not enabled|incompatib|unknown (?:function|method)|不支持|is only supported at|only support |\[signature\]|resin does not know|can only be used on an already-declared/i.test(raw))return 'unsupported'
 if(/syntax|parse|unexpected (?:token|character)|unrecognized character|after the end of a statement|expected an indented block|unexpected indented block|indentation error|expected [A-Z_]+ to close|unknown argument name|enum member not found|compile|invalid (?:script|source|program)|literal (?:argument )?required|unknown identifier|undefined argument|argument name not found/i.test(raw))return 'syntax'
 if(/dataset|OHLCV|history|context|timeframe|candle|feed|market data|行情|蜡烛|周期/i.test(raw))return 'data'
 return 'runtime'
}
// TradingView libraries a script imports (owner/name/version), as named by
// Resin when their source is missing.
export function missingPineLibraries(error){return [...new Set([...String(error??'').matchAll(/library '([^']+\/[^']+\/\d+)'[^;]*has no source/g)].map(m=>m[1]))]}
export function pineLibraryHelp(ids){
 const list=ids.join('、')
 return t('此脚本引用了 TradingView 公开库 '+list+'，需要提供库的源码才能运行。请在 TradingView 打开该库页面复制源码，填入高级设置的“Pine 库源码包”：[{"id":"'+ids[0]+'","source":"库源码"}]。','此腳本引用了 TradingView 公開函式庫 '+list+'，需要提供函式庫的源碼才能運行。請在 TradingView 打開該函式庫頁面複製源碼，填入進階設定的「Pine 函式庫源碼包」：[{"id":"'+ids[0]+'","source":"函式庫源碼"}]。','This script imports the TradingView library '+ids.join(', ')+'; its source is needed to run. Copy it from the library page on TradingView into the Pine library source pack in advanced settings: [{"id":"'+ids[0]+'","source":"library source"}].')
}
export function pineErrorHelp(error,execution,stage){
 const raw=String(error??''),kind=pineErrorKind(raw,execution,stage)
 if(/^(Unsupported or invalid Pine subset syntax|Unsupported indicator option|Only indicator declarations are supported)$/.test(raw))return t('普通指标引擎不支持此脚本的语法或声明。请打开已保存脚本，选择“复杂脚本与绘图（Resin）”并重新验证；切换后不再实时自动计算，系统不会自动切换。','一般指標引擎不支援此程式的語法或宣告。請開啟已儲存程式，選擇「複雜腳本與繪圖（Resin）」並重新驗證；切換後不再即時自動計算，系統不會自動切換。','The standard engine does not support this script syntax or declaration. Open the saved script, select Complex scripts & drawings (Resin), and verify it again. This changes automatic live calculation; the mode is never switched silently.')
 if(/^PineScript runtime error:/i.test(raw))return t('脚本主动调用 runtime.error() 停止计算。请根据下方原始提示检查周期、市场、输入参数或脚本限制；系统不会绕过脚本的停止条件。','程式主動呼叫 runtime.error() 停止計算。請根據下方原始提示檢查週期、市場、輸入參數或程式限制；系統不會繞過程式的停止條件。','The script stopped itself with runtime.error(). Check the original message for its timeframe, market, inputs or script restrictions. The stop condition is not bypassed.')
 if(/^tuple destructure arity mismatch:/i.test(raw))return t('元组接收的变量数量与函数返回值数量不一致。请按函数签名调整左侧变量数量，不需要的返回值可用 _ 接收。','元組接收的變數數量與函式回傳值數量不一致。請按函式簽名調整左側變數數量，不需要的回傳值可用 _ 接收。','The number of tuple targets does not match the function return values. Match the function signature; use _ for unused values.')

 if(/^Unaligned request timeframe$/.test(raw))return t('请求周期与当前图表周期无法按完整 K 线对齐，或该周期暂未支持。请选择能整除的周期；不会填补缺失行情。','請求週期與目前圖表週期無法按完整 K 線對齊，或該週期暫未支援。請選擇能整除的週期；不會填補缺失行情。','The requested timeframe cannot be aligned to complete chart bars, or is not supported. Select aligned timeframes; missing candles are not fabricated.')
 if(/^Resin context requires explicit static symbol and aligned timeframe$/.test(raw))return t('无法确定请求的市场或周期，请检查 request.security 的参数是否为固定值或可验证的输入默认值。','無法確定請求的市場或週期，請檢查 request.security 的參數是否為固定值或可驗證的輸入預設值。','Cannot resolve the requested market or timeframe. Check that request.security selectors are fixed values or verified input defaults.')
 if(/^Unsupported Pine dataset timeframe$/.test(raw))return t('普通指标模式暂不支持此数据周期。周线可手动选择 Resin 历史模式；不会自动关闭实时更新。','一般指標模式暫不支援此資料週期。週線可手動選擇 Resin 歷史模式；不會自動關閉即時更新。','Standard indicator mode does not support this dataset timeframe. For weekly bars, select Resin historical mode manually; automatic updates are not silently disabled.')
 if(/^Length must be an integer between 1 and 500$/.test(raw))return t('普通指标模式要求计算长度为 1 至 500 的整数。请检查脚本输入；较长的合法周期可手动尝试 Resin。','一般指標模式要求計算長度為 1 至 500 的整數。請檢查程式輸入；較長的合法週期可手動嘗試 Resin。','Standard indicator lengths must be integers from 1 to 500. Check the script inputs; for longer valid lengths, try Resin manually.')
 if(/expected an indented block|unexpected indented block|indentation error/i.test(raw))return t('请检查错误行所在代码块的缩进与跨行续写，确保复制完整；系统不会猜测代码块范围。','請檢查錯誤行所在程式區塊的縮排與跨行續寫，確保複製完整；系統不會猜測程式區塊範圍。','Check block indentation and wrapped lines at the reported location. The code must be complete; block boundaries are not guessed.')
 if(/lookahead_on requires an explicit prior HTF OHLCV field/.test(raw))return t('此运行方式需要已确认的高周期历史字段（例如 close[1]）；实时观测暂不支持此类请求。可手动选择 Resin 历史模式进行可能重绘的分析，不自动改变脚本含义。','此執行方式需要已確認的高週期歷史欄位（例如 close[1]）；即時觀測暫不支援此類請求。可手動選擇 Resin 歷史模式進行可能重繪的分析，不自動改變程式含義。','This mode requires a confirmed prior higher-timeframe field (e.g. close[1]); live observations do not support this request. Choose Resin historical mode manually for analysis that may repaint. The script semantics are not changed automatically.')
 if(/Observed replay currently supports indicators without external requests only/.test(raw))return t('实时观测暂不支持外部行情请求或策略。可手动选择 Resin 历史模式，系统不会模拟缺失的实时数据。','即時觀測暫不支援外部行情請求或策略。可手動選擇 Resin 歷史模式，系統不會模擬缺失的即時資料。','Live observations currently support indicators without external requests only. Choose Resin historical mode manually; missing live data will not be simulated.')
 const libraries=missingPineLibraries(raw)
 if(libraries.length)return pineLibraryHelp(libraries)
 if(/explicit tickSize required|reciprocal-integer tick grid/i.test(raw))return t('此脚本需要明确的最小报价单位。请在高级设置中填写适用于该数据的 tickSize（倒数必须为正整数，例如 0.01）。系统不会猜测报价单位。','此程式需要明確的最小報價單位。請在進階設定中填寫適用於該資料的 tickSize（倒數必須為正整數，例如 0.01）。系統不會猜測報價單位。','This script needs an explicit price increment. Set a tickSize appropriate for the data in advanced settings (its reciprocal must be a positive integer, e.g. 0.01). The price increment is never guessed.')
 if(kind==='timeout_load')return t('计算模块未能在时限内载入，脚本尚未开始计算。请检查网络后重试；手机上可关闭其他页面再试。','計算模組未能在時限內載入，腳本尚未開始計算。請檢查網路後重試；手機上可關閉其他頁面再試。','The calculation module did not load in time, so the script never started. Check your connection and retry; on a phone, close other tabs first.')
 if(kind==='timeout'||/limit exceeded/i.test(raw))return t('本次计算未能在时限内完成。可缩短历史数据或简化脚本。','本次計算未能在時限內完成。可縮短歷史資料或簡化腳本。','Calculation did not complete within its limits. Try fewer bars or a simpler script.')
 if(kind==='version')return t('脚本缺少有效的版本声明。第一行需要是 //@version=6 或 //@version=5；这通常是复制时漏掉了第一行。','腳本缺少有效的版本宣告。第一行需要是 //@version=6 或 //@version=5；這通常是複製時漏掉了第一行。','The script needs a valid version declaration. The first line must be //@version=6 or //@version=5; it is often lost when copying.')
 if(kind==='mode')return t('运行方式与脚本类型不符：indicator 脚本请选“普通指标”或 Resin，strategy 脚本请选“策略回测”。','運行方式與腳本類型不符：indicator 腳本請選「一般指標」或 Resin，strategy 腳本請選「策略回測」。','The run mode does not match the script: choose a standard indicator or Resin for indicator(), or a strategy backtest for strategy().')
 if(kind==='no_output')return t('脚本已计算，但没有 plot(...) 等可显示的输出。请加入 plot(...)，或改用“复杂脚本与绘图（Resin）”。','腳本已計算，但沒有 plot(...) 等可顯示的輸出。請加入 plot(...)，或改用「複雜腳本與繪圖（Resin）」。','The script ran but has no displayable output such as plot(...). Add a plot, or try the complex script (Resin) mode.')
 if(kind==='unsupported')return t('“普通指标”只支持常用 Pine 语法的子集，这个脚本用到了尚不支持的函数或参数。请改用“复杂脚本与绘图（Resin）”运行。','「一般指標」只支援常用 Pine 語法的子集，這個腳本用到了尚不支援的函式或參數。請改用「複雜腳本與繪圖（Resin）」運行。','Standard indicator mode supports a subset of Pine and this script uses a function or option it does not support. Try the complex script (Resin) mode.')
 if(/^unexpected (?:token )?(?:ASSIGN|WALRUS|PLUS_ASSIGN|MINUS_ASSIGN|STAR_ASSIGN|SLASH_ASSIGN|PERCENT_ASSIGN)\b/i.test(raw))return t('请检查错误行的赋值目标：新变量用 =，已声明的单个变量用 := 或复合赋值；元组只能用 = 声明新变量，数组元素用 array.set() 更新。系统不会自动改写赋值含义。','請檢查錯誤行的賦值目標：新變數用 =，已宣告的單一變數用 := 或複合賦值；元組只能用 = 宣告新變數，陣列元素用 array.set() 更新。系統不會自動改寫賦值含義。','Check the assignment target on the reported line: = declares variables; := or compound assignment updates an existing variable. Tuple declarations use = with new variables; update array elements with array.set(). Assignment semantics are never rewritten automatically.')
 if(kind==='syntax')return t('脚本无法解析：可能复制不完整、引用了未定义的变量，或写法与 Pine v5/v6 不符。错误信息中会注明相关名称。','腳本無法解析：可能複製不完整、引用了未定義的變數，或寫法與 Pine v5/v6 不符。錯誤訊息中會註明相關名稱。','The script could not be parsed: it may be incomplete, use an undefined name, or not match Pine v5/v6. The error message names the problem.')
 if(kind==='data')return t('请检查行情是否已连接、周期及所需历史数据是否齐全；独立实验页可先试用示例数据。','請檢查行情是否已連接、週期及所需歷史資料是否齊全；獨立實驗頁可先試用範例資料。','Check the connected market, timeframe and required data. In the lab you can try the sample data first.')
 return t('请检查脚本是否复制完整、运行方式是否匹配。复杂脚本可尝试 Resin 历史模式；部分 Pine 语法仍不支持。','請檢查腳本是否複製完整、運行方式是否匹配。複雜腳本可嘗試 Resin 歷史模式；部分 Pine 語法仍不支援。','Check that the whole script was copied and that the run mode matches it. Try Resin historical mode for complex scripts; some Pine syntax is not supported.')
}
function el(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n}
const number=v=>typeof v==='number'&&Number.isFinite(v)?new Intl.NumberFormat(locale,{maximumFractionDigits:8}).format(v):'—'
// A preview is derived only from the numeric results actually returned, not a fabricated price chart.
function preview(points){
 const data=points.slice(-80),ys=data.map(p=>p.value).filter(Number.isFinite);if(ys.length<2)return null
 const min=Math.min(...ys),max=Math.max(...ys),span=max-min||1,ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg')
 svg.setAttribute('viewBox','0 0 240 44');svg.setAttribute('aria-hidden','true');svg.setAttribute('class','pine-preview-line')
 let path='',started=false
 data.forEach((p,i)=>{if(!Number.isFinite(p.value)){started=false;return}const x=4+i*232/Math.max(1,data.length-1),y=max===min?22:40-(p.value-min)*36/span;path+=(started?' L':' M')+x.toFixed(2)+' '+y.toFixed(2);started=true})
 const line=document.createElementNS(ns,'path');line.setAttribute('d',path);line.setAttribute('fill','none');line.setAttribute('stroke','currentColor');line.setAttribute('stroke-width','1.6');svg.append(line);return svg
}
export function pineReportSummary(result){
 const box=el('div','pine-result-summary'),success=result.execution==='passed'
 box.append(el('h3','',success?t('脚本运行成功','腳本運行成功','Script ran successfully'):t('脚本尚未成功运行','腳本尚未成功運行','Script did not run successfully')))
 if(!success){box.append(el('p','pine-help',pineErrorHelp(result.error,result.execution,result.stage)));return box}
 if(result.historicalLookahead)box.append(el('p','pine-help',t('警告：此历史脚本使用 lookahead_on，可能提前读取高周期数据并重绘。结果不能用于真实提醒、交易信号或评价无未来数据的回测收益。','警告：此歷史程式使用 lookahead_on，可能提前讀取高週期資料並重繪。結果不能用於真實提醒、交易訊號或評估無未來資料的回測收益。','Warning: historical lookahead_on may read future higher-timeframe data and repaint. Do not use the result for real alerts, trading signals or causal backtest performance.')))
 if(result.heikinAshiHistory)box.append(el('p','pine-help',t('平均 K 线（Heikin Ashi）从所提供的第一根已收盘 K 线开始计算；未包含更早行情或实时合成数据，可能与其他平台的起始数值不同。','平均 K 線（Heikin Ashi）從所提供的第一根已收盤 K 線開始計算；未包含更早行情或即時合成資料，可能與其他平台的起始數值不同。','Heikin Ashi is seeded from the first supplied closed candle; earlier vendor history and realtime synthetic candles are not included.')))
 if(result.realtimeTickOption)box.append(el('p','pine-help',t('此策略的 calc_on_every_tick 仅影响实时行情。本报告基于已收盘历史 K 线，不复现实时逐笔成交或收益。','此策略的 calc_on_every_tick 僅影響即時行情。本報告基於已收盤歷史 K 線，不重現即時逐筆成交或收益。','calc_on_every_tick applies to realtime bars only. This report uses closed historical candles and does not reproduce realtime tick trades or returns.')))
 const grid=el('div','pine-result-grid'),metric=(label,value)=>{const m=el('div','pine-result-metric');m.append(el('span','',label),el('strong','',value));grid.append(m)}
 if(Number.isFinite(result.data?.rows))metric(t('已计算 K 线','已計算 K 線','Candles evaluated'),number(result.data.rows))
 if(result.strategy){
  metric(t('模拟已结束交易','模擬已結束交易','Simulated closed trades'),number(result.strategy.trades?.length))
  if(Number.isFinite(result.strategy.netProfit))metric(t('模拟净盈亏','模擬淨盈虧','Simulated net P/L'),number(result.strategy.netProfit))
  if(Array.isArray(result.strategy.openTrades))metric(t('模拟未平仓交易','模擬未平倉交易','Simulated open trades'),number(result.strategy.openTrades.length))
 }
 if(result.alertReplay)metric(t('历史提醒事件','歷史提醒事件','Historical alert events'),number(result.alertReplay.events?.length))
 const plots=Array.isArray(result.plots)?result.plots:[]
 metric(t('输出数值线','輸出數值線','Numeric output series'),number(plots.length));box.append(grid)
 if(plots.length){box.append(el('p','pine-help',t('各指标最后一根数据的数值；小图显示最近最多 80 个数据点，各线独立缩放。','各指標最後一根資料的數值；小圖顯示最近最多 80 個資料點，各線獨立縮放。','Latest value for each series; previews use up to the last 80 points, scaled independently.')));const list=el('div','pine-result-grid')
 for(const p of plots){const card=el('div','pine-result-metric'),points=p.points??[];card.append(el('span','',p.title||t('数值线','數值線','Series')),el('strong','',number(points.at(-1)?.value)));const chart=preview(points);if(chart)card.append(chart);list.append(card)}box.append(list)}
 if(result.strategy||result.alertReplay)box.append(el('p','pine-help',t('以上为模拟或历史回放，不代表未来盈利，也未发送订单或通知。','以上為模擬或歷史回放，不代表未來盈利，也未發送訂單或通知。','These are simulated or historical results, not future returns. No orders or notifications were sent.')))
 if(result.localJournal?.restored)box.append(el('p','pine-help',t('已恢复本地历史报告，未续接实时行情。','已恢復本地歷史報告，未續接即時行情。','Restored local history; live data has not resumed.')))
 box.append(el('p','pine-help',t('运行成功仅表示本次输入可执行，不代表与 TradingView 完全一致。','運行成功僅表示本次輸入可執行，不代表與 TradingView 完全一致。','Successful execution applies to this input, not full TradingView equivalence.')))
 return box
}
