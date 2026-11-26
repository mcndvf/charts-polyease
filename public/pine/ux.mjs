import {baseLocale,translateEnglish} from '../i18n/runtime.mjs'
import {locale} from '../i18n/runtime.mjs'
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
export function pineExamples(workspace=false){
 const n=workspace?20:3,r=workspace?14:3
 return [
 {id:'sma',name:'SMA '+n,label:t('均线 SMA','均線 SMA','Moving average SMA'),description:t('平滑价格，看趋势方向。','平滑價格，觀察趨勢方向。','Smooth prices to see the trend.'),mode:'indicator',placement:'main',source:'//@version=6\nindicator("SMA '+n+'")\nplot(ta.sma(close, '+n+'), "SMA")'},
 {id:'rsi',name:'RSI '+r,label:t('强弱指标 RSI','強弱指標 RSI','Relative strength RSI'),description:t('观察价格涨跌强弱，数值 0–100。','觀察價格漲跌強弱，數值 0–100。','Measure price momentum on a 0–100 scale.'),mode:'indicator',placement:'separate',source:'//@version=6\nindicator("RSI '+r+'")\nplot(ta.rsi(close, '+r+'), "RSI")'},
 {id:'strategy',name:'Strategy example',label:t('模拟买卖','模擬買賣','Simulated trades'),description:t('演示一次买入和卖出，并非盈利策略。','示範一次買入和賣出，並非盈利策略。','Demonstrates one buy and sell, not a profitable strategy.'),mode:'strategy',placement:'separate',source:'//@version=6\nstrategy("Example trades")\nif bar_index == 1\n    strategy.entry("L", strategy.long)\nif bar_index == 4\n    strategy.close("L")'},
 {id:'alert',name:'Alert example',label:t('上涨提醒','上漲提醒','Up-candle alert'),description:t('找出收盘价高于开盘价的 K 线；仅回放。','找出收盤價高於開盤價的 K 線；僅回放。','Find candles closing above their open; replay only.'),mode:'alert-replay',placement:'separate',source:'//@version=6\nindicator("Up candle")\nalertcondition(close > open, "Up", "Up candle")\nplot(close)'}
 ]
}
export function pineErrorHelp(error){
 const raw=String(error??'')
 if(/explicit tickSize required|reciprocal-integer tick grid/i.test(raw))return t('此脚本需要明确的最小报价单位。请在高级设置中填写适用于该数据的 tickSize（倒数必须为正整数，例如 0.01）。系统不会猜测报价单位。','此程式需要明確的最小報價單位。請在進階設定中填寫適用於該資料的 tickSize（倒數必須為正整數，例如 0.01）。系統不會猜測報價單位。','This script needs an explicit price increment. Set a tickSize appropriate for the data in advanced settings (its reciprocal must be a positive integer, e.g. 0.01). The system will not guess it.')
 if(/(?:time.?out|deadline|five.second|limit exceeded)/i.test(raw))return t('本次计算未能在时限内完成。可缩短历史数据或简化脚本。','本次計算未能在時限內完成。可縮短歷史資料或簡化腳本。','Calculation did not complete within its limits. Try fewer bars or a simpler script.')
 if(/(?:context|feed|dataset|OHLCV|history|bar|timeframe|tick.?size|数据|行情|蜡烛|周期)/i.test(raw))return t('请检查行情是否已连接、周期及所需历史数据是否齐全；独立实验页可先试用示例数据。','請檢查行情是否已連接、週期及所需歷史資料是否齊全；獨立實驗頁可先試用範例資料。','Check the connected market, timeframe and required data. In the lab you can try the sample data first.')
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
 if(!success){box.append(el('p','pine-help',pineErrorHelp(result.error)));return box}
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
